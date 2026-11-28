"use client";

import { useCallback, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { CloudOff, Flag, Lightbulb, X } from "lucide-react";
import { studyIssueUrl } from "@/lib/contribute";
import { cn } from "@/lib/cn";
import { useOnline } from "@/lib/offline/client";
import { paletteVars, type StudyPalette } from "@/studies/palettes";
import { aboutButton, type StudyAboutContent } from "./about";
import styles from "./AboutSheet.module.css";

/** How far down the sheet a section's heading must rise to count as the one being read. */
const READING_LINE = 0.28;

const sectionId = (id: string) => `about-${id}`;

/**
 * A study's About, as a sheet over the study: rendered by StudyShell for any
 * study that passes `about`. It opens on a hero (the study's own illustration,
 * its title, what it is, a few facts), then the study's sections beside a
 * contents list that follows the reading, and closes with the ways to report
 * a mistake or suggest an improvement.
 *
 * The sheet takes the study's palette (it renders in a portal, outside the
 * shell's own variables). Escape, the close button or a click outside put it
 * away; Radix returns focus to the About button.
 */
export function AboutSheet({
  slug,
  title,
  palette,
  content,
  open,
  onOpenChange,
  trigger,
}: {
  slug: string;
  title: string;
  palette: StudyPalette;
  content: StudyAboutContent;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: ReactNode;
}) {
  const { lede, figure, facts, sections } = content;
  const online = useOnline();
  const [current, setCurrent] = useState<string | undefined>(sections[0]?.id);
  const scroller = useRef<HTMLDivElement | null>(null);

  // Follow the reading: the current section is the last whose heading has
  // risen past the reading line, or the last of all at the very bottom.
  const attachScroller = useCallback((el: HTMLDivElement | null) => {
    scroller.current = el;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const all = [...el.querySelectorAll<HTMLElement>("[data-about-section]")];
      if (!all.length) return;
      const line = el.getBoundingClientRect().top + el.clientHeight * READING_LINE;
      let next = all[0];
      for (const section of all) if (section.getBoundingClientRect().top <= line) next = section;
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) next = all[all.length - 1];
      setCurrent(next.dataset.aboutSection);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const goTo = useCallback((id: string) => {
    const section = scroller.current?.querySelector<HTMLElement>(`#${sectionId(id)}`);
    if (!section) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    section.focus({ preventScroll: true });
    setCurrent(id);
  }, []);

  // Issue links carry the exact view the reader came from, as Contribute's do.
  const withPage = (kind: "mistake" | "idea") => (event: MouseEvent<HTMLAnchorElement>) => {
    event.currentTarget.href = studyIssueUrl(kind, { slug, title }, window.location.href);
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setCurrent(sections[0]?.id);
        onOpenChange(next);
      }}
    >
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={cn(styles.overlay, "fixed inset-0 z-[80] bg-[rgb(20_18_16/0.34)] backdrop-blur-[2px]")} />
        <Dialog.Content
          style={paletteVars(palette)}
          onOpenAutoFocus={(event) => {
            // Start at the top with the page itself focused, so the arrow
            // keys and Space scroll it, rather than on the first control.
            event.preventDefault();
            scroller.current?.focus({ preventScroll: true });
          }}
          className={cn(
            styles.sheet,
            "fixed top-1/2 left-1/2 z-[81] flex h-[min(1100px,calc(100dvh-48px))] w-[min(1120px,calc(100vw-48px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-plate border border-s-line bg-s-canvas font-sans text-s-ink shadow-float focus:outline-none",
          )}
        >
          <Dialog.Close
            aria-label="Close"
            title="Close (Esc)"
            className="absolute top-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-control border border-s-line bg-s-raised/90 text-s-muted backdrop-blur-sm transition-colors hover:text-s-ink active:bg-s-chrome pointer-coarse:size-11"
          >
            <X aria-hidden className="size-4 pointer-coarse:size-5" />
          </Dialog.Close>

          <div
            ref={attachScroller}
            tabIndex={-1}
            className="scroll-thin @container/sheet min-h-0 flex-1 overflow-y-auto overscroll-contain focus:outline-none"
          >
            {/* The hero: the study's own drawing, and what it is. */}
            <header className="border-b border-s-line bg-s-chrome px-6 pt-12 pb-10 @3xl/sheet:px-12 @4xl/sheet:pt-14 @4xl/sheet:pb-12">
              <div className="mx-auto grid max-w-[1000px] items-center gap-8 @4xl/sheet:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] @4xl/sheet:gap-12">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-s-muted">About this study</p>
                  <Dialog.Title className="mt-2 text-[36px] leading-[1.08] font-semibold tracking-[-0.025em] text-balance [font-stretch:118%] @4xl/sheet:text-[40px]">
                    {title}
                  </Dialog.Title>
                  <Dialog.Description asChild>
                    <div className="mt-4 text-[18px] leading-[1.55] text-pretty text-s-ink">{lede}</div>
                  </Dialog.Description>
                  {facts?.length ? (
                    <dl className="mt-7 grid grid-cols-2 gap-x-6 border-t border-s-line">
                      {facts.map(([label, value]) => (
                        <div key={label} className="border-b border-s-line py-2.5">
                          <dt className="text-[12px] text-s-muted">{label}</dt>
                          <dd className="mt-0.5 text-[14px] font-medium">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </div>
                {figure ? (
                  <div
                    aria-hidden
                    className="illo-play order-first mx-auto w-full max-w-[540px] overflow-hidden rounded-plate border border-s-line bg-s-canvas select-none @4xl/sheet:max-w-none"
                  >
                    {figure}
                  </div>
                ) : null}
              </div>
            </header>

            <div className="mx-auto grid max-w-[1096px] gap-10 px-6 pt-10 pb-14 @3xl/sheet:px-12 @4xl/sheet:grid-cols-[168px_minmax(0,1fr)] @4xl/sheet:gap-14 @4xl/sheet:pt-12">
              {/* Contents, beside the sections where there is room. */}
              <nav aria-label="Contents" className="hidden @4xl/sheet:block">
                <div className="sticky top-12">
                  <p className="mb-3 text-[12px] font-medium text-s-muted">Contents</p>
                  <ol className="border-l border-s-line">
                    {sections.map((section) => (
                      <li key={section.id}>
                        <button
                          type="button"
                          onClick={() => goTo(section.id)}
                          aria-current={current === section.id ? "location" : undefined}
                          className="relative -ml-px block w-full border-l-2 border-transparent py-1.5 pl-3.5 text-left text-[13px] leading-snug text-s-muted transition-colors select-none hover:text-s-ink aria-[current]:border-s-ink aria-[current]:font-medium aria-[current]:text-s-ink pointer-coarse:py-2.5"
                        >
                          {section.short ?? section.title}
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              </nav>

              <div className="@container/about min-w-0">
                {sections.map((section) => (
                  <section
                    key={section.id}
                    id={sectionId(section.id)}
                    data-about-section={section.id}
                    tabIndex={-1}
                    aria-labelledby={`${sectionId(section.id)}-title`}
                    className="scroll-mt-10 border-t border-s-line py-12 first:border-t-0 first:pt-0 last:pb-0 focus:outline-none"
                  >
                    <h3
                      id={`${sectionId(section.id)}-title`}
                      className="text-[24px] leading-tight font-semibold tracking-[-0.02em] text-balance [font-stretch:112%]"
                    >
                      {section.title}
                    </h3>
                    <div className="mt-5">{section.content}</div>
                  </section>
                ))}
              </div>
            </div>

            {/* The closing row: the ways to help put it right. */}
            <footer className="border-t border-s-line bg-s-chrome px-6 py-8 @3xl/sheet:px-12">
              <div className="mx-auto flex max-w-[1000px] flex-wrap items-center justify-between gap-x-8 gap-y-5">
                <div className="max-w-[46ch]">
                  <p className="text-[15px] font-semibold tracking-[-0.01em]">See something wrong, or something missing?</p>
                  <p className="mt-1 text-ui leading-relaxed text-s-muted">
                    Every study is open to correction. Tell us about a wrong verse, reference or label, or an idea that
                    would make it better.
                  </p>
                  {online ? null : (
                    <p className="mt-2 flex items-start gap-2 text-ui leading-relaxed text-s-muted [&_svg]:size-3.5">
                      <CloudOff aria-hidden className="mt-0.5 shrink-0" />
                      You&rsquo;re offline. These links open GitHub, so they need a connection.
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={studyIssueUrl("mistake", { slug, title })}
                    onClick={withPage("mistake")}
                    target="_blank"
                    rel="noreferrer"
                    className={aboutButton}
                  >
                    <Flag aria-hidden />
                    Report a mistake
                  </a>
                  <a
                    href={studyIssueUrl("idea", { slug, title })}
                    onClick={withPage("idea")}
                    target="_blank"
                    rel="noreferrer"
                    className={aboutButton}
                  >
                    <Lightbulb aria-hidden />
                    Suggest an improvement
                  </a>
                </div>
              </div>
            </footer>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
