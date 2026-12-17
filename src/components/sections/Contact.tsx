import { CalendarDays, Linkedin, Mail, MapPin } from "lucide-react";
import { WhatsAppLink } from "@/components/customs/WhatsAppLink";
import { buttonVariants } from "@/components/ui/button";
import type { Content } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = { dict: Dictionary["contact"]; profile: Content["profile"] };

const button = (variant: "default" | "outline") =>
  cn(
    buttonVariants({ variant, size: "lg" }),
    "h-auto min-h-11 whitespace-normal text-center",
    variant === "outline" && "border-muted-foreground dark:border-muted-foreground",
  );

export const Contact = ({ dict, profile }: Props) => (
  <section id="contact" aria-labelledby="contact-title" className="bg-muted">
    <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 md:py-24">
      <h2 id="contact-title" className="text-3xl font-bold text-balance md:text-4xl">
        {dict.title}
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-pretty text-muted-foreground">{dict.text}</p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
        <a href={`mailto:${profile.email}`} className={button("default")}>
          <Mail aria-hidden="true" />
          {dict.email}
        </a>
        {profile.bookingUrl && (
          <a href={profile.bookingUrl} target="_blank" rel="noopener noreferrer" className={button("outline")}>
            <CalendarDays aria-hidden="true" />
            {dict.booking}
          </a>
        )}
        <WhatsAppLink reversedPhone={profile.whatsapp} label={dict.whatsapp} className={button("outline")} />
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className={button("outline")}>
          <Linkedin aria-hidden="true" />
          {dict.linkedin}
        </a>
      </div>
      <p className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <MapPin aria-hidden="true" className="size-4 shrink-0 text-primary" />
        {dict.location}
      </p>
    </div>
  </section>
);
