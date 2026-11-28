import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Kbd } from "@/components/primitives/Kbd";
import { cn } from "@/lib/cn";

/**
 * The parts a study's About is written with. StudyShell's About sheet frames
 * them (hero, contents, closing row); a study fills its sections with these,
 * so every study's About reads as one family. Server-safe and themed by the
 * study palette (--s-*). Sizes assume the sheet's `@container/about` column.
 *
 * Every About answers, in this order: what the study is, why it is worth the
 * reader's time, how to read it, where to start; then, as the study needs,
 * how its numbers are made, what to keep in mind, its sources and its keys.
 */

/** A section of a study's About: one entry in the sheet's contents. */
export interface AboutSection {
  /** Unique within the About; becomes the element id `about-<id>`. */
  id: string;
  title: string;
  /** A shorter name for the contents list, when the title is long. */
  short?: string;
  content: ReactNode;
}

/** What a study gives StudyShell for its About sheet. */
export interface StudyAboutContent {
  /** One or two sentences under the title: what the study is. */
  lede: ReactNode;
  /** The study's illustration, rendered on the server (see the study's page). */
  figure?: ReactNode;
  /** Labelled values beside the lede, e.g. ["Pairs", "51"]. */
  facts?: readonly (readonly [label: string, value: ReactNode])[];
  sections: readonly AboutSection[];
}

/** A button or link in a section, or in the sheet's closing row. */
export const aboutButton =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-control border border-s-line bg-s-raised px-3.5 text-ui font-medium text-s-ink transition-[border-color,filter] duration-120 select-none hover:border-s-muted/60 active:brightness-95 pointer-coarse:h-11 pointer-coarse:px-4 [&_svg]:size-4 [&_svg]:shrink-0";

/** The same, filled: the one main action of a section. */
export const aboutPrimaryButton =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-control bg-s-accent px-3.5 text-ui font-semibold text-s-on-accent transition-[filter] duration-120 select-none hover:brightness-110 active:brightness-95 pointer-coarse:h-11 pointer-coarse:px-4 [&_svg]:size-4 [&_svg]:shrink-0";

/** The opening paragraph of a section: larger, in ink. */
export function AboutLead({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("max-w-[62ch] text-[18px] leading-[1.6] text-pretty text-s-ink", className)}>{children}</p>;
}

/** Body copy: one or more paragraphs. */
export function AboutProse({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("max-w-[68ch] space-y-4 text-[15px] leading-[1.7] text-pretty text-s-ink [&_em]:italic", className)}>
      {children}
    </div>
  );
}

/**
 * A phrase of Scripture quoted inside UI copy, set in the Scripture face:
 * exact KJV words only, and `christ` for words of Christ (red letter).
 */
export function AboutQuote({ children, christ = false }: { children: ReactNode; christ?: boolean }) {
  return <q className={cn("font-scripture text-[0.97em]", christ && "text-(--scripture-wj)")}>{children}</q>;
}

