import type { ReactNode } from "react";
import { KJV_TRANSLATION } from "@/lib/bible/generated/kjv-meta";
import { cn } from "@/lib/cn";
import { fileUrl, REPO_URL } from "@/lib/contribute";
import { XREFS_CREDIT } from "@/lib/xrefs/credit";
import { CHART_SOURCE } from "@/studies/revelation-chiasm/data/chiasm";
import { CONTAINER, SectionHeading } from "../kit";
import { Reveal } from "../motion";
import type { SectionProps } from "../sections";

const link = "underline decoration-paper-line underline-offset-3 transition-colors hover:text-ink hover:decoration-ink-faint";

/** The README's "Sources and licences", as a table. */
export function SourcesAndLicences({ id, number, title }: SectionProps) {
  const rows: { what: string; source: ReactNode; licence: ReactNode }[] = [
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
      what: "Cross references",
      source: (
        <>
          <a className={link} href={XREFS_CREDIT.url}>
            OpenBible.info
          </a>
          , adapted to KJV verse numbering
        </>
      ),
      licence: (
        <a className={link} href={XREFS_CREDIT.licenseUrl}>
          {XREFS_CREDIT.license}
        </a>
      ),
    },
    {
      what: "Revelation’s mirror",
      source: <>A chiasm chart of Revelation; distances recounted from the KJV. {CHART_SOURCE.note}</>,
      licence: (
        <a className={link} href={fileUrl("docs/data/revelation-chiasm.md")}>
          See its notes
        </a>
      ),
    },
  ];

  return (
    <div className={cn(CONTAINER, "pt-8 pb-32 max-sm:pb-20")}>
      <SectionHeading
        id={id}
        number={number}
        title={title}
        lede="The MIT licence covers the code. The datasets keep their own licences; if you reuse them, credit them as their licences ask."
      />
      <Reveal className="mt-16 max-sm:mt-12">
        <table className="w-full border-collapse text-left text-[15px] leading-relaxed">
          <thead className="text-[13px] text-ink-muted max-md:sr-only">
            <tr>
              <th scope="col" className="w-[24%] pb-3 font-normal">What</th>
              <th scope="col" className="pb-3 font-normal">Source</th>
              <th scope="col" className="w-[20%] pb-3 font-normal">Licence</th>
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
    </div>
  );
}
