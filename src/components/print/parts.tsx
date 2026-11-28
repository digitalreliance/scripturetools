import type { CSSProperties, ReactNode } from "react";
import { Passage, type PassageVerseInput } from "@/components/bible/Passage";
import { cn } from "@/lib/cn";
import { assertPrintable } from "./budget";

/**
 * The parts a printout is written with, so every printout in the book reads
 * the same: sizes in points and millimetres (they print at exactly that
 * size), Archivo for everything but Scripture, Libre Baskerville for
 * Scripture, ink on white, and colour only where it carries data.
 *
 * Each part is one block's worth or less. A block is what PrintDocument
 * keeps whole on a page: wrap each in `PrintBlock`'s `content`.
 */

/** Hairline colour on paper, dark enough for a home printer. */
export const printLine = "border-[var(--print-line)]";

/** A section's opening: a rule, its title and a line on what it holds. */
export function PrintSection({ title, lede, className }: { title: string; lede?: ReactNode; className?: string }) {
  return (
    <header data-print-section="" className={cn("mt-[9mm] border-t-[0.35mm] border-ink pt-[3mm]", className)}>
      <h2 className="text-[17pt] leading-[1.1] font-semibold tracking-[-0.02em] [font-stretch:112%]">{title}</h2>
      {lede ? <p className="mt-[2mm] max-w-[140mm] text-[9.5pt] leading-[1.5] text-pretty text-ink-muted">{lede}</p> : null}
    </header>
  );
}

