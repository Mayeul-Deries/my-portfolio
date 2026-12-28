import { cn } from "@/lib/utils";

// Home page card language. Local because ui/card does not export its variants and renders only a div.
export const wrap = "mx-auto w-full max-w-[75rem] px-[clamp(14px,3vw,32px)]";
export const grid = "grid grid-cols-12 gap-3 min-[720px]:gap-4";
export const block = "pt-[clamp(56px,7vw,96px)]";
export const card = "min-w-0 rounded-2xl border bg-card text-card-foreground min-[720px]:rounded-[1.25rem]";
export const padded = cn(card, "p-[clamp(20px,3vw,32px)]");
export const accentCard = cn(
  "border-highlight bg-highlight text-highlight-foreground",
  "[--foreground:var(--highlight-foreground)] [--muted-foreground:var(--highlight-foreground)] [--ring:var(--highlight-foreground)]",
);
export const h2 = "max-w-[20ch] text-[clamp(1.875rem,1.3rem+2vw,3rem)] font-bold leading-[1.08] tracking-[-0.035em] text-balance";
// Put the font size BEFORE this one in cn(): tailwind-merge drops a leading-* that precedes a size.
export const cardTitle = "font-bold leading-[1.1] tracking-[-0.03em] text-balance break-words";
export const intro = "mt-3 max-w-[38em] text-pretty text-muted-foreground";
