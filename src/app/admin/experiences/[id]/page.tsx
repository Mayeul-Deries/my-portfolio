import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import type { ExperienceRow } from "@/lib/content";
import { db } from "@/lib/db";
import { saveExperience } from "../actions";
import { ExperienceForm } from "./ExperienceForm";

export default async function ExperienceEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  let experience: ExperienceRow | null = null;
  if (id !== "new") {
    const { data } = await db.from("experiences").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    experience = data;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{experience ? `Éditer « ${experience.organization} »` : "Nouvelle expérience"}</h1>
      <ExperienceForm action={saveExperience.bind(null, experience?.id ?? null)} experience={experience} />
    </div>
  );
}
