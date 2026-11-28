import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isIsoDate } from "@/lib/dates";
import { printoutHref, studyHref } from "@/lib/routes";
import { CATEGORIES, getStudy, liveStudies, STUDIES, type Study } from "@/studies/registry";
import { hasPrintout, PRINTOUTS } from "../printouts";
import { printoutPrompt } from "../prompt";
import { printoutRows, printoutStatus, printoutSummary } from "../status";

/**
 * Printouts (docs/PRINTING.md): each study set on pages, in English, to
 * print and study beside the Bible. These checks keep the list of printouts,
 * their routes and code, and the Printouts page's status in step.
 */

const root = process.cwd();
const routeFile = (slug: string) => path.join(root, "src/app", printoutHref(slug), "page.tsx");

describe("printouts", () => {
  it("belong to live studies, each made on a real day no earlier than its study went live", () => {
    for (const [slug, { made }] of Object.entries(PRINTOUTS)) {
      const study = getStudy(slug);
      expect(study?.status, `${slug} is not a live study`).toBe("live");
      expect(isIsoDate(made), `${slug}: made "${made}" is not YYYY-MM-DD`).toBe(true);
      expect(made >= (study?.released ?? ""), `${slug} was made before its study went live`).toBe(true);
    }
  });

  it("each have a route and a folder of their own, and no route is left without one", () => {
    for (const slug of Object.keys(PRINTOUTS)) {
      expect(fs.existsSync(routeFile(slug)), `${slug}: ${path.relative(root, routeFile(slug))}`).toBe(true);
      expect(fs.existsSync(path.join(root, "src/studies", slug, "print")), `${slug}: src/studies/${slug}/print`).toBe(true);
    }
    for (const study of STUDIES) {
      if (fs.existsSync(routeFile(study.slug))) expect(hasPrintout(study.slug), `${printoutHref(study.slug)} is not in PRINTOUTS`).toBe(true);
    }
  });

  it("each open with the book's cover and end with its back page: the project's name and the dedication", () => {
    for (const slug of Object.keys(PRINTOUTS)) {
      const dir = path.join(root, "src/studies", slug, "print");
      const code = fs
        .readdirSync(dir)
        .filter((f) => /\.tsx?$/.test(f))
        .map((f) => fs.readFileSync(path.join(dir, f), "utf8"))
        .join("\n");
      expect(code, `${slug}: render it with PrintDocument`).toMatch(/<PrintDocument\b/);
      expect(code, `${slug}: open it with PrintCover`).toMatch(/<PrintCover\b/);
      expect(code, `${slug}: end it with PrintBackPage`).toMatch(/<PrintBackPage\b/);
    }
  });

  it("live at /studies/<slug>/print", () => {
    expect(printoutHref("revelation-chiasm")).toBe(`${studyHref("revelation-chiasm")}/print`);
  });
});

describe("printout status", () => {
  const study = (over: Partial<Study>): Study => ({ ...STUDIES[0], slug: "x", status: "live", released: "2026-11-01", ...over });

  it("is ready when made on or after the study's last change", () => {
    expect(printoutStatus(study({}), { x: { made: "2026-11-01" } }).status).toBe("ready");
    expect(printoutStatus(study({ updated: "2026-11-10" }), { x: { made: "2026-11-10" } }).status).toBe("ready");
  });

  it("needs a look when the study changed after the printout was made", () => {
    const row = printoutStatus(study({ updated: "2026-12-02" }), { x: { made: "2026-11-10" } });
    expect(row).toMatchObject({ status: "outdated", made: "2026-11-10", changed: "2026-12-02" });
  });

  it("is missing for a study with no printout", () => {
    expect(printoutStatus(study({}), {}).status).toBe("missing");
  });

  it("lists every live study, in the order of the index's categories", () => {
    const rows = printoutRows();
    expect(rows.map((r) => r.study.slug).sort()).toEqual(liveStudies().map((s) => s.slug).sort());
    const rank = (s: Study) => CATEGORIES.findIndex((c) => c.id === s.category);
    expect(rows.map((r) => rank(r.study))).toEqual(rows.map((r) => rank(r.study)).toSorted((a, b) => a - b));
    const summary = printoutSummary(rows);
    expect(summary.ready + summary.outdated + summary.missing).toBe(summary.total);
  });
});

describe("the printout hand-off prompt", () => {
  const live = liveStudies()[0];

  it("asks for the best printed version, in English, from the study's data, by the guide", () => {
    const prompt = printoutPrompt({ study: live, status: "missing" });
    expect(prompt).toContain(`"${live.title}"`);
    expect(prompt).toContain(`src/studies/${live.slug}`);
    expect(prompt).toContain("docs/PRINTING.md");
    expect(prompt).toContain("English only");
    expect(prompt).toContain("best printed version");
    expect(prompt).toContain("longer ones by reference");
    expect(prompt).toContain("never a whole book");
    expect(prompt).toMatch(/Letter and on A4/);
  });

  it("asks to bring an outdated printout in step and move its date on", () => {
    const prompt = printoutPrompt({ study: live, status: "outdated", made: "2026-11-28", changed: "2026-12-05" });
    expect(prompt).toContain(printoutHref(live.slug));
    expect(prompt).toContain("2026-12-05");
    expect(prompt).toContain("src/print/printouts.ts");
  });
});
