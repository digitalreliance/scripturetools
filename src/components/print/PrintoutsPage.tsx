import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Printer } from "lucide-react";
import { SiteFooter } from "@/components/hub/SiteFooter";
import { SiteNav } from "@/components/hub/SiteNav";
import { formatDate } from "@/i18n/format";
import { cn } from "@/lib/cn";
import { fileUrl, newIssueUrl } from "@/lib/contribute";
import { printoutHref, PRINTOUTS_HREF } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { PRINTOUT_STATUSES, printoutRows, printoutSummary, type PrintoutRow, type PrintoutStatus } from "@/print/status";
import { CATEGORIES, STUDIES } from "@/studies/registry";

const CONTAINER = "mx-auto max-w-[1320px] px-5 sm:px-8 md:px-14";
const link = "underline decoration-paper-line underline-offset-3 transition-colors hover:text-ink hover:decoration-ink-faint";

export const printoutsMetadata: Metadata = {
  title: "Printouts",
  description: `Every ${SITE.name} study set on pages, to print and study beside your Bible. Printed together, they make one book.`,
};

const STATUS: Record<PrintoutStatus, { label: string; hint: string }> = {
  ready: { label: "Ready to print", hint: "Made on or after the study’s last change" },
  outdated: { label: "Needs a look", hint: "The study changed after its printout was made" },
  missing: { label: "Not made yet", hint: "The study is live; its printout is still to come" },
};

/** A status as a mark, in ink, as the Translations page marks its own: filled, ringed, hollow. */
function Mark({ status }: { status: PrintoutStatus }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-2.5 shrink-0 rounded-full",
        status === "ready" && "bg-ink",
        status === "outdated" && "border-[2.5px] border-ink",
        status === "missing" && "border border-ink-faint",
      )}
    />
  );
}

/** One study's printout: its name and what it shows, where it stands, and the way to it. */
function Row({ row }: { row: PrintoutRow }) {
  const { study, status } = row;
  const made = row.made ? `Made ${formatDate(row.made, "en")}` : null;
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-2 border-t border-paper-line py-4 max-sm:grid-cols-1">
      <div className="min-w-0">
        <p className="text-[16px] leading-snug font-semibold">
          {status === "missing" ? study.title : <Link href={printoutHref(study.slug)} className={link}>{study.title}</Link>}
        </p>
        <p className="mt-1 max-w-[62ch] text-[14px] leading-relaxed text-ink-muted">{study.summary}</p>
      </div>
      <div className="flex items-start gap-2.5 sm:min-w-[188px]">
        <span className="pt-[6px]">
          <Mark status={status} />
        </span>
        <div className="text-[14px]">
          <p className={cn("font-medium", status === "missing" ? "text-ink-faint" : "text-ink")}>{STATUS[status].label}</p>
          {made ? <p className="text-[12px] text-ink-muted tabular">{made}</p> : null}
          {status !== "missing" ? (
            <Link
              href={printoutHref(study.slug)}
              className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-control border border-paper-line bg-paper-raised px-3 text-[13px] font-medium transition-colors hover:border-ink-faint active:border-ink-faint pointer-coarse:h-11"
            >
              <Printer aria-hidden className="size-4" />
              Open the printout
            </Link>
          ) : null}
        </div>
      </div>
    </li>
  );
}

/**
 * Every live study's printout, in the order they make a book, and where each
 * stands: worked out from the registry and src/print/printouts.ts, never
 * typed in (src/print/status.ts). Then how to print the book, how printouts
 * are made, and how to help. In English, as the printouts are.
 */
