"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ExperienceRow } from "@/lib/content";
import { Field, inputClass, LocalizedField } from "../../fields";
import type { FormState } from "../../projects/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  experience: ExperienceRow | null;
};

const month = (date: string | null | undefined) => date?.slice(0, 7) ?? "";

export function ExperienceForm({ action, experience: x }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [ongoing, setOngoing] = useState(x ? x.end_date === null : false);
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
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Organisation" name="organization" defaultValue={x?.organization} errors={e.organization} />
        <div className="space-y-1">
          <label htmlFor="kind" className="block text-sm font-medium">
            Type
          </label>
          <select id="kind" name="kind" defaultValue={x?.kind ?? "work"} className={inputClass} aria-invalid={!!e.kind || undefined}>
            <option value="work">Expérience pro</option>
            <option value="education">Formation</option>
          </select>
        </div>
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

      <p role="status" className="text-sm text-destructive">
        {state?.message ?? (Object.keys(e).length ? "Corrige les champs en erreur." : "")}
      </p>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        <Button asChild variant="ghost">
          <Link href="/admin/experiences">Annuler</Link>
        </Button>
      </div>
    </form>
  );
}
