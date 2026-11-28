import Link from "next/link";
import type { ReactNode } from "react";
import { VerseText } from "@/components/bible/VerseText";
import { StudyIllustration } from "@/components/hub/illustrations";
import { OfflineCopyStatus } from "@/components/offline/OfflineCopyStatus";
import { Kbd } from "@/components/primitives/Kbd";
import { formatReference, toReference } from "@/lib/bible/reference";
import { readPassage } from "@/lib/bible/server";
import { cn } from "@/lib/cn";
import { HOME_HREF } from "@/lib/routes";
import { paletteVars } from "@/studies/palettes";
import { recentStudies, STUDIES, type Study } from "@/studies/registry";
import { CONTAINER, SectionHeading } from "../kit";
import { PlayWhenSeen, Reveal } from "../motion";
import type { SectionProps } from "../sections";

/** Widths of the outline's rows in the miniature, as fractions: a sketch, not data. */
const OUTLINE = [0.92, 0.7, 0.84, 0.62, 0.78, 0.55, 0.88, 0.66, 0.74, 0.5, 0.8];

/** Each feature's text, and anything that follows it (a live line for this device). */
const FEATURES: { title: string; text: ReactNode; after?: ReactNode }[] = [
  {
    title: "On a computer or an iPad",
    text: "By mouse, keyboard or touch. An iPad can keep it on its home screen and open it like an app.",
  },
  { title: "On a phone", text: "Browse every study, and send one to a bigger screen." },
  {
    title: "Search from anywhere",
    text: (
      <>
        Any study, book or verse, from any page
        <span className="pointer-coarse:hidden">
          , with <Kbd>⌘K</Kbd>
        </span>
        .
      </>
    ),
  },
  { title: "A link for every view", text: "Share exactly what you are looking at, down to the verse." },
  {
    title: "Works offline",
    text: "Every study is saved to your device the first time you visit, so it opens on a plane or out of signal.",
    after: <OfflineCopyStatus className="mt-2" />,
  },
];

/**
 * The study frame every study shares, in miniature: the newest study in its
 * own palette, its demo playing in the middle, a verse in the inspector.
 */
