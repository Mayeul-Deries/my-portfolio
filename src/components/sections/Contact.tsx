import { ArrowRight, CalendarDays, Linkedin, Mail, MessageCircle } from "lucide-react";
import { WhatsAppLink } from "@/components/customs/WhatsAppLink";
import type { Content } from "@/lib/content";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { CallForm } from "./CallForm";
import { ContactForm } from "./ContactForm";
import { ContactPanel } from "./ContactPanel";
import { spanClass } from "./home";
import { accentCard, block, card, grid, padded, wrap } from "./layout";

type Props = { lang: Locale; dict: Dictionary["contact"]; profile: Content["profile"]; services: Content["services"] };

const row =
  "grid min-h-[60px] grid-cols-[24px_minmax(0,1fr)_auto] items-center gap-3.5 border-t border-highlight-foreground/40 py-2 font-semibold hover:underline";
const icon = "size-5";

export const Contact = ({ lang, dict, profile, services }: Props) => {
  const arrow = <ArrowRight aria-hidden className={icon} />;
  return (
    <section id="contact" aria-labelledby="contact-title" className={cn(block, "scroll-mt-12")}>
      <div className={cn(wrap, grid)}>
        {/* Container query: two columns when stacked and wide, one next to the form. */}
        <div className={cn(card, accentCard, spanClass[5], "@container")}>
          <div className="flex h-full flex-col gap-8 p-[clamp(20px,3vw,32px)] @3xl:grid @3xl:grid-cols-2 @3xl:gap-12">
            <div>
              <h2
                id="contact-title"
                className="text-[clamp(2.25rem,1.4rem+3vw,3.75rem)] font-bold leading-none tracking-[-0.04em] text-pretty"
              >
                {dict.title}
              </h2>
              <p className="mt-5 max-w-[32em] text-pretty">{dict.text}</p>
            </div>
            <ul role="list" className="mt-auto @3xl:self-end">
              <li>
                <a href="#call" className={row}>
                  <CalendarDays aria-hidden className={icon} />
                  {dict.call.link}
                  {arrow}
                </a>
              </li>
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
        <div id="call" className={cn(padded, spanClass[7], "scroll-mt-20")}>
          <ContactPanel
            dict={dict.mode}
            message={
              <ContactForm
                lang={lang}
                dict={dict.form}
                email={profile.email}
                needs={services.map(({ slug, title }) => ({ slug, title }))}
                privacyHref={localePath(lang, "privacy")}
                // No fragment on purpose: after a submit without JS, browsers ignore autofocus when the URL has one.
                permalink={localePath(lang)}
              />
            }
            call={<CallForm lang={lang} dict={dict} email={profile.email} privacyHref={localePath(lang, "privacy")} />}
          />
        </div>
      </div>
    </section>
  );
};
