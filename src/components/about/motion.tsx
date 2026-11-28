"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { prefersReducedMotion, useScrollProgress, type Track } from "./scroll";
import styles from "./about.module.css";

/**
 * An element whose `--p` follows the reader's scrolling (see scroll.ts). Its
 * children, rendered on the server, style themselves from it.
 */
export function ScrollTrack({
  as: Tag = "div",
  track,
  className,
  style,
  children,
  ...rest
}: {
  as?: ElementType;
  track: Track;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
} & Record<`data-${string}` | `aria-${string}`, string | undefined>) {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, track);
  return (
    <Tag ref={ref} className={className} style={style} {...rest}>
      {children}
    </Tag>
  );
}

/** Shared by every Reveal: one observer for the page. */
let observer: IntersectionObserver | undefined;

function observe(el: Element) {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-shown", "");
        observer?.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  observer.observe(el);
  return () => observer?.unobserve(el);
}

/**
 * Rises into place the first time it scrolls into view, `delay` ms after its
 * neighbours. The hidden state applies only where scripts run and motion is
 * welcome (about.module.css), so without either it is simply there.
 */
export function Reveal({
  as: Tag = "div",
  delay = 0,
  className,
  style,
  children,
}: {
  as?: ElementType;
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.setAttribute("data-shown", "");
      return;
    }
    return observe(el);
  }, []);
  return (
    <Tag ref={ref} className={cn(styles.reveal, className)} style={{ ...style, "--d": `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}

/**
 * Plays the study illustrations inside it (the `illo-play` class, see
 * src/components/hub/illustrations) while at least half of it is on screen.
 */
export function PlayWhenSeen({ className, children }: { className?: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const io = new IntersectionObserver(([entry]) => el.classList.toggle("illo-play", entry.isIntersecting), {
      threshold: 0.5,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Plates that stack as the reader scrolls (about.module.css `.plate`): as
 * each next plate slides over one, that one sinks back a little (`--q`).
 * Only where the plates are sticky: a wide, tall window, with motion welcome.
 */
export function PlateStack({ className, children }: { className?: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sticky = window.matchMedia("(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const plates = [...el.children] as HTMLElement[];
      const rects = plates.map((p) => p.getBoundingClientRect());
      plates.forEach((plate, i) => {
        const next = rects[i + 1];
        const q = sticky.matches && next ? Math.min(1, Math.max(0, 1 - (next.top - rects[i].top - 28) / rects[i].height)) : 0;
        plate.style.setProperty("--q", q.toFixed(3));
      });
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    sticky.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      sticky.removeEventListener("change", schedule);
    };
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
