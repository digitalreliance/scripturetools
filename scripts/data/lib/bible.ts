/**
 * The pipeline every installed Bible translation shares (npm run data:kjv,
 * npm run data:rv1909):
 *
 *   1. Download the translation's USFM archive into .cache/ (reused when
 *      present) and check it against its pinned SHA-256.
 *   2. Parse the 66 canonical books (scripts/data/kjv/usfm.ts).
 *   3. Validate them (scripts/data/kjv/validate.ts); any problem aborts the run.
 *   4. Write public/data/{dir}/books/{ID}.json, public/data/{dir}/index.json and
 *      the translation's generated module in src/lib/bible/generated/.
 *      Unchanged files are left untouched.
 *
 * Flags:
 *   --refresh           download again even when the archive is cached
 *   --allow-new-source  build from an archive whose SHA-256 differs from the pin
 */
import fs from "node:fs";
import path from "node:path";
import { unzipSync } from "fflate";
import { BOOK_IDS, isBookId, type BookId } from "../../../src/lib/bible/canon";
import type { BookText, KjvIndex, KjvTotals, TranslationInfo } from "../../../src/lib/bible/types";
import { KJV_SCHEMA_VERSION, buildIndex, formatBookJson, formatIndexJson } from "../kjv/emit";
import { parseUsfmBook, readUsfmBookId, type ParsedBook, type UsfmStats } from "../kjv/usfm";
import { downloadCached } from "./download";
import { formatBytes, writeFileIfChanged } from "./write";

export interface BibleBuild {
  /** The npm script, for messages: "data:kjv". */
  script: string;
  source: {
    url: string;
    sha256: string;
    /** Relative to the repository root (gitignored). */
    cacheFile: string;
    /** The file that pins `sha256`, for the message when it no longer matches. */
    pinnedIn: string;
  };
  info: Omit<TranslationInfo, "sha256">;
  /** Relative to the repository root, e.g. "public/data/kjv". */
  outDir: string;
  /** The generated module, relative to the repository root. */
  metaModule: string;
  formatMeta: (index: KjvIndex) => string;
  /** Throws, listing the problems, unless the books are complete and clean. */
  validate: (books: readonly BookText[]) => KjvTotals;
  /** Verses the source leaves empty, written to index.json. */
  emptyVerses?: readonly string[];
}

const FLAGS = new Set(["--refresh", "--allow-new-source"]);
const fmt = (n: number) => n.toLocaleString("en-US");

