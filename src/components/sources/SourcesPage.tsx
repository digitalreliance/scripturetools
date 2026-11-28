import Link from "next/link";
import { SiteFooter } from "@/components/hub/SiteFooter";
import { SiteNav } from "@/components/hub/SiteNav";
import { KJV_TRANSLATION } from "@/lib/bible/generated/kjv-meta";
import { RV1909_TRANSLATION } from "@/lib/bible/generated/rv1909-meta";
import { cn } from "@/lib/cn";
import { newIssueUrl } from "@/lib/contribute";
import { CreditRequest } from "@/components/primitives/CreditRequest";
import { SITE } from "@/lib/site";
import { ABOUT_HREF } from "@/lib/routes";
import { XREFS_CREDIT } from "@/lib/xrefs/credit";
import { creditGroups, creditsOf, creditedStudies } from "@/studies/sources";
import type { Study, StudySource } from "@/studies/registry";

const CONTAINER = "mx-auto max-w-[1320px] px-5 sm:px-8 md:px-14";
const link = "underline decoration-paper-line underline-offset-3 transition-colors hover:text-ink hover:decoration-ink-faint";

/** The text and datasets most studies share, credited once here as well as where they are used. */
const SHARED: { name: string; href: string; licence: string; note: string }[] = [
  {
    name: KJV_TRANSLATION.name,
    href: KJV_TRANSLATION.sourceUrl,
    licence: KJV_TRANSLATION.license,
    note: `The standard 1769 text, from ${KJV_TRANSLATION.source}. Every verse is exactly as published.`,
  },
  {
    name: RV1909_TRANSLATION.name,
    href: RV1909_TRANSLATION.sourceUrl,
    licence: RV1909_TRANSLATION.license,
    note: `The Spanish Bible, quoted on every page in Spanish, from ${RV1909_TRANSLATION.source}. Every verse is exactly as published.`,
  },
  {
    name: XREFS_CREDIT.name,
    href: XREFS_CREDIT.url,
    licence: XREFS_CREDIT.license,
    note: "Adapted to KJV verse numbering and summarised by chapter. Credited as its licence asks.",
  },
];

/**
 * One credit, with its link and licence. A credit without a licence says so
 * rather than guessing; one whose maker is unknown says where it came from and
 * asks readers to tell us.
 */
function Credit({ source, study }: { source: StudySource; study: Study }) {
  const unknown = source.origin === "unknown";
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-2.5">
      <span className="min-w-0 flex-1 leading-snug">
        {source.href ? (
          <a className={link} href={source.href}>
            {source.label}
          </a>
        ) : (
          source.label
        )}
        {unknown ? (
          <span className="mt-1 block text-[13px] text-ink-muted">
            Gathered from unknown internet sources. <CreditRequest study={{ slug: study.slug, title: study.title }} />
          </span>
        ) : null}
      </span>
      <span className={cn("shrink-0 text-[13px]", source.license ? "text-ink-muted" : "text-ink-faint italic")}>
        {source.license ?? "Licence not yet stated"}
      </span>
    </li>
  );
}

function StudyCredits({ study }: { study: Study }) {
  const live = study.status === "live" && study.href;
  return (
    <li id={study.slug} className="scroll-mt-16 grid grid-cols-1 gap-x-10 gap-y-3 border-t border-paper-line py-7 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <h3 className="text-[18px] leading-snug font-semibold tracking-[-0.01em]">
          {live ? (
            <Link className={link} href={study.href!}>
              {study.title}
            </Link>
          ) : (
            <span className="text-ink/80">{study.title}</span>
          )}
        </h3>
        <p className="mt-1 text-[13px] text-ink-muted">{live ? "Live" : "Planned"}</p>
      </div>
      <ul className="divide-y divide-paper-line text-[15px] lg:col-span-8">
        {creditsOf(study).map((source) => (
          <Credit key={source.label} source={source} study={study} />
        ))}
      </ul>
    </li>
  );
}

/**
 * Every source the studies credit, on one page: the shared text and datasets
 * first, then each category's studies with their own sources and licences. The
 * index and each study link here, so the studies' lists stay off the About page.
 */
