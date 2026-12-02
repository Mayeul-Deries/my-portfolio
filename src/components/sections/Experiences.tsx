"use client";

import { easeOut, motion } from "framer-motion";
import { Briefcase, GraduationCap } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Content } from "@/lib/content";
import type { Dictionary, Locale } from "@/lib/i18n";

const containerVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, when: "beforeChildren", staggerChildren: 0.2 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: -40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: easeOut } },
};

type Props = { lang: Locale; dict: Dictionary["experiences"]; experiences: Content["experiences"] };

export const Experiences = ({ lang, dict, experiences }: Props) => {
  // UTC: the dates are calendar days, a local timezone could shift them to the previous month.
  const month = new Intl.DateTimeFormat(lang, { month: "short", year: "numeric", timeZone: "UTC" });
  const fmt = (date: string) => month.format(new Date(date));
  const period = (start: string, end: string | null) =>
    end === null ? `${fmt(start)} - ${dict.present}` : start === end ? fmt(start) : `${fmt(start)} - ${fmt(end)}`;
  const groups = [
    { type: "work", title: dict.work, Icon: Briefcase },
    { type: "education", title: dict.education, Icon: GraduationCap },
  ].map((g) => ({ ...g, items: experiences.filter((e) => e.type === g.type) }));

  return (
    <section id="experiences" className="py-24 px-6 bg-muted/30">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="space-y-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-balance text-center">{dict.title}</h2>

          {groups.map(({ type, title, Icon, items }) => (
            <div key={type} className="space-y-6">
              <h3 className="flex items-center gap-2 text-2xl font-semibold">
                <Icon className="h-6 w-6 text-primary" />
                {title}
              </h3>
              <div className="relative min-h-full">
                <motion.div
                  initial={{ scaleY: 0, opacity: 0 }}
                  whileInView={{ scaleY: 1, opacity: 1 }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                  viewport={{ once: true }}
                  className="hidden sm:block absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-secondary to-primary/50 origin-top"
                />

                <div className="space-y-8">
                  {items.map((exp) => {
                    return (
                      <motion.div key={exp.company + exp.start} variants={itemVariants} className="relative sm:pl-20">
                        <div className="hidden sm:block absolute left-6 top-6 w-5 h-5 rounded-full bg-primary border-4 border-background shadow-lg" />

                        <Card className="w-full p-6 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 border-2 border-border/50 hover:border-green-700/50 bg-card/80 backdrop-blur-sm">
                          <div className="flex items-start gap-4">
                            <div className="p-3 rounded-lg bg-primary/10 text-primary">
                              <Icon className="h-6 w-6" />
                            </div>
                            <div className="flex-1 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-xl font-bold text-foreground">{exp.company}</h3>
                                <span className="text-sm font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                                  {period(exp.start, exp.end)}
                                </span>
                              </div>
                              <p className="text-base font-medium text-muted-foreground">{exp.role}</p>
                              <p className="text-sm text-muted-foreground leading-relaxed text-pretty">{exp.description}</p>
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
