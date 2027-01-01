"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/input-class";
import { callMonth, parisDate, TIMES } from "@/lib/call-slots";
import { sendCall } from "@/lib/contact-action";
import { LIMITS, PHONE_MAX, type CallField, type CallState } from "@/lib/contact-fields";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Failure, Honeypot, Privacy, Sent, useAnswerFocus, useSubmit } from "./form-parts";

type Props = { lang: Locale; dict: Dictionary["contact"]; email: string; privacyHref: string };

// A native radio, visually replaced by its label.
const cell =
  "relative flex h-11 pointer-fine:h-9 cursor-pointer flex-col items-center justify-center rounded-lg font-semibold leading-none tabular-nums hover:bg-secondary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-disabled:cursor-default has-disabled:font-normal has-disabled:text-muted-foreground has-disabled:opacity-60 has-disabled:hover:bg-transparent";
const labelClass = "mb-1.5 text-[0.9375rem] font-semibold";

// The page is static: "today" only exists in the browser. Read again on each render, so a refusal refreshes the grid.
const noSubscription = () => () => {};
const today = () => parisDate(new Date());
const noDate = () => "";

export function CallForm({ lang, dict: { form, call }, email, privacyHref }: Props) {
  const [state, setState] = useState<CallState>();
  const root = useRef<HTMLDivElement>(null);
  const date = useSyncExternalStore(noSubscription, today, noDate);
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState("");
  const { month, days, hasNext } = date ? callMonth(new Date(`${date}T12:00:00Z`), offset) : { month: "", days: [], hasNext: false };
  useAnswerFocus(root, state);
  const { pending, submit } = useSubmit(
    async (formData) => setState(await sendCall(formData)),
    () => setState({ status: "failed", errors: {} }),
  );

  if (state?.status === "sent")
    return (
      <div ref={root} className="h-full">
        <Sent title={call.sentTitle} detail={call.sentSlot.replace("{slot}", state.slot!)} text={call.sentText} />
      </div>
    );

  const format = (day: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { timeZone: "UTC", ...options }).format(new Date(day));
  const arrow = (step: 1 | -1, label: string, enabled: boolean, Icon: typeof ChevronLeft) => (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      disabled={!enabled}
      onClick={() => setOffset(offset + step)}
      className="size-11"
    >
      <Icon aria-hidden />
    </Button>
  );

  const errorText = (name: CallField) => {
    const code = state?.errors[name];
    if (!code) return;
    if (code === "slot") return call.errors.slot;
    if (name === "day" || name === "time" || name === "phone") return call.errors[name];
    return (form.errors[name] as Record<string, string>)[code];
  };
  const error = (name: CallField) => {
    const text = errorText(name);
    return (
      text && (
        <p id={`call-${name}-error`} className="mt-1.5 text-sm font-medium text-destructive">
          {text}
        </p>
      )
    );
  };
  const invalid = (name: CallField) => ({
    "aria-invalid": state?.errors[name] ? true : undefined,
    "aria-describedby": state?.errors[name] ? `call-${name}-error` : undefined,
  });
  const input = (name: "name" | "email" | "phone", label: string, props: React.ComponentProps<"input">) => (
    <div className="flex min-w-0 flex-col">
      <label htmlFor={`call-${name}`} className={labelClass}>
        {label}
      </label>
      <input id={`call-${name}`} name={name} required {...invalid(name)} {...props} className={cn(inputClass, "h-12")} />
      {error(name)}
    </div>
  );

  return (
    <div ref={root}>
      <form method="post" onSubmit={submit} noValidate aria-label={call.title} className="flex flex-col gap-4">
        <input type="hidden" name="locale" value={lang} />
        <Honeypot />
        <p className="text-sm text-muted-foreground">{call.text}</p>
        <div className="grid gap-4 @lg:grid-cols-[14.25rem_minmax(0,1fr)] @lg:gap-6">
          <div className="min-w-0">
            <div className="flex items-center justify-between">
              {arrow(-1, call.previousMonth, offset > 0, ChevronLeft)}
              <p aria-live="polite" className="text-[0.9375rem] font-semibold first-letter:uppercase">
                {month && format(month, { month: "long", year: "numeric" })}
              </p>
              {arrow(1, call.nextMonth, hasNext, ChevronRight)}
            </div>
            {/* A day picked in another month is not in the grid any more, but still counts. */}
            {selected && !days.some((d) => d.date === selected) && <input type="hidden" name="day" value={selected} />}
            <fieldset role="radiogroup" {...invalid("day")} className="min-w-0">
              <legend className="sr-only">{call.day}</legend>
              <div aria-hidden className="grid grid-cols-5 gap-0.5 text-center text-xs text-muted-foreground">
                {/* Any Monday to Friday gives the headers. */}
                {["2024-01-01", "2024-01-02", "2024-01-03", "2024-01-04", "2024-01-05"].map((day) => (
                  <span key={day}>{format(day, { weekday: "short" })}</span>
                ))}
              </div>
              <div className="mt-1 grid grid-cols-5 gap-0.5">
                {/* Empty cells until the date is known keep the height. */}
                {Array.from({ length: 25 }, (_, i) => {
                  const day = days[i];
                  // Neighbouring months: named on their first day shown.
                  const newMonth = day && day.date.slice(0, 7) !== (days[i - 1]?.date ?? month).slice(0, 7);
                  return (
                    <label key={day?.date ?? i} className={cell}>
                      <input
                        type="radio"
                        name="day"
                        value={day?.date ?? ""}
                        checked={!!day && day.date === selected}
                        onChange={(event) => setSelected(event.target.value)}
                        disabled={!day?.bookable}
                        aria-label={day && format(day.date, { weekday: "long", day: "numeric", month: "long" })}
                        className="sr-only"
                      />
                      {day && <span aria-hidden>{Number(day.date.slice(8))}</span>}
                      {newMonth && (
                        <span aria-hidden className="mt-0.5 text-[0.6875rem] font-normal">
                          {format(day.date, { month: "short" })}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            {error("day")}
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <div>
              <fieldset role="radiogroup" {...invalid("time")} className="min-w-0">
                <legend className={labelClass}>{call.time}</legend>
                {/* Six per row: three hours each, so the 18 times take three rows. */}
                <div className="grid grid-cols-4 gap-1 @2xs:grid-cols-6 @lg:gap-1.5">
                  {TIMES.map((time) => (
                    <label key={time} className={cn(cell, "border border-input text-sm has-checked:border-primary")}>
                      <input type="radio" name="time" value={time} disabled={!date} className="sr-only" />
                      {time}
                    </label>
                  ))}
                </div>
              </fieldset>
              {error("time")}
            </div>
            {input("name", form.name, { maxLength: LIMITS.name, autoComplete: "name" })}
          </div>
        </div>
        <div className="grid gap-4 @lg:grid-cols-[14.25rem_minmax(0,1fr)] @lg:gap-6">
          {input("phone", call.phone, { type: "tel", maxLength: PHONE_MAX, autoComplete: "tel" })}
          {input("email", form.email, { type: "email", maxLength: LIMITS.email, autoComplete: "email" })}
        </div>
        {(state?.status === "failed" || state?.status === "limited") && (
          <Failure message={form[state.status]} fallback={form.fallback} email={email} />
        )}
        <div>
          {/* Disabled until hydrated: an earlier submit would not reach the action. */}
          <Button type="submit" size="lg" disabled={pending || !date} className="w-full @lg:w-auto">
            {pending ? form.sending : call.submit}
          </Button>
          <Privacy text={form.privacy} label={form.privacyLink} href={privacyHref} />
        </div>
      </form>
    </div>
  );
}
