"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/input-class";
import { sendContact } from "@/lib/contact-action";
import { initialContactState, LIMITS, OTHER_NEED, type ContactField, type ContactState } from "@/lib/contact-fields";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Failure, Honeypot, Privacy, Sent, useAnswerFocus, useSubmit } from "./form-parts";

type Props = {
  lang: Locale;
  dict: Dictionary["contact"]["form"];
  email: string;
  needs: { slug: string; title: string }[];
  privacyHref: string;
  permalink: string;
};

export function ContactForm({ lang, dict, email, needs, privacyHref, permalink }: Props) {
  // Without JS the form posts to the action and `serverState` renders the answer. With JS the action is called by hand:
  // React then never resets the fields, and a network failure can be caught instead of crashing the page.
  const [serverState, formAction] = useActionState(sendContact, initialContactState, permalink);
  const [clientState, setClientState] = useState<ContactState>();
  const state = clientState ?? serverState;
  const root = useRef<HTMLDivElement>(null);
  useAnswerFocus(root, state);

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

  const { pending, submit } = useSubmit(
    async (formData) => setClientState(await sendContact(initialContactState, formData)),
    () => setClientState({ status: "failed", errors: {}, values: {} }),
  );

  if (state.status === "sent")
    return (
      <div ref={root} className="h-full">
        <Sent title={dict.sentTitle} text={dict.sentText} />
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
        <Honeypot />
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
          <Failure message={dict[state.status]} fallback={dict.fallback} email={email} className="@lg:col-span-2" />
        )}

        <div className="@lg:col-span-2">
          <Button type="submit" size="lg" disabled={pending} className="w-full @lg:w-auto">
            {pending ? dict.sending : dict.submit}
          </Button>
          <Privacy text={dict.privacy} label={dict.privacyLink} href={privacyHref} />
        </div>
      </form>
    </div>
  );
}
