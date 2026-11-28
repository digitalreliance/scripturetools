import "server-only";

import type { ReactNode } from "react";
import { stripMarkup } from "@/lib/bible/markup";
import { formatReference, toReference } from "@/lib/bible/reference";
import { readPassage } from "@/lib/bible/server";
import { cn } from "@/lib/cn";
import { PrintCheck } from "./parts";

/**
 * A passage too long to print in full, pointed to for reading in the Bible
 * beside the printout: its reference, how many verses, a box to tick once
 * read, and (`words`) the few words that matter, quoted exactly. The words
 * are checked against the KJV text of the passage, so a wrong quotation
 * stops the build (docs/PRINTING.md, "How much of the Bible to print").
 */
export function PrintReference({
  reference,
  words,
  note,
  className,
}: {
  /** A canonical reference: "EXO 25:10-22", "GEN 5". */
  reference: string;
  /** Exact words from the passage, markup removed. */
  words?: string;
  /** What to look for as you read, in a line. */
  note?: ReactNode;
  className?: string;
}) {
  const ref = toReference(reference);
  const verses = readPassage(ref);
  const text = verses.map((v) => stripMarkup(v.t)).join(" ");
  if (words !== undefined && !text.includes(words)) {
    throw new Error(`${reference}: "${words}" is not in the King James text of the passage. Quote it exactly.`);
  }
  return (
    <div className={cn("mt-[3mm] flex items-start gap-[2.5mm] border-l-[0.5mm] border-ink pl-[3mm]", className)}>
      <PrintCheck className="mt-[0.5mm]" />
      <div className="min-w-0 text-[9pt] leading-[1.45]">
        <p>
          <span className="font-semibold">{formatReference(ref)}</span>{" "}
          <span className="text-ink-muted">
            {verses.length} {verses.length === 1 ? "verse" : "verses"}, to read in your Bible
          </span>
        </p>
        {words ? (
          <p className="mt-[0.8mm] font-scripture italic text-pretty">
            “{text.startsWith(words) ? "" : "…"}
            {words}
            {text.endsWith(words) ? "" : "…"}”
          </p>
        ) : null}
        {note ? <p className="mt-[0.8mm] text-[8pt] text-pretty text-ink-muted">{note}</p> : null}
      </div>
    </div>
  );
}
