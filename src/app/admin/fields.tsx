"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { Localized } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// Native inputs styled with Tailwind; errors are wired to inputs through aria-invalid / aria-describedby.
// 16px text: smaller inputs make iOS zoom in on focus.
export const inputClass =
  "w-full min-h-11 rounded-lg border border-input bg-card px-3 py-2 text-base aria-invalid:border-destructive aria-invalid:border-2 disabled:opacity-50";
const textareaClass = cn(inputClass, "min-h-24 field-sizing-content");

const LANGS = ["fr", "en"] as const;

type Common = { label: string; name: string; errors?: string[]; hint?: string; multiline?: boolean };

const describedBy = (name: string, hint?: string, errors?: string[]) =>
  [hint && `${name}-hint`, errors?.length && `${name}-error`].filter(Boolean).join(" ") || undefined;

function Messages({ name, hint, errors }: Pick<Common, "name" | "hint" | "errors">) {
  return (
    <>
      {hint && (
        <p id={`${name}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {errors?.length ? (
        <p id={`${name}-error`} className="text-sm font-medium text-destructive">
          {errors.join(" ")}
        </p>
      ) : null}
    </>
  );
}

const LangTag = ({ lang }: { lang: string }) => <span className="ml-1 text-xs font-semibold uppercase text-muted-foreground">{lang}</span>;

export function Field({
  label,
  name,
  errors,
  hint,
  multiline,
  suffix,
  className,
  ...rest
}: Common & { suffix?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const aria = { "aria-invalid": !!errors?.length || undefined, "aria-describedby": describedBy(name, hint, errors) };
  return (
    <div className={cn("min-w-0 space-y-1.5", className)}>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      {multiline ? (
        <textarea id={name} name={name} defaultValue={rest.defaultValue} className={textareaClass} {...aria} />
      ) : (
        <div className="flex items-center gap-2">
          <input id={name} name={name} className={cn(inputClass, "file:mr-3 file:font-semibold file:text-foreground")} {...aria} {...rest} />
          {suffix && <span aria-hidden="true">{suffix}</span>}
        </div>
      )}
      <Messages name={name} hint={hint} errors={errors} />
    </div>
  );
}

// FR and EN side by side on desktop, one at a time on mobile (AdminForm switches). The pair shares one error
// because the schema validates them together. data-pair / data-lang feed the language marks.
export function LocalizedField({
  label,
  name,
  errors,
  hint,
  multiline,
  defaultValue,
  required,
}: Common & { defaultValue?: Localized<string>; required?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  // The schema reports one error for the pair: blame the empty language, or both when neither is empty.
  const [culprits, setCulprits] = useState<readonly string[]>(LANGS);
  const failed = errors?.join(" ");
  useEffect(() => {
    if (!failed) return;
    const empty = LANGS.filter((lang) => !root.current?.querySelector<HTMLInputElement>(`[data-lang="${lang}"]`)?.value.trim());
    setCulprits(empty.length ? empty : LANGS);
  }, [failed, errors]);
  const message = errors?.length && culprits.length === 1 ? [`${errors.join(" ")} (${culprits[0].toUpperCase()})`] : errors;

  return (
    <div ref={root} className="space-y-1.5">
      <div className="grid items-start gap-3 lg:grid-cols-2">
        {LANGS.map((lang) => {
          const id = `${name}_${lang}`;
          const props = {
            id,
            name: id,
            lang,
            defaultValue: defaultValue?.[lang],
            "data-pair": name,
            "data-lang": lang,
            "data-required": required || undefined,
            "aria-invalid": (!!errors?.length && culprits.includes(lang)) || undefined,
            "aria-describedby": describedBy(name, hint, errors),
          };
          return (
            <div key={lang} data-l={lang} className="min-w-0 space-y-1.5">
              <label htmlFor={id} className="block text-sm font-medium">
                {label}
                <LangTag lang={lang} />
              </label>
              {multiline ? <textarea {...props} className={textareaClass} /> : <input {...props} className={inputClass} />}
            </div>
          );
        })}
      </div>
      <Messages name={name} hint={hint} errors={message} />
    </div>
  );
}

export function SelectField({
  label,
  name,
  errors,
  hint,
  children,
  ...rest
}: Omit<Common, "multiline"> & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <select
        id={name}
        name={name}
        className={inputClass}
        aria-invalid={!!errors?.length || undefined}
        aria-describedby={describedBy(name, hint, errors)}
        {...rest}
      >
        {children}
      </select>
      <Messages name={name} hint={hint} errors={errors} />
    </div>
  );
}

export function SwitchField({ label, name, hint, defaultChecked }: { label: string; name: string; hint?: string; defaultChecked?: boolean }) {
  return (
    <div>
      <Switch name={name} defaultChecked={defaultChecked} aria-describedby={describedBy(name, hint)}>
        {label}
      </Switch>
      <Messages name={name} hint={hint} />
    </div>
  );
}

export function Section({ title, collapsible, children }: { title: string; collapsible?: boolean; children: React.ReactNode }) {
  const box = "min-w-0 rounded-2xl border bg-card p-4 sm:p-5";
  const heading = "font-sans text-base font-semibold tracking-normal";
  if (!collapsible) {
    return (
      <section className={cn(box, "space-y-4")}>
        <h2 className={heading}>{title}</h2>
        {children}
      </section>
    );
  }
  return (
    <details open className={cn(box, "group py-1 sm:py-2")}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
        <h2 className={heading}>{title}</h2>
        <ChevronDown aria-hidden="true" className="size-5 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="space-y-4 py-3">{children}</div>
    </details>
  );
}

type Column = { name: string; label: string; lang?: "fr" | "en"; multiline?: boolean };

// Repeatable rows, one input per column, posted as repeated field names (the action joins them).
export function Rows({
  legend,
  item,
  columns,
  initial,
  addLabel,
  name,
  errors,
  hint,
  className,
}: {
  legend: string;
  /** "Livrable", for the accessible names. */
  item: string;
  columns: Column[];
  initial: string[][];
  addLabel: string;
  name: string;
  errors?: string[];
  hint?: string;
  /** Grid template of one row, delete button column included. */
  className: string;
}) {
  const blank = () => columns.map(() => "");
  const [rows, setRows] = useState(() => (initial.length ? initial : [blank()]).map((values, key) => ({ key, values })));
  const nextKey = useRef(rows.length);
  const focusKey = useRef<number | "add" | null>(null);
  const changed = useRef(false);
  const root = useRef<HTMLFieldSetElement>(null);

  useEffect(() => {
    if (!changed.current) return;
    changed.current = false;
    const key = focusKey.current;
    const target =
      key === "add"
        ? root.current?.querySelector<HTMLElement>("[data-add]")
        : // The first column may be in the hidden language on mobile.
          [...(root.current?.querySelectorAll<HTMLElement>(`[data-row="${key}"] :is(input, textarea)`) ?? [])].find((el) => el.offsetParent);
    target?.focus();
    // Rows added or removed change the form without any typing: let AdminForm know.
    root.current?.dispatchEvent(new Event("input", { bubbles: true }));
  }, [rows]);

  const add = (at: number) => {
    const key = nextKey.current++;
    focusKey.current = key;
    changed.current = true;
    setRows((r) => r.toSpliced(at, 0, { key, values: blank() }));
  };
  const remove = (at: number) => {
    focusKey.current = rows[at - 1]?.key ?? rows[at + 1]?.key ?? "add";
    changed.current = true;
    setRows((r) => r.toSpliced(at, 1));
  };

  const aria = { "aria-invalid": !!errors?.length || undefined, "aria-describedby": describedBy(name, hint, errors) };

  return (
    <fieldset ref={root} className="min-w-0 space-y-2">
      <legend className="mb-1.5 text-sm font-medium">{legend}</legend>
      <div aria-hidden="true" className={cn("grid gap-2 text-xs font-semibold text-muted-foreground", className)}>
        {columns.map((c) => (
          <span key={c.name} data-l={c.lang}>
            {c.label}
          </span>
        ))}
      </div>
      <ul className="space-y-2">
        {rows.map((row, i) => (
          <li key={row.key} data-row={row.key} className={cn("grid items-start gap-2", className)}>
            {columns.map((c, j) => {
              const props = {
                name: c.name,
                lang: c.lang,
                defaultValue: row.values[j],
                "aria-label": `${item} ${i + 1}, ${c.label}`,
                "data-pair": c.lang && `${name}-${row.key}`,
                "data-lang": c.lang,
                onKeyDown: (e: React.KeyboardEvent) => {
                  if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  add(i + 1);
                },
                ...aria,
              };
              return (
                <div key={c.name} data-l={c.lang} className="min-w-0">
                  {c.multiline ? (
                    <textarea {...props} rows={1} className={cn(inputClass, "block resize-none field-sizing-content")} />
                  ) : (
                    <input {...props} className={inputClass} />
                  )}
                </div>
              );
            })}
            <Button type="button" variant="outline" size="icon" aria-label={`Supprimer ${item.toLowerCase()} ${i + 1}`} onClick={() => remove(i)}>
              <Trash2 aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ul>
      <Button type="button" variant="ghost" data-add className="-ml-3 text-accent-ink" onClick={() => add(rows.length)}>
        <Plus aria-hidden="true" />
        {addLabel}
      </Button>
      <Messages name={name} hint={hint} errors={errors} />
    </fieldset>
  );
}

// Destructive by default: it only guards deletions.
export function ConfirmButton({ message, children }: { message: string; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      className="h-11 rounded-md px-3 text-sm font-medium text-destructive hover:bg-destructive/10"
      onClick={(e) => !confirm(message) && e.preventDefault()}
    >
      {children}
    </button>
  );
}
