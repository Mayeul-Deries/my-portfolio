import { describe, expect, it } from "vitest";
import { offerSpans, splitHighlight, workSpans } from "./home";

describe("splitHighlight", () => {
  it("isolates the phrase, or gives up when the title lacks it", () => {
    expect(splitHighlight("Outils qui font gagner du temps.", "gagner du temps")).toEqual(["Outils qui font ", "gagner du temps", "."]);
    expect(splitHighlight("Un autre titre", "gagner du temps")).toBeNull();
  });
});

describe("bento spans", () => {
  it("fills every row of the work grid", () => {
    expect(workSpans(1)).toEqual([12]);
    expect(workSpans(2)).toEqual([7, 5]);
    expect(workSpans(3)).toEqual([7, 5, 12]);
    expect(workSpans(4)).toEqual([7, 5, 5, 7]);
    expect(workSpans(6)).toEqual([7, 5, 5, 7, 7, 5]);
  });

  it("widens the featured offer", () => {
    expect(offerSpans([false, true, false, false])).toEqual([5, 7, 6, 6]);
    expect(offerSpans([true, false, false])).toEqual([7, 5, 12]);
    expect(offerSpans([false])).toEqual([12]);
  });
});
