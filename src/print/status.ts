import { CATEGORIES, lastChanged, liveStudies, type Study } from "@/studies/registry";
import { PRINTOUTS } from "./printouts";

/**
 * Where each live study's printout stands, worked out from the registry and
 * PRINTOUTS. Nothing here is typed in by hand: a status changes when a
 * printout is added, or when its study changes after it was made.
 *
 * - ready: the printout was made on or after the study's last change
 * - outdated: the study changed (its `updated` date) after the printout was made
 * - missing: the study has no printout yet
 */
export type PrintoutStatus = "ready" | "outdated" | "missing";

export interface PrintoutRow {
  study: Study;
  status: PrintoutStatus;
  /** The day the printout was made or last brought in step. */
  made?: string;
  /** The study's last change worth a second look: its `updated`, else `released`. */
  changed?: string;
}

export const PRINTOUT_STATUSES: readonly PrintoutStatus[] = ["ready", "outdated", "missing"];

export function printoutStatus(study: Study, printouts: Readonly<Record<string, { made: string }>> = PRINTOUTS): PrintoutRow {
  const changed = lastChanged(study);
  const made = printouts[study.slug]?.made;
  if (!made) return { study, status: "missing", changed };
  return { study, status: changed && changed > made ? "outdated" : "ready", made, changed };
}

/**
 * Every live study's printout, in the order they make a book: by category,
 * as the index's contents run, then as the registry lists them.
 */
export function printoutRows(studies: readonly Study[] = liveStudies()): PrintoutRow[] {
  const rank = new Map(CATEGORIES.map((c, i) => [c.id, i]));
  return studies
    .toSorted((a, b) => (rank.get(a.category) ?? 0) - (rank.get(b.category) ?? 0))
    .map((study) => printoutStatus(study));
}

/** How many printouts are ready, need a look, and are not made yet. */
export function printoutSummary(rows: readonly PrintoutRow[]): Record<PrintoutStatus, number> & { total: number } {
  const counts = { ready: 0, outdated: 0, missing: 0, total: rows.length };
  for (const row of rows) counts[row.status]++;
  return counts;
}
