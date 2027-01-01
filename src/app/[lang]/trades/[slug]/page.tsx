import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLink } from "@/components/ArrowLink";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CtaCard } from "@/components/CtaCard";
import { Footer } from "@/components/customs/Footer";
import { Navbar } from "@/components/customs/Navbar";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { priceLabel, spanClass, workSpans } from "@/components/sections/home";
import { cardTitle, grid, h2, padded, wrap } from "@/components/sections/layout";
import { buttonVariants } from "@/components/ui/button";
import { getContent } from "@/lib/content";
import { getDictionary, localePath, SITE_URL, tradePath, type Locale } from "@/lib/i18n";
import { trades } from "@/lib/trades";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ lang: Locale; slug: string }> };

// French only: every other language and unknown slug is a 404.
export const dynamicParams = false;

// Full paths, never an empty list: an empty one for English makes Next prerender none, hence 404s everywhere.
export const generateStaticParams = () => trades.map(({ slug }) => ({ lang: "fr", slug }));

const findTrade = async (params: Props["params"]) => {
  const { lang, slug } = await params;
  return lang === "fr" ? trades.find((t) => t.slug === slug) : undefined;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const trade = await findTrade(params);
  if (!trade) return {};
  const title = `${trade.title} | Mayeul Deries`;
  const url = tradePath(trade.slug);
  return {
    title,
    description: trade.description,
    // Replaces the layout's alternates, which point at the home page.
    alternates: { canonical: url, languages: { fr: url } },
    openGraph: {
      type: "website",
      siteName: "Mayeul Deries",
      title,
      description: trade.description,
      url,
      locale: "fr_FR",
      images: ["/fr/opengraph-image"],
    },
  };
}

const sectionTitle = cn("text-[clamp(1.5rem,1.2rem+1vw,2.125rem)]", cardTitle);
const itemTitle = cn("text-xl", cardTitle);
// Heading beside its content on wide screens.
const split = "grid gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]";

