import Link from "next/link";
import { localizeCategory } from "@/i18n/catalogue";
import type { Locale } from "@/i18n/config";
import { fill, formatDate } from "@/i18n/format";
import { homeMessages, siteMessages } from "@/i18n/messages";
import { hasPage } from "@/i18n/pages";
import { localizedHref } from "@/lib/routes";
import { getCategory, lastChanged, type Study } from "@/studies/registry";
import { StudyIllustration } from "./illustrations";
import { InEnglishTag, Status } from "./Status";
import { StudyCarousel } from "./StudyCarousel";

/** The day the study arrived, or last changed for readers. */
function Dated({ study, locale }: { study: Study; locale: Locale }) {
  const day = lastChanged(study);
  if (!day) return null;
  const t = homeMessages(locale).carousel;
  return (
    <time dateTime={day} className="text-[12px] text-ink-muted">
      {fill(study.updated ? t.updated : t.added, { date: formatDate(day, locale) })}
    </time>
  );
}

/** Everything beside the plate: status, title, summary, facts, the way in. */
function SlideText({ study, locale }: { study: Study; locale: Locale }) {
  const t = homeMessages(locale);
  const here = study.href !== null && hasPage(study.href, locale);
  return (
    <>
      <p className="flex items-center gap-3">
        <Status live={study.status === "live"} labels={t.contents} />
        <span className="text-[12px] text-ink-muted">{localizeCategory(getCategory(study.category), locale).title}</span>
        <Dated study={study} locale={locale} />
      </p>
      <h2 className="mt-4 text-[44px] leading-[0.98] max-sm:text-[36px] font-semibold tracking-[-0.03em] text-balance [font-stretch:115%] lg:text-[50px]">
        {study.title}
      </h2>
      <p className="mt-5 max-w-[44ch] text-[17px] leading-relaxed text-ink-muted max-sm:text-[16px]">{study.summary}</p>
      {study.facts ? (
        <dl className="mt-7 grid grid-cols-3 gap-6 border-t border-paper-line pt-5 text-[13px] max-sm:gap-4">
          {study.facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-ink-muted">{label}</dt>
              <dd className="mt-1 leading-snug font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {study.href ? (
        <p className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href={here ? localizedHref(study.href, locale) : study.href}
            hrefLang={here ? undefined : "en"}
            className="inline-flex h-11 items-center rounded-control bg-ink px-5 text-[15px] font-semibold text-paper transition-colors hover:bg-black"
          >
            {t.carousel.open}
          </Link>
          {here ? null : <InEnglishTag label={siteMessages(locale).inEnglish} />}
        </p>
      ) : null}
    </>
  );
}

/**
 * The newest live studies under the cover, one large plate at a time, most
 * recently released or updated first. Each plate plays its demo as it is
 * presented. The drawings render here on the server; the carousel only
 * stacks and shows them. Words are in the page's language (`locale`); a study
 * not yet translated keeps its English words and says it opens in English.
 */
export function RecentStudies({
  studies,
  label,
  locale = "en",
}: {
  studies: Study[];
  label?: string;
  locale?: Locale;
}) {
  if (studies.length === 0) return null;
  const t = homeMessages(locale).carousel;
  return (
    <StudyCarousel
      label={label ?? t.label}
      labels={{ pause: t.pause, play: t.play, tabs: t.tabs, position: t.position }}
      slides={studies.map((study) => ({
        id: study.slug,
        title: study.title,
        href: study.href && hasPage(study.href, locale) ? localizedHref(study.href, locale) : study.href,
        figure: (
          <StudyIllustration id={study.illustration} palette={study.palette} variant="plate" className="block h-auto w-full" />
        ),
        text: <SlideText study={study} locale={locale} />,
      }))}
    />
  );
}
