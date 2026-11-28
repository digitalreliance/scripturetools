import type { ReactNode } from "react";
import {
  BookOpen,
  ChartScatter,
  Columns2,
  Eye,
  Footprints,
  Link2,
  Rainbow,
  Rows3,
  Ruler,
  Scale,
} from "lucide-react";
import {
  AboutActions,
  AboutCallout,
  AboutFigure,
  AboutIconMark,
  AboutLead,
  AboutList,
  AboutNumbers,
  AboutPoints,
  AboutProse,
  AboutQuote,
  AboutShortcuts,
  AboutSources,
  AboutTable,
  aboutPrimaryButton,
  type StudyAboutContent,
} from "@/components/shell/about";
import { sourceUrl } from "@/lib/contribute";
import { CreditRequest } from "@/components/primitives/CreditRequest";
import type { StudySource } from "@/studies/registry";
import { ChiasmPrimer, CountingFigure, LevelSwatch } from "./AboutFigures";
import { CENTER_COLOR, COLOR_NAMES, LEVEL_COLORS } from "./colors";
import { displayLetter } from "./data/chiasm";
import { QUOTES, SHARED_WORDS, type GuideQuote } from "./data/guide";
import { formatNumber, revRef } from "./format";
import type { LevelView, MirrorPayload, MirrorView } from "./types";

const quote = (q: GuideQuote) => <AboutQuote christ={q.christ}>{q.text}</AboutQuote>;
const plural = (n: number, one: string, many: string) => `${formatNumber(n)} ${n === 1 ? one : many}`;
const pairRefs = (level: LevelView) => `${revRef(level.first.ref)} and ${revRef(level.second.ref)}`;

/** A sub-heading inside a section. */
function Subhead({ children }: { children: ReactNode }) {
  return <h4 className="mt-10 mb-4 text-[16px] font-semibold tracking-[-0.01em]">{children}</h4>;
}

/**
 * The About for Revelation's mirror: what the study is, why it is worth the
 * time, how to read its views, where to start, how its numbers are counted,
 * where the chart differs, what to keep in mind, and its sources and keys.
 * Every number is computed from the payload; every quotation is in
 * data/guide.ts, checked against the KJV.
 */
