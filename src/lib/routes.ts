// Kept free of imports: next.config.ts loads this file and cannot resolve the dictionaries' JSON imports.
export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];

// Keys are the file-system routes under app/[lang], values the public URLs.
// English URLs match the file system; French ones are rewritten.
const routes = {
  "work/:slug": { fr: "/realisations/:slug", en: "/en/work/:slug" },
  legal: { fr: "/mentions-legales", en: "/en/legal" },
  privacy: { fr: "/confidentialite", en: "/en/privacy" },
};

type PathArgs = [] | [page: "legal" | "privacy"] | [page: "work", slug: string];

export const localePath = (lang: Locale, ...[page, slug]: PathArgs) => {
  if (!page) return lang === "fr" ? "/" : `/${lang}`;
  return page === "work" ? routes["work/:slug"][lang].replace(":slug", slug) : routes[page][lang];
};

export const rewrites = () => [
  { source: "/", destination: "/fr" },
  ...Object.entries(routes).map(([file, { fr }]) => ({ source: fr, destination: `/fr/${file}` })),
];

export const redirects = () => [
  { source: "/fr", destination: "/", permanent: true },
  ...Object.entries(routes).map(([file, { fr }]) => ({ source: `/fr/${file}`, destination: fr, permanent: true })),
  // No case-study index page yet. Temporary, so browsers do not cache it if one is added.
  { source: "/realisations", destination: "/#work", permanent: false },
  { source: "/fr/work", destination: "/#work", permanent: false },
  { source: "/en/work", destination: "/en#work", permanent: false },
];

