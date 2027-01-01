"use client";

import { business } from "@/lib/business";
import type { ProfileRow } from "@/lib/content";
import { localePath } from "@/lib/routes";
import { AdminForm, type FormValues } from "../AdminForm";
import { Field, LocalizedField, Section } from "../fields";
import type { FormState } from "../projects/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  saved?: boolean;
  profile: ProfileRow;
};

// What the public page will show: empty fields fall back to business.ts, as in lib/content.ts.
function Preview({ values: v }: { values: FormValues }) {
  const name = v.legal_name || business.name;
  const lines: [string, string[]][] = [
    [
      "Éditeur du site",
      [
        [name, v.legal_status].filter(Boolean).join(", "),
        v.siret ? `SIRET : ${v.siret}` : "SIRET vide : ni SIRET ni mention TVA sur le site.",
        ...(v.address ? [`Adresse : ${v.address}`] : []),
        ...(v.siret ? [v.vat_note_fr || "TVA non applicable, art. 293 B du CGI."] : []),
      ],
    ],
    ["Directeur de la publication", [v.publication_director || name]],
    ["Hébergeur", [v.host_name || business.host.name, v.host_address || business.host.address, v.host_url || business.host.website]],
  ];
  return (
    <div className="space-y-3 text-sm break-words">
      {lines.map(([title, body]) => (
        <div key={title}>
          <p className="font-semibold">{title}</p>
          {body.map((line, i) => (
            <p key={i} className="text-muted-foreground">
              {line}
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}

export function LegalForm({ action, saved, profile: p }: Props) {
  return (
    <AdminForm action={action} title="Mentions légales" viewHref={localePath("fr", "legal")} saved={saved} preview={(values) => <Preview values={values} />}>
      {(e) => (
        <>
          <Section title="Éditeur">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Nom légal"
                name="legal_name"
                defaultValue={p.legal_name ?? ""}
                errors={e.legal_name}
                hint={`Vide : ${business.name}.`}
              />
              <Field
                label="Statut"
                name="legal_status"
                defaultValue={p.legal_status ?? ""}
                errors={e.legal_status}
                hint="Par exemple : EI."
              />
              <Field label="SIRET" name="siret" inputMode="numeric" defaultValue={p.siret ?? ""} errors={e.siret} hint="14 chiffres." />
              <Field
                label="Directeur de la publication"
                name="publication_director"
                defaultValue={p.publication_director ?? ""}
                errors={e.publication_director}
                hint="Vide : le nom légal."
              />
            </div>
            <Field label="Adresse" name="address" defaultValue={p.address ?? ""} errors={e.address} />
            <LocalizedField
              label="Mention TVA"
              name="vat_note"
              defaultValue={p.vat_note ?? undefined}
              errors={e.vat_note}
              hint="Vide : la mention par défaut (art. 293 B du CGI)."
            />
          </Section>
          <Section title="Hébergeur">
            <Field
              label="Nom"
              name="host_name"
              defaultValue={p.host_name ?? ""}
              errors={e.host_name}
              hint={`Vide : ${business.host.name}`}
            />
            <Field label="Adresse de l’hébergeur" name="host_address" defaultValue={p.host_address ?? ""} errors={e.host_address} />
            <Field label="Site web" name="host_url" type="url" defaultValue={p.host_url ?? ""} errors={e.host_url} />
          </Section>
        </>
      )}
    </AdminForm>
  );
}
