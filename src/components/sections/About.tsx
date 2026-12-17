import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { paragraphs, type Content } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";

type Props = { dict: Dictionary["about"]; profile: Content["profile"]; experiences: Content["experiences"] };

const years = (start: string, end: string | null, present: string) => {
  const from = start.slice(0, 4);
  const to = end?.slice(0, 4) ?? present;
  return from === to ? from : `${from} – ${to}`;
};

export const About = ({ dict, profile, experiences }: Props) => (
  <section id="about" aria-labelledby="about-title" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
    <h2 id="about-title" className="text-3xl font-bold md:text-4xl">
      {dict.title}
    </h2>
    <div className="mt-10 grid items-start gap-10 md:grid-cols-[12rem_1fr] lg:gap-16">
      <Image src="/mayeul-deries.jpg" alt="Mayeul Deries" width={192} height={192} className="size-48 rounded-full object-cover" />
      <div className="min-w-0 space-y-10">
        <div className="max-w-2xl space-y-4 text-lg">
          {paragraphs(profile.bio).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {experiences.length > 0 && (
          <div>
            <h3 className="text-xl font-semibold">{dict.career}</h3>
            {/* Already sorted newest first by getContent. */}
            <ul role="list" className="mt-4 divide-y border-y">
              {experiences.map((e, i) => (
                <li key={i} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <span>
                    <span className="font-medium">{e.role}</span> · {e.company}
                  </span>
                  <span className="shrink-0 font-mono text-sm text-muted-foreground">{years(e.start, e.end, dict.present)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {profile.skills.length > 0 && (
          <div>
            <h3 className="text-xl font-semibold">{dict.skills}</h3>
            <ul role="list" className="mt-4 flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <li key={skill}>
                  <Badge variant="secondary" className="whitespace-normal font-mono">
                    {skill}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  </section>
);
