import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { filterRows, type ListFilter } from "@/lib/admin-crud";
import type { ProjectRow } from "@/lib/content";
import { db, mediaUrl } from "@/lib/db";
import { localePath } from "@/lib/routes";
import { projectKinds } from "@/lib/schemas";
import { AdminList } from "../AdminList";
import { deleteProject, featureProject, moveProject, togglePublished } from "./actions";

type Props = { searchParams: Promise<{ saved?: string; q?: string; statut?: string }> };

export default async function ProjectsAdmin({ searchParams }: Props) {
  await requireAdmin();
  const { saved, q = "", statut } = await searchParams;
  const { data, error } = await db.from("projects").select("*").order("sort_order");
  if (error) throw new Error(`Failed to load projects: ${error.message}`);
  const projects = data as ProjectRow[];
  const status = (["publies", "masques", "avant"] as const).find((s): s is ListFilter => s === statut);

  const rows = projects.map((p) => ({
    id: p.id,
    label: p.title.fr,
    search: [p.title.fr, p.title.en, ...p.stack].join(" "),
    detail: (
      <>
        <span>{[p.kind && projectKinds[p.kind], p.year].filter(Boolean).join(" · ")}</span>
        {p.stack.slice(0, 3).map((tech) => (
          <span key={tech} className="hidden rounded-md bg-secondary px-1.5 text-xs text-secondary-foreground sm:inline">
            {tech}
          </span>
        ))}
        {p.stack.length > 3 && <span className="hidden text-xs sm:inline">+{p.stack.length - 3}</span>}
      </>
    ),
    thumb: p.image_path ? (
      <Image src={mediaUrl(p.image_path)} alt="" width={64} height={40} className="h-10 w-16 shrink-0 rounded-md border object-cover" />
    ) : (
      <span className="grid h-10 w-16 shrink-0 place-items-center rounded-md bg-secondary">
        <ImageIcon aria-hidden="true" className="size-4 text-muted-foreground" />
      </span>
    ),
    published: p.published,
    noPage: p.published && !p.slug,
    featured: p.featured,
    viewHref: p.published && p.slug ? localePath("fr", "work") : undefined,
  }));

  return (
    <AdminList
      title="Réalisations"
      newLabel="Nouvelle réalisation"
      basePath="/admin/projects"
      saved={saved}
      total={rows.length}
      rows={filterRows(rows, q, status)}
      empty="Aucune réalisation. Une étude de cas publiée apparaît sur le site sans redéploiement."
      search={{ q, label: "Rechercher un titre ou une techno" }}
      filters={{ status }}
      toggle={togglePublished}
      move={moveProject}
      feature={featureProject}
      remove={deleteProject}
    />
  );
}
