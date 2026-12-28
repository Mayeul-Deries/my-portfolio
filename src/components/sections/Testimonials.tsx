import Link from "next/link";
import type { Content } from "@/lib/content";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { block, grid, h2, padded, wrap } from "./layout";

type Props = {
  lang: Locale;
  dict: Dictionary["testimonials"];
  testimonials: Content["testimonials"];
  projects: Content["projects"];
};

export const Testimonials = ({ lang, dict, testimonials, projects }: Props) =>
  testimonials.length ? (
    <section id="testimonials" aria-labelledby="testimonials-title" className={cn(block, "scroll-mt-12")}>
      <div className={wrap}>
        <h2 id="testimonials-title" className={h2}>
          {dict.title}
        </h2>
        <div className={cn(grid, "mt-[clamp(24px,3vw,36px)]")}>
          {testimonials.map((t, i) => {
            const slug = projects.find((p) => p.id === t.projectId)?.slug;
            const authorId = `testimonial-${i}-author`;
            const details = [t.role, t.company].filter(Boolean).join(" · ");
            const alone = i === testimonials.length - 1 && testimonials.length % 2 === 1;
            return (
              <figure key={i} className={cn(padded, "col-span-12 flex flex-col", !alone && "lg:col-span-6")}>
                <blockquote className="max-w-[65ch] flex-1 whitespace-pre-line break-words text-lg">{t.quote}</blockquote>
                <figcaption className="mt-6">
                  <span id={authorId} className="block font-semibold">
                    {t.author}
                  </span>
                  {details && <span className="block text-sm text-muted-foreground">{details}</span>}
                  {slug && (
                    <Link
                      href={localePath(lang, "work", slug)}
                      aria-describedby={authorId}
                      className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
                    >
                      {dict.caseStudy}
                    </Link>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  ) : null;
