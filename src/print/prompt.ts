import { printoutHref, studyHref } from "@/lib/routes";
import type { PrintoutRow } from "./status";

/**
 * The prompt that hands a study's printout to a new session, ready to paste:
 * to make it, or to bring it in step after the study changed. `npm run
 * printouts` prints one for every printout not ready, and a session that
 * builds a study ends its report with this one (docs/PRINTING.md).
 */
export function printoutPrompt(row: PrintoutRow): string {
  const { study } = row;
  const code = `src/studies/${study.slug}`;
  const checks =
    "Check every page on screen and in print, on Letter and on A4, so nothing runs off a page, then run npm test, npm run typecheck and npm run lint.";

  if (row.status === "outdated") {
    return (
      `Bring the printout of the study "${study.title}" (${printoutHref(study.slug)}, code in ${code}/print) in step with the study, ` +
      `which changed on ${row.changed} after the printout was made on ${row.made}. Follow docs/PRINTING.md: in English only, built from the ` +
      `study's own data, every verse quoted exactly from the installed King James text. Find what the change means on paper and design it ` +
      `as carefully as the rest of the printout, then set its \`made\` date in src/print/printouts.ts to today. ${checks}`
    );
  }

  return (
    `Make the printout for the study "${study.title}" (${studyHref(study.slug)}, code in ${code}). ` +
    `Follow docs/PRINTING.md: in English only, built with the print kit from the study's own data, every verse quoted exactly from the ` +
    `installed King James text. Make it the best printed version of this study you can design: work out what a student needs on paper to ` +
    `study it beside their Bible (its pictures redrawn for print, short passages in full and longer ones by reference, room to write), ` +
    `take the pages that needs within the guide's budget (never a whole book, about 40 pages at most), and keep it one piece with the ` +
    `other printouts in the book. ${checks}`
  );
}
