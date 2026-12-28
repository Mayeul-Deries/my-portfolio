"use client";

import { useState } from "react";
import type { ExperienceRow } from "@/lib/content";
import { AdminForm } from "../../AdminForm";
import { Field, LocalizedField, Section, SelectField, SwitchField } from "../../fields";
import type { FormState } from "../../projects/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  remove?: () => Promise<void>;
  saved?: boolean;
  experience: ExperienceRow | null;
};

const month = (date: string | null | undefined) => date?.slice(0, 7) ?? "";

export function ExperienceForm({ action, remove, saved, experience: x }: Props) {
  const [ongoing, setOngoing] = useState(x ? x.end_date === null : false);

  return (
    <AdminForm
      action={action}
      title={x?.organization ?? "Nouvelle expérience"}
      back={{ href: "/admin/experiences", label: "Parcours" }}
      saved={saved}
      remove={remove && { name: x?.organization ?? "", action: remove }}
    >
      {(e) => (
        <>
          <Section title="Contenu">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Organisation" name="organization" defaultValue={x?.organization} errors={e.organization} />
              <SelectField label="Type" name="kind" defaultValue={x?.kind ?? "work"} errors={e.kind}>
                <option value="work">Expérience pro</option>
                <option value="education">Formation</option>
              </SelectField>
            </div>
            <LocalizedField label="Rôle" name="role" defaultValue={x?.role} errors={e.role} required />
            <LocalizedField label="Description" name="description" defaultValue={x?.description} errors={e.description} multiline required />
            <LocalizedField
              label="Réalisations"
              name="achievements"
              defaultValue={x ? { fr: x.achievements.fr.join("\n"), en: x.achievements.en.join("\n") } : undefined}
              errors={e.achievements}
              hint="Une par ligne."
              multiline
            />
          </Section>
          <Section title="Dates">
            <div className="grid items-start gap-4 sm:grid-cols-2">
              <Field label="Début" name="start" type="month" defaultValue={month(x?.start_date)} errors={e.start_date} />
              <div className="space-y-2">
                <Field label="Fin" name="end" type="month" defaultValue={month(x?.end_date)} errors={ongoing ? undefined : e.end_date} disabled={ongoing} />
                <label className="flex min-h-11 items-center gap-3">
                  <input type="checkbox" name="ongoing" checked={ongoing} onChange={(ev) => setOngoing(ev.target.checked)} className="size-5 accent-accent-ink" />
                  En cours
                </label>
              </div>
            </div>
          </Section>
          <Section title="Affichage">
            <SwitchField label="Publiée sur le site" name="published" defaultChecked={x?.published} />
          </Section>
        </>
      )}
    </AdminForm>
  );
}
