"use client";

import type { Localized } from "@/lib/i18n";

// Native inputs styled with Tailwind; errors are wired to inputs through aria-invalid / aria-describedby.
export const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm aria-invalid:border-destructive";

type Common = { label: string; name: string; errors?: string[]; hint?: string; multiline?: boolean };

const describedBy = (name: string, hint?: string, errors?: string[]) =>
  [hint && `${name}-hint`, errors?.length && `${name}-error`].filter(Boolean).join(" ") || undefined;

function Messages({ name, hint, errors }: Pick<Common, "name" | "hint" | "errors">) {
  return (
    <>
      {hint && (
        <p id={`${name}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {errors?.length ? (
        <p id={`${name}-error`} className="text-sm text-destructive">
          {errors.join(" ")}
        </p>
      ) : null}
    </>
  );
}

function Control({ id, name, defaultValue, multiline, invalid, describedBy, ...rest }: {
  id: string;
  name: string;
  defaultValue?: string;
  multiline?: boolean;
  invalid?: boolean;
  describedBy?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const aria = { "aria-invalid": invalid || undefined, "aria-describedby": describedBy };
  return multiline ? (
    <textarea id={id} name={name} defaultValue={defaultValue} rows={4} className={inputClass} {...aria} />
  ) : (
    <input id={id} name={name} defaultValue={defaultValue} className={inputClass} {...aria} {...rest} />
  );
}

export function Field({ label, name, errors, hint, multiline, defaultValue, ...rest }: Common & { defaultValue?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <Control id={name} name={name} defaultValue={defaultValue} multiline={multiline} invalid={!!errors?.length} describedBy={describedBy(name, hint, errors)} {...rest} />
      <Messages name={name} hint={hint} errors={errors} />
    </div>
  );
}

// FR and EN side by side; the pair shares one error (the schema validates them together).
export function LocalizedField({ label, name, errors, hint, multiline, defaultValue }: Common & { defaultValue?: Localized<string> }) {
  return (
    <fieldset className="space-y-1">
      <legend className="text-sm font-medium">{label}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {(["fr", "en"] as const).map((lang) => (
          <div key={lang} className="space-y-1">
            <label htmlFor={`${name}_${lang}`} className="block text-xs uppercase text-muted-foreground">
              {lang}
            </label>
            <Control
              id={`${name}_${lang}`}
              name={`${name}_${lang}`}
              defaultValue={defaultValue?.[lang]}
              multiline={multiline}
              invalid={!!errors?.length}
              describedBy={describedBy(name, hint, errors)}
            />
          </div>
        ))}
      </div>
      <Messages name={name} hint={hint} errors={errors} />
    </fieldset>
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
    <div className="space-y-1">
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

// Destructive by default: it only guards deletions.
export function ConfirmButton({ message, children }: { message: string; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      className="h-8 rounded-md px-3 text-sm font-medium text-destructive hover:bg-destructive/10"
      onClick={(e) => !confirm(message) && e.preventDefault()}
    >
      {children}
    </button>
  );
}
