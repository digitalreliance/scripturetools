import type { ReactNode } from "react";
import { ArrowUpRight, Bug, Code, Flag, Lightbulb } from "lucide-react";
import { cn } from "@/lib/cn";
import { CONTRIBUTING_URL, fileUrl, newIssueUrl } from "@/lib/contribute";
import { ABOUT_HREF } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { CONTAINER, SectionHeading } from "../kit";
import { Reveal } from "../motion";
import type { SectionProps } from "../sections";

const link = "underline decoration-paper-line underline-offset-3 transition-colors hover:text-ink hover:decoration-ink-faint";

/** The README's "Contributing": the ways in, as a contents page of their own. */
export function Contributing({ id, number, title }: SectionProps) {
  const page = `${SITE.url}${ABOUT_HREF}`;
  const ways: { icon: ReactNode; name: string; text: string; href: string }[] = [
    {
      icon: <Flag />,
      name: "Report a mistake",
      text: "in a study’s text, data or labels",
      href: newIssueUrl("mistake", { page }),
    },
    {
      icon: <Lightbulb />,
      name: "Suggest a study",
      text: "or an improvement to one",
      href: newIssueUrl("idea", { page }),
    },
    {
      icon: <Bug />,
      name: "Tell us something is broken",
      text: "a page, a button, a device",
      href: newIssueUrl("bug", { page }),
    },
    {
      icon: <Code />,
      name: "Build something",
      text: "start with the contributing guide",
      href: CONTRIBUTING_URL,
    },
  ];

  return (
    <div className={cn(CONTAINER, "py-32 max-sm:py-20")}>
      <SectionHeading
        id={id}
        number={number}
        title={title}
        lede="You don’t need to write code to help. The most valuable contributions are often a careful eye: a verse reference that’s off by one, a label that reads more into the text than is there, a place on a map with a better source."
      />

      <ul className="mt-20 border-t border-paper-line max-sm:mt-14">
        {ways.map((way, i) => (
          <Reveal as="li" key={way.name} delay={i * 80} className="border-b border-paper-line">
            <a
              href={way.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group -mx-4 flex items-center gap-6 rounded-[12px] px-4 py-7 transition-colors duration-200 hover:bg-paper-sunk active:bg-paper-sunk max-sm:gap-4 max-sm:py-5"
            >
              <span className="text-[13px] text-ink-muted tabular max-sm:hidden">{String(i + 1).padStart(2, "0")}</span>
              <span aria-hidden className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-paper-line bg-paper-raised text-ink transition-colors duration-200 group-hover:border-ink group-hover:bg-ink group-hover:text-paper [&_svg]:size-[18px]">
                {way.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[clamp(22px,3vw,36px)] leading-tight font-semibold tracking-[-0.03em] [font-stretch:112%]">
                  {way.name}
                </span>
                <span className="mt-1 block text-[15px] text-ink-muted">{way.text}</span>
              </span>
              <ArrowUpRight
                aria-hidden
                className="size-6 shrink-0 text-ink-faint transition-[translate,color] duration-200 ease-out-quint group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-ink"
              />
              <span className="sr-only">(opens GitHub in a new tab)</span>
            </a>
          </Reveal>
        ))}
      </ul>

      <Reveal className="mt-10 grid grid-cols-1 gap-6 text-[15px] leading-relaxed text-ink-muted lg:grid-cols-12 lg:gap-x-10">
        <p className="lg:col-span-6">
          The index page and every study have a <span className="font-medium text-ink">Contribute</span> button. In a
          study it opens these forms with the study and your exact view already filled in.
        </p>
        <p className="lg:col-span-6">
          Please read the{" "}
          <a className={link} href={fileUrl("CODE_OF_CONDUCT.md")}>
            code of conduct
          </a>{" "}
          before you join a discussion.
        </p>
      </Reveal>
    </div>
  );
}
