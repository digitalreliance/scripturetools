import { describe, expect, it } from "vitest";
import { KJV_TOTALS } from "@/lib/bible/generated/kjv-meta";
import { BOOK_VERSES, books, CHAPTER_TOTAL, chapters, extremes, field, MAX_CHAPTER_VERSES, VERSE_TOTAL, VERSES } from "../whole-bible";

/** Sizes the opening figure is drawn at: a desk, an iPad both ways, a phone. */
const FRAMES = [
  [1208, 430],
  [1068, 360],
  [708, 640],
  [335, 360],
] as const;

describe("the whole Bible, one mark per verse", () => {
  it("counts the installed KJV", () => {
    expect(VERSE_TOTAL).toBe(KJV_TOTALS.verses);
    expect(CHAPTER_TOTAL).toBe(KJV_TOTALS.chapters);
    expect(BOOK_VERSES).toHaveLength(KJV_TOTALS.books);
    expect(MAX_CHAPTER_VERSES).toBe(176);
  });

  it("places every verse in its book and chapter, in reading order", () => {
    expect(VERSES.book[0]).toBe(0);
    expect(VERSES.book[VERSE_TOTAL - 1]).toBe(65);
    expect(VERSES.chapter[VERSE_TOTAL - 1]).toBe(1188);
    expect(VERSES.inChapter[30]).toBe(30); // Genesis 1:31
    expect(VERSES.inChapter[31]).toBe(0); // Genesis 2:1
    expect(VERSES.inBook[BOOK_VERSES[0]]).toBe(0); // Exodus 1:1
  });

  it("names the longest and shortest book and chapter", () => {
    const e = extremes();
    expect(e.longestBook).toEqual({ name: "Psalms", verses: 2461 });
    expect(e.shortestBook).toEqual({ name: "2 John", verses: 13 });
    expect(e.longestChapter).toMatchObject({ book: "PSA", chapter: 119, verses: 176 });
    expect(e.shortestChapter).toMatchObject({ book: "PSA", chapter: 117, verses: 2 });
  });
});

describe.each(FRAMES)("in a %i × %i frame", (width, height) => {
  const inside = (a: { x: Float32Array; y: Float32Array; w: number; h: number }) => {
    for (let i = 0; i < VERSE_TOTAL; i++) {
      if (a.x[i] < -0.01 || a.y[i] < -0.01 || a.x[i] + a.w > width + 0.01 || a.y[i] + a.h > height + 0.01) return i;
    }
    return -1;
  };

  it("fits the field of verses", () => {
    const f = field(width, height);
    expect(inside(f)).toBe(-1);
    expect(f.pitch).toBeGreaterThan(1);
  });

  it("sets every book on a line without overlapping its neighbours", () => {
    const b = books(width, height, 16);
    expect(inside(b)).toBe(-1);
    expect(b.blocks.map((k) => k.book)).toEqual(BOOK_VERSES.map((_, i) => i));
    for (let k = 1; k < b.blocks.length; k++) {
      const [prev, next] = [b.blocks[k - 1], b.blocks[k]];
      if (prev.y === next.y) expect(next.x).toBeGreaterThan(prev.x + prev.width);
      else expect(next.y).toBeGreaterThan(prev.y + prev.height);
    }
  });

  it("hangs the chapters from one line", () => {
    const base = height * 0.6;
    const c = chapters(width, base, height - base - 6);
    expect(inside(c)).toBe(-1);
    expect(Math.min(...c.y)).toBeCloseTo(base + 3);
  });
});
