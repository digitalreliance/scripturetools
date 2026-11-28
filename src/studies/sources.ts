import { SITE } from "@/lib/site";
import { CATEGORIES, STUDIES, type Category, type Study, type StudySource } from "./registry";

/**
 * Every source a study credits: its datasets, then anything else it shows.
 * The Sources page and the About page's pointer to it both read from here.
 */
export function creditsOf(study: Study): readonly StudySource[] {
  return [...(study.sources ?? []), ...(study.credits ?? [])];
}

/** The studies the Sources page lists: live first, then planned (unless the index hides planned ones). */
export function creditedStudies(): Study[] {
  return STUDIES.filter((s) => creditsOf(s).length > 0 && (s.status === "live" || SITE.showPlannedStudies)).toSorted(
    (a, b) => Number(b.status === "live") - Number(a.status === "live"),
  );
}

export interface CreditGroup {
  category: Category;
  studies: Study[];
}

/** The credited studies, grouped under their categories in the index's order. */
export function creditGroups(): CreditGroup[] {
  const studies = creditedStudies();
  return CATEGORIES.map((category) => ({
    category,
    studies: studies.filter((s) => s.category === category.id),
  })).filter((group) => group.studies.length > 0);
}
