import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/BrandMark";
import { stripMarkup } from "@/lib/bible/markup";
import { formatReference, toReference } from "@/lib/bible/reference";
import { readPassage } from "@/lib/bible/server";
import { ABOUT_HREF, HOME_HREF, readerHref, SOURCES_HREF } from "@/lib/routes";
import { GitHubMark, XMark } from "@/components/brand/SocialMarks";
import { CONTRIBUTING_URL, newIssueUrl, REPO_URL, xProfileUrl } from "@/lib/contribute";
import { SITE } from "@/lib/site";

const link = "transition-colors hover:text-ink";
const iconLink =
  "inline-flex size-9 items-center justify-center rounded-control transition-colors hover:bg-paper-sunk hover:text-ink";

/**
 * The hub's last line: the wordmark (back to the cover), the ways in for
 * contributors, where to follow the project, and the dedication: the motto,
 * linked to Psalm 115:1 with the verse (read from the KJV data) as its title.
 * One row where it fits; in a narrower window the icons and copyright wrap
 * to a second row, right-aligned, so no link breaks mid-phrase. Sources leads
 * to every credit, study by study, on `/sources`.
 *
 * On the index All studies scrolls; on any other page (`page`, with the id of
 * that page's top as `top`) it leads back to the index.
 */
export function SiteFooter({ page = "index", top = "cover" }: { page?: "index" | "about" | "sources"; top?: string }) {
  const ref = toReference(SITE.dedication.verse);
  const [verse] = readPassage(ref);
  const onIndex = page === "index";
  const pageUrl = `${SITE.url}${onIndex ? "/" : page === "sources" ? SOURCES_HREF : ABOUT_HREF}`;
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
          <div className="flex items-center gap-7 max-sm:flex-col max-sm:items-start max-sm:gap-4">
            <a href={`#${top}`} aria-label={`${SITE.name}, back to the top`} className="rounded-control text-ink">
              <Wordmark className="text-[14px]" />
            </a>
            <nav aria-label="Footer">
              <ul className="flex items-center gap-[22px] whitespace-nowrap max-sm:flex-wrap max-sm:gap-x-5 max-sm:gap-y-2.5">
                <li>
                  <IndexLink onIndex={onIndex} id="contents">
                    All studies
                  </IndexLink>
                </li>
                <li>
                  {page === "about" ? (
                    <a className={`${link} text-ink`} href={`#${top}`} aria-current="page">
                      About
                    </a>
                  ) : (
                    <Link className={link} href={ABOUT_HREF}>
                      About
                    </Link>
                  )}
                </li>
                <li>
                  {page === "sources" ? (
                    <a className={`${link} text-ink`} href={`#${top}`} aria-current="page">
                      Sources
                    </a>
                  ) : (
                    <Link className={link} href={SOURCES_HREF}>
                      Sources
                    </Link>
                  )}
                </li>
                <li>
                  <a className={link} href={CONTRIBUTING_URL}>
                    Contribute
                  </a>
                </li>
                <li>
                  <a className={link} href={newIssueUrl("mistake", { page: pageUrl })}>
                    Report a mistake
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 max-sm:-ml-2.5 max-sm:shrink max-sm:flex-wrap">
            {SITE.xHandle ? (
              <a className={iconLink} href={xProfileUrl(SITE.xHandle)} aria-label={`@${SITE.xHandle} on X`}>
                <XMark className="size-[15px]" />
              </a>
            ) : (
              // No account yet: the mark holds its place, says so, and goes nowhere.
              <span
                role="img"
                aria-label={`${SITE.name} on X, coming soon`}
                title="Coming soon"
                className="inline-flex size-9 cursor-default items-center justify-center text-ink-faint"
              >
                <XMark className="size-[15px]" />
              </span>
            )}
            <a className={iconLink} href={REPO_URL} aria-label={`${SITE.name} on GitHub`}>
              <GitHubMark />
            </a>
            <span aria-hidden className="mx-2.5 h-4 w-px bg-paper-line max-sm:hidden" />
            <p className="whitespace-nowrap max-sm:basis-full max-sm:pl-2.5 max-sm:whitespace-normal">
              © {SITE.copyrightYear} {SITE.name}. Free and open source.{" "}
              <a
                lang="la"
                className={`${link} italic`}
                href={readerHref(ref.book, ref.chapter, ref.verse)}
                title={`“${stripMarkup(verse.t)}” ${formatReference(ref)}`}
                aria-label={`${SITE.dedication.motto}: ${SITE.dedication.english}. ${formatReference(ref)}`}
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
function IndexLink({ onIndex, id, children }: { onIndex: boolean; id: string; children: ReactNode }) {
  return onIndex ? (
    <a className={link} href={`#${id}`}>
      {children}
    </a>
  ) : (
    <Link className={link} href={`${HOME_HREF}#${id}`}>
      {children}
    </Link>
  );
}
