"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { ProjectRow } from "@/lib/content";
import { projectIcons, projectKinds } from "@/lib/schemas";
import { Field, LocalizedField, SelectField } from "../../fields";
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
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Slug"
          name="slug"
          defaultValue={p?.slug ?? ""}
          errors={e.slug}
          hint="URL de l’étude de cas. Vide : généré depuis le titre FR. Le changer casse les liens existants."
        />
        <SelectField label="Type" name="kind" defaultValue={p?.kind ?? ""} errors={e.kind}>
          <option value="" disabled>
            Choisir…
          </option>
          {Object.entries(projectKinds).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <Field label="Client (optionnel)" name="client" defaultValue={p?.client ?? ""} errors={e.client} />
        <Field label="Année (optionnel)" name="year" inputMode="numeric" defaultValue={p?.year?.toString()} errors={e.year} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="featured" defaultChecked={p?.featured} />
        Mis en avant sur l’accueil
      </label>
      <LocalizedField label="Description" name="description" defaultValue={p?.description} errors={e.description} multiline />
      <LocalizedField label="Rôle (optionnel)" name="role" defaultValue={p?.role ?? undefined} errors={e.role} />
      <LocalizedField
        label="Problème (optionnel)"
        name="context"
        defaultValue={p?.context ?? undefined}
        errors={e.context}
        hint="Sépare les paragraphes par une ligne vide (idem pour la solution et le résultat)."
        multiline
      />
      <LocalizedField label="Solution (optionnel)" name="solution" defaultValue={p?.solution ?? undefined} errors={e.solution} multiline />
      <LocalizedField label="Résultat (optionnel)" name="result" defaultValue={p?.result ?? undefined} errors={e.result} multiline />
      <Field
        label="Chiffres clés (optionnel)"
        name="metrics"
        defaultValue={p?.metrics.map((m) => `${m.value} | ${m.label.fr} | ${m.label.en}`).join("\n")}
        errors={e.metrics}
        hint="Un par ligne : valeur | libellé FR | libellé EN. Uniquement des chiffres réels."
        multiline
      />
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
      <SelectField label="Icône" name="icon" defaultValue={p?.icon ?? "folder"} errors={e.icon}>
        {projectIcons.map((icon) => (
          <option key={icon}>{icon}</option>
        ))}
      </SelectField>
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
