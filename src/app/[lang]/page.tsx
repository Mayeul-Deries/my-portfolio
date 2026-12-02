import { getContent } from "@/lib/content";
import { getDictionary, localePath, SITE_URL, type Locale } from "@/lib/i18n";
import { Navbar } from "@/components/customs/Navbar";
import { Footer } from "@/components/customs/Footer";
import { Hero } from "@/components/sections/Hero";
import { Experiences } from "@/components/sections/Experiences";
import { Projects } from "@/components/sections/Projects";
import { Contact } from "@/components/sections/Contact";

export default async function Page({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const { profile, projects, experiences } = await getContent(lang);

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
      <Navbar lang={lang} dict={dict.nav} />
      <main>
        <Hero dict={dict.hero} profile={profile} />
        <Experiences lang={lang} dict={dict.experiences} experiences={experiences} />
        <Projects dict={dict.projects} projects={projects} />
        <Contact dict={dict.contact} profile={profile} />
      </main>
      <Footer dict={dict.footer} profile={profile} />
    </>
  );
}
