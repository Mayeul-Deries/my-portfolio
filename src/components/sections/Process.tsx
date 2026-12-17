import type { Dictionary } from "@/lib/i18n";

type Props = { dict: Dictionary["process"] };

export const Process = ({ dict }: Props) => (
  <section id="process" aria-labelledby="process-title" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
    <h2 id="process-title" className="text-3xl font-bold md:text-4xl">
      {dict.title}
    </h2>
    {/* role="list": Safari drops list semantics once the markers are removed. */}
    <ol role="list" className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {dict.steps.map((step, i) => (
        <li key={step.title} className="rounded-xl border bg-card p-6 text-card-foreground">
          <span aria-hidden="true" className="font-mono text-sm font-medium text-primary">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
        </li>
      ))}
    </ol>
  </section>
);
