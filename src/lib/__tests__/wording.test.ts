import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Project rule (CLAUDE.md, "Conventions"): the app never says a chart or
 * dataset was supplied by the project owner, or by anyone in particular, when
 * its maker is unknown. Unknown origins say "Gathered from unknown internet
 * sources" and ask readers to tell us (CreditRequest).
 */

const root = process.cwd();
const FORBIDDEN = [/by the project owner/i, /supplied by the project/i];

function filesUnder(dir: string): string[] {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = join(dir, name);
    if (name === "__tests__" || /\.test\.tsx?$/.test(name)) return [];
    return statSync(join(root, path)).isDirectory() ? filesUnder(path) : /\.(tsx?|css)$/.test(name) ? [path] : [];
  });
}

describe("credit wording", () => {
  it("never names the project owner as the source of something unknown", () => {
    const hits = ["src/app", "src/components", "src/lib", "src/studies"]
      .flatMap(filesUnder)
      .flatMap((file) =>
        FORBIDDEN.filter((re) => re.test(readFileSync(join(root, file), "utf8"))).map((re) => `${relative(root, join(root, file))} matches ${re}`),
      );
    expect(hits).toEqual([]);
  });
});
