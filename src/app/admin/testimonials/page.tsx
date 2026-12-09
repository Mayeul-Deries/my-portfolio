import { requireAdmin } from "@/lib/admin";
import type { TestimonialRow } from "@/lib/content";
import { db } from "@/lib/db";
import { AdminList } from "../AdminList";
import { deleteTestimonial, moveTestimonial, toggleTestimonial } from "./actions";

export default async function TestimonialsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const { data, error } = await db.from("testimonials").select("id, author, company, published").order("sort_order");
  if (error) throw new Error(`Failed to load testimonials: ${error.message}`);
  const testimonials = data as Pick<TestimonialRow, "id" | "author" | "company" | "published">[];

  return (
    <AdminList
      title="Témoignages"
      newLabel="Nouveau témoignage"
      basePath="/admin/testimonials"
      saved={saved}
      rows={testimonials.map((t) => ({ id: t.id, label: t.author, detail: t.company ?? undefined, published: t.published }))}
      toggle={toggleTestimonial}
      move={moveTestimonial}
      remove={deleteTestimonial}
    />
  );
}
