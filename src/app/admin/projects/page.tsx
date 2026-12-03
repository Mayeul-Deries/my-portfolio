import Link from "next/link";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/lib/admin";
import type { ProjectRow } from "@/lib/content";
import { db } from "@/lib/db";
import { ConfirmButton } from "../fields";
import { deleteProject, moveProject, togglePublished } from "./actions";

export default async function ProjectsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const { data, error } = await db.from("projects").select("id, title, published").order("sort_order");
  if (error) throw new Error(`Failed to load projects: ${error.message}`);
  const projects = data as Pick<ProjectRow, "id" | "title" | "published">[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Projets</h1>
        <Button asChild>
          <Link href="/admin/projects/new">Nouveau projet</Link>
        </Button>
      </div>
      <p role="status" className="text-sm text-primary">
        {saved && "Enregistré, en ligne immédiatement."}
      </p>
      <ul className="space-y-2">
        {projects.map((p, i) => (
          <li key={p.id}>
            <Card className="flex-row flex-wrap items-center gap-3 p-4">
              <span className="font-medium">{p.title.fr}</span>
              <Badge variant={p.published ? "default" : "outline"}>{p.published ? "Publié" : "Masqué"}</Badge>
              <div className="ml-auto flex flex-wrap items-center gap-1">
                <form action={moveProject.bind(null, p.id, -1)}>
                  <Button type="submit" variant="ghost" size="icon" disabled={i === 0} aria-label={`Monter ${p.title.fr}`}>
                    <ArrowUp />
                  </Button>
                </form>
                <form action={moveProject.bind(null, p.id, 1)}>
                  <Button type="submit" variant="ghost" size="icon" disabled={i === projects.length - 1} aria-label={`Descendre ${p.title.fr}`}>
                    <ArrowDown />
                  </Button>
                </form>
                <form action={togglePublished.bind(null, p.id, p.published)}>
                  <Button type="submit" variant="outline" size="sm">
                    {p.published ? "Masquer" : "Publier"}
                  </Button>
                </form>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/admin/projects/${p.id}`}>Éditer</Link>
                </Button>
                <form action={deleteProject.bind(null, p.id)}>
                  <ConfirmButton
                    message={`Supprimer « ${p.title.fr} » ?`}
                    className="h-8 rounded-md px-3 text-sm font-medium text-destructive hover:bg-destructive/10"
                  >
                    Supprimer
                  </ConfirmButton>
                </form>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
