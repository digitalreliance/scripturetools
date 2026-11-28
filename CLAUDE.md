@AGENTS.md

# Scripture Tools — project guide

A web app for desk and iPad: one index page of interactive visual Bible studies
(maps, diagrams, timelines, symbols, typography), each study a self-contained
micro-app, all built on the public-domain King James text. Written in English
first, then translated page by page (Spanish today, on the Reina-Valera 1909).

## Commands

- `npm run dev` / `npm run build` / `npm start`
- `npm run typecheck` · `npm run lint` · `npm test`
- `npm run data:kjv` rebuilds `public/data/kjv` from eBible.org (download cached in `.cache/`);
  `npm run data:rv1909` does the same for the Spanish Bible, `public/data/rv1909`
- `npm run i18n` shows where every translation stands, with a ready prompt for each page or study
  not yet translated (`npm run i18n -- prompt <slug>` for one); `npm run i18n:lock -- es` records
  that the Spanish matches the current English
- `npm run printouts` shows where every study's printout stands, with a ready prompt for each not made
  or needing a look (`npm run printouts -- prompt <slug>` for one)
- `npm run data:xrefs` rebuilds `public/data/xrefs` from OpenBible.info
- `npm run docs:studies` regenerates the README's study gallery and `docs/STUDIES.md` from the
  registry; `npm run docs:shots` (site running) retakes the README cover and each live study's picture

## Next.js 16.4 rules for this repo

Read `node_modules/next/dist/docs/` when unsure; this version differs from older training data.

- Cache Components and Partial Prefetching are on. The root layout exports
  `ensureStatic = 'navigation'`, so every route must prerender completely:
  no `cookies()`, `headers()` or server-side `searchParams`, and no uncached async I/O.
- Server data: `fs.readFileSync` (or module-scope reads) inside `import 'server-only'`
  modules, or functions marked `'use cache'`. Never `await readFile()` inside a component.
- Dynamic routes export `generateStaticParams()` returning every param combination.
- `params` is a Promise; type pages with the global `PageProps<'/route/[param]'>`.
- Browser-only UI (canvas, localStorage, device checks): a client component that calls
  `use(browser())` from `react-dom` inside `<Suspense>`, or renders after mount.
  Avoid `useSearchParams`; keep shareable study state in the URL hash.
- `middleware.ts` is now `proxy.ts`. `next lint` is gone; use `npm run lint`.
- The Tailwind loader rule in `next.config.ts` must skip `*.module.css`: its `as: "*.css"`
  would turn CSS Modules into global CSS and empty their class maps.
- `next dev` and `next build` cannot run twice at once on this project (lockfile).

## Layout

- `src/app` — routes only, kept thin. Hub at `/`, About at `/about`, reader at
  `/read/[book]/[chapter]`, studies at `/studies/<slug>`, each study's printout at
  `/studies/<slug>/print`, Translations at `/translations`, Printouts at `/printouts`.
  `src/app/es` holds the Spanish routes (`/es`, `/es/translations`): one thin file per translated page.
