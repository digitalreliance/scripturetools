/**
 * npm run data:kjv: install the King James Version as local, validated data.
 *
 *   1. Download eBible.org's KJV USFM archive into .cache/ (reused when present)
 *      and check it against the pinned SHA-256 (scripts/data/kjv/source.ts).
 *   2. Parse the 66 canonical books (scripts/data/kjv/usfm.ts).
 *   3. Validate them (scripts/data/kjv/validate.ts); any problem aborts the run.
 *   4. Write public/data/kjv/books/{ID}.json, public/data/kjv/index.json and
 *      src/lib/bible/generated/kjv-meta.ts. Unchanged files are left untouched.
 *
 * The steps are shared with every other translation (scripts/data/lib/bible.ts).
 *
 * Flags:
 *   --refresh           download again even when the archive is cached
 *   --allow-new-source  build from an archive whose SHA-256 differs from the pin
 */
import { formatMetaModule } from "./kjv/emit";
import { KJV_SOURCE, KJV_TRANSLATION_INFO } from "./kjv/source";
import { validateKjv } from "./kjv/validate";
import { runBibleBuild } from "./lib/bible";

runBibleBuild({
  script: "data:kjv",
  source: { ...KJV_SOURCE, pinnedIn: "scripts/data/kjv/source.ts" },
  info: KJV_TRANSLATION_INFO,
  outDir: "public/data/kjv",
  metaModule: "src/lib/bible/generated/kjv-meta.ts",
  formatMeta: formatMetaModule,
  validate: validateKjv,
});
