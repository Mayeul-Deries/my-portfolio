"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { FieldErrors } from "@/lib/schemas";
import type { FormState } from "./projects/actions";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  cancelHref?: string;
  children: (errors: FieldErrors) => React.ReactNode;
};

export function AdminForm({ action, cancelHref, children }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const errors = state?.errors ?? {};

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
      {children(errors)}
      <p role="status" className="text-sm text-destructive">
        {state?.message ?? (Object.keys(errors).length ? "Corrige les champs en erreur." : "")}
      </p>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        {cancelHref && (
          <Button asChild variant="ghost">
            <Link href={cancelHref}>Annuler</Link>
          </Button>
        )}
      </div>
    </form>
  );
}
