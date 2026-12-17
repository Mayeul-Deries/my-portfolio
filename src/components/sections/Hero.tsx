import { Mascot } from "@/components/brand/Mascot";
import { buttonVariants } from "@/components/ui/button";
import type { Content } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = { dict: Dictionary["hero"]; profile: Content["profile"] };

export const Hero = ({ dict, profile }: Props) => (
  <section id="top" aria-labelledby="top-title">
    <div className="mx-auto flex max-w-6xl flex-col items-center gap-12 px-4 py-16 sm:px-6 md:flex-row md:py-24">
      {/* No fade: the H1 is the LCP, and an element at opacity 0 does not count as painted. */}
      <div className="flex-1 space-y-6 motion-safe:animate-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700">
        <p className="font-mono text-sm text-primary">{dict.eyebrow}</p>
        <p className="flex w-fit items-center gap-2 rounded-2xl border bg-card px-3 py-1.5 text-sm">
          <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", profile.available ? "bg-success" : "bg-muted-foreground")} />
          {profile.available ? dict.available : dict.unavailable}
        </p>
        <h1 id="top-title" className="text-4xl font-bold text-balance break-words sm:text-5xl lg:text-6xl">
          {profile.headline ?? dict.headline}
        </h1>
        <p className="max-w-2xl text-lg text-pretty text-muted-foreground">{dict.subtitle}</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href="#contact" className={cn(buttonVariants({ size: "lg" }), "h-auto min-h-11 whitespace-normal text-center")}>
            {dict.cta}
          </a>
          {profile.bookingUrl && (
            <a
              href={profile.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-auto min-h-11 whitespace-normal text-center border-muted-foreground dark:border-muted-foreground",
              )}
            >
              {dict.booking}
            </a>
          )}
        </div>
        <ul className="flex flex-col gap-x-3 gap-y-1 text-sm text-muted-foreground sm:flex-row sm:flex-wrap">
          {dict.reassurance.map((item, i) => (
            <li key={item} className="flex gap-3">
              {i > 0 && (
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
              )}
              {item}
            </li>
          ))}
        </ul>
      </div>
      <Mascot className="size-40 shrink-0 md:size-56" />
    </div>
  </section>
);
