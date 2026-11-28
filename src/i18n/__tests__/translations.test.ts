import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BOOK_IDS } from "@/lib/bible/canon";
import { TRANSLATIONS } from "@/lib/bible/translations";
import { localizedHref } from "@/lib/routes";
import { getStudy } from "@/studies/registry";
import { BOOK_NAMES } from "../books";
import { DEFAULT_LOCALE, LOCALE_INFO, LOCALES, TARGET_LOCALES } from "../config";
import { lockFile, LOCKS } from "../locks";
import { TRANSLATED_PAGES } from "../pages";
import { lockFor, translationStatus } from "../status";

/**
 * Translations stay in step with the English they came from (docs/TRANSLATING.md).
 *
 * When the English of a translated page or study changes, this test lists each
 * line whose translation is now out of date. Update those lines in every
 * language, then record the new English with `npm run i18n:lock -- <locale>`.
 * `npm run i18n` shows the same report with each line's old and new English.
 */

const root = process.cwd();
const rows = translationStatus();

describe("translations", () => {
  it("are up to date with the English they came from", () => {
    const outdated = rows.flatMap(({ surface, cells }) =>
      TARGET_LOCALES.flatMap((locale) =>
        cells[locale].outdated.map(
          (line) =>
            `${locale} ${surface.id} › ${line.key}: ` +
            (line.was === undefined ? "never recorded" : `the English was ${JSON.stringify(line.was)}`) +
            `, now ${JSON.stringify(line.now)}`,
        ),
      ),
    );
    expect(
      outdated,
      "Update these translations, then run `npm run i18n:lock -- <locale>` (see docs/TRANSLATING.md).",
    ).toEqual([]);
  });

  it("keep every key, placeholder and tag of the English, and nothing more", () => {
    const problems = rows.flatMap(({ surface, cells }) =>
      TARGET_LOCALES.flatMap((locale) => cells[locale].problems.map((p) => `${locale} ${surface.id} › ${p}`)),
    );
    expect(problems).toEqual([]);
  });

  it("have a record that matches what is translated (no stale lines)", () => {
    for (const locale of TARGET_LOCALES) {
      const expected = lockFor(locale);
      const actual = LOCKS[locale] ?? {};
      // Same surfaces and keys; the texts themselves are the "up to date" test above.
      const keys = (lock: Readonly<Record<string, Readonly<Record<string, string>>>>) =>
        Object.entries(lock).flatMap(([surface, lines]) => Object.keys(lines).map((k) => `${surface} › ${k}`)).sort();
      expect(keys(actual), `Run npm run i18n:lock -- ${locale} to tidy ${lockFile(locale)}.`).toEqual(keys(expected));
    }
  });
});

describe("translated pages", () => {
  const routeFile = (locale: string, page: string) =>
    path.join(root, "src/app", locale, page === "/" ? "" : page, "page.tsx");

  it("exist in exactly the languages their messages are written in", () => {
    for (const { surface, cells } of rows) {
      if (!surface.path) continue;
      for (const locale of TARGET_LOCALES) {
        const translated = cells[locale].status !== "missing";
        const listed = (TRANSLATED_PAGES[surface.path] ?? []).includes(locale);
        expect(listed, `${surface.path} in ${locale}: TRANSLATED_PAGES (src/i18n/pages.ts)`).toBe(translated);
        expect(fs.existsSync(routeFile(locale, surface.path)), `${surface.path} in ${locale}: its route file`).toBe(translated);
      }
    }
  });

  it("list only pages and live studies that exist", () => {
    const pages = new Set(rows.flatMap(({ surface }) => (surface.path ? [surface.path] : [])));
    for (const [page, locales] of Object.entries(TRANSLATED_PAGES)) {
      expect(pages.has(page), `${page} is not a page or live study`).toBe(true);
      for (const locale of locales) expect(TARGET_LOCALES).toContain(locale);
      const slug = /^\/studies\/(.+)$/.exec(page)?.[1];
      if (slug) expect(getStudy(slug)?.status).toBe("live");
    }
  });

  it("have no route file in a language without its messages", () => {
    const files = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? files(full) : entry.name === "page.tsx" ? [full] : [];
      });
    for (const locale of TARGET_LOCALES) {
      const dir = path.join(root, "src/app", locale);
      if (!fs.existsSync(dir)) continue;
      for (const file of files(dir)) {
        const page = `/${path.relative(dir, path.dirname(file)).split(path.sep).join("/")}`.replace(/\/$/, "") || "/";
        expect(TRANSLATED_PAGES[page] ?? [], `${path.relative(root, file)} has no translation listed`).toContain(locale);
        expect(localizedHref(page, locale)).toBe(`/${locale}${page === "/" ? "" : page}`);
      }
    }
  });
});

describe("languages", () => {
  it("each have a name, a Bible, menu words and book names", () => {
    expect(LOCALES[0]).toBe(DEFAULT_LOCALE);
    for (const locale of LOCALES) {
      const info = LOCALE_INFO[locale];
      expect(info.tag).toBe(locale);
      expect(Object.values(info.menu).every(Boolean)).toBe(true);
      expect(Object.keys(BOOK_NAMES[locale].names)).toEqual([...BOOK_IDS]);
      expect(Object.keys(BOOK_NAMES[locale].short)).toEqual([...BOOK_IDS]);
      expect(fs.existsSync(path.join(root, "public/data", TRANSLATIONS[info.bible].dir, "index.json"))).toBe(true);
    }
  });
});
