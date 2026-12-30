import { ArrowRight, Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLink } from "@/components/ArrowLink";
import type { Content } from "@/lib/content";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { spanClass, workSpans } from "./home";
import { block, card, cardTitle, grid, h2, intro, wrap } from "./layout";

type Props = { lang: Locale; dict: Dictionary["work"]; kinds: Dictionary["kinds"]; projects: Content["projects"] };

// A case study is only listed when it has a page to link to. Featured ones come first, then database order.
export const listedProjects = (projects: Content["projects"]) =>
  projects.flatMap((p) => (p.slug ? [{ ...p, slug: p.slug }] : [])).sort((a, b) => Number(b.featured) - Number(a.featured));

// School work is presented by its client, never labelled as such.
export const projectMeta = (p: Content["projects"][number], kinds: Dictionary["kinds"]) =>
  p.kind === "personal" ? kinds.personal : (p.client ?? (p.kind === "client" ? kinds.client : null));

// The home stays short: the other projects are on the index page.
export const workCards = (projects: Content["projects"]) => listedProjects(projects).slice(0, 4);

export const Work = ({ lang, dict, kinds, projects }: Props) => {
  const cards = workCards(projects);
  if (!cards.length) return null;
  const spans = workSpans(cards.length);

  return (
    <section id="work" aria-labelledby="work-title" className={cn(block, "scroll-mt-12")}>
      <div className={wrap}>
        <h2 id="work-title" className={h2}>
          {dict.title}
        </h2>
        <p className={intro}>{dict.intro}</p>
        <ul role="list" className={cn(grid, "mt-[clamp(24px,3vw,36px)]")}>
          {cards.map((p, i) => {
            const full = spans[i] === 12;
            const meta = projectMeta(p, kinds);
            const list = !p.image && p.features.length > 0;
            const facts = [
              [dict.problem, p.problem[0]],
              [dict.result, p.result[0]],
            ].filter((fact) => fact[1]);
            return (
              <li key={p.id} className={cn(spanClass[spans[i]], "flex min-w-0")}>
                <article
                  className={cn(
                    card,
                    "group relative flex w-full flex-col overflow-hidden hover:border-input",
                    "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring",
                    full && "lg:flex-row",
                  )}
                >
                  {p.image && (
                    <div className={cn("relative aspect-video bg-secondary", full && "lg:aspect-auto lg:w-7/12")}>
                      <Image src={p.image} alt="" fill sizes="(min-width: 1024px) 42rem, 100vw" className={cn("object-cover", full && "object-left-top")} />
                    </div>
                  )}
                  <div className={cn("flex min-w-0 flex-col p-[clamp(20px,3vw,32px)]", (!list || full) && "flex-1")}>
                    <h3 id={`work-${p.slug}`} className={cn("text-[clamp(1.375rem,1.15rem+0.8vw,1.75rem)]", cardTitle)}>
                      {p.title}
                    </h3>
                    {meta && <p className="mt-2 text-sm text-muted-foreground">{meta}</p>}
                    {facts.length ? (
                      <dl className="mt-[18px] grid max-w-[40em] gap-2.5 text-[0.9375rem]">
                        {facts.map(([term, value]) => (
                          <div key={term}>
                            <dt className="font-semibold">{term}</dt>
                            <dd className="text-muted-foreground">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <p className="mt-[18px] max-w-[40em] text-[0.9375rem] text-muted-foreground">{p.description}</p>
                    )}
                    {/* One link per card, stretched over it. */}
                    <Link
                      href={localePath(lang, "work", p.slug)}
                      aria-describedby={`work-${p.slug}`}
                      className="mt-auto flex min-h-11 items-center gap-2 self-start pt-5 font-semibold after:absolute after:inset-0 focus-visible:outline-none"
                    >
                      {dict.cta}
                      <ArrowRight aria-hidden className="size-5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                    </Link>
                  </div>
                  {list && (
                    // Stretches to the bottom of the card when its neighbour in the row is taller.
                    <div className={cn("flex flex-1 items-center bg-secondary p-[clamp(20px,3vw,32px)]", full && "lg:w-5/12 lg:flex-none")}>
                      <ul role="list" aria-label={dict.features} className="w-full">
                        {p.features.slice(0, 4).map((feature) => (
                          <li key={feature} className="flex items-center gap-3.5 py-[7px] text-[0.9375rem] leading-[1.35]">
                            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-card">
                              <Check aria-hidden className="size-[17px] text-accent-ink" />
                            </span>
                            <span className="min-w-0 break-words">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
        {listedProjects(projects).length > cards.length && (
          <ArrowLink href={localePath(lang, "work")} className="mt-6">
            {dict.all}
          </ArrowLink>
        )}
      </div>
    </section>
  );
};
