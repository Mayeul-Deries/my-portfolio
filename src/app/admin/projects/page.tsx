import { requireAdmin } from "@/lib/admin";
import type { ProjectRow } from "@/lib/content";
import { db } from "@/lib/db";
import { AdminList } from "../AdminList";
import { deleteProject, moveProject, togglePublished } from "./actions";

export default async function ProjectsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const { data, error } = await db.from("projects").select("id, title, published").order("sort_order");
  if (error) throw new Error(`Failed to load projects: ${error.message}`);
  const projects = data as Pick<ProjectRow, "id" | "title" | "published">[];

  return (
    <AdminList
      title="Projets"
      newLabel="Nouveau projet"
      basePath="/admin/projects"
      saved={saved}
      rows={projects.map((p) => ({ id: p.id, label: p.title.fr, published: p.published }))}
      toggle={togglePublished}
      move={moveProject}
      remove={deleteProject}
    />
  );
}
