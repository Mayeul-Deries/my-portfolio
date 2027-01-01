import { describe, expect, it } from "vitest";
import { groupOffers, offerSpans, priceLabel, splitHighlight, workSpans } from "./home";

describe("splitHighlight", () => {
  it("isolates the phrase, or gives up when the title lacks it", () => {
    expect(splitHighlight("Outils qui font gagner du temps.", "gagner du temps")).toEqual(["Outils qui font ", "gagner du temps", "."]);
    expect(splitHighlight("Un autre titre", "gagner du temps")).toBeNull();
  });
});

describe("bento spans", () => {
  it("fills every row of the work grid", () => {
    expect(workSpans(1)).toEqual([12]);
    expect(workSpans(2)).toEqual([7, 5]);
    expect(workSpans(3)).toEqual([7, 5, 12]);
    expect(workSpans(4)).toEqual([7, 5, 5, 7]);
    expect(workSpans(6)).toEqual([7, 5, 5, 7, 7, 5]);
  });

  it("widens the featured offer", () => {
    expect(offerSpans([false, true, false, false])).toEqual([5, 7, 6, 6]);
    expect(offerSpans([true, false, false])).toEqual([7, 5, 12]);
    expect(offerSpans([false])).toEqual([12]);
  });
});

describe("groupOffers", () => {
  const groups = (...slugs: string[]) => groupOffers(slugs.map((slug) => ({ slug }))).map((g) => [g.key, g.offers.map((o) => o.slug)]);

  it("puts sites first, keeps the order inside a group and drops an empty one", () => {
    expect(groups("automatisation", "site-b", "application", "site-a")).toEqual([
      ["sites", ["site-b", "site-a"]],
      ["tools", ["automatisation", "application"]],
    ]);
    expect(groups("sitemap-audit")).toEqual([["tools", ["sitemap-audit"]]]);
  });
});

it("labels a price per project, per day or on quote", () => {
  const dict = { perDay: "{price} / jour", onQuote: "Sur devis" };
  const label = (priceFrom: number | null, priceUnit: "project" | "day" = "project") =>
    priceLabel("fr", { priceFrom, priceUnit }, dict).replace(/\s/g, " ");
  expect(label(900)).toBe("900 €");
  expect(label(350, "day")).toBe("350 € / jour");
  expect(label(null)).toBe("Sur devis");
});
