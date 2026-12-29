import { describe, expect, it } from "vitest";
import { currentSection } from "./currentSection";

const at = (work: number, about: number, faq: number, contact: number) => [
  { id: "work", top: work },
  { id: "about", top: about },
  { id: "faq", top: faq },
  { id: "contact", top: contact },
];

describe("currentSection", () => {
  it("takes the last section past the reading line", () => {
    expect(currentSection(at(-500, 300, 900, 1400), 1000, 2000, "")).toBe("about");
  });

  it("slides the line down near the end of the page", () => {
    expect(currentSection(at(-900, 100, 700, 1100), 1000, 200, "")).toBe("faq");
    expect(currentSection(at(-1100, -100, 500, 900), 1000, 0, "")).toBe("contact");
  });

  it("keeps the anchor the visitor followed when the page is too short to scroll it to the top", () => {
    expect(currentSection(at(-900, 250, 250, 700), 900, 100, "faq")).toBe("faq");
    expect(currentSection(at(-900, 250, 250, 700), 900, 100, "")).toBe("contact");
  });

  it("breaks a tie between side by side sections with the hash", () => {
    expect(currentSection(at(-500, 96, 96, 900), 1000, 2000, "")).toBe("about");
    expect(currentSection(at(-600, -20, -20, 900), 1000, 2000, "faq")).toBe("faq");
  });
});
