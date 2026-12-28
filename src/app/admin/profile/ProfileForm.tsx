"use client";

import type { ProfileRow } from "@/lib/content";
import { availabilityStatuses } from "@/lib/schemas";
import { AdminForm } from "../AdminForm";
import { Field, LocalizedField, Section, SelectField } from "../fields";
import type { FormState } from "../projects/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  saved?: boolean;
  profile: ProfileRow;
};

export function ProfileForm({ action, saved, profile: p }: Props) {
  return (
    <AdminForm action={action} title="Profil" viewHref="/" saved={saved}>
      {(e) => (
        <>
          <Section title="Présentation">
            <LocalizedField
              label="Accroche (optionnel)"
              name="headline"
              defaultValue={p.headline ?? undefined}
              errors={e.headline}
              hint="La promesse en haut de l’accueil."
            />
            <LocalizedField label="Bio" name="bio" defaultValue={p.bio} errors={e.bio} multiline required />
            <LocalizedField
              label="Rôles affichés dans le Hero"
              name="roles"
              defaultValue={{ fr: p.roles.fr.join("\n"), en: p.roles.en.join("\n") }}
              errors={e.roles}
              hint="Un par ligne."
              multiline
              required
            />
            <Field label="Compétences" name="skills" defaultValue={p.skills.join("\n")} errors={e.skills} hint="Une par ligne." multiline />
          </Section>
          <Section title="Disponibilité et réservation">
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField label="Disponibilité" name="availability_status" defaultValue={p.availability_status} errors={e.availability_status}>
                {Object.entries(availabilityStatuses).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </SelectField>
              <Field
                label="Lien de réservation (optionnel)"
                name="booking_url"
                type="url"
                defaultValue={p.booking_url ?? ""}
                errors={e.booking_url}
                hint="Page Cal.com pour l’appel découverte."
              />
            </div>
          </Section>
          <Section title="Contacts">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" name="email" type="email" defaultValue={p.email} errors={e.email} />
              <Field
                label="WhatsApp"
                name="whatsapp"
                inputMode="numeric"
                defaultValue={p.whatsapp}
                errors={e.whatsapp}
                hint="Chiffres seuls, indicatif inclus (ex. 33612345678)."
              />
              <Field label="LinkedIn" name="linkedin_url" type="url" defaultValue={p.linkedin_url} errors={e.linkedin_url} />
              <Field label="GitHub" name="github_url" type="url" defaultValue={p.github_url} errors={e.github_url} />
            </div>
            <LocalizedField label="Localisation" name="location" defaultValue={p.location} errors={e.location} required />
          </Section>
        </>
      )}
    </AdminForm>
  );
}
