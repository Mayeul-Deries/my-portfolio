import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Mascot } from "./Mascot";

it("is decorative without a label and an image with one", () => {
  expect(renderToStaticMarkup(createElement(Mascot))).toMatch(/^<svg viewBox="0 0 64 64" aria-hidden="true"/);
  expect(renderToStaticMarkup(createElement(Mascot, { label: "Robot" }))).toMatch(
    /^<svg viewBox="0 0 64 64" role="img" aria-label="Robot" class/,
  );
});

it("plays once on load: no loop, no replay", () => {
  const html = renderToStaticMarkup(createElement(Mascot));
  expect(html).not.toContain("indefinite");
  expect(html).not.toContain("mouseenter");
});
