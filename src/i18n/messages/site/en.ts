import { SITE } from "@/lib/site";
import type { Messages } from "../../types";

/**
 * Words every page shares: the navigation, the footer and the project's
 * Contribute menu. English is the source; ./es.ts translates it.
 */
export const en = {
  nav: {
    label: "Main",
    studies: "Studies",
    about: "About",
    contribute: "Contribute",
    search: "Search studies",
  },
  footer: {
    label: "Footer",
    backToTop: "{name}, back to the top",
    allStudies: "All studies",
    about: "About",
    sources: "Sources",
    translations: "Translations",
    printouts: "Printouts",
    contribute: "Contribute",
    reportMistake: "Report a mistake",
    xComingSoon: "{name} on X, coming soon",
    comingSoon: "Coming soon",
    xProfile: "@{handle} on X",
    github: "{name} on GitHub",
    copyright: "© {year} {name}. Free and open source.",
  },
  contribute: {
    heading: "{name} is free and open source",
    lede: "Its code and data are public, so anyone can check the work or help build it.",
    mistake: "Report a mistake",
    mistakeHint: "A wrong verse, reference or label",
    idea: "Suggest a study",
    ideaHint: "An idea for something to draw",
    guide: "Read the contributing guide",
    guideHint: "What we accept, and how to start",
    github: "Open the project on GitHub",
    offline: "You’re offline. These links open GitHub, so they need a connection.",
    newTab: "(opens GitHub in a new tab)",
  },
  /** The dedication's meaning, beside the Latin motto (SITE.dedication). */
  dedication: SITE.dedication.english,
  /** Beside a link to a page in English, from a page in another language. */
  inEnglish: "In English",
} as const satisfies Messages;
