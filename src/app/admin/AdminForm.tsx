"use client";

import Link from "next/link";
import { startTransition, useActionState, useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogConfirm } from "@/components/ui/dialog-confirm";
import type { FieldErrors } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import type { FormState } from "./projects/actions";

type Lang = "fr" | "en";
export type FormValues = Record<string, string>;
type Control = HTMLInputElement | HTMLTextAreaElement;

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  title: string;
  back?: { href: string; label: string };
  /** Public page showing this content, opened in a new tab so nothing typed is lost. */
  viewHref?: string;
  /** The page was reached by a successful save. */
  saved?: boolean;
  /** Edit screens only: the delete zone. */
  remove?: { name: string; action: () => Promise<void> };
  /** Live preview, fed with what is currently typed. */
  preview?: (values: FormValues) => React.ReactNode;
  children: (errors: FieldErrors) => React.ReactNode;
};

// A language is incomplete when one of its fields has the pair's error, is required and empty, or is empty
// while the other language is filled.
function incompleteLanguages(form: HTMLFormElement): Record<Lang, boolean> {
  const pairs = new Map<string, Control[]>();
  form.querySelectorAll<Control>("[data-pair]").forEach((el) => {
    const pair = el.dataset.pair!;
    pairs.set(pair, [...(pairs.get(pair) ?? []), el]);
  });
  const marks = { fr: false, en: false };
  for (const controls of pairs.values()) {
    const empty = controls.filter((el) => !el.value.trim());
    const filled = controls.length - empty.length;
    const invalid = controls.filter((el) => el.ariaInvalid === "true");
    const faulty = [...empty.filter((el) => el.dataset.required !== undefined || filled > 0), ...(empty.length ? [] : invalid)];
    faulty.forEach((el) => (marks[el.dataset.lang as Lang] = true));
  }
  return marks;
}

