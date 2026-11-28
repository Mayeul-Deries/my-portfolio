"use client";

import { useLayoutEffect, useOptimistic, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FR, US } from "country-flag-icons/react/3x2";
import { localePath, type Locale } from "@/lib/i18n";

const flagClass = (visible: boolean) =>
  `h-[1rem] w-[1rem] transition-all duration-300 ${visible ? "rotate-0 scale-100" : "rotate-90 scale-0"}`;

// Shows the current language's flag; clicking switches to the other one.
export const LanguageChanger = ({ lang, label }: { lang: Locale; label: string }) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  // Flips the flag immediately, then settles on the real locale once the new page has loaded.
  const [shown, setShown] = useOptimistic(lang);
  const target = lang === "fr" ? "en" : "fr";

  // The root layout re-renders <html> with the new lang and drops the "dark" class; restore it before paint.
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", localStorage.getItem("theme") !== "light");
  }, [lang]);

  return (
    <Link
      href={localePath(target)}
      aria-label={label}
      aria-disabled={isPending}
      className="relative inline-flex items-center justify-center h-4 w-8"
      onClick={(e) => {
        e.preventDefault();
        if (isPending) return; // ignore extra clicks while the switch is in flight
        startTransition(() => {
          setShown(target);
          router.push(localePath(target), { scroll: false });
        });
      }}
    >
      <FR className={flagClass(shown === "fr")} />
      <US className={`absolute ${flagClass(shown === "en")}`} />
    </Link>
  );
};
