import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { isUnread } from "@/lib/admin-dashboard";
import { cn } from "@/lib/utils";
import { loadLeads } from "../_components/data";
import { LeadList, Panel } from "../_components/Panel";

export default async function LeadsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; status?: string }> }) {
  await requireAdmin();
  const { saved, status } = await searchParams;
  const leads = await loadLeads();
  const unread = leads.filter(isUnread);
  const onlyUnread = status === "unread";
  const shown = onlyUnread ? unread : leads;
  const filters = [
    { href: "/admin/leads", label: "Toutes", count: leads.length, current: !onlyUnread },
    { href: "/admin/leads?status=unread", label: "Non lues", count: unread.length, current: onlyUnread },
  ];

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-[1.75rem] font-bold lg:text-4xl">Demandes</h1>
      <p role="status" className="text-sm text-accent-ink empty:hidden">
        {saved && "Demande supprimée."}
      </p>
      <nav aria-label="Filtrer les demandes" className="inline-flex gap-1 rounded-lg bg-secondary p-1">
        {filters.map((f) => (
          <Link
            key={f.href}
            href={f.href}
            aria-current={f.current ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-2 rounded-md px-4 text-sm",
              f.current ? "bg-card font-semibold" : "text-muted-foreground",
            )}
          >
            {f.label}
            <span className="tabular-nums">{f.count}</span>
          </Link>
        ))}
      </nav>
      <Panel>
        {shown.length ? (
          <LeadList leads={shown} />
        ) : (
          <p className="p-4 text-muted-foreground">
            {onlyUnread && leads.length
              ? "Tout est lu."
              : "Aucune demande pour l’instant. Les messages du formulaire de contact arriveront ici."}
          </p>
        )}
      </Panel>
    </div>
  );
}
