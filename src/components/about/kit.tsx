import { Fragment, type CSSProperties, type ReactNode } from "react";
import { VerseText } from "@/components/bible/VerseText";
import { splitMarkedWords } from "@/lib/bible/markup";
import { formatReference, toReference } from "@/lib/bible/reference";
import { readPassage } from "@/lib/bible/server";
import { cn } from "@/lib/cn";
import { Reveal, ScrollTrack } from "./motion";
import styles from "./about.module.css";

/**
 * Building blocks for About sections, so a new section looks like the rest
 * without new CSS: the section frame, its chapter-opening heading, prose and
 * scripture that come up to full ink as they are read, and entrances.
 */

/** India paper, or the black calfskin of the cover. */
export type Tone = "paper" | "cover";

/** The page's measure, the same as the index's cover. */
export const CONTAINER = "mx-auto max-w-[1320px] px-5 sm:px-8 md:px-14";

const TONE_CLASS: Record<Tone, string> = {
  paper: "bg-paper text-ink",
  cover: "theme-cover bg-cover text-cover-ink",
};

/**
 * One section of the About page. `data-about-section` lets the running head
 * name it and match its tone while it is on screen.
 */
export function AboutSection({
  id,
  title,
  tone,
  className,
  children,
}: {
  id: string;
  title: string;
  tone: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-about-section=""
      data-title={title}
      data-tone={tone}
      className={cn("relative isolate scroll-mt-14", TONE_CLASS[tone], className)}
    >
      {tone === "cover" ? (
        <div aria-hidden className="grain pointer-events-none absolute inset-0 -z-10 opacity-70 mix-blend-soft-light" />
      ) : null}
      {children}
    </section>
  );
}

/** A title whose words rise from behind their line when it first comes into view. */
export function RisingTitle({
  as: Tag = "h2",
  id,
  text,
  className,
  delay = 0,
}: {
  as?: "h1" | "h2" | "h3" | "p";
  id?: string;
  text: string;
  className?: string;
  delay?: number;
}) {
  const words = text.split(" ");
  return (
    <Reveal as={Tag} delay={delay} className={className}>
      <span id={id} className="sr-only">
        {text}
      </span>
      <span aria-hidden>
        {words.map((word, w) => (
          <Fragment key={w}>
            {w > 0 ? " " : null}
            <span className={styles.titleLine}>
              <span className={styles.titleWord} style={{ "--w": w } as CSSProperties}>
                {word}
              </span>
            </span>
          </Fragment>
        ))}
      </span>
    </Reveal>
  );
}

/**
 * A section's opening, like a chapter opening in a printed Bible: its number
 * on a hairline, the title, and a lede beside it.
 */
export function SectionHeading({
  id,
  number,
  title,
  tone = "paper",
  lede,
  className,
}: {
  id: string;
  number: number;
  title: string;
  tone?: Tone;
  lede?: ReactNode;
  className?: string;
}) {
  const muted = tone === "cover" ? "text-cover-muted" : "text-ink-muted";
  const line = tone === "cover" ? "bg-cover-line" : "bg-paper-line";
  return (
    <header className={cn("grid grid-cols-1 gap-y-7 lg:grid-cols-12 lg:gap-x-10", className)}>
      <Reveal className={cn("flex items-center gap-4 text-[13px] tabular lg:col-span-12", muted)}>
        <span aria-hidden className="w-6">
          {String(number).padStart(2, "0")}
        </span>
        <span aria-hidden className={cn("h-px flex-1", line)} />
      </Reveal>
      <RisingTitle
        id={`${id}-title`}
        text={title}
        className="text-[clamp(40px,7vw,56px)] leading-[0.98] font-semibold tracking-[-0.035em] text-balance [font-stretch:115%] lg:col-span-7 lg:text-[clamp(56px,5.4vw,80px)]"
      />
      {lede ? (
        <Reveal delay={160} className={cn("max-w-[52ch] text-[17px] leading-[1.65] lg:col-span-5 lg:self-end", muted)}>
          {lede}
        </Reveal>
      ) : null}
    </header>
  );
}

/**
 * Text that comes up to full ink, word by word, as the reader reaches it.
 * `text` may carry KJV markup (`<i>`, `<j>`, `<n>`): each word is rendered by
 * `<VerseText>`, so italics, red letters and small capitals are kept.
 */
export function ScrollWords({
  text,
  as = "p",
  className,
}: {
  text: string;
  as?: "p" | "span" | "div";
  className?: string;
}) {
  const words = splitMarkedWords(text);
  return (
    <ScrollTrack
      as={as}
      track={{ mode: "reveal", start: 0.86, end: 0.52 }}
      className={className}
      style={{ "--n": words.length } as CSSProperties}
    >
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 ? " " : null}
          <span className={styles.word} style={{ "--i": i } as CSSProperties}>
            <VerseText text={word} />
          </span>
        </Fragment>
      ))}
    </ScrollTrack>
  );
}

/**
 * One verse, read from the KJV data at build time and set large in
 * Baskerville, coming up to full ink as it is read, with its reference.
 */
export function ScriptureQuote({
  reference,
  tone = "paper",
  className,
  textClassName,
  align = "start",
}: {
  /** A single verse, e.g. "PSA 115:1". */
  reference: string;
  tone?: Tone;
  className?: string;
  textClassName?: string;
  align?: "start" | "center";
}) {
  const ref = toReference(reference);
  const [verse] = readPassage(ref);
  return (
    <figure className={cn(align === "center" && "text-center", className)}>
      <blockquote>
        <ScrollWords
          text={verse.t}
          className={cn(
            "font-scripture text-[clamp(28px,4.2vw,56px)] leading-[1.28] tracking-[-0.012em] text-pretty [hanging-punctuation:first]",
            textClassName,
          )}
        />
      </blockquote>
      <figcaption className={cn("mt-6 text-[14px]", tone === "cover" ? "text-cover-muted" : "text-ink-muted")}>
        {formatReference(ref)}
      </figcaption>
    </figure>
  );
}

/** Labelled values on a hairline grid, the way the index lays out facts. */
export function Facts({
  items,
  tone = "paper",
  className,
}: {
  items: readonly { label: string; value: ReactNode }[];
  tone?: Tone;
  className?: string;
}) {
  const muted = tone === "cover" ? "text-cover-muted" : "text-ink-muted";
  const line = tone === "cover" ? "border-cover-line" : "border-paper-line";
  return (
    <dl className={cn("grid grid-cols-1 gap-x-10 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {items.map((item, i) => (
        <Reveal key={item.label} delay={(i % 3) * 90} className={cn("border-t py-5", line)}>
          <dt className={cn("text-[13px]", muted)}>{item.label}</dt>
          <dd className="mt-1.5 text-[16px] leading-snug font-medium">{item.value}</dd>
        </Reveal>
      ))}
    </dl>
  );
}
