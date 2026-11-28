import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { fr: `${SITE_URL}/`, en: `${SITE_URL}/en` };
  return [
    { url: languages.fr, changeFrequency: "monthly", priority: 1, alternates: { languages } },
    { url: languages.en, changeFrequency: "monthly", priority: 0.8, alternates: { languages } },
  ];
}
