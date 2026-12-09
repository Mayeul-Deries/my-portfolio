"use client";

import { useState } from "react";
import type { ExperienceRow } from "@/lib/content";
import { AdminForm } from "../../AdminForm";
import { Field, LocalizedField, SelectField } from "../../fields";
import type { FormState } from "../../projects/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  experience: ExperienceRow | null;
};

const month = (date: string | null | undefined) => date?.slice(0, 7) ?? "";

export function ExperienceForm({ action, experience: x }: Props) {
  const [ongoing, setOngoing] = useState(x ? x.end_date === null : false);

  return (
    <AdminForm action={action} cancelHref="/admin/experiences">
      {(e) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Organisation" name="organization" defaultValue={x?.organization} errors={e.organization} />
            <SelectField label="Type" name="kind" defaultValue={x?.kind ?? "work"} errors={e.kind}>
              <option value="work">Expérience pro</option>
              <option value="education">Formation</option>
            </SelectField>
          </div>
          <LocalizedField label="Rôle" name="role" defaultValue={x?.role} errors={e.role} />
          <LocalizedField label="Description" name="description" defaultValue={x?.description} errors={e.description} multiline />
          <LocalizedField
            label="Réalisations"
            name="achievements"
            defaultValue={x ? { fr: x.achievements.fr.join("\n"), en: x.achievements.en.join("\n") } : undefined}
            errors={e.achievements}
            hint="Une par ligne."
            multiline
          />
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <Field label="Début" name="start" type="month" defaultValue={month(x?.start_date)} errors={e.start_date} />
            <div className="space-y-2">
              <Field
                label="Fin"
                name="end"
                type="month"
                defaultValue={month(x?.end_date)}
                errors={ongoing ? undefined : e.end_date}
                disabled={ongoing}
              />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="ongoing" checked={ongoing} onChange={(ev) => setOngoing(ev.target.checked)} />
                En cours
              </label>
            </div>
          </div>
        </>
      )}
    </AdminForm>
  );
}
