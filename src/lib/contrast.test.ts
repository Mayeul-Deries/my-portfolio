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
];

// The "featured" card puts muted text on --accent in light mode only (see card.tsx).
it("muted-foreground on accent is at least 4.5:1 in light mode", () => {
  const theme = tokens(":root");
  expect(ratio(theme["muted-foreground"], theme.accent)).toBeGreaterThanOrEqual(4.5);
});

describe.each([":root", ".dark"] as const)("%s text contrast", (selector) => {
  const theme = tokens(selector);

  it.each(pairs)("%s on %s is at least 4.5:1", (fg, bg) => {
    expect(ratio(theme[fg], theme[bg])).toBeGreaterThanOrEqual(4.5);
  });
});

// WCAG 1.4.11: the border that outlines a form field must be at least 3:1 against the page.
describe.each([":root", ".dark"] as const)("%s field border contrast", (selector) => {
  it("input on background is at least 3:1", () => {
    const theme = tokens(selector);
    expect(ratio(theme.input, theme.background)).toBeGreaterThanOrEqual(3);
  });
});
