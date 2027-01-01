import type { Content } from "./content";
import { getDictionary, localePath, SITE_URL, type Locale } from "./i18n";

/** The one Person behind the site, shared by the home page and the profile page. */
export const personJsonLd = (lang: Locale, profile: Content["profile"], experiences: Content["experiences"]) => {
  const employer = experiences.find((e) => e.type === "work" && e.end === null)?.company;
  return {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: "Mayeul Deries",
    url: SITE_URL + localePath(lang, "mayeul-deries"),
    image: `${SITE_URL}/mayeul-deries.jpg`,
    jobTitle: getDictionary(lang).seo.jobTitle,
    sameAs: [profile.linkedin, profile.github].filter(Boolean),
    worksFor: employer ? { "@type": "Organization", name: employer } : undefined,
    alumniOf: experiences.filter((e) => e.type === "education").map((e) => ({ "@type": "EducationalOrganization", name: e.company })),
  };
};
