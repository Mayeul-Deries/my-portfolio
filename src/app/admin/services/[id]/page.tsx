import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import type { ServiceRow } from "@/lib/content";
import { db } from "@/lib/db";
import { deleteService, saveService } from "../actions";
import { ServiceForm } from "./ServiceForm";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function ServiceEdit({ params, searchParams }: Props) {
  await requireAdmin();
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  let service: ServiceRow | null = null;
  if (id !== "new") {
    const { data } = await db.from("services").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    service = data;
  }

  return (
    <ServiceForm
      key={saved ?? "initial"}
      saved={!!saved}
      action={saveService.bind(null, service?.id ?? null)}
      remove={service ? deleteService.bind(null, service.id) : undefined}
      service={service}
    />
  );
}
