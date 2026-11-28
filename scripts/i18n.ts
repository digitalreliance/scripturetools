/**
 * npm run i18n: where every translation stands, and what to do next.
 *
 *   npm run i18n                       each part of the site in each language; lines out of date;
 *                                      a ready-to-paste prompt for each page or study not yet translated
 *   npm run i18n -- prompt <slug|path> the prompt for one study (its slug) or page (its path), every language
 *   npm run i18n:lock -- <locale>      record that <locale>'s translations match the current English
 *
 * Lock only once the translations have been brought up to date: the record is
 * what the translations test compares the English against (docs/TRANSLATING.md).
 */
import fs from "node:fs";
import path from "node:path";
import { isLocale, LOCALE_INFO, TARGET_LOCALES, type Locale } from "../src/i18n/config";
import { lockFile } from "../src/i18n/locks";
import { localeSummary, lockFor, translationStatus, type Status } from "../src/i18n/status";
import type { Surface } from "../src/i18n/surfaces";
import { getStudy } from "../src/studies/registry";

const MARK: Record<Status, string> = { source: "·", done: "✓", outdated: "!", partial: "◐", missing: "○" };

function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (command === "lock") return lock(rest);
  if (command === "prompt") return printPrompt(rest[0]);
  if (command) throw new Error(`Unknown command "${command}". Use: npm run i18n [-- prompt <slug|path> | -- lock <locale>]`);
  report();
}

function report() {
  const rows = translationStatus();
  const width = Math.max(...rows.map((r) => label(r.surface).length)) + 2;
  console.log(`${"".padEnd(width)}${TARGET_LOCALES.map((l) => l.padEnd(14)).join("")}`);
  for (const { surface, cells } of rows) {
    const columns = TARGET_LOCALES.map((locale) => {
      const cell = cells[locale];
      const count = cell.total && cell.status !== "missing" ? ` ${cell.done}/${cell.total}` : "";
      return `${MARK[cell.status]} ${cell.status}${count}`.padEnd(14);
    });
    console.log(`${label(surface).padEnd(width)}${columns.join("")}`);
  }
  console.log(`\n${Object.entries(MARK).map(([s, m]) => `${m} ${s}`).join("   ")}`);

  for (const locale of TARGET_LOCALES) {
    const summary = localeSummary(rows, locale);
    console.log(
      `\n${LOCALE_INFO[locale].englishName} (${locale}): ${summary.done} of ${summary.total} translated, ` +
        `${summary.outdated} out of date, ${summary.partial} partly translated, ${summary.missing} not started.`,
    );
    for (const { surface, cells } of rows) {
      const cell = cells[locale];
      const unrecorded = cell.outdated.filter((line) => line.was === undefined);
      if (unrecorded.length) {
        console.log(`  ! ${surface.id}: ${unrecorded.length} lines never recorded (once they're right, run npm run i18n:lock -- ${locale})`);
      }
      for (const line of cell.outdated.filter((l) => l.was !== undefined)) {
        console.log(`  ! ${surface.id} › ${line.key}`);
        console.log(`      was: ${JSON.stringify(line.was)}`);
        console.log(`      now: ${JSON.stringify(line.now)}`);
      }
      for (const problem of cell.problems) console.log(`  × ${surface.id} › ${problem}`);
    }
  }

  const untranslated = rows.filter(
    ({ surface, cells }) => surface.path && TARGET_LOCALES.some((l) => cells[l].status === "missing"),
  );
  if (untranslated.length) {
    console.log("\nPrompts for what isn't translated yet (paste one into a new session):");
    for (const { surface, cells } of untranslated) {
      const locales = TARGET_LOCALES.filter((l) => cells[l].status === "missing");
      console.log(`\n  ${prompt(surface, locales)}`);
    }
  }
}

function label(surface: Surface): string {
  return surface.slug ? `${getStudy(surface.slug)?.title ?? surface.slug} (study)` : surface.id;
}

/** The short prompt that hands a page or study to a new session for translation. */
export function prompt(surface: Surface, locales: readonly Locale[]): string {
  const languages = locales.map((l) => `${LOCALE_INFO[l].englishName} (${l})`).join(" and ");
  const what = surface.slug
    ? `the study "${getStudy(surface.slug)?.title ?? surface.slug}" (${surface.path}, code in ${surface.files})`
    : `the ${surface.id} page (${surface.path}, words in ${surface.files})`;
  return (
    `Translate ${what} into ${languages}. Follow docs/TRANSLATING.md: keep the English page exactly as it is, ` +
    `quote the Bible only from each language's installed text, then run npm run i18n:lock -- ${locales.join(" ")} and npm test.`
  );
}

function printPrompt(target: string | undefined) {
  if (!target) throw new Error("Name a study's slug or a page's path: npm run i18n -- prompt pauls-journeys");
  const rows = translationStatus();
  const row = rows.find(({ surface }) => surface.slug === target || surface.path === target || surface.id === target);
  if (!row) {
    const study = getStudy(target);
    if (study && study.status !== "live") throw new Error(`${study.title} isn't live yet: translate it once it is.`);
    throw new Error(`No page or live study "${target}". Try a slug (revelation-chiasm) or a path (/about).`);
  }
  const locales = TARGET_LOCALES.filter((l) => row.cells[l].status !== "done");
  if (!locales.length) return console.log(`${label(row.surface)} is translated into every language.`);
  console.log(prompt(row.surface, locales));
}

function lock(args: string[]) {
  const locales = args.filter((a) => isLocale(a) && a !== "en") as Locale[];
  if (!locales.length || locales.length !== args.length) {
    throw new Error(`Name the language(s) to lock: npm run i18n:lock -- ${TARGET_LOCALES.join(" ")}`);
  }
  for (const locale of locales) {
    const file = path.join(process.cwd(), lockFile(locale));
    const content = `${JSON.stringify(lockFor(locale), null, 2)}\n`;
    const before = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
    fs.writeFileSync(file, content);
    const lines = Object.values(lockFor(locale)).reduce((n, s) => n + Object.keys(s).length, 0);
    console.log(`${lockFile(locale)}: ${lines} lines recorded (${before === content ? "unchanged" : "updated"})`);
  }
}

try {
  main();
} catch (error) {
  console.error(`\ni18n: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
