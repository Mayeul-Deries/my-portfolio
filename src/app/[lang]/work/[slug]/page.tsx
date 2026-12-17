import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Footer } from "@/components/customs/Footer";
import { Navbar } from "@/components/customs/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getContent } from "@/lib/content";
import { getDictionary, localePath, locales, SITE_URL, type Locale } from "@/lib/i18n";

type Props = { params: Promise<{ lang: Locale; slug: string }> };

// Case studies published after the build are rendered on first request.
export const dynamicParams = true;

export async function generateStaticParams() {
  const { projects } = await getContent("fr");
  return projects.flatMap(({ slug }) => (slug ? [{ slug }] : []));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!locales.includes(lang)) return {};
  const project = (await getContent(lang)).projects.find((p) => p.slug === slug);
  if (!project) return {};
  const title = `${project.title} | Mayeul Deries`;
  const url = localePath(lang, "work", slug);
  const fr = localePath("fr", "work", slug);
  return {
    title,
    description: project.description,
    alternates: { canonical: url, languages: { fr, en: localePath("en", "work", slug), "x-default": fr } },
    // openGraph replaces the layout's as a whole, including the image inherited from [lang]/opengraph-image.
    openGraph: {
      type: "article",
      siteName: "Mayeul Deries",
      title,
      description: project.description,
      url,
      locale: lang === "fr" ? "fr_FR" : "en_US",
      images: [project.image ?? `/${lang}/opengraph-image`],
    },
  };
}

const Paragraphs = ({ items }: { items: string[] }) =>
  items.map((text, i) => (
    <p key={i} className="mt-4 whitespace-pre-line">
      {text}
    </p>
  ));

export default async function CaseStudyPage({ params }: Props) {
  const { lang, slug } = await params;
  // Unknown slugs render on demand, so an unknown lang can reach this page too.
  if (!locales.includes(lang)) notFound();
  const { profile, projects, testimonials } = await getContent(lang);
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const dict = getDictionary(lang);
  const t = dict.caseStudy;
  const home = localePath(lang);
  const testimonial = testimonials.find((x) => x.projectId === project.id);
  const h2 = "text-2xl font-semibold md:text-3xl";
  const crumb = "inline-flex min-h-11 items-center underline-offset-4 hover:underline";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: t.home, path: home },
      { name: t.work, path: `${home}#work` },
      { name: project.title, path: localePath(lang, "work", slug) },
    ].map(({ name, path }, i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE_URL + path })),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Navbar lang={lang} dict={dict.nav} alternateHref={localePath(lang === "fr" ? "en" : "fr", "work", slug)} />
      <main id="main" className="mx-auto max-w-6xl px-4 pt-20 pb-16 sm:px-6 md:pb-24">
        <nav aria-label={t.breadcrumb}>
          <ol className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <li>
              <Link href={home} className={crumb}>
                {t.home}
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li>
              <Link href={`${home}#work`} className={crumb}>
                {t.work}
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li aria-current="page" className="min-w-0 break-words text-foreground">
              {project.title}
            </li>
          </ol>
        </nav>

        <article className="mt-6 max-w-3xl break-words">
          <header>
            {(project.kind || project.year || project.client) && (
              <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
                {project.kind && <Badge variant="accent">{dict.kinds[project.kind]}</Badge>}
                {project.year && <span className="font-mono text-sm text-muted-foreground">{project.year}</span>}
                {project.client && <span className="text-sm text-muted-foreground">{project.client}</span>}
              </div>
            )}
            <h1 className="text-4xl font-bold md:text-5xl">{project.title}</h1>
            <p className="mt-4 text-lg text-muted-foreground">{project.description}</p>
            {project.metrics.length > 0 && (
              <ul aria-label={t.metrics} className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
                {project.metrics.map((m, i) => (
                  <li key={i} className="flex flex-col">
                    <span className="font-display text-3xl font-bold text-primary">{m.value}</span>
                    <span className="text-sm text-muted-foreground">{m.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </header>

          {project.image && (
            <div className="relative mt-10 aspect-video overflow-hidden rounded-xl border bg-muted">
              <Image src={project.image} alt="" fill priority sizes="(min-width: 832px) 48rem, 100vw" className="object-cover" />
            </div>
          )}

          {project.problem.length > 0 && (
            <section aria-labelledby="problem-title" className="mt-12">
              <h2 id="problem-title" className={h2}>
                {t.problem}
              </h2>
              <Paragraphs items={project.problem} />
            </section>
          )}
          {(project.solution.length > 0 || project.features.length > 0) && (
            <section aria-labelledby="solution-title" className="mt-12">
              <h2 id="solution-title" className={h2}>
                {t.solution}
              </h2>
              <Paragraphs items={project.solution} />
              {project.features.length > 0 && (
                <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-primary">
                  {project.features.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              )}
            </section>
          )}
          {project.result.length > 0 && (
            <section aria-labelledby="result-title" className="mt-12">
              <h2 id="result-title" className={h2}>
                {t.result}
              </h2>
              <Paragraphs items={project.result} />
            </section>
          )}

          {(project.role || project.stack.length > 0 || project.demo || project.github) && (
            <Card className="mt-12 px-6">
              {project.role && (
                <div>
                  <h2 className="text-lg font-semibold">{t.role}</h2>
                  <p className="mt-2 text-muted-foreground">{project.role}</p>
                </div>
              )}
              {project.stack.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold">{t.stack}</h2>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <li key={tech}>
                        <Badge variant="outline">{tech}</Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {(project.demo || project.github) && (
                <div className="flex flex-wrap gap-3">
                  {project.demo && (
                    <Button asChild variant="outline" className="min-h-11">
                      <a href={project.demo} target="_blank" rel="noopener noreferrer">
                        {t.demo}
                      </a>
                    </Button>
                  )}
                  {project.github && (
                    <Button asChild variant="outline" className="min-h-11">
                      <a href={project.github} target="_blank" rel="noopener noreferrer">
                        {t.code}
                      </a>
                    </Button>
                  )}
                </div>
              )}
            </Card>
          )}

          {testimonial && (
            <figure className="mt-12 border-l-2 border-highlight pl-6">
              <blockquote className="text-lg">
                <p className="whitespace-pre-line">{testimonial.quote}</p>
              </blockquote>
              <figcaption className="mt-3 text-sm text-muted-foreground">
                {[testimonial.author, testimonial.role, testimonial.company].filter(Boolean).join(" · ")}
              </figcaption>
            </figure>
          )}

          <aside aria-labelledby="case-cta-title" className="mt-16 rounded-xl border bg-card p-6 md:p-8">
            <h2 id="case-cta-title" className={h2}>
              {t.ctaTitle}
            </h2>
            <Button asChild className="mt-6 h-auto min-h-11 whitespace-normal">
              <Link href={`${home}#contact`}>{t.cta}</Link>
            </Button>
          </aside>
        </article>
      </main>
      <Footer lang={lang} dict={dict.footer} profile={profile} />
    </>
  );
}
