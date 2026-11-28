"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";
import { LOCALE_INFO } from "@/i18n/config";
import { splitLocale } from "@/lib/routes";

/**
 * Keeps <html lang> true to the page on screen as the reader moves between
 * languages without reloading (the Spanish index to an English study, say).
 * The boot script sets it on first load. Renders nothing.
 */
export function LocaleRoute() {
  const pathname = usePathname();
  useLayoutEffect(() => {
    document.documentElement.lang = LOCALE_INFO[splitLocale(pathname).locale].tag;
  }, [pathname]);
  return null;
}
