import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import type { ProjectRow } from "@/lib/content";
import { db, mediaUrl } from "@/lib/db";
import { saveProject } from "../actions";
import { ProjectForm } from "./ProjectForm";

export default async function ProjectEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  let project: ProjectRow | null = null;
  if (id !== "new") {
    const { data } = await db.from("projects").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    project = data;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{project ? `Éditer « ${project.title.fr} »` : "Nouveau projet"}</h1>
      <ProjectForm
        action={saveProject.bind(null, project?.id ?? null)}
        project={project}
        imageUrl={project?.image_path ? mediaUrl(project.image_path) : null}
      />
    </div>
  );
}
