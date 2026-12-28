import Image from "next/image";
import { requireAdmin } from "@/lib/admin";
import type { ProjectRow, TestimonialRow } from "@/lib/content";
import { db, mediaUrl } from "@/lib/db";
import { AdminList } from "../AdminList";
import { deleteTestimonial, moveTestimonial, toggleTestimonial } from "./actions";

export default async function TestimonialsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const [testimonials, projects] = await Promise.all([
    db.from("testimonials").select("*").order("sort_order"),
    db.from("projects").select("id, title"),
  ]);
  const error = testimonials.error ?? projects.error;
  if (error) throw new Error(`Failed to load testimonials: ${error.message}`);
  const titles = new Map((projects.data as Pick<ProjectRow, "id" | "title">[]).map((p) => [p.id, p.title.fr]));
  const rows = testimonials.data as TestimonialRow[];

  return (
    <AdminList
      title="Témoignages"
      newLabel="Nouveau témoignage"
      basePath="/admin/testimonials"
      saved={saved}
      total={rows.length}
      empty="Aucun témoignage. La section est masquée sur le site tant qu’aucun n’est publié."
      rows={rows.map((t) => ({
        id: t.id,
        label: t.author,
        detail: <span>{[t.company, t.project_id && titles.get(t.project_id)].filter(Boolean).join(" · ")}</span>,
        thumb: t.avatar_path ? (
          <Image src={mediaUrl(t.avatar_path)} alt="" width={40} height={40} className="size-10 shrink-0 rounded-full border object-cover" />
        ) : (
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary font-semibold">
            {t.author.charAt(0).toUpperCase()}
          </span>
        ),
        published: t.published,
      }))}
      toggle={toggleTestimonial}
      move={moveTestimonial}
      remove={deleteTestimonial}
    />
  );
}
