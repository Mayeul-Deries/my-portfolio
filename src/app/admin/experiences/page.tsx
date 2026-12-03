import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/lib/admin";
import type { ExperienceRow } from "@/lib/content";
import { db } from "@/lib/db";
import { ConfirmButton } from "../fields";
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
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Expériences</h1>
        <Button asChild>
          <Link href="/admin/experiences/new">Nouvelle expérience</Link>
        </Button>
      </div>
      <p role="status" className="text-sm text-primary">
        {saved && "Enregistré, en ligne immédiatement."}
      </p>
      <ul className="space-y-2">
        {experiences.map((e) => (
          <li key={e.id}>
            <Card className="flex-row flex-wrap items-center gap-3 p-4">
              <span className="font-medium">{e.organization}</span>
              <span className="text-sm text-muted-foreground">
                {e.kind === "work" ? "Pro" : "Formation"} · {month(e.start_date)} → {e.end_date ? month(e.end_date) : "en cours"}
              </span>
              <Badge variant={e.published ? "default" : "outline"}>{e.published ? "Publié" : "Masqué"}</Badge>
              <div className="ml-auto flex flex-wrap items-center gap-1">
                <form action={toggleExperience.bind(null, e.id, e.published)}>
                  <Button type="submit" variant="outline" size="sm">
                    {e.published ? "Masquer" : "Publier"}
                  </Button>
                </form>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/admin/experiences/${e.id}`}>Éditer</Link>
                </Button>
                <form action={deleteExperience.bind(null, e.id)}>
                  <ConfirmButton
                    message={`Supprimer « ${e.organization} » ?`}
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
