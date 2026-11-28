import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/BrandMark";
import { formatReferenceIn } from "@/i18n/books";
import { localeBible, type Locale } from "@/i18n/config";
import { fill } from "@/i18n/format";
import { siteMessages } from "@/i18n/messages";
import { stripMarkup } from "@/lib/bible/markup";
import { toReference } from "@/lib/bible/reference";
import { readPassage } from "@/lib/bible/server";
import { ABOUT_HREF, HOME_HREF, localizedHref, PRINTOUTS_HREF, readerHref, SOURCES_HREF, TRANSLATIONS_HREF } from "@/lib/routes";
import { GitHubMark, XMark } from "@/components/brand/SocialMarks";
import { CONTRIBUTING_URL, newIssueUrl, REPO_URL, xProfileUrl } from "@/lib/contribute";
import { SITE } from "@/lib/site";
import { pageLink, SITE_PAGE_PATHS, type SitePage } from "./SiteNav";

const link = "transition-colors hover:text-ink";
const iconLink =
  "inline-flex size-9 items-center justify-center rounded-control transition-colors hover:bg-paper-sunk hover:text-ink";

/**
 * The hub's last line: the wordmark (back to the cover), the ways in for
 * contributors, where to follow the project, and the dedication: the motto,
 * linked to Psalm 115:1 with the verse (read from the page's Bible: the KJV,
 * or the Reina-Valera 1909 in Spanish) as its title. One row where it fits;
 * in a narrower window the icons and copyright wrap to a second row,
 * right-aligned, so no link breaks mid-phrase. Sources leads to every credit,
 * study by study, on `/sources`; Translations to which pages are in which
 * language, on `/translations`; Printouts to every study set on pages, on
 * `/printouts` (in English, as printouts are).
 *
 * On the index All studies scrolls; on any other page (`page`, with the id of
 * that page's top as `top`) it leads back to the index. Every word is in the
 * page's language (`locale`); a link to a page that isn't translated leads to
 * its English.
 */
export function SiteFooter({
  page = "index",
  top = "cover",
  locale = "en",
}: {
  page?: SitePage;
  top?: string;
  locale?: Locale;
}) {
  const t = siteMessages(locale).footer;
  const ref = toReference(SITE.dedication.verse);
  const [verse] = readPassage(ref, localeBible(locale));
  const reference = formatReferenceIn(ref, locale);
  const onIndex = page === "index";
  const pageUrl = `${SITE.url}${localizedHref(SITE_PAGE_PATHS[page], locale)}`;

  /** A page of the site: the current one marked, the others linked in the reader's language where they can be. */
  const pageItem = (target: SitePage, path: string, label: string) => {
    if (page === target) {
      return (
        <a className={`${link} text-ink`} href={`#${top}`} aria-current="page">
          {label}
        </a>
      );
    }
    const { href, hrefLang } = pageLink(path, locale);
    return (
      <Link className={link} href={href} hrefLang={hrefLang}>
        {label}
      </Link>
    );
  };

  return (
    <footer className="bg-paper text-ink">
      {/* On the index the thumb index keeps the right edge; elsewhere the margins match. */}
      <div
        className={
          onIndex
            ? "mx-auto max-w-[1320px] pb-8 px-5 sm:px-8 min-[720px]:pr-[136px] md:pl-14 lg:pr-[188px]"
            : "mx-auto max-w-[1320px] pb-8 px-5 sm:px-8 md:px-14"
        }
      >
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-8 border-t border-paper-line py-[13.5px] text-[13px] text-ink-muted max-sm:flex-col max-sm:items-start max-sm:gap-y-4 max-sm:py-6">
          <div className="flex min-w-0 items-center gap-7 max-sm:flex-col max-sm:items-start max-sm:gap-4">
            <a href={`#${top}`} aria-label={fill(t.backToTop, { name: SITE.name })} className="rounded-control text-ink">
              <Wordmark className="text-[14px]" />
            </a>
            <nav aria-label={t.label} className="min-w-0">
              {/* One row from 1024 px; below that the links wrap, each whole. */}
              <ul className="flex items-center gap-[18px] whitespace-nowrap max-lg:flex-wrap max-lg:gap-y-2.5 max-sm:gap-x-5">
                <li>
                  <IndexLink onIndex={onIndex} href={`${localizedHref(HOME_HREF, locale)}#contents`}>
                    {t.allStudies}
                  </IndexLink>
                </li>
                <li>{pageItem("about", ABOUT_HREF, t.about)}</li>
                <li>{pageItem("sources", SOURCES_HREF, t.sources)}</li>
                <li>{pageItem("translations", TRANSLATIONS_HREF, t.translations)}</li>
                <li>{pageItem("printouts", PRINTOUTS_HREF, t.printouts)}</li>
                <li>
                  <a className={link} href={CONTRIBUTING_URL}>
                    {t.contribute}
                  </a>
                </li>
                <li>
                  <a className={link} href={newIssueUrl("mistake", { page: pageUrl })}>
                    {t.reportMistake}
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 max-sm:-ml-2.5 max-sm:shrink max-sm:flex-wrap">
            {SITE.xHandle ? (
              <a className={iconLink} href={xProfileUrl(SITE.xHandle)} aria-label={fill(t.xProfile, { handle: SITE.xHandle })}>
                <XMark className="size-[15px]" />
              </a>
            ) : (
              // No account yet: the mark holds its place, says so, and goes nowhere.
              <span
                role="img"
                aria-label={fill(t.xComingSoon, { name: SITE.name })}
                title={t.comingSoon}
                className="inline-flex size-9 cursor-default items-center justify-center text-ink-faint"
              >
                <XMark className="size-[15px]" />
              </span>
            )}
            <a className={iconLink} href={REPO_URL} aria-label={fill(t.github, { name: SITE.name })}>
              <GitHubMark />
            </a>
            <span aria-hidden className="mx-2.5 h-4 w-px bg-paper-line max-sm:hidden" />
            <p className="whitespace-nowrap max-sm:basis-full max-sm:pl-2.5 max-sm:whitespace-normal">
              {fill(t.copyright, { year: SITE.copyrightYear, name: SITE.name })}{" "}
              <a
                lang="la"
                className={`${link} italic`}
                href={readerHref(ref.book, ref.chapter, ref.verse)}
                title={`“${stripMarkup(verse.t)}” ${reference}`}
                aria-label={`${SITE.dedication.motto}: ${siteMessages(locale).dedication}. ${reference}`}
              >
                {SITE.dedication.motto}
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

/** A section of the index: an anchor there, a link back to it from anywhere else. */
function IndexLink({ onIndex, href, children }: { onIndex: boolean; href: string; children: ReactNode }) {
  return onIndex ? (
    <a className={link} href={`#${href.split("#")[1]}`}>
      {children}
    </a>
  ) : (
    <Link className={link} href={href}>
      {children}
    </Link>
  );
}