/** A heading inside a section. */
export function PrintSubhead({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={cn("mt-[6mm] text-[10.5pt] leading-[1.25] font-semibold tracking-[-0.01em]", className)}>{children}</h3>;
}

/** Paragraphs of explanation, in Archivo. */
export function PrintProse({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mt-[3mm] max-w-[150mm] space-y-[2mm] text-[9.5pt] leading-[1.55] text-pretty [&_strong]:font-semibold", className)}>
      {children}
    </div>
  );
}

/** Labelled values on hairlines, the way the site lays out facts. */
export function PrintFacts({ items, className }: { items: readonly (readonly [label: string, value: ReactNode])[]; className?: string }) {
  return (
    <dl className={cn("grid border-t-[0.25mm] border-ink", className)} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map(([label, value]) => (
        <div key={label} className={cn("border-r-[0.2mm] py-[2mm] pr-[3mm] pl-[3mm] first:pl-0 last:border-r-0", printLine)}>
          <dt className="text-[7.5pt] text-ink-muted">{label}</dt>
          <dd className="mt-[0.8mm] text-[10pt] leading-[1.25] font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Numbers worth setting large, each with its unit and what it counts. */
export function PrintNumbers({
  items,
  className,
}: {
  items: readonly { value: ReactNode; unit?: string; label: string }[];
  className?: string;
}) {
  return (
    <dl className={cn("grid gap-x-[5mm] gap-y-[4mm]", className)} style={{ gridTemplateColumns: `repeat(${Math.min(items.length, 4)}, minmax(0, 1fr))` }}>
      {items.map((item) => (
        // The label reads after its number; in the markup it comes first, as a term before its value.
        <div key={item.label} className={cn("flex flex-col-reverse justify-end border-t-[0.25mm] pt-[2mm]", printLine)}>
          <dt className="mt-[1.5mm] text-[8pt] leading-[1.35] text-ink-muted">{item.label}</dt>
          <dd className="text-[18pt] leading-none font-semibold tracking-[-0.02em] tabular">
            {item.value}
            {item.unit ? <span className="ml-[1.2mm] text-[8.5pt] font-medium tracking-normal text-ink-muted">{item.unit}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A drawing with its caption. */
export function PrintFigure({ caption, children, className }: { caption?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <figure className={cn("mt-[5mm]", className)}>
      {children}
      {caption ? <figcaption className="mt-[2mm] max-w-[150mm] text-[8pt] leading-[1.45] text-pretty text-ink-muted">{caption}</figcaption> : null}
    </figure>
  );
}

/** A framed note: what to keep in mind. */
export function PrintCallout({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <aside className={cn("mt-[5mm] rounded-[2mm] border-[0.3mm] border-ink px-[5mm] py-[4mm]", className)}>
      <h3 className="text-[10.5pt] font-semibold">{title}</h3>
      <div className="mt-[2mm] text-[9pt] leading-[1.5]">{children}</div>
    </aside>
  );
}

/** A plain list, each item on a hairline. */
export function PrintList({ items, className }: { items: readonly ReactNode[]; className?: string }) {
  return (
    <ul className={cn("mt-[2mm]", className)}>
      {items.map((item, i) => (
        <li key={i} className={cn("relative border-b-[0.2mm] py-[1.6mm] pl-[4mm] text-pretty last:border-b-0", printLine)}>
          <span aria-hidden className="absolute top-[3.6mm] left-0 size-[1.2mm] rounded-full bg-ink" />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** A box to tick, for the reader's own progress. */
export function PrintCheck({ className }: { className?: string }) {
  return <span aria-hidden className={cn("inline-block size-[3.2mm] shrink-0 rounded-[0.5mm] border-[0.3mm] border-ink", className)} />;
}

/**
 * Ruled lines to write on, `gap` millimetres apart: `count` of them, or as
 * many as fill the space left (`fill`, inside a flex column).
 */
export function PrintRules({ count, fill, gap = 8, className }: { count?: number; fill?: boolean; gap?: number; className?: string }) {
  if (fill) {
    // More lines than any page holds, clipped to the space left: real hairlines, which print crisply everywhere.
    return (
      <div aria-hidden className={cn("min-h-[16mm] flex-1 overflow-hidden", className)}>
        {Array.from({ length: Math.ceil(240 / gap) }, (_, i) => (
          <div key={i} className={cn("border-b-[0.2mm]", printLine)} style={{ height: `${gap}mm` }} />
        ))}
      </div>
    );
  }
  return (
    <div aria-hidden className={className}>
      {Array.from({ length: count ?? 1 }, (_, i) => (
        <div key={i} className={cn("border-b-[0.2mm]", printLine)} style={{ height: `${gap}mm` }} />
      ))}
    </div>
  );
}

/** A few exact words of Scripture, set in the Bible's face. */
export function PrintQuote({ children, christ }: { children: ReactNode; christ?: boolean }) {
  return (
    <q className={cn("font-scripture text-[0.95em] italic", christ && "text-rubric")} style={{ quotes: "“ ” ‘ ’" }}>
      {children}
    </q>
  );
}

/**
 * A passage of the KJV, set for reading on paper: Baskerville, small verse
 * numbers, the translators' supplied words in italic and the words of Christ
 * in red. `highlight` phrases are underlined in `color` (and keep a faint
 * tint), so they show on a black-and-white printer too.
 *
 * Only a short passage is printed in full (SCRIPTURE_BUDGET.passageWords,
 * ./budget.ts): a longer one stops the build. Point to it with
 * PrintReference instead (./Reference.tsx).
 */
export function PrintPassage({
  verses,
  highlight,
  color = "currentColor",
  showNumbers = true,
  className,
  style,
}: {
  verses: readonly PassageVerseInput[];
  highlight?: readonly string[];
  color?: string;
  /** Small verse numbers (default true). */
  showNumbers?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const first = verses[0];
  const last = verses[verses.length - 1];
  if (first && last) assertPrintable(verses, `The passage ${first.chapter}:${first.n}–${last.chapter}:${last.n}`);
  return (
    <div
      className={cn(
        "font-scripture text-[9pt] leading-[1.6] text-pretty hyphens-auto",
        "[&_mark]:underline [&_mark]:decoration-(--print-mark) [&_mark]:decoration-[0.35mm] [&_mark]:underline-offset-[0.7mm]",
        className,
      )}
      lang="en"
      style={
        {
          "--print-mark": color,
          "--scripture-highlight": `color-mix(in oklab, ${color} 9%, transparent)`,
          "--scripture-paragraph-gap": "0.45em",
          ...style,
        } as CSSProperties
      }
    >
      <Passage verses={verses} highlight={highlight} showNumbers={showNumbers} />
    </div>
  );
}
