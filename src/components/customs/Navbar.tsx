"use client";

import { Briefcase, FileText, House, Mail, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { Dictionary, Locale } from "@/lib/i18n";
import { Separator } from "@/components/ui/separator";
import { ThemeChanger } from "./ThemeChanger";
import { LanguageChanger } from "./LanguageChanger";

type Props = { lang: Locale; dict: Dictionary["nav"] };

export const Navbar = ({ lang, dict }: Props) => {
  const [open, setOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const menuRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { id: "home", label: dict.home, icon: <House className="w-4 h-4" /> },
    { id: "experiences", label: dict.experiences, icon: <Briefcase className="w-4 h-4" /> },
    { id: "projects", label: dict.projects, icon: <FileText className="w-4 h-4" /> },
    { id: "contact", label: dict.contact, icon: <Mail className="w-4 h-4" /> },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (open && menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  useEffect(() => {
    const ids = ["home", "experiences", "projects", "contact"];
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      const current = ids.find((id) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        return rect && rect.top <= 100 && rect.bottom >= 100;
      });
      setActiveSection(current ?? "home");
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const controls = (
    <>
      <LanguageChanger lang={lang} label={dict.language} />
      <ThemeChanger label={dict.theme} />
    </>
  );

  return (
    <header
      className={cn(
        "fixed top-0 z-50 w-full py-3 transition-all duration-100",
        isScrolled ? "bg-background/60 backdrop-blur-md" : "bg-transparent",
      )}
    >
      <div className="container mx-auto px-4">
        <div className="hidden md:flex items-center justify-between select-none">
          <a href="#home" className="font-medium text-xl">
            Mayeul
          </a>
          <nav className="flex gap-8 font-light text-gray-600 dark:text-neutral-300">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={cn(
                  "transition-all duration-100 ease-in-out hover:scale-105",
                  activeSection === item.id ? "text-primary font-medium" : "hover:text-primary",
                )}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex gap-4 items-center justify-between">{controls}</div>
        </div>

        <div className="flex md:hidden justify-between items-center p-1">
          <a href="#home" className="font-medium text-xl">
            Mayeul
          </a>
          <button type="button" aria-label={dict.menu} aria-expanded={open} onClick={() => setOpen(!open)}>
            <Menu />
          </button>
        </div>
      </div>

      <div
        ref={menuRef}
        className={cn(
          "fixed top-0 right-0 w-4/5 h-screen overflow-hidden bg-background transition-transform duration-300 ease-in-out z-20",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex justify-end">
          <button type="button" aria-label={dict.close} onClick={() => setOpen(false)} className="m-4">
            <X />
          </button>
        </div>
        <nav className="flex flex-col gap-8 p-8 pt-2">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setOpen(false)}
              className={cn("flex gap-4 items-center justify-start", activeSection === item.id ? "text-primary" : "hover:text-primary")}
            >
              {item.icon}
              {item.label}
            </a>
          ))}
          <Separator />
          <div className="flex gap-8 justify-center items-center">{controls}</div>
        </nav>
      </div>
    </header>
  );
};
