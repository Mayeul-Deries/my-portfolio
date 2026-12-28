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
        <ol role="list" className="grid gap-7 min-[720px]:grid-cols-2 lg:grid-cols-4">
          {dict.steps.map((step, i) => (
            <li key={step.title} className="relative pt-[52px]">
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 grid size-[34px] place-items-center rounded-full border border-foreground font-display text-[0.9375rem] font-bold"
              >
                {i + 1}
              </span>
              {i < dict.steps.length - 1 && (
                <span aria-hidden="true" className="absolute -right-5 left-[42px] top-[17px] hidden h-px bg-input/50 lg:block" />
              )}
              <h3 className="text-[1.1875rem] font-bold leading-tight tracking-[-0.02em]">{step.title}</h3>
              <p className="mt-2 text-[0.9375rem] text-pretty text-muted-foreground">{step.text}</p>
              <p className="mt-3 text-sm font-semibold">{step.tag}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </section>
);
