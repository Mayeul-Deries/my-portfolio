import { Plus } from "lucide-react";
import { paragraphs } from "@/lib/content";

// One open at a time, the first by default. The unfold animation (globals.css) needs a parent with id="faq".
export const Faq = ({ items }: { items: { question: string; answer: string }[] }) =>
  items.map((item, i) => (
    <details key={i} name="faq" open={i === 0} className="group border-b last:border-b-0">
      <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-3 font-display text-[1.0625rem] font-semibold leading-[1.35] hover:text-accent-ink [&::-webkit-details-marker]:hidden">
        {item.question}
        <Plus aria-hidden className="size-5 shrink-0 group-open:rotate-45 motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-out" />
      </summary>
      <div className="space-y-3 pb-[18px] text-[0.9375rem] text-muted-foreground min-[720px]:pr-8">
        {paragraphs(item.answer).map((p, j) => (
          <p key={j}>{p}</p>
        ))}
      </div>
    </details>
  ));
