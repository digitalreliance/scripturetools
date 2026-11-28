/**
 * npm run data:rv1909: install the Reina-Valera 1909 (the Spanish Bible) as
 * local, validated data, the same way as the KJV (scripts/data/lib/bible.ts).
 *
 *   1. Download eBible.org's RV1909 USFM archive into .cache/ (reused when
 *      present) and check it against the pinned SHA-256 (scripts/data/rv1909/source.ts).
 *   2. Parse the 66 canonical books with the KJV's parser.
 *   3. Validate them like the KJV, and also require the KJV's verse count in
 *      every chapter, with only the pinned verses empty.
 *   4. Write public/data/rv1909/books/{ID}.json, public/data/rv1909/index.json
 *      and src/lib/bible/generated/rv1909-meta.ts.
 *
 * Flags:
 *   --refresh           download again even when the archive is cached
 *   --allow-new-source  build from an archive whose SHA-256 differs from the pin
 */
import { VERSE_COUNTS } from "../../src/lib/bible/generated/kjv-meta";
import { formatTranslationMetaModule } from "./kjv/emit";
import { validateBible } from "./kjv/validate";
import { runBibleBuild } from "./lib/bible";
import { RV1909_EMPTY_VERSES, RV1909_SOURCE, RV1909_TRANSLATION_INFO } from "./rv1909/source";

runBibleBuild({
  script: "data:rv1909",
  source: { ...RV1909_SOURCE, pinnedIn: "scripts/data/rv1909/source.ts" },
  info: RV1909_TRANSLATION_INFO,
  outDir: "public/data/rv1909",
  metaModule: "src/lib/bible/generated/rv1909-meta.ts",
  formatMeta: (index) => formatTranslationMetaModule(index, "scripts/data/rv1909.ts", "data:rv1909"),
  validate: (books) =>
    validateBible(books, { name: "RV1909", emptyVerses: RV1909_EMPTY_VERSES, verseCounts: VERSE_COUNTS }),
  emptyVerses: RV1909_EMPTY_VERSES,
});