- `src/i18n` — languages: `config.ts` (LOCALES, each one's Bible), `pages.ts` (which page is in which
  language), `messages/` (each translated surface's `en.ts` and `es.ts`), `locks/`, `status.ts`.
  The guide is `docs/TRANSLATING.md`.
- `src/app/sources` — every study's sources and licences (`src/studies/sources.ts` reads the registry).
- `src/components/about` — the About page. Its sections are listed in `sections.ts`; add one
  by writing a component in `sections/` from the kit (`kit.tsx`, `motion.tsx`) and adding a line.
- `src/studies/<slug>/` — one feature folder per study (components, data, hooks).
  Every study is registered in `src/studies/registry.ts`.
- `src/components/shell` — `StudyShell`, the shared pro-tool frame all studies use.
- `src/print` — which studies have a printout (`printouts.ts`), their status and hand-off prompt;
  `src/components/print` — the print kit every printout is built with (`PrintDocument`, `parts.tsx`,
  `PrintCover`, `PrintBackPage`) and the Printouts page. The guide is `docs/PRINTING.md`.
- `src/components/primitives` — small primitives (no shadcn; Radix via `radix-ui`). `src/components/bible` — `VerseText` and friends.
- `src/lib/bible` — canon (66 books), references, versification, markup, loaders.
- `public/data` — generated datasets. Never hand-edit; regenerate with `scripts/data`.
- `docs/` — `ARCHITECTURE.md`, `DESIGN.md`, and `data/*.md` source and licence notes.

## Conventions

- Book ids are USFM codes (`GEN`, `1SA`, `PSA`, `JHN`, `REV`…). Canonical reference
  strings: `REV 12:9`, `REV 12:9-11`, `REV 4:10-5:1`, `REV 12`.
- Build every internal URL with `src/lib/routes.ts`.
- A live study has `released` (`YYYY-MM-DD`) in the registry; set `updated` when a change is
  worth a second look. The hub carousel shows the newest five by these dates.
- Verse markup: `<i>` translators' supplied words (italic), `<j>` words of Christ
  (red letter), `<n>` the divine name (LORD in small capitals). Render with
  `<VerseText>`; never `dangerouslySetInnerHTML`.
- Design tokens live in `src/app/globals.css`; follow `docs/DESIGN.md`.
- Credit every non-KJV dataset (source and licence) in `docs/data/` and wherever the UI shows it.
- Never say a chart or dataset was supplied by the project owner, or by any one person, unless it is
  known to be theirs. Where its maker is unknown, say `Gathered from unknown internet sources.` and
  use `CreditRequest` (`src/components/primitives/CreditRequest.tsx`), which asks readers to tell us
  and links to the Contribute form. Mark it with `origin: "unknown"` in the registry's `credits`.
  `src/lib/__tests__/wording.test.ts` enforces this. When the maker is known, credit them by name
  with a link.
- The project's principles come first (README, "The text stays as it is"): never change
  the Bible text (the KJV, or the RV1909 in Spanish), never write commentary or argue for an interpretation, and credit and
  label everything that comes from outside the text.
- Every page and study works on a computer and an iPad, by mouse, keyboard and touch.
  Phones can browse the index (and any page in `PHONE_PAGES`); studies show them the device gate. Follow "Desk and iPad" in `docs/DESIGN.md`: size for a finger
  under `pointer-coarse:`, gate hover with `canHover` (`src/lib/pointer.ts`), give every
  keyboard shortcut a button, pass `selection` to `StudyShell`, and check 1440×900,
  1180×820 and 820×1180. Device thresholds live in `SITE`; `devices.test.ts` keeps CSS in step.
- Every study has an About sheet: pass `about` to `StudyShell`, written with the parts in
  `src/components/shell/about.tsx` ("A study's About" in `docs/DESIGN.md`). Lead with what it is
  and why it matters to the reader; quote only exact KJV words, kept in data and tested.
- A study's welcome card appears every time the study is launched, even for returning readers;
  never remember its dismissal ("A study's welcome card" in `docs/DESIGN.md`).
- **Printouts** (`docs/PRINTING.md`). Every study gets a printout: the study set on pages, in
  English only, to print and study beside the Bible. Printed together they make one book.
  - A printout follows its study as its own piece of work. Build a new study without one, and end
    your final message with the printout prompt (`npm run printouts -- prompt <slug>`) after the
    translation prompts, so the user can start a new session for it.
  - Make it with the print kit, from the study's own data, quoting the KJV only from the data. Open
    with `PrintCover` and end with `PrintBackPage` (the project's name and the dedication: the glory is
    God's alone, the work carries no one's name). Design it for the study and check every page on
    Letter and A4.
  - A guide to the Bible, not a copy: print short passages in full (`PrintPassage`, at most 300 words
    each) and point to longer ones (`PrintReference`); never a whole book; at most 6,000 words in full
    and about 40 pages per printout (`SCRIPTURE_BUDGET`), with a test of its own that checks it.
  - List it in `PRINTOUTS` (`src/print/printouts.ts`) with `made`; when the study's `updated` passes
    that date, the Printouts page marks it "Needs a look" until it is brought in step.
- Contribute links (GitHub issue forms in `.github/ISSUE_TEMPLATE`) are built in
  `src/lib/contribute.ts`; keep their field ids in step with the forms.
- **Languages** (`docs/TRANSLATING.md`). English is the source; other languages are separate work:
  - Build a new study or page in English only; don't translate it. End your final message with the
    hand-off prompt for each language (`npm run i18n -- prompt <slug>` prints it), so the user can
    start a new session for the translation.
  - Once a page or study is translated, its words live in messages (`en.ts`, `es.ts`). Change the
    English there, and update every translation of the lines you changed in the same piece of work;
    then `npm run i18n:lock -- es`. `npm test` lists any line whose English changed since it was
    translated. A new string needs every language's line (TypeScript enforces it).
  - A translation quotes only its language's installed Bible (`localeBible(locale)`: the RV1909 in
    Spanish), never a translation of the KJV. Build localized links with `localizedHref`; a link to
    a page not yet translated goes to the English page with `hrefLang="en"`.
  - Every page and study shows the language menu (`SiteNav`, `StudyShell`); nothing to add.
- The repository's owner is set once, in `SITE.repo` (`src/lib/site.ts`). Docs link to issues
  relatively (`../../issues/...`); `repository.test.ts` lists any file still naming an old owner.
