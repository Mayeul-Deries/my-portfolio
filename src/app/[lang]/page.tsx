import { getContent } from "@/lib/content";
import { getDictionary, localePath, SITE_URL, type Locale } from "@/lib/i18n";
import { Navbar } from "@/components/customs/Navbar";
import { Footer } from "@/components/customs/Footer";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";
import { Work } from "@/components/sections/Work";
import { Process } from "@/components/sections/Process";
import { Testimonials } from "@/components/sections/Testimonials";
import { About } from "@/components/sections/About";
import { Faq } from "@/components/sections/Faq";
import { Contact } from "@/components/sections/Contact";

// Only the static locales exist; unknown first segments fall through to the branded 404.
export const dynamicParams = false;

export default async function Page({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const { profile, projects, experiences, services, testimonials, faqs } = await getContent(lang);

  // One consistent identity for Google: same name, title and profiles everywhere.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Mayeul Deries",
    url: SITE_URL + localePath(lang),
    image: `${SITE_URL}/mayeul-deries.jpg`,
    jobTitle: dict.seo.jobTitle,
    sameAs: [profile.linkedin, profile.github],
    worksFor: { "@type": "Organization", name: experiences.find((e) => e.type === "work" && e.end === null)?.company },
    alumniOf: experiences.filter((e) => e.type === "education").map((e) => ({ "@type": "EducationalOrganization", name: e.company })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar lang={lang} dict={dict.nav} alternateHref={localePath(lang === "fr" ? "en" : "fr")} />
      <main id="main">
        <Hero dict={dict.hero} profile={profile} />
        <Services lang={lang} dict={dict.services} services={services} />
        <Work lang={lang} dict={dict.work} kinds={dict.kinds} projects={projects} />
        <Process dict={dict.process} />
        <Testimonials lang={lang} dict={dict.testimonials} testimonials={testimonials} projects={projects} />
        <About dict={dict.about} profile={profile} experiences={experiences} />
        <Faq dict={dict.faq} faqs={faqs} />
        <Contact dict={dict.contact} profile={profile} />
      </main>
      <Footer lang={lang} dict={dict.footer} profile={profile} />
    </>
  );
}
