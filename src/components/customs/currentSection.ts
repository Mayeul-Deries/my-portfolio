export type SectionTop = { id: string; top: number };

// The section being read is the last one whose top has passed the reading line (40% of the viewport).
// Near the end of the page the line slides down to the bottom edge, so short last sections get their turn.
// Sections sharing a row (About and FAQ on desktop) tie: the one in the URL hash wins, else the first.
// The hash section also wins while it is on screen above the line: near the end an anchor cannot reach the top.
export function currentSection(sections: SectionTop[], viewport: number, remaining: number, hash: string) {
  const line = Math.max(viewport * 0.4, viewport - remaining);
  const target = sections.find((s) => s.id === hash);
  if (target && target.top >= 0 && target.top <= line) return target.id;
  let current: SectionTop | undefined;
  for (const section of sections) {
    if (section.top > line) continue;
    const tie = current !== undefined && Math.abs(section.top - current.top) < 1;
    if (!current || (tie ? section.id === hash : section.top > current.top)) current = section;
  }
  return current?.id;
}
