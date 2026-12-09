import { requireAdmin } from "@/lib/admin";
import type { ExperienceRow } from "@/lib/content";
import { db } from "@/lib/db";
import { AdminList } from "../AdminList";
import { deleteExperience, toggleExperience } from "./actions";

const month = (date: string) => date.slice(0, 7);

export default async function ExperiencesAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const { data, error } = await db
    .from("experiences")
    .select("id, organization, kind, start_date, end_date, published")
    .order("start_date", { ascending: false });
  if (error) throw new Error(`Failed to load experiences: ${error.message}`);
  const experiences = data as Omit<ExperienceRow, "role" | "description" | "achievements">[];

  return (
    <AdminList
      title="Expériences"
      newLabel="Nouvelle expérience"
      basePath="/admin/experiences"
      saved={saved}
      rows={experiences.map((e) => ({
        id: e.id,
        label: e.organization,
        detail: `${e.kind === "work" ? "Pro" : "Formation"} · ${month(e.start_date)} → ${e.end_date ? month(e.end_date) : "en cours"}`,
        published: e.published,
      }))}
      toggle={toggleExperience}
      remove={deleteExperience}
    />
  );
}
