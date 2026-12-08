import Link from "next/link";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmButton } from "./fields";

type Props = {
  title: string;
  newLabel: string;
  basePath: string;
  saved?: string;
  rows: { id: string; label: string; detail?: string; published: boolean }[];
  toggle: (id: string, published: boolean) => Promise<void>;
  remove: (id: string) => Promise<void>;
  // Omitted for lists with a natural order (experiences: by date).
  move?: (id: string, dir: -1 | 1) => Promise<void>;
};

export function AdminList({ title, newLabel, basePath, saved, rows, toggle, remove, move }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{title}</h1>
        <Button asChild>
          <Link href={`${basePath}/new`}>{newLabel}</Link>
        </Button>
      </div>
      <p role="status" className="text-sm text-primary">
        {saved && "Enregistré, en ligne immédiatement."}
      </p>
      <ul className="space-y-2">
        {rows.map((row, i) => (
          <li key={row.id}>
            <Card className="flex-row flex-wrap items-center gap-3 p-4">
              <span className="font-medium">{row.label}</span>
              {row.detail && <span className="text-sm text-muted-foreground">{row.detail}</span>}
              <Badge variant={row.published ? "default" : "outline"}>{row.published ? "Publié" : "Masqué"}</Badge>
              <div className="ml-auto flex flex-wrap items-center gap-1">
                {move && (
                  <>
                    <form action={move.bind(null, row.id, -1)}>
                      <Button type="submit" variant="ghost" size="icon" disabled={i === 0} aria-label={`Monter ${row.label}`}>
                        <ArrowUp />
                      </Button>
                    </form>
                    <form action={move.bind(null, row.id, 1)}>
                      <Button type="submit" variant="ghost" size="icon" disabled={i === rows.length - 1} aria-label={`Descendre ${row.label}`}>
                        <ArrowDown />
                      </Button>
                    </form>
                  </>
                )}
                <form action={toggle.bind(null, row.id, row.published)}>
                  <Button type="submit" variant="outline" size="sm">
                    {row.published ? "Masquer" : "Publier"}
                  </Button>
                </form>
                <Button asChild variant="outline" size="sm">
                  <Link href={`${basePath}/${row.id}`}>Éditer</Link>
                </Button>
                <form action={remove.bind(null, row.id)}>
                  <ConfirmButton
                    message={`Supprimer « ${row.label} » ?`}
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
