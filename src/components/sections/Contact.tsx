import { ArrowRight, CalendarDays, Linkedin, Mail, MessageCircle } from "lucide-react";
import { WhatsAppLink } from "@/components/customs/WhatsAppLink";
import type { Content } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { accentCard, block, card, grid, wrap } from "./layout";

type Props = { dict: Dictionary["contact"]; profile: Content["profile"] };

const row =
  "grid min-h-[60px] grid-cols-[24px_minmax(0,1fr)_auto] items-center gap-3.5 border-t border-highlight-foreground/40 py-2 font-semibold hover:underline";
const icon = "size-5";

export const Contact = ({ dict, profile }: Props) => {
  const arrow = <ArrowRight aria-hidden className={icon} />;
  return (
    <section id="contact" aria-labelledby="contact-title" className={cn(block, "scroll-mt-12")}>
      <div className={cn(wrap, grid)}>
        {/* Container query: the card stays readable if a form card later takes 7 of the 12 columns. */}
        <div className={cn(card, accentCard, "@container col-span-12")}>
          <div className="flex h-full flex-col gap-8 p-[clamp(20px,3vw,32px)] @3xl:grid @3xl:grid-cols-2 @3xl:gap-12">
            <div>
              <h2
                id="contact-title"
                className="text-[clamp(2.25rem,1.4rem+3vw,3.75rem)] font-bold leading-none tracking-[-0.04em] text-balance"
              >
                {dict.title}
              </h2>
              <p className="mt-5 max-w-[32em] text-pretty">{dict.text}</p>
            </div>
            <ul role="list" className="mt-auto @3xl:self-end">
              {profile.bookingUrl && (
                <li>
                  <a href={profile.bookingUrl} target="_blank" rel="noopener noreferrer" className={row}>
                    <CalendarDays aria-hidden className={icon} />
                    <span>
                      {dict.booking}
                      <span className="block text-sm font-normal">{dict.bookingNote}</span>
                    </span>
                    {arrow}
                  </a>
                </li>
              )}
              <li>
                <a href={`mailto:${profile.email}`} className={row}>
                  <Mail aria-hidden className={icon} />
                  {dict.email}
                  {arrow}
                </a>
              </li>
              <li>
                <WhatsAppLink reversedPhone={profile.whatsapp} className={row}>
                  <MessageCircle aria-hidden className={icon} />
                  {dict.whatsapp}
                  {arrow}
                </WhatsAppLink>
              </li>
              <li>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className={row}>
                  <Linkedin aria-hidden className={icon} />
                  {dict.linkedin}
                  {arrow}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
