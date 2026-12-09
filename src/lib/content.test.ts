import { describe, expect, it, vi } from "vitest";
import {
  localize,
  type ExperienceRow,
  type FaqRow,
  type ProfileRow,
  type ProjectRow,
  type ServiceRow,
  type TestimonialRow,
} from "./content";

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
  cv_path: null,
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
