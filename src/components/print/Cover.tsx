import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand/BrandMark";
import { SITE } from "@/lib/site";
import { PrintFacts, printLine } from "./parts";
import { PrintContents } from "./PrintDocument";

/**
 * A printout's first page, the same in every printout so the book's
 * chapters open alike: the project and the study's category at the head,
 * the title, a sentence on what the study shows, its drawing, a few facts,
 * then what the printout holds (with page numbers) beside how to use it,
 * and where to find the study itself.
 */
export function PrintCover({
  category,
  title,
  lede,
  figure,
  facts,
  guide,
  address,
}: {
  /** The study's category, as the index names it: "Structure". */
  category: string;
  title: string;
  lede: ReactNode;
  /** The study's drawing, about 70 mm tall. */
  figure: ReactNode;
  facts: readonly (readonly [label: string, value: ReactNode])[];
  /** Two to four short points on studying with this printout and a Bible. */
  guide: readonly ReactNode[];
  /** The study's address on the site, without https://. */
  address: string;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-end justify-between border-b-[0.35mm] border-ink pb-[2mm] text-[8pt]">
        <span className="inline-flex items-center gap-[1.6mm] text-[9pt] font-semibold [font-stretch:110%]">
          <BrandMark className="size-[4.2mm]" />
          {SITE.name}
        </span>
        <span className="text-ink-muted">{category}</span>
      </div>

      <div className="mt-[12mm]">
        <p className="text-[10pt] text-ink-muted">A study in print</p>
        <h1 className="mt-[2.5mm] text-[36pt] leading-[0.95] font-semibold tracking-[-0.035em] text-balance [font-stretch:118%]">{title}</h1>
        <p className="mt-[5mm] max-w-[128mm] text-[12pt] leading-[1.45] text-pretty text-ink-muted">{lede}</p>
      </div>

      <div className="mt-[8mm]">{figure}</div>

      <PrintFacts className="mt-[6mm]" items={facts} />

      <div className="mt-auto grid grid-cols-2 gap-x-[10mm] pt-[6mm]">
        <section>
          <h2 className="border-b-[0.25mm] border-ink pb-[1.5mm] text-[9pt] font-semibold">In this printout</h2>
          <PrintContents />
        </section>
        <section>
          <h2 className="border-b-[0.25mm] border-ink pb-[1.5mm] text-[9pt] font-semibold">Use it beside your Bible</h2>
          <ol className="text-[8.5pt] leading-[1.45]">
            {guide.map((point, i) => (
              <li key={i} className={`flex gap-[2mm] border-b-[0.2mm] py-[1.4mm] text-pretty last:border-b-0 ${printLine}`}>
                <span className="w-[3mm] shrink-0 font-semibold tabular">{i + 1}</span>
                <span>{point}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <p className={`mt-[6mm] border-t-[0.2mm] pt-[2mm] text-[8pt] leading-[1.45] text-ink-muted ${printLine}`}>
        From {SITE.name}, free visual studies of the Bible. The study itself, to explore on a computer or an iPad:{" "}
        <span className="font-semibold text-ink">{address}</span>
      </p>
    </div>
  );
}
