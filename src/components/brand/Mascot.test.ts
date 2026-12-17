import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Mascot } from "./Mascot";

it("is decorative without a label and an image with one", () => {
  expect(renderToStaticMarkup(createElement(Mascot))).toMatch(/^<svg viewBox="0 0 64 64" aria-hidden="true"/);
  expect(renderToStaticMarkup(createElement(Mascot, { label: "Robot" }))).toMatch(/^<svg viewBox="0 0 64 64" role="img" aria-label="Robot" class/);
});

it("plays once on load, never loops forever and gives each instance its own hover target", () => {
  const html = renderToStaticMarkup(createElement("div", null, createElement(Mascot), createElement(Mascot)));
  expect(html).not.toContain("indefinite");

  const ids = [...html.matchAll(/<rect id="([^"]+)"/g)].map((m) => m[1]);
  expect(new Set(ids).size).toBe(2);
  for (const id of ids) {
    expect(id).toMatch(/^mascot\w+$/);
    expect(html).toContain(`begin="0s;${id}.mouseenter"`);
  }
});
