"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { DropdownMenu } from "radix-ui";
import { Check, Languages } from "lucide-react";
import { LOCALE_INFO, LOCALES, type Locale } from "@/i18n/config";
import { languageName } from "@/i18n/format";
import { hasPage } from "@/i18n/pages";
import { cn } from "@/lib/cn";
import { localizedHref, TRANSLATIONS_HREF } from "@/lib/routes";
import { siteTriggerTones, TONES } from "./ContributeMenu";
import { ToolButton } from "./parts";
import styles from "./ContributeMenu.module.css";

/**
 * Choose the language to read a page in. Every language is listed: the ones
 * this page is translated into lead to it (keeping the view, hash and all),
 * the others say they aren't translated yet. It ends with the way to the
 * Translations page, where anyone can see what is translated and help.
 *
 * On every page and in every study: the hub's navigation shows it as a
 * button with the language's name (`tone` "cover" or "paper"; only its icon
 * in a narrower window with `collapse`); a study's top bar as a tool button
 * ("study"), which shows only its icon below 1024 px.
 * It reads nothing at run time beyond the page it is on: which pages exist in
 * which language is TRANSLATED_PAGES (src/i18n/pages.ts).
 */
export function LanguageMenu({
  path,
  locale,
  tone,
  collapse = false,
  className,
}: {
  /** The page, by its English path: "/", "/studies/revelation-chiasm". */
  path: string;
  /** The language the page is in. */
  locale: Locale;
  tone: "cover" | "paper" | "study";
  /**
   * Show only the icon (keeping the name for screen readers) in a narrower
   * window: under 640 px (a phone, "phone") or under 1024 px ("tablet").
   */
  collapse?: false | "phone" | "tablet";
  className?: string;
}) {
  // Noted when the menu opens, so the same view opens in the other language.
  const [hash, setHash] = useState("");
  const words = LOCALE_INFO[locale].menu;
  const current = LOCALE_INFO[locale].name;

  const trigger =
    tone === "study" ? (
      <ToolButton icon={<Languages aria-hidden />} title={words.label} shortLabel="" aria-label={`${words.label}: ${current}`}>
        {current}
      </ToolButton>
    ) : (
      <button
        type="button"
        aria-label={`${words.label}: ${current}`}
        className={cn(
          "inline-flex h-9 items-center gap-2 rounded-control px-3 text-[14px] transition-colors duration-120",
          collapse === "phone" && "max-sm:w-9 max-sm:justify-center max-sm:px-0",
          collapse === "tablet" && "max-lg:w-9 max-lg:justify-center max-lg:px-0",
          siteTriggerTones[tone],
          className,
        )}
      >
        <Languages aria-hidden className="size-[15px]" />
        <span className={collapse === "phone" ? "max-sm:sr-only" : collapse === "tablet" ? "max-lg:sr-only" : undefined}>
          {current}
        </span>
      </button>
    );

  return (
    <span className="contents" style={tone === "study" ? undefined : (TONES[tone] as CSSProperties)}>
      <DropdownMenu.Root
        modal={false}
        onOpenChange={(open) => {
          if (open) setHash(window.location.hash);
        }}
      >
        <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          collisionPadding={8}
          style={{ width: 264 }}
          className={cn(styles.content, "z-50 rounded-panel border border-s-line bg-s-raised p-1.5 text-s-ink shadow-float")}
        >
          <DropdownMenu.Label className="px-2.5 pt-1.5 pb-2 text-[12px] text-s-muted">{words.label}</DropdownMenu.Label>
          {LOCALES.map((option) => {
            const info = LOCALE_INFO[option];
            const available = hasPage(path, option);
            const selected = option === locale;
            const body = (
              <>
                <span className="flex w-4 shrink-0 justify-center pt-px text-s-ink">
                  {selected ? <Check aria-hidden className="size-4" /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span lang={info.tag} className="block font-medium">
                    {info.name}
                  </span>
                  {selected ? null : (
                    <span className="mt-0.5 block truncate text-[12px] text-s-muted">
                      {available ? languageName(option, locale) : words.notYet}
                    </span>
                  )}
                </span>
              </>
            );
            const row =
              "flex items-start gap-2.5 rounded-control px-2.5 py-2 text-ui outline-none data-[highlighted]:bg-s-canvas pointer-coarse:py-3";
            return available && !selected ? (
              <DropdownMenu.Item key={option} asChild>
                <Link
                  href={`${localizedHref(path, option)}${hash}`}
                  hrefLang={info.tag}
                  className={cn(row, "cursor-pointer")}
                >
                  {body}
                </Link>
              </DropdownMenu.Item>
            ) : (
              <DropdownMenu.Item
                key={option}
                disabled={!available}
                aria-current={selected ? "true" : undefined}
                className={cn(row, !available && "opacity-60", selected && "cursor-default")}
              >
                {body}
              </DropdownMenu.Item>
            );
          })}
          <DropdownMenu.Separator className="mx-1 my-1.5 h-px bg-s-line" />
          <DropdownMenu.Item asChild>
            <Link
              href={localizedHref(TRANSLATIONS_HREF, hasPage(TRANSLATIONS_HREF, locale) ? locale : "en")}
              className="flex cursor-pointer items-start gap-2.5 rounded-control px-2.5 py-2 text-ui outline-none data-[highlighted]:bg-s-canvas pointer-coarse:py-3"
            >
              <Languages aria-hidden className="mt-px size-4 shrink-0 text-s-muted" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{words.help}</span>
                <span className="mt-0.5 block text-[12px] leading-[1.45] text-s-muted">{words.helpHint}</span>
              </span>
            </Link>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </span>
  );
}
