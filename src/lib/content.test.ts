import { describe, expect, it, vi } from "vitest";
import {
  localize,
  paragraphs,
  type ExperienceRow,
  type FaqRow,
  type ProfileRow,
  type ProjectRow,
  type ServiceRow,
  type TestimonialRow,
} from "./content";
import { business } from "./business";

// localize is pure; keep the Supabase client (and its server-only guard) out of the test.
vi.mock("./db", () => ({ db: {}, mediaUrl: (path: string) => `https://cdn.test/${path}` }));

const l = (fr: string, en = `${fr}-en`) => ({ fr, en });

const project = (title: string, sort_order: number): ProjectRow => ({
  id: title,
  title: l(title),
  description: l("desc"),
  role: null,
  context: null,
  result: null,
  features: { fr: ["f"], en: ["f-en"] },
  tags: [],
  stack: [],
  icon: "bot",
  github_url: null,
  demo_url: "https://demo.test",
  image_path: null,
  sort_order,
  published: true,
  slug: null,
  kind: null,
  client: null,
  year: null,
  solution: null,
  metrics: [],
  featured: false,
});

const experience = (organization: string, start_date: string, end_date: string | null): ExperienceRow => ({
  id: organization,
  organization,
  kind: "work",
  role: l("role"),
  description: l("desc"),
  achievements: { fr: [], en: [] },
  start_date,
  end_date,
  published: true,
});

const profile: ProfileRow = {
  id: 1,
  bio: l("bio"),
  roles: { fr: ["Dev"], en: ["Dev-en"] },
  skills: ["TS"],
  location: l("Grenoble"),
  availability: null,
  email: "a@b.c",
  whatsapp: "33612345678",
  linkedin_url: "https://linkedin.test",
  github_url: "https://github.test",
  headline: null,
  availability_status: "available",
  booking_url: null,
};

const service = (slug: string, sort_order: number): ServiceRow => ({
  id: slug,
  slug,
  title: l(slug),
  summary: l("summary"),
  deliverables: { fr: ["page"], en: ["page-en"] },
  price_from: 990,
  price_unit: "project",
  icon: "globe",
  sort_order,
  published: true,
});

const testimonial = (author: string, sort_order: number, extra: Partial<TestimonialRow> = {}): TestimonialRow => ({
  id: author,
  author,
  author_role: null,
  company: null,
  quote: l("quote"),
  avatar_path: null,
  project_id: null,
  sort_order,
  published: true,
  ...extra,
});

const faq = (question: string, sort_order: number): FaqRow => ({
  id: question,
  question: l(question),
  answer: l("answer"),
  sort_order,
  published: true,
});

const rows = {
  services: [service("app", 2), service("site", 1)],
  testimonials: [
    testimonial("second", 2),
    testimonial("first", 1, { author_role: { fr: "Gérante", en: "" }, avatar_path: "testimonials/a.png", project_id: "p1" }),
  ],
  faqs: [faq("Délais", 2), faq("Prix", 1)],
  projects: [project("B", 2), project("A", 1), project("C", 3)],
  experiences: [
    experience("old", "2021-09-01", "2023-06-01"),
    experience("done", "2024-09-01", "2025-06-01"),
    experience("ongoing", "2024-09-01", null),
    experience("newest", "2025-09-01", "2026-01-01"),
  ],
  profile,
};

describe("localize", () => {
  it("sorts projects by sort_order", () => {
    expect(localize(rows, "fr").projects.map((p) => p.title)).toEqual(["A", "B", "C"]);
  });

  it("sorts experiences newest first, ongoing before finished on equal start", () => {
    expect(localize(rows, "fr").experiences.map((e) => e.company)).toEqual(["newest", "ongoing", "done", "old"]);
  });

  it("picks the requested language and keeps the component keys", () => {
    const { projects, experiences, profile: p } = localize(rows, "en");
    expect(projects[0]).toMatchObject({ title: "A-en", description: "desc-en", features: ["f-en"], github: null, demo: "https://demo.test" });
    expect(experiences[0]).toMatchObject({ role: "role-en", type: "work", start: "2025-09-01", end: "2026-01-01" });
    expect(p).toMatchObject({ bio: "bio-en", roles: ["Dev-en"], location: "Grenoble-en", linkedin: "https://linkedin.test" });
  });

  it("reverses the WhatsApp number", () => {
    expect(localize(rows, "fr").profile.whatsapp).toBe("87654321633");
  });
});