export async function buildBible(build: BibleBuild): Promise<void> {
  const root = process.cwd();
  if (!fs.existsSync(path.join(root, "src/lib/bible/canon.ts"))) {
    throw new Error(`Run from the repository root: npm run ${build.script}`);
  }
  const args = process.argv.slice(2);
  const unknown = args.filter((a) => !FLAGS.has(a));
  if (unknown.length) throw new Error(`Unknown flag(s): ${unknown.join(" ")}`);

  // 1. Source archive.
  const { source } = build;
  const archive = await downloadCached(source.url, path.join(root, source.cacheFile), {
    refresh: args.includes("--refresh"),
  });
  console.log(`source   ${source.url}`);
  console.log(`         ${archive.cached ? "cached" : "downloaded"}, ${formatBytes(archive.bytes.length)}, sha256 ${archive.sha256}`);
  if (archive.sha256 !== source.sha256) {
    const message =
      `The archive's SHA-256 (${archive.sha256}) differs from the pinned ${source.sha256}: ` +
      `eBible.org has republished it. Inspect the new archive, then update ${source.pinnedIn}.`;
    if (!args.includes("--allow-new-source")) throw new Error(`${message} (Or rerun with --allow-new-source.)`);
    console.warn(`warning  ${message} Continuing because of --allow-new-source.`);
  }

  // 2. Parse the canonical books; skip anything else in the archive.
  const files = unzipSync(archive.bytes, { filter: (f) => f.name.toLowerCase().endsWith(".usfm") });
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const parsed = new Map<BookId, ParsedBook>();
  const skipped: string[] = [];
  for (const name of Object.keys(files).sort()) {
    const src = decoder.decode(files[name]);
    const id = readUsfmBookId(src);
    if (!id || !isBookId(id)) {
      skipped.push(id ?? name);
      continue;
    }
    if (parsed.has(id)) throw new Error(`Two files for ${id} in the archive`);
    parsed.set(id, parseUsfmBook(src, name));
  }
  const missing = BOOK_IDS.filter((id) => !parsed.has(id));
  if (missing.length) throw new Error(`Books missing from the archive: ${missing.join(", ")}`);
  const books = BOOK_IDS.map((id) => parsed.get(id)!.book);

  // 3. Validate: throws on any problem.
  const totals = build.validate(books);

  // 4. Write.
  const booksDir = path.join(root, build.outDir, "books");
  let changed = 0;
  let bytes = 0;
  for (const book of books) {
    const json = formatBookJson(book);
    bytes += Buffer.byteLength(json);
    if (writeFileIfChanged(path.join(booksDir, `${book.id}.json`), json)) changed++;
  }
  let removed = 0;
  for (const file of fs.readdirSync(booksDir)) {
    if (file.endsWith(".json") && !isBookId(file.slice(0, -5))) {
      fs.rmSync(path.join(booksDir, file));
      removed++;
    }
  }

  // Keep generatedAt when nothing changed, so a rerun leaves git clean.
  const indexFile = path.join(root, build.outDir, "index.json");
  const previous = readJson<KjvIndex>(indexFile);
  const unchanged =
    changed === 0 &&
    removed === 0 &&
    previous?.schemaVersion === KJV_SCHEMA_VERSION &&
    previous.translation?.sha256 === archive.sha256 &&
    JSON.stringify(previous.totals) === JSON.stringify(totals);
  const generatedAt = unchanged ? previous.translation.generatedAt : new Date().toISOString();

  const index = buildIndex(books, { ...build.info, sha256: archive.sha256 }, totals, generatedAt, build.emptyVerses);
  const indexChanged = writeFileIfChanged(indexFile, formatIndexJson(index));
  const metaChanged = writeFileIfChanged(path.join(root, build.metaModule), build.formatMeta(index));

  // Summary.
  const stats = [...parsed.values()].reduce<UsfmStats>(
    (sum, { stats: s }) => {
      for (const k of Object.keys(sum) as (keyof UsfmStats)[]) sum[k] += s[k];
      return sum;
    },
    { paragraphs: 0, titles: 0, colophons: 0, acrostics: 0, notes: 0, divineNameInSupplied: 0, midVerseParagraphs: 0 },
  );
  const spans = { i: 0, j: 0, n: 0 };
  for (const book of books) {
    for (const chapter of book.chapters) {
      for (const verse of chapter.verses) {
        for (const m of verse.t.matchAll(/<([ijn])>/g)) spans[m[1] as keyof typeof spans]++;
      }
    }
  }
  if (skipped.length) console.log(`skipped  ${skipped.join(", ")}`);
  console.log(
    `valid    ${totals.books} books · ${fmt(totals.chapters)} chapters · ${fmt(totals.verses)} verses · ${fmt(totals.words)} words`,
  );
  if (build.emptyVerses?.length) console.log(`empty    ${build.emptyVerses.length} verses left empty by the source, as pinned`);
  console.log(
    `markup   <i> ${fmt(spans.i)} · <j> ${fmt(spans.j)} · <n> ${fmt(spans.n)} spans` +
      ` (${stats.divineNameInSupplied} divine names inside supplied words kept as <n>)`,
  );
  console.log(
    `extras   ${fmt(stats.paragraphs)} paragraph starts · ${stats.titles} Psalm titles · ` +
      `${stats.acrostics} acrostic headings · ${stats.colophons} colophons · ${fmt(stats.notes)} notes`,
  );
  if (stats.midVerseParagraphs) console.log(`note     ${stats.midVerseParagraphs} paragraph breaks fall mid-verse`);
  console.log(
    `wrote    ${build.outDir}/books: 66 files, ${formatBytes(bytes)} (${changed} changed${removed ? `, ${removed} removed` : ""})`,
  );
  console.log(`         ${build.outDir}/index.json (${indexChanged ? "updated" : "unchanged"})`);
  console.log(`         ${build.metaModule} (${metaChanged ? "updated" : "unchanged"})`);
}

function readJson<T>(file: string): T | undefined {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return undefined;
  }
}

/** Run a build from a script's top level, reporting failure as the script's exit code. */
export function runBibleBuild(build: BibleBuild): void {
  buildBible(build).catch((error: unknown) => {
    console.error(`\n${build.script} failed: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  });
}
