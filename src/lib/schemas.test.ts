import { describe, expect, it } from "vitest";
import { fieldErrors, lines, parseProject } from "./schemas";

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
