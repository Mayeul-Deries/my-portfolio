"use client";

import { useState } from "react";
import type { ServiceRow } from "@/lib/content";
import { serviceIcons } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { AdminForm, type FormValues } from "../../AdminForm";
import { Field, LocalizedField, Rows, Section, SelectField, SwitchField } from "../../fields";
import type { FormState } from "../../projects/actions";
import { serviceIconLabels } from "../../ServiceIcon";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  remove?: () => Promise<void>;
  saved?: boolean;
  service: ServiceRow | null;
};

const euros = (value: string) => {
  const digits = value.replace(/\s/g, "");
  return /^\d+$/.test(digits) ? `${Number(digits).toLocaleString("fr-FR")} €` : "Sur devis";
};

// The French card as visitors read it; the featured one is marked by colour only, like on the site.
function Preview({ values }: { values: FormValues }) {
  const price = euros(values.price_from ?? "");
  return (
    <div className={cn("rounded-xl border p-4", values.featured === "on" && "border-2 border-accent-ink bg-accent")}>
      <p className="font-display text-xl font-bold tracking-tight break-words">{values.title_fr || "Titre de l’offre"}</p>
      <p className="mt-1.5 text-sm break-words">{values.summary_fr}</p>
      {price !== "Sur devis" && <p className="mt-3 text-sm">À partir de</p>}
      <p className="font-display text-3xl font-bold tabular-nums">
        {price}
        {price !== "Sur devis" && values.price_unit === "day" && <span className="text-base font-medium"> / jour</span>}
      </p>
    </div>
  );
}

export function ServiceForm({ action, remove, saved, service: s }: Props) {
  const [onQuote, setOnQuote] = useState(!!s && s.price_from === null);
  const title = s?.title.fr ?? "Nouvelle offre";

  return (
    <AdminForm
      action={action}
      title={title}
      back={{ href: "/admin/services", label: "Offres" }}
      saved={saved}
      remove={remove && { name: title, action: remove }}
      preview={(values) => <Preview values={values} />}
    >
      {(e) => (
        <>
          <Section title="Contenu">
            <LocalizedField label="Titre" name="title" defaultValue={s?.title} errors={e.title} required />
            <LocalizedField label="Résumé" name="summary" defaultValue={s?.summary} errors={e.summary} multiline required />
            <Rows
              legend="Livrables"
              item="Livrable"
              name="deliverables"
              addLabel="Ajouter un livrable"
              errors={e.deliverables}
              columns={[
                { name: "deliverables_fr", label: "FR", lang: "fr", multiline: true },
                { name: "deliverables_en", label: "EN", lang: "en", multiline: true },
              ]}
              initial={Array.from({ length: Math.max(s?.deliverables.fr.length ?? 0, s?.deliverables.en.length ?? 0) }, (_, i) => [
                s?.deliverables.fr[i] ?? "",
                s?.deliverables.en[i] ?? "",
              ])}
              className="grid-cols-[minmax(0,1fr)_2.75rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2.75rem]"
            />
          </Section>

          <Section title="Prix">
            <Field
              label="Prix de départ"
              name="price_from"
              inputMode="numeric"
              suffix="€"
              className="max-w-60"
              defaultValue={s?.price_from?.toString()}
              errors={e.price_from}
              disabled={onQuote}
              hint="Affiché « À partir de ». Jamais « HT » : la mention TVA est ajoutée automatiquement."
            />
            <label className="flex min-h-11 items-center gap-3">
              <input type="checkbox" checked={onQuote} onChange={(ev) => setOnQuote(ev.target.checked)} className="size-5 accent-accent-ink" />
              Sur devis (aucun prix affiché)
            </label>
            <fieldset>
              <legend className="mb-1.5 text-sm font-medium">Unité</legend>
              <div className="flex w-max gap-1 rounded-lg bg-secondary p-1">
                {[
                  ["project", "Au projet"],
                  ["day", "Par jour"],
                ].map(([value, label]) => (
                  <label key={value} className="relative">
                    <input
                      type="radio"
                      name="price_unit"
                      value={value}
                      defaultChecked={(s?.price_unit ?? "project") === value}
                      className="peer absolute inset-0 cursor-pointer appearance-none rounded-md"
                    />
                    <span className="flex min-h-10 items-center rounded-md border border-transparent px-3.5 font-medium text-muted-foreground peer-checked:border-input peer-checked:bg-card peer-checked:font-semibold peer-checked:text-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                      {label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </Section>

          <Section title="Affichage">
            <SwitchField label="Publiée sur le site" name="published" defaultChecked={s?.published} />
            <SwitchField
              label="Mise en avant"
              name="featured"
              defaultChecked={s?.featured}
              hint="Une seule offre peut être mise en avant. Elle est soulignée par la couleur, sans libellé."
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField label="Icône" name="icon" defaultValue={s?.icon ?? serviceIcons[0]} errors={e.icon}>
                {serviceIcons.map((icon) => (
                  <option key={icon} value={icon}>
                    {serviceIconLabels[icon][0]}
                  </option>
                ))}
              </SelectField>
              <Field label="Slug" name="slug" defaultValue={s?.slug} errors={e.slug} hint="Vide : généré depuis le titre FR. Un slug commençant par « site- » range l’offre sous « Sites web », les autres sous « Automatisation et outils »." />
            </div>
          </Section>
        </>
      )}
    </AdminForm>
  );
}
