import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import type { ExperienceRow } from "@/lib/content";
import { db } from "@/lib/db";
import { deleteExperience, saveExperience } from "../actions";
import { ExperienceForm } from "./ExperienceForm";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function ExperienceEdit({ params, searchParams }: Props) {
  await requireAdmin();
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  let experience: ExperienceRow | null = null;
  if (id !== "new") {
    const { data } = await db.from("experiences").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    experience = data;
  }

  return (
    <ExperienceForm
      key={saved ?? "initial"}
      saved={!!saved}
      action={saveExperience.bind(null, experience?.id ?? null)}
      remove={experience ? deleteExperience.bind(null, experience.id) : undefined}
      experience={experience}
    />
  );
}
