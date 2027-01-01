import { beforeEach, describe, expect, it, vi } from "vitest";
import { clientIp, hashIp } from "./contact";
import { sendCall, sendContact } from "./contact-action";
import { HONEYPOT, initialContactState, LIMITS, OTHER_NEED } from "./contact-fields";

const mocks = vi.hoisted(() => ({
  leads: [] as Record<string, unknown>[],
  insertError: null as null | { code: string },
  tasks: [] as (() => Promise<void>)[],
}));

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-real-ip": "203.0.113.7" }) }));
vi.mock("next/server", () => ({ after: (task: () => Promise<void>) => mocks.tasks.push(task) }));
// Just enough of the Supabase query builder for the four queries of the action.
vi.mock("./db", () => ({
  db: {
    from: (table: string) => ({
      insert: (row: object) => ({
        select: () => ({
          single: async () => {
            if (mocks.insertError) return { data: null, error: mocks.insertError };
            const lead = { id: String(mocks.leads.length + 1), ...row };
            mocks.leads.push(lead);
            return { data: lead, error: null };
          },
        }),
      }),
      delete: () => ({
        eq: async (_: string, id: string) => {
          mocks.leads = mocks.leads.filter((l) => l.id !== id);
          return { error: null };
        },
      }),
      select: () =>
        table === "leads"
          ? {
              eq: (_: string, hash: string) => ({
                gte: async () => ({ count: mocks.leads.filter((l) => l.ip_hash === hash).length, error: null }),
              }),
            }
          : {
              eq: (_: string, slug: string) => ({
                eq: () => ({
                  maybeSingle: async () => ({ data: slug === "shop" ? { title: { fr: "Boutique", en: "Shop" } } : null, error: null }),
                }),
              }),
            },
    }),
  },
}));

const form = (fields: Record<string, string> = {}) => {
  const fd = new FormData();
  const all = { name: "Ada", email: "ada@example.com", company: "", need: "shop", message: "Hello", locale: "fr", ...fields };
  for (const [k, v] of Object.entries(all)) fd.set(k, v);
  return fd;
};
const send = (fields?: Record<string, string>) => sendContact(initialContactState, form(fields));

beforeEach(() => {
  mocks.leads = [];
  mocks.insertError = null;
  mocks.tasks = [];
  vi.stubEnv("SUPABASE_SECRET_KEY", "test-secret");
  vi.stubEnv("ADMIN_EMAIL", "owner@example.com");
  vi.stubEnv("RESEND_API_KEY", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
  return () => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  };
});

describe("validation", () => {
  it("stores a trimmed lead with the offer title of the visitor's language", async () => {
    const result = await send({ name: "  Ada \n Lovelace ", company: " ", message: "a\r\nb", locale: "en" });
    expect(result.status).toBe("sent");
    expect(mocks.leads).toMatchObject([
      { name: "Ada Lovelace", company: null, project_type: "Shop", message: "a\nb", locale: "en", source: "Formulaire du site" },
    ]);
    expect(mocks.leads[0]).not.toHaveProperty("budget");
    expect(mocks.leads[0].ip_hash).toBe(hashIp("203.0.113.7"));
    expect(JSON.stringify(mocks.leads)).not.toContain("203.0.113.7");
  });

  it("reports each bad field, keeps the values and stores nothing", async () => {
    const result = await send({ name: " ", email: "nope", need: "", message: "x".repeat(LIMITS.message + 1) });
    expect(result.status).toBe("invalid");
    expect(result.errors).toEqual({ name: "required", email: "email", need: "required", message: "tooLong" });
    expect(result.values.email).toBe("nope");
    expect(result.values.message).toHaveLength(LIMITS.message);
    expect(mocks.leads).toEqual([]);
    expect((await send({ email: "" })).errors).toEqual({ email: "required" });
  });

  it("refuses a need that is not a published offer, and accepts Other", async () => {
    expect((await send({ need: "unpublished" })).errors).toEqual({ need: "required" });
    expect((await send({ need: OTHER_NEED })).status).toBe("sent");
    expect(mocks.leads).toMatchObject([{ project_type: "Autre / je ne sais pas encore" }]);
  });

  it("survives a call that is not a form", async () => {
    expect((await sendContact(initialContactState, {} as FormData)).status).toBe("failed");
  });
});

it("keeps a request with a filled honeypot, marked as possible spam", async () => {
  expect((await send({ [HONEYPOT]: "spam" })).status).toBe("sent");
  expect(mocks.leads).toMatchObject([{ source: "Formulaire du site (spam ?)" }]);
  expect(mocks.tasks).toHaveLength(1);
});

it("keeps 5 leads per hour and per IP, then refuses the 6th", async () => {
  for (let i = 0; i < 5; i++) expect((await send()).status).toBe("sent");
  expect((await send()).status).toBe("limited");
  expect(mocks.leads).toHaveLength(5);
  expect(mocks.tasks).toHaveLength(5);
});

