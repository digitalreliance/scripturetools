import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteFooter } from "@/components/hub/SiteFooter";
import { SiteNav } from "@/components/hub/SiteNav";
import { localizeStudy } from "@/i18n/catalogue";
import { DEFAULT_LOCALE, LOCALE_INFO, LOCALES, TARGET_LOCALES, type Locale } from "@/i18n/config";
import { fill, formatNumber, languageName } from "@/i18n/format";
import { translationsMessages, type TranslationsMessages } from "@/i18n/messages";
import { localeMetadata } from "@/i18n/metadata";
import { hasPage } from "@/i18n/pages";
import { localeSummary, translationStatus, type Cell, type Status, type SurfaceStatus } from "@/i18n/status";
import type { NamedSurfaceId, SurfaceGroup } from "@/i18n/surfaces";
import { TRANSLATIONS } from "@/lib/bible/translations";
import { RV1909_EMPTY_VERSES } from "@/lib/bible/generated/rv1909-meta";
import { KJV_TOTALS } from "@/lib/bible/generated/kjv-meta";
import { cn } from "@/lib/cn";
import { fileUrl, newIssueUrl, TRANSLATING_URL } from "@/lib/contribute";
import { localizedHref, TRANSLATIONS_HREF } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { getStudy } from "@/studies/registry";

const CONTAINER = "mx-auto max-w-[1320px] px-5 sm:px-8 md:px-14";
const link = "underline decoration-paper-line underline-offset-3 transition-colors hover:text-ink hover:decoration-ink-faint";
const GROUPS: readonly SurfaceGroup[] = ["pages", "site", "studies"];
const STATUSES: readonly Status[] = ["source", "done", "outdated", "partial", "missing"];

/** The page's title, description and addresses, in `locale`. */
export function translationsMetadata(locale: Locale): Metadata {
  const t = translationsMessages(locale);
  const base = localeMetadata(TRANSLATIONS_HREF, locale);
  return {
    title: t.meta.title,
    description: fill(t.meta.description, { name: SITE.name }),
    ...base,
    // A page's openGraph replaces the root layout's, so it repeats what that one sets.
    openGraph: { ...base.openGraph, type: "website", siteName: SITE.name },
  };
}

/** A status as a mark: filled when translated, half when partly, ringed when it needs an update, hollow when not started. */
function Mark({ status }: { status: Status }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-2.5 shrink-0 rounded-full",
        status === "source" && "bg-ink-muted",
        status === "done" && "bg-ink",
        status === "partial" && "border border-ink bg-[linear-gradient(90deg,var(--color-ink)_50%,transparent_50%)]",
        status === "outdated" && "border-[2.5px] border-ink",
        status === "missing" && "border border-ink-faint",
      )}
    />
  );
}

/** The name of a surface, and the line under it, in the page's language. */
function surfaceText(row: SurfaceStatus, t: TranslationsMessages, locale: Locale): { name: string; note: string } {
  const { surface } = row;
  if (surface.slug) {
    const study = getStudy(surface.slug);
    return { name: study ? localizeStudy(study, locale).title : surface.slug, note: t.matrix.study };
  }
  return t.surfaces[surface.id as NamedSurfaceId];
}

/** One surface in one language: its mark and status, linked to the page in that language when it is there. */
function StatusCell({
  row,
  cell,
  of,
  locale,
  t,
  name,
}: {
  row: SurfaceStatus;
  cell: Cell;
  of: Locale;
  locale: Locale;
  t: TranslationsMessages;
  name: string;
}) {
  const label = t.matrix.status[cell.status];
  const path = row.surface.path;
  const linked = path && cell.status !== "missing" && hasPage(path, of) && of !== "en";
  const count =
    cell.status === "partial" || cell.status === "outdated" ? fill(t.matrix.count, { done: cell.done, total: cell.total }) : null;
  return (
    <td className={cn("py-3.5 pr-3 align-top last:pr-0", of === DEFAULT_LOCALE && "max-sm:hidden")}>
      <span className="flex items-start gap-2">
        <span className="pt-[5px]">
          <Mark status={cell.status} />
        </span>
        <span className="min-w-0">
          {linked ? (
            <Link
              className={cn(link, "font-medium text-ink")}
              href={localizedHref(path, of)}
              hrefLang={LOCALE_INFO[of].tag}
              aria-label={fill(t.matrix.open, { area: name, language: languageName(of, locale) })}
            >
              {label}
            </Link>
          ) : (
            <span className={cn(cell.status === "missing" ? "text-ink-faint" : cell.status === "source" ? "text-ink-muted" : "font-medium text-ink")}>
              {label}
            </span>
          )}
          {count ? <span className="block text-[12px] text-ink-muted tabular">{count}</span> : null}
        </span>
      </span>
    </td>
  );
}

/**
 * Which parts of the site are in which language, worked out from the
 * messages themselves (src/i18n/status.ts): a matrix of every page, the
 * site-wide parts and every live study against every language, the Bible
 * each language quotes, how translation works, and how to help. In any
 * language its own messages are written in.
 */
