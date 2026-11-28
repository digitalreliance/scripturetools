import { DEFAULT_LOCALE, LOCALES, type Locale } from "./config";
import { placeholders, richTags } from "./format";
import { LOCKS, type TranslationLock } from "./locks";
import { surfaces, type Surface } from "./surfaces";
import type { Messages } from "./types";

/**
 * How far each surface is translated into each language, worked out from the
 * messages and the record of the English each translation was made from
 * (./locks). Nothing here is typed in by hand: a status changes when the
 * messages do.
 */

/**
 * - source: English, the original
 * - done: every line translated, each from the current English
 * - outdated: some lines were translated from English that has since changed
 * - partial: some lines aren't translated yet and show in English (the catalogue only)
 * - missing: nothing translated yet; the surface shows in English
 */
export type Status = "source" | "done" | "outdated" | "partial" | "missing";

export interface OutdatedLine {
  key: string;
  /** The English the line was translated from (undefined: never recorded). */
  was: string | undefined;
  now: string;
}

export interface Cell {
  status: Status;
  /** Lines in English. */
  total: number;
  /** Lines translated from the current English. */
  done: number;
  outdated: OutdatedLine[];
  /** Lines with no translation (they show in English). */
  missing: string[];
  /** Mistakes in the messages themselves: keys English doesn't have, placeholders or tags that differ. */
  problems: string[];
}

export interface SurfaceStatus {
  surface: Surface;
  cells: Record<Locale, Cell>;
}

/** Messages as "dotted.key" → text. */
export function flatten(messages: Messages, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(messages)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out.set(path, value);
    else for (const [k, v] of flatten(value, path)) out.set(k, v);
  }
  return out;
}

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** One surface in one language. */
export function cellStatus(surface: Surface, locale: Locale, locks: Partial<Record<Locale, TranslationLock>> = LOCKS): Cell {
  const source = surface.source ? flatten(surface.source()) : undefined;
  const total = source?.size ?? 0;
  if (locale === DEFAULT_LOCALE) return { status: "source", total, done: total, outdated: [], missing: [], problems: [] };

  const getter = surface.translations?.[locale];
  if (!source || !getter) return { status: "missing", total, done: 0, outdated: [], missing: [...(source?.keys() ?? [])], problems: [] };

  const translation = flatten(getter());
  const record = locks[locale]?.[surface.id] ?? {};
  const outdated: OutdatedLine[] = [];
  const missing: string[] = [];
  const problems: string[] = [];

  for (const [key, english] of source) {
    const text = translation.get(key);
    if (text === undefined) {
      missing.push(key);
      continue;
    }
    if (record[key] !== english) outdated.push({ key, was: record[key], now: english });
    if (!sameList(placeholders(english), placeholders(text))) problems.push(`${key}: placeholders differ from the English`);
    if (!sameList(richTags(english), richTags(text))) problems.push(`${key}: tags differ from the English`);
    if (english !== "" && text === "") problems.push(`${key}: empty`);
  }
  for (const key of translation.keys()) if (!source.has(key)) problems.push(`${key}: not in the English`);
  if (missing.length && !surface.partial) problems.push(`missing: ${missing.join(", ")}`);

  const done = total - missing.length - outdated.length;
  const status: Status = outdated.length ? "outdated" : missing.length ? (done > 0 ? "partial" : "missing") : "done";
  return { status, total, done, outdated, missing, problems };
}

/** Every surface in every language. */
export function translationStatus(locks: Partial<Record<Locale, TranslationLock>> = LOCKS): SurfaceStatus[] {
  return surfaces().map((surface) => ({
    surface,
    cells: Object.fromEntries(LOCALES.map((locale) => [locale, cellStatus(surface, locale, locks)])) as Record<Locale, Cell>,
  }));
}

/** Counts for one language: how many surfaces are translated, need an update, and so on. */
export function localeSummary(rows: readonly SurfaceStatus[], locale: Locale): Record<Status, number> & { total: number } {
  const counts = { source: 0, done: 0, outdated: 0, partial: 0, missing: 0, total: rows.length };
  for (const row of rows) counts[row.cells[locale].status]++;
  return counts;
}

/**
 * The record of what `locale`'s translations were made from, as it should be
 * now: for every translated line, the current English. `npm run i18n:lock`
 * writes it, once the translations have been brought up to date.
 */
export function lockFor(locale: Locale): Record<string, Record<string, string>> {
  const lock: Record<string, Record<string, string>> = {};
  for (const surface of surfaces()) {
    const getter = surface.translations?.[locale];
    if (!surface.source || !getter) continue;
    const source = flatten(surface.source());
    const translation = flatten(getter());
    const entries = [...source].filter(([key]) => translation.has(key)).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    if (entries.length) lock[surface.id] = Object.fromEntries(entries);
  }
  return lock;
}
