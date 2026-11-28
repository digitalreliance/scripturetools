import { cn } from "@/lib/cn";

/** A study's status as a dot and a word: filled for live, hollow for planned. The words are the page's (`labels`). */
export function Status({ live, labels = { live: "Live", planned: "Planned" } }: { live: boolean; labels?: { live: string; planned: string } }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-muted">
      <span aria-hidden className={cn("size-2 rounded-full", live ? "bg-ink" : "border border-ink-muted")} />
      {live ? labels.live : labels.planned}
    </span>
  );
}

/**
 * Beside a study or page that isn't translated into the page's language yet:
 * it opens in English. A quiet tag on paper.
 */
export function InEnglishTag({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-tag border border-paper-line px-1.5 text-[12px] leading-[18px] text-ink-muted">
      {label}
    </span>
  );
}