export function SourcesPage() {
  const groups = creditGroups();
  const studies = creditedStudies();
  const live = studies.filter((s) => s.status === "live").length;

  return (
    <>
      <header id="top" className="theme-cover relative isolate overflow-hidden bg-cover text-cover-ink">
        <div aria-hidden className="grain pointer-events-none absolute inset-0 -z-10 opacity-70 mix-blend-soft-light" />
        <div className={CONTAINER}>
          <SiteNav page="sources" />
          <div className="pt-[6vh] pb-16 max-sm:pb-12">
            <p className="text-[15px] text-cover-muted">Sources</p>
            <h1 className="mt-4 max-w-[16ch] text-[clamp(40px,10vw,56px)] leading-[0.95] font-semibold tracking-[-0.035em] text-balance [font-stretch:118%] md:text-[clamp(56px,6vw,80px)]">
              Sources and licences
            </h1>
            <p className="mt-6 max-w-[58ch] text-[17px] leading-[1.6] text-cover-muted md:text-[18px]">
              Every text, dataset and chart is credited where it is used, with its licence. Here they are in one place,
              study by study.
            </p>
            <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-5">
              <div>
                <dt className="text-[13px] text-cover-muted">Studies credited</dt>
                <dd className="mt-1 text-[28px] leading-none font-semibold tracking-[-0.03em] tabular">{studies.length}</dd>
              </div>
              <div>
                <dt className="text-[13px] text-cover-muted">Live now</dt>
                <dd className="mt-1 text-[28px] leading-none font-semibold tracking-[-0.03em] tabular">{live}</dd>
              </div>
              <div>
                <dt className="text-[13px] text-cover-muted">Shared by many</dt>
                <dd className="mt-1 text-[28px] leading-none font-semibold tracking-[-0.03em] tabular">{SHARED.length}</dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      <main className="bg-paper text-ink">
        <div className={cn(CONTAINER, "pt-14 pb-10")}>
          {/* Jump to a category: one row on a computer, wrapping on a phone. */}
          <nav aria-label="Categories" className="border-b border-paper-line pb-6">
            <ul className="flex flex-wrap gap-2">
              <li>
                <a href="#shared" className="inline-flex h-9 items-center rounded-control border border-paper-line bg-paper-raised px-3 text-[14px] transition-colors hover:border-ink-faint hover:text-ink">
                  Shared by many
                </a>
              </li>
              {groups.map(({ category, studies: inGroup }) => (
                <li key={category.id}>
                  <a
                    href={`#${category.id}`}
                    className="inline-flex h-9 items-center gap-2 rounded-control border border-paper-line bg-paper-raised px-3 text-[14px] transition-colors hover:border-ink-faint hover:text-ink"
                  >
                    {category.tab}
                    <span className="text-[12px] text-ink-muted tabular">{inGroup.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <section id="shared" aria-labelledby="shared-title" className="scroll-mt-16 grid grid-cols-1 gap-y-6 py-12 lg:grid-cols-12 lg:gap-x-10">
            <div className="lg:col-span-4">
              <h2 id="shared-title" className="text-[24px] leading-tight font-semibold tracking-[-0.02em] [font-stretch:110%]">
                Shared by many
              </h2>
              <p className="mt-2 max-w-[34ch] text-[14px] leading-relaxed text-ink-muted">
                The text and the datasets most studies build on.
              </p>
            </div>
            <ul className="divide-y divide-paper-line lg:col-span-8">
              {SHARED.map((item) => (
                <li key={item.name} className="py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <a className={cn(link, "text-[16px] font-semibold")} href={item.href}>
                      {item.name}
                    </a>
                    <span className="text-[13px] text-ink-muted">{item.licence}</span>
                  </div>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">{item.note}</p>
                </li>
              ))}
            </ul>
          </section>

          {groups.map(({ category, studies: inGroup }) => (
            <section
              key={category.id}
              id={category.id}
              aria-labelledby={`${category.id}-title`}
              className="scroll-mt-16 grid grid-cols-1 gap-y-4 border-t border-paper-line pt-12 pb-8 lg:grid-cols-12 lg:gap-x-10"
            >
              <div className="lg:col-span-4">
                <h2 id={`${category.id}-title`} className="text-[24px] leading-tight font-semibold tracking-[-0.02em] [font-stretch:110%]">
                  {category.title}
                </h2>
                <p className="mt-2 max-w-[34ch] text-[14px] leading-relaxed text-ink-muted">{category.description}</p>
              </div>
              <ul className="lg:col-span-8">
                {inGroup.map((study) => (
                  <StudyCredits key={study.slug} study={study} />
                ))}
              </ul>
            </section>
          ))}

          <p className="mt-10 max-w-[60ch] text-[14px] leading-relaxed text-ink-muted">
            Found a source missing, or a licence that is wrong?{" "}
            <a className={link} href={newIssueUrl("mistake", { page: `${SITE.url}/sources` })}>
              Report a mistake
            </a>
            . The <Link className={link} href={ABOUT_HREF}>About page</Link> explains how we choose what to credit.
          </p>
        </div>
      </main>

      <SiteFooter page="sources" top="top" />
    </>
  );
}
