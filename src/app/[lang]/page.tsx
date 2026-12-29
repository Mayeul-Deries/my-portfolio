import { JsonLd } from "@/components/JsonLd";
import { getContent } from "@/lib/content";
import { business } from "@/lib/business";
import { getDictionary, localePath, SITE_URL, type Locale } from "@/lib/i18n";
import { Navbar } from "@/components/customs/Navbar";
import { Footer } from "@/components/customs/Footer";
import { Hero } from "@/components/sections/Hero";
import { Outcomes } from "@/components/sections/Outcomes";
import { Services } from "@/components/sections/Services";
import { Work, workCards } from "@/components/sections/Work";
import { Process } from "@/components/sections/Process";
import { Testimonials } from "@/components/sections/Testimonials";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";

// Only the static locales exist; unknown first segments fall through to the branded 404.
export const dynamicParams = false;

export default async function Page({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const { profile, projects, experiences, services, testimonials, faqs, legal } = await getContent(lang);

  // One consistent identity for Google: same name, title and profiles everywhere.
  // No address, phone or SIRET: they are still placeholders in lib/business.ts.
  const url = SITE_URL + localePath(lang);
  const image = `${SITE_URL}/mayeul-deries.jpg`;
  const employer = experiences.find((e) => e.type === "work" && e.end === null)?.company;
  // Day rates are left out: they are not comparable with project prices.
  const prices = services.flatMap((s) => (s.priceUnit === "project" && s.priceFrom != null ? [s.priceFrom] : []));
  const minPrice = prices.length
    ? new Intl.NumberFormat(lang, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(Math.min(...prices))
    : null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#business`,
    name: business.name,
    description: dict.seo.description,
    url,
    image,
    // Where he is based, not where he works: clients may come from anywhere.
    address: { "@type": "PostalAddress", addressLocality: "Grenoble", addressCountry: "FR" },
    priceRange: minPrice ? dict.seo.priceRange.replace("{price}", minPrice) : undefined,
    founder: {
      "@type": "Person",
      name: "Mayeul Deries",
      url,
      image,
      jobTitle: dict.seo.jobTitle,
      sameAs: [profile.linkedin, profile.github].filter(Boolean),
      worksFor: employer ? { "@type": "Organization", name: employer } : undefined,
      alumniOf: experiences.filter((e) => e.type === "education").map((e) => ({ "@type": "EducationalOrganization", name: e.company })),
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Navbar lang={lang} dict={dict.nav} alternateHref={localePath(lang === "fr" ? "en" : "fr")} />
      <main id="main" className="text-[1.0625rem] leading-[1.6]">
        <Hero dict={dict.hero} profile={profile} hasWork={workCards(projects).length > 0} />
        <Outcomes dict={dict.outcomes} />
        <Work lang={lang} dict={dict.work} kinds={dict.kinds} projects={projects} />
        <Services lang={lang} dict={dict.services} vat={legal.vatNote ?? dict.footer.vat} services={services} />
        <Process dict={dict.process} />
        <Testimonials lang={lang} dict={dict.testimonials} testimonials={testimonials} projects={projects} />
        <About dict={dict.about} faq={dict.faq} profile={profile} faqs={faqs} />
        <Contact lang={lang} dict={dict.contact} profile={profile} services={services} />
      </main>
      <Footer lang={lang} dict={dict.footer} />
    </>
  );
}
