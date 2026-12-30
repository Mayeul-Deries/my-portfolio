import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { block, h2, padded, wrap } from "./layout";

export const Process = ({ dict }: { dict: Dictionary["process"] }) => (
  <section id="process" aria-labelledby="process-title" className={cn(block, "scroll-mt-12")}>
    <div className={wrap}>
      <h2 id="process-title" className={h2}>
        {dict.title}
      </h2>
      <div className={cn(padded, "mt-[clamp(24px,3vw,36px)]")}>
        {/* role="list": Safari drops list semantics once the markers are removed. */}
        <ol role="list" className="grid gap-7 min-[720px]:grid-cols-2 xl:grid-cols-4">
          {dict.steps.map((step, i) => (
            <li key={step.title} className="relative pt-[52px]">
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 grid size-[34px] place-items-center rounded-full border border-foreground font-display text-[0.9375rem] font-bold"
              >
                {i + 1}
              </span>
              <h3 className="text-[1.1875rem] font-bold leading-tight tracking-[-0.02em]">{step.title}</h3>
              <p className="mt-2 text-[0.9375rem] text-pretty text-muted-foreground">{step.text}</p>
              {/* After the text for screen readers, drawn beside the number. */}
              <p className="absolute left-[42px] top-[5px] whitespace-nowrap rounded-full bg-accent px-2.5 py-1 text-xs font-semibold leading-4 text-accent-foreground">
                {step.tag}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </section>
);
