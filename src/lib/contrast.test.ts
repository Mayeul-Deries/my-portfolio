import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Reads the real tokens, so a palette change that breaks readability fails the build.
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

const tokens = (selector: ":root" | ".dark") => {
  const block = css.split(`\n${selector} {`)[1]?.split("}")[0] ?? "";
  return Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{6});/gi)].map((m) => [m[1], m[2]]));
};

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// [text, background]
const pairs = [
  ["foreground", "background"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],
  ["secondary-foreground", "secondary"],
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["muted-foreground", "muted"],
  ["accent-foreground", "accent"],
  ["highlight-foreground", "highlight"],
  ["primary-foreground", "primary"],
  ["primary-foreground", "primary-hover"],
  ["primary", "background"],
  ["primary", "card"],
  ["info", "background"],
  ["success", "background"],
  ["warning", "background"],
  ["destructive", "background"],
  ["destructive", "card"],
  ["background", "destructive"],
  ["foreground", "card"],
  ["foreground", "secondary"],
  ["foreground", "accent"], // featured card
  ["foreground", "marker"], // hero title over the hand-drawn stroke
  ["foreground", "selection"],
  ["muted-foreground", "secondary"],
  ["muted-foreground", "accent"],
  ["muted-foreground", "popover"],
  ["accent-ink", "background"],
  ["accent-ink", "card"],
  ["accent-ink", "secondary"],
  ["accent-ink", "accent"],
  ["info", "card"],
  ["success", "card"],
  ["warning", "card"],
  ["destructive", "popover"],
];

describe.each([":root", ".dark"] as const)("%s text contrast", (selector) => {
  const theme = tokens(selector);

  it.each(pairs)("%s on %s is at least 4.5:1", (fg, bg) => {
    expect(ratio(theme[fg], theme[bg])).toBeGreaterThanOrEqual(4.5);
  });
});

// WCAG 1.4.11: field borders, focus ring, button shapes and switch parts must be at least 3:1. [part, against]
const uiPairs = [
  ["input", "background"],
  ["input", "card"], // also the unchecked switch track, and its thumb
  ["ring", "background"],
  ["ring", "card"],
  ["ring", "secondary"],
  ["ring", "accent"],
  ["primary", "background"],
  ["accent-ink", "card"], // checked switch track and its thumb, featured card border
  ["highlight-foreground", "highlight"], // focus ring inside the accent card
];

describe.each([":root", ".dark"] as const)("%s UI contrast", (selector) => {
  const theme = tokens(selector);

  it.each(uiPairs)("%s against %s is at least 3:1", (part, against) => {
    expect(ratio(theme[part], theme[against])).toBeGreaterThanOrEqual(3);
  });

  // The stroke is a data URL, which cannot read a CSS variable.
  it("draws the marker with the --marker colour", () => {
    expect(css.split(`\n${selector} {`)[1].split("}")[0]).toContain(`fill='%23${theme.marker.slice(1)}'`);
  });
});

// The scrolled header is see-through: check its text over the worst things that can pass behind, black and white.
describe.each([":root", ".dark"] as const)("%s scrolled header contrast", (selector) => {
  const theme = tokens(selector);
  const percent = (rule: RegExp) => Number(css.match(rule)?.[1]) / 100;
  const fill = percent(/var\(--background\) (\d+)%, transparent/);
  const strong = percent(/var\(--foreground\) (\d+)%, var\(--background\)/);
  const mix = (a: string, b: string, p: number) =>
    "#" +
    [1, 3, 5]
      .map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * p + parseInt(b.slice(i, i + 2), 16) * (1 - p)))
      .map((c) => c.toString(16).padStart(2, "0"))
      .join("");

  it.each(["#000000", "#ffffff"])("keeps link and title text at 4.5:1 over %s", (behind) => {
    const bar = mix(theme.background, behind, fill);
    expect(ratio(mix(theme.foreground, theme.background, strong), bar)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(theme.foreground, bar)).toBeGreaterThanOrEqual(4.5);
  });
});
