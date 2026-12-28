"use client";

import * as React from "react";
import { Ellipsis } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Native popover: Escape, outside click and focus return come from the browser.
function Menu({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  const id = React.useId();
  const anchor = `--menu-${id.replace(/\W/g, "")}`;

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={label}
        className={cn(buttonVariants({ variant: "outline", size: "icon" }))}
        style={{ anchorName: anchor } as React.CSSProperties}
      >
        <Ellipsis aria-hidden="true" />
      </button>
      <div
        id={id}
        popover="auto"
        data-slot="menu"
        className={cn(
          "menu-popover min-w-48 flex-col gap-1 rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg open:flex [&>*]:w-full",
          className,
        )}
        style={{ positionAnchor: anchor } as React.CSSProperties}
        // A server action keeps this element mounted: close once something inside is submitted.
        onSubmit={(e) => e.currentTarget.hidePopover()}
      >
        {children}
      </div>
    </>
  );
}

export { Menu };
