import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Closing accent card of a sub-page: the whole card is the link. */
export const CtaCard = ({ title, cta, href, className }: { title: string; cta: string; href: string; className?: string }) => (
  <Card variant="accent" className={cn("relative justify-between gap-6 p-[clamp(1.25rem,3vw,2rem)]", className)}>
    <h2 className="max-w-[18em] text-2xl font-bold leading-tight text-pretty">{title}</h2>
    <Link href={href} className="group flex min-h-11 items-center justify-between gap-3 font-semibold after:absolute after:inset-0 after:rounded-[inherit]">
      {cta}
      <ArrowRight aria-hidden="true" className="size-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
    </Link>
  </Card>
);
