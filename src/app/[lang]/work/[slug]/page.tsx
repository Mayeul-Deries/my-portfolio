import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Footer } from "@/components/customs/Footer";
import { Navbar } from "@/components/customs/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getContent } from "@/lib/content";
import { getDictionary, localePath, locales, SITE_URL, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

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
    <p key={i} className="mt-3.5 max-w-[40em] whitespace-pre-line text-muted-foreground">
      {text}
    </p>
  ));

const card = "gap-0 p-[clamp(1.25rem,3vw,2rem)]";
const h2 = "text-[clamp(1.5rem,1.2rem+1vw,2.125rem)] font-bold leading-tight text-balance";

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
  const crumb = "inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-foreground hover:underline";

  // Only the fields that are filled in; a school project never says so here.
  const facts = [
    project.client ? [t.client, project.client] : project.kind && project.kind !== "school" && [t.type, dict.kinds[project.kind]],
    project.role && [t.role, project.role],
    project.year && [t.year, project.year],
    project.stack.length > 0 && [t.stack, project.stack.join(", ")],
  ].filter((fact) => !!fact);
  const hasFacts = facts.length > 0 || !!project.demo || !!project.github;
  const hasProblem = project.problem.length > 0;
  const hasBuilt = project.solution.length > 0 || project.features.length > 0;
  const hasResult = project.result.length > 0 || project.metrics.length > 0;

  const linked = projects.filter((p) => p.slug);
  const next = linked.length > 1 ? linked[(linked.indexOf(project) + 1) % linked.length] : null;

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
      <Navbar lang={lang} dict={dict.nav} alternateHref={localePath(lang === "fr" ? "en" : "fr", "work", slug)} current="work" />
      <main
        id="main"
        className="mx-auto max-w-[75rem] break-words px-[clamp(0.875rem,3vw,2rem)] pt-2 pb-16 text-[1.0625rem] leading-[1.6] md:pb-24"
      >
        <nav aria-label={t.breadcrumb} className="mb-2">
          <ol className="flex flex-wrap items-center gap-x-2.5 text-[0.9375rem] text-muted-foreground">
            <li>
              <Link href={home} className={crumb}>
                {t.home}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={`${home}#work`} className={crumb}>
                {t.work}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="min-w-0 font-semibold text-foreground">
              {project.title}
            </li>
          </ol>
        </nav>

        {/* Each card spans the row when its neighbour has no content. */}
        <article className="grid grid-cols-[minmax(0,1fr)] gap-3 md:gap-4 lg:grid-cols-12">
          <Card className={cn(card, "justify-center md:p-[clamp(2rem,4vw,3.25rem)]", hasFacts ? "lg:col-span-7" : "lg:col-span-12")}>
            <h1 className="text-[clamp(2.25rem,1rem+4.4vw,4.25rem)] font-bold leading-[1.05] tracking-[-0.038em] text-balance">
              {project.title}
            </h1>
            <p className="mt-4 max-w-[32em] text-[clamp(1.0625rem,1rem+0.35vw,1.25rem)] text-muted-foreground">{project.description}</p>
          </Card>

          {hasFacts && (
            <Card className={cn(card, "justify-center lg:col-span-5")}>
              {facts.length > 0 && (
                <dl className="text-[0.9375rem]">
                  {facts.map(([label, value]) => (
                    <div key={label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-t py-3 first:border-t-0">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {(project.demo || project.github) && (
                <div className="mt-4 flex flex-wrap gap-3 first:mt-0">
                  {project.demo && (
                    <Button asChild variant="outline">
                      <a href={project.demo} target="_blank" rel="noopener noreferrer">
                        {t.demo}
                      </a>
                    </Button>
                  )}
                  {project.github && (
                    <Button asChild variant="outline">
                      <a href={project.github} target="_blank" rel="noopener noreferrer">
                        {t.code}
                      </a>
                    </Button>
                  )}
                </div>
              )}
            </Card>
          )}

          {project.image && (
            <div className="relative aspect-video overflow-hidden rounded-2xl border bg-muted md:rounded-[1.25rem] lg:col-span-12">
              <Image src={project.image} alt="" fill priority sizes="(min-width: 1200px) 1136px, 100vw" className="object-cover" />
            </div>
          )}

          {hasProblem && (
            <Card role="region" aria-labelledby="problem-title" className={cn(card, hasBuilt ? "lg:col-span-5" : "lg:col-span-12")}>
              <h2 id="problem-title" className={h2}>
                {t.problem}
              </h2>
              <Paragraphs items={project.problem} />
            </Card>
          )}
          {hasBuilt && (
            <Card role="region" aria-labelledby="solution-title" className={cn(card, hasProblem ? "lg:col-span-7" : "lg:col-span-12")}>
              <h2 id="solution-title" className={h2}>
                {t.solution}
              </h2>
              <Paragraphs items={project.solution} />
              {project.features.length > 0 && (
                <ul className="mt-5 grid gap-x-7 text-[0.9375rem] min-[30rem]:grid-cols-2">
                  {project.features.map((f, i) => (
                    <li key={i} className="border-t py-3">
                      {f}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}

          {testimonial && (
            <Card className={cn(card, "lg:col-span-12")}>
              <figure>
                <blockquote className="max-w-[40em] text-xl">
                  <p className="whitespace-pre-line">{testimonial.quote}</p>
                </blockquote>
                <figcaption className="mt-3 text-[0.9375rem] text-muted-foreground">
                  {[testimonial.author, testimonial.role, testimonial.company].filter(Boolean).join(" · ")}
                </figcaption>
              </figure>
            </Card>
          )}

          {hasResult && (
            <Card role="region" aria-labelledby="result-title" className={cn(card, "lg:col-span-8")}>
              <h2 id="result-title" className={h2}>
                {t.result}
              </h2>
              <Paragraphs items={project.result} />
              {project.metrics.length > 0 && (
                <ul aria-label={t.metrics} className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
                  {project.metrics.map((m, i) => (
                    <li key={i} className="flex flex-col">
                      <span className="font-display text-3xl font-bold tabular-nums">{m.value}</span>
                      <span className="text-sm text-muted-foreground">{m.label}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}

          <Card variant="accent" className={cn(card, "relative justify-between gap-6", hasResult ? "lg:col-span-4" : "lg:col-span-12")}>
            <h2 className="max-w-[18em] text-2xl font-bold leading-tight text-balance">{t.ctaTitle}</h2>
            {/* The ::after makes the whole card the link. */}
            <Link
              href={`${home}#contact`}
              className="group flex min-h-11 items-center justify-between gap-3 font-semibold after:absolute after:inset-0 after:rounded-[inherit]"
            >
              {t.cta}
              <ArrowRight
                aria-hidden="true"
                className="size-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
              />
            </Link>
          </Card>
        </article>

        {next && (
          <Link href={localePath(lang, "work", next.slug!)} className="group mt-5 inline-flex min-h-13 items-center gap-2.5 font-semibold">
            <span className="underline underline-offset-[0.22em] group-hover:decoration-2">
              {t.next} {next.title}
            </span>
            <ArrowRight
              aria-hidden="true"
              className="size-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
            />
          </Link>
        )}
      </main>
      <Footer lang={lang} dict={dict.footer} profile={profile} />
    </>
  );
}