export default async function TradePage({ params }: Props) {
  const trade = await findTrade(params);
  if (!trade) notFound();

  const lang: Locale = "fr";
  const dict = getDictionary(lang);
  const { services, projects } = await getContent(lang);
  const home = localePath(lang);
  const url = tradePath(trade.slug);
  const offers = trade.offers.flatMap((slug) => services.find((s) => s.slug === slug) ?? []);
  const related = trade.projects.flatMap((slug) => projects.find((p) => p.slug === slug) ?? []);
  const caseSpans = workSpans(trade.cases.length);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: trade.title,
          description: trade.description,
          url: SITE_URL + url,
          areaServed: [
            { "@type": "City", name: "Grenoble" },
            { "@type": "Country", name: "France" },
          ],
          provider: { "@id": `${SITE_URL}/#business` },
        }}
      />
      <Navbar lang={lang} dict={dict.nav} alternateHref={localePath("en")} />
      <main id="main" className={cn(wrap, "break-words pt-2 pb-16 text-[1.0625rem] leading-[1.6] md:pb-24")}>
        <Breadcrumb
          label={dict.caseStudy.breadcrumb}
          items={[
            { name: dict.caseStudy.home, path: home },
            { name: trade.label, path: url },
          ]}
        />

        <div className={cn(padded, "grid gap-x-12 gap-y-6 md:p-[clamp(2rem,4vw,3.5rem)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center")}>
          <h1 className="text-[clamp(2.25rem,1.4rem+3vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.038em] text-pretty">{trade.h1}</h1>
          <div>
            <p className="max-w-[34em] text-pretty text-muted-foreground">{trade.intro}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`${home}#contact`} className={buttonVariants({ size: "lg" })}>
                {dict.nav.cta}
                <ArrowRight aria-hidden="true" />
              </a>
              <a href={`${home}#call`} className={buttonVariants({ variant: "outline", size: "lg" })}>
                {dict.contact.call.link}
              </a>
            </div>
          </div>
        </div>

        <section aria-labelledby="points-title" className={cn(padded, split, "mt-3 md:mt-4")}>
          <h2 id="points-title" className={sectionTitle}>
            {trade.pointsTitle}
          </h2>
          <ul role="list">
            {trade.points.map(({ title, text }) => (
              <li key={title} className="border-t py-5 first:border-t-0 first:pt-0 last:pb-0">
                <h3 className={itemTitle}>{title}</h3>
                <p className="mt-2 max-w-[40em] text-pretty text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cases-title" className="pt-[clamp(40px,5vw,64px)]">
          <h2 id="cases-title" className={cn(h2, "max-w-[20em]")}>
            {trade.casesTitle}
          </h2>
          <ul role="list" className={cn(grid, "mt-[clamp(20px,3vw,32px)]")}>
            {trade.cases.map(({ title, text }, i) => (
              <li key={title} className={cn(spanClass[caseSpans[i]], "flex min-w-0")}>
                {/* The full-width card puts its title beside the text. */}
                <div className={cn(padded, "w-full", caseSpans[i] === 12 && split)}>
                  <h3 className={cn("text-[clamp(1.375rem,1.15rem+0.8vw,1.75rem)]", cardTitle)}>{title}</h3>
                  <p className={cn("max-w-[36em] text-pretty text-muted-foreground", caseSpans[i] !== 12 && "mt-3")}>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className={cn(grid, "pt-[clamp(40px,5vw,64px)]")}>
          <section aria-labelledby="content-title" className={cn(padded, "col-span-12", offers.length > 0 && "lg:col-span-7")}>
            <h2 id="content-title" className={sectionTitle}>
              {trade.contentTitle}
            </h2>
            <ul role="list" className="mt-5">
              {trade.content.map((item) => (
                <li key={item} className="flex items-start gap-3 border-t py-3">
                  <Check aria-hidden="true" className="mt-1 size-[18px] shrink-0 text-accent-ink" />
                  <span className="min-w-0 text-pretty">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {offers.length > 0 && (
            <section aria-labelledby="offers-title" className={cn(padded, "col-span-12 flex flex-col border-2 border-accent-ink bg-accent lg:col-span-5")}>
              <h2 id="offers-title" className={sectionTitle}>
                {dict.nav.services}
              </h2>
              <ul role="list" className="mt-5 flex grow flex-col">
                {offers.map((offer) => (
                  <li key={offer.slug} className="group relative grow border-t border-accent-ink py-5 last:pb-0">
                    <h3 className={itemTitle}>
                      {/* The ::after makes the whole row the link. */}
                      <Link href={`${home}#services`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">
                        {offer.title}
                      </Link>
                    </h3>
                    <p className="mt-3 flex items-end justify-between gap-4">
                      <span>
                        {offer.priceFrom !== null && <span className="block text-sm text-muted-foreground">{dict.services.from}</span>}
                        <span className="block font-display text-[clamp(2rem,1.7rem+1.2vw,2.75rem)] font-bold leading-[1.05] tracking-[-0.04em] tabular-nums">
                          {priceLabel(lang, offer, dict.services)}
                        </span>
                      </span>
                      <ArrowRight aria-hidden="true" className="mb-2 size-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                    </p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-pretty text-accent-foreground">{dict.services.scope}</p>
            </section>
          )}
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related-title" className={cn(padded, split, "mt-3 items-center md:mt-4")}>
            <h2 id="related-title" className={sectionTitle}>
              {dict.caseStudy.work}
            </h2>
            <ul role="list" className="flex flex-wrap gap-x-10">
              {related.map((project) => (
                <li key={project.id}>
                  <ArrowLink href={localePath(lang, "work", project.slug!)}>{project.title}</ArrowLink>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="faq" aria-labelledby="faq-title" className={cn(padded, split, "mt-3 md:mt-4")}>
          <h2 id="faq-title" className={sectionTitle}>
            {dict.faq.title}
          </h2>
          <div>
            <Faq items={trade.faqs} />
          </div>
        </section>

        <CtaCard title={dict.contact.title} cta={dict.nav.cta} href={`${home}#contact`} className="mt-3 md:mt-4" />
      </main>
      <Footer lang={lang} dict={dict.footer} />
    </>
  );
}
