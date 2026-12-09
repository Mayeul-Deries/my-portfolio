"use client";

import { startTransition, useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { ProfileRow } from "@/lib/content";
import { availabilityStatuses } from "@/lib/schemas";
import { Field, LocalizedField, SelectField } from "../fields";
import type { FormState } from "../projects/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  profile: ProfileRow;
  cvUrl: string | null;
};

export function ProfileForm({ action, profile: p, cvUrl }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const e = state?.errors ?? {};

  return (
    <form
      // Manual submit: a form `action` resets every field after a failed validation.
      onSubmit={(ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        startTransition(() => formAction(fd));
      }}
      className="space-y-6"
      noValidate
    >
      <LocalizedField label="Bio" name="bio" defaultValue={p.bio} errors={e.bio} multiline />
      <LocalizedField
        label="Rôles affichés dans le Hero"
        name="roles"
        defaultValue={{ fr: p.roles.fr.join("\n"), en: p.roles.en.join("\n") }}
        errors={e.roles}
        hint="Un par ligne."
        multiline
      />
      <Field label="Compétences" name="skills" defaultValue={p.skills.join("\n")} errors={e.skills} hint="Une par ligne." multiline />
      <LocalizedField label="Localisation" name="location" defaultValue={p.location} errors={e.location} />
      <LocalizedField
        label="Accroche (optionnel)"
        name="headline"
        defaultValue={p.headline ?? undefined}
        errors={e.headline}
        hint="La promesse en haut de l’accueil."
      />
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
      <div className="space-y-2">
        {cvUrl && (
          <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">
            Voir le CV actuel
          </a>
        )}
        <Field
          label={cvUrl ? "Remplacer le CV" : "CV"}
          name="cv"
          type="file"
          accept="application/pdf"
          errors={e.cv}
          hint="PDF, 4 Mo maximum. Affiché en phase 2."
        />
      </div>

      <p role="status" className="text-sm text-destructive">
        {state?.message ?? (Object.keys(e).length ? "Corrige les champs en erreur." : "")}
      </p>
      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}
