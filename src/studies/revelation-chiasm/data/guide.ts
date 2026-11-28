/**
 * What the study's About quotes and points to. Every quotation is exact KJV
 * text from its verse, and `christ` marks words of Christ (set in red), both
 * checked by data/__tests__/guide.test.ts, so the About never misquotes.
 */

export interface GuideQuote {
  /** The verse it is taken from. */
  ref: string;
  /** Exact KJV words, markup removed. */
  text: string;
  /** Words of Christ, set in red letter. */
  christ?: boolean;
}

export const QUOTES = {
  /** The outermost pair, A: the first half. */
  opening: { ref: "REV 1:1", text: "things which must shortly come to pass" },
  /** A¹, its mirror. */
  closing: { ref: "REV 22:20", text: "Surely I come quickly", christ: true },
  /** The centre: 12:9, and 12:10. */
  dragon: { ref: "REV 12:9", text: "the great dragon was cast out" },
  salvation: { ref: "REV 12:10", text: "Now is come salvation" },
  /** The same words in both halves of one pair (SHARED_WORDS). */
  alpha: { ref: "REV 1:8", text: "I am Alpha and Omega", christ: true },
  alphaAgain: { ref: "REV 22:13", text: "I am Alpha and Omega", christ: true },
} as const satisfies Record<string, GuideQuote>;

/** The pair whose two halves open with the same words: QUOTES.alpha and QUOTES.alphaAgain. */
export const SHARED_WORDS = "C";
