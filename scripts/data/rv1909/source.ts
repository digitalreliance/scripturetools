import type { TranslationInfo } from "../../../src/lib/bible/types";

/**
 * The pinned Reina-Valera 1909 source: the Spanish Bible behind every Spanish
 * page and study (docs/data/rv1909.md).
 *
 * The Reina-Valera 1909 is in the public domain. Its well-known successor,
 * the Reina-Valera 1960, is not: it is copyrighted by the United Bible
 * Societies and cannot be published here without their licence.
 *
 * eBible.org fits the 1909 text to the KJV's chapter and verse numbering, so
 * every reference in the project points at the same place in both. Where the
 * Spanish tradition numbers verses differently, the source leaves a verse
 * empty and joins its words to a neighbour (EMPTY_VERSES).
 *
 * eBible regenerates its archives from time to time. If the download no longer
 * matches `sha256`, inspect the new archive, then update `sha256` (and
 * `edition` and EMPTY_VERSES if the text changed) or run with --allow-new-source.
 */
export const RV1909_SOURCE = {
  url: "https://ebible.org/Scriptures/spaRV1909_usfm.zip",
  sha256: "56937c2be9ad278aed91370d6a15a98fe976f275d0cbaa6e26910291d949c7a5",
  /** Relative to the repository root (gitignored). */
  cacheFile: ".cache/rv1909/spaRV1909_usfm.zip",
} as const;

export const RV1909_TRANSLATION_INFO: Omit<TranslationInfo, "sha256"> = {
  id: "RV1909",
  name: "Reina-Valera 1909",
  edition:
    "Santa Biblia, Reina-Valera 1909, protocanon only, fitted to KJV versification " +
    "(eBible.org spaRV1909 USFM, source files dated 2015-08-10, archive built 2026-10-30)",
  license: "Public domain",
  source: "eBible.org",
  sourceUrl: RV1909_SOURCE.url,
};

/**
 * The 18 verses the source leaves empty. In each, the RV1909's own numbering
 * ends a chapter earlier or joins two verses, so the words of this KJV verse
 * are in a neighbouring one (Numbers 12:16's are in 13:1, Jonah 1:17's in 2:1,
 * Acts 19:41's in 19:40). Validation fails if any of these has text or any
 * other verse is empty.
 */
export const RV1909_EMPTY_VERSES: readonly string[] = [
  "NUM 12:16",
  "NUM 29:40",
  "1SA 23:29",
  "2SA 20:26",
  "2CH 33:25",
  "JOB 35:16",
  "JOB 38:39",
  "JOB 38:40",
  "JOB 38:41",
  "JOB 40:20",
  "JOB 40:21",
  "JOB 40:22",
  "JOB 40:23",
  "JOB 40:24",
  "HOS 11:12",
  "JON 1:17",
  "ACT 19:41",
  "2CO 13:14",
];
