import type { Content } from "@/lib/content";
import type { Dictionary, Locale } from "@/lib/i18n";

type Props = { lang: Locale; dict: Dictionary["services"]; services: Content["services"] };

export const Services = ({ dict }: Props) => (
  <section id="services" aria-labelledby="services-title">
    <h2 id="services-title">{dict.title}</h2>
  </section>
);
