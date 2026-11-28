import { BOOKS } from "@/lib/bible/canon";
import { VERSE_COUNTS } from "@/lib/bible/generated/kjv-meta";
import { layout as spineLayout } from "@/components/hub/arc-geometry";

/**
 * Geometry of the About page's opening figure: every verse of the KJV as one
 * mark, in three arrangements the marks travel between as the reader scrolls.
 *
 *   field     all the verses in reading order, filling the frame like a page
 *   books     the 66 books set like words in lines of type, each as long as it has verses
 *   chapters  the 1,189 chapters hanging from one line, as on the index's cover
 *
 * Positions are each mark's top-left corner, in CSS pixels within the figure.
 */

/** Verses in each book, in canon order. */
export const BOOK_VERSES: readonly number[] = BOOKS.map((b) => VERSE_COUNTS[b.id].reduce((n, v) => n + v, 0));

/** Every verse in the KJV: 31,102. */
export const VERSE_TOTAL = BOOK_VERSES.reduce((n, v) => n + v, 0);

/** Every chapter in the KJV: 1,189. */
export const CHAPTER_TOTAL = BOOKS.reduce((n, b) => n + b.chapters, 0);

/** The longest chapter's verses (Psalm 119), which sets the scale of the hanging bars. */
export const MAX_CHAPTER_VERSES = Math.max(...BOOKS.flatMap((b) => VERSE_COUNTS[b.id]));

/** For each verse, in reading order: its book, its chapter (0…1188), and its place in each. */
export const VERSES = (() => {
  const book = new Uint8Array(VERSE_TOTAL);
  const chapter = new Uint16Array(VERSE_TOTAL);
  const inChapter = new Uint8Array(VERSE_TOTAL);
  const inBook = new Uint16Array(VERSE_TOTAL);
  let v = 0;
  let c = 0;
  BOOKS.forEach((b, bi) => {
    let k = 0;
    for (const count of VERSE_COUNTS[b.id]) {
      for (let n = 0; n < count; n++, v++) {
        book[v] = bi;
        chapter[v] = c;
        inChapter[v] = n;
        inBook[v] = k++;
      }
      c++;
    }
  });
  return { book, chapter, inChapter, inBook };
})();

/** Index of each book's first verse. */
export const BOOK_START: readonly number[] = BOOK_VERSES.map((_, b) =>
  BOOK_VERSES.slice(0, b).reduce((n, v) => n + v, 0),
);

export interface Arrangement {
  x: Float32Array;
  y: Float32Array;
  /** Mark width and height. */
  w: number;
  h: number;
}

/** All the verses in reading order, rows across the frame, as large as will fit. */
export function field(width: number, height: number): Arrangement & { pitch: number; rows: number; row: Uint16Array } {
  let pitch = Math.sqrt((width * height) / VERSE_TOTAL);
  let cols = 1;
  let rows = VERSE_TOTAL;
  for (let guard = 0; guard < 200; guard++) {
    cols = Math.max(1, Math.floor(width / pitch));
    rows = Math.ceil(VERSE_TOTAL / cols);
    if (rows * pitch <= height) break;
    pitch *= 0.985;
  }
  const left = (width - cols * pitch) / 2;
  const top = (height - rows * pitch) / 2;
  const x = new Float32Array(VERSE_TOTAL);
  const y = new Float32Array(VERSE_TOTAL);
  const row = new Uint16Array(VERSE_TOTAL);
  for (let i = 0; i < VERSE_TOTAL; i++) {
    row[i] = Math.floor(i / cols);
    x[i] = left + (i % cols) * pitch;
    y[i] = top + row[i] * pitch;
  }
  const size = Math.max(0.8, pitch * 0.64);
  return { x, y, w: size, h: size, pitch, rows, row };
}

/**
 * The same field with its rows spread down a taller frame, `top` to
 * `top + height`, like lines of type given more leading (at most 2.4 times
 * their pitch). Returns the marks' new y; x is unchanged.
 */
export function spreadRows(f: ReturnType<typeof field>, top: number, height: number): Float32Array {
  const leading = Math.min(height / f.rows, f.pitch * 2.4);
  const start = top + (height - f.rows * leading) / 2 + (leading - f.pitch) / 2;
  const y = new Float32Array(VERSE_TOTAL);
  for (let i = 0; i < VERSE_TOTAL; i++) y[i] = start + f.row[i] * leading;
  return y;
}

/** Move an arrangement down by `dy`, in place. */
export function shiftDown<T extends { y: Float32Array }>(a: T, dy: number): T {
  for (let i = 0; i < a.y.length; i++) a.y[i] += dy;
  return a;
}

