import { Bricolage_Grotesque, IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";

// Variable font; "opsz" gives large titles the display cut used by the logo lockup.
const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz"], variable: "--font-bricolage" });
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: "400", variable: "--font-jetbrains", preload: false });

// Set on <html> in both root layouts; globals.css maps them to font-display, font-sans and font-mono.
export const fontVariables = `${display.variable} ${sans.variable} ${mono.variable}`;
