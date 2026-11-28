import type { Locale } from "../config";
import es from "./es.json";

/**
 * What each translation was made from: for every translated line, the English
 * it translates, as it read when the translation was last checked. When the
 * English changes, the line no longer matches its record, and the line is
 * out of date until its translation is updated and the record locked again:
 *
 *   npm run i18n:lock -- es
 *
 * Written only by that command (scripts/i18n.ts), never by hand. A new
 * language adds its file here.
 */
export type TranslationLock = Readonly<Record<string, Readonly<Record<string, string>>>>;

export const LOCKS: Readonly<Partial<Record<Locale, TranslationLock>>> = { es };

/** Where a language's record lives, relative to the repository root. */
export const lockFile = (locale: Locale) => `src/i18n/locks/${locale}.json`;
