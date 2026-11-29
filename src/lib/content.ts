import fs from "node:fs";
import path from "node:path";
import type { Locale, Localized } from "@/lib/i18n";

type Project = {
  title: string;
  order: number;
  tags: string[];
  icon: string;
  stack: string[];
  github?: string;
  demo?: string;
  description: Localized<string>;
  features: Localized<string[]>;
};

type Experience = {
  company: string;
  type: "work" | "education";
  start: number;
  end?: number | null;
  role: Localized<string>;
  description: Localized<string>;
};

type Profile = {
  bio: Localized<string>;
  roles: Localized<string[]>;
  skills: string[];
  location: Localized<string>;
  email: string;
  whatsapp: string;
  linkedin: string;
  github: string;
};

const dir = path.join(process.cwd(), "content");
const readJson = <T>(file: string): T => JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
const readCollection = <T>(name: string): T[] =>
  fs
    .readdirSync(path.join(dir, name))
    .filter((f) => f.endsWith(".json"))
    .map((f) => readJson<T>(path.join(name, f)));

// Content files hold both languages; components only ever see the strings of the current one.
export function getContent(lang: Locale) {
  const { bio, roles, location, ...profile } = readJson<Profile>("profile.json");
  const projects = readCollection<Project>("projects")
    .sort((a, b) => a.order - b.order)
    .map(({ description, features, ...p }) => ({ ...p, description: description[lang], features: features[lang] }));
  const experiences = readCollection<Experience>("experiences")
    .sort((a, b) => b.start - a.start || (b.end ?? Infinity) - (a.end ?? Infinity))
    // Keystatic omits an empty end year; components expect null for "ongoing".
    .map(({ role, description, end = null, ...e }) => ({ ...e, end, role: role[lang], description: description[lang] }));

  // The number is sent reversed so it never appears as-is in the HTML; Contact rebuilds it on click.
  const whatsapp = [...profile.whatsapp].reverse().join("");

  return { profile: { ...profile, whatsapp, bio: bio[lang], roles: roles[lang], location: location[lang] }, projects, experiences };
}

export type Content = ReturnType<typeof getContent>;
