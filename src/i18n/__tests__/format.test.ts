import { isValidElement } from "react";
import { describe, expect, it } from "vitest";
import { formatReferenceIn, bookName } from "../books";
import { fill, formatDate, formatNumber, languageName, placeholders, plural, rich, richTags } from "../format";

describe("message helpers", () => {
  it("fill placeholders and leave unknown ones as written", () => {
    expect(fill("{n} of {total}", { n: 3, total: 12 })).toBe("3 of 12");
    expect(fill("{a} and {b}", { a: "x" })).toBe("x and {b}");
    expect(placeholders("{b} then {a}, {b}")).toEqual(["a", "b", "b"]);
  });

  it("choose plural forms by each language's rules", () => {
    const forms = { one: "One is live", other: "{n} are live" };
    expect(plural("en", 1, forms)).toBe("One is live");
    expect(plural("en", 3, forms)).toBe("3 are live");
    expect(plural("es", 1, { one: "Uno ya está disponible", other: "{n} ya están disponibles" })).toBe("Uno ya está disponible");
    expect(plural("es", 1200, { one: "uno", other: "{n} libros" })).toBe("1200 libros");
  });

  it("format numbers and dates for each language", () => {
    expect(formatNumber(31_102, "en")).toBe("31,102");
    expect(formatNumber(31_102, "es")).toBe("31.102");
    expect(formatDate("2026-11-25", "en")).toBe("25 November 2026");
    expect(formatDate("2026-11-25", "es")).toBe("25 de noviembre de 2026");
    expect(() => formatDate("2026-11", "es")).toThrow();
  });

  it("name languages as a sentence in each language would", () => {
    expect(languageName("es", "en")).toBe("Spanish");
    expect(languageName("es", "es")).toBe("español");
    expect(languageName("en", "es")).toBe("inglés");
  });

  it("render tagged spans, keyed, and report the tags a message uses", () => {
    const parts = rich("Read <a>the guide</a> or <b>ask</b>.", { a: (text) => `[${text}]` });
    expect(parts[0]).toBe("Read ");
    expect(isValidElement(parts[1])).toBe(true);
    expect(parts.slice(2)).toEqual([" or ", "ask", "."]);
    expect(richTags("<b>x</b> <a>y</a>")).toEqual(["a", "b"]);
  });
});

describe("book names and references", () => {
  it("name books and write references in each language", () => {
    expect(bookName("REV", "es")).toBe("Apocalipsis");
    expect(bookName("SNG", "en")).toBe("Song of Solomon");
    expect(formatReferenceIn("PSA 115:1", "en")).toBe("Psalm 115:1");
    expect(formatReferenceIn("PSA 115:1", "es")).toBe("Salmo 115:1");
    expect(formatReferenceIn("PSA 120-134", "es")).toBe("Salmos 120–134");
    expect(formatReferenceIn("REV 12:9-10", "es")).toBe("Apocalipsis 12:9–10");
    expect(formatReferenceIn("JUD 3", "es")).toBe("Judas 3");
    expect(formatReferenceIn("REV 4:10-5:1", "es")).toBe("Apocalipsis 4:10–5:1");
  });
});
