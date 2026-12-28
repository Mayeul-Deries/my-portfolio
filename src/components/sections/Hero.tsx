import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { buttonVariants } from "@/components/ui/button";
import { Highlight } from "@/components/ui/highlight";
import type { Content } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { splitHighlight } from "./home";
import { accentCard, card, grid, wrap } from "./layout";

type Props = { dict: Dictionary["hero"]; profile: Content["profile"]; hasWork: boolean };

export const Hero = ({ dict, profile, hasWork }: Props) => {
  const title = profile.headline ?? dict.headline;
  const parts = splitHighlight(title, dict.highlight);
  const half = "col-span-12 min-[720px]:col-span-6 lg:col-span-4";

  return (
    <section id="top" aria-labelledby="top-title" className="scroll-mt-24 pt-[clamp(8px,1.5vw,20px)]">
      <div className={cn(wrap, grid)}>
        <div className={cn(card, "col-span-12 flex flex-col justify-center p-[clamp(22px,4vw,52px)] lg:col-span-8 lg:row-span-2")}>
          {/* No fade: the H1 is the LCP. */}
          <h1
            id="top-title"
            className="text-[clamp(2.125rem,1rem+4.2vw,4.125rem)] font-bold leading-[1.06] tracking-[-0.038em] text-balance break-words"
          >
            {parts ? (
              <>
                {parts[0]}
                <Highlight>{parts[1]}</Highlight>
                {parts[2]}
              </>
            ) : (
              title
            )}
          </h1>
          <p className="mt-[22px] max-w-[33em] text-[clamp(1.0625rem,1rem+0.35vw,1.25rem)] text-pretty text-muted-foreground">
            {dict.subtitle}
          </p>
          <div className="mt-7 flex flex-col gap-3 min-[720px]:flex-row min-[720px]:flex-wrap">
            <a href="#contact" className={cn(buttonVariants({ size: "lg" }), "h-auto min-h-13 whitespace-normal py-2 text-center")}>
              {dict.cta}
              <ArrowRight aria-hidden />
            </a>
            {hasWork && (
              <a
                href="#work"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-auto min-h-13 whitespace-normal py-2 text-center")}
              >
                {dict.work}
              </a>
            )}
          </div>
        </div>

        <figure className={cn(card, half, "flex flex-col overflow-hidden")}>
          <div className="relative h-[260px] min-[720px]:h-auto min-[720px]:min-h-60 min-[720px]:flex-1">
            <Image
              src="/mayeul-deries.jpg"
              alt={dict.photoAlt}
              fill
              priority
              sizes="(min-width: 1024px) 24rem, (min-width: 720px) 50vw, 100vw"
              className="object-cover object-[50%_25%]"
            />
          </div>
          <figcaption className="px-5 py-3.5 text-[0.9375rem] leading-[1.45]">
            <span className="block font-semibold">{dict.photoName}</span>
            {dict.based}
            <span className="mt-1.5 flex items-center gap-2 text-sm text-muted-foreground">
              <span
                aria-hidden="true"
                className={cn("size-[9px] shrink-0 rounded-full", profile.available ? "bg-accent-ink" : "bg-muted-foreground")}
              />
              {profile.available ? dict.available : dict.unavailable}
            </span>
          </figcaption>
        </figure>

        <a
          href={profile.bookingUrl ?? "#contact"}
          {...(profile.bookingUrl && { target: "_blank", rel: "noopener noreferrer" })}
          className={cn(card, accentCard, half, "group flex flex-col justify-between gap-4 p-6 focus-visible:-outline-offset-8")}
        >
          <span className="font-display text-2xl font-bold leading-[1.15] tracking-[-0.025em] text-balance">{dict.call}</span>
          <span className="flex items-center justify-between gap-3 text-[0.9375rem] font-medium">
            {dict.callCta}
            <ArrowRight aria-hidden className="size-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
          </span>
        </a>
      </div>
    </section>
  );
};
