import { describe, expect, it } from "vitest";
import { fieldErrors, lines, parseExperience, parseFaq, parseLegal, parseProfile, parseProject, parseService, parseTestimonial, slugify } from "./schemas";

const form = (values: Record<string, string>) => {
  const fd = new FormData();
  Object.entries(values).forEach(([k, v]) => fd.set(k, v));
  return fd;
};

const validProject = {
  title_fr: "Projet",
  title_en: "Project",
  kind: "personal",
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

  it("derives the slug from the French title when left empty", () => {
    expect(parseProject(form({ ...validProject, title_fr: "Résumés YouTube → Notion" })).data?.slug).toBe("resumes-youtube-notion");
    expect(parseProject(form({ ...validProject, slug: "mon-slug-2" })).data?.slug).toBe("mon-slug-2");
  });

  it("rejects an invalid slug", () => {
    for (const slug of ["Avec Majuscule", "a/b", "é"]) {
      expect(fieldErrors(parseProject(form({ ...validProject, slug })).error!).slug).toBeDefined();
    }
  });

  it("parses one metric per line", () => {
    const r = parseProject(form({ ...validProject, metrics: "−60 % | de saisie | less typing\n3 h|par semaine|per week" }));
    expect(r.data?.metrics).toEqual([
      { value: "−60 %", label: { fr: "de saisie", en: "less typing" } },
      { value: "3 h", label: { fr: "par semaine", en: "per week" } },
    ]);
  });

  it("rejects a metric without both labels", () => {
    for (const metrics of ["−60 % | de saisie", "| a | b", "1 | a | b | c"]) {
      expect(fieldErrors(parseProject(form({ ...validProject, metrics })).error!).metrics).toBeDefined();
    }
  });

  it("requires a kind and accepts empty client and year", () => {
    expect(fieldErrors(parseProject(form({ ...validProject, kind: "" })).error!).kind).toBeDefined();
    expect(fieldErrors(parseProject(form({ ...validProject, kind: "work" })).error!).kind).toBeDefined();
    expect(parseProject(form(validProject)).data).toMatchObject({ client: null, year: null, metrics: [], featured: false });
    expect(parseProject(form({ ...validProject, year: "2026", featured: "on" })).data).toMatchObject({ year: 2026, featured: true });
    expect(fieldErrors(parseProject(form({ ...validProject, year: "26" })).error!).year).toBeDefined();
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
  availability_status: "available",
  email: "a@b.co",
  whatsapp: "33612345678",
  linkedin_url: "https://linkedin.com/in/x",
  github_url: "https://github.com/x",
};

describe("parseProfile", () => {
  it("parses a valid form with no headline or booking link", () => {
    const r = parseProfile(form(validProfile));
    expect(r.data).toMatchObject({ skills: ["TS", "React"], headline: null, booking_url: null, whatsapp: "33612345678" });
  });

  it("rejects an unknown availability or a non-http booking link", () => {
    const errors = fieldErrors(parseProfile(form({ ...validProfile, availability_status: "busy", booking_url: "javascript:alert(1)" })).error!);
    expect(errors.availability_status).toBeDefined();
    expect(errors.booking_url).toBeDefined();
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

describe("slugify", () => {
  it("strips accents, ligatures and punctuation", () => {
    expect(slugify("  Mise en œuvre : l'Été ! ")).toBe("mise-en-oeuvre-l-ete");
  });
});

const validService = {
  title_fr: "Site vitrine",
  title_en: "Showcase website",
  summary_fr: "R",
  summary_en: "S",
  deliverables_fr: "1 à 3 pages\nFormulaire",
  price_from: "1 790",
  icon: "globe",
};

describe("parseService", () => {
  it("parses a spaced price and derives the slug", () => {
    expect(parseService(form(validService)).data).toMatchObject({
      slug: "site-vitrine",
      price_from: 1790,
      deliverables: { fr: ["1 à 3 pages", "Formulaire"], en: [] },
    });
  });

  it("treats an empty price as on quote", () => {
    expect(parseService(form({ ...validService, price_from: "" })).data?.price_from).toBeNull();
  });

  it("rejects a non-integer price and an unknown icon", () => {
    for (const price_from of ["-5", "990,50", "990 €"]) {
      expect(fieldErrors(parseService(form({ ...validService, price_from })).error!).price_from).toBeDefined();
    }
    expect(parseService(form({ ...validService, icon: "rocket" })).success).toBe(false);
  });
});

const validTestimonial = { author: "Camille", quote_fr: "Super", quote_en: "Great" };

describe("parseTestimonial", () => {
  it("nulls the empty optional fields", () => {
    expect(parseTestimonial(form(validTestimonial)).data).toMatchObject({ author_role: null, company: null, project_id: null });
  });

  it("requires an author and both quotes, and a real project id", () => {
    const errors = fieldErrors(parseTestimonial(form({ ...validTestimonial, author: "", quote_en: "", project_id: "abc" })).error!);
    expect(errors.author).toBeDefined();
    expect(errors.quote).toBeDefined();
    expect(errors.project_id).toBeDefined();
  });
});

describe("parseFaq", () => {
  it("requires the question and answer in both languages", () => {
    const valid = { question_fr: "Q ?", question_en: "Q?", answer_fr: "R", answer_en: "A" };
    expect(parseFaq(form(valid)).success).toBe(true);
    const errors = fieldErrors(parseFaq(form({ ...valid, question_en: "", answer_fr: " " })).error!);
    expect(errors.question).toBeDefined();
    expect(errors.answer).toBeDefined();
  });
});

describe("parseLegal", () => {
  it("accepts an empty form: every field is null", () => {
    expect(parseLegal(form({})).data).toMatchObject({ siret: null, vat_note: null, host_url: null, legal_name: null });
  });

  it("accepts a 14-digit SIRET typed in groups", () => {
    expect(parseLegal(form({ siret: "123 456 789 00012" })).data?.siret).toBe("12345678900012");
  });

  it("rejects an invalid SIRET and a non-http host link", () => {
    for (const siret of ["1234567890001", "123456789000123", "1234567890001A", "TODO"]) {
      expect(fieldErrors(parseLegal(form({ siret })).error!).siret).toBeDefined();
    }
    expect(fieldErrors(parseLegal(form({ host_url: "javascript:alert(1)" })).error!).host_url).toBeDefined();
  });
});
