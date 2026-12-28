import type { Metadata, Viewport } from "next";
import { ThemeScript } from "@/components/customs/ThemeScript";
import { fontVariables } from "@/lib/fonts";
import { AdminShell } from "./_components/AdminShell";
import { unreadCount } from "./_components/data";
import "../globals.css";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

// "cover" makes env(safe-area-inset-*) non-zero on iOS.
export const viewport: Viewport = { viewportFit: "cover" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const unread = await unreadCount();
  return (
    // suppressHydrationWarning: ThemeScript sets the class before React hydrates.
    <html lang="fr" className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <AdminShell unread={unread}>{children}</AdminShell>
      </body>
    </html>
  );
}
