import Link from "next/link";
import { BOOKS } from "@/lib/bible/canon";
import { bookName, BOOK_NAMES } from "@/i18n/books";
import type { Locale } from "@/i18n/config";
import { homeMessages, siteMessages } from "@/i18n/messages";
import { hasPage } from "@/i18n/pages";
import { localizedHref, studyHref } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { CrossReferenceArcs, type ArcsLabels } from "./CrossReferenceArcs";
import { SiteNav } from "./SiteNav";

/** The study the cover opens. */
const FEATURED = "revelation-chiasm";

/**
 * The cover: dark calfskin with a blind-tooled border, the promise of the
 * product, and the whole Bible's cross references as the opening figure.
 * Every word is in the page's language (`locale`).
 */
export function Cover({ locale = "en" }: { locale?: Locale }) {
  const t = homeMessages(locale);
  const site = siteMessages(locale);
  const featured = studyHref(FEATURED);
  const featuredHere = hasPage(featured, locale);
  return (
    <header id="cover" className="theme-cover relative isolate overflow-hidden bg-cover text-cover-ink">
      <div aria-hidden className="grain pointer-events-none absolute inset-0 opacity-70 mix-blend-soft-light" />
      <div aria-hidden className="pointer-events-none absolute inset-3 rounded-[22px] border border-cover-line max-sm:inset-2 max-sm:rounded-[18px]" />

      <div className="relative mx-auto max-w-[1320px] px-5 sm:px-8 md:px-14">
        <SiteNav page="index" locale={locale} />

        <div className="pt-[3.5vh] pb-8">
          <h1 className="max-w-[15ch] text-[clamp(40px,11vw,56px)] leading-[0.95] md:text-[clamp(56px,6vw,88px)] font-semibold tracking-[-0.035em] text-balance [font-stretch:118%]">
            {t.cover.tagline}
          </h1>
          <p className="mt-6 max-w-[54ch] text-[19px] leading-[1.6] text-cover-muted max-sm:text-[17px]">{t.cover.lede}</p>
          {/* On a phone the two buttons stack, full width, as one column of choices. */}
          <div className="mt-7 flex flex-wrap gap-3 max-sm:flex-col">
            <Link
              href={featuredHere ? localizedHref(featured, locale) : featured}
              hrefLang={featuredHere ? undefined : "en"}
              className="inline-flex h-11 items-center justify-center gap-2.5 rounded-control bg-cover-ink px-5 text-[15px] font-semibold text-cover transition-colors hover:bg-white active:bg-white"
            >
              {t.cover.open}
              {featuredHere ? null : <InEnglish label={site.inEnglish} />}
            </Link>
            <a
              href="#contents"
              className="inline-flex h-11 items-center justify-center rounded-control border border-cover-line px-5 text-[15px] font-medium text-cover-ink transition-colors hover:border-cover-muted/60 active:border-cover-muted/60"
            >
              {t.cover.browse}
            </a>
          </div>
          <p className="mt-6 text-[13px] text-cover-muted">
            <span lang="la" className="font-medium tracking-[0.14em] uppercase">
              {SITE.dedication.motto}
            </span>
            <span aria-hidden className="mx-2">
              ·
            </span>
            {site.dedication}
          </p>
        </div>

        <div className="pb-14">
          <CrossReferenceArcs locale={locale} labels={arcsLabels(locale)} />
        </div>
      </div>
    </header>
  );
}

/**
 * The figure's words in the page's language, and, in a language other than
 * English, the books' names (English ones are already in the canon).
 */
function arcsLabels(locale: Locale): ArcsLabels {
  const words = homeMessages(locale).arcs;
  if (locale === "en") return words;
  return { ...words, books: BOOKS.map((b) => bookName(b.id, locale)), psalm: BOOK_NAMES[locale].psalm };
}

/**
 * Beside a link to a study or page that isn't translated yet: it opens in
 * English. A tag on the cover's dark button.
 */
function InEnglish({ label }: { label: string }) {
  return (
    <span className="rounded-tag border border-cover/25 px-1.5 py-px text-[12px] font-medium text-cover/70">{label}</span>
  );
}
