import { BOOKS, type BookId } from "@/lib/bible/canon";

/**
 * Book names in English: the source the other languages' names are
 * translated from. Read from the canon (src/lib/bible/canon.ts), never typed
 * twice.
 */
export const en = {
  names: Object.fromEntries(BOOKS.map((b) => [b.id, b.name])) as Record<BookId, string>,
  short: Object.fromEntries(BOOKS.map((b) => [b.id, b.short])) as Record<BookId, string>,
  /** One psalm: "Psalm 23", where the book is "Psalms". */
  psalm: "Psalm",
};

export type BookNames = typeof en;
