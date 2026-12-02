"use client";

import { motion } from "framer-motion";
import { Bot, Database, ExternalLink, FileCode, Folder, Github, Sheet, ToyBrick, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Content } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";
import type { ProjectIcon } from "@/lib/schemas";

// Icon names stored in the database; satisfies keeps this map in sync with the admin's choices.
const icons: Record<string, LucideIcon> = {
  folder: Folder,
  sheet: Sheet,
  "file-code": FileCode,
  database: Database,
  "toy-brick": ToyBrick,
  bot: Bot,
} satisfies Record<ProjectIcon, LucideIcon>;

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

type Props = { dict: Dictionary["projects"]; projects: Content["projects"] };

export const Projects = ({ dict, projects }: Props) => (
  <section className="min-h-screen flex py-24 items-center justify-center px-6 md:px-10 lg:px-16" id="projects">
    <div className="container mx-auto max-w-7xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <h2 className="text-4xl md:text-5xl font-bold">{dict.title}</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto mt-4">{dict.description}</p>
      </motion.div>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12"
      >
        {projects.map((proj) => {
          const Icon = icons[proj.icon] ?? Folder;
          return (
            <motion.div key={proj.title} whileHover={{ y: -3 }} variants={itemVariants}>
              <Card className="flex flex-col overflow-hidden h-full border-2 border-border/50 hover:border-green-700/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 bg-card/50 backdrop-blur-sm">
                <CardHeader className="flex items-start gap-4">
                  <div className="p-3 rounded-lg bg-green-500/10 flex-shrink-0">
                    <Icon className="h-6 w-6 text-green-500 dark:text-green-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-2xl font-bold text-foreground">{proj.title}</h3>
                    <div className="flex flex-wrap gap-2">
                      {proj.tags.map((tag) => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="flex-1">
                  <p className="text-sm text-muted-foreground leading-relaxed text-pretty">{proj.description}</p>
                  <div className="space-y-2 pt-4">
                    <h4 className="text-sm font-semibold text-foreground">{dict.features}</h4>
                    <ul className="grid grid-cols-2 gap-2">
                      {proj.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-2">
                          <div className="w-1 h-1 rounded-full bg-green-700 flex-shrink-0" />
                          <span className="text-xs text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2 pt-4">
                    <h4 className="text-sm font-semibold text-foreground">{dict.stack}</h4>
                    <div className="flex flex-wrap gap-2">
                      {proj.stack.map((tech) => (
                        <Badge
                          key={tech}
                          variant="secondary"
                          className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800 transition-colors"
                        >
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex justify-between pt-4 mt-auto">
                  {proj.github ? (
                    <Button asChild variant="link" size="sm">
                      <a href={proj.github} target="_blank" rel="noopener noreferrer">
                        <Github className="h-4 w-4 mr-1" />
                        {dict.code}
                      </a>
                    </Button>
                  ) : (
                    <span className="text-sm text-muted-foreground px-3">{dict.no_code}</span>
                  )}
                  {proj.demo ? (
                    <Button asChild size="sm">
                      <a href={proj.demo} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-1" />
                        {dict.demo}
                      </a>
                    </Button>
                  ) : (
                    <span className="text-sm text-muted-foreground px-3">{dict.no_demo}</span>
                  )}
                </CardFooter>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  </section>
);
