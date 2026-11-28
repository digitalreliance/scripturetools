import type { Locale } from "../config";
import type { Translation } from "../types";
import { en as homeEn } from "./home/en";
import { es as homeEs } from "./home/es";
import { en as siteEn } from "./site/en";
import { es as siteEs } from "./site/es";
import { en as translationsEn } from "./translations/en";
import { es as translationsEs } from "./translations/es";

/**
 * Every translated surface's messages, by language. English is each one's
 * source; a language that hasn't translated a surface falls back to it (and a
 * page only exists in the languages its messages are written in: see
 * src/i18n/pages.ts). A new translation adds a line here and in surfaces.ts.
 */
type ByLocale<T> = { en: T } & Partial<Record<Exclude<Locale, "en">, Translation<T>>>;

export const SITE_MESSAGES: ByLocale<typeof siteEn> = { en: siteEn, es: siteEs };
export const HOME_MESSAGES: ByLocale<typeof homeEn> = { en: homeEn, es: homeEs };
export const TRANSLATIONS_MESSAGES: ByLocale<typeof translationsEn> = { en: translationsEn, es: translationsEs };

function pick<T>(messages: ByLocale<T>, locale: Locale): Translation<T> {
  return (messages[locale as Exclude<Locale, "en">] ?? messages.en) as Translation<T>;
}

/** The navigation, footer and Contribute menu. */
export const siteMessages = (locale: Locale) => pick(SITE_MESSAGES, locale);
/** The index page. */
export const homeMessages = (locale: Locale) => pick(HOME_MESSAGES, locale);
/** The Translations page. */
export const translationsMessages = (locale: Locale) => pick(TRANSLATIONS_MESSAGES, locale);

export type SiteMessages = Translation<typeof siteEn>;
export type HomeMessages = Translation<typeof homeEn>;
export type TranslationsMessages = Translation<typeof translationsEn>;
