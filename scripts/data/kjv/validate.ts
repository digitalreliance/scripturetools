import { BOOKS, TOTAL_CHAPTERS, type BookId } from "../../../src/lib/bible/canon";
import { stripMarkup, validateMarkup } from "../../../src/lib/bible/markup";
import type { BookText, KjvTotals } from "../../../src/lib/bible/types";

/** Verses in the standard KJV versification. */
export const EXPECTED_VERSES = 31_102;

/** Whitespace-delimited tokens of the plain text that contain a letter or digit. */
export function countWords(t: string): number {
  let n = 0;
  for (const token of stripMarkup(t).split(" ")) if (/[\p{L}\p{N}]/u.test(token)) n++;
  return n;
}

/** What a translation other than the KJV may differ in, and how it is checked. */
export interface BibleValidation {
  /** Name used in messages, e.g. "RV1909". */
  name: string;
  /**
   * Verses the source leaves empty, as "NUM 12:16". Some translations number
   * verses differently from the KJV; a source fitted to the KJV's numbering
   * leaves these slots blank. Pinned so a changed source fails loudly.
   */
  emptyVerses?: readonly string[];
  /** Verses per chapter the translation must match exactly (the KJV's, for a source fitted to its numbering). */
  verseCounts?: Readonly<Record<BookId, readonly number[]>>;
}

/**
 * Throw, listing the problems, unless `books` is the complete, clean KJV:
 * the 66 books of canon.ts in order with its chapter counts, 1,189 chapters,
 * exactly 31,102 contiguous verses, no empty verse, no leftover USFM, and
 * balanced, grammatical markup everywhere. Returns the totals.
 */
export function validateKjv(books: readonly BookText[]): KjvTotals {
  return validateBible(books, { name: "KJV" });
}

/**
 * The same checks for any translation in the 66-book canon. A verse may be
 * empty only where `emptyVerses` lists it, and every listed verse must be
 * empty. With `verseCounts`, each chapter must have exactly that many verses.
 */
export function validateBible(books: readonly BookText[], options: BibleValidation): KjvTotals {
  const problems: string[] = [];
  const problem = (message: string) => problems.push(message);
  const allowedEmpty = new Set(options.emptyVerses ?? []);
  const seenEmpty = new Set<string>();

  const checkPlain = (text: string, at: string) => {
    if (text.includes("\\")) problem(`${at}: leftover backslash marker`);
    if (/[|¶]|strong=/.test(text)) problem(`${at}: leftover USFM residue`);
    if (/\s\s|^\s|\s$|[\t\n\r]/.test(text)) problem(`${at}: whitespace not collapsed`);
  };
  const checkMarked = (text: string, at: string, mayBeEmpty = false) => {
    if (!stripMarkup(text).trim()) {
      if (mayBeEmpty) {
        seenEmpty.add(at);
        if (text !== "") problem(`${at}: an empty verse must be ""`);
        return;
      }
      problem(`${at}: empty`);
    }
    const markupProblem = validateMarkup(text);
    if (markupProblem) problem(`${at}: ${markupProblem}`);
    if (/<[ijn]> | <\/[ijn]>/.test(text)) problem(`${at}: space just inside a tag`);
    checkPlain(text, at);
  };

  if (books.length !== BOOKS.length) problem(`expected ${BOOKS.length} books, got ${books.length}`);

  let chapters = 0;
  let verses = 0;
  let words = 0;
  BOOKS.forEach((meta, i) => {
    const book = books[i];
    if (!book) return;
    if (book.id !== meta.id) {
      problem(`book ${i + 1} is ${book.id}; canon.ts expects ${meta.id}`);
      return;
    }
    if (book.chapters.length !== meta.chapters) {
      problem(`${meta.id}: ${book.chapters.length} chapters; canon.ts says ${meta.chapters}`);
    }
    book.chapters.forEach((chapter, ci) => {
      chapters++;
      const where = `${meta.id} ${chapter.n}`;
      if (chapter.n !== ci + 1) problem(`${where}: chapter out of order`);
      if (!chapter.verses.length) problem(`${where}: no verses`);
      const expected = options.verseCounts?.[meta.id]?.[ci];
      if (expected !== undefined && chapter.verses.length !== expected) {
        problem(`${where}: ${chapter.verses.length} verses; expected ${expected}`);
      }
      if (chapter.title !== undefined) checkMarked(chapter.title, `${where} title`);
      if (chapter.colophon !== undefined) checkMarked(chapter.colophon, `${where} colophon`);
      chapter.verses.forEach((verse, vi) => {
        verses++;
        const at = `${where}:${verse.n}`;
        if (verse.n !== vi + 1) problem(`${at}: verse out of order`);
        checkMarked(verse.t, at, allowedEmpty.has(at));
        words += countWords(verse.t);
        if (verse.p !== undefined && verse.p !== 1) problem(`${at}: p must be 1 when present`);
        if (verse.h !== undefined && !/^[A-Z]+$/.test(verse.h)) problem(`${at}: bad heading "${verse.h}"`);
        for (const note of verse.notes ?? []) {
          if (!note) problem(`${at}: empty note`);
          checkPlain(note, `${at} note`);
        }
      });
    });
  });

  if (chapters !== TOTAL_CHAPTERS) problem(`expected ${TOTAL_CHAPTERS} chapters, got ${chapters}`);
  if (verses !== EXPECTED_VERSES) problem(`expected ${EXPECTED_VERSES} verses, got ${verses}`);
  for (const at of allowedEmpty) if (!seenEmpty.has(at)) problem(`${at}: listed as empty, but it has text`);

  if (problems.length) {
    const shown = problems.slice(0, 40).join("\n  ");
    const more = problems.length > 40 ? `\n  …and ${problems.length - 40} more` : "";
    throw new Error(`${options.name} validation failed (${problems.length} problems):\n  ${shown}${more}`);
  }
  return { books: books.length, chapters, verses, words };
}