export function TranslationsPage({ locale }: { locale: Locale }) {
  const t = translationsMessages(locale);
  const rows = translationStatus();
  const outdated = TARGET_LOCALES.reduce((n, l) => n + localeSummary(rows, l).outdated, 0);
  const kjv = TRANSLATIONS.KJV.info;
  const rv = TRANSLATIONS.RV1909.info;

  return (
    <>
      <header id="top" className="theme-cover relative isolate overflow-hidden bg-cover text-cover-ink">
        <div aria-hidden className="grain pointer-events-none absolute inset-0 -z-10 opacity-70 mix-blend-soft-light" />
        <div className={CONTAINER}>
          <SiteNav page="translations" locale={locale} />
          <div className="pt-[6vh] pb-16 max-sm:pb-12">
            <p className="text-[15px] text-cover-muted">{t.hero.eyebrow}</p>
            <h1 className="mt-4 max-w-[16ch] text-[clamp(40px,10vw,56px)] leading-[0.95] font-semibold tracking-[-0.035em] text-balance [font-stretch:118%] md:text-[clamp(56px,6vw,80px)]">
              {t.hero.title}
            </h1>
            <p className="mt-6 max-w-[58ch] text-[17px] leading-[1.6] text-cover-muted md:text-[18px]">
              {fill(t.hero.lede, { name: SITE.name })}
            </p>
            <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-5">
              <div>
                <dt className="text-[13px] text-cover-muted">{t.hero.languages}</dt>
                <dd className="mt-1 text-[28px] leading-none font-semibold tracking-[-0.03em] tabular">{LOCALES.length}</dd>
              </div>
              {TARGET_LOCALES.map((target) => {
                const summary = localeSummary(rows, target);
                return (
                  <div key={target}>
                    <dt className="text-[13px] text-cover-muted">
                      {fill(t.hero.translatedInto, { language: languageName(target, locale) })}
                    </dt>
                    <dd className="mt-1 text-[28px] leading-none font-semibold tracking-[-0.03em] tabular">
                      {fill(t.hero.ofTotal, { done: summary.done, total: summary.total })}
                    </dd>
                  </div>
                );
              })}
              <div>
                <dt className="text-[13px] text-cover-muted">{t.hero.needsUpdate}</dt>
                <dd className="mt-1 text-[28px] leading-none font-semibold tracking-[-0.03em] tabular">{outdated}</dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      <main className="bg-paper text-ink">
        <div className={cn(CONTAINER, "pt-14 pb-10")}>
          <section
            id="matrix"
            aria-labelledby="matrix-title"
            className="scroll-mt-16 grid grid-cols-1 gap-y-8 pb-12 lg:grid-cols-12 lg:gap-x-10"
          >
            <div className="lg:col-span-4">
              <h2 id="matrix-title" className="text-[24px] leading-tight font-semibold tracking-[-0.02em] [font-stretch:110%]">
                {t.matrix.title}
              </h2>
              <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-ink-muted lg:max-w-[34ch]">{t.matrix.lede}</p>
              <h3 className="mt-7 text-[13px] font-medium text-ink">{t.matrix.legend}</h3>
              <ul className="mt-3 grid gap-3 text-[13px] max-lg:sm:grid-cols-2 lg:max-w-[34ch]">
                {STATUSES.map((status) => (
                  <li key={status} className="flex items-start gap-2.5">
                    <span className="pt-[4px]">
                      <Mark status={status} />
                    </span>
                    <span>
                      <span className="font-medium text-ink">{t.matrix.status[status]}</span>
                      <span className="block text-ink-muted">{t.matrix.statusHint[status]}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/*
              A real table: one row per part of the site, one column per
              language. On a phone the source column, the same in every row,
              steps aside. It scrolls sideways only if many languages join.
            */}
            <div className="min-w-0 overflow-x-auto lg:col-span-8">
              <table className="w-full border-collapse text-left text-[14px] sm:min-w-[440px]">
                <thead>
                  <tr className="border-b border-ink/70">
                    <th scope="col" className="pr-4 pb-2.5 text-[12px] font-medium text-ink-muted">
                      {t.matrix.area}
                    </th>
                    {LOCALES.map((l) => (
                      <th
                        key={l}
                        scope="col"
                        lang={LOCALE_INFO[l].tag}
                        className={cn(
                          "w-[26%] pr-3 pb-2.5 text-[12px] font-medium text-ink-muted last:pr-0 max-sm:w-[36%]",
                          l === DEFAULT_LOCALE && "max-sm:hidden",
                        )}
                      >
                        {LOCALE_INFO[l].name}
                      </th>
                    ))}
                  </tr>
                </thead>
                {GROUPS.map((group) => {
                  const inGroup = rows.filter((r) => r.surface.group === group);
                  if (!inGroup.length) return null;
                  return (
                    <tbody key={group}>
                      <tr>
                        <th scope="colgroup" colSpan={LOCALES.length + 1} className="pt-7 pb-2 text-[13px] font-semibold text-ink">
                          {t.matrix.groups[group]}
                        </th>
                      </tr>
                      {inGroup.map((row) => {
                        const text = surfaceText(row, t, locale);
                        return (
                          <tr key={row.surface.id} className="border-t border-paper-line">
                            <th scope="row" className="py-3.5 pr-4 align-top font-normal">
                              <span className="block leading-snug font-medium">{text.name}</span>
                              <span className="mt-0.5 block text-[12px] leading-snug text-ink-muted">{text.note}</span>
                            </th>
                            {LOCALES.map((l) => (
                              <StatusCell key={l} row={row} cell={row.cells[l]} of={l} locale={locale} t={t} name={text.name} />
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  );
                })}
              </table>
            </div>
          </section>

          <section
            id="bibles"
            aria-labelledby="bibles-title"
            className="scroll-mt-16 grid grid-cols-1 gap-y-6 border-t border-paper-line pt-12 pb-12 lg:grid-cols-12 lg:gap-x-10"
          >
            <div className="lg:col-span-4">
              <h2 id="bibles-title" className="text-[24px] leading-tight font-semibold tracking-[-0.02em] [font-stretch:110%]">
                {t.bibles.title}
              </h2>
              <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-ink-muted lg:max-w-[34ch]">{t.bibles.lede}</p>
            </div>
            <ul className="divide-y divide-paper-line lg:col-span-8">
              {LOCALES.map((l) => {
                const bible = TRANSLATIONS[LOCALE_INFO[l].bible].info;
                const note =
                  bible.id === "KJV"
                    ? fill(t.bibles.kjvNote, { source: kjv.source })
                    : fill(t.bibles.rv1909Note, { source: rv.source, empty: RV1909_EMPTY_VERSES.length });
                const doc = fileUrl(`docs/data/${TRANSLATIONS[bible.id].dir}.md`);
                return (
                  <li key={l} className="py-5">
                    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[13px] sm:grid-cols-4">
                      <div>
                        <dt className="text-ink-muted">{t.bibles.language}</dt>
                        <dd lang={LOCALE_INFO[l].tag} className="mt-1 text-[16px] font-semibold">
                          {LOCALE_INFO[l].name}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-ink-muted">{t.bibles.bible}</dt>
                        <dd className="mt-1 text-[16px] font-semibold">{bible.name}</dd>
                      </div>
                      <div>
                        <dt className="text-ink-muted">{t.bibles.licence}</dt>
                        <dd className="mt-1 leading-snug font-medium">
                          {bible.license === "Public domain" ? t.bibles.publicDomain : bible.license}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-ink-muted">{t.bibles.verses}</dt>
                        <dd className="mt-1 leading-snug font-medium tabular">{formatNumber(KJV_TOTALS.verses, locale)}</dd>
                      </div>
                    </dl>
                    <p className="mt-3 max-w-[70ch] text-[14px] leading-relaxed text-ink-muted">
                      {note}{" "}
                      <a className={link} href={doc}>
                        {t.bibles.readMore}
                      </a>
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>

          <section id="how" aria-labelledby="how-title" className="scroll-mt-16 border-t border-paper-line pt-12 pb-12">
            <h2 id="how-title" className="text-[24px] leading-tight font-semibold tracking-[-0.02em] [font-stretch:110%]">
              {t.how.title}
            </h2>
            <ol className="mt-7 grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-3">
              {(["first", "second", "third"] as const).map((step, i) => (
                <li key={step} className="border-t border-ink/70 pt-4">
                  <p className="text-[13px] text-ink-muted tabular">{formatNumber(i + 1, locale)}</p>
                  <h3 className="mt-2 text-[18px] leading-snug font-semibold tracking-[-0.01em]">{t.how.steps[step].title}</h3>
                  <p className="mt-2 max-w-[44ch] text-[14px] leading-relaxed text-ink-muted">{t.how.steps[step].body}</p>
                </li>
              ))}
            </ol>
          </section>

          <section
            id="help"
            aria-labelledby="help-title"
            className="scroll-mt-16 grid grid-cols-1 gap-y-6 border-t border-paper-line pt-12 pb-8 lg:grid-cols-12 lg:gap-x-10"
          >
            <div className="lg:col-span-4">
              <h2 id="help-title" className="text-[24px] leading-tight font-semibold tracking-[-0.02em] [font-stretch:110%]">
                {t.help.title}
              </h2>
              <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-ink-muted lg:max-w-[34ch]">{t.help.lede}</p>
            </div>
            <ul className="divide-y divide-paper-line lg:col-span-8">
              {[
                { href: TRANSLATING_URL, label: t.help.guide, hint: t.help.guideHint },
                {
                  href: newIssueUrl("translate", {
                    language: locale === "en" ? undefined : LOCALE_INFO[locale].name,
                    page: `${SITE.url}${localizedHref(TRANSLATIONS_HREF, locale)}`,
                  }),
                  label: t.help.offer,
                  hint: t.help.offerHint,
                },
              ].map((item) => (
                <li key={item.href}>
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
      <SiteFooter page="translations" top="top" locale={locale} />
    </>
  );
}
