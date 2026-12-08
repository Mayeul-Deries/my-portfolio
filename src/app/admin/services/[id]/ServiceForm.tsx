"use client";

import type { ServiceRow } from "@/lib/content";
import { serviceIcons } from "@/lib/schemas";
import { AdminForm } from "../../AdminForm";
import { Field, LocalizedField, SelectField } from "../../fields";
import type { FormState } from "../../projects/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  service: ServiceRow | null;
};

export function ServiceForm({ action, service: s }: Props) {
  return (
    <AdminForm action={action} cancelHref="/admin/services">
      {(e) => (
        <>
          <LocalizedField label="Titre" name="title" defaultValue={s?.title} errors={e.title} />
          <LocalizedField label="Résumé" name="summary" defaultValue={s?.summary} errors={e.summary} multiline />
          <LocalizedField
            label="Livrables"
            name="deliverables"
            defaultValue={s ? { fr: s.deliverables.fr.join("\n"), en: s.deliverables.en.join("\n") } : undefined}
            errors={e.deliverables}
            hint="Un par ligne."
            multiline
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Prix « à partir de » (€ HT)"
              name="price_from"
              inputMode="numeric"
              defaultValue={s?.price_from?.toString()}
              errors={e.price_from}
              hint="Vide : sur devis."
            />
            <SelectField label="Icône" name="icon" defaultValue={s?.icon ?? serviceIcons[0]} errors={e.icon}>
              {serviceIcons.map((icon) => (
                <option key={icon}>{icon}</option>
              ))}
            </SelectField>
            <Field label="Slug" name="slug" defaultValue={s?.slug} errors={e.slug} hint="Vide : généré depuis le titre FR." />
          </div>
        </>
      )}
    </AdminForm>
  );
}
