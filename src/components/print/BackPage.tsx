import "server-only";

import { BrandMark } from "@/components/brand/BrandMark";
import { VerseText } from "@/components/bible/VerseText";
import { formatDate } from "@/i18n/format";
import { formatReference, toReference } from "@/lib/bible/reference";
import { readPassage } from "@/lib/bible/server";
import { SITE } from "@/lib/site";
import { PrintRules, printLine } from "./parts";

/** A page of ruled lines, placed before the back page where a printout would end on an odd page. */
export function PrintNotesPage() {
  return (
    <div className="flex h-full flex-col">
      <h2 className="text-[13pt] font-semibold tracking-[-0.01em] [font-stretch:110%]">Notes</h2>
      <PrintRules fill className="mt-[2mm]" />
    </div>
  );
}

/**
 * The last page of every printout: room for notes, then the colophon. It
 * says where the printout comes from and what it is for, how its text was
 * kept, and the project's dedication, with Psalm 115:1 read from the KJV
 * data: the work carries no one's name, and the glory is God's alone.
 */
export function PrintBackPage({ title, address, made }: { title: string; address: string; made: string }) {
  const ref = toReference(SITE.dedication.verse);
  const [verse] = readPassage(ref);
  return (
    <div className="flex h-full flex-col">
      <h2 className="text-[13pt] font-semibold tracking-[-0.01em] [font-stretch:110%]">Notes</h2>
      <PrintRules fill className="mt-[2mm]" />

      <footer className="mt-[8mm] grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-[10mm] border-t-[0.35mm] border-ink pt-[5mm]">
        <div className="text-[8.5pt] leading-[1.5] text-pretty">
          <p className="inline-flex items-center gap-[1.6mm] text-[10pt] font-semibold [font-stretch:110%]">
            <BrandMark className="size-[4.4mm]" />
            {SITE.name}
          </p>
          <p className="mt-[2.5mm]">
            This printout of {title} comes from {SITE.name}: free visual studies that help students of the Bible see how
            it fits together, and read it more closely for themselves.
          </p>
          <p className="mt-[2mm] text-ink-muted">
            Every verse in it is the King James Version as published in 1769, unchanged. Everything else, the lines,
            letters and labels drawn beside the text, is credited to its source, so it can be weighed against the verses.
          </p>
          <dl className={`mt-[4mm] border-t-[0.2mm] pt-[2mm] text-[8pt] leading-[1.35] ${printLine}`}>
            <dt className="text-ink-muted">The study, to explore on a computer or an iPad</dt>
            <dd className="font-semibold">{address}</dd>
            <dt className="mt-[1.5mm] text-ink-muted">This printout</dt>
            <dd className="font-semibold tabular">{formatDate(made, "en")}</dd>
          </dl>
        </div>

        <div className="text-center">
          <p lang="la" className="text-[17pt] leading-none font-semibold tracking-[-0.03em] [font-stretch:118%]">
            {SITE.dedication.motto}
          </p>
          <p className="mt-[1.5mm] text-[8.5pt] text-ink-muted">{SITE.dedication.english}</p>
          <blockquote className="mx-auto mt-[4mm] max-w-[64mm] font-scripture text-[9.5pt] leading-[1.55] text-pretty">
            <VerseText text={verse.t} />
          </blockquote>
          <p className="mt-[1.5mm] text-[8pt] text-ink-muted">{formatReference(ref)}</p>
          <p className="mx-auto mt-[4mm] max-w-[66mm] text-[8pt] leading-[1.5] text-pretty text-ink-muted">
            This work is offered to the glory of God alone. It carries no one’s name, and everyone who contributes does
            so on the same terms.
          </p>
        </div>
      </footer>
    </div>
  );
}
