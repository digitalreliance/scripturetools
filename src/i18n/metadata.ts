import type { Metadata } from "next";
import { localizedHref } from "@/lib/routes";
import { LOCALE_INFO, type Locale } from "./config";
import { pageLocales } from "./pages";

/**
 * The metadata every page in more than one language shares: its address in
 * each (`hreflang`, so search engines send readers to their own language), the
 * canonical address of this one, and the Open Graph locale.
 */
export function localeMetadata(path: string, locale: Locale): Pick<Metadata, "alternates" | "openGraph"> {
  const locales = pageLocales(path);
  return {
    alternates: {
      canonical: localizedHref(path, locale),
      ...(locales.length > 1
        ? {
            languages: {
              ...Object.fromEntries(locales.map((l) => [LOCALE_INFO[l].tag, localizedHref(path, l)])),
              "x-default": path,
            },
          }
        : {}),
    },
    openGraph: {
      locale: LOCALE_INFO[locale].ogLocale,
      alternateLocale: locales.filter((l) => l !== locale).map((l) => LOCALE_INFO[l].ogLocale),
    },
  };
}
