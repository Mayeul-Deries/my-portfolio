"use client";

import { useLayoutEffect } from "react";

// The user's saved choice wins; otherwise follow the OS/browser preference.
const applyTheme = () => {
  const saved = localStorage.getItem("theme");
  const dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
};
const inline = `try{(${applyTheme})()}catch(e){}`;

// The server-rendered script applies the theme before first paint.
// Changing locale remounts the root layout, which rebuilds <html> without the class: the layout effect restores it
// before paint, and the client copy is a non-executable data block so React doesn't warn about a client-side script.
export const ThemeScript = () => {
  useLayoutEffect(() => {
    applyTheme();
  }, []);
  return (
    <script
      suppressHydrationWarning
      type={typeof window === "undefined" ? undefined : "text/plain"}
      dangerouslySetInnerHTML={{ __html: inline }}
    />
  );
};
