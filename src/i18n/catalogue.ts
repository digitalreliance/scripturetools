import { CATEGORIES, STUDIES, type Category, type CategoryId, type Study } from "@/studies/registry";
import type { Locale } from "./config";
import { es } from "./messages/catalogue/es";
import type { Messages } from "./types";

/**
 * The catalogue's words in every language: each category's title, tab and
 * description, and each study's title, summary and facts, as the index, the
 * Sources page and search show them.
 *
 * English is the registry itself (src/studies/registry.ts). A translation
 * names every category, but only the studies translated so far: a study added
 * in English needs nothing here, and shows in English, marked as such, until
 * it is translated (docs/TRANSLATING.md).
 */

export interface CategoryText {
  title: string;
  tab: string;
  description: string;
}

export interface StudyText {
  title: string;
  summary: string;
  /** The registry's `facts`, in the same order. */
  facts?: readonly { label: string; value: string }[];
}

export interface CatalogueTranslation {
  categories: Readonly<Record<CategoryId, CategoryText>>;
  studies: Readonly<Partial<Record<string, StudyText>>>;
}

/** Every language's catalogue but English's, which is the registry. A new language adds its file here. */
export const CATALOGUES: Readonly<Partial<Record<Locale, CatalogueTranslation>>> = { es };

/** The English catalogue as messages, read from the registry: the source every translation is checked against. */
export function catalogueSource(studies: readonly Study[] = STUDIES): Messages {
  return {
    categories: Object.fromEntries(
      CATEGORIES.map((c) => [c.id, { title: c.title, tab: c.tab, description: c.description }]),
    ),
    studies: Object.fromEntries(studies.map((s) => [s.slug, studyMessages(textOf(s))])),
  };
}

/** A translation as messages, in the same shape as `catalogueSource`. */
export function catalogueMessages(catalogue: CatalogueTranslation): Messages {
  return {
    categories: Object.fromEntries(
      Object.entries(catalogue.categories).map(([id, c]) => [id, { title: c.title, tab: c.tab, description: c.description }]),
    ),
    studies: Object.fromEntries(
      Object.entries(catalogue.studies).flatMap(([slug, text]) => (text ? [[slug, studyMessages(text)]] : [])),
    ),
  };
}

function textOf(study: Study): StudyText {
  return {
    title: study.title,
    summary: study.summary,
    ...(study.facts ? { facts: study.facts.map(([label, value]) => ({ label, value })) } : {}),
  };
}

function studyMessages(text: StudyText): Messages {
  return {
    title: text.title,
    summary: text.summary,
    ...(text.facts ? { facts: Object.fromEntries(text.facts.map((f, i) => [String(i), { label: f.label, value: f.value }])) } : {}),
  };
}

/** A study as a page in `locale` lists it, and whether its words are translated (if not, they are English). */
export interface LocalizedStudy extends Study {
  translated: boolean;
}

export function localizeStudy(study: Study, locale: Locale): LocalizedStudy {
  const text = locale === "en" ? undefined : CATALOGUES[locale]?.studies[study.slug];
  if (!text) return { ...study, translated: locale === "en" };
  return {
    ...study,
    title: text.title,
    summary: text.summary,
    facts: study.facts?.map(([label, value], i) => [text.facts?.[i]?.label ?? label, text.facts?.[i]?.value ?? value] as const),
    translated: true,
  };
}

export function localizeCategory(category: Category, locale: Locale): Category {
  const text = locale === "en" ? undefined : CATALOGUES[locale]?.categories[category.id];
  return text ? { ...category, ...text } : category;
}
