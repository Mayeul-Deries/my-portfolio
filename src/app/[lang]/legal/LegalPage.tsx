import type { Metadata } from "next";
import { Footer } from "@/components/customs/Footer";
import { Navbar } from "@/components/customs/Navbar";
import { getContent, type Content } from "@/lib/content";
import { getDictionary, localePath, type Locale, type Localized } from "@/lib/i18n";

type Page = "legal" | "privacy";
export type LegalCopy = {
  title: string;
  description: string;
  sections: (profile: Content["profile"]) => { title: string; body: React.ReactNode }[];
};

// Each page sets its own alternates, otherwise it inherits the home canonical from the layout.
export function legalMetadata(lang: Locale, page: Page, { title, description }: LegalCopy): Metadata {
  const url = localePath(lang, page);
  const fullTitle = `${title} | Mayeul Deries`;
  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: url,
      languages: { fr: localePath("fr", page), en: localePath("en", page), "x-default": localePath("fr", page) },
    },
    openGraph: {
      type: "website",
      siteName: "Mayeul Deries",
      title: fullTitle,
      description,
      url,
      // Setting openGraph drops the image inherited from [lang]/opengraph-image.
      images: [`/${lang}/opengraph-image`],
      locale: lang === "fr" ? "fr_FR" : "en_US",
    },
  };
}

export async function LegalPage({ lang, page, copy }: { lang: Locale; page: Page; copy: Localized<LegalCopy> }) {
  const dict = getDictionary(lang);
  const { profile } = await getContent(lang);
  const { title, sections } = copy[lang];
  return (
    <>
      <Navbar lang={lang} dict={dict.nav} alternateHref={localePath(lang === "fr" ? "en" : "fr", page)} />
      <main id="main" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-prose space-y-10">
          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          {sections(profile).map((s, i) => (
            <section key={s.title} aria-labelledby={`section-${i}`} className="space-y-3">
              <h2 id={`section-${i}`} className="text-xl font-semibold">
                {s.title}
              </h2>
              <div className="space-y-3 break-words text-muted-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4">
                {s.body}
              </div>
            </section>
          ))}
        </div>
      </main>
      <Footer lang={lang} dict={dict.footer} profile={profile} />
    </>
  );
}