describe("localize: services, testimonials and faqs", () => {
  it("sorts each section by sort_order and picks the language", () => {
    const { services, testimonials, faqs } = localize(rows, "en");
    expect(services.map((s) => s.title)).toEqual(["site-en", "app-en"]);
    expect(services[0]).toMatchObject({ slug: "site", summary: "summary-en", deliverables: ["page-en"], priceFrom: 990 });
    expect(testimonials.map((t) => t.author)).toEqual(["first", "second"]);
    expect(faqs).toEqual([
      { question: "Prix-en", answer: "answer-en" },
      { question: "Délais-en", answer: "answer-en" },
    ]);
  });

  it("resolves the avatar URL and nulls a role missing in that language", () => {
    expect(localize(rows, "fr").testimonials[0]).toMatchObject({
      role: "Gérante",
      avatar: "https://cdn.test/testimonials/a.png",
      projectId: "p1",
    });
    expect(localize(rows, "en").testimonials[0].role).toBeNull();
    expect(localize(rows, "en").testimonials[1]).toMatchObject({ role: null, avatar: null, projectId: null });
  });

  it("returns empty sections when nothing is published", () => {
    const { services, testimonials, faqs } = localize({ ...rows, services: [], testimonials: [], faqs: [] }, "fr");
    expect([services, testimonials, faqs]).toEqual([[], [], []]);
  });
});

describe("paragraphs", () => {
  it.each([
    ["a\n\nb", ["a", "b"]],
    ["a\r\n\r\nb", ["a", "b"]],
    ["  a\nsame\n \n\n b \n", ["a\nsame", "b"]],
    ["", []],
    [null, []],
  ])("splits %j on blank lines", (text, expected) => {
    expect(paragraphs(text)).toEqual(expected);
  });
});

describe("localize: case-study and availability fields", () => {
  it("exposes the case-study fields in the requested language", () => {
    const row: ProjectRow = {
      ...project("A", 1),
      slug: "a",
      kind: "client",
      client: "ACME",
      year: 2026,
      role: l("solo"),
      context: l("p1\n\np2", "e1\n\ne2"),
      solution: l("sol"),
      result: l("res", ""),
      metrics: [{ value: "3 h", label: l("gagnées", "saved") }],
      featured: true,
      image_path: "projects/a.png",
    };
    expect(localize({ ...rows, projects: [row] }, "en").projects[0]).toMatchObject({
      id: "A",
      slug: "a",
      kind: "client",
      client: "ACME",
      year: 2026,
      role: "solo-en",
      problem: ["e1", "e2"],
      solution: ["sol-en"],
      result: [],
      metrics: [{ value: "3 h", label: "saved" }],
      featured: true,
      image: "https://cdn.test/projects/a.png",
    });
  });

  it("returns empty values for a project without case-study content", () => {
    expect(localize(rows, "fr").projects[0]).toMatchObject({ slug: null, role: null, problem: [], solution: [], result: [], image: null });
  });

  it("nulls a headline that is missing or empty in that language", () => {
    const headline = (value: ProfileRow["headline"]) => localize({ ...rows, profile: { ...profile, headline: value } }, "en").profile.headline;
    expect(headline(null)).toBeNull();
    expect(headline(l("Titre", ""))).toBeNull();
    expect(headline(l("Titre"))).toBe("Titre-en");
  });

  it("turns the availability status into a boolean and exposes the booking URL", () => {
    expect(localize(rows, "fr").profile).toMatchObject({ available: true, bookingUrl: null });
    const busy = { ...profile, availability_status: "unavailable" as const, booking_url: "https://cal.test/me" };
    expect(localize({ ...rows, profile: busy }, "fr").profile).toMatchObject({ available: false, bookingUrl: "https://cal.test/me" });
  });
});

describe("localize: columns added by 0003_admin_v2", () => {
  const featured = (services: ServiceRow[]) =>
    localize({ ...rows, services }, "fr")
      .services.filter((s) => s.featured)
      .map((s) => s.slug);

  it("highlights site-vitrine-admin while no offer is flagged (column missing or all false)", () => {
    const offers = [service("site", 1), service("site-vitrine-admin", 2)];
    expect(featured(offers)).toEqual(["site-vitrine-admin"]);
    expect(featured(offers.map((s) => ({ ...s, featured: false })))).toEqual(["site-vitrine-admin"]);
  });

  it("follows the flag as soon as one offer has it", () => {
    expect(featured([{ ...service("site", 1), featured: true }, service("site-vitrine-admin", 2)])).toEqual(["site"]);
  });

  it("falls back to business.ts while the legal columns are missing or empty", () => {
    for (const row of [profile, { ...profile, siret: null, legal_name: "" }]) {
      expect(localize({ ...rows, profile: row }, "fr").legal).toEqual({
        name: business.name,
        status: null,
        siret: business.siret,
        address: business.address,
        publicationDirector: business.name,
        vatNote: null,
        host: business.host,
      });
    }
  });

  it("prefers the values from the database", () => {
    const row = { ...profile, legal_status: "EI", siret: "12345678900012", vat_note: l("franchise"), host_url: "https://host.test" };
    expect(localize({ ...rows, profile: row }, "en").legal).toMatchObject({
      status: "EI",
      siret: "12345678900012",
      vatNote: "franchise-en",
      host: { name: business.host.name, website: "https://host.test" },
    });
  });
});
