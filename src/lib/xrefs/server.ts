import "server-only";

import fs from "node:fs";
import path from "node:path";
import type { ChapterArcs, ChapterArcsTotals, XrefsSourceInfo } from "./types";

/**
 * Server-side access to the generated cross-reference data in public/data/xrefs,
 * for pages that state its numbers at build time. Read once per process.
 */

const FILE = path.join(process.cwd(), "public", "data", "xrefs", "chapter-arcs.json");
let summary: { totals: ChapterArcsTotals; source: XrefsSourceInfo; minWeight: number } | undefined;

/** The counts and provenance of `chapter-arcs.json`, without its links. */
export function readChapterArcsSummary() {
  if (!summary) {
    const { totals, source, minWeight } = JSON.parse(fs.readFileSync(FILE, "utf8")) as ChapterArcs;
    summary = { totals, source, minWeight };
  }
  return summary;
}
