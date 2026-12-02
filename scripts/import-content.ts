// One-shot import of content/*.json into Supabase.
// Run: node --env-file=.env.local scripts/import-content.ts
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false },
});

const dir = path.join(process.cwd(), "content");
const read = (file: string) => JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
const readAll = (name: string) =>
  fs
    .readdirSync(path.join(dir, name))
    .filter((f) => f.endsWith(".json"))
    .map((f) => read(path.join(name, f)));

async function check<T>(label: string, req: PromiseLike<{ data: T; error: unknown; count?: number | null }>) {
  const { data, error, count } = await req;
  if (error) throw new Error(`${label}: ${JSON.stringify(error)}`);
  return { data: data!, count };
}

for (const table of ["projects", "experiences", "profile"]) {
  const { count } = await check(table, db.from(table).select("*", { count: "exact", head: true }));
  if (count) throw new Error(`Table ${table} is not empty (${count} rows): this import is one-shot, aborting.`);
}

const projects = readAll("projects").map((p) => ({
  title: { fr: p.title, en: p.title },
  description: p.description,
  features: p.features,
  tags: p.tags,
  stack: p.stack,
  icon: p.icon,
  github_url: p.github ?? null,
  demo_url: p.demo ?? null,
  sort_order: p.order,
  published: true,
}));

const experiences = readAll("experiences").map((e) => ({
  organization: e.company,
  kind: e.type,
  role: e.role,
  description: e.description,
  start_date: `${e.start}-01-01`,
  end_date: e.end ? `${e.end}-01-01` : null,
  published: true,
}));

const { linkedin, github, ...profile } = read("profile.json");

const inserted = {
  projects: (await check("projects", db.from("projects").insert(projects).select("id"))).data.length,
  experiences: (await check("experiences", db.from("experiences").insert(experiences).select("id"))).data.length,
  profile: (await check("profile", db.from("profile").insert({ id: 1, ...profile, linkedin_url: linkedin, github_url: github }).select("id"))).data.length,
};

console.log("Inserted:", inserted);
console.warn("Experience months are placeholders (January), fix them in /admin before merging.");
