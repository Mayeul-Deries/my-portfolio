"use client";

import type { MouseEvent } from "react";
import { MessageCircle } from "lucide-react";

type Props = { reversedPhone: string; label: string; className: string };

export const WhatsAppLink = ({ reversedPhone, label, className }: Props) => {
  // Runs before the browser follows the link, so the real number is only built on click (middle click included).
  const reveal = (e: MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.href = "https://wa.me/" + [...reversedPhone].reverse().join("");
  };

  return (
    <a href="https://wa.me/" target="_blank" rel="noopener noreferrer" className={className} onClick={reveal} onAuxClick={reveal}>
      <MessageCircle aria-hidden="true" />
      {label}
    </a>
  );
};
