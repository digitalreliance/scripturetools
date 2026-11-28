"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { ChevronDown } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { cn } from "@/lib/cn";
import { HOME_HREF } from "@/lib/routes";
import { SITE } from "@/lib/site";
import type { Tone } from "./kit";
import styles from "./RunningHead.module.css";

export interface HeadSection {
  id: string;
  title: string;
  /** Its number on the page; the opening has none. */
  number?: number;
}

const TONES: Record<Tone, { bar: string; menu: Record<`--s-${string}`, string> }> = {
  cover: {
    bar: "border-cover-line bg-cover/80 text-cover-ink [--head-muted:var(--color-cover-muted)]",
    menu: {
      "--s-raised": "var(--color-cover-raised)",
      "--s-canvas": "rgb(242 238 230 / 0.07)",
      "--s-line": "var(--color-cover-line)",
      "--s-ink": "var(--color-cover-ink)",
      "--s-muted": "var(--color-cover-muted)",
    },
  },
  paper: {
    bar: "border-paper-line bg-paper/85 text-ink [--head-muted:var(--color-ink-muted)]",
    menu: {
      "--s-raised": "var(--color-paper-raised)",
      "--s-canvas": "var(--color-paper-sunk)",
      "--s-line": "var(--color-paper-line)",
      "--s-ink": "var(--color-ink)",
      "--s-muted": "var(--color-ink-muted)",
    },
  },
};

/**
 * The About page's running head, as a printed Bible carries one at the top of
 * every page: once the site's navigation has scrolled away it names the
 * section being read, takes on that section's leather or paper, and fills a
 * hairline as the reader goes. Its menu lists every section.
 */
export function RunningHead({ sections, after }: { sections: HeadSection[]; after: string }) {
  const [shown, setShown] = useState(false);
  const [current, setCurrent] = useState<HeadSection>(sections[0]);
  const [tone, setTone] = useState<Tone>("cover");
  const bar = useRef<HTMLSpanElement>(null);

  // Shown once the element `after` (the site's navigation) has left the window.
  useEffect(() => {
    const target = document.getElementById(after);
    if (!target) return;
    const io = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    io.observe(target);
    return () => io.disconnect();
  }, [after]);

  // The section being read (the one across 40% of the window), the one behind the bar, and how far along the page is.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const els = [...document.querySelectorAll<HTMLElement>("[data-about-section]")];
      const at = (y: number) => els.find((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= y && r.bottom > y;
      });
      const reading = at(vh * 0.4);
      const behind = at(24);
      if (reading) {
        const id = reading.id;
        setCurrent((c) => (c.id === id ? c : (sections.find((s) => s.id === id) ?? c)));
      }
      if (behind) setTone(behind.dataset.tone === "paper" ? "paper" : "cover");
      const scrollable = document.documentElement.scrollHeight - vh;
      bar.current?.style.setProperty("--read", String(scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  const t = TONES[tone];
  return (
    <div
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b backdrop-blur-md backdrop-saturate-150 transition-[translate,opacity,background-color,border-color,color] duration-280 ease-out-quint",
        t.bar,
        shown ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-full opacity-0",
      )}
      style={t.menu as CSSProperties}
      inert={!shown}
    >
      <div className="mx-auto flex h-12 max-w-[1320px] items-center gap-3 px-5 sm:px-8 md:px-14 pointer-coarse:h-14">
        <Link href={HOME_HREF} aria-label={`${SITE.name}, the index`} className="-ml-1.5 inline-flex size-9 shrink-0 items-center justify-center rounded-control">
          <BrandMark className="size-[22px]" />
        </Link>
        <a href="#top" className="shrink-0 rounded-control text-[14px] font-semibold tracking-[-0.01em] [font-stretch:112%]">
          About
        </a>
        <span aria-hidden className="h-4 w-px shrink-0 bg-current opacity-20" />
        <p className="min-w-0 flex-1 truncate text-[14px] text-[var(--head-muted)]">
          <span key={current.id} className={styles.title}>
            {current.title}
          </span>
        </p>

        <DropdownMenu.Root modal={false}>
          <DropdownMenu.Trigger className="-mr-2 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-control px-2.5 text-[13px] text-[var(--head-muted)] transition-colors duration-120 hover:text-current data-[state=open]:text-current pointer-coarse:h-10">
            Sections
            <ChevronDown aria-hidden className="size-3.5" />
          </DropdownMenu.Trigger>
          <DropdownMenu.Content
            align="end"
            sideOffset={8}
            collisionPadding={8}
            className={cn(styles.menu, "z-50 w-[260px] rounded-panel border border-s-line bg-s-raised p-1.5 text-s-ink shadow-float")}
          >
            {sections.map((section) => (
              <DropdownMenu.Item key={section.id} asChild>
                <a
                  href={`#${section.id}`}
                  aria-current={section.id === current.id ? "location" : undefined}
                  className="flex cursor-pointer items-center gap-3 rounded-control px-2.5 py-2 text-ui outline-none data-[highlighted]:bg-s-canvas aria-[current=location]:font-semibold pointer-coarse:py-3"
                >
                  <span className="w-5 text-[12px] tabular text-s-muted">{section.number ? String(section.number).padStart(2, "0") : ""}</span>
                  {section.title}
                </a>
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </div>
      <span ref={bar} aria-hidden className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-[var(--read,0)] bg-current opacity-60" />
    </div>
  );
}
