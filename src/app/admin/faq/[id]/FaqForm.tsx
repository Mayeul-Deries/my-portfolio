"use client";

import type { FaqRow } from "@/lib/content";
import { AdminForm } from "../../AdminForm";
import { LocalizedField } from "../../fields";
import type { FormState } from "../../projects/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  faq: FaqRow | null;
};

export function FaqForm({ action, faq: f }: Props) {
  return (
    <AdminForm action={action} cancelHref="/admin/faq">
      {(e) => (
        <>
          <LocalizedField label="Question" name="question" defaultValue={f?.question} errors={e.question} />
          <LocalizedField label="Réponse" name="answer" defaultValue={f?.answer} errors={e.answer} multiline />
        </>
      )}
    </AdminForm>
  );
}
