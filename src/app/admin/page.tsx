import Link from "next/link";
import { CircleAlert, CircleCheck } from "lucide-react";
import fr from "@/dictionaries/fr.json";
import { requireAdmin } from "@/lib/admin";
import { isUnread, recentChanges, todos } from "@/lib/admin-dashboard";
import { AvailabilitySwitch } from "./_components/AvailabilitySwitch";
import { loadContent, loadLeads } from "./_components/data";
import { CollectionList, dateTime, LeadList, Panel, rowLink, today } from "./_components/Panel";

export default async function Dashboard() {
  await requireAdmin();
  const [content, leads] = await Promise.all([loadContent(), loadLeads()]);
  const unread = leads.filter(isUnread).length;
  const tasks = todos(content);
  const changes = recentChanges(content);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-[1.75rem] font-bold lg:text-4xl">Bonjour Mayeul</h1>
        <p className="mt-1 text-muted-foreground first-letter:uppercase">{today()}</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-12">
        <AvailabilitySwitch
          available={content.profile.availability_status === "available"}
          texts={{ available: fr.hero.available, unavailable: fr.hero.unavailable }}
        />

        <Panel
          title={unread ? `Demandes · ${unread} non lue${unread > 1 ? "s" : ""}` : "Demandes"}
          link={{ href: "/admin/leads", label: "Tout voir" }}
          className="lg:col-span-8 lg:row-span-2 lg:self-start"
        >
          {leads.length ? (
            <LeadList leads={leads.slice(0, 3)} />
          ) : (
            <p className="p-4 text-muted-foreground">
              Aucune demande pour l’instant. Les messages du formulaire de contact arriveront ici.
            </p>
          )}
        </Panel>

        <Panel title="À faire" className="lg:col-span-4">
          {tasks.length ? (
            <ul className="divide-y">
              {tasks.map((t) => (
                <li key={t.text}>
                  <Link href={t.href} className={rowLink}>
                    <CircleAlert aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1 text-sm break-words">{t.text}</span>
                    <span className="shrink-0 text-sm font-semibold underline underline-offset-4">{t.action}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-3 p-4">
              <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-accent-ink" />
              Tout est à jour.
            </p>
          )}
        </Panel>

        <Panel title="Contenu" className="lg:col-span-7">
          <CollectionList content={content} />
        </Panel>

        <Panel title="Dernières modifications" className="lg:col-span-5">
          {changes.length ? (
            <ul className="divide-y">
              {changes.map((c) => (
                <li key={c.href}>
                  <Link href={c.href} className={rowLink}>
                    <span className="min-w-0 flex-1 truncate text-sm">{c.label}</span>
                    <time dateTime={c.updated_at} className="shrink-0 text-sm text-muted-foreground tabular-nums">
                      {dateTime(c.updated_at)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-4 text-muted-foreground">Aucune modification datée pour l’instant.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}
