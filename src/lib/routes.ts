import { getBookOrThrow } from "@/lib/bible/canon";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";

/**
 * URL helpers. Keep every internal URL built here so routes can change in one
 * place.
 *
 * Reader verse anchors use the hash so chapter pages stay fully static:
 *   /read/revelation/12#v9      one verse
 *   /read/revelation/12#v9-10   a range within the chapter
 */
export function readerHref(
  book: string,
  chapter = 1,
  verse?: number,
  endVerse?: number,
): string {
  const { slug } = getBookOrThrow(book);
  const base = `/read/${slug}/${chapter}`;
  if (!verse) return base;
  return endVerse && endVerse > verse
    ? `${base}#v${verse}-${endVerse}`
    : `${base}#v${verse}`;
}

export function studyHref(slug: string): string {
  return `/studies/${slug}`;
}

/** A study's printout: the study set on pages, to print and study beside the Bible (docs/PRINTING.md). */
export function printoutHref(slug: string): string {
  return `${studyHref(slug)}/print`;
}

/** Every study's printout, in the order they make a book, and where each stands. */
export const PRINTOUTS_HREF = "/printouts";

export const HOME_HREF = "/";
/** The About page: what the project is, the principles it keeps, and how to help. */
export const ABOUT_HREF = "/about";
/** Every study's sources and licences, on one page. */
export const SOURCES_HREF = "/sources";
/** Which pages are in which language, and how to help translate. */
export const TRANSLATIONS_HREF = "/translations";
export const READER_HOME_HREF = "/read";

/** What the service worker shows, offline, in place of a page it hasn't kept. */
export const OFFLINE_HREF = "/offline";

/**
 * The same page in another language. English, the source, has no prefix;
 * every other language has its code: "/" → "/es", "/translations#help" →
 * "/es/translations#help". Pass the English path. Whether the page exists in
 * that language is `hasPage` (src/i18n/pages.ts).
 */
export function localizedHref(path: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE) return path;
  const hashAt = path.indexOf("#");
  const [pathname, hash] = hashAt < 0 ? [path, ""] : [path.slice(0, hashAt), path.slice(hashAt)];
  return `/${locale}${pathname === "/" ? "" : pathname}${hash}`;
}

/**
 * The language of a URL path, and the page it is in English:
 * "/es/translations" → { locale: "es", path: "/translations" }, "/about" → { locale: "en", path: "/about" }.
 */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const match = /^\/([a-z]{2,3})(?=\/|$)(.*)$/.exec(pathname);
  if (match && isLocale(match[1]) && match[1] !== DEFAULT_LOCALE) {
    return { locale: match[1], path: match[2] || "/" };
  }
  return { locale: DEFAULT_LOCALE, path: pathname };
}
