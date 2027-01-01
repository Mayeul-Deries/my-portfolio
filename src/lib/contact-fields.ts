// Shared by the browser form and the server action: keep it free of imports.
export const LIMITS = { name: 100, email: 254, company: 150, need: 100, message: 5000 } as const;
export type ContactField = keyof typeof LIMITS;
export type ContactError = "required" | "email" | "tooLong";

export const OTHER_NEED = "_other"; // slugs cannot contain "_"
// Named so that no browser or password manager autofills it.
export const HONEYPOT = "referral_code";

export type ContactState = {
  status: "idle" | "sent" | "invalid" | "limited" | "failed";
  errors: Partial<Record<ContactField, ContactError>>;
  values: Partial<Record<ContactField, string>>;
};

export const initialContactState: ContactState = { status: "idle", errors: {}, values: {} };

export const PHONE_MAX = 30;
export type CallField = "name" | "email" | "phone" | "day" | "time";
export type CallState = {
  status: ContactState["status"];
  errors: Partial<Record<CallField, ContactError | "invalid" | "slot">>;
  /** The accepted slot, written in the visitor's language. */
  slot?: string;
};
