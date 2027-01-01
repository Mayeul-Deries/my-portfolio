import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { trades } from "@/lib/trades";
import { localePath, SITE_URL, tradePath } from "@/lib/i18n";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // One entry per language, each listing both as alternates.
  const page = (fr: string, en: string, priority: number) => {
    const languages = { fr: SITE_URL + fr, en: SITE_URL + en };
    return Object.values(languages).map((url) => ({ url, changeFrequency: "monthly" as const, priority, alternates: { languages } }));
  };
  const { projects } = await getContent("fr");
  return [
    ...page(localePath("fr"), localePath("en"), 1),
    ...page(localePath("fr", "mayeul-deries"), localePath("en", "mayeul-deries"), 0.9),
    // French only, so no alternates.
    ...trades.map(({ slug }) => ({ url: SITE_URL + tradePath(slug), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...page(localePath("fr", "work"), localePath("en", "work"), 0.8),
    ...projects.flatMap(({ slug }) => (slug ? page(localePath("fr", "work", slug), localePath("en", "work", slug), 0.8) : [])),
    ...page(localePath("fr", "legal"), localePath("en", "legal"), 0.2),
    ...page(localePath("fr", "privacy"), localePath("en", "privacy"), 0.2),
  ];
}