function Miniature({ study, verse }: { study: Study; verse: { ref: string; text: string } }) {
  const labels = [
    { text: "The outline", className: "lg:col-span-3" },
    { text: "The picture", className: "lg:col-span-6" },
    { text: "The verses and details", className: "lg:col-span-3" },
  ];
  return (
    <div className="mt-20 max-sm:mt-14">
      {/* Which part is which, over the parts themselves. */}
      <div aria-hidden className="mb-3 grid grid-cols-12 gap-x-0 text-[13px] text-ink-muted max-lg:hidden">
        {labels.map((label, i) => (
          <Reveal key={label.text} delay={300 + i * 120} className={cn("flex items-end gap-2 px-1", label.className)}>
            <span className="h-4 w-px bg-ink-faint" />
            {label.text}
          </Reveal>
        ))}
      </div>
      <Reveal>
        <PlayWhenSeen>
          <figure
            style={paletteVars(study.palette)}
            className="overflow-hidden rounded-plate border border-s-line bg-s-canvas text-s-ink shadow-[0_1px_0_rgb(20_18_16/0.04),0_30px_80px_-40px_rgb(20_18_16/0.35)]"
          >
            <figcaption className="sr-only">
              {study.title} in the study frame: the outline on the left, the picture in the middle, the verses and
              details on the right.
            </figcaption>
            <div aria-hidden className="flex h-11 items-center gap-3 border-b border-s-line bg-s-chrome px-4 text-[13px]">
              <span className="text-s-muted">‹ Index</span>
              <span className="h-4 w-px bg-s-line" />
              <span className="font-semibold">{study.title}</span>
              <span className="ml-auto text-s-muted max-sm:hidden">Share</span>
              <span className="text-s-muted max-sm:hidden">Contribute</span>
            </div>
            <div aria-hidden className="grid grid-cols-1 lg:grid-cols-12">
              <div className="border-r border-s-line bg-s-chrome px-4 py-4 max-lg:hidden lg:col-span-3">
                <p className="text-[12px] font-medium text-s-muted">Pairs</p>
                <ul className="mt-3 space-y-2.5">
                  {OUTLINE.map((w, i) => (
                    <li key={i} className="flex items-center gap-2.5">
                      <span className="w-3 text-[11px] tabular text-s-muted">{String.fromCharCode(65 + i)}</span>
                      <span className={cn("h-1.5 rounded-full", i === 3 ? "bg-s-ink/70" : "bg-s-line")} style={{ width: `${w * 80}%` }} />
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex items-center justify-center px-6 py-6 lg:col-span-6">
                <StudyIllustration id={study.illustration} palette={study.palette} variant="plate" className="block h-auto w-full max-w-[560px]" />
              </div>
              <div className="border-l border-s-line bg-s-chrome px-5 py-4 max-lg:hidden lg:col-span-3">
                <p className="flex gap-4 text-[12px]">
                  <span className="font-medium">Verses</span>
                  <span className="text-s-muted">Details</span>
                </p>
                <p className="mt-4 font-scripture text-[14px] leading-[1.7]">
                  <VerseText text={verse.text} />
                </p>
                <p className="mt-3 text-[12px] text-s-muted">{verse.ref}</p>
              </div>
            </div>
            <div aria-hidden className="flex h-7 items-center justify-between border-t border-s-line bg-s-chrome px-4 text-[11px] text-s-muted">
              {study.facts?.slice(0, 2).map(([label, value]) => (
                <span key={label}>
                  {label} {value}
                </span>
              ))}
            </div>
          </figure>
        </PlayWhenSeen>
      </Reveal>
    </div>
  );
}

/** "Every study is its own small app with the same frame", and where they all are. */
export function OneFrame({ id, number, title }: SectionProps) {
  // The newest study, with the first verse of its first book in the inspector.
  const [study] = recentStudies(1);
  const ref = toReference(`${study && study.books !== "all" ? study.books[0] : "GEN"} 1:1`);
  const [verse] = readPassage(ref);
  const live = STUDIES.filter((s) => s.status === "live").length;
  const planned = STUDIES.length - live;

  return (
    <div className={cn(CONTAINER, "py-32 max-sm:py-20")}>
      <SectionHeading
        id={id}
        number={number}
        title={title}
        lede={
          <>
            Every study is its own small app with the same frame: an outline on the left, the picture in the middle, the
            verses and details on the right. Each takes one thing and draws it, with every verse one click away.
          </>
        }
      />

      {study ? <Miniature study={study} verse={{ ref: formatReference(ref), text: verse.t }} /> : null}

      <ul className="mt-16 grid grid-cols-1 gap-x-10 sm:grid-cols-2 lg:grid-cols-6">
        {/* Three across, then two: a row of thirds over a row of halves. */}
        {FEATURES.map((f, i) => (
          <Reveal as="li" key={f.title} delay={i * 90} className={cn("border-t border-paper-line py-5", i < 3 ? "lg:col-span-2" : "lg:col-span-3")}>
            <h3 className="text-[16px] font-semibold tracking-[-0.01em]">{f.title}</h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{f.text}</p>
            {f.after}
          </Reveal>
        ))}
      </ul>

      <Reveal className="mt-14 flex flex-wrap items-end justify-between gap-8 rounded-plate border border-paper-line bg-paper-raised px-8 py-7 max-sm:px-6">
        <dl className="flex gap-12">
          <div>
            <dt className="text-[13px] text-ink-muted">Live</dt>
            <dd className="mt-1 text-[48px] leading-none font-semibold tracking-[-0.04em] tabular [font-stretch:115%]">{live}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-ink-muted">Planned</dt>
            <dd className="mt-1 text-[48px] leading-none font-semibold tracking-[-0.04em] text-ink-muted tabular [font-stretch:115%]">
              {planned}
            </dd>
          </div>
        </dl>
        <p className="max-w-[40ch] text-[15px] leading-relaxed text-ink-muted">
          Studies of maps, time, people, symbols and language are on the way. New ones appear on the index as they are
          built.
        </p>
        <Link
          href={`${HOME_HREF}#contents`}
          className="inline-flex h-11 items-center rounded-control bg-ink px-5 text-[15px] font-semibold text-paper transition-colors hover:bg-black active:bg-black"
        >
          Browse studies
        </Link>
      </Reveal>
    </div>
  );
}
