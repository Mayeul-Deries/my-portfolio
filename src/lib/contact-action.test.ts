import { beforeEach, describe, expect, it, vi } from "vitest";
import { clientIp, hashIp } from "./contact";
import { sendContact } from "./contact-action";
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
          ? { eq: (_: string, hash: string) => ({ gte: async () => ({ count: mocks.leads.filter((l) => l.ip_hash === hash).length, error: null }) }) }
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

it("answers success to a filled honeypot and stores nothing", async () => {
  expect((await send({ [HONEYPOT]: "spam" })).status).toBe("sent");
  expect(mocks.leads).toEqual([]);
  expect(mocks.tasks).toEqual([]);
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

it("prefers the client IP headers that Vercel controls", () => {
  const headers = new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2", "x-real-ip": "3.3.3.3" });
  expect(clientIp(headers)).toBe("3.3.3.3");
  expect(clientIp(new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2" }))).toBe("1.1.1.1");
  expect(clientIp(new Headers())).toBe("unknown");
});
