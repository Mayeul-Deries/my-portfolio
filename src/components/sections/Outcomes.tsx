import { Check } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { cardTitle, grid, padded, wrap } from "./layout";

const title = cn("text-[clamp(1.5rem,1.2rem+0.9vw,2rem)]", cardTitle);
const text = "mt-3 text-[0.9375rem] text-pretty text-muted-foreground";

export const Outcomes = ({ dict }: { dict: Dictionary["outcomes"] }) => (
  <section aria-label={dict.label} className="pt-3 min-[720px]:pt-4">
    <div className={cn(wrap, grid)}>
      <article className={cn(padded, "col-span-12 flex flex-col justify-between gap-7 lg:col-span-7")}>
        <div>
          <h2 className={title}>{dict.contacts.title}</h2>
          <p className={text}>{dict.contacts.text}</p>
        </div>
        <div className="rounded-xl rounded-bl-sm bg-secondary px-[18px] py-4 text-[0.9375rem] leading-normal">
          <p className="mb-2 text-[0.8125rem] text-muted-foreground">{dict.contacts.exampleLabel}</p>
          <p className="mb-1 font-semibold">{dict.contacts.exampleTitle}</p>
          <p>{dict.contacts.example}</p>
        </div>
      </article>
      <article className={cn(padded, "col-span-12 lg:col-span-5")}>
        <h2 className={title}>{dict.time.title}</h2>
        <p className={text}>{dict.time.text}</p>
        <ul role="list" className="mt-[18px]">
          {dict.time.items.map((item) => (
            <li key={item} className="flex items-center gap-3 border-t py-[11px] text-[0.9375rem]">
              <Check aria-hidden className="size-5 shrink-0 text-accent-ink" />
              {item}
            </li>
          ))}
        </ul>
      </article>
    </div>
  </section>
);
