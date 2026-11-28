/**
 * The studies that have a printout: the study set on pages, made to be
 * printed and studied beside the Bible (docs/PRINTING.md). A printout lives
 * at /studies/<slug>/print, its code in src/studies/<slug>/print/.
 *
 * `made` is the day the printout was made, or last brought in step with its
 * study. When the study's `updated` date (src/studies/registry.ts) is later,
 * the Printouts page marks the printout "Needs a look" until a session goes
 * through it again and moves `made` on.
 *
 * Small and free of imports, so the study frame can read it to offer Print.
 */
export const PRINTOUTS: Readonly<Record<string, { made: string }>> = {
  "revelation-chiasm": { made: "2026-11-28" },
};

/** Whether a study has a printout yet. */
export function hasPrintout(slug: string): boolean {
  return Object.hasOwn(PRINTOUTS, slug);
}