/** A drawing that explains an idea, with a caption beneath. */
export function AboutFigure({ children, caption, className }: { children: ReactNode; caption?: ReactNode; className?: string }) {
  return (
    <figure className={cn("overflow-hidden rounded-panel border border-s-line bg-s-raised", className)}>
      <div className="px-5 pt-5 pb-4 select-none">{children}</div>
      {caption ? (
        <figcaption className="border-t border-s-line bg-s-chrome px-5 py-3 text-[13px] leading-relaxed text-s-muted">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export interface AboutPoint {
  icon: ReactNode;
  title: ReactNode;
  body: ReactNode;
}

/** Reasons or features, each with an icon: two to a row where there is room. */
export function AboutPoints({ points, className }: { points: readonly AboutPoint[]; className?: string }) {
  return (
    <ul
      className={cn(
        "grid gap-px overflow-hidden rounded-panel border border-s-line bg-s-line @2xl/about:grid-cols-2",
        className,
      )}
    >
      {points.map((point, i) => (
        <li key={i} className="bg-s-raised p-5 @2xl/about:[&:last-child:nth-child(odd)]:col-span-2">
          <span
            aria-hidden
            className="inline-flex size-9 items-center justify-center rounded-control border border-s-line bg-s-chrome text-s-ink [&_svg]:size-[18px]"
          >
            {point.icon}
          </span>
          <h4 className="mt-4 text-[15px] leading-snug font-semibold tracking-[-0.01em]">{point.title}</h4>
          <p className="mt-1.5 text-[14px] leading-relaxed text-pretty text-s-muted">{point.body}</p>
        </li>
      ))}
    </ul>
  );
}

export interface AboutNumber {
  value: ReactNode;
  /** Set smaller after the value, e.g. "verses". */
  unit?: ReactNode;
  label: ReactNode;
}

/** Key numbers set large, as on a specification sheet. */
export function AboutNumbers({ items, className }: { items: readonly AboutNumber[]; className?: string }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-s-line bg-s-line @2xl/about:grid-cols-4",
        className,
      )}
    >
      {items.map((item, i) => (
        <div key={i} className="flex flex-col-reverse justify-end gap-1 bg-s-raised px-4 py-4">
          <dt className="text-[12.5px] leading-snug text-s-muted">{item.label}</dt>
          <dd className="tabular text-[28px] leading-none font-semibold tracking-[-0.02em] [font-stretch:112%]">
            {item.value}
            {item.unit ? <span className="ml-1 text-[14px] font-medium tracking-normal text-s-muted [font-stretch:100%]">{item.unit}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export interface AboutAction {
  /** Left mark: an icon, or a swatch the study draws. */
  mark: ReactNode;
  title: ReactNode;
  body: ReactNode;
  /** Small right-aligned detail beside the title, e.g. a reference. */
  meta?: ReactNode;
  /** A keyboard shortcut for the same thing, shown where there is a keyboard. */
  shortcut?: string;
  onSelect: () => void;
}

/** Things to do, each a card that does it: open a view, go to a passage. */
export function AboutActions({ items, className }: { items: readonly AboutAction[]; className?: string }) {
  return (
    <ul className={cn("grid gap-3 @2xl/about:grid-cols-2", className)}>
      {items.map((item, i) => (
        <li key={i} className="flex">
          <button
            type="button"
            onClick={item.onSelect}
            className="group flex w-full items-start gap-3.5 rounded-panel border border-s-line bg-s-raised p-4 text-left transition-[border-color,background-color] duration-120 select-none hover:border-s-muted/50 active:bg-s-chrome pointer-coarse:p-5"
          >
            <span aria-hidden className="shrink-0 [&_svg]:size-[18px]">
              {item.mark}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-[15px] leading-snug font-semibold tracking-[-0.01em]">{item.title}</span>
                {item.meta || item.shortcut ? (
                  <span className="flex shrink-0 items-center gap-2 text-[12.5px] text-s-muted tabular">
                    {item.meta}
                    {item.shortcut ? <Kbd className="pointer-coarse:hidden">{item.shortcut}</Kbd> : null}
                  </span>
                ) : null}
              </span>
              <span className="mt-1 block text-[14px] leading-relaxed text-pretty text-s-muted">{item.body}</span>
            </span>
            <ArrowRight
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-s-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-s-ink"
            />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** An icon mark for AboutActions, in the same tile as AboutPoints. */
export function AboutIconMark({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex size-9 items-center justify-center rounded-control border border-s-line bg-s-chrome text-s-ink">
      {children}
    </span>
  );
}

/** A boxed note, for what to keep in mind while using the study. */
export function AboutCallout({
  icon,
  title,
  children,
  className,
}: {
  icon: ReactNode;
  title: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <aside className={cn("rounded-panel border border-s-line bg-s-chrome p-5 @2xl/about:p-6", className)}>
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-control border border-s-line bg-s-raised text-s-ink [&_svg]:size-[18px]"
        >
          {icon}
        </span>
        <p className="text-[16px] font-semibold tracking-[-0.01em]">{title}</p>
      </div>
      <div className="mt-4 text-[14.5px] leading-relaxed text-s-ink">{children}</div>
    </aside>
  );
}

/** A plain list with hairline markers, for notes inside a callout or a section. */
export function AboutList({ items, className }: { items: readonly ReactNode[]; className?: string }) {
  return (
    <ul className={cn("space-y-3", className)}>
      {items.map((item, i) => (
        <li key={i} className="relative pl-5 text-pretty before:absolute before:top-[0.7em] before:left-0 before:h-px before:w-2.5 before:bg-s-muted">
          {item}
        </li>
      ))}
    </ul>
  );
}

export interface AboutColumn {
  label: ReactNode;
  align?: "left" | "right";
}

/** A small reference table, set with hairlines and tabular figures. */
export function AboutTable({
  columns,
  rows,
  caption,
  className,
}: {
  columns: readonly AboutColumn[];
  rows: readonly (readonly ReactNode[])[];
  caption?: ReactNode;
  className?: string;
}) {
  const align = (i: number) => (columns[i]?.align === "right" ? "text-right" : "text-left");
  return (
    <div className={cn("overflow-hidden rounded-panel border border-s-line bg-s-raised", className)}>
      <table className="w-full text-[14px]">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead className="bg-s-chrome">
          <tr>
            {columns.map((column, i) => (
              <th key={i} scope="col" className={cn("px-4 py-2.5 text-[12.5px] font-medium text-s-muted", align(i))}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular">
          {rows.map((row, r) => (
            <tr key={r} className="border-t border-s-line">
              {row.map((cell, i) => (
                <td key={i} className={cn("px-4 py-2.5", align(i))}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface AboutSource {
  /** What the source provides, e.g. "Text" or "Structure". */
  role: string;
  label: ReactNode;
  href?: string;
  license?: string;
  note?: ReactNode;
}

/** Every source the study draws on, with its licence. */
export function AboutSources({ items, className }: { items: readonly AboutSource[]; className?: string }) {
  return (
    <ul className={cn("divide-y divide-s-line overflow-hidden rounded-panel border border-s-line bg-s-raised", className)}>
      {items.map((item, i) => (
        <li key={i} className="grid gap-x-6 gap-y-1 px-5 py-4 @xl/about:grid-cols-[120px_minmax(0,1fr)_auto] @xl/about:items-baseline">
          <span className="text-[12.5px] text-s-muted">{item.role}</span>
          <span className="min-w-0">
            <span className="block text-[14.5px] font-medium">
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-baseline gap-1 underline decoration-s-line underline-offset-4 transition-colors hover:decoration-s-ink"
                >
                  {item.label}
                  <ArrowUpRight aria-hidden className="size-3.5 shrink-0 self-center text-s-muted" />
                </a>
              ) : (
                item.label
              )}
            </span>
            {item.note ? <span className="mt-1 block text-[13.5px] leading-relaxed text-s-muted">{item.note}</span> : null}
          </span>
          {item.license ? (
            <span className="justify-self-start rounded-tag border border-s-line px-2 py-0.5 text-[12px] whitespace-nowrap text-s-muted @xl/about:justify-self-end">
              {item.license}
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/** Keyboard shortcuts, each beside what it does. */
export function AboutShortcuts({
  items,
  className,
}: {
  items: readonly (readonly [keys: readonly string[], action: ReactNode])[];
  className?: string;
}) {
  return (
    <dl className={cn("grid gap-x-10 @2xl/about:grid-cols-2", className)}>
      {items.map(([keys, action], i) => (
        <div key={i} className="flex min-h-11 items-center justify-between gap-4 border-b border-s-line py-2">
          <dt className="text-[14px] text-s-ink">{action}</dt>
          <dd className="flex shrink-0 items-center gap-1 text-s-ink">
            {keys.map((key) => (
              <Kbd key={key} className="h-6 min-w-6 px-1.5 text-[12px] opacity-90">
                {key}
              </Kbd>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