export interface BookBlock {
  book: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * The 66 books set like words in lines of type: each a block `rows` marks
 * tall and as long as it has verses, filled column by column, lines justified
 * as a Bible's are (the last line ragged). Finds the largest marks that fit,
 * leaving `labelHeight` under each line for the books' names.
 */
export function books(width: number, height: number, labelHeight: number): Arrangement & { blocks: BookBlock[]; pitch: number } {
  let best: { pitch: number; rows: number; lines: number[][] } | null = null;
  for (let rows = 3; rows <= 40; rows++) {
    const cols = BOOK_VERSES.map((v) => Math.ceil(v / rows));
    const widest = Math.max(...cols);
    // The largest pitch at which the longest book still fits on one line.
    let pitch = Math.min(width / (widest + 1), height / rows);
    for (; pitch > 0.6; pitch *= 0.97) {
      if (best && pitch <= best.pitch) break;
      const gap = Math.max(5, pitch * 2.4);
      const lines = breakLines(cols, pitch, gap, width);
      const total = lines.length * (rows * pitch + labelHeight + gap) - gap;
      if (total <= height) {
        best = { pitch, rows, lines };
        break;
      }
    }
  }
  if (!best) throw new RangeError(`No room for the books in ${width}×${height}`);

  const { pitch, rows, lines } = best;
  const gap = Math.max(5, pitch * 2.4);
  const lineHeight = rows * pitch + labelHeight + gap;
  const top = (height - (lines.length * lineHeight - gap)) / 2;
  const blocks: BookBlock[] = [];
  lines.forEach((line, l) => {
    const widths = line.map((b) => Math.ceil(BOOK_VERSES[b] / rows) * pitch);
    const used = widths.reduce((n, w) => n + w, 0);
    // Justify every line but the last, unless that would open the gaps too far.
    const spread = line.length > 1 ? (width - used) / (line.length - 1) : gap;
    const wordGap = l < lines.length - 1 && spread <= gap * 3 ? spread : gap;
    let x = 0;
    line.forEach((b, k) => {
      blocks.push({ book: b, x, y: top + l * lineHeight, width: widths[k], height: rows * pitch });
      x += widths[k] + wordGap;
    });
  });

  const x = new Float32Array(VERSE_TOTAL);
  const y = new Float32Array(VERSE_TOTAL);
  for (const block of blocks) {
    const start = BOOK_START[block.book];
    for (let k = 0; k < BOOK_VERSES[block.book]; k++) {
      x[start + k] = block.x + Math.floor(k / rows) * pitch;
      y[start + k] = block.y + (k % rows) * pitch;
    }
  }
  const size = Math.max(0.7, pitch * 0.68);
  return { x, y, w: size, h: size, blocks, pitch };
}

/** Greedy line breaking: as many books on each line as fit, in canon order. */
function breakLines(cols: number[], pitch: number, gap: number, width: number): number[][] {
  const lines: number[][] = [[]];
  let used = 0;
  cols.forEach((c, b) => {
    const w = c * pitch;
    const line = lines[lines.length - 1];
    if (line.length > 0 && used + gap + w > width) {
      lines.push([b]);
      used = w;
    } else {
      used += (line.length > 0 ? gap : 0) + w;
      line.push(b);
    }
  });
  return lines;
}

/**
 * The 1,189 chapters along one line `base` from the top, each hanging below
 * it as a bar of its verses, the longest `barMax` tall. The same axis as the
 * cover's cross-reference figure, so the arcs can rise above it.
 */
export function chapters(width: number, base: number, barMax: number): Arrangement & { chapterX: Float32Array; unit: number } {
  const g = spineLayout(width);
  const step = barMax / MAX_CHAPTER_VERSES;
  const w = Math.max(0.6, g.unit * 0.72);
  const x = new Float32Array(VERSE_TOTAL);
  const y = new Float32Array(VERSE_TOTAL);
  for (let i = 0; i < VERSE_TOTAL; i++) {
    x[i] = Math.min(width - w, Math.max(0, g.chapterX[VERSES.chapter[i]] - w / 2));
    y[i] = base + 3 + VERSES.inChapter[i] * step;
  }
  return { x, y, w, h: step + 0.35, chapterX: g.chapterX, unit: g.unit };
}

/** The longest and shortest book and chapter, by verses, for the captions. */
export function extremes() {
  const longestBook = BOOK_VERSES.indexOf(Math.max(...BOOK_VERSES));
  const shortestBook = BOOK_VERSES.indexOf(Math.min(...BOOK_VERSES));
  const all = BOOKS.flatMap((b) => VERSE_COUNTS[b.id].map((verses, c) => ({ book: b.id, chapter: c + 1, verses })));
  const longestChapter = all.reduce((a, b) => (b.verses > a.verses ? b : a));
  const shortestChapter = all.reduce((a, b) => (b.verses < a.verses ? b : a));
  return {
    longestBook: { name: BOOKS[longestBook].name, verses: BOOK_VERSES[longestBook] },
    shortestBook: { name: BOOKS[shortestBook].name, verses: BOOK_VERSES[shortestBook] },
    longestChapter,
    shortestChapter,
  };
}
