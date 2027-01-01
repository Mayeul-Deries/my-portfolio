import type { Metadata } from "next";
import Image from "next/image";
import { ArrowLink } from "@/components/ArrowLink";
import { CtaCard } from "@/components/CtaCard";
import { Footer } from "@/components/customs/Footer";
import { Navbar } from "@/components/customs/Navbar";
import { JsonLd } from "@/components/JsonLd";
import { cardTitle, grid, padded, wrap } from "@/components/sections/layout";
import { buttonVariants } from "@/components/ui/button";
import { getContent, paragraphs, type Content } from "@/lib/content";
import { getDictionary, localePath, SITE_URL, type Locale } from "@/lib/i18n";
import { personJsonLd } from "@/lib/person";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ lang: Locale }> };

// Only the static locales exist; unknown first segments fall through to the branded 404.
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const { seo, profilePage } = getDictionary(lang);
  const job = seo.jobTitle.charAt(0).toLowerCase() + seo.jobTitle.slice(1);
  const title = `Mayeul Deries, ${job} ${lang === "fr" ? "à" : "in"} Grenoble`;
  const url = localePath(lang, "mayeul-deries");
  const fr = localePath("fr", "mayeul-deries");
  return {
    title,
    description: profilePage.description,
    alternates: { canonical: url, languages: { fr, en: localePath("en", "mayeul-deries"), "x-default": fr } },
    // openGraph replaces the layout's as a whole, including the image inherited from [lang]/opengraph-image.
    openGraph: {
      type: "profile",
      firstName: "Mayeul",
      lastName: "Deries",
      siteName: "Mayeul Deries",
      title,
      description: profilePage.description,
      url,
      locale: lang === "fr" ? "fr_FR" : "en_US",
      images: [`/${lang}/opengraph-image`],
    },
  };
}

const sectionTitle = cn("text-[clamp(1.5rem,1.2rem+1vw,2.125rem)]", cardTitle);

type TimelineProps = { lang: Locale; id: string; title: string; present: string; items: Content["experiences"]; narrow?: boolean };

const Timeline = ({ lang, id, title, present, items, narrow }: TimelineProps) => {
  if (!items.length) return null;
  const format = new Intl.DateTimeFormat(lang, { month: "long", year: "numeric", timeZone: "UTC" });
  const date = (value: string) => <time dateTime={value.slice(0, 7)}>{format.format(new Date(value))}</time>;
  return (
    <section aria-labelledby={id} className={cn(padded, !narrow && "grow")}>
      <h2 id={id} className={narrow ? cn("text-2xl", cardTitle) : sectionTitle}>
        {title}
      </h2>
      <ol role="list" className="mt-5">
        {items.map((e) => (
          <li
            key={`${e.company}-${e.start}`}
            className={cn("grid gap-x-8 gap-y-1 border-t py-5 last:pb-0 md:grid-cols-[11rem_minmax(0,1fr)]", narrow && "lg:grid-cols-1")}
          >
            <p className="text-sm text-muted-foreground md:pt-1">
              {date(e.start)} – {e.end ? date(e.end) : present}
            </p>
            <div>
              <h3 className={cn("text-xl", cardTitle)}>{e.role}</h3>
              <p className="mt-1 font-semibold">{e.company}</p>
              {paragraphs(e.description).map((p, i) => (
                <p key={i} className="mt-2 max-w-[40em] whitespace-pre-line text-pretty text-muted-foreground">
                  {p}
                </p>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default async function ProfilePage({ params }: Props) {
  const { lang } = await params;
  const { profile, experiences } = await getContent(lang);
  const dict = getDictionary(lang);
  const t = dict.profilePage;
  const links = [
    { href: profile.linkedin, label: "LinkedIn" },
    { href: profile.github, label: "GitHub" },
  ].filter((l) => l.href);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: SITE_URL + localePath(lang, "mayeul-deries"),
          mainEntity: personJsonLd(lang, profile, experiences),
        }}
      />
      <Navbar lang={lang} dict={dict.nav} alternateHref={localePath(lang === "fr" ? "en" : "fr", "mayeul-deries")} current="about" />
      <main id="main" className={cn(wrap, "break-words pt-2 pb-16 text-[1.0625rem] leading-[1.6] md:pb-24")}>
        <div className={grid}>
          <div className={cn(padded, "col-span-12 md:p-[clamp(2rem,4vw,3.25rem)] lg:col-span-7")}>
            <h1 className="text-[clamp(2.5rem,1.6rem+3.6vw,4.25rem)] font-bold leading-[1.04] tracking-[-0.04em] text-pretty">
              Mayeul Deries
            </h1>
            <p className="mt-3 text-[clamp(1.0625rem,1rem+0.35vw,1.25rem)] font-semibold text-accent-ink">
              {[dict.seo.jobTitle, profile.location].filter(Boolean).join(" · ")}
            </p>
            {paragraphs(profile.bio).map((p, i) => (
              <p key={i} className={cn("mt-4 max-w-[65ch] text-pretty", i > 0 && "text-muted-foreground")}>
                {p}
              </p>
            ))}
          </div>
          {/* Square source: cropped to a banner on top while stacked, then fills its column. */}
          <div className="relative order-first col-span-12 aspect-4/3 overflow-hidden rounded-2xl border bg-muted min-[720px]:aspect-3/2 min-[720px]:rounded-[1.25rem] lg:order-none lg:col-span-5 lg:aspect-auto">
            <Image
              src="/mayeul-deries.jpg"
              alt="Mayeul Deries"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1200px) 30rem, (min-width: 1024px) 42vw, 100vw"
              className="object-cover object-[50%_35%]"
            />
          </div>

          <div className="col-span-12 flex min-w-0 flex-col gap-3 min-[720px]:gap-4 lg:col-span-7">
            <Timeline lang={lang} id="work-title" title={t.work} present={t.present} items={experiences.filter((e) => e.type === "work")} />
          </div>

          <div className="col-span-12 flex min-w-0 flex-col gap-3 min-[720px]:gap-4 lg:col-span-5">
            <Timeline
              lang={lang}
              id="education-title"
              title={t.education}
              present={t.present}
              items={experiences.filter((e) => e.type === "education")}
              narrow
            />
            {profile.skills.length > 0 && (
              <section aria-labelledby="skills-title" className={padded}>
                <h2 id="skills-title" className={cn("text-2xl", cardTitle)}>
                  {t.skills}
                </h2>
                <ul role="list" className="mt-4 flex flex-wrap gap-2 text-[0.9375rem]">
                  {profile.skills.map((skill) => (
                    <li key={skill} className="rounded-md bg-secondary px-2.5 py-1 text-secondary-foreground">
                      {skill}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section aria-labelledby="links-title" className={cn(padded, "grow")}>
              <h2 id="links-title" className={cn("text-2xl", cardTitle)}>
                {t.links}
              </h2>
              <ul role="list" className="mt-4 flex flex-wrap gap-3">
                {links.map(({ href, label }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="me noopener" className={buttonVariants({ variant: "outline" })}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
              <ArrowLink href={localePath(lang, "work")} className="mt-3">
                {t.projects}
              </ArrowLink>
            </section>
          </div>

          <CtaCard title={t.ctaTitle} cta={t.cta} href={`${localePath(lang)}#contact`} className="col-span-12" />
        </div>
      </main>
      <Footer lang={lang} dict={dict.footer} />
    </>
  );
}
