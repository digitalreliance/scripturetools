# Translating Scripture Tools

Scripture Tools is written in English first. Every page and study is then
translated on its own, into each language the site offers (today Spanish), and
every translation is checked against the English it came from. The
[Translations page](https://scripturetools.vercel.app/translations) shows where
each part of the site stands in each language; it is built from the same files
this guide describes, so it is never out of date.

This guide is for anyone translating, human or AI session. Read
[the text stays as it is](../CONTRIBUTING.md#start-here-the-text-stays-as-it-is)
first: it applies to every language.

## The three rules

1. **New work is English only.** A session that builds a new study or page
   builds it in English and stops there. It does not translate it. When it
   finishes, it ends its report with the prompt that hands the translation to a
   new session (see [Handing a translation to a new session](#handing-a-translation-to-a-new-session)).
2. **Translating is its own task.** A translation session takes one page or
   study, carries every word of its interface into the language, and quotes the
   Bible only from that language's installed text. It leaves the English page
   exactly as it was.
3. **Once translated, a change in English is a change in every language.** When
   the English of a translated page or study changes, its translations change in
   the same piece of work. The tests make sure of it: each translated line
   records the English it came from, and `npm test` lists every line whose
   English has changed since (see [Keeping translations in step](#keeping-translations-in-step)).

## The Bible in each language

A translation never translates Scripture. Each language quotes one
public-domain Bible, installed as data and checked by tests, exactly as it
installs the KJV:

| Language | Bible | Data | Notes |
|---|---|---|---|
| English (`en`) | King James Version, 1769 | `public/data/kjv` | [docs/data/kjv.md](data/kjv.md) |
| Spanish (`es`) | Reina-Valera 1909 | `public/data/rv1909` | [docs/data/rv1909.md](data/rv1909.md) |

The Reina-Valera **1960** is under copyright (United Bible Societies), so it
cannot be published here; the site uses the public-domain **1909** revision it
was made from. Both Bibles share the KJV's chapters and verse numbers, so every
reference in the project means the same place in each. In 18 places the 1909
leaves a verse empty where Spanish Bibles number verses differently; read
[docs/data/rv1909.md](data/rv1909.md) before pairing verses one by one.

In code, a page in language `locale` gets its Bible with `localeBible(locale)`
(`src/i18n/config.ts`) and reads it with the same loaders as the KJV:

```ts
readPassage("PSA 115:1", localeBible("es"));   // the Reina-Valera 1909's words
```

Quote Scripture only from the data, in exact words, never retyped and never
translated from the English. Book names in the interface come from
`src/i18n/books/` (`bookName`, `formatReferenceIn`).

## How it is built

```
src/i18n/
  config.ts            LOCALES, each language's name, Bible and language-menu words
  pages.ts             TRANSLATED_PAGES: which pages exist in which language (read by the language menu)
  messages/<surface>/  en.ts (the English source) and es.ts (its translation) for each translated surface
  catalogue.ts         study and category names: English is the registry; messages/catalogue/es.ts translates it
  books/               book names in every language
  surfaces.ts          every part of the site with words to translate, translated or not
  status.ts            how far each surface is translated, worked out from the messages and the locks
  locks/es.json        the English each Spanish line was translated from (written by npm run i18n:lock)
  format.ts            fill ("{n} studies"), plural, numbers, dates, rich ("<a>links</a>")
src/app/es/            the Spanish routes: one thin file per translated page
```

**URLs.** English has no prefix; every other language has its code: `/` and
`/es`, `/translations` and `/es/translations`, `/studies/<slug>` and
`/es/studies/<slug>`. Build them with `localizedHref(path, locale)` from
`src/lib/routes.ts`; `hasPage(path, locale)` says whether a page exists in a
language. A link from a Spanish page to a page that isn't translated yet leads
to the English page, with `hrefLang="en"`, and a visible "En inglés" tag where
a reader chooses a study.

**One page, every language.** A translated page has one component that takes
`locale`, and one thin route file per language
(`src/app/page.tsx` and `src/app/es/page.tsx` both render `<HomePage>`). Its
words come from its messages: `homeMessages(locale)`, `siteMessages(locale)`.
Server components read messages directly. A client component receives its
words as props from the server component that renders it, so a page never
ships another language's words.

**Messages.** English is a plain object `as const satisfies Messages`; each
translation is typed `Translation<typeof en>`, so TypeScript fails on a missing
or extra key. `{name}` is a placeholder, filled with `fill`; `<b>…</b>` marks a
span a component renders, with `rich`. Keep placeholders and tags exactly as
the English has them (the tests check). Plurals: two keys (`one`, `other`) and
`plural(locale, n, …)`.

**The language menu** is on every page (the navigation) and in every study (the
top bar). It lists every language; those the page is translated into lead to
it, keeping the view's hash, and the rest say "Not translated yet". Nothing to
do for a new page: it reads `TRANSLATED_PAGES`.

**`<html lang>`.** The root layout prerenders `lang="en"`; the boot script sets
the right language before the first paint on `/es/…`, `LocaleRoute` keeps it
right as the reader moves between languages, and `src/app/es/layout.tsx` marks
the page's content `lang="es"` for readers without scripts.

## Translating a page or study

Start from the prompt (`npm run i18n -- prompt <slug or path>`), then:

1. **Move the English into messages.** Create `en.ts` beside the surface (a
   study: `src/studies/<slug>/i18n/en.ts`; a page: `src/i18n/messages/<page>/en.ts`)
   with every word a reader sees or hears: headings, labels, buttons, hints,
   `aria-label`s, titles, alt text, About sections, metadata. Make the
   component read them. The English page must render exactly as before: check
   it before writing any Spanish.
2. **Thread `locale` through.** The component takes `locale`; numbers use
   `formatNumber`, dates `formatDate`, references `formatReferenceIn`, book
   names `bookName`, internal links `localizedHref` (or the English page where
   the target isn't translated). A study passes `locale` to `StudyShell`.
3. **Write `es.ts`**, typed `Translation<typeof en>`, in the voice below.
4. **Quote the right Bible.** Every verse a page shows in Spanish comes from
   `localeBible("es")`. Data that quotes KJV words (an About's quotations, a
   study's highlighted phrases) needs Spanish counterparts quoted from the
   RV1909 data, kept in data and tested against it, like the KJV ones. Where a
   pairing crosses one of the RV1909's empty verses, show the passage around it.
   Datasets keyed by reference (cross references, structures) work unchanged.
5. **Add the route**: `src/app/es/<path>/page.tsx`, rendering the same
   component with `locale="es"` and its metadata (`localeMetadata` for the
   `hreflang` links).
6. **List it.** Add the page to `TRANSLATED_PAGES` (`src/i18n/pages.ts`) and its
   messages to `src/i18n/messages/index.ts` and `src/i18n/surfaces.ts` (a study:
   one line in `STUDY_MESSAGES`). If the study is new to the catalogue, add its
   title, summary and facts to `src/i18n/messages/catalogue/es.ts`.
7. **Lock and check**: `npm run i18n:lock -- es`, then `npm test`, `npm run
   typecheck`, `npm run lint`. Look at the page in both languages at 1440×900,
   1180×820 and 820×1180 (and on a phone for a phone page): Spanish runs about a
   fifth longer than English, so watch buttons, tabs and one-line rows.
8. **Credit** stays as it is: sources and licences are the same in every
   language; translate the words around them, never the names of works.

The Translations page updates itself.

## Keeping translations in step

Each language's lock (`src/i18n/locks/<locale>.json`) records, for every
translated line, the English it was translated from. When the English changes:

- `npm test` fails, listing each line: `es index › cover.tagline: the English
  was "…", now "…"`.
- `npm run i18n` shows the same lines, old and new, and the Translations page
  marks the part "Needs an update".

Update the translation of each listed line (a typo fix in English may need no
change in Spanish), then record it: `npm run i18n:lock -- es`. Never lock to
silence the test without reading each line.

A study added in English needs nothing here: the Spanish index lists it with
its English name and an "En inglés" tag until it is translated. Its catalogue
entry (title and summary) is translated with the study.

Printouts (`docs/PRINTING.md`) are English only and are not translated; the
Translations page doesn't list them, or the Printouts page. A link to one from
a translated page leads to the English, with `hrefLang="en"`.

## Handing a translation to a new session

When a session finishes a new study or page in English, it ends its final
message with the prompt for each language, ready to paste into a new session.
`npm run i18n -- prompt <slug>` prints it:

```
Translate the study "Paul's journeys" (/studies/pauls-journeys, code in src/studies/pauls-journeys)
into Spanish (es). Follow docs/TRANSLATING.md: keep the English page exactly as it is, quote the
Bible only from each language's installed text, then run npm run i18n:lock -- es and npm test.
```

`npm run i18n` prints one for every page and study not yet translated.

## Adding a language

1. Add its code to `LOCALES` and its entry to `LOCALE_INFO` (`src/i18n/config.ts`):
   its name in itself, its Bible, its language-menu words.
2. Install a public-domain Bible for it with the same pipeline
   (`scripts/data/<id>.ts`, `scripts/data/<id>/source.ts`, an entry in
   `TRANSLATIONS`), fitted to the KJV's numbering, with its own note in
   `docs/data/`.
3. Write its book names (`src/i18n/books/<locale>.ts`) and its catalogue
   (`src/i18n/messages/catalogue/<locale>.ts`), and add an empty lock
   (`src/i18n/locks/<locale>.json`, `{}`) to `LOCKS`.
4. Translate the site-wide surfaces (navigation and footer) and the index
   first; then pages and studies one at a time, as above.

The language menu and the Translations page pick it up from `LOCALES`.

## Voice

The site's English voice (plain, specific, sentence case, active, buttons that
say what happens; `docs/DESIGN.md`, "Writing") carries into every language.

**Spanish** is written for readers across Latin America and Spain:

- Address the reader as **tú** ("Descubre", "Toca un libro"), warmly and plainly.
- Sentence case, as in English: "Mapas y lugares", not "Mapas Y Lugares".
- Numbers as Spanish writes them: 31.102, 1189 (`formatNumber`).
- Dates: "28 de noviembre de 2026" (`formatDate`).
- Language names in a sentence are lowercase ("traducido al español"); in the
  language menu each language is named in itself, capitalised ("Español").

| English | Spanish | Note |
|---|---|---|
| study | estudio | |
| index (the page) | índice | |
| Contents | Índice | the heading |
| live / planned | disponible / previsto | a study's status |
| Contribute | Colaborar | |
| Report a mistake | Reportar un error | |
| cross references | referencias cruzadas | |
| verse / chapter / book | versículo / capítulo / libro | |
| Revelation | Apocalipsis | book names: `src/i18n/books/es.ts` |
| Psalm 23 / Psalms 120–134 | Salmo 23 / Salmos 120–134 | |
| the LORD (small capitals) | Jehová | as the RV1909 prints it |
| supplied words (italics) | palabras añadidas por los traductores (cursivas) | |
| words of Christ (red letters) | palabras de Cristo (letras rojas) | the RV1909 marks none |
| In English | En inglés | the tag on an untranslated study |
| King James Version | King James | a name, not translated |
| Reina-Valera 1909 | Reina-Valera 1909 | |
