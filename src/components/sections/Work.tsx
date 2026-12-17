import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Content } from "@/lib/content";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";

type Props = { lang: Locale; dict: Dictionary["work"]; kinds: Dictionary["kinds"]; projects: Content["projects"] };

export const Work = ({ lang, dict, kinds, projects }: Props) => {
  const cards = projects
    // A project without a slug has no case-study page to link to.
    .flatMap((p) => (p.slug ? [{ ...p, slug: p.slug }] : []))
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, 6);

  return (
    <section id="work" aria-labelledby="work-title" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
      <h2 id="work-title" className="text-3xl font-bold md:text-4xl">
        {dict.title}
      </h2>
      <p className="mt-3 max-w-2xl text-muted-foreground">{dict.intro}</p>
      {cards.length > 0 && (
        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((p) => (
            <li key={p.id} className="flex min-w-0">
              <Card className="w-full gap-4 overflow-hidden py-0">
                {p.image && (
                  <div className="relative aspect-video bg-muted">
                    <Image
                      src={p.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 22rem, (min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className={`flex flex-1 flex-col gap-4 px-6 pb-4 ${p.image ? "" : "pt-6"}`}>
                  {(p.kind || p.year) && (
                    <div className="flex items-center gap-2">
                      {p.kind && <Badge variant="accent">{kinds[p.kind]}</Badge>}
                      {p.year && <span className="font-mono text-xs text-muted-foreground">{p.year}</span>}
                    </div>
                  )}
                  <h3 id={`work-${p.slug}`} className="text-xl font-semibold break-words">
                    {p.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">{p.description}</p>
                  {p.stack.length > 0 && (
                    <ul className="flex flex-wrap gap-2">
                      {p.stack.slice(0, 3).map((tech) => (
                        <li key={tech}>
                          <Badge variant="outline">{tech}</Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link
                    href={localePath(lang, "work", p.slug)}
                    aria-describedby={`work-${p.slug}`}
                    className="mt-auto inline-flex min-h-11 items-center self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {dict.cta}
                  </Link>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
