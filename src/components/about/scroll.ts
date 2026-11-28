"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * One scroll loop for the About page's choreography. Each tracked element
 * gets `--p`, its progress from 0 to 1, as a CSS variable, and styles derive
 * everything else from it with calc(). The motion follows the reader's
 * scrolling and nothing else: it holds when they stop and runs backwards when
 * they scroll back.
 *
 * Under reduced motion nothing is tracked, `--p` stays unset, and every style
 * that reads it as `var(--p, 1)` shows its final frame.
 */
export type Track =
  /** A tall element with a sticky child: 0 as its top reaches the top of the window, 1 as its bottom reaches the bottom. */
  | { mode: "pin" }
  /** 0 as the element's top enters at the bottom of the window, 1 as its bottom leaves at the top. */
  | { mode: "cover" }
  /**
   * For text read as it arrives: 0 when the element's top is `start` of the
   * way down the window, 1 when its bottom is `end` of the way down.
   */
  | { mode: "reveal"; start: number; end: number };

interface Entry {
  el: HTMLElement;
  track: Track;
  last: number;
  listener: RefObject<((p: number) => void) | undefined>;
}

const entries = new Set<Entry>();
let frame = 0;

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

export function progressOf(track: Track, rect: { top: number; height: number }, vh: number): number {
  switch (track.mode) {
    case "pin":
      return clamp01(-rect.top / Math.max(1, rect.height - vh));
    case "cover":
      return clamp01((vh - rect.top) / (rect.height + vh));
    case "reveal":
      return clamp01((track.start * vh - rect.top) / Math.max(1, (track.start - track.end) * vh + rect.height));
  }
}

function update() {
  frame = 0;
  const vh = window.innerHeight;
  const list = [...entries];
  // Read every position first, then write, so the writes never force a layout between reads.
  const rects = list.map((entry) => entry.el.getBoundingClientRect());
  list.forEach((entry, k) => {
    const p = progressOf(entry.track, rects[k], vh);
    if (Math.abs(p - entry.last) < 1e-4) return;
    entry.last = p;
    entry.el.style.setProperty("--p", p.toFixed(4));
    entry.listener.current?.(p);
  });
}

function schedule() {
  frame ||= requestAnimationFrame(update);
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Track `ref`'s progress through the window as `--p`, and pass it to
 * `listener` as it changes (for canvases and anything else CSS can't reach).
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, track: Track, listener?: (p: number) => void) {
  const latest = useRef(listener);
  useEffect(() => {
    latest.current = listener;
  });
  const key = JSON.stringify(track);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const entry: Entry = { el, track: JSON.parse(key) as Track, last: -1, listener: latest };
    entries.add(entry);
    if (entries.size === 1) {
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
    }
    schedule();
    return () => {
      entries.delete(entry);
      el.style.removeProperty("--p");
      if (entries.size === 0) {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
  }, [ref, key]);
}

/** Re-measure every tracked element, e.g. after a layout change that scrolling didn't cause. */
export function refreshScrollProgress() {
  if (entries.size) schedule();
}
