import type { CSSProperties, ReactNode } from "react";
import { Check } from "lucide-react";
import { KJV_TOTALS } from "@/lib/bible/generated/kjv-meta";
import { cn } from "@/lib/cn";
import { XREFS_CREDIT } from "@/lib/xrefs/credit";
import { CONTAINER, ScriptureQuote, ScrollWords, SectionHeading } from "../kit";
import { PlateStack } from "../motion";
import type { SectionProps } from "../sections";
import styles from "../about.module.css";

const fmt = (n: number) => n.toLocaleString("en-US");

/** 1. The text is never changed: what the tests check on every change. */
function Checked() {
  const rows = [
    ["Books", KJV_TOTALS.books],
    ["Chapters", KJV_TOTALS.chapters],
    ["Verses", KJV_TOTALS.verses],
  ] as const;
  return (
    <div className="rounded-panel border border-paper-line bg-paper px-6 py-5">
      <p className="text-[13px] text-ink-muted">Checked by tests on every change</p>
      <ul className="mt-3 divide-y divide-paper-line">
        {rows.map(([label, n]) => (
          <li key={label} className="flex items-center gap-4 py-3.5">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-ink text-paper">
              <Check aria-hidden className="size-3.5" strokeWidth={2.5} />
            </span>
            <span className="flex-1 text-[15px]">{label}</span>
            <span className="text-[28px] leading-none font-semibold tracking-[-0.03em] tabular [font-stretch:112%]">{fmt(n)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-2 grid grid-cols-2 gap-4 border-t border-paper-line pt-4 text-[13px]">
        <div>
          <dt className="text-ink-muted">Source</dt>
          <dd className="mt-0.5 font-medium">eBible.org, the 1769 text</dd>
        </div>
        <div>
          <dt className="text-ink-muted">Edited by hand</dt>
          <dd className="mt-0.5 font-medium">Never</dd>
        </div>
      </dl>
    </div>
  );
}

/** 2. Show, don't teach: the four things a study measures, as four small drawings. */
function Measures() {
  const stroke = { stroke: "currentColor", fill: "none", strokeWidth: 1.4, strokeLinecap: "round" } as const;
  const items: { label: string; art: ReactNode }[] = [
    {
      label: "How often",
      art: (
        <g>
          {[4, 9, 11, 13, 22, 24, 25, 27, 33, 44, 46, 47, 48, 50, 61, 70, 72, 84, 86, 87, 92].map((x) => (
            <line key={x} x1={x + 4} x2={x + 4} y1={x % 3 ? 22 : 14} y2={34} {...stroke} />
          ))}
        </g>
      ),
    },
    {
      label: "How far apart",
      art: (
        <g>
          <circle cx={14} cy={26} r={4} fill="currentColor" />
          <circle cx={86} cy={26} r={4} fill="currentColor" />
          <path d="M14 14v-4M86 14v-4M14 12h72" {...stroke} />
          <path d="M20 9l-4 3 4 3M80 9l4 3-4 3" {...stroke} />
        </g>
      ),
    },
    {
      label: "In what order",
      art: (
        <g>
          <path d="M16 26h68" {...stroke} strokeDasharray="2 4" />
          {[16, 39, 62, 85].map((x, i) => (
            <g key={x}>
              <circle cx={x} cy={26} r={7.5} {...stroke} fill="var(--color-paper)" />
              <text x={x} y={29.5} textAnchor="middle" fontSize={10} fontWeight={600} fill="currentColor">
                {i + 1}
              </text>
            </g>
          ))}
        </g>
      ),
    },
    {
      label: "In what place",
      art: (
        <g>
          <path d="M6 34c10-14 20-4 30-12s18-16 30-8 18 6 28 2" {...stroke} />
          <path d="M6 38c12-10 24-2 34-8s20-12 30-6 16 6 26 4" {...stroke} opacity={0.4} />
          <path d="M58 6c-5 0-8 3.6-8 8 0 6 8 13 8 13s8-7 8-13c0-4.4-3-8-8-8z" fill="currentColor" />
          <circle cx={58} cy={14} r={2.6} fill="var(--color-paper)" />
        </g>
      ),
    },
  ];
  return (
    <ul className="grid grid-cols-2 gap-3">
      {items.map((item) => (
        <li key={item.label} className="rounded-panel border border-paper-line bg-paper px-4 pt-4 pb-3.5">
          <svg viewBox="0 0 100 42" aria-hidden className="h-auto w-full text-ink">
            {item.art}
          </svg>
          <p className="mt-2 text-[14px] font-medium">{item.label}</p>
        </li>
      ))}
    </ul>
  );
}

/** 3. Name everything from outside the text: a credit as the site gives it, and the words it labels with. */
function Credited() {
  return (
    <div className="space-y-3">
      <div className="rounded-panel border border-paper-line bg-paper px-6 py-5">
        <p className="text-[13px] text-ink-muted">Shown wherever the data appears</p>
        <p className="mt-2 text-[20px] font-semibold tracking-[-0.015em]">Cross references</p>
        <dl className="mt-4 grid grid-cols-[88px_1fr] gap-x-4 gap-y-2.5 border-t border-paper-line pt-4 text-[14px]">
          <dt className="text-ink-muted">Source</dt>
          <dd className="font-medium">OpenBible.info</dd>
          <dt className="text-ink-muted">Licence</dt>
          <dd className="font-medium">{XREFS_CREDIT.license}</dd>
          <dt className="text-ink-muted">Changed</dt>
          <dd className="font-medium">Adapted to KJV verse numbering</dd>
        </dl>
      </div>
      <div className="rounded-panel border border-paper-line bg-paper px-6 py-4">
        <p className="text-[13px] text-ink-muted">Called what it is</p>
        <ul className="mt-2.5 flex flex-wrap gap-2 text-[13px]">
          {["A proposed structure", "A reconstruction", "A traditional location", "An approximate date"].map((t) => (
            <li key={t} className="rounded-tag border border-paper-line bg-paper-raised px-2.5 py-1">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const COMMITMENTS: { title: string; text: string; art: ReactNode }[] = [
  {
    title: "The text is never changed.",
    text: "Every verse on the site is the King James Version, the standard 1769 text, exactly as published, including the italic words the translators supplied. Nothing is paraphrased, shortened, modernised or reordered. The text is generated from its source and checked by tests; nobody edits it by hand.",
    art: <Checked />,
  },
  {
    title: "Show, don’t teach.",
    text: "A study shows where things are in the text and how they relate: how often, how far apart, in what order, in what place. It does not argue for a doctrine, a denomination’s reading, or one interpretation of prophecy. Readers draw their own conclusions, with the verses in front of them.",
    art: <Measures />,
  },
  {
    title: "Name everything that comes from outside the text.",
    text: "Maps, dates, ancient places, literary structures and cross references come from scholars and open datasets. Each one is credited where it appears, called a reconstruction or a proposal when that is what it is, and set beside the verses so anyone can check it. Where careful readers disagree, a study shows the alternatives rather than choosing one.",
    art: <Credited />,
  },
];

/** The project's principles: the README's "The text stays as it is". */
export function TextStays({ id, number, title }: SectionProps) {
  return (
    <div className={cn(CONTAINER, "py-32 max-sm:py-20")}>
      <SectionHeading
        id={id}
        number={number}
        title={title}
        lede="This project makes tools for reading the Bible. It does not add to the Bible, take from it, or speak for it. Every study, and every contribution, starts from three commitments."
      />

      <ScriptureQuote reference="DEU 4:2" className="mt-24 max-sm:mt-16" textClassName="max-w-[30ch]" />

      <PlateStack className="mt-28 space-y-6 max-sm:mt-20">
        {COMMITMENTS.map((c, i) => (
          <article
            key={c.title}
            aria-labelledby={`${id}-${i + 1}`}
            style={{ "--i": i } as CSSProperties}
            className={cn(
              styles.plate,
              "relative grid grid-cols-1 gap-10 rounded-plate border border-paper-line bg-paper-raised p-10 max-sm:p-6 lg:grid-cols-12 lg:gap-x-10 lg:p-12",
            )}
          >
            <div className="lg:col-span-7">
              <p aria-hidden className="text-[clamp(64px,8vw,104px)] leading-[0.8] font-semibold tracking-[-0.05em] text-ink-faint/50 tabular [font-stretch:115%]">
                {i + 1}
              </p>
              <h3 id={`${id}-${i + 1}`} className="mt-8 max-w-[20ch] text-[clamp(28px,3.2vw,40px)] leading-[1.05] font-semibold tracking-[-0.03em] text-balance [font-stretch:112%]">
                {c.title}
              </h3>
              <p className="mt-5 max-w-[56ch] text-[17px] leading-[1.65] text-ink-muted">{c.text}</p>
            </div>
            <div className="lg:col-span-5 lg:self-end">{c.art}</div>
          </article>
        ))}
      </PlateStack>

      <div className="mt-32 max-sm:mt-20 lg:grid lg:grid-cols-12 lg:gap-x-10">
        <ScrollWords
          text="Christians from many traditions read the same Scripture. We want every one of them to be able to use these tools and trust that the Bible they see is the Bible they know."
          className="text-[clamp(26px,3.6vw,44px)] leading-[1.18] font-medium tracking-[-0.025em] text-balance [font-stretch:108%] lg:col-span-10"
        />
      </div>
    </div>
  );
}
