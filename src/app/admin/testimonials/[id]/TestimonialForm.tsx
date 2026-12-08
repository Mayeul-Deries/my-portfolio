"use client";

import Image from "next/image";
import type { TestimonialRow } from "@/lib/content";
import { AdminForm } from "../../AdminForm";
import { Field, LocalizedField, SelectField } from "../../fields";
import type { FormState } from "../../projects/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  testimonial: TestimonialRow | null;
  projects: { id: string; title: string }[];
  avatarUrl: string | null;
};

export function TestimonialForm({ action, testimonial: t, projects, avatarUrl }: Props) {
  return (
    <AdminForm action={action} cancelHref="/admin/testimonials">
      {(e) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Auteur" name="author" defaultValue={t?.author} errors={e.author} />
            <Field label="Entreprise (optionnel)" name="company" defaultValue={t?.company ?? ""} errors={e.company} />
          </div>
          <LocalizedField label="Fonction (optionnel)" name="author_role" defaultValue={t?.author_role ?? undefined} errors={e.author_role} />
          <LocalizedField
            label="Citation"
            name="quote"
            defaultValue={t?.quote}
            errors={e.quote}
            hint="Uniquement un témoignage réel, publié avec l’accord de son auteur."
            multiline
          />
          <SelectField label="Projet lié (optionnel)" name="project_id" defaultValue={t?.project_id ?? ""} errors={e.project_id}>
            <option value="">Aucun</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </SelectField>
          <div className="space-y-2">
            {avatarUrl && <Image src={avatarUrl} alt="Photo actuelle" width={80} height={80} className="size-20 rounded-full border object-cover" />}
            <Field
              label={avatarUrl ? "Remplacer la photo" : "Photo (optionnel)"}
              name="image"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              errors={e.image}
              hint="PNG, JPEG ou WebP, 4 Mo maximum."
            />
          </div>
        </>
      )}
    </AdminForm>
  );
}
