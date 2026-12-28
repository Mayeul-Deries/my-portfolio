"use client";

import type { FaqRow } from "@/lib/content";
import { AdminForm } from "../../AdminForm";
import { LocalizedField, Section, SwitchField } from "../../fields";
import type { FormState } from "../../projects/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  remove?: () => Promise<void>;
  saved?: boolean;
  faq: FaqRow | null;
};

export function FaqForm({ action, remove, saved, faq: f }: Props) {
  return (
    <AdminForm
      action={action}
      title={f?.question.fr ?? "Nouvelle question"}
      back={{ href: "/admin/faq", label: "FAQ" }}
      saved={saved}
      remove={remove && { name: f?.question.fr ?? "", action: remove }}
    >
      {(e) => (
        <>
          <Section title="Contenu">
            <LocalizedField label="Question" name="question" defaultValue={f?.question} errors={e.question} required />
            <LocalizedField label="Réponse" name="answer" defaultValue={f?.answer} errors={e.answer} multiline required />
          </Section>
          <Section title="Affichage">
            <SwitchField label="Publiée sur le site" name="published" defaultChecked={f?.published} />
          </Section>
        </>
      )}
    </AdminForm>
  );
}
