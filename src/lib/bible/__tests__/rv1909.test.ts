import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BOOKS } from "@/lib/bible/canon";
import { VERSE_COUNTS } from "@/lib/bible/generated/kjv-meta";
import {
  RV1909_EMPTY_VERSES,
  RV1909_TOTALS,
  RV1909_TRANSLATION,
  RV1909_WORD_COUNTS,
} from "@/lib/bible/generated/rv1909-meta";
import { stripMarkup, validateMarkup } from "@/lib/bible/markup";
import { readBook, readChapter, readPassage } from "@/lib/bible/server";
import { TRANSLATIONS } from "@/lib/bible/translations";
import type { BibleIndex } from "@/lib/bible/types";

/**
 * The Reina-Valera 1909: the Spanish Bible (docs/data/rv1909.md). It shares
 * the KJV's numbering, so the same reference finds the same place in both.
 */

const index = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "public/data/rv1909/index.json"), "utf8"),
) as BibleIndex;

const verse = (id: Parameters<typeof readChapter>[0], chapter: number, n: number) =>
  readChapter(id, chapter, "RV1909").verses[n - 1];

describe("generated RV1909 data", () => {
  it("is the public-domain 1909 text, credited", () => {
    expect(RV1909_TRANSLATION).toMatchObject({ id: "RV1909", name: "Reina-Valera 1909", license: "Public domain" });
    expect(index.translation).toMatchObject({ ...RV1909_TRANSLATION, generatedAt: expect.any(String) });
    expect(TRANSLATIONS.RV1909.info).toBe(RV1909_TRANSLATION);
  });

  it("has the KJV's books, chapters and verse numbers", () => {
    expect(RV1909_TOTALS).toMatchObject({ books: 66, chapters: 1189, verses: 31_102 });
    expect(index.totals).toEqual(RV1909_TOTALS);
    expect(index.books.map((b) => b.id)).toEqual(BOOKS.map((b) => b.id));
    for (const meta of BOOKS) {
      const book = readBook(meta.id, "RV1909");
      expect(book.chapters.map((c) => c.verses.length)).toEqual(VERSE_COUNTS[meta.id]);
      expect(index.books[meta.order - 1].words).toBe(RV1909_WORD_COUNTS[meta.id]);
    }
  });

  it("leaves only the pinned verses empty", () => {
    const empty: string[] = [];
    for (const meta of BOOKS) {
      for (const chapter of readBook(meta.id, "RV1909").chapters) {
        for (const v of chapter.verses) {
          if (v.t === "") empty.push(`${meta.id} ${chapter.n}:${v.n}`);
          else {
            expect(stripMarkup(v.t).trim().length).toBeGreaterThan(0);
            expect(validateMarkup(v.t)).toBeNull();
            expect(v.t).not.toMatch(/[\\|¶]|strong=|\s\s|^\s|\s$/);
          }
        }
      }
    }
    expect(empty).toEqual([...RV1909_EMPTY_VERSES]);
    expect(index.emptyVerses).toEqual([...RV1909_EMPTY_VERSES]);
    // Where a verse is empty, its words open the next chapter instead.
    expect(verse("NUM", 13, 1).t).toContain("movió el pueblo de Haseroth");
    expect(verse("JON", 2, 1).t).toContain("un gran pez que tragase á Jonás");
  });

  it("reproduces exact verse text, with the translators' supplied words in italics", () => {
    expect(verse("GEN", 1, 1).t).toBe("EN el principio crió Dios los cielos y la tierra.");
    expect(verse("JHN", 11, 35).t).toBe("Y lloró Jesús.");
    expect(verse("PSA", 23, 1).t).toBe("Salmo de David. JEHOVÁ es mi pastor; nada me faltará.");
    expect(verse("GEN", 1, 9).t).toContain("las aguas que <i>están</i> debajo");
    expect(readPassage("PSA 115:1", "RV1909")[0].t).toBe(
      "NO á nosotros, oh Jehová, no á nosotros, sino á tu nombre da gloria; por tu misericordia, por tu verdad.",
    );
  });

  it("keeps the KJV and the RV1909 apart", () => {
    expect(readBook("GEN")).not.toBe(readBook("GEN", "RV1909"));
    expect(readPassage("GEN 1:1")[0].t).toBe("In the beginning God created the heaven and the earth.");
    expect(readPassage("GEN 1:1", "RV1909")[0].t).toBe("EN el principio crió Dios los cielos y la tierra.");
  });
});
