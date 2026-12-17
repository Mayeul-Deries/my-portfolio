import type { Dictionary } from "@/lib/i18n";

type Props = { dict: Dictionary["process"] };

export const Process = ({ dict }: Props) => (
  <section id="process" aria-labelledby="process-title">
    <h2 id="process-title">{dict.title}</h2>
  </section>
);
