// Server side of the public contact form: validation, anonymised client IP, email notification.
import { createHmac } from "node:crypto";
import { z } from "zod";
import { LIMITS, type ContactError, type ContactField } from "./contact-fields";

// Postgres rejects NUL in text columns; other control characters have no business here either.
const clean = (s: string) => s.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim();
const singleLine = (s: string) => clean(s).replace(/\s+/g, " ");

const bounded = (field: ContactField) => z.string().min(1, "required").max(LIMITS[field], "tooLong");

export const contactSchema = z.object({
  name: bounded("name"),
  email: z.email({ error: (issue) => (issue.input ? "email" : "required") }).max(LIMITS.email, "tooLong"),
  company: z.string().max(LIMITS.company, "tooLong"),
  need: bounded("need"),
  message: bounded("message"),
});

export function readContact(fd: FormData) {
  const raw = (name: ContactField) => {
    const v = fd.get(name);
    return typeof v === "string" ? v : "";
  };
  return {
    name: singleLine(raw("name")),
    email: clean(raw("email")),
    company: singleLine(raw("company")),
    need: clean(raw("need")),
    message: clean(raw("message")),
  };
}

export function contactErrors(error: z.ZodError) {
  const errors: Partial<Record<ContactField, ContactError>> = {};
  for (const issue of error.issues) errors[issue.path[0] as ContactField] ??= issue.message as ContactError;
  return errors;
}

// Vercel overwrites these headers, so a visitor cannot forge them there. x-forwarded-for comes last because a proxy
// in front of Vercel may rewrite it. Off Vercel (local), all three are client-controlled.
export const clientIp = (headers: Headers) =>
  (headers.get("x-vercel-forwarded-for") || headers.get("x-real-ip") || headers.get("x-forwarded-for") || "unknown")
    .split(",")[0]
    .trim();

// Keyed so the hash cannot be reversed by trying every IPv4 address. Rotating the key only resets the rate limit.
export const hashIp = (ip: string) => createHmac("sha256", process.env.SUPABASE_SECRET_KEY!).update(`contact-ip:${ip}`).digest("hex");

export type Lead = {
  name: string;
  email: string;
  company: string | null;
  project_type: string;
  message: string;
  locale: "fr" | "en";
};

/** Sends the owner a plain-text copy through Resend. Never throws; does nothing without RESEND_API_KEY. */
export async function notifyByEmail(lead: Lead) {
  const { RESEND_API_KEY: key, ADMIN_EMAIL: to, CONTACT_FROM: from } = process.env;
  if (!key || !to) return;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: from || "Contact <onboarding@resend.dev>",
        to: [to],
        reply_to: lead.email,
        subject: `Nouvelle demande de ${lead.name} : ${lead.project_type}`,
        text: [
          `Nom : ${lead.name}`,
          `E-mail : ${lead.email}`,
          `Entreprise : ${lead.company ?? "-"}`,
          `Besoin : ${lead.project_type}`,
          `Langue : ${lead.locale}`,
          "",
          lead.message,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    // The status only: Resend's error body may quote the addresses.
    if (!response.ok) console.error(`Contact email failed: HTTP ${response.status}`);
  } catch (error) {
    console.error(`Contact email failed: ${error instanceof Error ? error.name : "unknown error"}`);
  }
}
