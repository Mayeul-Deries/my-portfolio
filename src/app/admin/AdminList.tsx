import Form from "next/form";
import Link from "next/link";
import { ArrowDown, ArrowUp, ExternalLink, Plus, Search, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DialogConfirm } from "@/components/ui/dialog-confirm";
import { Menu } from "@/components/ui/menu";
import type { ListFilter } from "@/lib/admin-crud";
import { cn } from "@/lib/utils";

export type AdminRow = {
  id: string;
  label: string;
  /** Text the search matches; defaults to the label. */
  search?: string;
  detail?: React.ReactNode;
  thumb?: React.ReactNode;
  published: boolean;
  /** Published, yet visitors cannot see it: the row has no public page. */
  noPage?: boolean;
  featured?: boolean;
  /** Public page of a published row. */
  viewHref?: string;
};

type Props = {
  title: string;
  newLabel: string;
  basePath: string;
  /** Set after a deletion. */
  saved?: string;
  /** Rows to show, already searched and filtered. */
  rows: AdminRow[];
  /** Number of rows before searching and filtering. */
  total: number;
  empty: string;
  /** Search box, with its placeholder. */
  search?: { q: string; label: string };
  /** Status tabs; the current one comes from ?statut=. */
  filters?: { status?: ListFilter };
  toggle: (id: string, published: boolean) => Promise<void>;
  remove: (id: string) => Promise<void>;
  // Omitted for lists with a natural order (experiences: by date).
  move?: (id: string, dir: -1 | 1) => Promise<void>;
  feature?: (id: string, featured: boolean) => Promise<void>;
};

const FILTERS: [ListFilter | undefined, string][] = [
  [undefined, "Tous"],
  ["publies", "Publiés"],
  ["masques", "Masqués"],
  ["avant", "Mis en avant"],
];

const item = "w-full justify-start";

