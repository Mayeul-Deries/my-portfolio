// Shared by the message form and the call request form (both client components).
import Link from "next/link";
import { useEffect, useRef, useTransition, type RefObject } from "react";
import { CircleCheck } from "lucide-react";
import { HONEYPOT, type ContactState } from "@/lib/contact-fields";
import { cn } from "@/lib/utils";

export const link = "font-semibold text-accent-ink underline underline-offset-4 hover:decoration-2";

/** Calls the action by hand: the fields are never reset and a network failure is caught instead of crashing the page. */
export function useSubmit(send: (formData: FormData) => Promise<void>, onNetworkError: () => void) {
  const [pending, startTransition] = useTransition();
  // Set at once, unlike `pending`: two submits in the same task must not both go through.
  const sending = useRef(false);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current) return;
    sending.current = true;
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        await send(formData);
      } catch {
        onNetworkError();
      } finally {
        sending.current = false;
      }
    });
  };
  return { pending, submit };
}

/** After an answer, focuses the first invalid field, or else the message that replaced or follows the form. */
export function useAnswerFocus(root: RefObject<HTMLElement | null>, state: { status: ContactState["status"] } | undefined) {
  useEffect(() => {
    if (!state || state.status === "idle") return;
    let element = root.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    // A group of radios: its first choice that can be taken.
    if (element?.tagName === "FIELDSET") element = element.querySelector<HTMLElement>("input:enabled");
    element ??= root.current?.querySelector<HTMLElement>("[data-focus]");
    element?.focus({ preventScroll: true });
    // Centred, so the sticky header never hides it.
    (element?.closest("label") ?? element)?.scrollIntoView({ block: "center" });
  }, [root, state]);
}

// Off screen, out of the tab order and hidden from screen readers.
export const Honeypot = () => (
  <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
    <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" />
  </div>
);

// autoFocus brings the answer into view when the page was reloaded by a submit without JS.
type SentProps = { title: string; detail?: string; text: string; className?: string };

export const Sent = ({ title, detail, text, className }: SentProps) => (
  <div className={cn("flex h-full flex-col items-start justify-center gap-3", className)}>
    <CircleCheck aria-hidden className="size-10 text-accent-ink" />
    <h3 data-focus tabIndex={-1} autoFocus className="text-[clamp(1.5rem,1.2rem+0.9vw,2rem)] font-bold leading-[1.1]">
      {title}
    </h3>
    {detail && <p className="text-xl font-semibold tabular-nums first-letter:uppercase">{detail}</p>}
    <p className="max-w-[34em] text-muted-foreground">{text}</p>
  </div>
);

type FailureProps = { message: string; fallback: string; email: string; className?: string };

export const Failure = ({ message, fallback, email, className }: FailureProps) => (
  <div role="alert" data-focus tabIndex={-1} autoFocus className={cn("rounded-lg border-2 border-destructive p-4", className)}>
    <p className="font-medium">{message}</p>
    <a href={`mailto:${email}`} className={cn(link, "mt-1 inline-flex min-h-11 items-center break-all")}>
      {fallback.replace("{email}", email)}
    </a>
  </div>
);

export const Privacy = ({ text, label, href }: { text: string; label: string; href: string }) => (
  <>
    <p className="mt-3 text-sm text-muted-foreground">{text}</p>
    <Link href={href} className={cn(link, "inline-flex min-h-11 items-center text-sm")}>
      {label}
    </Link>
  </>
);
