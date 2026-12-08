import { requireAdmin } from "@/lib/admin";
import type { ServiceRow } from "@/lib/content";
import { db } from "@/lib/db";
import { AdminList } from "../AdminList";
import { deleteService, moveService, toggleService } from "./actions";

export default async function ServicesAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const { data, error } = await db.from("services").select("id, title, price_from, published").order("sort_order");
  if (error) throw new Error(`Failed to load services: ${error.message}`);
  const services = data as Pick<ServiceRow, "id" | "title" | "price_from" | "published">[];

  return (
    <AdminList
      title="Offres"
      newLabel="Nouvelle offre"
      basePath="/admin/services"
      saved={saved}
      rows={services.map((s) => ({
        id: s.id,
        label: s.title.fr,
        detail: s.price_from === null ? "Sur devis" : `À partir de ${s.price_from.toLocaleString("fr-FR")} €`,
        published: s.published,
      }))}
      toggle={toggleService}
      move={moveService}
      remove={deleteService}
    />
  );
}
