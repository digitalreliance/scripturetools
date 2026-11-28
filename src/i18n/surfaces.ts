import { ABOUT_HREF, HOME_HREF, OFFLINE_HREF, SOURCES_HREF, studyHref, TRANSLATIONS_HREF } from "@/lib/routes";
import { liveStudies } from "@/studies/registry";
import { BOOK_NAMES } from "./books";
import { CATALOGUES, catalogueMessages, catalogueSource } from "./catalogue";
import type { Locale } from "./config";
import { HOME_MESSAGES, SITE_MESSAGES, TRANSLATIONS_MESSAGES } from "./messages";
import type { Messages } from "./types";

/**
 * Every part of the site with words to translate (a "surface"), and its
 * messages in each language. The Translations page, `npm run i18n` and the
 * translations test all read this list.
 *
 * A surface whose words are still written in its components has no `source`
 * yet: it is English only. Translating it means moving its English into
 * messages (`source`), writing each language's (`translations`), and, for a
 * page, adding its route under src/app/<locale>/ (docs/TRANSLATING.md).
 */

export type SurfaceGroup = "pages" | "site" | "studies";

/** The surfaces the Translations page names in its own messages (`surfaces.<id>`). */
export type NamedSurfaceId =
  | "index"
  | "about"
  | "sources"
  | "translations"
  | "offline"
  | "notFound"
  | "site"
  | "catalogue"
  | "books"
  | "search"
  | "studyFrame"
  | "deviceGate";

export interface Surface {
  /** "index", or "study/<slug>" for a study. */
  id: string;
  group: SurfaceGroup;
  /** The study's slug, for a study. */
  slug?: string;
  /** Its page, in English, if it is one. */
  path?: string;
  /** Where its words live today: where a translator starts. */
  files: string;
  /** The English messages, once they have been moved out of the components. */
  source?: () => Messages;
  /** Each language's messages. */
  translations?: Partial<Record<Locale, () => Messages>>;
  /**
   * A translation may leave keys out, and those show in English (the
   * catalogue: a study added in English is listed in English until it is
   * translated). Elsewhere every key is required.
   */
  partial?: boolean;
}

/** Messages by language, as surfaces want them: English separate, each translation a getter. */
function translated<T extends object>(messages: { en: T } & Partial<Record<Locale, unknown>>): Pick<Surface, "source" | "translations"> {
  const { en, ...others } = messages;
  return {
    source: () => en as unknown as Messages,
    translations: Object.fromEntries(
      Object.entries(others).map(([locale, m]) => [locale, () => m as Messages]),
    ) as Partial<Record<Locale, () => Messages>>,
  };
}

/**
 * The studies whose words have moved into messages, by slug. A study's
 * translation adds a line here: its English and its translations, usually
 * from src/studies/<slug>/i18n/.
 */
export const STUDY_MESSAGES: Readonly<Record<string, { en: Messages } & Partial<Record<Locale, Messages>>>> = {};

const PAGES: readonly Surface[] = [
  { id: "index", group: "pages", path: HOME_HREF, files: "src/components/hub", ...translated(HOME_MESSAGES) },
  { id: "about", group: "pages", path: ABOUT_HREF, files: "src/components/about" },
  { id: "sources", group: "pages", path: SOURCES_HREF, files: "src/components/sources" },
  {
    id: "translations",
    group: "pages",
    path: TRANSLATIONS_HREF,
    files: "src/components/translations",
    ...translated(TRANSLATIONS_MESSAGES),
  },
  { id: "offline", group: "pages", path: OFFLINE_HREF, files: "src/app/offline" },
  { id: "notFound", group: "pages", files: "src/app/not-found.tsx" },
];

const SITE_WIDE: readonly Surface[] = [
  { id: "site", group: "site", files: "src/components/hub/SiteNav.tsx, SiteFooter.tsx", ...translated(SITE_MESSAGES) },
  {
    id: "catalogue",
    group: "site",
    files: "src/studies/registry.ts",
    source: () => catalogueSource(),
    translations: Object.fromEntries(
      Object.entries(CATALOGUES).map(([locale, catalogue]) => [locale, () => catalogueMessages(catalogue!)]),
    ),
    partial: true,
  },
  {
    id: "books",
    group: "site",
    files: "src/i18n/books",
    ...translated(BOOK_NAMES),
  },
  { id: "search", group: "site", files: "src/components/command" },
  { id: "studyFrame", group: "site", files: "src/components/shell" },
  { id: "deviceGate", group: "site", files: "src/components/device" },
];

/** Every surface, in the Translations page's order: pages, then the site-wide parts, then each live study. */
export function surfaces(): Surface[] {
  const studies: Surface[] = liveStudies().map((study) => {
    const messages = STUDY_MESSAGES[study.slug];
    return {
      id: `study/${study.slug}`,
      group: "studies",
      slug: study.slug,
      path: studyHref(study.slug),
      files: `src/studies/${study.slug}`,
      ...(messages ? translated(messages) : {}),
    };
  });
  return [...PAGES, ...SITE_WIDE, ...studies];
}
