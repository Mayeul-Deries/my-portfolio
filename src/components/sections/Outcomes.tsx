import { CalendarCheck, FileText, Phone, Store } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { cardTitle, grid, padded, wrap } from "./layout";

const title = cn("text-[clamp(1.5rem,1.2rem+0.9vw,2rem)]", cardTitle);
const text = "mt-3 text-[0.9375rem] text-pretty text-muted-foreground";
// Same order as contacts.items in the dictionaries.
const icons = [Phone, FileText, CalendarCheck, Store];

export const Outcomes = ({ dict }: { dict: Dictionary["outcomes"] }) => (
  <section aria-label={dict.label} className="pt-3 min-[720px]:pt-4">
    <div className={cn(wrap, grid)}>
      <article className={cn(padded, "col-span-12 flex flex-col justify-between gap-7 lg:col-span-5")}>
        <div>
          <h2 className={title}>{dict.contacts.title}</h2>
          <p className={text}>{dict.contacts.text}</p>
        </div>
        <div>
          <p className="mb-3 text-[0.9375rem] font-semibold">{dict.contacts.listLabel}</p>
          <ul role="list" className="grid grid-cols-2 gap-2">
            {dict.contacts.items.map((item, i) => {
              const Icon = icons[i];
              return (
                <li key={item} className="flex min-w-0 flex-col gap-2.5 rounded-xl bg-secondary p-3.5 text-[0.9375rem] font-semibold leading-snug">
                  <Icon aria-hidden className="size-5 shrink-0 text-accent-ink" />
                  {item}
                </li>
              );
            })}
          </ul>
        </div>
      </article>
      <article className={cn(padded, "col-span-12 lg:col-span-7")}>
        <h2 className={title}>{dict.time.title}</h2>
        <p className={text}>{dict.time.text}</p>
        <ul role="list" className="mt-[18px]">
          {dict.time.items.map((item) => (
            <li key={item.title} className="border-t py-3.5 text-[0.9375rem] last:pb-0">
              <p className="font-semibold">{item.title}</p>
              <p className="mt-1 max-w-[65ch] text-pretty text-muted-foreground">{item.text}</p>
            </li>
          ))}
        </ul>
      </article>
    </div>
  </section>
);
