import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Footer } from "@/components/customs/Footer";
import { Navbar } from "@/components/customs/Navbar";
import { card, cardTitle, intro, wrap } from "@/components/sections/layout";
import { listedProjects, projectMeta } from "@/components/sections/Work";
import { getContent } from "@/lib/content";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ lang: Locale }> };

// Only the static locales exist; unknown first segments fall through to the branded 404.
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const t = getDictionary(lang).work.index;
  const title = `${t.title} | Mayeul Deries`;
  const url = localePath(lang, "work");
  const fr = localePath("fr", "work");
  return {
    title,
    description: t.description,
    alternates: { canonical: url, languages: { fr, en: localePath("en", "work"), "x-default": fr } },
    // openGraph replaces the layout's as a whole, including the image inherited from [lang]/opengraph-image.
    openGraph: {
      type: "website",
      siteName: "Mayeul Deries",
      title,
      description: t.description,
      url,
      locale: lang === "fr" ? "fr_FR" : "en_US",
      images: [`/${lang}/opengraph-image`],
    },
  };
}

export default async function WorkIndexPage({ params }: Props) {
  const { lang } = await params;
  const { profile, projects } = await getContent(lang);
  const dict = getDictionary(lang);
  const { title, intro: lead } = dict.work.index;

  return (
    <>
      <Navbar lang={lang} dict={dict.nav} alternateHref={localePath(lang === "fr" ? "en" : "fr", "work")} current="work" />
      <main id="main" className={cn(wrap, "pt-2 pb-16 text-[1.0625rem] leading-[1.6] md:pb-24")}>
        <Breadcrumb
          label={dict.caseStudy.breadcrumb}
          items={[
            { name: dict.caseStudy.home, path: localePath(lang) },
            { name: dict.caseStudy.work, path: localePath(lang, "work") },
          ]}
        />
        <h1 className="mt-4 text-[clamp(2.25rem,1.4rem+3vw,3.5rem)] font-bold leading-[1.06] tracking-[-0.038em] text-pretty">{title}</h1>
        <p className={intro}>{lead}</p>
        <ul role="list" className="mt-[clamp(24px,3vw,36px)] grid gap-3 min-[640px]:grid-cols-2 min-[720px]:gap-4 lg:grid-cols-3">
          {listedProjects(projects).map((p) => {
            const meta = projectMeta(p, dict.kinds);
            // One link per card, stretched over it.
            const link = (
              <Link href={localePath(lang, "work", p.slug)} className="after:absolute after:inset-0 focus-visible:outline-none">
                {p.title}
              </Link>
            );
            return (
              <li key={p.id} className="flex min-w-0">
                <article
                  className={cn(
                    card,
                    "relative flex w-full flex-col p-2.5 hover:border-input",
                    "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring",
                  )}
                >
                  {p.image ? (
                    <div className="relative aspect-video overflow-hidden rounded-lg bg-secondary min-[720px]:rounded-xl">
                      <Image
                        src={p.image}
                        alt=""
                        fill
                        sizes="(min-width: 1200px) 23rem, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="grid aspect-video grid-cols-[minmax(0,1fr)] place-content-center rounded-lg bg-highlight p-4 text-center text-highlight-foreground min-[720px]:rounded-xl">
                      <h2 className={cn("text-[clamp(1.5rem,1.3rem+0.6vw,1.75rem)]", cardTitle, "text-balance")}>{link}</h2>
                    </div>
                  )}
                  <div className="px-2 pt-3.5 pb-2">
                    {p.image ? (
                      <h2 className={cn("text-xl", cardTitle)}>{link}</h2>
                    ) : (
                      <p className="break-words font-medium leading-snug text-pretty">{p.description}</p>
                    )}
                    {meta && <p className="mt-1.5 text-sm text-muted-foreground">{meta}</p>}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </main>
      <Footer lang={lang} dict={dict.footer} profile={profile} />
    </>
  );
}
