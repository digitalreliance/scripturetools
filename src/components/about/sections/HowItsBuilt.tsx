import { Fragment, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { GitHubMark } from "@/components/brand/SocialMarks";
import { cn } from "@/lib/cn";
import { fileUrl, REPO_URL } from "@/lib/contribute";
import { CONTAINER, Facts, SectionHeading } from "../kit";
import { Reveal, ScrollTrack } from "../motion";
import type { SectionProps } from "../sections";
import styles from "../about.module.css";

/** What the site does without, as lines of type that slide past as the reader scrolls. */
const LINES = [
  { text: "No accounts", outline: false },
  { text: "No tracking", outline: true },
  { text: "No database", outline: false },
];

const STACK = [
  { label: "Pages", value: "Prerendered with Next.js, in TypeScript" },
  { label: "Diagrams", value: "SVG, drawn with d3’s maths" },
  { label: "Dense pictures", value: "Canvas and WebGL2" },
  { label: "Design", value: "Our own, built with Tailwind CSS and Radix" },
  { label: "Data", value: "Built from its sources, checked by tests, committed" },
  { label: "Licence", value: "MIT, for the code" },
];

/** The repository at a glance, as the README draws it. */
const TREE = [
  ["src/app", "routes, kept thin"],
  ["src/studies", "one folder per study, and the registry that lists them all"],
  ["src/components", "the study frame, the index page, verse text, the ⌘K palette"],
  ["src/lib", "the canon, references, data loaders, site settings"],
  ["public/data", "generated datasets, never edited by hand"],
  ["scripts/data", "the pipelines that build them"],
  ["docs", "architecture, design system, and every dataset’s source"],
];

const LINKS = [
  { label: "Read the code on GitHub", href: REPO_URL, icon: <GitHubMark className="size-4" /> },
  { label: "How it fits together", href: fileUrl("docs/ARCHITECTURE.md") },
  { label: "The design system", href: fileUrl("docs/DESIGN.md") },
];

/** The README's "How it's built", on the leather. */
export function HowItsBuilt({ id, number, title }: SectionProps) {
  return (
    <div className="py-32 max-sm:py-20">
      <div className={CONTAINER}>
        <SectionHeading
          id={id}
          number={number}
          title={title}
          tone="cover"
          lede="A fully static site: every page is prerendered, so it loads fast, costs almost nothing to host, and has no accounts, tracking or database."
        />
      </div>

      <ScrollTrack track={{ mode: "cover" }} className="mt-20 overflow-hidden select-none max-sm:mt-14" aria-hidden="true">
        {LINES.map((line, i) => (
          <p
            key={line.text}
            className={cn(
              styles.slide,
              "flex w-max items-center gap-[0.35em] text-[clamp(64px,12vw,176px)] leading-[1.02] font-semibold tracking-[-0.045em] whitespace-nowrap [font-stretch:125%]",
              line.outline && styles.outline,
            )}
            style={{ "--dir": i % 2 ? -1 : 1, marginLeft: i % 2 ? "-28%" : "-8%" } as CSSProperties}
          >
            {Array.from({ length: 4 }, (_, k) => (
              <Fragment key={k}>
                {k > 0 ? <BrandMark className={cn("size-[0.5em] shrink-0", line.outline ? "text-cover-muted" : "text-cover-muted/60")} /> : null}
                <span>{line.text}</span>
              </Fragment>
            ))}
          </p>
        ))}
      </ScrollTrack>
      <p className="sr-only">No accounts, no tracking, no database.</p>

      <div className={cn(CONTAINER, "mt-20 grid grid-cols-1 gap-y-14 max-sm:mt-14 lg:grid-cols-12 lg:gap-x-10")}>
        <Facts items={STACK} tone="cover" className="lg:col-span-7 lg:grid-cols-2" />
        <Reveal delay={120} className="lg:col-span-5">
          <div className="rounded-panel border border-cover-line bg-cover-raised/70 p-6 max-sm:p-5">
            <p className="text-[13px] text-cover-muted">The repository</p>
            <dl className="mt-4 grid grid-cols-[minmax(0,auto)_1fr] gap-x-5 gap-y-2.5 text-[13px] leading-snug">
              {TREE.map(([path, what]) => (
                <Fragment key={path}>
                  <dt className="font-medium tabular whitespace-nowrap text-cover-ink [font-stretch:87.5%]">{path}</dt>
                  <dd className="text-cover-muted">{what}</dd>
                </Fragment>
              ))}
            </dl>
          </div>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="inline-flex h-10 items-center gap-2 rounded-control border border-cover-line px-4 text-[14px] font-medium text-cover-ink transition-colors hover:border-cover-muted/60 hover:bg-cover-ink/[0.04] active:bg-cover-ink/[0.06]"
                >
                  {l.icon}
                  {l.label}
                  <ArrowUpRight aria-hidden className="size-3.5 text-cover-muted" />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </div>
  );
}
