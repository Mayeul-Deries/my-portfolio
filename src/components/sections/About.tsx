import type { Content } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";

type Props = { dict: Dictionary["about"]; profile: Content["profile"]; experiences: Content["experiences"] };

export const About = ({ dict }: Props) => (
  <section id="about" aria-labelledby="about-title">
    <h2 id="about-title">{dict.title}</h2>
  </section>
);
