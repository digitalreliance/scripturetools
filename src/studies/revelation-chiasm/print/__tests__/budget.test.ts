import { describe, expect, it } from "vitest";
import { SCRIPTURE_BUDGET, scriptureWords } from "@/components/print/budget";
import { readPassage } from "@/lib/bible/server";
import { LEVELS } from "../../data/chiasm";

/**
 * The printout prints both halves of every pair in full: 102 short passages,
 * never the whole book (docs/PRINTING.md, "How much of the Bible to print").
 */

const passages = LEVELS.flatMap((level) => [level.first, level.second]).map((member) => ({
  ref: member.ref,
  words: scriptureWords(readPassage(member.ref)),
}));

describe("Revelation's mirror's printout", () => {
  it("prints each passage within the budget for one passage", () => {
    const long = passages.filter((p) => p.words > SCRIPTURE_BUDGET.passageWords);
    expect(long).toEqual([]);
  });

  it("prints no more Scripture in full than one printout may, and well under the whole book", () => {
    const total = passages.reduce((n, p) => n + p.words, 0);
    expect(total).toBeLessThanOrEqual(SCRIPTURE_BUDGET.printoutWords);
    expect(total).toBeLessThan(scriptureWords(readPassage("REV 1-22")) / 2);
  });
});
