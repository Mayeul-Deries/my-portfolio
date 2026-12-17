import type { Content } from "@/lib/content";
import type { Dictionary, Locale } from "@/lib/i18n";

type Props = {
  lang: Locale;
  dict: Dictionary["testimonials"];
  testimonials: Content["testimonials"];
  projects: Content["projects"];
};

export const Testimonials = ({ dict, testimonials }: Props) =>
  testimonials.length ? (
    <section id="testimonials" aria-labelledby="testimonials-title">
      <h2 id="testimonials-title">{dict.title}</h2>
    </section>
  ) : null;
