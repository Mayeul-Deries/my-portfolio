import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import type { ProjectRow } from "@/lib/content";
import { db, mediaUrl } from "@/lib/db";
import { deleteProject, saveProject } from "../actions";
import { ProjectForm } from "./ProjectForm";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function ProjectEdit({ params, searchParams }: Props) {
  await requireAdmin();
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  let project: ProjectRow | null = null;
  if (id !== "new") {
    const { data } = await db.from("projects").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    project = data;
  }

  return (
    <ProjectForm
      key={saved ?? "initial"}
      saved={!!saved}
      action={saveProject.bind(null, project?.id ?? null)}
      remove={project ? deleteProject.bind(null, project.id) : undefined}
      project={project}
      imageUrl={project?.image_path ? mediaUrl(project.image_path) : null}
    />
  );
}
