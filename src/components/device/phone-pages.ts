import { TARGET_LOCALES } from "@/i18n/config";
import { hasPage } from "@/i18n/pages";
import { ABOUT_HREF, HOME_HREF, localizedHref, OFFLINE_HREF, printoutHref, PRINTOUTS_HREF, SOURCES_HREF, TRANSLATIONS_HREF } from "@/lib/routes";
import { PRINTOUTS } from "@/print/printouts";

/** The pages laid out for phones, by their English path. */
const PAGES = [HOME_HREF, ABOUT_HREF, SOURCES_HREF, TRANSLATIONS_HREF, OFFLINE_HREF];

/**
 * The Printouts page and every printout, which are in English only. A
 * printout's pages scale to the screen, so a phone can print one or save it
 * as a PDF too.
 */
const PRINT_PAGES = [PRINTOUTS_HREF, ...Object.keys(PRINTOUTS).map(printoutHref)];

/**
 * Pages laid out for phones as well as for tablets and computers, in every
 * language they are translated into. A phone can browse these; every other
 * page (the studies) shows it the device gate. Read by the boot script on
 * first load and by DeviceRoute as the reader moves between pages, which
 * marks html[data-phone-page] on these.
 */
export const PHONE_PAGES: readonly string[] = [
  ...PAGES,
  ...PRINT_PAGES,
  ...TARGET_LOCALES.flatMap((locale) => PAGES.filter((page) => hasPage(page, locale)).map((page) => localizedHref(page, locale))),
];

/** Set on <html> while one of PHONE_PAGES is on screen. */
export const PHONE_PAGE_ATTRIBUTE = "data-phone-page";

/** "/studies/x/" and "/studies/x" are the same page. */
export function isPhonePage(pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return PHONE_PAGES.includes(path);
}
