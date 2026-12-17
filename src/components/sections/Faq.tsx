import { paragraphs, type Content } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";

type Props = { dict: Dictionary["faq"]; faqs: Content["faqs"] };

export const Faq = ({ dict, faqs }: Props) => (
  <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
    <div className="max-w-3xl">
      <h2 id="faq-title" className="text-3xl font-bold md:text-4xl">
        {dict.title}
      </h2>
      {faqs.length > 0 && (
        <div className="mt-10 divide-y border-y">
          {faqs.map((faq, i) => (
            <details key={i} name="faq" className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
                {faq.question}
                <span aria-hidden="true" className="font-mono text-xl text-primary before:content-['+'] group-open:before:content-['−']" />
              </summary>
              <div className="space-y-3 pb-5 text-muted-foreground">
                {paragraphs(faq.answer).map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </div>
            </details>
          ))}
        </div>
      )}
      <p className="mt-6 text-muted-foreground">
        {dict.outro}{" "}
        <a href="#contact" className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">
          {dict.ask}
        </a>
      </p>
    </div>
  </section>
);
