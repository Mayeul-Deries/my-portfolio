"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { Separator } from "@/components/ui/separator";
import { ThemeChanger } from "./ThemeChanger";
import { LanguageChanger } from "./LanguageChanger";

// alternateHref: the same page in the other language.
type Props = { lang: Locale; dict: Dictionary["nav"]; alternateHref: string };

export const Navbar = ({ lang, dict, alternateHref }: Props) => {
  const [open, setOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("top");
  const menuRef = useRef<HTMLDivElement>(null);

  const home = localePath(lang);
  const navItems = [
    { id: "services", label: dict.services },
    { id: "work", label: dict.work },
    { id: "process", label: dict.process },
    { id: "about", label: dict.about },
    { id: "faq", label: dict.faq },
    { id: "contact", label: dict.cta },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (open && menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  useEffect(() => {
    const ids = ["services", "work", "process", "about", "faq", "contact"];
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      const current = ids.find((id) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        return rect && rect.top <= 100 && rect.bottom >= 100;
      });
      setActiveSection(current ?? "top");
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const controls = (
    <>
      <LanguageChanger lang={lang} href={alternateHref} label={dict.language} />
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
        <div className="hidden lg:flex items-center justify-between select-none">
          <a href={home} className="font-medium text-xl">
            Mayeul
          </a>
          <nav aria-label={dict.label} className="flex gap-6 font-light text-muted-foreground">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`${home}#${item.id}`}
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

        <div className="flex lg:hidden justify-between items-center p-1">
          <a href={home} className="font-medium text-xl">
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
        <nav aria-label={dict.label} className="flex flex-col gap-8 p-8 pt-2">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`${home}#${item.id}`}
              onClick={() => setOpen(false)}
              className={cn(activeSection === item.id ? "text-primary" : "hover:text-primary")}
            >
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
