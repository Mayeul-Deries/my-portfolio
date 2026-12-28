import { redirect } from "next/navigation";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogConfirm } from "@/components/ui/dialog-confirm";
import { requireAdmin } from "@/lib/admin";
import { isUnread, replyHref } from "@/lib/admin-dashboard";
import type { LeadRow } from "@/lib/content";
import { db } from "@/lib/db";
import { longDateTime, Panel } from "../../_components/Panel";
import { deleteLead, markUnread } from "../actions";
import { MarkRead } from "./MarkRead";

export default async function LeadDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  // An unknown or malformed id (error 22P02) goes back to the inbox.
  const { data, error } = await db.from("leads").select("*").eq("id", id).maybeSingle();
  if (error && error.code !== "22P02") throw new Error(`Failed to load lead: ${error.message}`);
  if (!data) redirect("/admin/leads");
  const lead = data as LeadRow;

  const facts = [
    ["E-mail", lead.email],
    ["Entreprise", lead.company],
    ["Besoin", lead.project_type],
    ["Budget", lead.budget],
    ["Langue", lead.locale === "en" ? "Anglais" : "Français"],
    ["Origine", lead.source],
  ].filter(([, value]) => value);

  return (
    <article className="max-w-3xl space-y-4">
      {isUnread(lead) && <MarkRead id={lead.id} />}
      <header>
        <h1 className="text-[1.75rem] font-bold break-words lg:text-4xl">{lead.name}</h1>
        <p className="mt-1 text-muted-foreground">
          Reçue <time dateTime={lead.created_at}>{longDateTime(lead.created_at)}</time>
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <Button asChild size="lg" className="max-sm:w-full">
          <a href={replyHref(lead)}>
            <Mail aria-hidden="true" />
            Répondre
          </a>
        </Button>
        {/* Absent until 0003 adds read_at. */}
        {lead.read_at !== undefined && (
          <form action={markUnread.bind(null, lead.id)}>
            <Button type="submit" variant="outline">
              Marquer non lu
            </Button>
          </form>
        )}
        <div className="ml-auto">
          <DialogConfirm name={lead.name} action={deleteLead.bind(null, lead.id)}>
            La demande et les coordonnées de cette personne seront définitivement supprimées.
          </DialogConfirm>
        </div>
      </div>

      <Panel title="Message">
        <p className="p-4 break-words whitespace-pre-wrap">{lead.message}</p>
      </Panel>
      <Panel title="Coordonnées">
        <dl className="divide-y">
          {facts.map(([label, value]) => (
            <div key={label} className="flex gap-4 px-4 py-3">
              <dt className="w-24 shrink-0 text-muted-foreground">{label}</dt>
              <dd className="min-w-0 break-words select-all">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </article>
  );
}
