import { expect, it } from "vitest";
import { localePath, redirects, rewrites } from "./routes";
import { trades } from "./trades";

it("builds localized paths", () => {
  expect(localePath("fr")).toBe("/");
  expect(localePath("en")).toBe("/en");
  expect(localePath("fr", "work")).toBe("/realisations");
  expect(localePath("en", "work")).toBe("/en/work");
  expect(localePath("fr", "work", "mon-projet")).toBe("/realisations/mon-projet");
  expect(localePath("en", "work", "mon-projet")).toBe("/en/work/mon-projet");
  expect(localePath("fr", "legal")).toBe("/mentions-legales");
  expect(localePath("en", "legal")).toBe("/en/legal");
  expect(localePath("fr", "privacy")).toBe("/confidentialite");
  expect(localePath("en", "privacy")).toBe("/en/privacy");
  expect(localePath("fr", "mayeul-deries")).toBe("/mayeul-deries");
  expect(localePath("en", "mayeul-deries")).toBe("/en/mayeul-deries");
});

it("rewrites the French URLs to the file-system routes", () => {
  expect(rewrites()).toEqual([
    { source: "/", destination: "/fr" },
    { source: "/realisations", destination: "/fr/work" },
    { source: "/realisations/:slug", destination: "/fr/work/:slug" },
    { source: "/mentions-legales", destination: "/fr/legal" },
    { source: "/confidentialite", destination: "/fr/privacy" },
    { source: "/mayeul-deries", destination: "/fr/mayeul-deries" },
    ...trades.map(({ slug }) => ({ source: `/${slug}`, destination: `/fr/trades/${slug}` })),
  ]);
});

it("redirects the /fr duplicates", () => {
  expect(redirects()).toEqual([
    { source: "/fr", destination: "/", permanent: true },
    { source: "/fr/work", destination: "/realisations", permanent: true },
    { source: "/fr/work/:slug", destination: "/realisations/:slug", permanent: true },
    { source: "/fr/legal", destination: "/mentions-legales", permanent: true },
    { source: "/fr/privacy", destination: "/confidentialite", permanent: true },
    { source: "/fr/mayeul-deries", destination: "/mayeul-deries", permanent: true },
    ...trades.map(({ slug }) => ({ source: `/fr/trades/${slug}`, destination: `/${slug}`, permanent: true })),
  ]);
});
