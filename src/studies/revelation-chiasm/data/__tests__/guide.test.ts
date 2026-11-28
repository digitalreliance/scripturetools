import { describe, expect, it } from "vitest";
import { stripMarkup } from "@/lib/bible/markup";
import { readPassage } from "@/lib/bible/server";
import { CENTER_LEVEL, LEVELS, getLevel } from "../chiasm";
import { QUOTES, SHARED_WORDS } from "../guide";

/** A verse's words of Christ (its <j> spans), markup removed. */
function wordsOfChrist(raw: string): string[] {
  return [...raw.matchAll(/<j>(.*?)<\/j>/g)].map((m) => stripMarkup(m[1]));
}

describe("the About's quotations", () => {
  for (const [name, quote] of Object.entries(QUOTES)) {
    it(`quotes ${quote.ref} exactly (${name})`, () => {
      const [verse] = readPassage(quote.ref);
      expect(stripMarkup(verse.t)).toContain(quote.text);
      const inRed = wordsOfChrist(verse.t).some((span) => span.includes(quote.text));
      expect(inRed, "red letter only, and always, for words of Christ").toBe("christ" in quote && quote.christ);
    });
  }

  it("quotes the outermost pair and the centre from their own passages", () => {
    const outer = LEVELS[0];
    expect(outer.first.ref).toBe(QUOTES.opening.ref);
    expect(outer.second.ref).toBe(QUOTES.closing.ref);
    expect(CENTER_LEVEL.first.ref).toBe(QUOTES.dragon.ref);
    expect(CENTER_LEVEL.second.ref).toBe(QUOTES.salvation.ref);
  });

  it("names a pair whose halves share the quoted words", () => {
    const shared = getLevel(SHARED_WORDS);
    expect(shared?.first.ref).toBe(QUOTES.alpha.ref);
    expect(shared?.second.ref).toBe(QUOTES.alphaAgain.ref);
    expect(QUOTES.alpha.text).toBe(QUOTES.alphaAgain.text);
  });
});
