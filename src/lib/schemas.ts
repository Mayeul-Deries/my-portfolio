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

// URL segment: "Café & Co" → "cafe-co".
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replaceAll("œ", "oe")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const slug = z.string().regex(/^[a-z0-9-]+$/, "Minuscules, chiffres et tirets uniquement");
// Left empty, the slug comes from the French title.
const slugField = (fd: FormData) => text(fd, "slug") || slugify(text(fd, "title_fr"));

// One "value | label FR | label EN" line per metric.
const metric = z.string().transform((line, ctx) => {
  const [value, fr, en, ...rest] = line.split("|").map((s) => s.trim());
  if (value && fr && en && !rest.length) return { value, label: { fr, en } };
  ctx.addIssue({ code: "custom", message: `« ${line} » : attendu « valeur | libellé FR | libellé EN ».` });
  return z.NEVER;
});

// Honest label shown on every case study.
export const projectKinds = { client: "Client", personal: "Personnel", school: "École" } as const;
export type ProjectKind = keyof typeof projectKinds;

// Still edited in the admin; the public case-study cards do not display it.
export const projectIcons = ["folder", "bot", "database", "file-code", "sheet", "toy-brick"] as const;
export type ProjectIcon = (typeof projectIcons)[number];

export const projectSchema = z.object({
  title: requiredLocalized,
  slug,
  kind: z.enum(Object.keys(projectKinds) as [ProjectKind, ...ProjectKind[]], { error: "Choisis un type" }),
  client: z.string().nullable(),
  year: z
    .string()
    .regex(/^20\d{2}$/, "Année sur 4 chiffres")
    .transform(Number)
    .nullable(),
  solution: optionalLocalized,
  metrics: z.array(metric),
  featured: z.boolean(),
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
    slug: slugField(fd),
    kind: text(fd, "kind"),
    client: optionalText(fd, "client"),
    year: optionalText(fd, "year"),
    solution: localized(fd, "solution"),
    metrics: lines(fd, "metrics"),
    featured: fd.get("featured") === "on",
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

const requiredUrl = z.url({ protocol: /^https?$/, error: "URL http(s) invalide" });
const nonEmptyLines = z.array(z.string()).min(1, "Au moins une ligne");

export const availabilityStatuses = { available: "Disponible", unavailable: "Complet" } as const;
export type AvailabilityStatus = keyof typeof availabilityStatuses;

export const profileSchema = z.object({
  bio: requiredLocalized,
  roles: z.object({ fr: nonEmptyLines, en: nonEmptyLines }),
  skills: z.array(z.string()),
  location: requiredLocalized,
  headline: optionalLocalized,
  availability_status: z.enum(["available", "unavailable"], { error: "Statut inconnu" }),
  booking_url: optionalUrl,
  email: z.email({ error: "Email invalide" }),
  // Digits only, country code included: Contact builds the wa.me link from it.
  whatsapp: z.string().regex(/^\d{8,15}$/, "8 à 15 chiffres, indicatif inclus, sans + ni espaces"),
  linkedin_url: requiredUrl,
  github_url: requiredUrl,
});

export const parseProfile = (fd: FormData) =>
  profileSchema.safeParse({
    bio: localized(fd, "bio"),
    roles: localizedLines(fd, "roles"),
    skills: lines(fd, "skills"),
    location: localized(fd, "location"),
    headline: localized(fd, "headline"),
    availability_status: text(fd, "availability_status"),
    booking_url: optionalText(fd, "booking_url"),
    email: text(fd, "email"),
    whatsapp: text(fd, "whatsapp"),
    linkedin_url: text(fd, "linkedin_url"),
    github_url: text(fd, "github_url"),
  });

export const legalSchema = z.object({
  legal_name: z.string().nullable(),
  legal_status: z.string().nullable(),
  siret: z
    .string()
    .regex(/^\d{14}$/, "14 chiffres")
    .nullable(),
  address: z.string().nullable(),
  publication_director: z.string().nullable(),
  vat_note: optionalLocalized,
  host_name: z.string().nullable(),
  host_address: z.string().nullable(),
  host_url: optionalUrl,
});

// Its own form, not part of parseProfile: saving the profile must not blank the legal notice.
export const parseLegal = (fd: FormData) =>
  legalSchema.safeParse({
    legal_name: optionalText(fd, "legal_name"),
    legal_status: optionalText(fd, "legal_status"),
    // A SIRET is usually typed in groups.
    siret: optionalText(fd, "siret")?.replace(/\s/g, "") ?? null,
    address: optionalText(fd, "address"),
    publication_director: optionalText(fd, "publication_director"),
    vat_note: localized(fd, "vat_note"),
    host_name: optionalText(fd, "host_name"),
    host_address: optionalText(fd, "host_address"),
    host_url: optionalText(fd, "host_url"),
  });

// One per kind of offer; the public icon map comes with the redesign.
export const serviceIcons = ["globe", "layout-dashboard", "workflow", "app-window"] as const;
export type ServiceIcon = (typeof serviceIcons)[number];

export const serviceSchema = z.object({
  slug,
  title: requiredLocalized,
  summary: requiredLocalized,
  deliverables: stringLines,
  price_from: z
    .string()
    .regex(/^\d{1,7}$/, "Montant entier en euros")
    .transform(Number)
    .nullable(),
  icon: z.enum(serviceIcons, { error: "Icône inconnue" }),
});

export const parseService = (fd: FormData) =>
  serviceSchema.safeParse({
    slug: slugField(fd),
    title: localized(fd, "title"),
    summary: localized(fd, "summary"),
    deliverables: localizedLines(fd, "deliverables"),
    // "1 790" is how the amount is usually typed.
    price_from: optionalText(fd, "price_from")?.replace(/\s/g, "") ?? null,
    icon: text(fd, "icon"),
  });

export const testimonialSchema = z.object({
  author: required,
  author_role: optionalLocalized,
  company: z.string().nullable(),
  quote: requiredLocalized,
  project_id: z.uuid({ error: "Projet inconnu" }).nullable(),
});

export const parseTestimonial = (fd: FormData) =>
  testimonialSchema.safeParse({
    author: text(fd, "author"),
    author_role: localized(fd, "author_role"),
    company: optionalText(fd, "company"),
    quote: localized(fd, "quote"),
    project_id: optionalText(fd, "project_id"),
  });

export const faqSchema = z.object({ question: requiredLocalized, answer: requiredLocalized });

export const parseFaq = (fd: FormData) => faqSchema.safeParse({ question: localized(fd, "question"), answer: localized(fd, "answer") });
