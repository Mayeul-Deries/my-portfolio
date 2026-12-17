import type { Content } from "@/lib/content";
import type { Dictionary, Locale } from "@/lib/i18n";

type Props = { lang: Locale; dict: Dictionary["work"]; kinds: Dictionary["kinds"]; projects: Content["projects"] };

export const Work = ({ dict }: Props) => (
  <section id="work" aria-labelledby="work-title">
    <h2 id="work-title">{dict.title}</h2>
  </section>
);