it("reports a database failure without sending an email", async () => {
  mocks.insertError = { code: "XX000" };
  expect((await send()).status).toBe("failed");
  expect(mocks.tasks).toEqual([]);
});

describe("call request", () => {
  const call = (fields: Record<string, string> = {}) => {
    const fd = new FormData();
    const all = { name: "Ada", email: "ada@example.com", phone: "+33 6 12 34 56 78", day: "2027-01-05", time: "14:00", locale: "en" };
    for (const [k, v] of Object.entries({ ...all, ...fields })) fd.set(k, v);
    return sendCall(fd);
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-30T10:00:00Z") });
    return () => {
      vi.useRealTimers();
    };
  });

  it("stores a French lead and puts the slot in the e-mail subject", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    const fetch = vi.fn(async () => new Response("{}"));
    vi.stubGlobal("fetch", fetch);
    expect(await call()).toEqual({ status: "sent", errors: {}, slot: "Tuesday 5 January at 14:00" });
    expect(mocks.leads).toMatchObject([
      {
        project_type: "Appel de 20 minutes",
        // The dictionary uses non-breaking spaces before the colons.
        message: expect.stringMatching(
          /^Créneau demandé\s: mardi 5 janvier 2027 à 14:00 \(heure de Paris\)\nTéléphone\s: \+33 6 12 34 56 78$/,
        ),
        company: null,
        locale: "en",
        source: "Demande d'appel",
        ip_hash: hashIp("203.0.113.7"),
      },
    ]);
    await mocks.tasks[0]();
    const [, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string).subject).toContain("mardi 5 janvier 2027 à 14:00");
  });

  it("reports each bad field and stores nothing", async () => {
    const result = await call({ name: "", email: "nope", phone: "call me", day: "", time: "" });
    expect(result.errors).toEqual({ name: "required", email: "email", phone: "invalid", day: "required", time: "required" });
    for (const phone of ["12345", "1".repeat(16), "06+12345678"]) expect((await call({ phone })).errors).toEqual({ phone: "invalid" });
    expect((await call({ phone: `1234567${" ".repeat(30)}8` })).status).toBe("sent");
    mocks.leads = [];
    expect((await call({ phone: "(0)".repeat(11) })).errors).toEqual({ phone: "tooLong" });
    expect(mocks.leads).toEqual([]);
  });

  it.each([
    ["2027-01-01", "14:00"],
    ["2027-01-02", "14:00"],
    ["2026-12-30", "14:00"],
    ["2027-03-01", "14:00"],
    ["2027-01-05", "18:00"],
  ])("refuses the slot %s %s", async (day, time) => {
    expect(await call({ day, time })).toEqual({ status: "invalid", errors: { day: "slot" } });
    expect(mocks.leads).toEqual([]);
  });

  it("shares the honeypot and the hourly limit with the message form", async () => {
    expect(await call({ [HONEYPOT]: "spam" })).toMatchObject({ status: "sent", slot: "Tuesday 5 January at 14:00" });
    expect(mocks.leads).toMatchObject([{ source: "Demande d'appel (spam ?)" }]);
    for (let i = 0; i < 4; i++) await send();
    expect((await call()).status).toBe("limited");
    expect(mocks.leads).toHaveLength(5);
    expect((await sendCall({} as FormData)).status).toBe("failed");
  });
});

describe("email notification", () => {
  it("is not sent without RESEND_API_KEY", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    await send();
    await mocks.tasks[0]();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("goes to the owner after the answer, replying to the visitor", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    const fetch = vi.fn(async () => new Response("{}"));
    vi.stubGlobal("fetch", fetch);
    await send();
    expect(fetch).not.toHaveBeenCalled();
    await mocks.tasks[0]();
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(JSON.parse(init.body as string)).toMatchObject({ to: ["owner@example.com"], reply_to: "ada@example.com" });
  });

  it.each([
    ["rejects", async () => Promise.reject(new TypeError("ada@example.com unreachable"))],
    ["answers 500", async () => new Response("ada@example.com", { status: 500 })],
  ])("does not fail the submission when the request %s, nor log personal data", async (_, impl) => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubGlobal("fetch", vi.fn(impl));
    expect((await send()).status).toBe("sent");
    await expect(mocks.tasks[0]()).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalledOnce();
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("ada@");
  });
});

it("prefers the client IP header that Cloudflare controls", () => {
  const headers = new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2", "x-real-ip": "3.3.3.3" });
  expect(clientIp(headers)).toBe("3.3.3.3");
  headers.set("cf-connecting-ip", "4.4.4.4");
  expect(clientIp(headers)).toBe("4.4.4.4");
  expect(clientIp(new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2" }))).toBe("1.1.1.1");
  expect(clientIp(new Headers())).toBe("unknown");
});
