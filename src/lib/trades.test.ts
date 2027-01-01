import { expect, it } from "vitest";
import { localePath, locales } from "./routes";
import { trades } from "./trades";

it("gives every trade its own URL at the root", () => {
  const slugs = trades.map((t) => t.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  // First segments already taken by languages, pages, the admin and the API.
  const taken = [...locales, "admin", "api", "work", "legal", "privacy", "trades"].concat(
    ([undefined, "work", "legal", "privacy", "mayeul-deries"] as const).map((page) =>
      (page ? localePath("fr", page as "legal") : localePath("fr")).slice(1),
    ),
  );
  for (const slug of slugs) {
    expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(taken).not.toContain(slug);
  }
});
