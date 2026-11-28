import Link from "next/link";
import { SearchButton } from "@/components/command/SearchButton";
import { bookName } from "@/i18n/books";
import type { Locale } from "@/i18n/config";
import { fill, plural } from "@/i18n/format";
import { homeMessages, siteMessages, type HomeMessages } from "@/i18n/messages";
import { hasPage } from "@/i18n/pages";
import { BOOKS } from "@/lib/bible/canon";
import { cn } from "@/lib/cn";
import { localizedHref } from "@/lib/routes";
import type { Category, Study } from "@/studies/registry";
import { StudyIllustration } from "./illustrations";
import { RecentStudies } from "./RecentStudies";
import { InEnglishTag, Status } from "./Status";

export interface ContentsGroup {
  category: Category;
  studies: Study[];
}

const bookNames = (books: Study["books"], locale: Locale, t: HomeMessages["contents"]) =>
  books === "all" ? fill(t.allBooks, { n: BOOKS.length }) : books.map((id) => bookName(id, locale)).join(", ");

function StudyRow({ study, locale }: { study: Study; locale: Locale }) {
  const t = homeMessages(locale).contents;
  const live = study.status === "live" && study.href;
  const here = live && hasPage(study.href!, locale);
  const body = (
    <>
      <div className={cn("w-[84px] shrink-0 overflow-hidden rounded-[8px] border border-paper-line sm:w-[120px]", !live && "opacity-80")}>
        <StudyIllustration id={study.illustration} palette={study.palette} variant="thumb" className="block h-auto w-full" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-4">
          <h4 className={cn("text-[16px] leading-snug font-semibold tracking-[-0.01em]", !live && "text-ink/80")}>{study.title}</h4>
          <span className="flex shrink-0 items-baseline gap-2.5">
            {live && !here ? <InEnglishTag label={siteMessages(locale).inEnglish} /> : null}
            <Status live={Boolean(live)} labels={t} />
          </span>
        </div>
        <p className="mt-1 max-w-[62ch] text-[14px] leading-relaxed text-ink-muted">{study.summary}</p>
        <p className="mt-1.5 text-[12px] text-ink-faint">{bookNames(study.books, locale, t)}</p>
      </div>
    </>
  );
  return (
    <li>
      {live ? (
        <Link
          href={here ? localizedHref(study.href!, locale) : study.href!}
          hrefLang={here ? undefined : "en"}
          className="illo-host -mx-3 flex items-start gap-4 rounded-[12px] px-3 py-4 transition-colors hover:bg-paper-sunk active:bg-paper-sunk sm:gap-5"
        >
          {body}
        </Link>
      ) : (
        <div className="flex items-start gap-4 py-4 sm:gap-5">{body}</div>
      )}
    </li>
  );
}

/**
 * The pages: the newest studies in a carousel, then the table of contents by
 * category. Groups and studies arrive in the page's language (`locale`); a
 * live study that isn't translated yet keeps its English words and is marked
 * as opening in English.
 */
export function Contents({ groups, recent, locale = "en" }: { groups: ContentsGroup[]; recent: Study[]; locale?: Locale }) {
  const t = homeMessages(locale).contents;
  const live = groups.reduce((n, g) => n + g.studies.filter((s) => s.status === "live").length, 0);
  const total = groups.reduce((n, g) => n + g.studies.length, 0);
  return (
    <main id="contents" className="bg-paper text-ink">
      <div className="mx-auto max-w-[1320px] pt-20 pb-10 px-5 sm:px-8 min-[720px]:pr-[136px] md:pl-14 lg:pr-[188px]">
        <RecentStudies studies={recent} locale={locale} />

        <div className="mt-24 mb-2 flex items-end max-sm:mt-16 justify-between gap-10 max-md:flex-col max-md:items-start max-md:gap-5">
          <div>
            <h2 className="text-[40px] leading-none font-semibold tracking-[-0.03em] [font-stretch:115%] max-sm:text-[34px]">{t.title}</h2>
            <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-ink-muted">
              {fill(t.summary, { live: plural(locale, live, { one: t.liveOne, other: t.liveMany }), planned: total - live })}
              {t.untranslated ? ` ${t.untranslated}` : null}
            </p>
          </div>
          <SearchButton label={siteMessages(locale).nav.search} />
        </div>

        {groups.map(({ category, studies }) => (
          <section
            key={category.id}
            id={category.id}
            aria-labelledby={`${category.id}-title`}
            className="grid scroll-mt-10 grid-cols-1 gap-y-3 border-t border-paper-line pt-9 pb-8 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-0"
          >
            <div className="lg:col-span-4">
              <h3 id={`${category.id}-title`} className="text-[24px] leading-tight font-semibold tracking-[-0.02em] [font-stretch:110%]">
                {category.title}
              </h3>
              <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-ink-muted lg:max-w-[34ch]">{category.description}</p>
            </div>
            <ul className="divide-y divide-paper-line lg:col-span-8">
              {studies.map((study) => (
                <StudyRow key={study.slug} study={study} locale={locale} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
