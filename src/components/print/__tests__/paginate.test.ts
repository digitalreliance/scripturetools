import { describe, expect, it } from "vitest";
import { assemble, paginate, sectionPages } from "../paginate";
import { likelyPaper, margins, PAPER_IDS, pageRule, TYPE_AREA } from "../paper";

describe("paginate", () => {
  const flow = (n: number) => Array.from({ length: n }, () => ({}));

  it("fills each page in order until the next block would not fit", () => {
    expect(paginate(flow(5), [40, 40, 40, 40, 40], 100)).toEqual([[0, 1], [2, 3], [4]]);
  });

  it("never splits a block: one taller than a page has a page to itself", () => {
    expect(paginate(flow(3), [30, 150, 30], 100)).toEqual([[0], [1], [2]]);
  });

  it("starts a new page where a block asks to", () => {
    expect(paginate([{}, { breakBefore: true }, {}], [10, 10, 10], 100)).toEqual([[0], [1, 2]]);
  });

  it("keeps a heading with the block after it", () => {
    expect(paginate([{}, { keepWithNext: true }, {}], [50, 20, 40], 100)).toEqual([[0], [1, 2]]);
  });

  it("moves a chain of kept blocks together: a heading, a note that keeps with the text, the text", () => {
    expect(paginate([{}, { keepWithNext: true }, { keepWithNext: true }, {}], [50, 10, 15, 40], 100)).toEqual([[0], [1, 2, 3]]);
  });

  it("measures a block at the top of a page without the space it drops there", () => {
    // The first block takes 50 under another block, but only 40 at the top of a page: room for the second after it.
    expect(paginate(flow(3), [50, 60, 55], 100)).toEqual([[0], [1], [2]]);
    expect(paginate(flow(3), [50, 60, 55], 100, [40, 45, 55])).toEqual([[0, 1], [2]]);
  });
});

describe("assemble", () => {
  it("adds a cover and a back page, and a notes page where the count would be odd", () => {
    expect(assemble([[0], [1]]).map((p) => p.kind)).toEqual(["cover", "content", "content", "back"]);
    expect(assemble([[0]]).map((p) => p.kind)).toEqual(["cover", "content", "notes", "back"]);
    for (let n = 0; n < 6; n++) expect(assemble(Array.from({ length: n }, (_, i) => [i])).length % 2).toBe(0);
  });

  it("numbers the page each section starts on", () => {
    const pages = assemble([[0, 1], [2], [3]]);
    expect(sectionPages(pages, (b) => (b < 2 ? "a" : "b"))).toEqual({ a: 2, b: 3 });
  });
});

describe("paper", () => {
  it("fits the same type area on Letter and A4, with room to spare in print", () => {
    for (const paper of PAPER_IDS) {
      const { x, y } = margins(paper);
      expect(x).toBeGreaterThanOrEqual(15);
      expect(y).toBeGreaterThanOrEqual(15);
      expect(pageRule(paper)).toMatch(/^@page\{size:(letter|A4);margin:[\d.]+mm [\d.]+mm\}$/);
    }
    expect(TYPE_AREA).toEqual({ width: 170, height: 236 });
  });

  it("guesses Letter where Letter is the usual paper, and A4 elsewhere", () => {
    expect(likelyPaper(["en-US"])).toBe("letter");
    expect(likelyPaper(["es-MX"])).toBe("letter");
    expect(likelyPaper(["en-GB"])).toBe("a4");
    expect(likelyPaper(["es"])).toBe("a4");
    expect(likelyPaper(["not a tag", "fr-CA"])).toBe("letter");
    expect(likelyPaper([])).toBe("letter");
  });
});
