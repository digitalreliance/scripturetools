import { SITE } from "@/lib/site";
import type { Messages } from "../../types";

/**
 * The index page: its cover, the cross-reference figure, the carousel and the
 * contents. English is the source; ./es.ts translates it. The studies' and
 * categories' own names come from the registry (src/i18n/catalogue.ts).
 */
export const en = {
  /** The page's description for search engines and link previews. Its title is the name and the tagline. */
  meta: {
    description: SITE.description,
  },
  cover: {
    tagline: SITE.tagline,
    lede: "Interactive maps, diagrams, timelines and symbols, built on the King James text. Each study is a small instrument for seeing one pattern in Scripture clearly.",
    open: "Open Revelation’s mirror",
    browse: "Browse studies",
  },
  arcs: {
    whole: "The whole Bible",
    chapters: "Chapters",
    crossReferences: "Cross references",
    linksDrawn: "Chapter links drawn",
    failed: "The cross references couldn’t load. Refresh to try again.",
    hintPointer: "Point at a book, or focus the figure and use the arrow keys, to trace its connections.",
    hintTouch: "Touch a book, or slide along them, to trace its connections.",
    verses: "Verses",
    bookLinks: "Links drawn",
    strongest: "Strongest link: {a} and {b}, {n} cross references.",
    none: "No links strong enough to draw.",
    figure: "Cross references across the Bible. Use the left and right arrow keys to step through the books.",
    caption: "An arc diagram of {links} links between the Bible’s {chapters} chapters, drawn from {references} cross references.",
    captionStrongest: "The strongest links: {list}.",
    captionPair: "{a} and {b} ({n})",
    captionLinks: "the strongest",
    captionReferences: "about 340,000",
    groups: {
      law: "Law",
      history: "History",
      wisdom: "Poetry and wisdom",
      prophets: "Prophets",
      gospels: "Gospels and Acts",
      epistles: "Letters",
      revelation: "Revelation",
    },
  },
  carousel: {
    label: "New and updated studies",
    updated: "Updated {date}",
    added: "Added {date}",
    open: "Open study",
    pause: "Pause rotation",
    play: "Start rotation",
    tabs: "Studies",
    position: "{n} of {count}",
  },
  contents: {
    title: "Contents",
    liveOne: "One is live",
    liveMany: "{n} are live",
    summary: "Every study, grouped by what it helps you see. {live} and {planned} more are planned; new ones appear here as they are built.",
    /** Added after the summary on a page in another language; empty in English. */
    untranslated: "",
    allBooks: "All {n} books",
    live: "Live",
    planned: "Planned",
    sections: "Sections",
  },
} as const satisfies Messages;