export function PrintoutsPage() {
  const rows = printoutRows();
  const summary = printoutSummary(rows);
  const planned = STUDIES.filter((s) => s.status === "planned").length;
  const groups = CATEGORIES.map((category) => ({ category, rows: rows.filter((r) => r.study.category === category.id) })).filter(
    (g) => g.rows.length,
  );

  return (
    <>
      <header id="top" className="theme-cover relative isolate overflow-hidden bg-cover text-cover-ink">
        <div aria-hidden className="grain pointer-events-none absolute inset-0 -z-10 opacity-70 mix-blend-soft-light" />
        <div className={CONTAINER}>
          <SiteNav page="printouts" />
          <div className="pt-[6vh] pb-16 max-sm:pb-12">
            <p className="text-[15px] text-cover-muted">Printouts</p>
            <h1 className="mt-4 max-w-[16ch] text-[clamp(40px,10vw,56px)] leading-[0.95] font-semibold tracking-[-0.035em] text-balance [font-stretch:118%] md:text-[clamp(56px,6vw,80px)]">
              Every study, on paper
            </h1>
            <p className="mt-6 max-w-[58ch] text-[17px] leading-[1.6] text-cover-muted md:text-[18px]">
              Each study has a printout made to be read beside your Bible: its pictures redrawn for paper, the short
              passages it turns on printed in full, and room for your notes. Printed together, in the order below, they
              make one book.
            </p>
            <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-5">
              {[
                ["Live studies", summary.total],
                ["Ready to print", summary.ready],
                ["Need a look", summary.outdated],
                ["Not made yet", summary.missing],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[13px] text-cover-muted">{label}</dt>
                  <dd className="mt-1 text-[28px] leading-none font-semibold tracking-[-0.03em] tabular">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </header>

      <main className="bg-paper text-ink">
        <div className={cn(CONTAINER, "pt-14 pb-10")}>
          <section id="book" aria-labelledby="book-title" className="scroll-mt-16 grid grid-cols-1 gap-y-8 pb-12 lg:grid-cols-12 lg:gap-x-10">
            <div className="lg:col-span-4">
              <h2 id="book-title" className="text-[24px] leading-tight font-semibold tracking-[-0.02em] [font-stretch:110%]">
                The book, in order
              </h2>
              <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-ink-muted lg:max-w-[34ch]">
                Each printout is a chapter, in the order of the index. Every one shares the same pages, type and running
                heads, so they stand together in one binder.
              </p>
              <h3 className="mt-7 text-[13px] font-medium text-ink">Key</h3>
              <ul className="mt-3 grid gap-3 text-[13px] max-lg:sm:grid-cols-3 lg:max-w-[34ch]">
                {PRINTOUT_STATUSES.map((status) => (
                  <li key={status} className="flex items-start gap-2.5">
                    <span className="pt-[4px]">
                      <Mark status={status} />
                    </span>
                    <span>
                      <span className="font-medium text-ink">{STATUS[status].label}</span>
                      <span className="block text-ink-muted">{STATUS[status].hint}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0 lg:col-span-8">
              {groups.map(({ category, rows: inGroup }) => (
                <section key={category.id} aria-labelledby={`book-${category.id}`} className="mb-6 last:mb-0">
                  <h3 id={`book-${category.id}`} className="border-b border-ink/70 pb-2.5 text-[13px] font-semibold">
                    {category.title}
                  </h3>
                  <ul className="[&>li:first-child]:border-t-0">
                    {inGroup.map((row) => (
                      <Row key={row.study.slug} row={row} />
                    ))}
                  </ul>
                </section>
              ))}
              {planned ? (
                <p className="mt-6 border-t border-paper-line pt-4 text-[14px] text-ink-muted">
                  {planned} more studies are planned. Each gets its printout once it is live.
                </p>
              ) : null}
            </div>
          </section>

          <section id="printing" aria-labelledby="printing-title" className="scroll-mt-16 border-t border-paper-line pt-12 pb-12">
            <h2 id="printing-title" className="text-[24px] leading-tight font-semibold tracking-[-0.02em] [font-stretch:110%]">
              Printing the book
            </h2>
            <ol className="mt-7 grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-3">
              {[
                {
                  title: "Choose your paper",
                  body: "Letter or A4: every page is set to fit both, so choose the one in your printer above the pages. Your choice is kept for every printout.",
                },
                {
                  title: "Print on both sides",
                  body: "Each printout has an even number of pages, so printed on both sides every study starts on a new sheet. Punch them and keep them in this order.",
                },
                {
                  title: "Or keep a PDF",
                  body: "Choose Save as PDF in the print dialog to keep a printout on a tablet or send it to a class. Turn off the browser’s headers and footers there; each page has its own.",
                },
              ].map((step, i) => (
                <li key={step.title} className="border-t border-ink/70 pt-4">
                  <p className="text-[13px] text-ink-muted tabular">{i + 1}</p>
                  <h3 className="mt-2 text-[18px] leading-snug font-semibold tracking-[-0.01em]">{step.title}</h3>
                  <p className="mt-2 max-w-[44ch] text-[14px] leading-relaxed text-ink-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </section>

          <section id="how" aria-labelledby="how-title" className="scroll-mt-16 border-t border-paper-line pt-12 pb-12">
            <h2 id="how-title" className="text-[24px] leading-tight font-semibold tracking-[-0.02em] [font-stretch:110%]">
              How printouts are made
            </h2>
            <ol className="mt-7 grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-3">
              {[
                {
                  title: "After the study",
                  body: "Every study is built for the screen first. Its printout follows as a piece of work of its own, in English, from the study’s own data.",
                },
                {
                  title: "Made for paper",
                  body: "Not a picture of the screen: the study’s drawings redrawn for print, short passages set in full in the King James text and longer ones pointed to in your Bible, boxes to tick and lines to write on.",
                },
                {
                  title: "Kept in step",
                  body: "When a study changes, its printout here is marked “Needs a look” until it has been brought in step. Each one ends with the day it was made.",
                },
              ].map((step, i) => (
                <li key={step.title} className="border-t border-ink/70 pt-4">
                  <p className="text-[13px] text-ink-muted tabular">{i + 1}</p>
                  <h3 className="mt-2 text-[18px] leading-snug font-semibold tracking-[-0.01em]">{step.title}</h3>
                  <p className="mt-2 max-w-[44ch] text-[14px] leading-relaxed text-ink-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </section>

          <section id="help" aria-labelledby="help-title" className="scroll-mt-16 grid grid-cols-1 gap-y-6 border-t border-paper-line pt-12 pb-8 lg:grid-cols-12 lg:gap-x-10">
            <div className="lg:col-span-4">
              <h2 id="help-title" className="text-[24px] leading-tight font-semibold tracking-[-0.02em] [font-stretch:110%]">
                Help improve them
              </h2>
              <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-ink-muted lg:max-w-[34ch]">
                Used one with a class or on your own? Tell us what worked on paper and what didn’t.
              </p>
            </div>
            <ul className="divide-y divide-paper-line lg:col-span-8">
              {[
                {
                  href: newIssueUrl("idea", { title: "Printouts: ", page: `${SITE.url}${PRINTOUTS_HREF}` }),
                  label: "Suggest an improvement to a printout",
                  hint: "Opens a short form on GitHub",
                },
                {
                  href: newIssueUrl("mistake", { title: "Printouts: ", page: `${SITE.url}${PRINTOUTS_HREF}` }),
                  label: "Report a mistake in a printout",
                  hint: "A wrong verse, number or label",
                },
                {
                  href: fileUrl("docs/PRINTING.md"),
                  label: "Read how printouts are made",
                  hint: "The guide for anyone making one",
                },
              ].map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="group -mx-3 flex items-start justify-between gap-6 rounded-[12px] px-3 py-4 transition-colors hover:bg-paper-sunk active:bg-paper-sunk"
                  >
                    <span>
                      <span className="block text-[16px] font-semibold">{item.label}</span>
                      <span className="mt-1 block text-[14px] text-ink-muted">{item.hint}</span>
                    </span>
                    <ArrowUpRight aria-hidden className="mt-1 size-4 shrink-0 text-ink-muted transition-colors group-hover:text-ink" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <SiteFooter page="printouts" top="top" />
    </>
  );
}
