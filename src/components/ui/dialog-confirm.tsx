"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";

type Props = {
  /** The item being deleted, shown in the title. */
  name: string;
  /** Server Action run on confirm. */
  action: () => void | Promise<void>;
  confirmLabel?: string;
  children?: React.ReactNode;
};

// Renders its own forms: do not place it inside another <form>.
function DialogConfirm({ name, action, confirmLabel = "Supprimer", children = "Cette action est définitive." }: Props) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();

  return (
    <>
      <Button type="button" variant="ghost" className="text-destructive" onClick={() => ref.current?.showModal()}>
        {confirmLabel}
      </Button>
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        // Close first: a modal left open inside a hidden popover would keep the page inert.
        onSubmit={() => ref.current?.close()}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl border bg-popover p-6 text-left text-popover-foreground backdrop:bg-black/60 md:rounded-[1.25rem]"
      >
        <h2 id={titleId} className="text-xl font-bold break-words">
          {`${confirmLabel} «\u00a0${name}\u00a0»\u00a0?`}
        </h2>
        <div className="mt-2 text-sm text-muted-foreground">{children}</div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          {/* First in the DOM, so showModal() focuses it. */}
          <form method="dialog">
            <Button variant="outline">Annuler</Button>
          </form>
          <form action={action}>
            <Button type="submit" variant="destructive">
              {confirmLabel}
            </Button>
          </form>
        </div>
      </dialog>
    </>
  );
}

export { DialogConfirm };
