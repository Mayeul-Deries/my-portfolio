import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/lib/admin";
import type { LeadRow } from "@/lib/content";
import { db } from "@/lib/db";
import { ConfirmButton } from "../fields";
import { deleteLead } from "./actions";

// The server runs in UTC.
const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

export default async function LeadsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const { data, error } = await db
    .from("leads")
    .select("id, created_at, name, email, company, project_type, budget, message, locale, source")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Failed to load leads: ${error.message}`);
  const leads = data as LeadRow[];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Demandes</h1>
      <p role="status" className="text-sm text-primary">
        {saved && "Demande supprimée."}
      </p>
      {!leads.length && <p className="text-sm text-muted-foreground">Aucune demande pour le moment.</p>}
      <ul className="space-y-2">
        {leads.map((l) => (
          <li key={l.id}>
            <Card className="gap-2 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-medium">{l.name}</span>
                <a href={`mailto:${l.email}`} className="text-sm text-primary underline">
                  {l.email}
                </a>
                <form action={deleteLead.bind(null, l.id)} className="ml-auto">
                  <ConfirmButton
                    message={`Supprimer définitivement la demande de « ${l.name} » ?`}
                    className="h-8 rounded-md px-3 text-sm font-medium text-destructive hover:bg-destructive/10"
                  >
                    Supprimer
                  </ConfirmButton>
                </form>
              </div>
              <p className="text-xs text-muted-foreground">
                {[date.format(new Date(l.created_at)), l.company, l.project_type, l.budget, l.locale.toUpperCase(), l.source]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p className="whitespace-pre-wrap break-words text-sm">{l.message}</p>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
