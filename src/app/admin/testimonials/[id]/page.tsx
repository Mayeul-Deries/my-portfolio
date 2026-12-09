import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import type { ProjectRow, TestimonialRow } from "@/lib/content";
import { db, mediaUrl } from "@/lib/db";
import { saveTestimonial } from "../actions";
import { TestimonialForm } from "./TestimonialForm";

export default async function TestimonialEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  let testimonial: TestimonialRow | null = null;
  if (id !== "new") {
    const { data } = await db.from("testimonials").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    testimonial = data;
  }
  const { data: projects, error } = await db.from("projects").select("id, title").order("sort_order");
  if (error) throw new Error(`Failed to load projects: ${error.message}`);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{testimonial ? `Éditer « ${testimonial.author} »` : "Nouveau témoignage"}</h1>
      <TestimonialForm
        action={saveTestimonial.bind(null, testimonial?.id ?? null)}
        testimonial={testimonial}
        projects={(projects as Pick<ProjectRow, "id" | "title">[]).map((p) => ({ id: p.id, title: p.title.fr }))}
        avatarUrl={testimonial?.avatar_path ? mediaUrl(testimonial.avatar_path) : null}
      />
    </div>
  );
}
