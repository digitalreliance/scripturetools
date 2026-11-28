import "server-only";

import type { ReactNode } from "react";
import { PrintBackPage, PrintNotesPage } from "@/components/print/BackPage";
import { PrintCover } from "@/components/print/Cover";
import {
  PrintCallout,
  PrintCheck,
  PrintFigure,
  PrintList,
  PrintNumbers,
  PrintPassage,
  PrintProse,
  PrintQuote,
  PrintSection,
  PrintSubhead,
  printLine,
} from "@/components/print/parts";
import { PrintDocument, type PrintBlock, type PrintSectionInfo } from "@/components/print/PrintDocument";
import { PrintReference } from "@/components/print/Reference";
import { CreditRequest } from "@/components/primitives/CreditRequest";
import { REPO_URL } from "@/lib/contribute";
import { cn } from "@/lib/cn";
import { studyHref } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { PRINTOUTS } from "@/print/printouts";
import { getCategory, getStudyOrThrow } from "@/studies/registry";
import { ChiasmPrimer, CountingFigure } from "../AboutFigures";
import { CENTER_COLOR, COLOR_NAMES, LEVEL_COLORS, levelColor } from "../colors";
import { displayLetter } from "../data/chiasm";
import { QUOTES, type GuideQuote } from "../data/guide";
import { distanceSentence, formatNumber, longRef, revRef } from "../format";
import { buildMirrorPayload } from "../payload";
import type { LevelView, MemberView, MirrorPayload } from "../types";
import { ArcsFigure, FoldFigure, LetterMark, SymmetryFigure } from "./figures";

/**
 * Revelation's mirror, set on pages: its shape, every pair at a glance with
 * a box to tick, every pair in full in the King James text side by side,
 * how its numbers are counted, where the chart differs, every passage by
 * chapter, and what to keep in mind. Built from the study's own payload, so
 * every verse, number and quotation is the study's (docs/PRINTING.md).
 */

const SECTIONS = [
  { id: "what", title: "What this study shows" },
  { id: "shape", title: "The shape of the book" },
  { id: "glance", title: "The pairs at a glance" },
  { id: "pairs", title: "The pairs in full" },
  { id: "counted", title: "How the distances are counted" },
  { id: "differs", title: "Where the chart differs" },
  { id: "mind", title: "Keep in mind, and sources" },
  { id: "chapters", title: "Every passage by chapter" },
] as const satisfies readonly PrintSectionInfo[];

type SectionId = (typeof SECTIONS)[number]["id"];

const quote = (q: GuideQuote) => <PrintQuote christ={q.christ}>{q.text}</PrintQuote>;
const verses = (n: number, unit = "verse") => `${formatNumber(n)} ${n === 1 ? unit : `${unit}s`}`;

/** How far a pair's halves sit from a perfect mirror. */
const offBy = (level: LevelView) => {
  const delta = Math.abs(level.symmetry.delta);
  return delta === 0 ? "A perfect mirror" : `${verses(delta)} off a perfect mirror`;
};

