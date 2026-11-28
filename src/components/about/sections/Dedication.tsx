import Link from "next/link";
import { GitHubMark } from "@/components/brand/SocialMarks";
import { cn } from "@/lib/cn";
import { REPO_URL } from "@/lib/contribute";
import { HOME_HREF } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { CONTAINER, RisingTitle, ScriptureQuote } from "../kit";
import { Reveal, ScrollTrack } from "../motion";
import type { SectionProps } from "../sections";
import styles from "../about.module.css";

/** The README's last word: the dedication, and Psalm 115:1, read from the KJV data. */
export function Dedication({ id }: SectionProps) {
  return (
    <div className={cn(CONTAINER, "flex flex-col items-center py-36 text-center max-sm:py-24")}>
      {/* The brand mark, its two arcs drawing as the reader arrives. */}
      <ScrollTrack track={{ mode: "reveal", start: 0.95, end: 0.6 }} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={0.9} strokeLinecap="round" className="size-24 text-cover-ink max-sm:size-20">
          <path d="M2.75 16.5h18.5" pathLength={1} className={styles.drawArc} />
          <path d="M4.5 16.5a5.5 5.5 0 0 1 11 0" pathLength={1} className={styles.drawArc} />
          <path d="M8.5 16.5a5.5 5.5 0 0 1 11 0" pathLength={1} className={styles.drawArc} />
        </svg>
      </ScrollTrack>

      <div lang="la" className="mt-10">
        <RisingTitle
          id={`${id}-title`}
          text={SITE.dedication.motto}
          className="text-[clamp(44px,8vw,112px)] leading-[0.95] font-semibold tracking-[-0.04em] [font-stretch:118%]"
        />
      </div>
      <Reveal delay={240} className="mt-4 text-[17px] text-cover-muted">
        {SITE.dedication.english}
      </Reveal>

      <ScriptureQuote reference={SITE.dedication.verse} tone="cover" align="center" className="mt-20 max-sm:mt-14" textClassName="mx-auto max-w-[26ch]" />

      <Reveal className="mt-16 max-w-[46ch] text-[18px] leading-[1.65] text-cover-muted">
        This work is offered to the glory of God alone. It carries no one&rsquo;s name, and everyone who contributes does
        so on the same terms.
      </Reveal>

      <Reveal delay={120} className="mt-12 flex flex-wrap justify-center gap-3 max-sm:w-full max-sm:flex-col">
        <Link
          href={`${HOME_HREF}#contents`}
          className="inline-flex h-11 items-center justify-center rounded-control bg-cover-ink px-5 text-[15px] font-semibold text-cover transition-colors hover:bg-white active:bg-white"
        >
          Browse the studies
        </Link>
        <a
          href={REPO_URL}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-control border border-cover-line px-5 text-[15px] font-medium text-cover-ink transition-colors hover:border-cover-muted/60 active:border-cover-muted/60"
        >
          <GitHubMark className="size-4" />
          The project on GitHub
        </a>
      </Reveal>
    </div>
  );
}
