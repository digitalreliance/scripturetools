import { stripMarkup } from "@/lib/bible/markup";

/**
 * How much of the Bible a printout prints in full (docs/PRINTING.md, "How
 * much of the Bible to print"). A printout is a guide to study beside an open
 * Bible, not a copy of it: it prints the short passages a study sets side by
 * side or marks, and points to everything longer by its reference.
 *
 * - `passageWords`: one passage printed in full. About a dozen verses, or
 *   half an average chapter: Psalm 23 or a stanza of Psalm 119 fits, a whole
 *   chapter doesn't. `PrintPassage` refuses anything longer, so the build stops.
 * - `printoutWords`: every passage one printout prints in full, together:
 *   about 15 of its pages. Each printout's own test checks it.
 * - `pages`: the most a printout should come to. `PrintDocument` warns past it.
 */
export const SCRIPTURE_BUDGET = {
  passageWords: 300,
  printoutWords: 6000,
  pages: 40,
} as const;

/** The words of some verses, as printed (markup removed). */
export function scriptureWords(verses: readonly { t: string }[]): number {
  return verses.reduce((n, v) => n + stripMarkup(v.t).split(/\s+/).filter(Boolean).length, 0);
}

/**
 * Stop a passage too long to print in full, saying which and what to do
 * instead. `where` names it ("Revelation 11:18–12:3").
 */
export function assertPrintable(verses: readonly { t: string }[], where: string): void {
  const words = scriptureWords(verses);
  if (words > SCRIPTURE_BUDGET.passageWords) {
    throw new Error(
      `${where} is ${words} words: too long to print in full (at most ${SCRIPTURE_BUDGET.passageWords}). ` +
        "Point to it with PrintReference and quote the few words that matter, or print only the verses the study is about (docs/PRINTING.md).",
    );
  }
}
