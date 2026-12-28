"use client";

import Image from "next/image";
import type { TestimonialRow } from "@/lib/content";
import { AdminForm } from "../../AdminForm";
import { Field, LocalizedField, Section, SelectField, SwitchField } from "../../fields";
import type { FormState } from "../../projects/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  remove?: () => Promise<void>;
  saved?: boolean;
  testimonial: TestimonialRow | null;
  projects: { id: string; title: string }[];
  avatarUrl: string | null;
};

export function TestimonialForm({ action, remove, saved, testimonial: t, projects, avatarUrl }: Props) {
  const title = t?.author ?? "Nouveau témoignage";

  return (
    <AdminForm
      action={action}
      title={title}
      back={{ href: "/admin/testimonials", label: "Témoignages" }}
      saved={saved}
      remove={remove && { name: title, action: remove }}
    >
      {(e) => (
        <>
          <Section title="Contenu">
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
              required
            />
            <SelectField label="Réalisation liée (optionnel)" name="project_id" defaultValue={t?.project_id ?? ""} errors={e.project_id}>
              <option value="">Aucune</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </SelectField>
          </Section>
          <Section title="Photo">
            {avatarUrl && <Image src={avatarUrl} alt="Photo actuelle" width={80} height={80} className="size-20 rounded-full border object-cover" />}
            <Field
              label={avatarUrl ? "Remplacer la photo" : "Photo (optionnel)"}
              name="image"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              errors={e.image}
              hint="PNG, JPEG ou WebP, 4 Mo maximum."
            />
          </Section>
          <Section title="Affichage">
            <SwitchField label="Publié sur le site" name="published" defaultChecked={t?.published} />
          </Section>
        </>
      )}
    </AdminForm>
  );
}
