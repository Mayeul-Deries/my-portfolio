import { AppWindow, Check, Globe, LayoutDashboard, Workflow } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Content } from "@/lib/content";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = { lang: Locale; dict: Dictionary["services"]; services: Content["services"] };

const serviceIcons = { globe: Globe, "layout-dashboard": LayoutDashboard, workflow: Workflow, "app-window": AppWindow };

export const Services = ({ lang, dict, services }: Props) => {
  const euros = new Intl.NumberFormat(lang, { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

  return (
    <section id="services" aria-labelledby="services-title">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
        <h2 id="services-title" className="text-3xl font-bold text-balance md:text-4xl">
          {dict.title}
        </h2>
        <p className="mt-4 max-w-2xl text-pretty text-muted-foreground">{dict.intro}</p>
        <ul className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => {
            const Icon = serviceIcons[service.icon];
            const featured = service.slug === "site-vitrine-admin";
            const price = service.priceFrom === null ? null : euros.format(service.priceFrom);
            const titleId = `service-${service.slug}-title`;
            return (
              <li key={service.slug} className="grid">
                <Card variant={featured ? "featured" : "default"} className={cn(featured && "border-primary")}>
                  <CardContent className="flex flex-1 flex-col gap-4">
                    <Icon aria-hidden="true" className="size-8 text-primary" />
                    <h3 id={titleId} className="text-xl font-semibold break-words hyphens-auto">
                      {service.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">{service.summary}</p>
                    <ul className="space-y-2 text-sm">
                      {service.deliverables.map((item) => (
                        <li key={item} className="flex gap-2">
                          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                          {item}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-auto pt-2 text-lg font-semibold">
                      {price === null ? dict.onQuote : dict.from.replace("{price}", service.priceUnit === "day" ? dict.perDay.replace("{price}", price) : price)}
                    </p>
                    <a
                      href="#contact"
                      aria-describedby={titleId}
                      className={cn(
                        buttonVariants({ variant: featured ? "default" : "outline", size: "lg" }),
                        "h-auto min-h-11 whitespace-normal text-center",
                        !featured && "border-muted-foreground dark:border-muted-foreground",
                      )}
                    >
                      {dict.cta}
                    </a>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 text-sm text-muted-foreground">{dict.note}</p>
      </div>
    </section>
  );
};
