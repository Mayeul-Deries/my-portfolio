"use client";

import { useRef } from "react";
import { Menu, X } from "lucide-react";

type Props = {
  items: { href: string; label: string }[];
  label: string;
  menu: string;
  close: string;
  children: React.ReactNode;
};

// A native modal <dialog> provides the inert background, Escape to close and focus return.
export const MobileMenu = ({ items, label, menu, close, children }: Props) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md hover:bg-accent";

  return (
    <>
      {/* Only the button is hidden on desktop: a modal inside a display:none parent would leave the page inert. */}
      <button type="button" aria-label={menu} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className={`${button} md:hidden`}>
        <Menu aria-hidden />
      </button>
      <dialog
        ref={dialog}
        aria-label={menu}
        // Same-page anchors do not navigate away, so a followed link must close the menu.
        onClick={(e) => (e.target as Element).closest("a") && dialog.current?.close()}
        className="m-0 ml-auto h-dvh max-h-none w-4/5 max-w-xs bg-background p-4 text-foreground backdrop:bg-black/50"
      >
        <form method="dialog" className="flex justify-end">
          <button aria-label={close} className={button}>
            <X aria-hidden />
          </button>
        </form>
        <nav aria-label={label}>
          <ul className="flex flex-col gap-1 py-4">
            {items.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="flex min-h-11 items-center rounded-md px-3 hover:text-primary">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center justify-between border-t pt-4">{children}</div>
      </dialog>
    </>
  );
};