export function mirrorAbout({
  payload,
  sources,
  figure,
  onView,
  onSelect,
  onWalk,
  onShowWelcome,
}: {
  payload: MirrorPayload;
  /** The study's credits from the registry (the KJV). */
  sources: readonly StudySource[];
  figure?: ReactNode;
  /** Each closes the About, then does what it says. */
  onView: (view: MirrorView) => void;
  onSelect: (letter: string) => void;
  onWalk: () => void;
  onShowWelcome: () => void;
}): StudyAboutContent {
  const { levels, stats, verses, chapterStarts } = payload;
  const byLetter = new Map(levels.map((l) => [l.letter, l]));
  const outer = levels[0];
  const centre = levels[levels.length - 1];
  const shared = byLetter.get(SHARED_WORDS) ?? outer;
  const loosest = byLetter.get(stats.maxLetter) ?? outer;
  const total = verses.length;
  const chapters = chapterStarts.length;
  const reach = outer.second.span.first - outer.first.span.last;
  const centreRef = `${revRef(centre.first.ref)}–${centre.second.ref.split(":")[1]}`;

  const views: { view: MirrorView; icon: ReactNode; title: string; body: ReactNode }[] = [
    {
      view: "chart",
      icon: <Rows3 />,
      title: "Chart",
      body: `The printed chart, made interactive: ${levels.length * 2} rows from A down to the centre and back out to A¹, each pair’s bracket drawn in its colour.`,
    },
    {
      view: "arcs",
      icon: <Rainbow />,
      title: "Arcs",
      body: `The book as one line of ${total} verses, each pair joined by an arc. Fold it at the centre and the second half runs back beneath the first.`,
    },
    {
      view: "symmetry",
      icon: <ChartScatter />,
      title: "Symmetry",
      body: "One point per pair: verses before the centre across, verses after it up. A perfect mirror would put every point on the diagonal.",
    },
    {
      view: "text",
      icon: <BookOpen />,
      title: "Text",
      body: "The whole of Revelation in the King James text, set like a printed page, with every paired passage marked by its letter.",
    },
  ];

  return {
    figure,
    lede: (
      <p>
        Revelation read as a mirror: {levels.length} pairs of passages that close in, from the book’s first lines and
        its last, on one centre at {centreRef}. Pick any pair to read both halves side by side.
      </p>
    ),
    facts: [
      ["Book", "Revelation"],
      ["Mirrored pairs", String(levels.length)],
      ["Centre", centreRef],
      ["Text", "King James Version, 1769"],
    ],
    sections: [
      {
        id: "what",
        title: "What it is",
        content: (
          <>
            <AboutLead>
              A chiasm, named after the Greek letter chi (Χ), states its ideas in one order and then repeats them in
              reverse: A, B, C, then C, B, A. The two halves cross, like the strokes of the letter.
            </AboutLead>
            <AboutFigure
              className="my-8"
              caption="Each letter stands for a passage, and ¹ marks its partner in the second half. Read inward and every arc closes on the centre."
            >
              <ChiasmPrimer />
            </AboutFigure>
            <AboutProse>
              <p>
                Ancient writers used the pattern to frame a passage around its centre, and readers of a chiasm look
                there first.
              </p>
              <p>
                The chart behind this study reads the whole of Revelation that way: {levels.length} pairs of passages,
                from {quote(QUOTES.opening)} ({revRef(QUOTES.opening.ref)}) and {quote(QUOTES.closing)} (
                {revRef(QUOTES.closing.ref)}) inward to the centre, where {quote(QUOTES.dragon)} (
                {revRef(QUOTES.dragon.ref)}) and a voice in heaven says {quote(QUOTES.salvation)} (
                {revRef(QUOTES.salvation.ref)}).
              </p>
            </AboutProse>
          </>
        ),
      },
      {
        id: "why",
        title: "Why it matters",
        content: (
          <>
            <AboutLead>
              Revelation is long and vivid, and most readers meet it a chapter at a time, without ever seeing it whole.
              This study sets all of it in front of you at once, so you can see how its parts are said to answer one
              another, and weigh that for yourself with the verses beside you.
            </AboutLead>
            <AboutPoints
              className="mt-8"
              points={[
                {
                  icon: <Eye />,
                  title: "See the whole book at once",
                  body: `All ${chapters} chapters and ${total} verses in one view. The shape of the book shows before you read a line, and every pair has its place in it.`,
                },
                {
                  icon: <Columns2 />,
                  title: "Read the echoes side by side",
                  body: `Each pair opens both passages in full, with the words they share marked. A line from chapter 1 sits beside its partner in chapter 22, ${reach} verses away.`,
                },
                {
                  icon: <Ruler />,
                  title: "Check it rather than take it on trust",
                  body: "Every distance is counted from the King James verses, not copied from the chart. Where the two disagree, you see both numbers.",
                },
                {
                  icon: <Link2 />,
                  title: "Share exactly what you see",
                  body: "Share copies a link to the view and the pair on your screen, ready to send to a class, a study group or a friend.",
                },
              ]}
            />
          </>
        ),
      },
      {
        id: "read",
        title: "How to read it",
        content: (
          <>
            <AboutProse>
              <p>
                Four views show the same {levels.length} pairs in four ways. Switch between them at any time: the pair
                you have chosen stays chosen.
              </p>
            </AboutProse>
            <AboutActions
              className="mt-6"
              items={views.map(({ view, icon, title, body }, i) => ({
                mark: <AboutIconMark>{icon}</AboutIconMark>,
                title,
                body,
                shortcut: String(i + 1),
                onSelect: () => onView(view),
              }))}
            />
            <Subhead>Letters and colours</Subhead>
            <AboutProse>
              <p>
                Letters run from A at the outside to {centre.letter} at the centre: A to Z, then AA to {centre.letter}.
                A¹ marks the second half of a pair. As on the chart, seven colours repeat by level, and the centre is
                printed in black.
              </p>
            </AboutProse>
            <ul aria-label="The chart's colours" className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
              {LEVEL_COLORS.map((color, i) => (
                <li key={color} className="flex items-center gap-2 text-[13px] text-s-muted">
                  <span aria-hidden className="size-3 rounded-full" style={{ backgroundColor: color }} />
                  <span>
                    <span className="font-semibold text-s-ink tabular">{levels[i].letter}</span> {COLOR_NAMES[i]}
                  </span>
                </li>
              ))}
              <li className="flex items-center gap-2 text-[13px] text-s-muted">
                <span aria-hidden className="size-3 rounded-full" style={{ backgroundColor: CENTER_COLOR }} />
                <span>
                  <span className="font-semibold text-s-ink tabular">{centre.letter}</span> the centre, black
                </span>
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "start",
        title: "Where to start",
        content: (
          <>
            <AboutProse>
              <p>Four ways in. Each one closes this page and opens the pair, with both passages in full.</p>
            </AboutProse>
            <AboutActions
              className="mt-6"
              items={[
                {
                  mark: <LevelSwatch level={outer} size="lg" />,
                  title: "Where it begins and ends",
                  meta: pairRefs(outer),
                  body: (
                    <>
                      The outermost pair: {quote(QUOTES.opening)}, and {quote(QUOTES.closing)}.
                    </>
                  ),
                  onSelect: () => onSelect(outer.letter),
                },
                {
                  mark: <LevelSwatch level={shared} size="lg" />,
                  title: "The same words, twice",
                  meta: pairRefs(shared),
                  body: <>{quote(QUOTES.alpha)} stands in both halves of this pair.</>,
                  onSelect: () => onSelect(shared.letter),
                },
                {
                  mark: <LevelSwatch level={loosest} size="lg" />,
                  title: "The loosest fit",
                  meta: pairRefs(loosest),
                  body: `Its halves sit ${plural(stats.maxAbsDelta, "verse", "verses")} off a perfect mirror, more than any other pair.`,
                  onSelect: () => onSelect(loosest.letter),
                },
                {
                  mark: <LevelSwatch level={centre} size="lg" />,
                  title: "The centre",
                  meta: pairRefs(centre),
                  body: "Where every bracket closes, and the study’s distances are measured from.",
                  onSelect: () => onSelect(centre.letter),
                },
              ]}
            />
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-panel border border-dashed border-s-line px-5 py-4">
              <button type="button" onClick={onWalk} className={aboutPrimaryButton}>
                <Footprints aria-hidden />
                Walk to the centre
              </button>
              <p className="min-w-0 flex-1 basis-60 text-[14px] leading-relaxed text-s-muted">
                Or take every pair in turn, one step inward at a time, from the first verse to the centre.
              </p>
            </div>
            <p className="mt-4 text-[14px] leading-relaxed text-s-muted">
              The short introduction that greets you on a first visit can be{" "}
              <button
                type="button"
                onClick={onShowWelcome}
                className="font-medium text-s-ink underline decoration-s-line underline-offset-4 transition-colors hover:decoration-s-ink"
              >
                shown again
              </button>
              .
            </p>
          </>
        ),
      },
      {
        id: "counted",
        title: "How the distances are counted",
        short: "How it is counted",
        content: (
          <>
            <AboutProse>
              <p>
                Revelation’s {total} verses are numbered in order, from 1:1 as verse 1 to{" "}
                {verses[total - 1].c}:{verses[total - 1].v} as verse {total}. The centre falls between{" "}
                {revRef(centre.first.ref)} (verse {centre.first.span.first}) and {revRef(centre.second.ref)} (verse{" "}
                {centre.second.span.first}). A passage in the first half is measured by how many verses it sits before{" "}
                {revRef(centre.first.ref)}; its mirror, by how many it sits after {revRef(centre.second.ref)}. If the
                book were a perfect mirror, the two numbers of every pair would match.
              </p>
            </AboutProse>
            <AboutFigure
              className="mt-8"
              caption={`The outermost pair, A: ${revRef(outer.first.ref)} sits ${outer.first.distance.max} verses before the centre and ${revRef(outer.second.ref)} sits ${outer.second.distance.max} after it, a difference of ${Math.abs(outer.symmetry.delta)}.`}
            >
              <CountingFigure outer={outer} centre={centre} chapterStarts={chapterStarts} total={total} />
            </AboutFigure>
            <Subhead>What the count shows</Subhead>
            <AboutNumbers
              items={[
                { value: stats.withinThree, unit: `of ${stats.levels}`, label: "pairs within three verses of a perfect mirror" },
                { value: formatNumber(stats.meanAbsDelta), unit: "verses", label: "average difference between the halves" },
                { value: formatNumber(stats.maxAbsDelta), unit: "verses", label: `largest difference, at ${stats.maxLetter}` },
                { value: stats.correlation.toFixed(4), label: "correlation between the distances before and after" },
              ]}
            />
          </>
        ),
      },
      {
        id: "differs",
        title: "Where the chart differs",
        content: (
          <>
            <AboutProse>
              <p>
                The chart prints its own count beside each passage, and for {payload.discrepancies.length} of them,
                counting the King James verses gives a different number. The study always shows the KJV count, and
                keeps the chart’s for comparison.
              </p>
            </AboutProse>
            <AboutTable
              className="mt-6"
              caption="Counts printed on the chart that differ from counting KJV verses"
              columns={[{ label: "Passage" }, { label: "Chart" }, { label: "KJV count", align: "right" }]}
              rows={payload.discrepancies.map((d) => [
                <span key="p">
                  <span className="font-semibold">{displayLetter(d)}</span> <span className="text-s-muted">{revRef(d.ref)}</span>
                </span>,
                d.printed,
                d.computed.min === d.computed.max ? d.computed.min : `${d.computed.min}–${d.computed.max}`,
              ])}
            />
            <p className="mt-4 text-[14px] leading-relaxed text-s-muted">
              MM¹, NN¹ and OO¹ each read one higher, as if the chart’s author counted a verse 12:18, which some modern
              versions have.
            </p>
            <Subhead>Reading the chart</Subhead>
            <p className="mb-4 text-[14px] leading-relaxed text-s-muted">
              Where a reference or a word on the chart needed reading, this is how the study reads it:
            </p>
            <ul className="divide-y divide-s-line border-y border-s-line">
              {payload.notes.map((n) => (
                <li key={`${n.letter}${n.prime}`} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-3 py-3 text-[14px] leading-relaxed">
                  <span className="font-semibold tabular">{displayLetter(n)}</span>
                  <span className="text-pretty">{n.note}</span>
                </li>
              ))}
            </ul>
          </>
        ),
      },
      {
        id: "mind",
        title: "Keep in mind",
        content: (
          <AboutCallout icon={<Scale />} title="A proposal, set beside the text">
            <AboutList
              items={[
                `The pairs come from a chart gathered from unknown internet sources: one proposal for how Revelation is built.${payload.source.author ? ` It is the work of ${payload.source.author}.` : ""}`,
                "Others outline Revelation in other ways. Weigh each pair against its verses, which are always shown in full.",
                "Themes and section names sum up each pair in a few words. They point to the verses; they are not a reading of them.",
                "Letters and colours follow the chart. They number the levels and carry no meaning of their own.",
                "Every verse is the King James text exactly as published in 1769. The study draws lines between passages; it never changes a word.",
              ]}
            />
          </AboutCallout>
        ),
      },
      {
        id: "sources",
        title: "Sources",
        content: (
          <AboutSources
            items={[
              {
                role: "Structure",
                label: payload.source.title,
                href: payload.source.url ?? undefined,
                note: payload.source.author ? (
                  `By ${payload.source.author}.`
                ) : (
                  <>
                    {payload.source.note} <CreditRequest study={{ slug: "revelation-chiasm", title: "Revelation's mirror" }} />
                  </>
                ),
              },
              ...sources.map((s) => ({ role: "Text", label: s.label, href: s.href, license: s.license })),
              {
                role: "Data notes",
                label: "How the chart was checked against the KJV",
                href: sourceUrl("docs/data/revelation-chiasm.md"),
                note: "Every line read against the printed chart, with the doubtful ones enlarged.",
              },
            ]}
          />
        ),
      },
      {
        id: "keys",
        title: "Keyboard shortcuts",
        short: "Shortcuts",
        content: (
          <>
            <AboutShortcuts
              items={[
                [["1", "2", "3", "4"], "Switch view"],
                [["↑", "↓"], "Previous or next pair"],
                [["Space"], "Walk to the centre, or pause"],
                [["F"], "Fold the arcs at the centre"],
                [["Esc"], "Stop, or clear the choice"],
                [["[", "]"], "Hide or show the side panels"],
              ]}
            />
            <p className="mt-4 text-[14px] text-s-muted">Every shortcut has a button too, for a mouse or a finger.</p>
          </>
        ),
      },
    ],
  };
}
