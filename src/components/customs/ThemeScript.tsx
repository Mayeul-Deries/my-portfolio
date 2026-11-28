"use client";

import { useLayoutEffect } from "react";

// Dark is the default; "light" is only stored when the user picks it.
const applyTheme = () => document.documentElement.classList.toggle("dark", localStorage.getItem("theme") !== "light");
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
