"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { ProjectRow } from "@/lib/content";
import { projectIcons } from "@/lib/schemas";
import { Field, inputClass, LocalizedField } from "../../fields";
import type { FormState } from "../actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  project: ProjectRow | null;
  imageUrl: string | null;
};

const joinLines = (v: { fr: string[]; en: string[] } | undefined) => v && { fr: v.fr.join("\n"), en: v.en.join("\n") };

export function ProjectForm({ action, project: p, imageUrl }: Props) {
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
      <LocalizedField label="Titre" name="title" defaultValue={p?.title} errors={e.title} />
      <LocalizedField label="Description" name="description" defaultValue={p?.description} errors={e.description} multiline />
      <LocalizedField label="Rôle (optionnel)" name="role" defaultValue={p?.role ?? undefined} errors={e.role} />
      <LocalizedField label="Contexte (optionnel)" name="context" defaultValue={p?.context ?? undefined} errors={e.context} multiline />
      <LocalizedField label="Résultat (optionnel)" name="result" defaultValue={p?.result ?? undefined} errors={e.result} multiline />
      <LocalizedField
        label="Fonctionnalités"
        name="features"
        defaultValue={joinLines(p?.features)}
        errors={e.features}
        hint="Une par ligne."
        multiline
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tags" name="tags" defaultValue={p?.tags.join("\n")} errors={e.tags} hint="Un par ligne." multiline />
        <Field label="Stack" name="stack" defaultValue={p?.stack.join("\n")} errors={e.stack} hint="Une techno par ligne." multiline />
      </div>
      <div className="space-y-1">
        <label htmlFor="icon" className="block text-sm font-medium">
          Icône
        </label>
        <select id="icon" name="icon" defaultValue={p?.icon ?? "folder"} className={inputClass} aria-invalid={!!e.icon || undefined}>
          {projectIcons.map((icon) => (
            <option key={icon}>{icon}</option>
          ))}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Lien GitHub" name="github_url" type="url" defaultValue={p?.github_url ?? ""} errors={e.github_url} />
        <Field label="Lien démo" name="demo_url" type="url" defaultValue={p?.demo_url ?? ""} errors={e.demo_url} />
      </div>
      <div className="space-y-2">
        {imageUrl && <Image src={imageUrl} alt="Image actuelle du projet" width={320} height={180} className="rounded-md border object-cover" />}
        <Field
          label={imageUrl ? "Remplacer l’image" : "Image"}
          name="image"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          errors={e.image}
          hint="PNG, JPEG ou WebP, 4 Mo maximum."
        />
      </div>

      <p role="status" className="text-sm text-destructive">
        {state?.message ?? (Object.keys(e).length ? "Corrige les champs en erreur." : "")}
      </p>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        <Button asChild variant="ghost">
          <Link href="/admin/projects">Annuler</Link>
        </Button>
      </div>
    </form>
  );
}