export function AdminList({ title, newLabel, basePath, saved, rows, total, empty, search, filters, toggle, remove, move, feature }: Props) {
  const q = search?.q.trim() ?? "";
  const status = filters?.status;
  const narrowed = !!q || !!status;
  // Moving a row among hidden ones would look like nothing happened.
  const reorder = narrowed ? undefined : move;
  const filterHref = (value?: ListFilter) => {
    const query = new URLSearchParams({ ...(q && { q }), ...(value && { statut: value }) }).toString();
    return query ? `${basePath}?${query}` : basePath;
  };
  const create = (
    <Button asChild>
      <Link href={`${basePath}/new`}>
        <Plus aria-hidden="true" />
        {newLabel}
      </Link>
    </Button>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{title}</h1>
        {create}
      </div>
      <p role="status" className="text-sm font-medium text-accent-ink empty:hidden">
        {saved && "Enregistré, en ligne immédiatement."}
      </p>

      {total > 0 && search && (
        <Form action={basePath} role="search" className="flex gap-2">
          {status && <input type="hidden" name="statut" value={status} />}
          <input
            // Remounts when the search is cleared by a link.
            key={q}
            type="search"
            name="q"
            defaultValue={q}
            aria-label={search.label}
            placeholder={search.label}
            className="min-h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-base"
          />
          <Button type="submit" variant="outline" size="icon" aria-label="Rechercher">
            <Search aria-hidden="true" />
          </Button>
        </Form>
      )}
      {total > 0 && filters && (
        <nav aria-label="Filtrer" className="flex flex-wrap gap-2">
          {FILTERS.map(([value, label]) => (
            <Link
              key={label}
              href={filterHref(value)}
              aria-current={status === value ? "page" : undefined}
              className="inline-flex min-h-11 items-center rounded-full border border-input bg-card px-4 text-sm font-medium aria-[current=page]:border-transparent aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
      {narrowed && move && rows.length > 1 && <p className="text-sm text-muted-foreground">Affichez toute la liste pour changer l’ordre.</p>}

      {rows.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-2xl border bg-card p-6">
          <p className="max-w-prose break-words">{total === 0 ? empty : q ? `Rien ne correspond à « ${q} ».` : "Rien ne correspond à ce filtre."}</p>
          {total === 0 ? (
            create
          ) : (
            <Button asChild variant="outline">
              <Link href={basePath}>{q ? "Effacer la recherche" : "Voir tout"}</Link>
            </Button>
          )}
        </div>
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {rows.map((row, i) => {
            const first = i === 0;
            const last = i === rows.length - 1;
            return (
              // The title link is stretched over the row; the controls sit above it.
              <li key={row.id} className="relative flex items-center gap-3 p-3 first:rounded-t-2xl last:rounded-b-2xl hover:bg-secondary sm:p-4">
                {row.thumb}
                <div className="min-w-0 flex-1 space-y-1">
                  <Link href={`${basePath}/${row.id}`} className="line-clamp-2 font-semibold break-words after:absolute after:inset-0">
                    {row.label}
                  </Link>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                    {row.noPage ? (
                      <Badge variant="outline" className="border-warning text-warning">
                        Publié, sans page
                      </Badge>
                    ) : (
                      <Badge variant={row.published ? "accent" : "outline"}>{row.published ? "Publié" : "Masqué"}</Badge>
                    )}
                    {feature && row.featured && (
                      <span className="inline-flex items-center gap-1 font-medium text-accent-ink sm:hidden">
                        <Star aria-hidden="true" className="size-3.5 fill-current" />
                        En avant
                      </span>
                    )}
                    {row.detail}
                  </div>
                </div>
                <div className="relative z-10 flex shrink-0 items-center gap-1">
                  {feature && (
                    <form action={feature.bind(null, row.id, !row.featured)} className="hidden sm:block">
                      <Button type="submit" variant="ghost" size="icon" aria-pressed={!!row.featured} aria-label={`Mise en avant : ${row.label}`}>
                        <Star aria-hidden="true" className={cn(row.featured && "fill-current text-accent-ink")} />
                      </Button>
                    </form>
                  )}
                  {reorder && (
                    <div className="hidden gap-1 md:flex">
                      <form action={reorder.bind(null, row.id, -1)}>
                        <Button type="submit" variant="ghost" size="icon" disabled={first} aria-label={`Monter ${row.label}`}>
                          <ArrowUp aria-hidden="true" />
                        </Button>
                      </form>
                      <form action={reorder.bind(null, row.id, 1)}>
                        <Button type="submit" variant="ghost" size="icon" disabled={last} aria-label={`Descendre ${row.label}`}>
                          <ArrowDown aria-hidden="true" />
                        </Button>
                      </form>
                    </div>
                  )}
                  <Menu label={`Actions pour ${row.label}`}>
                    <Button asChild variant="ghost" className={item}>
                      <Link href={`${basePath}/${row.id}`}>Modifier</Link>
                    </Button>
                    <form action={toggle.bind(null, row.id, row.published)}>
                      <Button type="submit" variant="ghost" className={item}>
                        {row.published ? "Masquer" : "Publier"}
                      </Button>
                    </form>
                    {feature && (
                      <form action={feature.bind(null, row.id, !row.featured)}>
                        <Button type="submit" variant="ghost" className={item}>
                          {row.featured ? "Retirer la mise en avant" : "Mettre en avant"}
                        </Button>
                      </form>
                    )}
                    {reorder && !first && (
                      <form action={reorder.bind(null, row.id, -1)}>
                        <Button type="submit" variant="ghost" className={item}>
                          Monter
                        </Button>
                      </form>
                    )}
                    {reorder && !last && (
                      <form action={reorder.bind(null, row.id, 1)}>
                        <Button type="submit" variant="ghost" className={item}>
                          Descendre
                        </Button>
                      </form>
                    )}
                    {row.viewHref && (
                      <Button asChild variant="ghost" className={item}>
                        <a href={row.viewHref} target="_blank" rel="noopener">
                          Voir la page
                          <ExternalLink aria-hidden="true" />
                        </a>
                      </Button>
                    )}
                    <div className="[&>button]:w-full [&>button]:justify-start">
                      <DialogConfirm name={row.label} action={remove.bind(null, row.id)} />
                    </div>
                  </Menu>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
