import Link from "next/link";
import { ChevronRight, ExternalLink, FileText, LogOut, User } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { cn } from "@/lib/utils";
import { signOut } from "../actions";
import { Panel, rowLink } from "../_components/Panel";

// Mobile target of the "Réglages" tab; on desktop the same links sit in the sidebar.
export default async function Settings() {
  await requireAdmin();
  const pages = [
    { href: "/admin/profile", label: "Profil", icon: User },
    { href: "/admin/legal", label: "Mentions légales", icon: FileText },
  ];

  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="text-[1.75rem] font-bold lg:text-4xl">Réglages</h1>
      <Panel>
        <ul className="divide-y">
          {pages.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className={cn(rowLink, "min-h-14")}>
                <Icon aria-hidden="true" className="size-5 text-muted-foreground" />
                <span className="flex-1 font-semibold">{label}</span>
                <ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" />
              </Link>
            </li>
          ))}
          <li>
            {/* Plain link: the public site is another root layout. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className={cn(rowLink, "min-h-14")}>
              <ExternalLink aria-hidden="true" className="size-5 text-muted-foreground" />
              <span className="flex-1 font-semibold">Voir le site</span>
            </a>
          </li>
          <li>
            <form action={signOut}>
              <button type="submit" className={cn(rowLink, "min-h-14 w-full cursor-pointer")}>
                <LogOut aria-hidden="true" className="size-5 text-muted-foreground" />
                <span className="font-semibold">Déconnexion</span>
              </button>
            </form>
          </li>
        </ul>
      </Panel>
    </div>
  );
}
