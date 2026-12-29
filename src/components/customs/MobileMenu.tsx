"use client";

import { ArrowRight, Menu, X } from "lucide-react";

type Props = {
  items: { href: string; label: string; current?: true }[];
  label: string;
  menu: string;
  children: React.ReactNode;
};

// A native popover: opens without JavaScript, closes on Escape and outside click, returns focus.
export const MobileMenu = ({ items, label, menu, children }: Props) => (
  <div className="group lg:hidden">
    <button
      type="button"
      popoverTarget="mobile-menu"
      aria-label={menu}
      className="flex size-11 cursor-pointer items-center justify-center rounded-md hover:bg-secondary"
    >
      <Menu aria-hidden className="size-5 group-has-[:popover-open]:hidden" />
      <X aria-hidden className="hidden size-5 group-has-[:popover-open]:block" />
    </button>
    <div
      id="mobile-menu"
      popover="auto"
      // Same-page anchors do not navigate away, so a followed link must close the menu.
      onClick={(e) => (e.target as Element).closest("a") && e.currentTarget.hidePopover()}
      className="inset-x-0 top-[72px] m-0 max-h-[calc(100dvh-72px)] w-full max-w-none overflow-y-auto border-y bg-background px-[clamp(14px,3vw,32px)] pb-5 pt-2 text-foreground lg:!hidden"
    >
      <nav aria-label={label}>
        <ul role="list">
          {items.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                aria-current={item.current}
                className="flex min-h-13 items-center justify-between border-b font-display text-xl font-medium tracking-[-0.02em] text-muted-foreground hover:text-foreground aria-[current]:font-bold aria-[current]:text-foreground motion-safe:transition-colors"
              >
                {item.label}
                <ArrowRight aria-hidden className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {children}
    </div>
  </div>
);
