"use client";

import Link from "next/link";
import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ChevronLeft, Printer } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { cn } from "@/lib/cn";
import { PRINTOUTS_HREF } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { SCRIPTURE_BUDGET } from "./budget";
import { assemble, paginate, sectionPages, type PageSlot } from "./paginate";
import { likelyPaper, margins, PAPER_IDS, PAPER_STORAGE_KEY, PAPERS, pageRule, type Paper } from "./paper";
import styles from "./print.module.css";

/** One block of a printout: a piece that is never split across pages. */
export interface PrintBlock {
  /** The section it belongs to: it names the running head, and the contents' page numbers. */
  section: string;
  content: ReactNode;
  /** Start a new page. */
  breakBefore?: boolean;
  /** Keep on the same page as the block after it (a section's opening with its first block). */
  keepWithNext?: boolean;
}

export interface PrintSectionInfo {
  id: string;
  title: string;
}

/** What a printout's own parts can read once its pages are set: where each section starts. */
interface PrintLayout {
  sections: readonly PrintSectionInfo[];
  /** Section id → its first page; null until the pages are set. */
  pageOf: Record<string, number> | null;
  pages: number;
}

const LayoutContext = createContext<PrintLayout>({ sections: [], pageOf: null, pages: 0 });

/* ── The reader's paper, remembered for every printout ─────────────────── */

const paperListeners = new Set<() => void>();
let chosenPaper: Paper | null = null;

const isPaper = (value: string | null): value is Paper => value !== null && (PAPER_IDS as string[]).includes(value);

function readPaper(): Paper {
  if (chosenPaper) return chosenPaper;
  try {
    const stored = window.localStorage.getItem(PAPER_STORAGE_KEY);
    if (isPaper(stored)) return stored;
  } catch {
    // Storage blocked: fall back to the reader's region.
  }
  return likelyPaper(navigator.languages?.length ? navigator.languages : [navigator.language]);
}

function choosePaper(paper: Paper) {
  chosenPaper = paper;
  try {
    window.localStorage.setItem(PAPER_STORAGE_KEY, paper);
  } catch {
    // Kept for this visit only.
  }
  for (const listener of paperListeners) listener();
}

function subscribePaper(listener: () => void) {
  paperListeners.add(listener);
  return () => paperListeners.delete(listener);
}

const MM = 96 / 25.4;

/**
 * A printout: a study set on pages, to print and study beside the Bible
 * (docs/PRINTING.md). Every printout is built from this, so that printed
 * together they make one book: the same type area on Letter or A4, the same
 * running heads and folios, a cover first and the back page (notes and the
 * colophon) last, and an even number of pages, so each printout starts on a
 * new sheet when printed on both sides.
 *
 * The printout passes its blocks (pieces never split across pages, written
 * with ./parts); this lays them in one column, measures each once the fonts
 * have loaded, and fills the pages in order. On screen the pages lie on a
 * desk under a bar with Print and the choice of paper; in print, only the
 * pages remain.
 */
