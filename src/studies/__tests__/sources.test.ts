import { describe, expect, it } from "vitest";
import { creditGroups, creditedStudies, creditsOf } from "../sources";
import { STUDIES } from "../registry";

describe("study sources", () => {
  it("credits every live study", () => {
    for (const study of STUDIES.filter((s) => s.status === "live")) {
      expect(creditsOf(study).length, study.slug).toBeGreaterThan(0);
    }
  });

  it("states the licence of every dataset a study uses", () => {
    for (const study of STUDIES) {
      for (const source of study.sources ?? []) {
        expect(source.license, `${study.slug}: ${source.label}`).toBeTruthy();
      }
    }
  });

  it("links every source that has a link over https", () => {
    for (const study of STUDIES) {
      for (const source of creditsOf(study)) {
        if (source.href) expect(source.href, study.slug).toMatch(/^https:\/\//);
      }
    }
  });

  it("lists each credited study once, in one category group", () => {
    const grouped = creditGroups().flatMap((g) => g.studies.map((s) => s.slug));
    expect(new Set(grouped).size).toBe(grouped.length);
    expect(grouped.sort()).toEqual(creditedStudies().map((s) => s.slug).sort());
  });

  it("credits Revelation's mirror with its chart, whose author is not yet known", () => {
    const mirror = STUDIES.find((s) => s.slug === "revelation-chiasm");
    const chart = creditsOf(mirror!).find((c) => c.label.includes("Chiastic structure"));
    expect(chart?.label).toContain("author has not been identified");
  });
});
