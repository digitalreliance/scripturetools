/**
 * npm run printouts: where every study's printout stands, and what to do next.
 *
 *   npm run printouts                   each live study's printout, ready, needing a look or not made yet;
 *                                       a ready-to-paste prompt for each that isn't ready
 *   npm run printouts -- prompt <slug>  the prompt for one study's printout
 *
 * The same status is on the Printouts page (/printouts). See docs/PRINTING.md.
 */
import { printoutPrompt } from "../src/print/prompt";
import { printoutRows, printoutStatus, printoutSummary, type PrintoutStatus } from "../src/print/status";
import { getStudy } from "../src/studies/registry";

const MARK: Record<PrintoutStatus, string> = { ready: "✓", outdated: "!", missing: "○" };
const LABEL: Record<PrintoutStatus, string> = { ready: "ready", outdated: "needs a look", missing: "not made yet" };

function main() {
  const [command, slug] = process.argv.slice(2);
  if (command === "prompt") return printPrompt(slug);
  if (command) throw new Error(`Unknown command "${command}". Use: npm run printouts [-- prompt <slug>]`);
  report();
}

function report() {
  const rows = printoutRows();
  const width = Math.max(...rows.map((r) => r.study.title.length)) + 2;
  for (const row of rows) {
    const detail =
      row.status === "outdated"
        ? ` (made ${row.made}; the study changed ${row.changed})`
        : row.status === "ready"
          ? ` (made ${row.made})`
          : "";
    console.log(`${row.study.title.padEnd(width)}${MARK[row.status]} ${LABEL[row.status]}${detail}`);
  }
  const summary = printoutSummary(rows);
  console.log(
    `\nPrintouts: ${summary.ready} of ${summary.total} live studies ready, ${summary.outdated} needing a look, ${summary.missing} not made yet.`,
  );
  const todo = rows.filter((r) => r.status !== "ready");
  if (todo.length) {
    console.log("\nPrompts for what isn't ready (paste one into a new session):");
    for (const row of todo) console.log(`\n  ${printoutPrompt(row)}`);
  }
}

function printPrompt(slug: string | undefined) {
  if (!slug) throw new Error("Name a study's slug: npm run printouts -- prompt revelation-chiasm");
  const study = getStudy(slug);
  if (!study) throw new Error(`No study "${slug}". Try a slug from src/studies/registry.ts, such as revelation-chiasm.`);
  if (study.status !== "live") throw new Error(`${study.title} isn't live yet: make its printout once it is.`);
  const row = printoutStatus(study);
  if (row.status === "ready") return console.log(`${study.title}'s printout is ready (made ${row.made}).`);
  console.log(printoutPrompt(row));
}

try {
  main();
} catch (error) {
  console.error(`\nprintouts: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
