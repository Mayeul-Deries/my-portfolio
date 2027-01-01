// next.config.ts loads this file and cannot resolve the dictionaries' JSON imports: only plain-data imports here.
import { trades } from "./trades";

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];

// Keys are the file-system routes under app/[lang], values the public URLs.
// English URLs match the file system; French ones are rewritten.
const routes = {
  work: { fr: "/realisations", en: "/en/work" },
  "work/:slug": { fr: "/realisations/:slug", en: "/en/work/:slug" },
  legal: { fr: "/mentions-legales", en: "/en/legal" },
  privacy: { fr: "/confidentialite", en: "/en/privacy" },
  "mayeul-deries": { fr: "/mayeul-deries", en: "/en/mayeul-deries" },
};

// "work" without a slug is the case-study index.
type PathArgs = [] | [page: "legal" | "privacy" | "mayeul-deries"] | [page: "work", slug?: string];

export const localePath = (lang: Locale, ...[page, slug]: PathArgs) => {
  if (!page) return lang === "fr" ? "/" : `/${lang}`;
  return slug ? routes["work/:slug"][lang].replace(":slug", slug) : routes[page][lang];
};

// Trade pages are French only and sit at the root: /<slug>.
export const tradePath = (slug: string) => `/${slug}`;

// [file-system route, French public URL]
const french = [
  ...Object.entries(routes).map(([file, { fr }]) => [file, fr]),
  ...trades.map(({ slug }) => [`trades/${slug}`, tradePath(slug)]),
];

export const rewrites = () => [
  { source: "/", destination: "/fr" },
  ...french.map(([file, url]) => ({ source: url, destination: `/fr/${file}` })),
];

export const redirects = () => [
  { source: "/fr", destination: "/", permanent: true },
  ...french.map(([file, url]) => ({ source: `/fr/${file}`, destination: url, permanent: true })),
];
