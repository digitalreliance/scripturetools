import { createElement, Fragment, type ReactNode } from "react";
import { LOCALE_INFO, type Locale } from "./config";

/**
 * Small helpers for messages: placeholders, plurals, numbers, dates and spans.
 * Deterministic (no time zone, no runtime locale data beyond Intl's number
 * and plural rules), so prerendering gives the same HTML everywhere.
 */

/** "{count} studies" with { count: 3 } → "3 studies". A placeholder with no value is left as written. */
export function fill(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in values ? String(values[name]) : whole));
}

/** The placeholders a message uses, for checking a translation keeps them: "{a} and {b}" → ["a", "b"]. */
export function placeholders(template: string): string[] {
  return [...template.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
}

/**
 * The form of a message for a count, by the language's plural rules:
 * plural("es", 1, { one: "Uno está disponible", other: "{n} están disponibles" }).
 * `{n}` is filled with the count, formatted for the language.
 */
export function plural(
  locale: Locale,
  n: number,
  forms: { readonly one: string; readonly other: string; readonly zero?: string },
): string {
  const form = n === 0 && forms.zero !== undefined ? forms.zero : new Intl.PluralRules(LOCALE_INFO[locale].tag).select(n) === "one" ? forms.one : forms.other;
  return fill(form, { n: formatNumber(n, locale) });
}

/** 31102 → "31,102" in English, "31.102" in Spanish. */
export function formatNumber(n: number, locale: Locale): string {
  return n.toLocaleString(LOCALE_INFO[locale].tag === "en" ? "en-US" : LOCALE_INFO[locale].tag);
}

const MONTHS: Readonly<Record<Locale, readonly string[]>> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
};

/** "2026-11-25" → "25 November 2026", "25 de noviembre de 2026". Pure string work, like `formatIsoDate`. */
export function formatDate(iso: string, locale: Locale): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) throw new Error(`Not a YYYY-MM-DD date: ${iso}`);
  const [year, month, day] = match.slice(1).map(Number);
  const name = MONTHS[locale][month - 1];
  return locale === "es" ? `${day} de ${name} de ${year}` : `${day} ${name} ${year}`;
}

/**
 * A message with spans a component renders: rich("Read <a>the guide</a>.",
 * { a: (text) => <a href="…">{text}</a> }) → ["Read ", <a>the guide</a>, "."].
 * Tags don't nest. A tag with no renderer is shown as its text.
 */
export function rich(template: string, renderers: Readonly<Record<string, (text: string) => ReactNode>>): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of template.matchAll(/<(\w+)>(.*?)<\/\1>/g)) {
    if (m.index > last) out.push(template.slice(last, m.index));
    const render = renderers[m[1]];
    // Keyed, so the array can be rendered as children.
    out.push(render ? createElement(Fragment, { key: out.length }, render(m[2])) : m[2]);
    last = m.index + m[0].length;
  }
  if (last < template.length) out.push(template.slice(last));
  return out;
}

/** The tags a message uses, for checking a translation keeps them: "<a>x</a> <b>y</b>" → ["a", "b"]. */
export function richTags(template: string): string[] {
  return [...template.matchAll(/<(\w+)>/g)].map((m) => m[1]).sort();
}

/**
 * A language's name as a reader of `locale` writes it in a sentence:
 * languageName("es", "en") → "Spanish", languageName("es", "es") → "español".
 */
export function languageName(of: Locale, locale: Locale): string {
  try {
    return new Intl.DisplayNames([LOCALE_INFO[locale].tag], { type: "language" }).of(LOCALE_INFO[of].tag) ?? LOCALE_INFO[of].englishName;
  } catch {
    return LOCALE_INFO[of].englishName;
  }
}
