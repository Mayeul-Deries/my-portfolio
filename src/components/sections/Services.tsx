import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import type { Content } from "@/lib/content";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { groupOffers, offerSpans, spanClass } from "./home";
import { block, cardTitle, grid, h2, intro, padded, wrap } from "./layout";

type Props = { lang: Locale; dict: Dictionary["services"]; vat: string; services: Content["services"] };

export const Services = ({ lang, dict, vat, services }: Props) => {
  if (!services.length) return null;
  const euros = new Intl.NumberFormat(lang, { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const groups = groupOffers(services);
  // Group titles only tell something apart when there are two groups; offer titles sit one level under them.
  const grouped = groups.length > 1;
  const OfferTitle = grouped ? "h4" : "h3";
  // Only promise a starting price when there is one to show.
  const title = services.some((s) => s.priceFrom !== null) ? (dict.titles[services.length - 1] ?? dict.title) : dict.title;

  return (
    <section id="services" aria-labelledby="services-title" className={cn(block, "scroll-mt-12")}>
      <div className={wrap}>
        <h2 id="services-title" className={h2}>
          {title}
        </h2>
        <p className={intro}>{dict.intro}</p>
        {groups.map(({ key, offers }, g) => {
          const spans = offerSpans(offers.map((s) => s.featured));
          return (
            <div key={key} className={g === 0 ? "mt-[clamp(24px,3vw,36px)]" : "mt-[clamp(32px,4vw,48px)]"}>
              {grouped && <h3 className="mb-3 text-xl font-bold min-[720px]:mb-4">{dict.groups[key]}</h3>}
              <ul role="list" className={grid}>
                {offers.map((service, i) => {
                  const price = service.priceFrom === null ? null : euros.format(service.priceFrom);
                  const titleId = `service-${service.slug}-title`;
                  return (
                    <li key={service.slug} className={cn(spanClass[spans[i]], "flex min-w-0")}>
                      <article
                        className={cn(padded, "flex w-full flex-col gap-[18px]", service.featured && "border-2 border-accent-ink bg-accent")}
                      >
                        <div>
                          <OfferTitle id={titleId} className={cn("text-[clamp(1.5rem,1.2rem+0.9vw,2rem)]", cardTitle)}>
                            {service.title}
                          </OfferTitle>
                          <p className="mt-2 max-w-[34em] text-[0.9375rem] text-muted-foreground">{service.summary}</p>
                        </div>
                        <ul
                          role="list"
                          className={cn("grid content-start gap-x-6 gap-y-[9px] text-[0.9375rem]", spans[i] >= 7 && "min-[720px]:grid-cols-2")}
                        >
                          {service.deliverables.map((item) => (
                            <li key={item} className="flex min-w-0 items-start gap-2.5">
                              <Check aria-hidden className="mt-[3px] size-[18px] shrink-0 text-accent-ink" />
                              <span className="min-w-0 break-words">{item}</span>
                            </li>
                          ))}
                        </ul>
                        <div
                          className={cn(
                            "mt-auto flex flex-wrap items-end justify-between gap-x-5 gap-y-3 border-t pt-[18px]",
                            service.featured && "border-accent-ink",
                          )}
                        >
                          <p>
                            {price !== null && <span className="block text-sm text-muted-foreground">{dict.from}</span>}
                            <span className="block whitespace-nowrap font-display text-[clamp(2.25rem,1.8rem+1.4vw,3rem)] font-bold leading-[1.05] tracking-[-0.04em] tabular-nums">
                              {price === null ? dict.onQuote : service.priceUnit === "day" ? dict.perDay.replace("{price}", price) : price}
                            </span>
                          </p>
                          <a
                            href="#contact"
                            // ContactForm reads it to preselect this offer; without JS the link still scrolls to the form.
                            data-need={service.slug}
                            aria-describedby={titleId}
                            className={cn(
                              buttonVariants({ variant: service.featured ? "default" : "outline", size: "sm" }),
                              "h-auto min-h-11 whitespace-normal py-2 text-center",
                            )}
                          >
                            {dict.cta}
                          </a>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        <div className="mt-[18px] flex flex-wrap justify-between gap-x-8 gap-y-1.5 text-[0.9375rem] text-muted-foreground">
          <p>
            <strong className="font-semibold text-foreground">{dict.support}</strong> {dict.note}
          </p>
          <p>{vat}</p>
        </div>
      </div>
    </section>
  );
};
