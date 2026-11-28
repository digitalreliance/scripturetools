import type { Metadata } from "next";
import { localizeCategory, localizeStudy } from "@/i18n/catalogue";
import type { Locale } from "@/i18n/config";
import { homeMessages } from "@/i18n/messages";
import { localeMetadata } from "@/i18n/metadata";
import { HOME_HREF } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { CATEGORIES, recentStudies, studiesIn } from "@/studies/registry";
import { Contents, type ContentsGroup } from "./Contents";
import { Cover } from "./Cover";
import { SiteFooter } from "./SiteFooter";
import { ThumbIndex } from "./ThumbIndex";

/** The index's title, description and addresses, in `locale`. */
export function homeMetadata(locale: Locale): Metadata {
  const t = homeMessages(locale);
  const base = localeMetadata(HOME_HREF, locale);
  return {
    title: { absolute: `${SITE.name}: ${t.cover.tagline}` },
    description: t.meta.description,
    ...base,
    // A page's openGraph replaces the root layout's, so it repeats what that one sets.
    openGraph: { ...base.openGraph, type: "website", siteName: SITE.name, title: SITE.name, description: t.meta.description },
  };
}

/**
 * The index, in any language its messages are written in: the cover, the
 * newest studies, the contents and the thumb index. The English route
 * (src/app/page.tsx) and each translation's (src/app/<locale>/page.tsx)
 * render it.
 */
export function HomePage({ locale }: { locale: Locale }) {
  const groups: ContentsGroup[] = CATEGORIES.map((category) => ({
    category: localizeCategory(category, locale),
    studies: studiesIn(category.id)
      .filter((s) => s.status === "live" || SITE.showPlannedStudies)
      .toSorted((a, b) => Number(b.status === "live") - Number(a.status === "live"))
      .map((study) => localizeStudy(study, locale)),
  })).filter((group) => group.studies.length > 0);

  const recent = recentStudies(SITE.recentStudyCount).map((study) => localizeStudy(study, locale));

  return (
    <>
      <Cover locale={locale} />
      <Contents groups={groups} recent={recent} locale={locale} />
      <SiteFooter locale={locale} />
      <ThumbIndex
        label={homeMessages(locale).contents.sections}
        tabs={groups.map((g) => ({ id: g.category.id, label: g.category.tab, count: g.studies.length }))}
      />
    </>
  );
}
