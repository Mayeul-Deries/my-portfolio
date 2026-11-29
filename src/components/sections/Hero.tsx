"use client";

import { useEffect, useState } from "react";
import { ArrowDown, FolderOpen, Heart, Mail } from "lucide-react";
import { easeOut, motion, AnimatePresence, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Content } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: easeOut } },
};

const blurVariants: Variants = {
  initial: { opacity: 0, y: 20, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.4, ease: easeOut } },
  exit: { opacity: 0, y: -20, filter: "blur(6px)", transition: { duration: 0.4, ease: easeOut } },
};

type Props = { dict: Dictionary["hero"]; profile: Content["profile"] };

export const Hero = ({ dict, profile }: Props) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setIndex((prev) => (prev + 1) % profile.roles.length), 2500);
    return () => clearInterval(interval);
  }, [profile.roles.length]);

  return (
    <section id="home" className="min-h-screen pt-20 sm:pt-36 flex items-center justify-center">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div className="text-center max-w-5xl mx-auto" initial="hidden" animate="visible" variants={containerVariants}>
          <div className="mb-4">
            <motion.h1 className="text-4xl sm:text-6xl font-bold mb-2" variants={itemVariants}>
              <span className="bg-gradient-to-r from-black dark:from-white/80 via-green-500 to-black dark:to-white/80 bg-[length:200%_100%] animate-shine bg-clip-text text-transparent">
                Mayeul Deries
              </span>
            </motion.h1>

            <div className="relative h-10 sm:h-14 overflow-hidden flex justify-center items-center">
              <AnimatePresence mode="wait">
                <motion.span
                  key={index}
                  variants={blurVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="absolute text-lg sm:text-xl text-muted-foreground"
                >
                  {profile.roles[index]}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <motion.p
            className="text-sm sm:text-lg text-muted-foreground mb-8 sm:mb-12 max-w-3xl mx-auto leading-relaxed"
            variants={itemVariants}
          >
            {profile.bio}
          </motion.p>

          <div className="flex flex-wrap justify-center gap-8 mb-12">
            <div>
              <h2 className="text-xl font-semibold mb-4 flex justify-center items-center gap-2">
                <motion.div whileHover={{ scale: 3, rotate: -30, x: -10 }} whileTap={{ scale: 0.95 }}>
                  <Heart className="h-5 w-5 text-red-500" />
                </motion.div>
                {dict.skills}
              </h2>
              <div className="flex flex-wrap justify-center gap-2">
                {profile.skills.map((skill) => (
                  <motion.div key={skill} whileHover={{ y: -3 }} variants={itemVariants}>
                    <Badge
                      variant="secondary"
                      className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800 transition-colors"
                    >
                      {skill}
                    </Badge>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          <motion.div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full" variants={itemVariants}>
            <Button asChild variant="pill">
              <a href="#contact">
                <Mail className="w-4 h-4" />
                {dict.contact}
              </a>
            </Button>
            <Button
              asChild
              variant="pill"
              className="bg-green-300 hover:bg-green-300/80 dark:bg-green-950 dark:text-white hover:dark:text-green-200"
            >
              <a href="#projects">
                <FolderOpen className="w-4 h-4" />
                {dict.projects}
              </a>
            </Button>
          </motion.div>
        </motion.div>

        <div className="flex items-center justify-center mt-5 sm:mt-16 lg:mt-24">
          <Button asChild variant="ghost" size="icon" aria-label={dict.scroll}>
            <a href="#experiences">
              <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}>
                <ArrowDown className="h-6 w-6" />
              </motion.div>
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
};
