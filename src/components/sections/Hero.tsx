import type { Content } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";

type Props = { dict: Dictionary["hero"]; profile: Content["profile"] };

export const Hero = ({ dict, profile }: Props) => (
  <section id="top" aria-labelledby="top-title">
    <h1 id="top-title">{profile.headline ?? dict.headline}</h1>
    <p>{dict.subtitle}</p>
    <a href="#contact">{dict.cta}</a>
  </section>
);
