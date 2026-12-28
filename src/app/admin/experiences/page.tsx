import { requireAdmin } from "@/lib/admin";
import type { ExperienceRow } from "@/lib/content";
import { db } from "@/lib/db";
import { AdminList } from "../AdminList";
import { deleteExperience, toggleExperience } from "./actions";

const month = (date: string) => new Date(date).toLocaleDateString("fr-FR", { month: "short", year: "numeric", timeZone: "UTC" });

export default async function ExperiencesAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const { data, error } = await db.from("experiences").select("*").order("start_date", { ascending: false });
  if (error) throw new Error(`Failed to load experiences: ${error.message}`);
  const experiences = data as ExperienceRow[];

  return (
    <AdminList
      title="Parcours"
      newLabel="Nouvelle expérience"
      basePath="/admin/experiences"
      saved={saved}
      total={experiences.length}
      empty="Aucune expérience. Ajoutez un poste ou une formation."
      rows={experiences.map((e) => ({
        id: e.id,
        label: `${e.role.fr} · ${e.organization}`,
        detail: (
          <span>
            {e.kind === "work" ? "Pro" : "Formation"} · {month(e.start_date)} → {e.end_date ? month(e.end_date) : "en cours"}
          </span>
        ),
        published: e.published,
      }))}
      toggle={toggleExperience}
      remove={deleteExperience}
    />
  );
}
