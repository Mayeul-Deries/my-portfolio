import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import type { ProjectRow, TestimonialRow } from "@/lib/content";
import { db, mediaUrl } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "../actions";
import { TestimonialForm } from "./TestimonialForm";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function TestimonialEdit({ params, searchParams }: Props) {
  await requireAdmin();
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  let testimonial: TestimonialRow | null = null;
  if (id !== "new") {
    const { data } = await db.from("testimonials").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    testimonial = data;
  }
  const { data: projects, error } = await db.from("projects").select("id, title").order("sort_order");
  if (error) throw new Error(`Failed to load projects: ${error.message}`);

  return (
    <TestimonialForm
      key={saved ?? "initial"}
      saved={!!saved}
      action={saveTestimonial.bind(null, testimonial?.id ?? null)}
      remove={testimonial ? deleteTestimonial.bind(null, testimonial.id) : undefined}
      testimonial={testimonial}
      projects={(projects as Pick<ProjectRow, "id" | "title">[]).map((p) => ({ id: p.id, title: p.title.fr }))}
      avatarUrl={testimonial?.avatar_path ? mediaUrl(testimonial.avatar_path) : null}
    />
  );
}
