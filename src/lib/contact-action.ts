"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { clientIp, contactErrors, contactSchema, hashIp, notifyByEmail, readContact } from "./contact";
import { HONEYPOT, initialContactState, LIMITS, OTHER_NEED, type ContactState } from "./contact-fields";
import { db } from "./db";
import { getDictionary } from "./i18n";

const PER_HOUR = 5;

// A public endpoint: every argument is untrusted, and the previous state is ignored altogether.
export async function sendContact(_previous: ContactState, formData: FormData): Promise<ContactState> {
  if (!(formData instanceof FormData)) return { ...initialContactState, status: "failed" };
  // Bots get the normal success and nothing is stored.
  if (formData.get(HONEYPOT)) return { ...initialContactState, status: "sent" };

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
    if (error) return failed("need lookup", error.code, state);
    needTitle = data?.title[locale];
    if (!needTitle) return state("invalid", { need: "required" });
  }

  const ipHash = hashIp(clientIp(await headers()));
  const lead = { name, email, company: company || null, project_type: needTitle, message, locale } as const;
  const inserted = await db
    .from("leads")
    .insert({ ...lead, source: "Formulaire du site", ip_hash: ipHash })
    .select("id")
    .single();
  if (inserted.error) return failed("insert", inserted.error.code, state);

  // Counted after the insert, so parallel submissions cannot all slip under the limit.
  const since = new Date(Date.now() - 3_600_000).toISOString();
  const recent = await db.from("leads").select("*", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since);
  // A failed count keeps the lead: losing a real request is worse than one extra row.
  if (recent.error) console.error(`Contact rate limit count failed: ${recent.error.code}`);
  if ((recent.count ?? 0) > PER_HOUR) {
    const removed = await db.from("leads").delete().eq("id", inserted.data.id);
    if (removed.error) console.error(`Contact rate limit delete failed: ${removed.error.code}`);
    return state("limited");
  }

  after(() => notifyByEmail(lead));
  return state("sent");
}

// The error code only: database messages can quote the submitted values.
function failed(step: string, code: string, state: (status: "failed") => ContactState) {
  console.error(`Contact ${step} failed: ${code}`);
  return state("failed");
}
