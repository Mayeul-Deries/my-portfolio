import type { Metadata } from "next";
import { Footer } from "@/components/customs/Footer";
import { Navbar } from "@/components/customs/Navbar";
import { Card } from "@/components/ui/card";
import { getContent, type Content } from "@/lib/content";
import { getDictionary, localePath, type Locale, type Localized } from "@/lib/i18n";

type Page = "legal" | "privacy";
export type LegalCopy = {
  title: string;
  description: string;
  sections: (content: Pick<Content, "profile" | "legal">) => { title: string; body: React.ReactNode }[];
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
  const content = await getContent(lang);
  const { title, sections } = copy[lang];
  return (
    <>
      <Navbar lang={lang} dict={dict.nav} alternateHref={localePath(lang === "fr" ? "en" : "fr", page)} />
      <main
        id="main"
        className="mx-auto grid max-w-[75rem] grid-cols-[minmax(0,1fr)] items-start gap-3 px-[clamp(0.875rem,3vw,2rem)] pt-5 pb-16 text-[1.0625rem] leading-[1.6] md:gap-4 md:pb-24 lg:grid-cols-12"
      >
        <Card className="p-[clamp(1.25rem,3vw,2rem)] lg:col-span-4">
          <h1 className="text-[clamp(2rem,1.2rem+2.4vw,2.75rem)] font-bold leading-[1.08] text-balance">{title}</h1>
        </Card>
        <Card className="gap-0 p-[clamp(1.25rem,3vw,2rem)] lg:col-span-8">
          {sections(content).map((s, i) => (
            <section
              key={s.title}
              aria-labelledby={`section-${i}`}
              className="mt-7 space-y-3 border-t pt-7 first:mt-0 first:border-t-0 first:pt-0"
            >
              <h2 id={`section-${i}`} className="text-2xl font-bold">
                {s.title}
              </h2>
              <div className="max-w-[68ch] space-y-3 break-words text-muted-foreground [&_a]:text-accent-ink [&_a]:underline [&_a]:underline-offset-4">
                {s.body}
              </div>
            </section>
          ))}
        </Card>
      </main>
      <Footer lang={lang} dict={dict.footer} profile={content.profile} />
    </>
  );
}
