import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { readPassage } from "@/lib/bible/server";
import { assertPrintable, SCRIPTURE_BUDGET, scriptureWords } from "../budget";
import { PrintPassage } from "../parts";
import { PrintReference } from "../Reference";

/**
 * A printout prints short passages in full and points to longer ones
 * (docs/PRINTING.md, "How much of the Bible to print").
 */

describe("the Scripture budget", () => {
  it("counts the words as printed, without markup", () => {
    expect(scriptureWords([{ t: "In the beginning <n>God</n> created" }, { t: "<j>Follow <i>thou</i> me.</j>" }])).toBe(8);
  });

  it("lets a short passage be printed in full: a psalm, a stanza of Psalm 119", () => {
    expect(() => assertPrintable(readPassage("PSA 23"), "Psalm 23")).not.toThrow();
    expect(() => assertPrintable(readPassage("PSA 119:1-8"), "Psalm 119:1–8")).not.toThrow();
    expect(renderToStaticMarkup(createElement(PrintPassage, { verses: readPassage("PSA 23") }))).toContain("The <span");
  });

  it("stops a passage too long to print in full, and names it", () => {
    expect(() => assertPrintable(readPassage("REV 12"), "Revelation 12")).toThrow(/Revelation 12 is \d+ words/);
    expect(() => renderToStaticMarkup(createElement(PrintPassage, { verses: readPassage("PSA 119:1-40") }))).toThrow(
      /The passage 119:1–119:40 is \d+ words: too long to print in full/,
    );
  });

  it("keeps a printout to a book chapter's length, not a book's", () => {
    expect(SCRIPTURE_BUDGET.passageWords).toBeLessThanOrEqual(300);
    expect(SCRIPTURE_BUDGET.printoutWords).toBeLessThan(scriptureWords(readPassage("REV 1-22")));
    expect(SCRIPTURE_BUDGET.pages).toBeLessThanOrEqual(40);
  });
});

describe("PrintReference", () => {
  const reference = (props: Parameters<typeof PrintReference>[0]) => renderToStaticMarkup(createElement(PrintReference, props));

  it("points to a passage to read in the Bible, with its length and the words that matter", () => {
    const html = reference({ reference: "EXO 25:10-22", words: "make an ark of shittim wood" });
    expect(html).toContain("Exodus 25:10–22");
    expect(html).toContain("13 verses, to read in your Bible");
    expect(html).toContain("“…make an ark of shittim wood…”");
  });

  it("stops a quotation that isn't in the passage", () => {
    expect(() => reference({ reference: "EXO 25:10-22", words: "make an ark of gopher wood" })).toThrow(/not in the King James text/);
  });
});
