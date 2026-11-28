/**
 * How a printout's blocks fall into pages. Pure, so it is tested on its own;
 * PrintDocument measures the blocks and calls it.
 *
 * Blocks go onto a page in order until the next one would not fit. A block
 * never breaks across pages: a printout splits its content into blocks small
 * enough for a page (one pair, one table group), the way a typesetter would.
 */

export interface BlockFlow {
  /** Start a new page with this block. */
  breakBefore?: boolean;
  /** Keep on the same page as the block after it, as a heading keeps with its text. Chains: each kept block brings the next. */
  keepWithNext?: boolean;
}

/**
 * The blocks of each page, by index. `heights` are the blocks as they sit
 * under another block; `topHeights`, as they sit at the top of a page, where
 * a block drops its space above and a section its rule (print.module.css).
 */
export function paginate(
  blocks: readonly BlockFlow[],
  heights: readonly number[],
  capacity: number,
  topHeights: readonly number[] = heights,
): number[][] {
  const pages: number[][] = [];
  let page: number[] = [];
  let used = 0;
  blocks.forEach((block, i) => {
    const height = page.length ? (heights[i] ?? 0) : (topHeights[i] ?? 0);
    // A block that keeps with the next brings the whole chain of kept blocks with it, up to the first that doesn't keep.
    let next = 0;
    for (let j = i; blocks[j]?.keepWithNext && j + 1 < blocks.length; j++) next += heights[j + 1] ?? 0;
    // Half a pixel of give for the rounding of measured heights.
    const full = used + height + next > capacity + 0.5;
    if (page.length && (block.breakBefore || full)) {
      pages.push(page);
      page = [];
      used = 0;
    }
    used += page.length ? height : (topHeights[i] ?? 0);
    page.push(i);
  });
  if (page.length) pages.push(page);
  return pages;
}

export type PageKind = "cover" | "content" | "notes" | "back";

export interface PageSlot {
  kind: PageKind;
  /** The blocks on a content page. */
  blocks: number[];
}

/**
 * The whole printout: its cover, its content pages, and its back page, with
 * a page for notes before the back where that makes the count even, so that
 * printed on both sides every printout starts on a new sheet of the book.
 */
export function assemble(content: readonly number[][]): PageSlot[] {
  const pages: PageSlot[] = [{ kind: "cover", blocks: [] }, ...content.map((blocks) => ({ kind: "content" as const, blocks }))];
  if ((pages.length + 1) % 2 === 1) pages.push({ kind: "notes", blocks: [] });
  pages.push({ kind: "back", blocks: [] });
  return pages;
}

/** The page (1-based) each section starts on. */
export function sectionPages(pages: readonly PageSlot[], sectionOf: (block: number) => string): Record<string, number> {
  const first: Record<string, number> = {};
  pages.forEach((page, i) => {
    for (const block of page.blocks) first[sectionOf(block)] ??= i + 1;
  });
  return first;
}
