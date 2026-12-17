"use client";

import { Moon, Sun } from "lucide-react";

const toggleTheme = () => {
  // Freeze every transition except the icons' during the switch, otherwise text colors lag behind the background.
  const freeze = document.createElement("style");
  freeze.textContent = "*:not(.theme-icon){transition:none!important}";
  document.head.appendChild(freeze);

  const dark = document.documentElement.classList.toggle("dark");
  localStorage.setItem("theme", dark ? "dark" : "light");

  getComputedStyle(document.body).color; // force a style flush so the new colors apply while frozen
  setTimeout(() => freeze.remove());
};

export const ThemeChanger = ({ label }: { label: string }) => (
  <button
    type="button"
    aria-label={label}
    onClick={toggleTheme}
    className="relative flex items-center justify-center size-11 cursor-pointer select-none rounded-md"
  >
    <Sun className="theme-icon h-[1rem] w-[1rem] rotate-0 scale-100 transition-all duration-300 dark:-rotate-90 dark:scale-0" />
    <Moon className="theme-icon absolute h-[1rem] w-[1rem] rotate-90 scale-0 transition-all duration-300 dark:rotate-0 dark:scale-100" />
  </button>
);
