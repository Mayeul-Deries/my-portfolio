"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { formatSlot, isBookable } from "./call-slots";
import { callSchema, clientIp, contactErrors, contactSchema, hashIp, notifyByEmail, readCall, readContact, type Lead } from "./contact";
import { HONEYPOT, initialContactState, LIMITS, OTHER_NEED, type CallField, type CallState, type ContactState } from "./contact-fields";
import { db } from "./db";
import { getDictionary } from "./i18n";

const PER_HOUR = 5;

// A public endpoint: every argument is untrusted, and the previous state is ignored altogether.
export async function sendContact(_previous: ContactState, formData: FormData): Promise<ContactState> {
  if (!(formData instanceof FormData)) return { ...initialContactState, status: "failed" };

  const input = readContact(formData);
  const locale = formData.get("locale") === "en" ? "en" : "fr";
  // Echoed so a rejected form keeps what was typed, cut so a huge payload is not sent back.
  const values = Object.fromEntries(Object.entries(input).map(([k, v]) => [k, v.slice(0, LIMITS[k as keyof typeof LIMITS])]));
  const state = (status: ContactState["status"], errors: ContactState["errors"] = {}) => ({ status, errors, values });

  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return state("invalid", contactErrors(parsed.error));
  const { name, email, company, need, message } = parsed.data;

  // The select posts a slug; the inbox gets the title the visitor saw.
  let needTitle = need === OTHER_NEED ? getDictionary(locale).contact.form.other : undefined;
  if (!needTitle) {
    const { data, error } = await db.from("services").select("title").eq("slug", need).eq("published", true).maybeSingle();
    if (error) {
      logFailure("need lookup", error.code);
      return state("failed");
    }
    needTitle = data?.title[locale];
    if (!needTitle) return state("invalid", { need: "required" });
  }

  const lead = { name, email, company: company || null, project_type: needTitle, message, locale } as const;
  return state(await saveLead(lead, "Formulaire du site", `Nouvelle demande de ${name} : ${needTitle}`, !!formData.get(HONEYPOT)));
}

// Same rules as sendContact: a public endpoint. No previous state, the call form needs JS.
export async function sendCall(formData: FormData): Promise<CallState> {
  if (!(formData instanceof FormData)) return { status: "failed", errors: {} };
  const input = readCall(formData);
  const locale = formData.get("locale") === "en" ? "en" : "fr";
  const { day, time } = input;

  const parsed = callSchema.safeParse(input);
  const errors: CallState["errors"] = parsed.success
    ? {}
    : contactErrors<CallField, NonNullable<CallState["errors"][CallField]>>(parsed.error);
  if (day && time && !isBookable(day, time, new Date())) errors.day = "slot";
  if (!parsed.success || errors.day) return { status: "invalid", errors };
  const { name, email, phone } = parsed.data;

  // Written in French whatever the visitor's language: the owner reads it in the admin.
  const { call } = getDictionary("fr").contact;
  const slot = formatSlot(day, time, "fr", true);
  const message = `${call.slot.replace("{slot}", slot)}\n${call.phoneLine.replace("{phone}", phone)}`;
  const lead = { name, email, company: null, project_type: call.need, message, locale } as const;
  const status = await saveLead(lead, "Demande d'appel", `Nouvelle demande de ${name} : ${call.need}, ${slot}`, !!formData.get(HONEYPOT));
  return { status, errors: {}, slot: formatSlot(day, time, locale) };
}

// Insert, rate limit and notification, shared by both forms.
// A filled honeypot only marks the request: a browser extension can fill it too, and a real client must never be lost.
async function saveLead(lead: Lead, source: string, subject: string, suspect: boolean): Promise<"sent" | "limited" | "failed"> {
  const ipHash = hashIp(clientIp(await headers()));
  const inserted = await db
    .from("leads")
    .insert({ ...lead, source: suspect ? `${source} (spam ?)` : source, ip_hash: ipHash })
    .select("id")
    .single();
  if (inserted.error) {
    logFailure("insert", inserted.error.code);
    return "failed";
  }

  // Counted after the insert, so parallel submissions cannot all slip under the limit.
  const since = new Date(Date.now() - 3_600_000).toISOString();
  const recent = await db.from("leads").select("*", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since);
  // A failed count keeps the lead: losing a real request is worse than one extra row.
  if (recent.error) console.error(`Contact rate limit count failed: ${recent.error.code}`);
  if ((recent.count ?? 0) > PER_HOUR) {
    const removed = await db.from("leads").delete().eq("id", inserted.data.id);
    if (removed.error) console.error(`Contact rate limit delete failed: ${removed.error.code}`);
    return "limited";
  }

  after(() => notifyByEmail(lead, suspect ? `[Spam ?] ${subject}` : subject));
  return "sent";
}

// The error code only: database messages can quote the submitted values.
function logFailure(step: string, code: string) {
  console.error(`Contact ${step} failed: ${code}`);
}
