import { requireAdmin } from "@/lib/admin";
import { filterRows } from "@/lib/admin-crud";
import type { FaqRow } from "@/lib/content";
import { db } from "@/lib/db";
import { AdminList } from "../AdminList";
import { deleteFaq, moveFaq, toggleFaq } from "./actions";

export default async function FaqAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; q?: string }> }) {
  await requireAdmin();
  const { saved, q = "" } = await searchParams;
  const { data, error } = await db.from("faqs").select("*").order("sort_order");
  if (error) throw new Error(`Failed to load faqs: ${error.message}`);
  const faqs = data as FaqRow[];

  const rows = faqs.map((f) => ({
    id: f.id,
    label: f.question.fr,
    search: [f.question.fr, f.question.en].join(" "),
    published: f.published,
  }));

  return (
    <AdminList
      title="FAQ"
      newLabel="Nouvelle question"
      basePath="/admin/faq"
      saved={saved}
      total={rows.length}
      rows={filterRows(rows, q)}
      empty="Aucune question. La FAQ apparaît sur le site dès qu’une question est publiée."
      search={{ q, label: "Rechercher une question" }}
      toggle={toggleFaq}
      move={moveFaq}
      remove={deleteFaq}
    />
  );
}
