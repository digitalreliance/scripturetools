import type { TranslationId } from "@/lib/bible/types";

/**
 * The languages Scripture Tools can be read in. English is the source: every
 * page and study is written in English first, and translated as a separate
 * step (docs/TRANSLATING.md). A page in another language lives under its code:
 * /es, /es/translations, /es/studies/<slug>.
 *
 * To add a language: add its code here and to LOCALE_INFO, write its book
 * names (src/i18n/books), install its Bible (scripts/data), and translate the
 * site-wide surfaces before any page. The Translations page lists it at once.
 */
export const LOCALES = ["en", "es"] as const;

export type Locale = (typeof LOCALES)[number];

/** The source language, served without a prefix. */
export const DEFAULT_LOCALE: Locale = "en";

export interface LocaleInfo {
  /** The language's name in itself, as a reader looks for it: "Español". */
  name: string;
  /** Its name in English, for the English pages and the docs: "Spanish". */
  englishName: string;
  /** BCP 47 tag for `lang`, `hreflang` and Intl: "es". */
  tag: string;
  /** Open Graph locale: "es_ES". */
  ogLocale: string;
  /** The Bible every page in this language quotes (src/lib/bible/translations.ts). */
  bible: TranslationId;
  /**
   * The language menu's own words, in this language. They live here, not in
   * a catalogue, so the menu can speak the reader's language on every page,
   * translated or not, without loading anything.
   */
  menu: {
    /** The menu's name, for its button: "Language". */
    label: string;
    /** Beside a language this page isn't in yet. */
    notYet: string;
    /** The way to the Translations page. */
    help: string;
    /** After the help link: what it shows. */
    helpHint: string;
  };
}

export const LOCALE_INFO: Readonly<Record<Locale, LocaleInfo>> = {
  en: {
    name: "English",
    englishName: "English",
    tag: "en",
    ogLocale: "en_US",
    bible: "KJV",
    menu: {
      label: "Language",
      notYet: "Not translated yet",
      help: "Translations",
      helpHint: "Which pages are in which language, and how to help",
    },
  },
  es: {
    name: "Español",
    englishName: "Spanish",
    tag: "es",
    ogLocale: "es_ES",
    bible: "RV1909",
    menu: {
      label: "Idioma",
      notYet: "Aún no traducida",
      help: "Traducciones",
      helpHint: "Qué páginas están en cada idioma, y cómo ayudar",
    },
  },
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** The Bible a page in `locale` quotes: the KJV in English, the Reina-Valera 1909 in Spanish. */
export function localeBible(locale: Locale): TranslationId {
  return LOCALE_INFO[locale].bible;
}

/** Every language but English: the ones that are translated into. */
export const TARGET_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE) as Exclude<Locale, "en">[];
