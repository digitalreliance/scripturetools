import type { Messages } from "../../types";

/** The Translations page (/translations). English is the source; ./es.ts translates it. */
export const en = {
  meta: {
    title: "Translations",
    description: "Which pages and studies of {name} can be read in which language, and how to help translate them.",
  },
  hero: {
    eyebrow: "Translations",
    title: "Every page, in every language",
    lede: "{name} is written in English first. Each page and study is then translated on its own, and every translation is checked against the English it came from, so a change in English is never left behind.",
    languages: "Languages",
    translatedInto: "Translated into {language}",
    ofTotal: "{done} of {total}",
    needsUpdate: "Need an update",
  },
  matrix: {
    title: "Where each part stands",
    lede: "Every part of the site that has words to translate, and how far each language has come. A translated part links to its page in that language.",
    area: "Part of the site",
    legend: "Key",
    groups: {
      pages: "Pages",
      site: "Across the site",
      studies: "Studies",
    },
    status: {
      source: "Source",
      done: "Translated",
      outdated: "Needs an update",
      partial: "Partly translated",
      missing: "Not started",
    },
    statusHint: {
      source: "Written in English first",
      done: "Every line, checked against the current English",
      outdated: "The English changed after it was translated",
      partial: "Some lines show in English until they are translated",
      missing: "Shown in English for now",
    },
    count: "{done} of {total}",
    open: "Open {area} in {language}",
    study: "Study",
  },
  surfaces: {
    index: { name: "Index", note: "The cover, the newest studies and the contents" },
    about: { name: "About", note: "What the project is and the principles it keeps" },
    sources: { name: "Sources", note: "Every study’s sources and licences" },
    translations: { name: "Translations", note: "This page" },
    offline: { name: "Offline page", note: "What a reader sees, offline, for a page that isn’t saved" },
    notFound: { name: "Page not found", note: "What a broken link leads to" },
    site: { name: "Navigation and footer", note: "The menus and links every page shares" },
    catalogue: { name: "Study names and summaries", note: "How the index lists each study and category" },
    books: { name: "Book names", note: "The 66 books, as the interface names them" },
    search: { name: "Search", note: "The ⌘K palette" },
    studyFrame: { name: "Study frame", note: "The top bar, panels, About sheet and Share that every study shares" },
    deviceGate: { name: "Phone gate", note: "What a phone sees in place of a study" },
  },
  bibles: {
    title: "The Bible in each language",
    lede: "Every page quotes one public-domain Bible, installed from its source and checked by tests, never typed by hand. Both share the same chapters and verse numbers, so a reference points to the same place in each.",
    language: "Language",
    bible: "Bible",
    licence: "Licence",
    publicDomain: "Public domain",
    verses: "Verses",
    kjvNote: "The standard 1769 text, from {source}.",
    rv1909Note: "From {source}. The Reina-Valera 1960 is under copyright, so the site uses the 1909 revision it was made from. {empty} verses are left empty where Spanish Bibles number verses differently; their words are in the verse beside them.",
    readMore: "How it was installed",
  },
  how: {
    title: "How translation works",
    steps: {
      first: {
        title: "Written in English first",
        body: "Every new page and study is built and checked in English. Its translation is a separate piece of work, so a new study never waits for one.",
      },
      second: {
        title: "Translated as its own step",
        body: "A translator, or a contributor working with an AI assistant, carries every line across, quotes the Bible only from that language’s installed text, and marks what is still in English.",
      },
      third: {
        title: "Kept in step",
        body: "Each translation records the English it came from. When that English changes, the tests list every line to update, and this page marks the part “Needs an update” until it is done.",
      },
    },
  },
  help: {
    title: "Help translate",
    lede: "You don’t need to write code to help. Point out a word that reads wrongly, offer to review a page, or propose a new language.",
    guide: "Read the translation guide",
    guideHint: "How pages are translated, and the words we use for each",
    offer: "Offer a translation or a correction",
    offerHint: "Opens a short form on GitHub",
  },
} as const satisfies Messages;
