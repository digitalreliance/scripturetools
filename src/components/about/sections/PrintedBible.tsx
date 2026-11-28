import type { ReactNode } from "react";
import Link from "next/link";
import { VerseText } from "@/components/bible/VerseText";
import { formatReference, toReference } from "@/lib/bible/reference";
import { readPassage } from "@/lib/bible/server";
import { cn } from "@/lib/cn";
import { HOME_HREF } from "@/lib/routes";
import { CONTAINER, SectionHeading } from "../kit";
import { Reveal } from "../motion";
import type { SectionProps } from "../sections";

/**
 * Each specimen sets one verse with the rest of it greyed, so the device it
 * shows stands out in full ink: `focus` names the markup to keep (VerseText's
 * data attributes).
 */
const SPECIMENS: { name: string; reference: string; focus: string | null; note: string }[] = [
  {
    name: "Red letters",
    reference: "MAT 4:19",
    focus: "[data-wj]",
    note: "The words of Christ in rubrication red, as red-letter editions print them.",
  },
  {
    name: "Supplied words",
    reference: "PSA 119:105",
    focus: "[data-supplied]",
    note: "Words the translators supplied for sense, in italics, as the 1769 text sets them.",
  },
  {
    name: "The divine name",
    reference: "PSA 23:1",
    focus: "[data-divine-name]",
    note: "LORD and GOD in small capitals, where the King James text prints them so.",
  },
  {
    name: "Baskerville",
    reference: "GEN 1:1",
    focus: null,
    note: "Every verse is set in Baskerville, the face of the famous 1763 Cambridge Bible.",
  },
];

/** Focus classes: the verse in grey, its device in ink (red letters keep their red). */
const FOCUS: Record<string, string> = {
  "[data-wj]": "text-ink-faint/80",
  "[data-supplied]": "text-ink-faint/80 [&_[data-supplied]]:text-ink",
  "[data-divine-name]": "text-ink-faint/80 [&_[data-divine-name]]:text-ink",
};

/** The index's devices, borrowed from the printed Bible, each as a small drawing. */
const DEVICES: { name: string; text: ReactNode; art: ReactNode }[] = [
  {
    name: "The cover",
    text: "Black calfskin with a blind-tooled border, and the whole Bible’s cross references on it.",
    art: (
      <>
        <rect x={1} y={1} width={70} height={46} rx={5} fill="var(--color-cover)" />
        <rect x={4} y={4} width={64} height={40} rx={3.5} fill="none" stroke="rgb(242 238 230 / 0.2)" />
        {[10, 18, 26].map((r, i) => (
          <path key={r} d={`M${36 - r} 36a${r} ${r * 0.7} 0 0 1 ${r * 2} 0`} fill="none" stroke={["#e2553a", "#2b93a0", "#9a4fc4"][i]} strokeWidth={1.2} />
        ))}
      </>
    ),
  },
  {
    name: "The contents",
    text: "Every study, grouped like the contents page at the front of a Bible.",
    art: (
      <>
        <rect x={1} y={1} width={70} height={46} rx={5} fill="var(--color-paper-raised)" stroke="var(--color-paper-line)" />
        {[11, 19, 27, 35].map((y, i) => (
          <g key={y}>
            <path d={`M9 ${y}h${[22, 30, 18, 26][i]}`} stroke="var(--color-ink)" strokeWidth={2} strokeLinecap="round" />
            <path d={`M${[35, 43, 31, 39][i]} ${y}H56`} stroke="var(--color-ink-faint)" strokeDasharray="1 2.5" />
            <path d={`M60 ${y}h3`} stroke="var(--color-ink)" strokeWidth={2} strokeLinecap="round" />
          </g>
        ))}
      </>
    ),
  },
  {
    name: "The thumb index",
    text: "Tabs on the fore-edge, one for each part of the contents, the current one pulled out.",
    art: (
      <>
        <rect x={1} y={1} width={60} height={46} rx={5} fill="var(--color-paper-raised)" stroke="var(--color-paper-line)" />
        {[6, 15, 24, 33].map((y, i) => (
          <rect key={y} x={i === 1 ? 50 : 54} y={y} width={i === 1 ? 21 : 17} height={7} rx={2} fill={i === 1 ? "var(--color-ink)" : "var(--color-paper-sunk)"} stroke="var(--color-paper-line)" />
        ))}
      </>
    ),
  },
  {
    name: "Running heads",
    text: "A line at the top of every study, and of this page, naming where you are.",
    art: (
      <>
        <rect x={1} y={1} width={70} height={46} rx={5} fill="var(--color-paper-raised)" stroke="var(--color-paper-line)" />
        <path d="M1 12h70" stroke="var(--color-paper-line)" />
        <path d="M8 7h14" stroke="var(--color-ink)" strokeWidth={2} strokeLinecap="round" />
        <path d="M27 7h20" stroke="var(--color-ink-faint)" strokeWidth={2} strokeLinecap="round" />
        {[20, 26, 32, 38].map((y, i) => (
          <path key={y} d={`M8 ${y}h${[56, 50, 54, 34][i]}`} stroke="var(--color-paper-line)" strokeWidth={2} strokeLinecap="round" />
        ))}
      </>
    ),
  },
];

/** The design's devices, from the printed Bible: DESIGN.md's "The book is the interface". */
export function PrintedBible({ id, number, title }: SectionProps) {
  return (
    <div className={cn(CONTAINER, "py-32 max-sm:py-20")}>
      <SectionHeading
        id={id}
        number={number}
        title={title}
        lede="The design borrows its devices from the printed Bible and gives each one a job. The text keeps the marks its printers set; the pages keep the shape of the book."
      />

      <div className="mt-20 grid grid-cols-1 border-t border-l border-paper-line max-sm:mt-14 md:grid-cols-2">
        {SPECIMENS.map((s, i) => {
          const ref = toReference(s.reference);
          const [verse] = readPassage(ref);
          return (
            <Reveal
              key={s.name}
              delay={(i % 2) * 120}
              className="flex flex-col border-r border-b border-paper-line px-10 pt-9 pb-8 max-sm:px-6 max-sm:pt-7"
            >
              <p className="flex items-baseline justify-between gap-4">
                <span className="text-[13px] text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[13px] text-ink-muted">{formatReference(ref)}</span>
              </p>
              <h3 className="mt-6 text-[24px] font-semibold tracking-[-0.02em] [font-stretch:110%]">{s.name}</h3>
              <p
                className={cn(
                  "mt-6 mb-8 font-scripture leading-[1.4] text-pretty",
                  s.focus ? cn("text-[clamp(24px,2.6vw,32px)]", FOCUS[s.focus]) : "text-[clamp(30px,3.6vw,46px)] leading-[1.2]",
                )}
              >
                <VerseText text={verse.t} />
              </p>
              <p className="mt-auto max-w-[44ch] text-[14px] leading-relaxed text-ink-muted">{s.note}</p>
            </Reveal>
          );
        })}
      </div>

      <ul className="mt-16 grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {DEVICES.map((d, i) => (
          <Reveal as="li" key={d.name} delay={i * 90}>
            <svg viewBox="0 0 72 48" aria-hidden className="h-12 w-auto">
              {d.art}
            </svg>
            <h3 className="mt-4 text-[16px] font-semibold tracking-[-0.01em]">{d.name}</h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{d.text}</p>
          </Reveal>
        ))}
      </ul>
      <Reveal className="mt-10">
        <Link href={HOME_HREF} className="text-[15px] font-medium underline decoration-paper-line underline-offset-4 transition-colors hover:decoration-ink">
          See them on the index
        </Link>
      </Reveal>
    </div>
  );
}
