import Link from "next/link";
import { KJV_TRANSLATION } from "@/lib/bible/generated/kjv-meta";
import { RV1909_TRANSLATION } from "@/lib/bible/generated/rv1909-meta";
import { cn } from "@/lib/cn";
import { fileUrl, REPO_URL } from "@/lib/contribute";
import { SOURCES_HREF } from "@/lib/routes";
import { creditedStudies } from "@/studies/sources";
import { CONTAINER, SectionHeading } from "../kit";
import { Reveal } from "../motion";
import type { SectionProps } from "../sections";

const link = "underline decoration-paper-line underline-offset-3 transition-colors hover:text-ink hover:decoration-ink-faint";

/**
 * The README's "Sources and licences", as a short table: the code and the
 * Bible text, in English and in Spanish. Every study's own sources are on the Sources page, which this
 * section points to rather than listing.
 */
export function SourcesAndLicences({ id, number, title }: SectionProps) {
  const rows = [
    {
      what: "The code",
      source: (
        <a className={link} href={REPO_URL}>
          This project&rsquo;s repository
        </a>
      ),
      licence: (
        <a className={link} href={fileUrl("LICENSE")}>
          MIT
        </a>
      ),
    },
    {
      what: "The Bible text",
      source: (
        <>
          {KJV_TRANSLATION.name}, the standard 1769 text, from{" "}
          <a className={link} href="https://ebible.org/">
            eBible.org
          </a>
        </>
      ),
      licence: KJV_TRANSLATION.license,
    },
    {
      what: "The Bible text in Spanish",
      source: (
        <>
          {RV1909_TRANSLATION.name}, on every page in Spanish, from{" "}
          <a className={link} href="https://ebible.org/">
            eBible.org
          </a>
        </>
      ),
      licence: RV1909_TRANSLATION.license,
    },
  ];
  const studies = creditedStudies().length;

  return (
    <div className={cn(CONTAINER, "pt-8 pb-32 max-sm:pb-20")}>
      <SectionHeading
        id={id}
        number={number}
        title={title}
        lede="The MIT licence covers the code. The Bible text is public domain. Everything a study uses beyond that is credited with its licence, on one page."
      />

      <Reveal className="mt-16 max-sm:mt-12">
        <table className="w-full border-collapse text-left text-[15px] leading-relaxed">
          <thead className="text-[13px] text-ink-muted max-md:sr-only">
            <tr>
              <th scope="col" className="w-[30%] pb-3 font-normal">
                What
              </th>
              <th scope="col" className="pb-3 font-normal">
                Source
              </th>
              <th scope="col" className="w-[22%] pb-3 font-normal">
                Licence
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.what} className="border-t border-paper-line align-top max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-6 max-md:py-4">
                <th scope="row" className="py-5 pr-6 font-semibold max-md:py-0">
                  {row.what}
                </th>
                <td className="py-5 pr-6 text-ink-muted max-md:col-span-2 max-md:row-start-2 max-md:py-0 max-md:pt-1.5">{row.source}</td>
                <td className="py-5 text-ink-muted max-md:py-0">{row.licence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>

      <Reveal delay={120} className="mt-10 grid grid-cols-1 gap-6 rounded-plate border border-paper-line bg-paper-raised px-8 py-7 max-sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-x-10">
        <div className="lg:col-span-8">
          <p className="text-[18px] leading-snug font-semibold tracking-[-0.01em]">Every study names its own sources</p>
          <p className="mt-2 max-w-[58ch] text-[15px] leading-relaxed text-ink-muted">
            Cross references, maps, charts and every other dataset are credited with their licence where a study uses
            them. {studies} {studies === 1 ? "study lists its sources" : "studies list their sources"} on the Sources page.
          </p>
        </div>
        <div className="lg:col-span-4 lg:justify-self-end">
          <Link
            href={SOURCES_HREF}
            className="inline-flex h-11 items-center rounded-control bg-ink px-5 text-[15px] font-semibold text-paper transition-colors hover:bg-black active:bg-black"
          >
            See every study&rsquo;s sources
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
