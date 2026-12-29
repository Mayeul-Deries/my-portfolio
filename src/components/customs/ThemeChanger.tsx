"use client";

import { Moon, Sun } from "lucide-react";

const switchTheme = () => {
  // Freeze every transition except the icons' during the switch, otherwise text colors lag behind the background.
  const freeze = document.createElement("style");
  freeze.textContent = "*:not(.theme-icon),*::before,*::after{transition:none!important}";
  document.head.appendChild(freeze);

  const dark = document.documentElement.classList.toggle("dark");
  localStorage.setItem("theme", dark ? "dark" : "light");

  getComputedStyle(document.body).color; // force a style flush so the new colors apply while frozen
  setTimeout(() => freeze.remove());
};

// The whole page cross-fades as one picture (globals.css sets the timing). Each call toggles once, even when a
// quick second click skips the first fade.
const toggleTheme = (button: Element) => {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return switchTheme();
  const transition = document.startViewTransition(switchTheme);
  // The page is not hit-testable while it fades: a second click on the switch lands on <html>.
  const clickedMidFade = ({ target, clientX: x, clientY: y }: MouseEvent) => {
    const r = button.getBoundingClientRect();
    if (target === document.documentElement && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) toggleTheme(button);
  };
  document.addEventListener("click", clickedMidFade);
  transition.ready.catch(() => {}); // a skipped fade is not an error
  transition.finished.finally(() => document.removeEventListener("click", clickedMidFade));
};

export const ThemeChanger = ({ label }: { label: string }) => (
  <button
    type="button"
    aria-label={label}
    onClick={(e) => toggleTheme(e.currentTarget)}
    className="relative flex items-center justify-center size-11 cursor-pointer select-none rounded-md"
  >
    <Sun className="theme-icon h-[1rem] w-[1rem] rotate-0 scale-100 transition-all duration-300 motion-reduce:transition-none dark:-rotate-90 dark:scale-0" />
    <Moon className="theme-icon absolute h-[1rem] w-[1rem] rotate-90 scale-0 transition-all duration-300 motion-reduce:transition-none dark:rotate-0 dark:scale-100" />
  </button>
);
