import Link from "next/link";
import { Wordmark } from "@/components/brand/BrandMark";
import { SearchButton } from "@/components/command/SearchButton";
import { SiteContributeMenu } from "@/components/shell/ContributeMenu";
import { cn } from "@/lib/cn";
import { ABOUT_HREF, HOME_HREF, SOURCES_HREF } from "@/lib/routes";

/** Every control in the bar is 36 px tall on the 8 px control radius; links get the same hit area. */
const navLink =
  "relative inline-flex h-9 items-center rounded-control px-3 text-cover-muted transition-colors duration-120 hover:text-cover-ink active:text-cover-ink max-sm:px-2";

/** The page the reader is on is marked in ink, with a hairline under it. */
const current =
  "text-cover-ink after:absolute after:inset-x-3 after:bottom-[5px] after:h-px after:bg-cover-ink/50 max-sm:after:inset-x-2";

/**
 * The site's navigation, on a dark cover: the wordmark (home), then Studies,
 * About, Sources and Contribute, a hairline, and Search. On the index, Studies
 * and Sources scroll to their sections; on any other page they lead back to
 * them.
 */
export function SiteNav({ page, className }: { page: "index" | "about" | "sources"; className?: string }) {
  const onIndex = page === "index";
  return (
    <nav aria-label="Main" className={cn("flex h-[76px] items-center justify-between gap-3 max-sm:h-16", className)}>
      <Link href={HOME_HREF} className="inline-flex shrink-0 items-center rounded-control whitespace-nowrap text-cover-ink">
        {/* On the narrowest phones the name stands alone, leaving room for every link. */}
        <Wordmark className="max-[389px]:[&>svg]:hidden" />
      </Link>
      <div className="flex items-center gap-1 text-[14px] max-sm:gap-0">
        {/* On the narrowest phones, the cover's own way into the studies does this job. */}
        <SectionLink onIndex={onIndex} id="contents" className="max-[359px]:hidden">
          Studies
        </SectionLink>
        <Link href={ABOUT_HREF} aria-current={page === "about" ? "page" : undefined} className={cn(navLink, page === "about" && current)}>
          About
        </Link>
        {/* In a narrow window, Sources waits in the footer. */}
        {page === "sources" ? (
          <Link href={SOURCES_HREF} aria-current="page" className={cn(navLink, current, "max-md:hidden")}>
            Sources
          </Link>
        ) : (
          <SectionLink onIndex={onIndex} id="sources" className="max-md:hidden">
            Sources
          </SectionLink>
        )}
        <SiteContributeMenu tone="cover" collapse />
        <span aria-hidden className="mx-3 h-5 w-px bg-cover-line max-sm:hidden" />
        <SearchButton tone="cover" collapse />
      </div>
    </nav>
  );
}

/** A section of the index: an anchor there, a link back to it from anywhere else. */
function SectionLink({
  onIndex,
  id,
  className,
  children,
}: {
  onIndex: boolean;
  id: string;
  className?: string;
  children: React.ReactNode;
}) {
  return onIndex ? (
    <a href={`#${id}`} className={cn(navLink, className)}>
      {children}
    </a>
  ) : (
    <Link href={`${HOME_HREF}#${id}`} className={cn(navLink, className)}>
      {children}
    </Link>
  );
}
