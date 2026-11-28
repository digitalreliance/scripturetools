import { DEFAULT_LOCALE, type Locale } from "./config";

/**
 * The pages that can be read in a language besides English, by their English
 * path, and the languages each is in. Every page is in English.
 *
 * A page joins only when its translation is complete: its messages are
 * written, its route file exists under src/app/<locale>/ and the record of
 * the English it came from is locked (docs/TRANSLATING.md). The translations
 * test checks all three against this list.
 *
 * Small and free of imports, so the language menu can read it on any page.
 */
export const TRANSLATED_PAGES: Readonly<Record<string, readonly Locale[]>> = {
  "/": ["es"],
  "/translations": ["es"],
};

/** The languages a page can be read in, English first. */
export function pageLocales(path: string): Locale[] {
  return [DEFAULT_LOCALE, ...(TRANSLATED_PAGES[normalize(path)] ?? [])];
}

/** Whether a page (by its English path) exists in `locale`. */
export function hasPage(path: string, locale: Locale): boolean {
  return locale === DEFAULT_LOCALE || (TRANSLATED_PAGES[normalize(path)] ?? []).includes(locale);
}

/** "/studies/x/" and "/studies/x#view" are the page "/studies/x". */
function normalize(path: string): string {
  const pathname = path.split("#")[0];
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}