export function RevelationMirrorPrintout() {
  const study = getStudyOrThrow("revelation-chiasm");
  const payload = buildMirrorPayload();
  const { levels, stats, chapterStarts } = payload;
  const total = payload.verses.length;
  const outer = levels[0];
  const centre = levels[levels.length - 1];
  const centreRef = `${revRef(centre.first.ref)}–${centre.second.ref.split(":")[1]}`;
  const address = `${SITE.liveUrl.replace(/^https?:\/\//, "")}${studyHref(study.slug)}`;
  const made = PRINTOUTS[study.slug].made;

  const passage = (member: MemberView) =>
    payload.verses.slice(member.span.first - 1, member.span.last).map((v) => ({ chapter: v.c, n: v.v, t: v.t, p: v.p }));
  const printed = new Map(payload.discrepancies.map((d) => [`${d.letter}${d.prime ? "¹" : ""}`, d.printed]));
  const groups = payload.sections.map((section) => ({
    section,
    levels: levels.filter((l) => l.level >= section.levels[0] && l.level <= section.levels[1]),
  }));

  const blocks: PrintBlock[] = [];
  const add = (section: SectionId, content: ReactNode, flow: Pick<PrintBlock, "breakBefore" | "keepWithNext"> = {}) =>
    blocks.push({ section, content, ...flow });

  // What this study shows
  add(
    "what",
    <PrintSection
      title="What this study shows"
      lede="A chiasm, named after the Greek letter chi (Χ), states its ideas in one order and then repeats them in reverse: A, B, C, then C, B, A. The two halves cross, like the strokes of the letter."
    />,
    { keepWithNext: true },
  );
  add(
    "what",
    <>
      <PrintFigure
        className="mx-auto max-w-[130mm]"
        caption="Each letter stands for a passage, and ¹ marks its partner in the second half. Read inward and every arc closes on the centre."
      >
        <ChiasmPrimer />
      </PrintFigure>
      <PrintProse className="mt-[5mm]">
        <p>Ancient writers used the pattern to frame a passage around its centre, and readers of a chiasm look there first.</p>
        <p>
          The chart behind this study reads the whole of Revelation that way: {levels.length} pairs of passages, from{" "}
          {quote(QUOTES.opening)} ({revRef(QUOTES.opening.ref)}) and {quote(QUOTES.closing)} ({revRef(QUOTES.closing.ref)}) inward
          to the centre, where {quote(QUOTES.dragon)} ({revRef(QUOTES.dragon.ref)}) and a voice in heaven says{" "}
          {quote(QUOTES.salvation)} ({revRef(QUOTES.salvation.ref)}).
        </p>
      </PrintProse>
    </>,
  );
  add(
    "what",
    <>
      <PrintSubhead>How this printout is arranged</PrintSubhead>
      <PrintList
        className="max-w-[150mm] text-[9pt] leading-[1.5]"
        items={[
          <>
            <strong className="font-semibold">The shape of the book</strong> folds Revelation’s {total} verses at the centre and
            names the eight sections the pairs fall into.
          </>,
          <>
            <strong className="font-semibold">The pairs at a glance</strong> lists all {levels.length}, outermost first, with a box
            to tick as you read each pair in your Bible.
          </>,
          <>
            <strong className="font-semibold">The pairs in full</strong> sets both halves of every pair side by side in the King
            James text, the words they share underlined in the pair’s colour, with a line for your notes.
          </>,
          <>
            Then how the distances are counted, where the chart’s own numbers differ, and every passage by chapter, to find
            your place from any page of Revelation.
          </>,
        ]}
      />
    </>,
  );
  add(
    "what",
    <>
      <PrintSubhead>Letters and colours</PrintSubhead>
      <PrintProse>
        <p>
          Letters run from A at the outside to {centre.letter} at the centre: A to Z, then AA to {centre.letter}. A¹ marks the
          second half of a pair. As on the chart, seven colours repeat by level, and the centre is printed in black. The
          letters and colours number the levels; they carry no meaning of their own.
        </p>
      </PrintProse>
      <ul className="mt-[3mm] flex flex-wrap gap-x-[5mm] gap-y-[2mm] text-[8.5pt]">
        {LEVEL_COLORS.map((color, i) => (
          <li key={color} className="flex items-center gap-[1.5mm]">
            <LetterMark level={levels[i]} letter={levels[i].letter} />
            <span className="text-ink-muted">{COLOR_NAMES[i]}</span>
          </li>
        ))}
        <li className="flex items-center gap-[1.5mm]">
          <span
            className="inline-flex h-[4.6mm] min-w-[4.6mm] items-center justify-center rounded-[0.8mm] px-[1mm] text-[8pt] font-bold text-white tabular"
            style={{ backgroundColor: CENTER_COLOR }}
          >
            {centre.letter}
          </span>
          <span className="text-ink-muted">the centre, black</span>
        </li>
      </ul>
    </>,
  );

  // The shape of the book
  add(
    "shape",
    <PrintSection
      title="The shape of the book"
      lede={`On the cover each pair is an arc over the book’s ${total} verses. Here the book is folded at its centre, between ${revRef(centre.first.ref)} and ${revRef(centre.second.ref)}: the first half runs along the top, the second half runs back beneath it, and each pair becomes a line across the fold.`}
    />,
    { breakBefore: true, keepWithNext: true },
  );
  add(
    "shape",
    <PrintFigure caption="A perfect mirror would stand every line upright. The more a line leans, the further its two passages sit from the same distance to the centre. Numbers along each half are chapters.">
      <FoldFigure levels={levels} chapterStarts={chapterStarts} total={total} />
    </PrintFigure>,
  );
  add(
    "shape",
    <>
      <PrintSubhead>The eight sections</PrintSubhead>
      <PrintProse>
        <p>
          The study groups the pairs into eight sections, each with a name for its first half and one for its mirror. The
          names sum up the passages in a few words; they point to the verses, not a reading of them.
        </p>
      </PrintProse>
      <SectionLadder groups={groups} payload={payload} />
    </>,
  );

  // The pairs at a glance
  add(
    "glance",
    <PrintSection
      title="The pairs at a glance"
      lede="Every pair, outermost first. Read both passages in your Bible and tick the box. Before and after count verses from the centre; the last column is how far the pair is from a perfect mirror."
    />,
    { breakBefore: true, keepWithNext: true },
  );
  for (const group of groups) add("glance", <Ledger group={group} />);

  // The pairs in full
  add(
    "pairs",
    <PrintSection
      title="The pairs in full"
      lede="Both halves of each pair, in the King James text. The words the pair shares are underlined in its colour. Each distance is counted in verses from the centre."
    />,
    { breakBefore: true, keepWithNext: true },
  );
  for (const group of groups) {
    add("pairs", <GroupHead group={group} />, { keepWithNext: true });
    if (group.levels.includes(centre)) {
      // The centre's chapter is too long to print whole; point to it before the pairs that close in on it.
      const chapter = Number(centre.first.ref.split(" ")[1].split(":")[0]);
      const members = group.levels.flatMap((l) => [l.first, l.second]);
      const inChapter = members.filter((m) => payload.verses[m.span.first - 1].c === chapter && payload.verses[m.span.last - 1].c === chapter);
      add(
        "pairs",
        <PrintReference
          reference={`REV ${chapter}`}
          words="there appeared a great wonder in heaven"
          note={`Read the chapter whole before these pairs: ${inChapter.length} of their ${members.length} passages lie in it, closing in on ${centreRef}.`}
        />,
        { keepWithNext: true },
      );
    }
    for (const level of group.levels) {
      add(
        "pairs",
        <Pair level={level} first={passage(level.first)} second={passage(level.second)} printed={printed} />,
      );
    }
  }

  // How the distances are counted
  add(
    "counted",
    <>
      <PrintSection title="How the distances are counted" />
      <PrintProse>
        <p>
          Revelation’s {total} verses are numbered in order, from 1:1 as verse 1 to {payload.verses[total - 1].c}:
          {payload.verses[total - 1].v} as verse {total}. The centre falls between {revRef(centre.first.ref)} (verse{" "}
          {centre.first.span.first}) and {revRef(centre.second.ref)} (verse {centre.second.span.first}). A passage in the first
          half is measured by how many verses it sits before {revRef(centre.first.ref)}; its mirror, by how many it sits after{" "}
          {revRef(centre.second.ref)}. If the book were a perfect mirror, the two numbers of every pair would match.
        </p>
      </PrintProse>
    </>,
    { breakBefore: true, keepWithNext: true },
  );
  add(
    "counted",
    <PrintFigure
      caption={`The outermost pair, A: ${revRef(outer.first.ref)} sits ${outer.first.distance.max} verses before the centre and ${revRef(outer.second.ref)} sits ${outer.second.distance.max} after it, a difference of ${Math.abs(outer.symmetry.delta)}.`}
    >
      <CountingFigure outer={outer} centre={centre} chapterStarts={chapterStarts} total={total} />
    </PrintFigure>,
  );
  add(
    "counted",
    <>
      <PrintSubhead>What the count shows</PrintSubhead>
      <PrintNumbers
        className="mt-[3mm]"
        items={[
          { value: stats.withinThree, unit: `of ${stats.levels}`, label: "pairs within three verses of a perfect mirror" },
          { value: formatNumber(stats.meanAbsDelta), unit: "verses", label: "average difference between the halves" },
          { value: formatNumber(stats.maxAbsDelta), unit: "verses", label: `largest difference, at ${stats.maxLetter}` },
          { value: stats.correlation.toFixed(4), label: "correlation between the distances before and after" },
        ]}
      />
    </>,
  );
  add(
    "counted",
    <div className="mt-[6mm] grid grid-cols-[78mm_minmax(0,1fr)] items-start gap-x-[8mm]">
      <SymmetryFigure levels={levels} stats={stats} />
      <PrintProse className="mt-0">
        <p>
          <strong>Every pair as one point.</strong> Across: how many verses its first half sits before the centre. Up: how many
          its second half sits after it.
        </p>
        <p>
          A perfect mirror would put every point on the dashed diagonal. The closer the points keep to it, the more evenly
          the two halves of the book answer each other; a correlation of 1 would be a perfect line.
        </p>
        <p>Find a pair in the table at a glance and look for its point: its two numbers are its place on the plot.</p>
      </PrintProse>
    </div>,
  );

  // Where the chart differs
  add(
    "differs",
    <PrintSection
      title="Where the chart differs"
      lede={`The chart prints its own count beside each passage, and for ${payload.discrepancies.length} of them, counting the King James verses gives a different number. The study, and this printout, show the KJV count, and keep the chart’s for comparison.`}
    />,
    { keepWithNext: true },
  );
  add(
    "differs",
    <>
      <table className="mt-[4mm] w-full max-w-[120mm] border-collapse text-[8.5pt]">
        <caption className="sr-only">Counts printed on the chart that differ from counting KJV verses</caption>
        <thead>
          <tr className="border-b-[0.25mm] border-ink text-left text-[7.5pt] text-ink-muted">
            <th scope="col" className="py-[1.2mm] font-medium">
              Passage
            </th>
            <th scope="col" className="py-[1.2mm] font-medium">
              The chart prints
            </th>
            <th scope="col" className="py-[1.2mm] text-right font-medium">
              KJV count
            </th>
          </tr>
        </thead>
        <tbody>
          {payload.discrepancies.map((d) => (
            <tr key={`${d.letter}${d.prime}`} className={cn("border-b-[0.2mm]", printLine)}>
              <td className="py-[1.2mm]">
                <span className="font-semibold">{displayLetter(d)}</span> <span className="text-ink-muted">{longRef(d.ref)}</span>
              </td>
              <td className="py-[1.2mm] tabular">{d.printed}</td>
              <td className="py-[1.2mm] text-right font-semibold tabular">
                {d.computed.min === d.computed.max ? d.computed.min : `${d.computed.min}–${d.computed.max}`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-[2.5mm] max-w-[150mm] text-[8.5pt] leading-[1.5] text-ink-muted">
        MM¹, NN¹ and OO¹ each read one higher, as if the chart’s author counted a verse 12:18, which some modern versions have.
      </p>
    </>,
  );
  add(
    "differs",
    <>
      <PrintSubhead>Reading the chart</PrintSubhead>
      <p className="mt-[1.5mm] text-[8.5pt] text-ink-muted">Where a reference or a word on the chart needed reading, this is how the study reads it:</p>
      <ul className={cn("mt-[2mm] max-w-[150mm] border-y-[0.2mm]", printLine)}>
        {payload.notes.map((n) => (
          <li key={`${n.letter}${n.prime}`} className={cn("grid grid-cols-[10mm_minmax(0,1fr)] gap-[2mm] border-b-[0.2mm] py-[1.5mm] text-[8.5pt] leading-[1.45] last:border-b-0", printLine)}>
            <span className="font-semibold tabular">{displayLetter(n)}</span>
            <span className="text-pretty">{n.note}</span>
          </li>
        ))}
      </ul>
    </>,
  );

  // Keep in mind, and sources
  add(
    "mind",
    <>
      <PrintSection title="Keep in mind" />
      <PrintCallout title="A proposal, set beside the text">
        <PrintList
          className="mt-0"
          items={[
            "The pairs come from a chart gathered from unknown internet sources: one proposal for how Revelation is built.",
            "Others outline Revelation in other ways. Weigh each pair against its verses, which are printed in full.",
            "Themes and section names sum up each pair in a few words. They point to the verses; they are not a reading of them.",
            "Letters and colours follow the chart. They number the levels and carry no meaning of their own.",
            "Every verse is the King James text exactly as published in 1769. The study draws lines between passages; it never changes a word.",
          ]}
        />
      </PrintCallout>
    </>,
    { keepWithNext: true },
  );
  add(
    "mind",
    <>
      <PrintSubhead>Sources</PrintSubhead>
      <dl className={cn("mt-[2mm] max-w-[150mm] border-t-[0.25mm] border-ink text-[8.5pt] leading-[1.5]")}>
        <Source role="Structure" label={payload.source.title}>
          {payload.source.author ? (
            `By ${payload.source.author}.`
          ) : (
            <>
              {payload.source.note} <CreditRequest study={{ slug: study.slug, title: study.title }} /> Write to us at{" "}
              <span className="font-medium text-ink">{REPO_URL.replace(/^https:\/\//, "")}/issues</span>.
            </>
          )}
        </Source>
        {(study.sources ?? []).map((s) => (
          <Source key={s.label} role="Text" label={s.label}>
            {s.license}
          </Source>
        ))}
        <Source role="Data notes" label="How the chart was checked against the KJV">
          Every line read against the printed chart, with the doubtful ones enlarged. In the project’s code on GitHub
          ({REPO_URL.replace(/^https:\/\//, "")}): <span className="font-medium text-ink">docs/data/revelation-chiasm.md</span>
        </Source>
      </dl>
    </>,
  );

  // Every passage by chapter
  add(
    "chapters",
    <PrintSection
      title="Every passage by chapter"
      lede={`All ${levels.length * 2} passages, under the chapter where each begins, so that from any page of Revelation you can find its pair.`}
    />,
    { breakBefore: true, keepWithNext: true },
  );
  add("chapters", <ChapterIndex payload={payload} />);

  const category = getCategory(study.category);

  return (
    <PrintDocument
      title={study.title}
      study={{ href: studyHref(study.slug) }}
      sections={SECTIONS}
      cover={
        <PrintCover
          category={category.title}
          title={study.title}
          lede={`Revelation read as a mirror: ${levels.length} pairs of passages that close in, from the book’s first lines and its last, on one centre at ${centreRef}.`}
          figure={<ArcsFigure levels={levels} chapterStarts={chapterStarts} total={total} />}
          facts={[
            ["Book", "Revelation"],
            ["Mirrored pairs", String(levels.length)],
            ["Centre", centreRef],
            ["Text", "King James Version, 1769"],
          ]}
          guide={[
            "Keep a Bible open beside these pages. Every passage here is printed in full, but its place in the chapter is worth seeing too.",
            "Take the pairs in order, from the outside in, or start with any that catch your eye. Tick each pair once you have read both halves.",
            "Weigh each pair for yourself. The pairing is a proposal drawn beside the text; the verses are what to read.",
          ]}
          address={address}
        />
      }
      blocks={blocks}
      notes={<PrintNotesPage />}
      back={<PrintBackPage title={study.title} address={address} made={made} />}
    />
  );
}

/** One source: what it is for, its name, and its credit or licence. */
function Source({ role, label, children }: { role: string; label: string; children: ReactNode }) {
  return (
    <div className={cn("grid grid-cols-[24mm_minmax(0,1fr)] gap-x-[3mm] border-b-[0.2mm] py-[2mm]", printLine)}>
      <dt className="text-ink-muted">{role}</dt>
      <dd>
        <span className="font-semibold">{label}</span>
        {children ? <span className="mt-[0.5mm] block text-pretty text-ink-muted">{children}</span> : null}
      </dd>
    </div>
  );
}

interface Group {
  section: MirrorPayload["sections"][number];
  levels: LevelView[];
}

/** "A to E", the letters of a group's first and last pairs. */
const span = (group: Group) => `${group.levels[0].letter} to ${group.levels[group.levels.length - 1].letter}`;

/** "1:1–1:19": from the verse at one ordinal to the verse at another. */
function rangeOf(payload: MirrorPayload, from: number, to: number): string {
  const at = (o: number) => `${payload.verses[o - 1].c}:${payload.verses[o - 1].v}`;
  return from === to ? at(from) : `${at(from)}–${at(to)}`;
}

/**
 * The eight sections as a chiasm of their own: each row a section's first
 * half and its mirror, stepping inward to the centre.
 */
function SectionLadder({ groups, payload }: { groups: readonly Group[]; payload: MirrorPayload }) {
  return (
    <ol className="mt-[4mm]">
      {groups.map((group, i) => {
        const outer = group.levels[0];
        const inner = group.levels[group.levels.length - 1];
        const first = rangeOf(payload, outer.first.span.first, inner.first.span.last);
        const second = rangeOf(payload, inner.second.span.first, outer.second.span.last);
        const inset = `${i * 4}mm`;
        return (
          <li
            key={group.section.id}
            className={cn("grid grid-cols-[minmax(0,1fr)_16mm_minmax(0,1fr)] items-baseline gap-x-[3mm] border-t-[0.2mm] py-[1.3mm] text-[8.5pt] leading-[1.3]", printLine)}
            style={{ marginInline: inset }}
          >
            <span className="text-right">
              <span className="font-semibold">{group.section.first}</span>
              <span className="block text-[7.5pt] text-ink-muted tabular">{first}</span>
            </span>
            <span className="text-center text-[7.5pt] font-semibold whitespace-nowrap tabular">{span(group)}</span>
            <span>
              <span className="font-semibold">{group.section.second}</span>
              <span className="block text-[7.5pt] text-ink-muted tabular">{second}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** One section's pairs as rows: letter, theme, both passages, their distances, and a box to tick. */
function Ledger({ group }: { group: Group }) {
  return (
    <section className="mt-[5mm]">
      <div className="flex items-baseline justify-between gap-[4mm] border-b-[0.35mm] border-ink pb-[1.2mm]">
        <h3 className="text-[9.5pt] font-semibold">
          {group.section.first} <span className="font-normal text-ink-muted">and</span> {group.section.second}
        </h3>
        <span className="text-[7.5pt] text-ink-muted">Pairs {span(group)}</span>
      </div>
      <table className="w-full table-fixed border-collapse text-[7.5pt] leading-[1.35]">
        <colgroup>
          <col className="w-[8mm]" />
          <col className="w-[27mm]" />
          <col />
          <col />
          <col className="w-[13mm]" />
          <col className="w-[13mm]" />
          <col className="w-[10mm]" />
          <col className="w-[6mm]" />
        </colgroup>
        <thead>
          <tr className="text-left text-[6.5pt] text-ink-muted">
            <th scope="col" className="pt-[1.2mm] pb-[0.6mm] font-medium">
              Pair
            </th>
            <th scope="col" className="pt-[1.2mm] pb-[0.6mm] font-medium">
              Theme
            </th>
            <th scope="col" className="pt-[1.2mm] pb-[0.6mm] pr-[3mm] font-medium">
              First half
            </th>
            <th scope="col" className="pt-[1.2mm] pb-[0.6mm] pr-[3mm] font-medium">
              Second half
            </th>
            <th scope="col" className="pt-[1.2mm] pb-[0.6mm] text-right font-medium">
              Before
            </th>
            <th scope="col" className="pt-[1.2mm] pb-[0.6mm] text-right font-medium">
              After
            </th>
            <th scope="col" className="pt-[1.2mm] pb-[0.6mm] text-right font-medium">
              Off by
            </th>
            <th scope="col" className="pt-[1.2mm] pb-[0.6mm] text-right font-medium">
              <span className="sr-only">Read</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {group.levels.map((level) => (
            <tr key={level.letter} className={cn("border-t-[0.2mm] align-top", printLine)}>
              <th scope="row" className="py-[1.3mm] text-left font-bold tabular" style={{ color: levelColor(level.colorIndex) }}>
                {level.letter}
              </th>
              <td className="py-[1.3mm] pr-[2mm] font-medium">{level.theme}</td>
              <LedgerHalf member={level.first} />
              <LedgerHalf member={level.second} />
              <td className="py-[1.3mm] text-right whitespace-nowrap tabular">{formatDistanceShort(level.first)}</td>
              <td className="py-[1.3mm] text-right whitespace-nowrap tabular">{formatDistanceShort(level.second)}</td>
              <td className="py-[1.3mm] text-right font-semibold tabular">{formatNumber(Math.abs(level.symmetry.delta))}</td>
              <td className="py-[1.3mm] text-right">
                <PrintCheck className="mt-[0.2mm]" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

const formatDistanceShort = (member: MemberView) =>
  member.distance.min === member.distance.max ? String(member.distance.min) : `${member.distance.min}–${member.distance.max}`;

function LedgerHalf({ member }: { member: MemberView }) {
  return (
    <td className="py-[1.3mm] pr-[3mm]">
      <span className="font-semibold tabular">{revRef(member.ref)}</span>{" "}
      <span className="font-scripture text-[7.5pt] text-ink-muted">{member.label}</span>
    </td>
  );
}

/** Where a section's pairs begin in "The pairs in full". */
function GroupHead({ group }: { group: Group }) {
  return (
    <div className="mt-[7mm] flex items-baseline justify-between gap-[4mm] border-b-[0.35mm] border-ink pb-[1.2mm]">
      <h3 className="text-[10.5pt] font-semibold tracking-[-0.01em]">
        {group.section.first} <span className="font-normal text-ink-muted">and</span> {group.section.second}
      </h3>
      <span className="text-[7.5pt] text-ink-muted">Pairs {span(group)}</span>
    </div>
  );
}

type Verses = { chapter: number; n: number; t: string; p?: 1 }[];

/** One pair: its theme, both halves in full side by side, and room to note it. */
function Pair({ level, first, second, printed }: { level: LevelView; first: Verses; second: Verses; printed: ReadonlyMap<string, string> }) {
  const color = levelColor(level.colorIndex);
  return (
    <article className="mt-[5mm]">
      <header className="flex items-center gap-[2.5mm] border-b-[0.3mm] pb-[1.4mm]" style={{ borderColor: color }}>
        <LetterMark level={level} letter={level.letter} />
        <h4 className="min-w-0 flex-1 text-[10.5pt] leading-[1.2] font-semibold tracking-[-0.01em]">{level.theme}</h4>
        <span className="shrink-0 text-[7.5pt] text-ink-muted">{offBy(level)}</span>
      </header>
      <div className="mt-[2.5mm] grid grid-cols-2 gap-x-[7mm]">
        <Half member={level.first} verses={first} color={color} printed={printed} />
        <Half member={level.second} verses={second} color={color} printed={printed} />
      </div>
      <footer className="mt-[2.5mm] flex items-end gap-[3mm] text-[7.5pt] text-ink-muted">
        <span className="flex shrink-0 items-center gap-[1.5mm]">
          <PrintCheck />
          Read both
        </span>
        <span className="shrink-0">Notes</span>
        <span aria-hidden className={cn("mb-[0.6mm] flex-1 border-b-[0.2mm]", printLine)} />
      </footer>
    </article>
  );
}

function Half({ member, verses, color, printed }: { member: MemberView; verses: Verses; color: string; printed: ReadonlyMap<string, string> }) {
  const chart = printed.get(displayLetter(member));
  return (
    <div>
      <p className="text-[8.5pt] leading-[1.3]">
        <span className="mr-[1.5mm] font-bold tabular" style={{ color }}>
          {displayLetter(member)}
        </span>
        <span className="font-semibold">{longRef(member.ref)}</span>
      </p>
      <p className="mt-[0.4mm] text-[7.5pt] text-ink-muted">
        {distanceSentence(member.distance, member.prime)}
        {chart ? `; the chart prints ${chart}` : ""}
      </p>
      <PrintPassage
        className="mt-[1.5mm] border-l-[0.5mm] pl-[2.5mm]"
        style={{ borderColor: color }}
        verses={verses}
        highlight={member.phrases}
        color={color}
        showNumbers={verses.length > 1}
      />
    </div>
  );
}

/** Every passage under the chapter where it begins, in verse order. */
function ChapterIndex({ payload }: { payload: MirrorPayload }) {
  const members = payload.levels.flatMap((level) => [
    { level, member: level.first },
    { level, member: level.second },
  ]);
  const chapters = payload.chapterStarts.map((_, i) => i + 1);
  return (
    <table className="mt-[4mm] w-full border-collapse text-[8pt]">
      <thead className="sr-only">
        <tr>
          <th scope="col">Chapter</th>
          <th scope="col">Passages that begin in it</th>
        </tr>
      </thead>
      <tbody>
        {chapters.map((chapter) => {
          const here = members
            .filter(({ member }) => payload.verses[member.span.first - 1].c === chapter)
            .sort((a, b) => a.member.span.first - b.member.span.first || Number(a.member.prime) - Number(b.member.prime));
          return (
            <tr key={chapter} className={cn("border-t-[0.2mm] align-top", printLine)}>
              <th scope="row" className="w-[18mm] py-[1.6mm] text-left font-semibold whitespace-nowrap">
                Chapter {chapter}
              </th>
              <td className="py-[1.4mm]">
                <ul className="flex flex-wrap gap-x-[3.5mm] gap-y-[1mm]">
                  {here.map(({ level, member }) => (
                    <li key={displayLetter(member)} className="whitespace-nowrap">
                      <span className="font-bold tabular" style={{ color: levelColor(level.colorIndex) }}>
                        {displayLetter(member)}
                      </span>{" "}
                      <span className="tabular">{revRef(member.ref)}</span>
                    </li>
                  ))}
                  {here.length === 0 ? <li className="text-ink-muted">No passage begins here</li> : null}
                </ul>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
