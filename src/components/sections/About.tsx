import { ArrowLink } from "@/components/ArrowLink";
import { Faq } from "@/components/Faq";
import { paragraphs, type Content } from "@/lib/content";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { block, cardTitle, grid, padded, wrap } from "./layout";

type Props = { lang: Locale; dict: Dictionary["about"]; faq: Dictionary["faq"]; profile: Content["profile"]; faqs: Content["faqs"] };

const title = cn("text-[clamp(1.5rem,1.2rem+1vw,2.125rem)]", cardTitle);

// About and FAQ share one row; About takes it all when there is no question.
export const About = ({ lang, dict, faq, profile, faqs }: Props) => {
  const hasFaq = faqs.length > 0;
  const facts = [
    [dict.basedLabel, profile.location && `${profile.location}, ${dict.remote}`],
    [dict.replyLabel, dict.reply],
    [dict.toolsLabel, profile.skills.slice(0, 6).join(", ")],
  ].filter((fact) => fact[1]);

  return (
    <div className={block}>
      <div className={cn(wrap, grid)}>
        <section
          id="about"
          aria-labelledby="about-title"
          className={cn(padded, "col-span-12 flex scroll-mt-24 flex-col", hasFaq ? "lg:col-span-5" : "lg:grid lg:grid-cols-2 lg:gap-x-12")}
        >
          <div>
            <h2 id="about-title" className={title}>
              {dict.title}
            </h2>
            {paragraphs(profile.bio).map((p, i) => (
              <p key={i} className={cn("mt-4 max-w-[65ch] text-pretty break-words", i > 0 && "text-muted-foreground")}>
                {p}
              </p>
            ))}
          </div>
          <dl className={cn("mt-6 self-start", !hasFaq && "lg:mt-0")}>
            {facts.map(([term, value]) => (
              <div key={term} className="grid grid-cols-[7em_minmax(0,1fr)] gap-3 border-t py-[11px] text-[0.9375rem]">
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="break-words font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <ArrowLink href={localePath(lang, "mayeul-deries")} className="mt-auto self-start pt-3 lg:col-span-full">
            {dict.more}
          </ArrowLink>
        </section>

        {hasFaq && (
          <section id="faq" aria-labelledby="faq-title" className={cn(padded, "col-span-12 scroll-mt-24 lg:col-span-7")}>
            <h2 id="faq-title" className={cn(title, "mb-2")}>
              {faq.title}
            </h2>
            <Faq items={faqs} />
          </section>
        )}
      </div>
    </div>
  );
};
