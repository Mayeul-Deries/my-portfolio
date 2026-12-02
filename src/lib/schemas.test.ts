import { describe, expect, it } from "vitest";
import { fieldErrors, lines, parseExperience, parseProfile, parseProject } from "./schemas";

const form = (values: Record<string, string>) => {
  const fd = new FormData();
  Object.entries(values).forEach(([k, v]) => fd.set(k, v));
  return fd;
};

const validProject = {
  title_fr: "Projet",
  title_en: "Project",
  description_fr: "Desc",
  description_en: "Desc EN",
  features_fr: "A\nB",
  features_en: "A-en",
  tags: "Web",
  stack: "TS\nReact",
  icon: "bot",
  github_url: "https://github.com/x/y",
  demo_url: "",
};

describe("lines", () => {
  it("splits on newlines, trims and drops empty lines", () => {
    expect(lines(form({ x: " a \r\n\n b\n  \n" }), "x")).toEqual(["a", "b"]);
  });
});

describe("parseProject", () => {
  it("parses a valid form", () => {
    const r = parseProject(form(validProject));
    expect(r.success).toBe(true);
    expect(r.data).toMatchObject({
      title: { fr: "Projet", en: "Project" },
      role: null,
      features: { fr: ["A", "B"], en: ["A-en"] },
      stack: ["TS", "React"],
      github_url: "https://github.com/x/y",
      demo_url: null,
    });
  });

  it("keeps an optional localized field when one language is filled", () => {
    const r = parseProject(form({ ...validProject, role_fr: "Lead" }));
    expect(r.data?.role).toEqual({ fr: "Lead", en: "" });
  });

  it("rejects a missing title", () => {
    const r = parseProject(form({ ...validProject, title_en: " " }));
    expect(r.success).toBe(false);
    expect(fieldErrors(r.error!).title).toBeDefined();
  });

  it("rejects an invalid or non-http URL", () => {
    for (const url of ["not a url", "javascript:alert(1)"]) {
      const r = parseProject(form({ ...validProject, demo_url: url }));
      expect(r.success).toBe(false);
      expect(fieldErrors(r.error!).demo_url).toBeDefined();
    }
  });

  it("rejects an unknown icon", () => {
    expect(parseProject(form({ ...validProject, icon: "rocket" })).success).toBe(false);
  });
});

const validExperience = {
  organization: "Acme",
  kind: "work",
  role_fr: "Dev",
  role_en: "Dev",
  description_fr: "D",
  description_en: "D",
  achievements_fr: "A\nB",
  start: "2024-09",
  end: "2025-06",
};

describe("parseExperience", () => {
  it("converts months to the 1st of the month", () => {
    const r = parseExperience(form(validExperience));
    expect(r.data).toMatchObject({ start_date: "2024-09-01", end_date: "2025-06-01", achievements: { fr: ["A", "B"], en: [] } });
  });

  it("stores a null end date when ongoing, whatever the end field holds", () => {
    expect(parseExperience(form({ ...validExperience, ongoing: "on", end: "2020-01" })).data?.end_date).toBeNull();
  });

  it("rejects an end before the start", () => {
    const r = parseExperience(form({ ...validExperience, end: "2024-08" }));
    expect(r.success).toBe(false);
    expect(fieldErrors(r.error!).end_date).toBeDefined();
  });

  it("requires an end date when not ongoing", () => {
    const r = parseExperience(form({ ...validExperience, end: "" }));
    expect(fieldErrors(r.error!).end_date).toBeDefined();
  });

  it("accepts the same start and end month", () => {
    expect(parseExperience(form({ ...validExperience, end: "2024-09" })).success).toBe(true);
  });
});

const validProfile = {
  bio_fr: "Bio",
  bio_en: "Bio",
  roles_fr: "Dev",
  roles_en: "Dev",
  skills: "TS\nReact",
  location_fr: "Grenoble",
  location_en: "Grenoble",
  email: "a@b.co",
  whatsapp: "33612345678",
  linkedin_url: "https://linkedin.com/in/x",
  github_url: "https://github.com/x",
};

describe("parseProfile", () => {
  it("parses a valid form with no availability", () => {
    const r = parseProfile(form(validProfile));
    expect(r.data).toMatchObject({ skills: ["TS", "React"], availability: null, whatsapp: "33612345678" });
  });

  it("rejects a formatted WhatsApp number", () => {
    for (const whatsapp of ["+33612345678", "06 12 34 56 78", "1234"]) {
      expect(fieldErrors(parseProfile(form({ ...validProfile, whatsapp })).error!).whatsapp).toBeDefined();
    }
  });

  it("requires at least one role per language and a valid email", () => {
    const errors = fieldErrors(parseProfile(form({ ...validProfile, roles_en: "", email: "nope" })).error!);
    expect(errors.roles).toBeDefined();
    expect(errors.email).toBeDefined();
  });
});
