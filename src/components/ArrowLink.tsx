import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Underlined text link whose arrow slides on hover. */
export const ArrowLink = ({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) => (
  <Link href={href} className={cn("group inline-flex min-h-13 items-center gap-2.5 font-semibold", className)}>
    <span className="underline underline-offset-[0.22em] group-hover:decoration-2">{children}</span>
    <ArrowRight aria-hidden="true" className="size-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
  </Link>
);
