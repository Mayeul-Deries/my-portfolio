"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/input-class";
import { sendContact } from "@/lib/contact-action";
import { HONEYPOT, initialContactState, LIMITS, OTHER_NEED, type ContactField, type ContactState } from "@/lib/contact-fields";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = {
  lang: Locale;
  dict: Dictionary["contact"]["form"];
  email: string;
  needs: { slug: string; title: string }[];
  privacyHref: string;
  permalink: string;
};

const link = "font-semibold text-accent-ink underline underline-offset-4 hover:decoration-2";

export function ContactForm({ lang, dict, email, needs, privacyHref, permalink }: Props) {
  // Without JS the form posts to the action and `serverState` renders the answer. With JS the action is called by hand:
  // React then never resets the fields, and a network failure can be caught instead of crashing the page.
  const [serverState, formAction] = useActionState(sendContact, initialContactState, permalink);
  const [clientState, setClientState] = useState<ContactState>();
  const [pending, startTransition] = useTransition();
  const state = clientState ?? serverState;
  const root = useRef<HTMLDivElement>(null);
  // Set at once, unlike `pending`: two submits in the same task must not both go through.
  const sending = useRef(false);

  // First invalid field, or else the message that replaced or follows the form.
  useEffect(() => {
    if (state.status === "idle") return;
    const target = root.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    const element = target ?? root.current?.querySelector<HTMLElement>("[data-focus]");
    element?.focus({ preventScroll: true });
    // Centred, so the sticky header never hides it.
    element?.scrollIntoView({ block: "center" });
  }, [state]);

  // The offer buttons (Services) are plain links to #contact carrying the offer's slug.
  useEffect(() => {
    const preselect = (event: MouseEvent) => {
      const need = (event.target as Element).closest("a[data-need]")?.getAttribute("data-need");
      const select = root.current?.querySelector("select");
      if (need && select) select.value = need;
    };
    document.addEventListener("click", preselect);
    return () => document.removeEventListener("click", preselect);
  }, []);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current) return;
    sending.current = true;
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        setClientState(await sendContact(initialContactState, formData));
      } catch {
        setClientState({ status: "failed", errors: {}, values: {} });
      } finally {
        sending.current = false;
      }
    });
  };

  // autoFocus brings the answer into view when the page was reloaded by a submit without JS.
  if (state.status === "sent")
    return (
      <div ref={root} className="flex h-full flex-col items-start justify-center gap-3">
        <CircleCheck aria-hidden className="size-10 text-accent-ink" />
        <h3 data-focus tabIndex={-1} autoFocus className="text-[clamp(1.5rem,1.2rem+0.9vw,2rem)] font-bold leading-[1.1]">
          {dict.sentTitle}
        </h3>
        <p className="max-w-[34em] text-muted-foreground">{dict.sentText}</p>
      </div>
    );

  const firstInvalid = Object.keys(LIMITS).find((name) => state.errors[name as ContactField]);
  const field = (name: ContactField) => {
    const invalid = !!state.errors[name];
    return {
      id: `contact-${name}`,
      name,
      defaultValue: state.values[name],
      "aria-invalid": invalid || undefined,
      "aria-describedby": invalid ? `contact-${name}-error` : undefined,
      autoFocus: name === firstInvalid,
    };
  };
  const label = (name: ContactField, text: string, note?: string) => (
    <label htmlFor={`contact-${name}`} className="text-[0.9375rem] font-semibold">
      {text}
      {note && <span className="font-normal text-muted-foreground"> {note}</span>}
    </label>
  );
  const error = (name: ContactField) => {
    const code = state.errors[name];
    return (
      code && (
        <p id={`contact-${name}-error`} className="text-sm font-medium text-destructive">
          {(dict.errors[name] as Record<string, string>)[code]}
        </p>
      )
    );
  };
  const group = "flex min-w-0 flex-col gap-1.5";

  return (
    <div ref={root}>
      <form action={formAction} onSubmit={submit} noValidate aria-labelledby="contact-title" className="grid gap-4 @lg:grid-cols-2">
        <p className="text-sm text-muted-foreground @lg:col-span-2">{dict.required}</p>
        <input type="hidden" name="locale" value={lang} />
        {/* Honeypot: off screen, out of the tab order and hidden from screen readers. */}
        <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
          <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" />
        </div>
        <div className={group}>
          {label("name", dict.name)}
          <input {...field("name")} required maxLength={LIMITS.name} autoComplete="name" className={cn(inputClass, "h-12")} />
          {error("name")}
        </div>
        <div className={group}>
          {label("email", dict.email)}
          <input
            {...field("email")}
            type="email"
            required
            maxLength={LIMITS.email}
            autoComplete="email"
            className={cn(inputClass, "h-12")}
          />
          {error("email")}
        </div>
        <div className={group}>
          {label("company", dict.company, dict.optional)}
          <input {...field("company")} maxLength={LIMITS.company} autoComplete="organization" className={cn(inputClass, "h-12")} />
          {error("company")}
        </div>
        <div className={group}>
          {label("need", dict.need)}
          <select {...field("need")} defaultValue={state.values.need ?? ""} required className={cn(inputClass, "h-12")}>
            <option value="" disabled>
              {dict.choose}
            </option>
            {needs.map(({ slug, title }) => (
              <option key={slug} value={slug}>
                {title}
              </option>
            ))}
            <option value={OTHER_NEED}>{dict.other}</option>
          </select>
          {error("need")}
        </div>
        <div className={cn(group, "@lg:col-span-2")}>
          {label("message", dict.message)}
          <textarea {...field("message")} required rows={6} maxLength={LIMITS.message} className={cn(inputClass, "field-sizing-content min-h-40")} />
          {error("message")}
        </div>

        {(state.status === "failed" || state.status === "limited") && (
          <div role="alert" data-focus tabIndex={-1} autoFocus className="rounded-lg border-2 border-destructive p-4 @lg:col-span-2">
            <p className="font-medium">{dict[state.status]}</p>
            <a href={`mailto:${email}`} className={cn(link, "mt-1 inline-flex min-h-11 items-center break-all")}>
              {dict.fallback.replace("{email}", email)}
            </a>
          </div>
        )}

        <div className="@lg:col-span-2">
          <Button type="submit" size="lg" disabled={pending} className="w-full @lg:w-auto">
            {pending ? dict.sending : dict.submit}
          </Button>
          <p className="mt-3 text-sm text-muted-foreground">{dict.privacy}</p>
          <Link href={privacyHref} className={cn(link, "inline-flex min-h-11 items-center text-sm")}>
            {dict.privacyLink}
          </Link>
        </div>
      </form>
    </div>
  );
}
