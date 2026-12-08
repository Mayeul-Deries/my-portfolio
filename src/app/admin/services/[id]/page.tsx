import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import type { ServiceRow } from "@/lib/content";
import { db } from "@/lib/db";
import { saveService } from "../actions";
import { ServiceForm } from "./ServiceForm";

export default async function ServiceEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  let service: ServiceRow | null = null;
  if (id !== "new") {
    const { data } = await db.from("services").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    service = data;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{service ? `Éditer « ${service.title.fr} »` : "Nouvelle offre"}</h1>
      <ServiceForm action={saveService.bind(null, service?.id ?? null)} service={service} />
    </div>
  );
}
