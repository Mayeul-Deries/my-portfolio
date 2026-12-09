import type { Metadata } from "next";
import Link from "next/link";
import { ThemeScript } from "@/components/customs/ThemeScript";
import { fontVariables } from "@/lib/fonts";
import { signOut } from "./actions";
import "../globals.css";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const links = [
  { href: "/admin/projects", label: "Projets" },
  { href: "/admin/experiences", label: "Expériences" },
  { href: "/admin/services", label: "Offres" },
  { href: "/admin/testimonials", label: "Témoignages" },
  { href: "/admin/faq", label: "FAQ" },
  { href: "/admin/profile", label: "Profil" },
  { href: "/admin/leads", label: "Demandes" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: ThemeScript sets the class before React hydrates.
    <html lang="fr" className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <header className="border-b">
          <nav aria-label="Admin" className="mx-auto flex max-w-4xl flex-wrap items-center gap-4 px-6 py-4 text-sm">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="font-medium hover:text-primary">
                {l.label}
              </Link>
            ))}
            {/* Plain link: the site is another root layout (full reload anyway), and <Link> RSC-fetches the rewritten "/", which 404s. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="font-medium hover:text-primary">
              Voir le site
            </a>
            <form action={signOut} className="ml-auto">
              <button type="submit" className="text-muted-foreground hover:text-foreground">
                Déconnexion
              </button>
            </form>
          </nav>
        </header>
        <main className="mx-auto max-w-4xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
