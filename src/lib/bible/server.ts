import "server-only";

import fs from "node:fs";
import path from "node:path";
import { isBookId, type BookId } from "./canon";
import { deepFreeze } from "./freeze";
import { selectPassage } from "./passage";
import { toReference } from "./reference";
import { TRANSLATIONS } from "./translations";
import type { BookText, Chapter, PassageVerse, ReferenceInput, TranslationId } from "./types";

/**
 * Server-side access to the generated Bible data in public/data: the KJV
 * (public/data/kjv) unless another translation is named, such as the
 * Reina-Valera 1909 for Spanish pages ("RV1909").
 *
 * Synchronous reads, so Server Components can call these during static
 * prerendering without Suspense or 'use cache'. Each book is read once per
 * process and cached; returned objects are frozen and shared, so copy
 * before changing anything.
 */

const DATA_DIR = path.join(process.cwd(), "public", "data");
const cache = new Map<string, BookText>();

/** A whole book, e.g. readBook("REV").chapters[11].verses[8] is Revelation 12:9. */
export function readBook(id: BookId, translation: TranslationId = "KJV"): BookText {
  const key = `${translation}/${id}`;
  let book = cache.get(key);
  if (!book) {
    if (!isBookId(id)) throw new RangeError(`Unknown book id: ${String(id)}`);
    const dir = TRANSLATIONS[translation]?.dir;
    if (!dir) throw new RangeError(`Unknown translation: ${String(translation)}`);
    const json = fs.readFileSync(path.join(DATA_DIR, dir, "books", `${id}.json`), "utf8");
    book = deepFreeze(JSON.parse(json) as BookText);
    cache.set(key, book);
  }
  return book;
}

/** One chapter (1-based). Throws RangeError if the book has no such chapter. */
export function readChapter(id: BookId, n: number, translation: TranslationId = "KJV"): Chapter {
  const chapter = Number.isInteger(n) ? readBook(id, translation).chapters[n - 1] : undefined;
  if (!chapter) throw new RangeError(`${id} has no chapter ${n}`);
  return chapter;
}

/**
 * The verses of a reference, each tagged with its chapter:
 * readPassage("REV 4:10-5:1") → [{ chapter: 4, n: 10, t }, { chapter: 4, n: 11, t }, { chapter: 5, n: 1, t }].
 * Accepts a Reference or any string `parseReference` understands; throws RangeError if invalid.
 * Every translation shares the KJV's numbering, so the same reference works in each.
 */
export function readPassage(ref: ReferenceInput, translation: TranslationId = "KJV"): PassageVerse[] {
  const reference = toReference(ref);
  return selectPassage(readBook(reference.book, translation), reference);
}
