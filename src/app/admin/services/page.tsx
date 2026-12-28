import { requireAdmin } from "@/lib/admin";
import type { ServiceRow } from "@/lib/content";
import { db } from "@/lib/db";
import { AdminList } from "../AdminList";
import { ServiceIcon } from "../ServiceIcon";
import { deleteService, featureService, moveService, toggleService } from "./actions";

export default async function ServicesAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  // "*": "featured" does not exist before 0003_admin_v2.sql.
  const { data, error } = await db.from("services").select("*").order("sort_order");
  if (error) throw new Error(`Failed to load services: ${error.message}`);
  const services = data as ServiceRow[];

  return (
    <AdminList
      title="Offres"
      newLabel="Nouvelle offre"
      basePath="/admin/services"
      saved={saved}
      total={services.length}
      empty="Aucune offre. Ajoutez votre première formule : elle reste masquée jusqu’à ce que vous la publiiez."
      rows={services.map((s) => ({
        id: s.id,
        label: s.title.fr,
        detail: (
          <span className="tabular-nums">
            {s.price_from === null ? "Sur devis" : `à partir de ${s.price_from.toLocaleString("fr-FR")} €${s.price_unit === "day" ? " / jour" : ""}`}
          </span>
        ),
        thumb: (
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary">
            <ServiceIcon name={s.icon} />
          </span>
        ),
        published: s.published,
        featured: !!s.featured,
      }))}
      toggle={toggleService}
      move={moveService}
      feature={featureService}
      remove={deleteService}
    />
  );
}