export function AdminForm({ action, title, back, viewHref, saved, remove, preview, children }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const errors = state?.errors ?? {};
  const failed = !!state?.message || Object.keys(errors).length > 0;

  const formId = useId();
  const form = useRef<HTMLFormElement>(null);
  const [lang, setLang] = useState<Lang>("fr");
  const [dirty, setDirty] = useState(false);
  const [marks, setMarks] = useState({ fr: false, en: false });
  const [values, setValues] = useState<FormValues>({});
  const [bilingual, setBilingual] = useState(false);

  const scan = useCallback(() => {
    const el = form.current;
    if (!el) return;
    setBilingual(!!el.querySelector("[data-l]"));
    setMarks(incompleteLanguages(el));
    setValues(Object.fromEntries([...new FormData(el)].filter((e): e is [string, string] => typeof e[1] === "string")));
  }, []);

  // On mount, then after a refused save: show the language and section of the first error, then focus it.
  useEffect(() => {
    scan();
    const invalid = [...(form.current?.querySelectorAll<Control>('[aria-invalid="true"]') ?? [])];
    const first = invalid.find((el) => !el.value.trim()) ?? invalid[0];
    if (!first) return;
    if (first.dataset.lang) setLang(first.dataset.lang as Lang);
    for (let el = first.parentElement; el; el = el.parentElement) if (el instanceof HTMLDetailsElement) el.open = true;
    requestAnimationFrame(() => {
      first.focus({ preventScroll: true });
      first.scrollIntoView({ block: "center" });
    });
  }, [state, scan]);

  // Unsaved changes: beforeunload covers reloads and full navigations, the capture listener covers <Link>s
  // (next/link skips a click whose default is prevented).
  // shortcut: the browser's back button inside the app is not intercepted (no App Router API for it).
  useEffect(() => {
    if (!dirty || pending) return;
    let leaving = false;
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (!leaving) e.preventDefault();
    };
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a[href]");
      if (!link || link.getAttribute("target") === "_blank" || link.getAttribute("href")!.startsWith("#")) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (confirm("Quitter sans enregistrer ? Vos modifications seront perdues.")) leaving = true;
      else e.preventDefault();
    };
    addEventListener("beforeunload", beforeUnload);
    addEventListener("click", click, true);
    return () => {
      removeEventListener("beforeunload", beforeUnload);
      removeEventListener("click", click, true);
    };
  }, [dirty, pending]);

  const edit = (e: React.SyntheticEvent) => {
    if ((e.target as HTMLInputElement).name === "_lang") return;
    setDirty(true);
    scan();
  };

  const status = pending
    ? "Enregistrement…"
    : dirty
      ? "Modifications non enregistrées"
      : saved
        ? "Enregistré, en ligne immédiatement"
        : "À jour";
  const save = (className?: string) => (
    <Button type="submit" form={formId} disabled={pending} className={className}>
      Enregistrer
    </Button>
  );
  const statusLine = (
    <p role="status" className={cn("text-sm text-muted-foreground", saved && !dirty && "font-medium text-accent-ink")}>
      {status}
    </p>
  );
  const view = viewHref && (
    <Button asChild variant="outline">
      <a href={viewHref} target="_blank" rel="noopener">
        <ExternalLink aria-hidden="true" />
        Voir sur le site
      </a>
    </Button>
  );

  return (
    // Bottom padding: room for the fixed save bar on mobile.
    <div className="pb-24 lg:pb-0">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 lg:sticky lg:top-0 lg:z-20 lg:border-b lg:bg-background lg:py-3">
        <div className="min-w-0">
          {back && (
            // Desktop only: on mobile the shell's top bar already has the back link.
            <Link href={back.href} className="-ml-1 hidden min-h-11 items-center gap-2 px-1 text-sm font-medium text-muted-foreground hover:text-foreground lg:inline-flex">
              <ArrowLeft aria-hidden="true" className="size-4" />
              {back.label}
            </Link>
          )}
          <h1 className="text-2xl font-bold break-words">{title}</h1>
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          {statusLine}
          {view}
          {save()}
        </div>
        {view && <div className="lg:hidden">{view}</div>}
      </header>

      <div className={cn("grid items-start gap-4", (preview || remove) && "min-[1181px]:grid-cols-[minmax(0,1fr)_21rem]")}>
        <form
          ref={form}
          id={formId}
          data-lang={lang}
          // Manual submit: a form `action` resets every field after a failed validation.
          onSubmit={(ev) => {
            ev.preventDefault();
            const fd = new FormData(ev.currentTarget);
            startTransition(() => formAction(fd));
          }}
          onInput={edit}
          onChange={edit}
          noValidate
          // The hidden language stays in the DOM, so it is still submitted and validated.
          className="grid min-w-0 gap-4 max-lg:data-[lang=en]:**:data-[l=fr]:hidden max-lg:data-[lang=fr]:**:data-[l=en]:hidden"
        >
          {failed && (
            <p role="alert" className="rounded-lg border border-destructive bg-card p-3 text-sm font-medium text-destructive">
              {state?.message ?? "Corrige les champs en erreur."}
            </p>
          )}
          {bilingual && (
            <fieldset className="flex w-max gap-1 rounded-lg bg-secondary p-1 lg:hidden">
              <legend className="sr-only">Langue des champs</legend>
              {(["fr", "en"] as const).map((l) => (
                <label key={l} className="relative">
                  <input
                    type="radio"
                    name="_lang"
                    value={l}
                    checked={lang === l}
                    onChange={() => setLang(l)}
                    className="peer absolute inset-0 cursor-pointer appearance-none rounded-md"
                  />
                  <span className="flex min-h-10 min-w-16 items-center justify-center gap-2 rounded-md border border-transparent px-3 font-semibold uppercase text-muted-foreground peer-checked:border-input peer-checked:bg-card peer-checked:text-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                    {l}
                    {marks[l] && (
                      <>
                        <span aria-hidden="true" className="size-2 rounded-full bg-warning" />
                        <span className="sr-only">à compléter</span>
                      </>
                    )}
                  </span>
                </label>
              ))}
            </fieldset>
          )}
          {children(errors)}
        </form>

        {(preview || remove) && (
          <aside className="grid min-w-0 gap-4 min-[1181px]:sticky min-[1181px]:top-24">
            {preview && (
              <section className="rounded-2xl border bg-card p-4">
                <h2 className="mb-3 font-sans text-sm font-semibold tracking-normal text-muted-foreground">Aperçu sur le site</h2>
                {preview(values)}
              </section>
            )}
            {remove && (
              <section className="rounded-2xl border bg-card p-4">
                <h2 className="mb-2 font-sans text-sm font-semibold tracking-normal text-muted-foreground">Zone sensible</h2>
                {/* Outside the form above: the dialog renders its own forms. */}
                <DialogConfirm name={remove.name} action={remove.action} />
              </section>
            )}
          </aside>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t bg-card px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
        {statusLine}
        {save("ml-auto")}
      </div>
    </div>
  );
}
