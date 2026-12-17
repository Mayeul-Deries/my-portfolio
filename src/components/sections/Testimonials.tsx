import Link from "next/link";
import type { Content } from "@/lib/content";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";

type Props = {
  lang: Locale;
  dict: Dictionary["testimonials"];
  testimonials: Content["testimonials"];
  projects: Content["projects"];
};

export const Testimonials = ({ lang, dict, testimonials, projects }: Props) =>
  testimonials.length ? (
    <section id="testimonials" aria-labelledby="testimonials-title" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
      <h2 id="testimonials-title" className="text-3xl font-bold md:text-4xl">
        {dict.title}
      </h2>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {testimonials.map((t, i) => {
          const slug = projects.find((p) => p.id === t.projectId)?.slug;
          const authorId = `testimonial-${i}-author`;
          const details = [t.role, t.company].filter(Boolean).join(" · ");
          return (
            <figure key={i} className="flex flex-col rounded-xl border bg-card p-6 text-card-foreground">
              <blockquote className="flex-1 whitespace-pre-line text-lg">{t.quote}</blockquote>
              <figcaption className="mt-6">
                <span id={authorId} className="block font-semibold">
                  {t.author}
                </span>
                {details && <span className="block text-sm text-muted-foreground">{details}</span>}
                {slug && (
                  <Link
                    href={localePath(lang, "work", slug)}
                    aria-describedby={authorId}
                    className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4"
                  >
                    {dict.caseStudy}
                  </Link>
                )}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  ) : null;
