import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import type { FaqRow } from "@/lib/content";
import { db } from "@/lib/db";
import { deleteFaq, saveFaq } from "../actions";
import { FaqForm } from "./FaqForm";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function FaqEdit({ params, searchParams }: Props) {
  await requireAdmin();
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  let faq: FaqRow | null = null;
  if (id !== "new") {
    const { data } = await db.from("faqs").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    faq = data;
  }

  return (
    <FaqForm
      key={saved ?? "initial"}
      saved={!!saved}
      action={saveFaq.bind(null, faq?.id ?? null)}
      remove={faq ? deleteFaq.bind(null, faq.id) : undefined}
      faq={faq}
    />
  );
}
