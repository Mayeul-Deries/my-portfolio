"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  CircleHelp,
  ExternalLink,
  FileText,
  House,
  Inbox,
  LayoutGrid,
  LogOut,
  Quote,
  Route,
  Settings,
  Tag,
  User,
  type LucideIcon,
} from "lucide-react";
import { ThemeChanger } from "@/components/customs/ThemeChanger";
import { collections } from "@/lib/admin-dashboard";
import { cn } from "@/lib/utils";
import { signOut } from "../actions";

type Item = { href: string; label: string; icon: LucideIcon };

const collectionIcons = { services: Tag, projects: LayoutGrid, faqs: CircleHelp, testimonials: Quote, experiences: Route };
const contentItems: Item[] = collections.map((c) => ({ href: c.href, label: c.label, icon: collectionIcons[c.key] }));
const settingsItems: Item[] = [
  { href: "/admin/profile", label: "Profil", icon: User },
  { href: "/admin/legal", label: "Mentions légales", icon: FileText },
];

// Edit screens carry their own sticky save bar at the bottom on mobile.
const editRoute = /^\/admin\/(?:(?:services|projects|faq|testimonials|experiences)\/[^/]+|profile|legal)$/;

const within = (path: string, href: string) => (href === "/admin" ? path === href : path === href || path.startsWith(`${href}/`));

const tabs = [
  { href: "/admin", label: "Accueil", icon: House, match: ["/admin"] },
  { href: "/admin/leads", label: "Demandes", icon: Inbox, match: ["/admin/leads"] },
  { href: "/admin/content", label: "Contenu", icon: LayoutGrid, match: ["/admin/content", ...contentItems.map((i) => i.href)] },
  { href: "/admin/settings", label: "Réglages", icon: Settings, match: ["/admin/settings", ...settingsItems.map((i) => i.href)] },
];

// Where the mobile back button goes; tab roots have none.
function parent(path: string): Item | undefined {
  if (tabs.some((t) => t.href === path)) return;
  const [, , section, id] = path.split("/");
  const base = `/admin/${section}`;
  if (id) return [...contentItems, tabs[1]].find((i) => i.href === base);
  return tabs.find((t) => t.match.includes(base));
}

function Brand() {
  return (
    <Link href="/admin" className="flex min-h-11 items-center gap-2 font-display font-bold" aria-label="Admin, tableau de bord">
      <Image src="/brand/logo-mark.svg" alt="" width={24} height={24} unoptimized className="dark:hidden" />
      <Image src="/brand/logo-mark-dark.svg" alt="" width={24} height={24} unoptimized className="hidden dark:block" />
      Admin
    </Link>
  );
}

const sideLink =
  "flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-[0.9375rem] text-muted-foreground hover:bg-secondary hover:text-foreground [&_svg]:size-5 [&_svg]:shrink-0";

function Count({ unread, className }: { unread: number; className?: string }) {
  if (!unread) return null;
  return (
    <span
      className={cn(
        "grid h-5 min-w-5 place-items-center rounded-full bg-highlight px-1.5 text-xs font-bold text-highlight-foreground tabular-nums",
        className,
      )}
    >
      {unread}
      <span className="sr-only"> non lues</span>
    </span>
  );
}

export function AdminShell({ unread, children }: { unread: number; children: React.ReactNode }) {
  const path = usePathname();
  if (path === "/admin/login") return <>{children}</>;

  const editing = editRoute.test(path);
  const back = parent(path);

  const sideItem = ({ href, label, icon: Icon }: Item, badge?: React.ReactNode) => (
    <li key={href}>
      <Link
        href={href}
        aria-current={within(path, href) ? "page" : undefined}
        className={cn(
          sideLink,
          "aria-[current=page]:bg-secondary aria-[current=page]:font-semibold aria-[current=page]:text-foreground aria-[current=page]:[&_svg]:text-accent-ink",
        )}
      >
        <Icon aria-hidden="true" />
        {label}
        {badge}
      </Link>
    </li>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-card focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-3"
      >
        Aller au contenu
      </a>

      <aside className="sticky top-0 hidden h-dvh flex-col gap-1 overflow-y-auto border-r bg-card p-3 lg:flex">
        <div className="flex items-center justify-between pb-3 pl-3">
          <Brand />
          <ThemeChanger label="Changer de thème" />
        </div>
        <nav aria-label="Administration" className="flex flex-1 flex-col">
          <ul>
            {sideItem({ href: "/admin", label: "Tableau de bord", icon: House })}
            {sideItem({ href: "/admin/leads", label: "Demandes", icon: Inbox }, <Count unread={unread} className="ml-auto" />)}
          </ul>
          {[
            { title: "Contenu", items: contentItems },
            { title: "Réglages", items: settingsItems },
          ].map((group) => (
            <div key={group.title}>
              <p id={`nav-${group.title}`} className="px-3 pt-5 pb-1 text-xs font-semibold text-muted-foreground">
                {group.title}
              </p>
              <ul aria-labelledby={`nav-${group.title}`}>{group.items.map((i) => sideItem(i))}</ul>
            </div>
          ))}
          <ul className="mt-auto border-t pt-2">
            <li>
              {/* Plain link: the site is another root layout (full reload anyway), and <Link> RSC-fetches the rewritten "/", which 404s. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/" className={sideLink}>
                <ExternalLink aria-hidden="true" />
                Voir le site
              </a>
            </li>
            <li>
              <form action={signOut}>
                <button type="submit" className={cn(sideLink, "cursor-pointer")}>
                  <LogOut aria-hidden="true" />
                  Déconnexion
                </button>
              </form>
            </li>
          </ul>
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-[calc(3.75rem+env(safe-area-inset-top))] items-center justify-between gap-2 border-b bg-background pt-[env(safe-area-inset-top)] pr-2 pl-4 lg:hidden">
          {back ? (
            <Link href={back.href} className="-ml-2 flex min-h-11 items-center gap-1 rounded-md pr-3 pl-1 font-semibold">
              <ChevronLeft aria-hidden="true" className="size-5" />
              <span className="sr-only">Retour à </span>
              {back.label}
            </Link>
          ) : (
            <Brand />
          )}
          <ThemeChanger label="Changer de thème" />
        </header>

        <main
          id="main"
          className={cn(
            "mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8",
            !editing && "pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-8",
          )}
        >
          {children}
        </main>
      </div>

      {!editing && (
        <nav
          aria-label="Administration (mobile)"
          className="fixed inset-x-0 bottom-0 z-30 border-t bg-card px-1 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))] lg:hidden"
        >
          <ul className="grid grid-cols-4">
            {tabs.map(({ href, label, icon: Icon, match }) => {
              const current = match.some((m) => within(path, m));
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={current ? "page" : undefined}
                    className="relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-md text-xs text-muted-foreground aria-[current=page]:font-semibold aria-[current=page]:text-foreground aria-[current=page]:[&_svg]:text-accent-ink"
                  >
                    <Icon aria-hidden="true" className="size-5" />
                    {label}
                    {href === "/admin/leads" && <Count unread={unread} className="absolute top-1 left-[calc(50%+0.375rem)]" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
