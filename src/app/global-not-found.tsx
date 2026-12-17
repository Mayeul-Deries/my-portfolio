import type { Metadata } from "next";
import { NotFound } from "@/components/brand/NotFound";
import { ThemeScript } from "@/components/customs/ThemeScript";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = { title: "Page introuvable | Mayeul Deries" };

// Unknown URLs. Bypasses both root layouts, so it is a full document.
export default function GlobalNotFound() {
  return (
    // suppressHydrationWarning: ThemeScript sets the class before React hydrates.
    <html lang="fr" className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <NotFound />
      </body>
    </html>
  );
}
