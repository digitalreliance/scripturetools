import Link from "next/link";
import { Wordmark } from "@/components/brand/BrandMark";
import { SearchButton } from "@/components/command/SearchButton";
import { SiteContributeMenu } from "@/components/shell/ContributeMenu";
import { LanguageMenu } from "@/components/shell/LanguageMenu";
import type { Locale } from "@/i18n/config";
import { fill } from "@/i18n/format";
import { siteMessages } from "@/i18n/messages";
import { hasPage } from "@/i18n/pages";
import { cn } from "@/lib/cn";
import { ABOUT_HREF, HOME_HREF, localizedHref, PRINTOUTS_HREF, SOURCES_HREF, TRANSLATIONS_HREF } from "@/lib/routes";
import { SITE } from "@/lib/site";

/** Every control in the bar is 36 px tall on the 8 px control radius; links get the same hit area. */
const navLink =
  "relative inline-flex h-9 items-center rounded-control px-3 whitespace-nowrap text-cover-muted transition-colors duration-120 hover:text-cover-ink active:text-cover-ink max-sm:px-2";

/** The page the reader is on is marked in ink, with a hairline under it. */
const current =
  "text-cover-ink after:absolute after:inset-x-3 after:bottom-[5px] after:h-px after:bg-cover-ink/50 max-sm:after:inset-x-2";

export type SitePage = "index" | "about" | "sources" | "translations" | "printouts";

/** Each of the site's pages by its English path. */
export const SITE_PAGE_PATHS: Record<SitePage, string> = {
  index: HOME_HREF,
  about: ABOUT_HREF,
  sources: SOURCES_HREF,
  translations: TRANSLATIONS_HREF,
  printouts: PRINTOUTS_HREF,
};

/**
 * A link to another page, in the reader's language when that page is
 * translated, and in English, marked `hreflang`, when it isn't.
 */
export function pageLink(path: string, locale: Locale): { href: string; hrefLang?: string } {
  return hasPage(path, locale) ? { href: localizedHref(path, locale) } : { href: path, hrefLang: "en" };
}

/**
 * The site's navigation, on a dark cover: the wordmark (home), then Studies,
 * About and Contribute, a hairline, Search and the language menu. On the
 * index, Studies scrolls to the contents; on any other page it leads back to
 * them (on a phone it steps aside for the language menu). Sources and licences are reached from the footer and the About page.
 * Every word is in the page's language (`locale`).
 */
export function SiteNav({ page, locale = "en", className }: { page: SitePage; locale?: Locale; className?: string }) {
  const onIndex = page === "index";
  const t = siteMessages(locale);
  const about = pageLink(ABOUT_HREF, locale);
  return (
    <nav aria-label={t.nav.label} className={cn("flex h-[76px] items-center justify-between gap-3 max-sm:h-16", className)}>
      <Link href={localizedHref(HOME_HREF, locale)} className="inline-flex shrink-0 items-center rounded-control whitespace-nowrap text-cover-ink">
        {/* On the narrowest phones the name stands alone, leaving room for every link. */}
        <Wordmark className="max-[389px]:[&>svg]:hidden" />
      </Link>
      <div className="flex items-center gap-1 text-[14px] max-sm:gap-0">
        {/*
          Below 768 px, the cover's own way into the studies (and the footer's
          All studies) does this job, leaving room for the language menu.
        */}
        <SectionLink onIndex={onIndex} href={`${localizedHref(HOME_HREF, locale)}#contents`} className="max-md:hidden">
          {t.nav.studies}
        </SectionLink>
        <Link
          href={about.href}
          hrefLang={about.hrefLang}
          aria-current={page === "about" ? "page" : undefined}
          // On the narrowest phones, the footer's About does this job.
          className={cn(navLink, "max-[359px]:hidden", page === "about" && current)}
        >
          {t.nav.about}
        </Link>
        <SiteContributeMenu
          tone="cover"
          collapse
          page={`${SITE.url}${localizedHref(HOME_HREF, locale)}`}
          labels={{ trigger: t.nav.contribute, ...t.contribute, heading: fill(t.contribute.heading, { name: SITE.name }) }}
        />
        <span aria-hidden className="mx-3 h-5 w-px bg-cover-line max-sm:hidden" />
        <SearchButton tone="cover" collapse shortHint label={t.nav.search} />
        {/* Its icon alone below 1024 px, where the bar has no room for the name. */}
        <LanguageMenu tone="cover" collapse="tablet" path={SITE_PAGE_PATHS[page]} locale={locale} className="ml-1 max-sm:ml-0" />
      </div>
    </nav>
  );
}

/** A section of the index: an anchor there, a link back to it from anywhere else. */
function SectionLink({
  onIndex,
  href,
  className,
  children,
}: {
  onIndex: boolean;
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  return onIndex ? (
    <a href={`#${href.split("#")[1]}`} className={cn(navLink, className)}>
      {children}
    </a>
  ) : (
    <Link href={href} className={cn(navLink, className)}>
      {children}
    </Link>
  );
}
