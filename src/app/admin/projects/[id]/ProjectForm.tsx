"use client";

import Image from "next/image";
import type { ProjectRow } from "@/lib/content";
import { localePath } from "@/lib/routes";
import { projectIcons, projectKinds } from "@/lib/schemas";
import { AdminForm } from "../../AdminForm";
import { Field, LocalizedField, Rows, Section, SelectField, SwitchField } from "../../fields";
import type { FormState } from "../actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  remove?: () => Promise<void>;
  saved?: boolean;
  project: ProjectRow | null;
  imageUrl: string | null;
};

const joinLines = (v: { fr: string[]; en: string[] } | undefined) => v && { fr: v.fr.join("\n"), en: v.en.join("\n") };

export function ProjectForm({ action, remove, saved, project: p, imageUrl }: Props) {
  const title = p?.title.fr ?? "Nouvelle réalisation";

  return (
    <AdminForm
      action={action}
      title={title}
      back={{ href: "/admin/projects", label: "Réalisations" }}
      viewHref={p?.published && p.slug ? localePath("fr", "work") : undefined}
      saved={saved}
      remove={remove && { name: title, action: remove }}
    >
      {(e) => (
        <>
          <Section title="Identité" collapsible>
            <LocalizedField label="Titre" name="title" defaultValue={p?.title} errors={e.title} required />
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
          </Section>

          <Section title="Récit" collapsible>
            <LocalizedField label="Description" name="description" defaultValue={p?.description} errors={e.description} multiline required />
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
            <LocalizedField label="Fonctionnalités" name="features" defaultValue={joinLines(p?.features)} errors={e.features} hint="Une par ligne." multiline />
          </Section>

          <Section title="Chiffres clés" collapsible>
            <Rows
              legend="Chiffres clés (optionnel)"
              item="Chiffre"
              name="metrics"
              addLabel="Ajouter un chiffre"
              errors={e.metrics}
              hint="Uniquement des chiffres réels."
              columns={[
                { name: "metric_value", label: "Valeur" },
                { name: "metric_fr", label: "Libellé FR", lang: "fr" },
                { name: "metric_en", label: "Libellé EN", lang: "en" },
              ]}
              initial={p?.metrics.map((m) => [m.value, m.label.fr, m.label.en]) ?? []}
              className="grid-cols-[5rem_minmax(0,1fr)_2.75rem] lg:grid-cols-[6rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem]"
            />
          </Section>

          <Section title="Technique" collapsible>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Stack" name="stack" defaultValue={p?.stack.join("\n")} errors={e.stack} hint="Une techno par ligne." multiline />
              <Field label="Tags" name="tags" defaultValue={p?.tags.join("\n")} errors={e.tags} hint="Un par ligne." multiline />
              <Field label="Lien GitHub" name="github_url" type="url" defaultValue={p?.github_url ?? ""} errors={e.github_url} />
              <Field label="Lien démo" name="demo_url" type="url" defaultValue={p?.demo_url ?? ""} errors={e.demo_url} />
            </div>
            <SelectField label="Icône" name="icon" defaultValue={p?.icon ?? "folder"} errors={e.icon}>
              {projectIcons.map((icon) => (
                <option key={icon}>{icon}</option>
              ))}
            </SelectField>
          </Section>

          <Section title="Image" collapsible>
            {imageUrl && (
              <Image src={imageUrl} alt="Image actuelle de la réalisation" width={320} height={180} className="h-auto max-w-full rounded-lg border object-cover" />
            )}
            <Field
              label={imageUrl ? "Remplacer l’image" : "Image"}
              name="image"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              errors={e.image}
              hint="PNG, JPEG ou WebP, 4 Mo maximum."
            />
          </Section>

          <Section title="Affichage">
            <SwitchField label="Publiée sur le site" name="published" defaultChecked={p?.published} />
            <SwitchField
              label="Mise en avant sur l’accueil"
              name="featured"
              defaultChecked={p?.featured}
              hint="L’accueil montre 4 projets, ceux mis en avant en premier. Les autres restent sur la page « Toutes les réalisations »."
            />
          </Section>
        </>
      )}
    </AdminForm>
  );
}
