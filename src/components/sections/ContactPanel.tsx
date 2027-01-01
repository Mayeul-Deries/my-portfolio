"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n";

type Props = { dict: Dictionary["contact"]["mode"]; message: React.ReactNode; call: React.ReactNode };

const MODES = ["message", "call"] as const;
// A native radio, visually replaced by its label.
const segment =
  "relative flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-transparent px-2 py-1 text-center text-[0.9375rem] font-semibold leading-tight text-muted-foreground hover:text-foreground has-checked:border-input has-checked:bg-card has-checked:text-foreground has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring";

/** The two contact forms in one card, one at a time. */
export function ContactPanel({ dict, ...panels }: Props) {
  const [mode, setMode] = useState<(typeof MODES)[number]>("message");

  // Links drive the mode; the browser does the scrolling, to the card (#call) or the section (#contact).
  useEffect(() => {
    const fromHash = () => {
      if (location.hash === "#call") setMode("call");
    };
    const fromClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a");
      if (link?.hash === "#call") setMode("call");
      else if (link?.hash === "#contact") setMode("message");
    };
    // Deferred: the server renders the message form, the hash is only known here.
    const initial = requestAnimationFrame(fromHash);
    window.addEventListener("hashchange", fromHash);
    document.addEventListener("click", fromClick);
    return () => {
      cancelAnimationFrame(initial);
      window.removeEventListener("hashchange", fromHash);
      document.removeEventListener("click", fromClick);
    };
  }, []);

  return (
    <>
      <noscript>
        {/* The call form needs JS: only the message form is left. */}
        <style>{"#contact-modes,#contact-panel-call{display:none}"}</style>
      </noscript>
      <fieldset id="contact-modes" role="radiogroup" className="mb-5 grid min-w-0 grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
        <legend className="sr-only">{dict.label}</legend>
        {MODES.map((value) => (
          <label key={value} className={segment}>
            <input
              type="radio"
              name="contact-mode"
              value={value}
              checked={mode === value}
              onChange={() => setMode(value)}
              className="sr-only"
            />
            {dict[value]}
          </label>
        ))}
      </fieldset>
      {/* Beside the green card, both share a cell so the height never jumps; `invisible` keeps the other out of the tab order. */}
      <div className="grid">
        {MODES.map((value) => (
          <div
            key={value}
            id={`contact-panel-${value}`}
            className={cn("@container col-start-1 row-start-1 min-w-0", mode !== value && "hidden lg:block lg:invisible")}
          >
            {panels[value]}
          </div>
        ))}
      </div>
    </>
  );
}
