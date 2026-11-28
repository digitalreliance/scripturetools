import type { BookId } from "./canon";
import { deepFreeze } from "./freeze";
import { selectPassage } from "./passage";
import { toReference } from "./reference";
import type { BookText, PassageVerse, ReferenceInput, TranslationId } from "./types";

/**
 * Browser-side access to the generated Bible data, fetched from
 * /data/{translation}/books/{ID}.json: the KJV unless another translation is
 * named ("RV1909" for Spanish). Use these in client components for text that
 * is not known at build time; prefer `@/lib/bible/server` when it is.
 *
 * The folder names are TRANSLATIONS' in ./translations, repeated here so this
 * module stays free of the generated metadata.
 */
const DIRS: Readonly<Record<TranslationId, string>> = { KJV: "kjv", RV1909: "rv1909" };

/** Public URL of a book's JSON (also usable for <link rel="preload">). */
export function bookUrl(id: BookId, translation: TranslationId = "KJV"): string {
  return `/data/${DIRS[translation]}/books/${id}.json`;
}

/** Public URL of a KJV book's JSON. */
export function kjvBookUrl(id: BookId): string {
  return bookUrl(id, "KJV");
}

const requests = new Map<string, Promise<BookText>>();

/**
 * Fetch a whole book. Calls for the same book share one request; a failed
 * request is forgotten so the next call retries. The result is frozen.
 */
export function loadBook(id: BookId, translation: TranslationId = "KJV"): Promise<BookText> {
  const key = `${translation}/${id}`;
  let request = requests.get(key);
  if (!request) {
    request = fetch(bookUrl(id, translation)).then(async (res) => {
      if (!res.ok) throw new Error(`Could not load ${id}: HTTP ${res.status}`);
      const book = (await res.json()) as BookText;
      if (book?.id !== id) throw new Error(`Unexpected data for ${id}`);
      return deepFreeze(book);
    });
    requests.set(key, request);
    request.catch(() => requests.delete(key));
  }
  return request;
}

/**
 * The verses of a reference, each tagged with its chapter. Accepts a Reference
 * or any string `parseReference` understands; rejects with RangeError if invalid.
 */
export async function loadPassage(ref: ReferenceInput, translation: TranslationId = "KJV"): Promise<PassageVerse[]> {
  const reference = toReference(ref);
  return selectPassage(await loadBook(reference.book, translation), reference);
}
