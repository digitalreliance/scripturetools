import type { ReactNode } from "react";
import { formatReference } from "@/lib/bible/reference";
import { XREFS_CREDIT } from "@/lib/xrefs/credit";
import { readChapterArcsSummary } from "@/lib/xrefs/server";
import { SITE } from "@/lib/site";
import { BOOK_VERSES, CHAPTER_TOTAL, extremes, VERSE_TOTAL } from "./whole-bible";
import { WholeBible, type Caption } from "./WholeBible";

const fmt = (n: number) => n.toLocaleString("en-US");

const link =
  "underline decoration-cover-line underline-offset-3 transition-colors hover:text-cover-ink hover:decoration-cover-muted";

/** Wide layouts set the number on the left and its sentence on the right. */
function Stage({ count, unit, children }: { count: number; unit: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-y-4 lg:grid-cols-12 lg:items-end lg:gap-x-10">
      <h2 className="flex flex-wrap items-baseline gap-x-4 lg:col-span-7">
        <span className="relative inline-block text-[clamp(56px,9vw,72px)] leading-[0.9] font-semibold tracking-[-0.045em] tabular [font-stretch:118%] lg:text-[clamp(72px,7.4vw,112px)]">
          {/* The final figure holds the width, so the unit beside it stays put while the count runs up. */}
          <span className="invisible">{fmt(count)}</span>
          <span aria-hidden data-count={count} className="absolute inset-0">
            {fmt(count)}
          </span>
        </span>
        <span className="text-[clamp(24px,3.2vw,40px)] font-medium tracking-[-0.025em] text-cover-muted [font-stretch:112%]">
          {unit}
        </span>
      </h2>
      <div className="max-w-[54ch] text-[16px] leading-[1.6] text-cover-muted lg:col-span-5 lg:pb-2 lg:text-[17px]">
        {children}
      </div>
    </div>
  );
}

/**
 * The page's opening: its title over every verse of the King James Bible,
 * then the four counts the figure draws. Every number is computed from the
 * installed data, never typed in.
 */
export function Opening() {
  const e = extremes();
  const xrefs = readChapterArcsSummary();

  const captions: Caption[] = [
    {
      id: "hero",
      content: (
        <div className="grid grid-cols-1 gap-y-5 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <div className="lg:col-span-7">
            <p className="text-[15px] text-cover-muted">About {SITE.name}</p>
            <h1 className="mt-4 max-w-[16ch] text-[clamp(40px,10vw,56px)] leading-[0.95] font-semibold tracking-[-0.035em] text-balance [font-stretch:118%] md:text-[clamp(56px,5.6vw,80px)]">
              Made to show what is already in the Bible.
            </h1>
          </div>
          <p className="max-w-[54ch] text-[17px] leading-[1.6] text-cover-muted lg:col-span-5 lg:pb-1.5 lg:text-[18px]">
            {SITE.name} is a growing set of studies: visual, interactive tools built on the King James text. Each one
            takes one thing (the shape of a book, a journey, a family line, a pattern of words) and draws it, with every
            verse one click away.
          </p>
        </div>
      ),
    },
    {
      id: "verses",
      label: "Verses",
      content: (
        <Stage count={VERSE_TOTAL} unit="verses">
          The whole King James Bible, one mark to a verse, in reading order from Genesis to Revelation. Each colour is a
          part of the Bible, from the Law to Revelation; alternate books are lighter.
        </Stage>
      ),
    },
    {
      id: "books",
      label: "Books",
      content: (
        <Stage count={BOOK_VERSES.length} unit="books">
          Set like words in lines of type, each as long as it has verses. {e.longestBook.name} is the longest, at{" "}
          {fmt(e.longestBook.verses)} verses; {e.shortestBook.name} the shortest, at {e.shortestBook.verses}.
        </Stage>
      ),
    },
    {
      id: "chapters",
      label: "Chapters",
      content: (
        <Stage count={CHAPTER_TOTAL} unit="chapters">
          Hung from one line, Genesis to Revelation, each as long as it has verses.{" "}
          {formatReference({ book: e.longestChapter.book, chapter: e.longestChapter.chapter })} is the longest, at{" "}
          {e.longestChapter.verses}; {formatReference({ book: e.shortestChapter.book, chapter: e.shortestChapter.chapter })}{" "}
          the shortest, at {e.shortestChapter.verses}.
        </Stage>
      ),
    },
    {
      id: "xrefs",
      label: "Cross references",
      content: (
        <Stage count={xrefs.totals.kept} unit="cross references">
          Every reference in an open dataset that falls on a KJV verse. The {fmt(xrefs.totals.linksKept)} strongest links
          between chapters rise as arcs, as they do on the index&rsquo;s cover.{" "}
          <span className="mt-3 block text-[13px]">
            Cross references from{" "}
            <a className={link} href={XREFS_CREDIT.url}>
              OpenBible.info
            </a>
            , licensed{" "}
            <a className={link} href={XREFS_CREDIT.licenseUrl}>
              {XREFS_CREDIT.license}
            </a>
            ; adapted for the KJV.
          </span>
        </Stage>
      ),
    },
  ];

  return <WholeBible captions={captions} legendLabel="Colour key: the parts of the Bible" />;
}
