"use client";

import { useCallback, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import { arcAlpha, chapterBook } from "@/components/hub/arc-geometry";
import { BOOK_GROUPS, CANON_GROUPS, groupColor } from "@/components/hub/canon-groups";
import { BOOKS } from "@/lib/bible/canon";
import { cn } from "@/lib/cn";
import { loadChapterArcs } from "@/lib/xrefs/client";
import type { ChapterArcs } from "@/lib/xrefs/types";
import { prefersReducedMotion, useScrollProgress } from "./scroll";
import { BOOK_START, BOOK_VERSES, books, chapters, field, shiftDown, spreadRows, VERSE_TOTAL, VERSES, type Arrangement, type BookBlock } from "./whole-bible";

type Stage = Exclude<StageId, "hero">;
import styles from "./about.module.css";

/**
 * The About page's opening: the whole KJV, one mark per verse, pinned in a
 * dark frame while the reader scrolls it through four arrangements. The
 * captions (rendered on the server) cross-fade with it, their numbers counting
 * up as each arrives:
 *
 *   hero      the page's title, over the field of verses being set
 *   verses    the field: every verse in reading order
 *   books     the marks gather into 66 books, set like words in lines of type
 *   chapters  they hang from one line as 1,189 chapters, as on the index's cover
 *   xrefs     and the cover's cross-reference arcs rise above them
 *
 * Everything moves with the scroll and only with it, except the field being
 * set once on arrival. Under reduced motion (or without scripts) nothing is
 * pinned: the captions sit side by side above the finished figure.
 */

export type StageId = "hero" | "verses" | "books" | "chapters" | "xrefs";

export interface Caption {
  id: StageId;
  /** The rail's name for the stage; the hero has none. */
  label?: string;
  content: ReactNode;
}

/** When each caption is on screen, as [in from, in to, out from, out to] in pin progress. */
const CAPTION_TIMES: Record<StageId, readonly [number, number, number, number]> = {
  hero: [-1, 0, 0.025, 0.075],
  verses: [0.065, 0.115, 0.215, 0.255],
  books: [0.29, 0.35, 0.47, 0.505],
  chapters: [0.54, 0.6, 0.705, 0.74],
  xrefs: [0.77, 0.83, 9, 9],
};

/** The marks' journeys and the arcs' rise, in pin progress. */
const OPEN_FIELD = [0.04, 0.12] as const;
const TO_BOOKS = [0.205, 0.43] as const;
const TO_CHAPTERS = [0.47, 0.685] as const;
const ARCS_RISE = [0.72, 0.9] as const;

/** Where the rail's buttons take the reader: each stage at rest. */
const HOLD: Record<Stage, number> = { verses: 0.165, books: 0.44, chapters: 0.695, xrefs: 0.95 };
/** The span of the pin each rail button fills across. */
const SPAN: Record<Stage, readonly [number, number]> = {
  verses: [0.065, 0.215],
  books: [0.215, 0.47],
  chapters: [0.47, 0.72],
  xrefs: [0.72, 0.95],
};

/** The field being set, Genesis to Revelation, on arrival. */
const SETTING_MS = 2200;
/** Marks just set glow white, fading over this many verses behind the front. */
const SETTING_GLOW = 900;

const BOOK_NAME_HEIGHT = 18;
const MUTED = "#a39c90";
const SPINE = "rgba(242, 238, 230, 0.16)";
const GLOW = "#fff6e6";

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const ramp = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A steady pseudo-random number in [0, 1) for each verse, so the journeys vary but never jitter. */
const NOISE = (() => {
  const out = new Float32Array(VERSE_TOTAL * 2);
  let s = 0x9e3779b9;
  for (let i = 0; i < out.length; i++) {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    out[i] = (s >>> 0) / 4294967296;
  }
  return out;
})();

const BOOK_COLORS = BOOK_GROUPS.map(groupColor);

interface Geometry {
  width: number;
  height: number;
  dpr: number;
  /** Where the captions end: under the hero's title, and under the stages' captions. */
  heroTop: number;
  stageTop: number;
  /** The field under the title; then, as the title leaves, its rows spread to `spread`. */
  field: Arrangement;
  spread: Float32Array;
  books: Arrangement & { blocks: BookBlock[] };
  chapters: ReturnType<typeof chapters>;
  /** The chapters' line once the arcs have risen, and how far above it the chapters first hang. */
  base: number;
  lift: number;
  /** Delay before each verse leaves for its book, and for its chapter (0…0.45). */
  delayBooks: Float32Array;
  delayChapters: Float32Array;
  /** The books' names that fit under their blocks. */
  names: { text: string; x: number; y: number }[];
}

function measure(
  width: number,
  height: number,
  dpr: number,
  heroTop: number,
  stageTop: number,
  nameWidth: (text: string) => number,
): Geometry {
  const region = height - stageTop;
  const f = shiftDown(field(width, height - heroTop), heroTop);
  const spread = spreadRows(f, stageTop, region);
  const b = shiftDown(books(width, region, BOOK_NAME_HEIGHT), stageTop);
  for (const block of b.blocks) block.y += stageTop;
  // The line sits low enough for the arcs to rise above it; before they do, the chapters hang centred.
  const base = stageTop + Math.round(region * 0.6);
  const barMax = Math.max(24, height - base - 8);
  const c = chapters(width, base, barMax);
  const lift = Math.max(0, base - (stageTop + Math.round((region - barMax) / 2)));

  const delayBooks = new Float32Array(VERSE_TOTAL);
  const delayChapters = new Float32Array(VERSE_TOTAL);
  for (let i = 0; i < VERSE_TOTAL; i++) {
    delayBooks[i] = (VERSES.book[i] / 65) * 0.36 + NOISE[i] * 0.09;
    delayChapters[i] = (c.x[i] / width) * 0.36 + NOISE[i] * 0.09;
  }

  const names: Geometry["names"] = [];
  for (const block of b.blocks) {
    const book = BOOKS[block.book];
    const text = nameWidth(book.name) <= block.width ? book.name : nameWidth(book.short) <= block.width ? book.short : null;
    if (text) names.push({ text, x: block.x, y: block.y + block.height + 13 });
  }
  return { width, height, dpr, heroTop, stageTop, field: f, spread, books: b, chapters: c, base, lift, delayBooks, delayChapters, names };
}

export function WholeBible({ captions, legendLabel }: { captions: Caption[]; legendLabel: string }) {
  const pin = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const captionEls = useRef(new Map<StageId, HTMLDivElement>());
  const railEls = useRef(new Map<StageId, HTMLElement>());
  const cue = useRef<HTMLDivElement>(null);
  const legend = useRef<HTMLDivElement>(null);

  const geo = useRef<Geometry | null>(null);
  const progress = useRef(0);
  const setting = useRef(1);
  const arcs = useRef<{ data: ChapterArcs | null; layer: HTMLCanvasElement | null; drawn: number; key: string }>({
    data: null,
    layer: null,
    drawn: 0,
    key: "",
  });
  const frame = useRef(0);

  /** Draw one frame of the figure at the current progress. */
  const paint = useCallback(() => {
    frame.current = 0;
    const g = geo.current;
    const el = canvas.current;
    if (!g || !el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const p = progress.current;
    const { width, height, dpr } = g;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const opened = easeInOut(ramp(p, ...OPEN_FIELD));
    const toBooks = ramp(p, ...TO_BOOKS);
    const toChapters = ramp(p, ...TO_CHAPTERS);
    const rise = ramp(p, ...ARCS_RISE);
    // The chapters hang centred until the arcs rise and press their line down.
    const lift = g.lift * (1 - easeInOut(rise));
    const base = g.base - lift;

    // The arcs rise from the line, the cover's figure finished.
    const a = arcs.current;
    if (rise > 0 && a.layer && a.drawn > 0) {
      ctx.save();
      ctx.globalAlpha = smooth(rise);
      ctx.translate(0, base);
      ctx.scale(1, Math.max(0.001, easeOut(rise)));
      ctx.drawImage(a.layer, 0, -g.base, width, g.base);
      ctx.restore();
    }
    if (toChapters > 0) {
      ctx.globalAlpha = smooth(toChapters);
      ctx.fillStyle = SPINE;
      ctx.fillRect(0, base, width, 1);
    }

    // Every verse, book by book.
    const set = setting.current;
    const front = set < 1 ? easeInOut(set) * (VERSE_TOTAL + SETTING_GLOW) : Infinity;
    const { field: F, spread, books: B, chapters: C, delayBooks, delayChapters } = g;
    const fly = Math.min(26, height * 0.05);
    for (let b = 0; b < 66; b++) {
      const start = BOOK_START[b];
      const end = Math.min(start + BOOK_VERSES[b], Math.floor(front));
      if (end <= start) break;
      ctx.fillStyle = BOOK_COLORS[b];
      // In the field, alternate books are a shade lighter, so all 66 can be told apart.
      ctx.globalAlpha = lerp(lerp(b % 2 ? 0.6 : 0.94, 0.94, toBooks), 0.9, toChapters);
      for (let i = start; i < end; i++) {
        let x = F.x[i];
        let y = opened > 0 ? lerp(F.y[i], spread[i], opened) : F.y[i];
        let w = F.w;
        let h = F.h;
        if (toBooks > 0) {
          const t = easeInOut(clamp01((toBooks - delayBooks[i]) / 0.55));
          x = lerp(x, B.x[i], t);
          y = lerp(y, B.y[i], t) + Math.sin(Math.PI * t) * (NOISE[VERSE_TOTAL + i] - 0.5) * fly;
          w = lerp(w, B.w, t);
          h = lerp(h, B.h, t);
        }
        if (toChapters > 0) {
          const t = easeInOut(clamp01((toChapters - delayChapters[i]) / 0.55));
          x = lerp(x, C.x[i], t);
          y = lerp(y, C.y[i] - lift, t) - Math.sin(Math.PI * t) * NOISE[VERSE_TOTAL + i] * fly;
          w = lerp(w, C.w, t);
          h = lerp(h, C.h, t);
        }
        ctx.fillRect(x, y, w, h);
      }
    }

    // The front of the setting glows white-hot, then cools to the book's colour.
    if (set < 1) {
      ctx.fillStyle = GLOW;
      const head = Math.min(VERSE_TOTAL, Math.floor(front));
      for (let k = 0; k < 6; k++) {
        const from = Math.max(0, head - Math.round(((k + 1) / 6) * SETTING_GLOW));
        const to = Math.max(0, head - Math.round((k / 6) * SETTING_GLOW));
        ctx.globalAlpha = 0.85 * (1 - k / 6);
        for (let i = from; i < to; i++) ctx.fillRect(F.x[i] - 0.3, F.y[i] - 0.3, F.w + 0.6, F.h + 0.6);
      }
    }

    // The books' names, while they stand as books.
    const names = smooth(ramp(toBooks, 0.8, 1)) * (1 - smooth(ramp(toChapters, 0, 0.18)));
    if (names > 0) {
      ctx.globalAlpha = names;
      ctx.fillStyle = MUTED;
      ctx.font = `500 11px ${getComputedStyle(el).fontFamily}`;
      for (const n of g.names) ctx.fillText(n.text, n.x, n.y);
    }
    ctx.globalAlpha = 1;
  }, []);

  const invalidate = useCallback(() => {
    frame.current ||= requestAnimationFrame(paint);
  }, [paint]);

  /** Captions, rail and cue follow the pin's progress directly, without React rendering. */
  const follow = useCallback(
    (p: number) => {
      progress.current = p;
      for (const [id, el] of captionEls.current) {
        const [a, b, c, d] = CAPTION_TIMES[id];
        const enter = smooth(ramp(p, a, b));
        const leave = smooth(ramp(p, c, d));
        const opacity = enter * (1 - leave);
        el.style.opacity = opacity.toFixed(3);
        el.style.translate = `0 ${((1 - enter) * 28 - leave * 28).toFixed(1)}px`;
        el.style.pointerEvents = opacity > 0.5 ? "" : "none";
        const counts = el.querySelectorAll<HTMLElement>("[data-count]");
        const t = easeOut(ramp(p, a, b + 0.025));
        for (const n of counts) n.textContent = Math.round(Number(n.dataset.count) * t).toLocaleString("en-US");
      }
      for (const [id, el] of railEls.current) {
        if (id === "hero") continue;
        const [a, b] = SPAN[id];
        el.style.setProperty("--fill", ramp(p, a, b).toFixed(3));
        el.toggleAttribute("data-current", p >= a && p < b);
      }
      const hero = 1 - smooth(ramp(p, CAPTION_TIMES.hero[2], CAPTION_TIMES.hero[3]));
      if (cue.current) cue.current.style.opacity = hero.toFixed(3);
      if (legend.current) legend.current.style.opacity = (1 - hero).toFixed(3);
      invalidate();
    },
    [invalidate],
  );

  useScrollProgress(pin, { mode: "pin" }, follow);

  /** Draw the cross-reference arcs once, a slice per frame, onto their own layer. */
  const buildArcs = useCallback(() => {
    const a = arcs.current;
    const g = geo.current;
    if (!a.data || !g) return;
    const key = `${g.width}x${g.base}/${g.stageTop}@${g.dpr}`;
    if (a.key === key) return;
    a.key = key;
    a.drawn = 0;
    const layer = a.layer ?? document.createElement("canvas");
    a.layer = layer;
    layer.width = Math.round(g.width * g.dpr);
    layer.height = Math.round(g.base * g.dpr);
    const ctx = layer.getContext("2d");
    if (!ctx) return;
    const { links, maxWeight } = a.data;
    // The tallest arc reaches up to just under the captions.
    const ratio = Math.min(1, (g.base - g.stageTop - 8) / (g.width / 2));
    const { chapterX } = g.chapters;
    const step = () => {
      if (a.key !== key) return;
      ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 0.8;
      const end = Math.min(links.length, a.drawn + 2500);
      for (let k = a.drawn; k < end; k++) {
        const [from, to, w] = links[k];
        const x1 = chapterX[from];
        const r = (chapterX[to] - x1) / 2;
        ctx.strokeStyle = groupColor(BOOK_GROUPS[chapterBook[from]]);
        ctx.globalAlpha = arcAlpha(w, maxWeight);
        ctx.beginPath();
        ctx.ellipse(x1 + r, g.base, r, Math.max(1.5, r * ratio), 0, Math.PI, 2 * Math.PI);
        ctx.stroke();
      }
      a.drawn = end;
      if (progress.current > ARCS_RISE[0]) invalidate();
      if (end < links.length) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [invalidate]);

  // Size the canvas to its box and lay the marks out for it, under the captions as they are set.
  useEffect(() => {
    const el = box.current;
    const c = canvas.current;
    if (!el || !c) return;
    const ctx = c.getContext("2d");
    const relayout = () => {
      const width = Math.round(el.clientWidth);
      const height = Math.round(el.clientHeight);
      if (width < 40 || height < 40 || !ctx) return;
      const gap = Math.max(20, Math.round(window.innerHeight * 0.03));
      const bottom = (id: StageId) => {
        const caption = captionEls.current.get(id);
        return caption ? caption.offsetTop + caption.offsetHeight : 0;
      };
      const heroTop = bottom("hero") + gap;
      const stageTop = Math.max(...(["verses", "books", "chapters", "xrefs"] as const).map(bottom)) + gap;
      const g = geo.current;
      if (g && g.width === width && g.height === height && g.heroTop === heroTop && g.stageTop === stageTop) return;
      // Too little room left for a figure (a very short window): leave it out.
      if (height - Math.max(heroTop, stageTop) < 80) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
      ctx.font = `500 11px ${getComputedStyle(c).fontFamily}`;
      geo.current = measure(width, height, dpr, heroTop, stageTop, (text) => ctx.measureText(text).width + 4);
      buildArcs();
      invalidate();
    };
    const ro = new ResizeObserver(relayout);
    ro.observe(el);
    for (const caption of captionEls.current.values()) ro.observe(caption);
    return () => ro.disconnect();
  }, [invalidate, buildArcs]);

  // The cross references: the same file the index's cover draws.
  useEffect(() => {
    let alive = true;
    loadChapterArcs().then(
      (data) => {
        if (!alive) return;
        arcs.current.data = data;
        buildArcs();
      },
      () => {
        // Without them the figure simply ends at the chapters; the caption still names the source.
      },
    );
    return () => {
      alive = false;
    };
  }, [buildArcs]);

  // Set the field of verses once, on arrival at the top of the page.
  useEffect(() => {
    if (prefersReducedMotion()) {
      progress.current = 1;
      invalidate();
      return;
    }
    if (window.scrollY > 40) return;
    let start = 0;
    let raf = requestAnimationFrame(function tick(now) {
      start ||= now;
      setting.current = Math.min(1, (now - start) / SETTING_MS);
      invalidate();
      if (setting.current < 1) raf = requestAnimationFrame(tick);
    });
    setting.current = 0;
    return () => {
      cancelAnimationFrame(raf);
      setting.current = 1;
    };
  }, [invalidate]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );

  /** Take the reader to a stage at rest. */
  const goTo = (id: Stage) => {
    const el = pin.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const length = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + HOLD[id] * length, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <div ref={pin} className={styles.pin}>
      <div className={cn(styles.frame, "flex flex-col overflow-hidden")}>
        <div aria-hidden className="pointer-events-none absolute inset-3 rounded-[22px] border border-cover-line max-sm:inset-2 max-sm:rounded-[18px]" />
        <div className="relative mx-auto flex min-h-0 w-full max-w-[1320px] flex-1 flex-col px-5 sm:px-8 md:px-14">
          {/* Room for the site's navigation, which scrolls away over the pinned frame. */}
          <div className="h-[76px] shrink-0 max-sm:h-16" />

          {/* The figure fills the stage behind the captions, and lays itself out under them. */}
          <div ref={box} className="relative flex min-h-0 flex-1 flex-col">
            <canvas ref={canvas} aria-hidden className="absolute inset-0 block size-full font-sans" />
            <div className={cn(styles.captions, "relative grid pt-[2.5vh]")}>
              {captions.map((caption) => (
                <div
                  key={caption.id}
                  ref={(el) => {
                    if (el) captionEls.current.set(caption.id, el);
                    else captionEls.current.delete(caption.id);
                  }}
                  data-stage={caption.id}
                  className={styles.caption}
                  style={{ opacity: caption.id === "hero" ? 1 : 0 } as CSSProperties}
                  // A keyboard reaching a caption's links brings its stage on screen.
                  onFocus={() => caption.id !== "hero" && !prefersReducedMotion() && goTo(caption.id)}
                >
                  {caption.content}
                </div>
              ))}
            </div>

            <div className={cn(styles.figure, "min-h-0 flex-1")} />
          </div>

          <div className={cn(styles.rail, "flex h-16 shrink-0 items-center justify-between gap-6 max-sm:h-14")}>
            <nav aria-label="Stages of the figure" className="relative">
              <ul className="flex items-center gap-1 text-[13px] max-sm:gap-0">
                {captions
                  .filter((c): c is Caption & { id: Stage; label: string } => c.id !== "hero" && Boolean(c.label))
                  .map((c) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        ref={(el) => {
                          if (el) railEls.current.set(c.id, el);
                          else railEls.current.delete(c.id);
                        }}
                        onClick={() => goTo(c.id)}
                        className="group relative inline-flex h-9 items-center rounded-control px-2.5 whitespace-nowrap text-cover-muted transition-colors duration-120 hover:text-cover-ink active:text-cover-ink data-[current]:text-cover-ink pointer-coarse:h-10 max-sm:px-2"
                      >
                        {c.label}
                        <span aria-hidden className="absolute inset-x-2.5 bottom-1 h-px overflow-hidden bg-cover-line max-sm:inset-x-2">
                          <span className="block h-full origin-left scale-x-[var(--fill,0)] bg-cover-ink/70" />
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
              <div
                ref={cue}
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-full ml-5 flex -translate-y-1/2 items-center gap-2 text-[13px] whitespace-nowrap text-cover-muted max-md:hidden"
              >
                <ArrowDown className="size-3.5" />
                Scroll
              </div>
            </nav>
            <div ref={legend} aria-label={legendLabel} role="list" className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 text-[12px] text-cover-muted opacity-0 max-lg:hidden">
              {CANON_GROUPS.map((group) => (
                <span key={group.id} role="listitem" className="inline-flex items-center gap-1.5">
                  <span aria-hidden className="size-2 rounded-[2px]" style={{ background: group.color }} />
                  {group.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
