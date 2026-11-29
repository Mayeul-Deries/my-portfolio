"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Mail, Linkedin, Github, MessageCircle, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Content } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";

type Props = { dict: Dictionary["contact"]; profile: Content["profile"] };

export const Contact = ({ dict, profile }: Props) => {
  const groups = [
    {
      title: dict.contact,
      links: [
        { href: `mailto:${profile.email}`, label: dict.email, icon: Mail },
        { href: "https://wa.me/", label: dict.whatsapp, icon: MessageCircle, reversedPhone: profile.whatsapp },
      ],
    },
    {
      title: dict.connect,
      links: [
        { href: profile.linkedin, label: dict.linkedin, icon: Linkedin },
        { href: profile.github, label: dict.github, icon: Github },
      ],
    },
  ];

  return (
    <section
      id="contact"
      className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6 md:px-10 lg:px-16 py-24 bg-muted/30"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-5xl w-full mx-auto space-y-14"
      >
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold">{dict.title}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto mt-4">{dict.description}</p>
        </div>

        <div className="grid md:grid-cols-3 items-start">
          <div className="space-y-14 md:col-span-2">
            {groups.map((group) => (
              <div key={group.title} className="space-y-6">
                <h3 className="text-base font-semibold text-green-700 dark:text-green-400">{group.title}</h3>
                <div className="flex flex-col sm:flex-row gap-2 justify-center items-center w-full">
                  {group.links.map(({ href, label, icon: Icon, reversedPhone }) => (
                    <Button key={label} asChild variant="pill">
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        // Runs before the browser follows the link, so the real number is only built on click.
                        onClick={reversedPhone ? (e) => (e.currentTarget.href = href + [...reversedPhone].reverse().join("")) : undefined}
                      >
                        <Icon className="w-4 h-4" />
                        {label}
                      </a>
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col pt-18 md:pt-0 items-center md:items-start">
            <div className="w-48 h-48 rounded-full overflow-hidden transition-transform hover:scale-105">
              <Image src="/mayeul-deries.jpg" alt="Mayeul Deries" width={192} height={192} className="w-full h-full object-cover" />
            </div>
            <h3 className="text-xl font-semibold mt-4">Mayeul Deries</h3>
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <MapPin className="w-4 h-4 text-green-700" />
              <span>{profile.location}</span>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
