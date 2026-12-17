import type { Content } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";

type Props = { dict: Dictionary["faq"]; faqs: Content["faqs"] };

export const Faq = ({ dict }: Props) => (
  <section id="faq" aria-labelledby="faq-title">
    <h2 id="faq-title">{dict.title}</h2>
  </section>
);
