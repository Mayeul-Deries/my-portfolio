"use client";

import { useEffect } from "react";
import { currentSection } from "./currentSection";

// Writes the scroll state onto the server-rendered header as attributes, so scrolling never re-renders React.
export const HeaderState = () => {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!header) return;
    // Only the home page has a hero; sub-pages keep their server-rendered current link.
    // The FAQ has no link of its own: it counts as About.
    const sections = document.getElementById("top") ? [...document.querySelectorAll<HTMLElement>("main section[id]:not(#faq)")] : [];
    let frame = 0;

    const update = () => {
      frame = 0;
      header.toggleAttribute("data-scrolled", window.scrollY > 8);
      if (!sections.length) return;
      const id =
        window.scrollY > 8
          ? currentSection(
              sections.map((s) => ({ id: s.id, top: s.getBoundingClientRect().top })),
              window.innerHeight,
              document.documentElement.scrollHeight - window.innerHeight - window.scrollY,
              location.hash.slice(1),
            )
          : undefined;
      header.querySelectorAll<HTMLAnchorElement>("nav a").forEach((link) => {
        if (link.hash !== `#${id}`) link.removeAttribute("aria-current");
        else link.setAttribute("aria-current", "location");
      });
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    const events = ["scroll", "resize", "hashchange"] as const;
    events.forEach((e) => window.addEventListener(e, schedule, { passive: true }));
    return () => {
      cancelAnimationFrame(frame);
      events.forEach((e) => window.removeEventListener(e, schedule));
    };
  }, []);
  return null;
};
