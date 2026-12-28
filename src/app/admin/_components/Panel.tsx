import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { collections, collectionStats, isUnread, type AdminContent } from "@/lib/admin-dashboard";
import type { LeadRow } from "@/lib/content";
import { cn } from "@/lib/utils";

// The server runs in UTC.
const format = (options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("fr-FR", { ...options, timeZone: "Europe/Paris" });
  return (iso: string | number) => f.format(new Date(iso));
};
export const shortDate = format({ day: "numeric", month: "short" });
export const dateTime = format({ day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const longDateTime = format({ dateStyle: "full", timeStyle: "short" });
const longDate = format({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const today = () => longDate(Date.now());

export function Panel({
  title,
  link,
  className,
  children,
}: {
  title?: string;
  link?: { href: string; label: string };
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className={cn("gap-0 overflow-hidden py-0", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b px-4">
          <h2 className="py-4 font-sans text-base font-semibold tracking-normal">{title}</h2>
          {link && (
            <Link
              href={link.href}
              className="flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              {link.label}
            </Link>
          )}
        </div>
      )}
      {children}
    </Card>
  );
}

export const rowLink = "flex min-h-11 items-center gap-3 px-4 py-3 hover:bg-secondary focus-visible:-outline-offset-2";

export function LeadList({ leads }: { leads: LeadRow[] }) {
  return (
    <ul className="divide-y">
      {leads.map((l) => {
        const unread = isUnread(l);
        return (
          <li key={l.id}>
            <Link href={`/admin/leads/${l.id}`} className={rowLink}>
              <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", unread ? "bg-accent-ink" : "bg-border")} />
              <span className="min-w-0 flex-1">
                <span className={cn("block truncate", unread ? "font-semibold" : "font-medium")}>
                  {unread && <span className="sr-only">Non lue : </span>}
                  {l.name}
                </span>
                <span className="block truncate text-sm text-muted-foreground">
                  {[l.company, l.project_type, l.budget].filter(Boolean).join(" · ") || l.message}
                </span>
              </span>
              <time dateTime={l.created_at} className="shrink-0 text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                {shortDate(l.created_at)}
              </time>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// Shared by the dashboard and the mobile content hub.
export function CollectionList({ content }: { content: AdminContent }) {
  return (
    <ul className="divide-y">
      {collections.map((c) => {
        const { published, total, updatedAt } = collectionStats(content[c.key]);
        return (
          <li key={c.key} className="flex items-center gap-2 pr-3">
            <Link href={c.href} className={cn(rowLink, "min-w-0 flex-1")}>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 font-semibold">
                  {c.label}
                  {c.key === "testimonials" && !published && <Badge variant="secondary">masqué sur le site</Badge>}
                </span>
                <span className="block text-sm text-muted-foreground tabular-nums">
                  {published} / {total} publiés{updatedAt && ` · modifié le ${shortDate(updatedAt)}`}
                </span>
              </span>
            </Link>
            <Button asChild variant="outline" size="icon">
              <Link href={`${c.href}/new`} aria-label={c.newLabel} title={c.newLabel}>
                <Plus aria-hidden="true" />
              </Link>
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