export function PrintDocument({
  title,
  study,
  sections,
  cover,
  blocks,
  notes,
  back,
}: {
  /** The study's title, for the running heads. */
  title: string;
  /** The study itself, for the bar's way back. */
  study: { href: string };
  sections: readonly PrintSectionInfo[];
  /** The first page, without running head or folio (./Cover). */
  cover: ReactNode;
  blocks: readonly PrintBlock[];
  /** A page of ruled lines, added before the back page where the count would be odd (./BackPage). */
  notes: ReactNode;
  /** The last page: notes and the colophon (./BackPage). */
  back: ReactNode;
}) {
  const galley = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const desk = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState<number[][] | null>(null);
  const [scale, setScale] = useState(1);
  const paper = useSyncExternalStore(subscribePaper, readPaper, () => "letter" as const);
  const { x, y } = margins(paper);

  // Measure every block in the galley once the fonts are in, and again if a late font changes the measure.
  useEffect(() => {
    let cancelled = false;
    const measure = () => {
      if (cancelled || !galley.current || !probe.current) return;
      // Each block as it sits under another, and as it sits at the top of a page.
      const heights: number[] = [];
      const tops: number[] = [];
      for (const node of galley.current.children) {
        heights.push(node.getBoundingClientRect().height);
        node.setAttribute("data-top", "");
        tops.push(node.getBoundingClientRect().height);
        node.removeAttribute("data-top");
      }
      const capacity = probe.current.getBoundingClientRect().height;
      const next = paginate(blocks, heights, capacity, tops);
      setContent((prev) => (prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    void document.fonts.ready.then(measure);
    document.fonts.addEventListener("loadingdone", measure);
    return () => {
      cancelled = true;
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, [blocks]);

  // Scale the sheets to the window on screen; print is always at full size.
  useEffect(() => {
    const node = desk.current;
    if (!node) return;
    const fit = () => setScale(Math.min(1, (node.clientWidth - 32) / (PAPERS[paper].width * MM)));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    return () => observer.disconnect();
  }, [paper]);

  const pages: PageSlot[] | null = content ? assemble(content) : null;
  const pageOf = pages ? sectionPages(pages, (i) => blocks[i].section) : null;
  const sectionTitle = (id: string) => sections.find((s) => s.id === id)?.title ?? "";

  // Mark any page whose text runs past its foot, for whoever is making the printout.
  useEffect(() => {
    if (!pages) return;
    for (const body of desk.current?.querySelectorAll<HTMLElement>("[data-page-body]") ?? []) {
      const over = body.scrollHeight > body.clientHeight + 1;
      body.toggleAttribute("data-overflow", over);
      if (over) console.warn(`Printout: page ${body.dataset.pageBody} runs past its foot. Split its blocks.`);
    }
    if (pages.length > SCRIPTURE_BUDGET.pages) {
      console.warn(
        `Printout: ${pages.length} pages, more than the ${SCRIPTURE_BUDGET.pages} a printout should come to. ` +
          "Point to longer passages with PrintReference rather than printing them (docs/PRINTING.md).",
      );
    }
  });

  const rootStyle = {
    "--paper-w": `${PAPERS[paper].width}mm`,
    "--paper-h": `${PAPERS[paper].height}mm`,
    "--margin-x": `${x}mm`,
    "--margin-y": `${y}mm`,
    "--sheet-scale": scale,
  } as CSSProperties;

  return (
    <LayoutContext value={{ sections, pageOf, pages: pages?.length ?? 0 }}>
      <div data-print-root="" className={styles.root} style={rootStyle}>
        <style>{pageRule(paper)}</style>
        <noscript>
          <style>{`.${styles.galleyBox}{height:auto;overflow:visible}.${styles.galley}{position:static;visibility:visible;margin:0 auto}.${styles.setting}{display:none}`}</style>
        </noscript>

        <Toolbar title={title} study={study} paper={paper} pages={pages?.length ?? null} />
        <p className={styles.note}>
          Print on both sides of the paper if you can: every printout has an even number of pages, so each starts on a
          new sheet of the book. Or choose Save as PDF in the print dialog. Turn off the browser’s own headers and
          footers there; each page has its own.
        </p>

        <div ref={desk} className={styles.pages}>
          {pages ? (
            pages.map((page, i) => {
              const n = i + 1;
              if (page.kind === "cover") {
                return (
                  <Sheet key={n} n={n} bare>
                    {cover}
                  </Sheet>
                );
              }
              if (page.kind !== "content") {
                return (
                  <Sheet key={n} n={n} title={title} section="Notes">
                    {page.kind === "notes" ? notes : back}
                  </Sheet>
                );
              }
              return (
                <Sheet key={n} n={n} title={title} section={sectionTitle(blocks[page.blocks[0]].section)}>
                  {page.blocks.map((b) => (
                    <div key={b} className={styles.block}>
                      {blocks[b].content}
                    </div>
                  ))}
                </Sheet>
              );
            })
          ) : (
            <p className={styles.setting} role="status">
              Setting the pages…
            </p>
          )}
        </div>

        {/* Every block in one column at the type area's width, measured to set the pages. */}
        <div className={styles.galleyBox} aria-hidden={pages ? true : undefined}>
          <div ref={galley} className={styles.galley}>
            {blocks.map((block, i) => (
              <div key={i} className={styles.block}>
                {block.content}
              </div>
            ))}
          </div>
          <div className={styles.probe}>
            <div className={styles.area}>
              <div />
              <div className={styles.body}>
                <div ref={probe} />
              </div>
              <div />
            </div>
          </div>
        </div>
      </div>
    </LayoutContext>
  );
}

/** One sheet: the running head, the page's text, and the folio, mirrored so title and folio sit on the outer edge. */
function Sheet({ n, title, section, bare, children }: { n: number; title?: string; section?: string; bare?: boolean; children: ReactNode }) {
  return (
    <div className={styles.frame}>
      <section className={styles.sheet} aria-label={`Page ${n}`}>
        <div className={styles.area} data-side={n % 2 ? "recto" : "verso"} data-bare={bare ? "" : undefined}>
          {bare ? null : (
            <header className={styles.head}>
              <span className={styles.headTitle}>{title}</span>
              <span>{section}</span>
            </header>
          )}
          <div className={styles.body} data-page-body={n}>
            {children}
          </div>
          {bare ? null : (
            <footer className={styles.foot}>
              <span className={styles.folio}>{n}</span>
              <span className={styles.mark}>
                <BrandMark />
                {SITE.name}
              </span>
            </footer>
          )}
        </div>
      </section>
    </div>
  );
}

const control =
  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-control px-3 text-[14px] font-medium whitespace-nowrap transition-colors pointer-coarse:h-11";

/** The bar above the desk: back to the study, the page count, the paper, every printout, and Print. */
function Toolbar({ title, study, paper, pages }: { title: string; study: { href: string }; paper: Paper; pages: number | null }) {
  return (
    <header className={styles.toolbar}>
      <div className="mx-auto flex min-h-14 max-w-[1320px] flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 sm:px-5">
        <Link href={study.href} className={cn(control, "-ml-1 pl-1.5 text-ink-muted hover:bg-paper-sunk hover:text-ink active:bg-paper-sunk")}>
          <ChevronLeft aria-hidden className="size-4" />
          <span className="max-sm:sr-only">Back to the study</span>
        </Link>
        <span aria-hidden className="h-5 w-px bg-paper-line max-sm:hidden" />
        <div className="mr-auto min-w-0">
          {/* The cover holds the page's heading; this is its label on the desk. */}
          <p className="truncate text-[15px] leading-tight font-semibold tracking-[-0.01em] [font-stretch:108%]">{title}</p>
          <p className="text-[12px] leading-tight text-ink-muted tabular" aria-live="polite">
            {pages ? `Printout, ${pages} pages` : "Printout"}
          </p>
        </div>

        <div role="radiogroup" aria-label="Paper" className="flex shrink-0 rounded-control bg-paper-sunk p-0.5">
          {PAPER_IDS.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={paper === id}
              title={PAPERS[id].hint}
              onClick={() => choosePaper(id)}
              className={cn(
                "inline-flex h-8 min-w-14 items-center justify-center rounded-[6px] px-3 text-[13px] font-medium transition-colors pointer-coarse:h-10",
                paper === id ? "bg-paper-raised text-ink shadow-[0_0_0_1px_var(--color-paper-line)]" : "text-ink-muted hover:text-ink",
              )}
            >
              {PAPERS[id].label}
            </button>
          ))}
        </div>
        <Link href={PRINTOUTS_HREF} className={cn(control, "text-ink-muted hover:bg-paper-sunk hover:text-ink active:bg-paper-sunk max-md:hidden")}>
          All printouts
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className={cn(control, "bg-ink px-4 font-semibold text-paper-raised hover:bg-black active:bg-black")}
        >
          <Printer aria-hidden className="size-4" />
          Print
        </button>
      </div>
    </header>
  );
}

/**
 * The printout's sections with the page each starts on: for its cover's "In
 * this printout". Numbers appear once the pages are set.
 */
export function PrintContents({ className }: { className?: string }) {
  const { sections, pageOf } = use(LayoutContext);
  return (
    <ol className={cn("text-[8.5pt] leading-[1.35]", className)}>
      {sections.map((section) => (
        <li key={section.id} className="flex items-baseline gap-[2mm] border-b-[0.2mm] border-[var(--print-line)] py-[1.2mm]">
          <span className="min-w-0 flex-1">{section.title}</span>
          <span className="font-semibold tabular">{pageOf?.[section.id] ?? ""}</span>
        </li>
      ))}
    </ol>
  );
}
