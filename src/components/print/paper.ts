/**
 * The geometry every printout shares, so that printed together they make one
 * book: the same type area on every page, on either paper.
 *
 * The type area (running head, text and folio) is the same size on Letter
 * and on A4, small enough for both, so a printout is set into pages once and
 * prints on either. Only the margins differ. All sizes are in millimetres.
 */

export const PAPERS = {
  letter: { label: "Letter", hint: "8.5 × 11 in, the US and Canada", width: 215.9, height: 279.4, css: "letter" },
  a4: { label: "A4", hint: "210 × 297 mm, most other countries", width: 210, height: 297, css: "A4" },
} as const;

export type Paper = keyof typeof PAPERS;

export const PAPER_IDS = Object.keys(PAPERS) as Paper[];

/** Running head, text and folio: 170 × 236 mm on every page. */
export const TYPE_AREA = { width: 170, height: 236 } as const;

/** The margins that centre the type area on a sheet of `paper`. */
export function margins(paper: Paper): { x: number; y: number } {
  const { width, height } = PAPERS[paper];
  return { x: (width - TYPE_AREA.width) / 2, y: (height - TYPE_AREA.height) / 2 };
}

/**
 * The print rule for `paper`. Its margins sit half a millimetre inside the
 * screen's, so a browser that rounds differently still fits each page on
 * one sheet.
 */
export function pageRule(paper: Paper): string {
  const { x, y } = margins(paper);
  const mm = (n: number) => `${Math.max(0, n - 0.5).toFixed(2)}mm`;
  return `@page{size:${PAPERS[paper].css};margin:${mm(y)} ${mm(x)}}`;
}

/** Where Letter is the usual paper; everywhere else uses A4. */
const LETTER_REGIONS = new Set(["US", "CA", "MX", "PH", "PR", "CL", "CO", "VE", "GT", "CR", "PA", "SV", "HN", "NI", "DO"]);

/** The paper a reader most likely has, from their browser's language ("en-US" → Letter, "en-GB" → A4). */
export function likelyPaper(languages: readonly string[]): Paper {
  for (const tag of languages) {
    try {
      const region = new Intl.Locale(tag).maximize().region;
      if (region) return LETTER_REGIONS.has(region) ? "letter" : "a4";
    } catch {
      // Not a language tag; try the next.
    }
  }
  return "letter";
}

/** Where the reader's choice of paper is kept, for every printout. */
export const PAPER_STORAGE_KEY = "scripture-tools:paper";
