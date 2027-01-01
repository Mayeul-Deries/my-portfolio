// Pure helpers of the home page (tested in home.test.ts).

/** Splits a title around the phrase to highlight; null when the title does not contain it. */
export const splitHighlight = (title: string, phrase: string) => {
  const i = phrase ? title.indexOf(phrase) : -1;
  return i < 0 ? null : ([title.slice(0, i), phrase, title.slice(i + phrase.length)] as const);
};

/** Columns (of 12) of each work card: rows alternate 7+5 and 5+7, a lone last card takes the row. */
export const workSpans = (count: number) =>
  Array.from({ length: count }, (_, i) => {
    if (i === count - 1 && count % 2) return 12;
    const firstOfRow = i % 2 === 0;
    const evenRow = Math.floor(i / 2) % 2 === 0;
    return firstOfRow === evenRow ? 7 : 5;
  });

/** Columns of each offer card: the featured one gets the wider half of its row. */
export const offerSpans = (featured: boolean[]) =>
  featured.map((isFeatured, i) => {
    const other = i % 2 ? i - 1 : i + 1;
    if (other >= featured.length) return 12;
    if (isFeatured) return 7;
    return featured[other] ? 5 : 6;
  });

/** Offers split into the two titled groups, DB order kept; empty groups dropped. */
// ponytail: slug prefix until a category column is needed.
export const groupOffers = <T extends { slug: string }>(offers: T[]) =>
  (["sites", "tools"] as const)
    .map((key) => ({ key, offers: offers.filter((o) => o.slug.startsWith("site-") === (key === "sites")) }))
    .filter((group) => group.offers.length > 0);

/** An offer's price as shown to visitors. */
export const priceLabel = (
  lang: string,
  { priceFrom, priceUnit }: { priceFrom: number | null; priceUnit: "project" | "day" },
  dict: { perDay: string; onQuote: string },
) => {
  if (priceFrom === null) return dict.onQuote;
  const price = new Intl.NumberFormat(lang, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(priceFrom);
  return priceUnit === "day" ? dict.perDay.replace("{price}", price) : price;
};

// Full class names: Tailwind cannot see computed ones.
export const spanClass: Record<number, string> = {
  5: "col-span-12 lg:col-span-5",
  6: "col-span-12 lg:col-span-6",
  7: "col-span-12 lg:col-span-7",
  12: "col-span-12",
};
