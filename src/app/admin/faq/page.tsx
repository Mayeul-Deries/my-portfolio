import { requireAdmin } from "@/lib/admin";
import type { FaqRow } from "@/lib/content";
import { db } from "@/lib/db";
import { AdminList } from "../AdminList";
import { deleteFaq, moveFaq, toggleFaq } from "./actions";

export default async function FaqAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const { data, error } = await db.from("faqs").select("id, question, published").order("sort_order");
  if (error) throw new Error(`Failed to load faqs: ${error.message}`);
  const faqs = data as Pick<FaqRow, "id" | "question" | "published">[];

  return (
    <AdminList
      title="FAQ"
      newLabel="Nouvelle question"
      basePath="/admin/faq"
      saved={saved}
      rows={faqs.map((f) => ({ id: f.id, label: f.question.fr, published: f.published }))}
      toggle={toggleFaq}
      move={moveFaq}
      remove={deleteFaq}
    />
  );
}
