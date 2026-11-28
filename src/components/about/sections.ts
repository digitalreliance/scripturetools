import type { ReactNode } from "react";
import type { Tone } from "./kit";
import { Contributing } from "./sections/Contributing";
import { Dedication } from "./sections/Dedication";
import { HowItsBuilt } from "./sections/HowItsBuilt";
import { OneFrame } from "./sections/OneFrame";
import { PrintedBible } from "./sections/PrintedBible";
import { SourcesAndLicences } from "./sections/SourcesAndLicences";
import { TextStays } from "./sections/TextStays";

/**
 * The About page's sections, in order, after its opening (the whole Bible
 * taking shape). The page, its running head and its Sections menu all read
 * this list, and each section is numbered by its place in it.
 *
 * To add a section:
 *
 * 1. Write a component in `sections/`. It receives its `id`, `number` and
 *    `title`; open it with `<SectionHeading>` and build the rest from the kit
 *    (`kit.tsx`: `ScrollWords`, `ScriptureQuote`, `Facts`, `CONTAINER`) and
 *    `motion.tsx` (`Reveal`, `ScrollTrack`), so it moves and lines up like the
 *    others. Read verses from the KJV data (`readPassage`), never copy them.
 * 2. Add it here, where it belongs in the story, with its tone: "paper" for
 *    India paper, "cover" for black calfskin. Let the tones alternate in runs,
 *    and keep the dedication last.
 *
 * Keep to the project's principles: describe the project, never the Bible's
 * meaning, and credit anything from outside the text where it appears.
 */

export interface SectionProps {
  /** Anchor, e.g. /about#principles. Also the base of the section's heading id (`${id}-title`). */
  id: string;
  /** Place on the page, from 1. */
  number: number;
  title: string;
  tone: Tone;
}

export interface AboutSectionEntry {
  id: string;
  /** The section's heading, and its name in the running head and the Sections menu. */
  title: string;
  tone: Tone;
  Body: (props: SectionProps) => ReactNode;
}

export const ABOUT_SECTIONS: readonly AboutSectionEntry[] = [
  { id: "studies", title: "One frame for every study", tone: "paper", Body: OneFrame },
  { id: "principles", title: "The text stays as it is", tone: "paper", Body: TextStays },
  { id: "design", title: "Made like a printed Bible", tone: "paper", Body: PrintedBible },
  { id: "built", title: "How it’s built", tone: "cover", Body: HowItsBuilt },
  { id: "contributing", title: "Contributing", tone: "paper", Body: Contributing },
  { id: "sources", title: "Sources and licences", tone: "paper", Body: SourcesAndLicences },
  { id: "dedication", title: "Soli Deo Gloria", tone: "cover", Body: Dedication },
];
