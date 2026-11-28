import { getBook, type BookId } from "@/lib/bible/canon";
import { formatReference, toReference } from "@/lib/bible/reference";
import type { ReferenceInput } from "@/lib/bible/types";
import type { Locale } from "../config";
import { en, type BookNames } from "./en";
import { es } from "./es";

/** Book names in every language. A new language adds its file here. */
export const BOOK_NAMES: Readonly<Record<Locale, BookNames>> = { en, es };

/** "Revelation", "Apocalipsis". */
export function bookName(id: BookId, locale: Locale): string {
  return BOOK_NAMES[locale].names[id];
}

/**
 * A reference as a reader of `locale` writes it: "Psalm 115:1", "Salmo 115:1";
 * "Revelation 12:9–10", "Apocalipsis 12:9–10". English is `formatReference`'s
 * long style; every language follows the same rules (an en dash, no chapter
 * for single-chapter books, the singular for one psalm).
 */
export function formatReferenceIn(input: ReferenceInput, locale: Locale): string {
  if (locale === "en") return formatReference(input, "long");
  const { book: id, chapter, verse, endChapter, endVerse } = toReference(input);
  const book = getBook(id)!;
  const names = BOOK_NAMES[locale];
  const name = id === "PSA" && !endChapter ? names.psalm : names.names[id];
  const single = book.chapters === 1;
  if (verse === undefined) {
    if (single) return name;
    return endChapter ? `${name} ${chapter}–${endChapter}` : `${name} ${chapter}`;
  }
  const start = single ? `${verse}` : `${chapter}:${verse}`;
  if (endChapter) return `${name} ${start}–${endChapter}:${endVerse}`;
  return endVerse ? `${name} ${start}–${endVerse}` : `${name} ${start}`;
}
