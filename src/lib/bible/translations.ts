import { KJV_TRANSLATION } from "./generated/kjv-meta";
import { RV1909_TRANSLATION } from "./generated/rv1909-meta";
import type { TranslationId, TranslationInfo } from "./types";

/**
 * The installed Bible translations: where each one's data lives and where it
 * comes from. Each language of the site reads one of them (`LOCALES` in
 * src/i18n/config.ts). All share the KJV's chapter and verse numbering, so a
 * reference means the same place in every one.
 */
export const TRANSLATIONS: Readonly<Record<TranslationId, { dir: string; info: Readonly<TranslationInfo> }>> = {
  KJV: { dir: "kjv", info: KJV_TRANSLATION },
  RV1909: { dir: "rv1909", info: RV1909_TRANSLATION },
};

export const TRANSLATION_IDS = Object.keys(TRANSLATIONS) as TranslationId[];
