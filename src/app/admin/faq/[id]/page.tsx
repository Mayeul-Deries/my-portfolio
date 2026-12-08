import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import type { FaqRow } from "@/lib/content";
import { db } from "@/lib/db";
import { saveFaq } from "../actions";
import { FaqForm } from "./FaqForm";

export default async function FaqEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  let faq: FaqRow | null = null;
  if (id !== "new") {
    const { data } = await db.from("faqs").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    faq = data;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{faq ? "Éditer la question" : "Nouvelle question"}</h1>
      <FaqForm action={saveFaq.bind(null, faq?.id ?? null)} faq={faq} />
    </div>
  );
}
