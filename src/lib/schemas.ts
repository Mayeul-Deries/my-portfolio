import { z } from "zod";

// FormData → plain values. The admin is the only write path, so these schemas guard every row shape.
const text = (fd: FormData, name: string) => {
  const v = fd.get(name);
  return typeof v === "string" ? v.trim() : "";
};
// Textarea with one value per line.
export const lines = (fd: FormData, name: string) =>
  text(fd, name)
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
export const localized = (fd: FormData, name: string) => ({ fr: text(fd, `${name}_fr`), en: text(fd, `${name}_en`) });
export const localizedLines = (fd: FormData, name: string) => ({ fr: lines(fd, `${name}_fr`), en: lines(fd, `${name}_en`) });
export const optionalText = (fd: FormData, name: string) => text(fd, name) || null;

export type FieldErrors = Record<string, string[] | undefined>;
export const fieldErrors = (error: z.ZodError) => z.flattenError(error).fieldErrors as FieldErrors;

const required = z.string().min(1, "Requis");
const requiredLocalized = z.object({ fr: required, en: required });
// Optional localized text: null when both languages are empty.
const optionalLocalized = z.object({ fr: z.string(), en: z.string() }).transform((v) => (v.fr || v.en ? v : null));
const stringLines = z.object({ fr: z.array(z.string()), en: z.array(z.string()) });
// http(s) only: these links are rendered as hrefs on the public site.
const optionalUrl = z.url({ protocol: /^https?$/, error: "URL http(s) invalide" }).nullable();

// Keys of the icon map in src/components/sections/Projects.tsx.
export const projectIcons = ["folder", "bot", "database", "file-code", "sheet", "toy-brick"] as const;
export type ProjectIcon = (typeof projectIcons)[number];

export const projectSchema = z.object({
  title: requiredLocalized,
  description: requiredLocalized,
  role: optionalLocalized,
  context: optionalLocalized,
  result: optionalLocalized,
  features: stringLines,
  tags: z.array(z.string()),
  stack: z.array(z.string()),
  icon: z.enum(projectIcons, { error: "Icône inconnue" }),
  github_url: optionalUrl,
  demo_url: optionalUrl,
});

export const parseProject = (fd: FormData) =>
  projectSchema.safeParse({
    title: localized(fd, "title"),
    description: localized(fd, "description"),
    role: localized(fd, "role"),
    context: localized(fd, "context"),
    result: localized(fd, "result"),
    features: localizedLines(fd, "features"),
    tags: lines(fd, "tags"),
    stack: lines(fd, "stack"),
    icon: text(fd, "icon"),
    github_url: optionalText(fd, "github_url"),
    demo_url: optionalText(fd, "demo_url"),
  });

// <input type="month"> gives YYYY-MM; rows store the 1st of the month.
const month = z.string().regex(/^\d{4}-\d{2}$/, "Mois requis").transform((m) => `${m}-01`);

export const experienceSchema = z
  .object({
    organization: required,
    kind: z.enum(["work", "education"], { error: "Type inconnu" }),
    role: requiredLocalized,
    description: requiredLocalized,
    achievements: stringLines,
    start_date: month,
    end_date: month.nullable(),
  })
  .refine((e) => e.end_date === null || e.end_date >= e.start_date, { path: ["end_date"], error: "La fin doit suivre le début." });

export const parseExperience = (fd: FormData) => {
  const ongoing = fd.get("ongoing") === "on";
  return experienceSchema.safeParse({
    organization: text(fd, "organization"),
    kind: text(fd, "kind"),
    role: localized(fd, "role"),
    description: localized(fd, "description"),
    achievements: localizedLines(fd, "achievements"),
    start_date: text(fd, "start"),
    // Ongoing clears the end date; otherwise an empty end fails the month check.
    end_date: ongoing ? null : text(fd, "end"),
  });
};
