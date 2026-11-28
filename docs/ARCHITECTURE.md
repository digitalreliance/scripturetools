# Architecture

Scripture Tools is one index page that opens onto many small, self-contained
"studies": interactive maps, diagrams, timelines and symbol guides, each built
on the public-domain King James text, and translated, page by page, into other
languages on their own public-domain Bibles (Spanish: the Reina-Valera 1909).
This document records the stack, how the pieces fit, and why.

## The stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16 (App Router), fully static** | Every page is content that doesn't change per visitor, so the whole site is prerendered and served from a CDN: instant loads, near-zero hosting cost, nothing to keep running. Each study is its own route, so its code and data only load when someone opens it. Server features (accounts, AI) can be added later without a rewrite. |
| Hosting | **Vercel** | Static assets on a global CDN, preview deploys per branch, and functions available the day we need them. Cloudflare Pages or Netlify would also work because the build is static. |
| Language | **TypeScript, strict** | The data (66 books, 31,102 verses, cross references) has exact shapes; types catch mistakes before they ship. |
| Styling | **Tailwind CSS v4** + CSS-variable tokens | Tokens in one file (`src/app/globals.css`); each study's palette is swapped in through CSS variables, so one set of components renders in every identity. |
| UI primitives | **Radix** (`radix-ui`), **cmdk**, **lucide-react** | Accessible dialogs, tabs, toggles and a command palette without inheriting someone else's look. No shadcn: the design is bespoke, so we own thin wrappers instead. |
| Motion | **motion** (the Framer Motion successor) | Declarative, interruptible UI transitions. Dense visuals animate on `requestAnimationFrame` directly. Add **GSAP** only for long scroll-choreographed explainers, and **Rive** for illustrated character animation. |
| Diagrams | **SVG + d3 modules** (`d3-scale`, `d3-shape`, `d3-array`) | React renders the marks, d3 does the maths. Right for anything under ~2,000 marks: chiasms, timelines, family trees, outlines. |
| Dense visuals | **Canvas 2D**, plus raw **WebGL2** for marks that animate every frame | 2,000 to 100,000 marks: cross-reference arcs, word frequencies. Static marks are drawn once to a 2D canvas. Marks that change every frame go to the GPU: the cover's moving light is a small WebGL2 overlay (`src/components/hub/arc-light.ts`, no library) that draws only the arcs lit at that moment, and it adds onto the 2D canvas with `mix-blend-mode: plus-lighter`. |
| Maps (next) | **MapLibre GL JS** + **Protomaps PMTiles**, **deck.gl** overlays | Open source, no API key or per-view billing. The basemap is one PMTiles file on the CDN. deck.gl draws journeys and regions on the GPU. Places come from OpenBible.info's Bible geocoding (CC BY). |
| 3D (later) | **React Three Fiber** + drei | The tabernacle and temple built to their stated cubits. Lazy-loaded so no other page pays for three.js. |
| Data | Build-time pipelines in `scripts/data` writing versioned JSON to `public/data` | Sources are downloaded once, validated (counts, schemas) and committed, so builds never depend on a third-party API. |
| Search | ⌘K palette now; full-text verse search later | Today the palette searches studies, books and references with no index. Full-text search will use a prebuilt index (MiniSearch in a Web Worker, or Pagefind), still with no server. |
| State | React state + URL hash | Shareable views (`#view=arcs&level=RR`) without making pages dynamic. Add Zustand only if a study's state outgrows a component tree. |
| Tests | **Vitest** for data and logic; **Playwright** next | Data tests guard the KJV (66 books, 1,189 chapters, 31,102 verses) and every derived dataset. Playwright will smoke-test and screenshot each study. |

## How the pieces fit

```
 eBible.org (KJV, RV1909, USFM)  OpenBible.info (cross refs)     future: places, Strong's…
          │                              │                                 │
          ▼                              ▼                                 ▼
  scripts/data/kjv.ts           scripts/data/xrefs.ts              scripts/data/<name>.ts
  scripts/data/rv1909.ts
          │   download → parse → validate → write (fails loudly on bad counts)
          ▼
  public/data/kjv/books/REV.json    public/data/xrefs/…    (committed, served by the CDN)
  public/data/rv1909/books/REV.json
          │                                   │
          ├── build time: src/lib/*/server.ts (readFileSync) → prerendered HTML
          └── in the browser: src/lib/*/client.ts (fetch, memoised) → interactive views
```

### Folders

```
src/
  app/                 routes only, kept thin
    page.tsx           the hub: cover, contents, thumb index
    about/             the About page
    sources/           every study's sources and licences (from the registry)
    translations/      which pages are in which language (from src/i18n)
    printouts/         every study's printout, in book order, and where each stands (from src/print)
    es/                the Spanish routes: /es, /es/translations, later /es/studies/<slug>
    read/…             (next) the KJV reader, 1,189 prerendered chapter pages
    studies/<slug>/    one route per study, and print/ for its printout
  studies/
    registry.ts        the catalogue: every study, its category, status, palette
    palettes.ts        study identities (CSS-variable palettes)
    <slug>/            a study's own components, data and hooks; print/ its printout
  components/
    shell/             StudyShell: the frame every study shares
    print/             the print kit every printout is built with, and the Printouts page
    hub/               the index page, and the site's navigation and footer
    about/             the About page: its opening figure, sections and scroll choreography
    hub/               the index page
    offline/           registering the service worker, and saying what is saved
    bible/             VerseText, Passage
    device/            device sorting before first paint, and the phone gate
    primitives/        Kbd and other tiny pieces
  lib/
    bible/             canon, references, versification, markup, loaders
    xrefs/             cross-reference loaders
    offline/           what the service worker keeps, and the browser's side of it
    hooks/             shared hooks (hash state)
    routes.ts          every internal URL, in every language (localizedHref)
  i18n/                languages: locales, each translated surface's messages, book names,
                       the record of the English each translation came from, and its status
  print/               printouts: which studies have one, the day each was made, their status
scripts/data/          dataset pipelines
scripts/i18n.ts        npm run i18n: where translations stand; i18n:lock records them
scripts/printouts.ts   npm run printouts: where printouts stand, and the prompt for each to make
public/data/           generated datasets
public/sw.js           the service worker: offline reading
docs/                  this file, DESIGN.md, data/ (sources and licences)
```

### The study contract

A study (micro-app) is a feature folder plus a thin route. To add one:

1. Add an entry to `src/studies/registry.ts` (category, palette, illustration, status `planned`).
   The illustration (`src/components/hub/illustrations`) doubles as the study's demo: the hub's
   carousel plays the plate's animation when it presents the study, so let it show what the
   study does, in at most ~6 s.
2. Build it in `src/studies/<slug>/`. Render inside `StudyShell` so it inherits the
   top bar, outline, inspector, status bar, panel shortcuts, palette theming, Share
   and Contribute, and the layouts for computers and iPads (pass the reader's choice
   as `selection`).
3. Put its data in `src/studies/<slug>/data/` (small, hand-curated) or produce it with a
   pipeline into `public/data/<name>/` (large or derived). Test the data.
4. Add `src/app/studies/<slug>/page.tsx`: read whatever the page needs at build time,
   pass only that to the client component, export `metadata`.
5. Keep shareable state in the hash with `useHashParam`.
   Give it an About: pass `about` to `StudyShell`, written with the parts in
   `src/components/shell/about.tsx` (what it is, why it matters, how to read it, where to
   start, then its method, sources and keys; see "A study's About" in `docs/DESIGN.md`). Render
   its illustration in the page and pass it in as the About's `figure`.
6. Make it work on desk and iPad: follow the touch rules in `docs/DESIGN.md` (sizes
   under `pointer-coarse:`, hover gated with `canHover`, a button for every shortcut),
   and try it at 1440×900, iPad landscape (1180×820) and iPad upright (820×1180),
   by touch as well as by mouse.
7. Flip the status to `live` and set `released` to that day (`YYYY-MM-DD`). The hub, the ⌘K
   palette and offline reading pick it up automatically. If the study fetches a dataset
   after it loads (rather than reading it at build time), add the dataset to
   `offlineManifest()` in `src/lib/offline/manifest.ts` so it opens offline too. (`SITE.showPlannedStudies` in `src/lib/site.ts` controls
   whether planned studies are listed at all.)
8. Leave translation for its own piece of work: build the study in English only, and end
   with the prompt that hands it to a new session (`npm run i18n -- prompt <slug>`). See
   **Languages** below and `docs/TRANSLATING.md`. Leave its printout for its own piece of
   work too, and end with that prompt as well (`npm run printouts -- prompt <slug>`); see
   **Printouts** below and `docs/PRINTING.md`.
9. Later, when a change is worth a second look (a new view, more data, not a fix), set
   `updated` to that day. The hub's carousel shows the `SITE.recentStudyCount` (five) most
   recently released or updated studies, newest first (`recentStudies` in the registry).

Studies never import each other. Shared needs move into `src/lib` or `src/components`.

### Rendering rules (Next.js 16.4)

- The root layout exports `ensureStatic = 'navigation'`: the build fails if any route
  needs request-time rendering. That keeps the whole site CDN-only.
- Server code reads data with `fs.readFileSync` in `server-only` modules.
- Client components are used only where something is interactive. Browser-only
  parts (canvas, localStorage, device checks) render after hydration or behind
  `use(browser())` with a `<Suspense>` fallback.
- Pass the minimum data across the server/client boundary: a study page reads its
  verses at build time and hands the client only those verses.

## Devices

Scripture Tools is built for computers and tablets: desk and iPad. A blocking
script in `<head>` (`src/components/device/DeviceBootScript.tsx`) sorts the
device before the first paint, so nothing flashes:

- **Computers** (anything with a fine pointer, touchscreen laptops included)
  get the app.
- **Tablets** (touch-first, with a screen whose shorter side is at least
  `SITE.minTabletWidth`, 600 px: every iPad) get the app too, marked
  `html[data-device="tablet"]` and sized for touch with `pointer-coarse:`.
- **Phones** (touch-first, shorter side under 600 px) are marked
  `html[data-device="phone"]`. They can browse the index, which has a phone
  layout, but a study shows them a full-screen gate instead: what the link
  opens, a button to send it to a tablet or computer (the share sheet), Copy
  link, a "Preview the desktop version" option that renders the study at
  1280 px wide, scaled to fit, and a way back to every study. The preview
  choice is remembered and applies only to studies. Pages a phone can browse
  are listed in `src/components/device/phone-pages.ts`; `DeviceRoute` keeps
  `html[data-phone-page]` in step as the reader moves between pages, so a
  phone tapping from the index into a study meets the gate before it paints.
  The boot script itself lives in `src/components/device/boot.ts`, with tests
  that run it against each kind of device.

The screen decides, not the window, so turning a device or splitting its screen
never changes the answer. Layout then follows the window: from
`SITE.dockedPanelsWidth` (1024 px) a study's panels dock beside the canvas,
below it they rearrange for an upright iPad, and a window narrower than
`SITE.minWindowWidth` (500 px) is asked to widen (except on the index, which
fits any width). The numbers live in
`src/lib/site.ts`; the stylesheets repeat them, and
`src/lib/__tests__/devices.test.ts` keeps the two in step. The design rules
are in `docs/DESIGN.md` under **Desk and iPad**.

A web app manifest and an Apple touch icon let an iPad keep the site on its
home screen and open it full screen, and a service worker keeps it readable
there without a connection (below).

## Offline reading

A study opened from an iPad's home screen on a plane works as it does at a
desk. The site is static, so this needs no server: a service worker
(`public/sw.js`, registered on every page by
`src/components/offline/ServiceWorker.tsx`) saves a copy on the device the
first time someone visits, and answers from it when there is no connection.

**What it keeps.** The pages `/offline.json` lists: the index, every live
study, and the offline page. That list is built from the registry at build
time (`offlineManifest()` in `src/lib/offline/manifest.ts`), so a study is
kept from the day it goes live. The worker reads each page's HTML for the
scripts, stylesheets, fonts and icons it loads, then follows each script and
stylesheet to the files it names, so code that loads later (the ⌘K palette)
is kept too. It also keeps the datasets the list names (the cover's
cross-reference arcs) and any dataset a page fetches along the way. The whole
copy was about 2 MB uncompressed in November 2026, most of it the two pages'
HTML (each carries its study's data) and the fonts.

**How it answers.**

| Request | Answer |
|---|---|
| A page | The network, so a connected reader always gets the current site. With no connection, or no answer within 3 s, the saved copy. A page that isn't kept leads to `/offline`, which says so and lists what is. |
| `/_next/static/…` | The saved copy first: Next.js names these files by their contents, so a saved one is never stale. |
| `/data/…`, icons | The network, falling back to the saved copy; datasets are kept as they arrive. |
| Next.js's own data requests (RSC) | Not touched. When one fails offline, Next.js loads the whole page instead, and the worker answers that. |

**Keeping up to date.** When a kept page arrives from the network, the
worker compares the files it loads with the saved copy's. The same files: it
keeps the fresh page. Different files (a new deploy), or a copy more than a
day old: it saves everything again, files first and pages second, and only
then deletes what no saved page uses. A save cut short leaves the previous
copy whole, so a saved page never points at a missing file. A change to
`public/sw.js` itself installs a new worker, which saves the copy before it
takes over. There is no build step and no list of files to keep in step:
the worker finds them in what the site serves.

**What the reader sees.** The About page says the site works offline,
with a line for this device ("Saved on this device today"). A study's
status bar starts with "Offline" while there is no connection, and the
Contribute menu says its GitHub links need one. Opened from the home
screen, the site asks the browser to keep its storage (`persist()`), so the
copy isn't cleared when the device runs short of space. Under `next dev`
nothing is registered, and a worker left by `next start` on the same port is
removed, so development never runs on yesterday's code.

**Testing it.** `src/lib/offline/__tests__/sw.test.ts` runs `public/sw.js`
against a stand-in browser: saving, answering offline, a deploy, a save cut
short. In a real browser, run `npm run build && npm start`, open the site,
open `/about`, wait for "Saved on this device" under "Works offline", then turn the network off in
the developer tools (or stop the server) and reload. Development builds
don't save anything.

## Languages

English is the source language; every other language is translated page by
page, as its own piece of work, and kept in step with the English it came from.
The full guide is [TRANSLATING.md](TRANSLATING.md).

- **Addresses.** English has no prefix; another language has its code:
  `/es`, `/es/translations`, `/es/studies/<slug>`. A page exists in a language
  only once it is translated (`TRANSLATED_PAGES`, `src/i18n/pages.ts`); each
  translated page has one component that takes `locale` and one thin route
  file per language. Pages carry `hreflang` alternates (`localeMetadata`).
- **Words.** A translated surface keeps its words in messages:
  `src/i18n/messages/<surface>/en.ts` (the source) and `es.ts` (typed
  `Translation<typeof en>`, so a missing key fails the build). The study
  catalogue's English is the registry itself; book names are in
  `src/i18n/books/`. Server components read messages; client components get
  their words as props, so no page ships another language's words.
- **The Bible.** Each language quotes its own public-domain Bible, installed
  by the same pipeline as the KJV and sharing its numbering:
  `localeBible(locale)` and the loaders' `translation` argument
  (`readPassage(ref, "RV1909")`).
- **Staying in step.** `src/i18n/locks/<locale>.json` records the English
  each translated line came from. When the English changes, the translations
  test lists every line to update; `npm run i18n:lock -- <locale>` records
  them once updated. `src/i18n/status.ts` works out each surface's status from
  the same files, for `npm run i18n` and the Translations page.
- **Choosing a language.** The language menu (`LanguageMenu`) sits in the
  site's navigation and every study's top bar. It lists every language; those
  the page is in lead there, keeping the hash, and the rest say they aren't
  translated yet.
- **`<html lang>`.** One root layout prerenders `lang="en"`. The boot script
  sets the page's language before the first paint, `LocaleRoute` keeps it
  right on client-side navigation, and `src/app/es/layout.tsx` marks the
  content `lang="es"` for anything that reads the HTML without scripts.
- **Offline and phones.** The offline copy keeps each kept page in every
  language it is translated into, and the phone pages include their
  translations.

## Printouts

Every study gets a printout, in English: the study set on pages to print and
study beside the Bible, made after the study as a piece of work of its own.
The full guide is [PRINTING.md](PRINTING.md).

- **Addresses.** `/studies/<slug>/print` for each printout, `/printouts` for all
  of them in book order (the order of the index), with where each stands.
- **The kit.** `src/components/print`: `PrintDocument` measures a printout's
  blocks in the browser once the fonts are in and sets them into pages of one
  type area (170 × 236 mm) that fits Letter and A4 alike; `parts.tsx`,
  `PrintCover` and `PrintBackPage` give every printout the same type, cover and
  colophon, so printed together they make one book. Each printout is a server
  component in `src/studies/<slug>/print/` built from the study's own data.
- **Staying in step.** `PRINTOUTS` (`src/print/printouts.ts`) records the day
  each printout was made; `src/print/status.ts` compares it with the study's
  `updated` date, for `npm run printouts`, the Printouts page and the tests.
- **On phones.** Printouts and the Printouts page are phone pages: the pages
  scale to the screen, so a phone can print one or save it as a PDF.

## Budgets

- Hub: under 170 KB of compressed JavaScript before interaction, measured as
  below; largest paint under 2 s on desktop broadband.
- A study: under 250 KB of its own JavaScript; data fetched lazily and cached by
  the CDN.
- The offline copy: every visitor's device saves the whole site once, in the
  background after the first page loads. While it stays near today's 2 MB,
  every live study is kept. A study with a large dataset of its own (a map's
  tiles) should be saved when it is first opened instead of with the rest.
- 60 fps for hover, touch, pan and zoom, on an iPad as on a computer. Above
  ~2,000 marks, draw to canvas.
- Ambient motion costs nothing when no one is looking: the cover's light stops
  when the figure is off screen or the tab is hidden, holds while a book is in
  focus, runs at most about 60 frames a second, and asks the browser for the
  low-power GPU.
- Every visual has a keyboard path, a touch path, visible focus, a reduced-motion
  version, and a text alternative (a list, table or summary of what it shows).

### Measuring the hub

Build, then add up the gzipped size of every script the hub makes a browser
load (KB here is 1,024 bytes):

```bash
npm run build
grep -oE '<script src="/_next/static/chunks/[^"]+\.js"[^>]*>' .next/server/app/index.html \
  | grep -v noModule | grep -oE '/_next/static/chunks/[^"]+\.js' | sort -u \
  | while read -r chunk; do gzip -9 -c ".next${chunk#/_next}" | wc -c; done \
  | awk '{ total += $1 } END { print total }'
```

Two things are left out on purpose:

- **The `noModule` polyfill bundle** (38.5 KB), which Next.js adds to every page
  for browsers without JavaScript modules. Browsers with modules, which is every
  browser that can run this site, skip it without downloading it. Counting it
  would put 170 KB out of reach for any page: an empty Next.js 16.4 page with one
  link and our error boundary comes to 177.6 KB with it and 139.1 KB without.
- **Code fetched once the page is interactive**: the ⌘K palette, which loads the
  first time it opens, and the code of studies whose links are on screen, which
  Next.js prefetches at low priority so they open instantly. Prefetched code
  counts against that study's budget.

Those 139.1 KB are Next.js and React, which leaves the hub about 31 KB for its
own code. In November 2026 it used 18 KB, for 156.7 KB in all, about 4 KB of it
the cover's light and 2 KB the carousel; before the ⌘K palette and
tailwind-merge were taken out of the first load, it was 183.8 KB.
To keep it there:

- Render on the server whatever doesn't respond to the visitor. A Client
  Component brings everything it imports into the page's JavaScript, so keep the
  `"use client"` part small and pass server-rendered children into it, as
  `SearchButton` does. lucide-react icons are Client Components even when a
  Server Component renders them.
- Load on first use whatever the first paint doesn't need. Each page ships only a
  small launcher for the ⌘K palette; never import
  `src/components/command/CommandDialog.tsx` (cmdk, Radix Dialog, the registry,
  the reference parser) statically.
- In the hub's Client Components, join classes with `clsx` unless they really
  need merging: `cn` brings in tailwind-merge (about 9 KB).
- `npx next analyze` shows what each chunk holds and which import pulled it in.

## Content and licences

| Content | Source | Licence | Status |
|---|---|---|---|
| King James Version (1769 text) | eBible.org | Public domain (Crown patent applies in the UK only) | Installed |
| Reina-Valera 1909 (Spanish) | eBible.org | Public domain | Installed |
| Cross references (~340,000) | OpenBible.info | CC BY | Installed |
| Revelation chiasm structure | Chart gathered from unknown internet sources | Maker unknown; readers are asked to tell us | Installed |
| Bible places, coordinates | OpenBible.info Bible geocoding | CC BY | Next |
| Strong's numbers and lexicon | Public domain originals (via Open Scriptures) | Public domain / CC BY-SA for the digitisation | Later |
| Hebrew and Greek texts | OSHB (Hebrew), SBLGNT (Greek) | CC BY 4.0 | Later |
| Modern English (optional) | Berean Standard Bible, World English Bible | Public domain | Later |
| Basemap | Protomaps (OpenStreetMap data) | ODbL | Next |

Every dataset gets a note in `docs/data/` and an on-screen credit wherever it appears.

## Roadmap

1. **Now:** the hub (the index), layouts for desk and iPad with a gate for
   phones, offline reading from the home screen, the KJV and its cross
   references installed as data, and the first study: Revelation's mirror.
2. **Next:** one study at a time, chosen by the project owner. Candidates: the
   KJV reader (data and library are ready), the cross-reference atlas, the maps
   foundation (MapLibre, places, Paul's journeys), the kings timeline, the word
   explorer. Also Playwright in CI and Vercel Analytics.
3. **Later:** accounts for bookmarks, notes and progress (an auth provider plus
   Postgres from the Vercel Marketplace); an editor-friendly CMS if non-developers
   write studies (MDX in the repo until then); an "ask about this passage" helper
   that answers only from the KJV and the study's data, with citations.
4. **After that:** original-language interlinears, more translations, and each
   page and study in Spanish (and other languages as contributors offer them),
   one at a time. Once the reader exists, a choice to keep the whole KJV (about
   5 MB) on the device for reading offline.

## Decisions

- **Static over server-rendered.** The content is the same for everyone. Static is
  faster, cheaper and has nothing to break at 3 a.m.
- **Data committed to the repo.** Builds are reproducible and don't depend on
  third-party uptime. Pipelines can be rerun at any time.
- **Hash state over search params.** Search params would force request-time
  rendering in this Next.js version; the hash never leaves the browser.
- **Radix over shadcn.** We want accessibility primitives, not a starting look.
- **Registry dates over git history.** The carousel's order comes from `released` and
  `updated` in the registry, not from commit dates: builds stay reproducible (CI and
  Vercel clone shallowly), and a typo fix doesn't count as news.
- **A hand-written service worker over Workbox or Serwist.** The site is
  static and its needs are small: keep a few pages and what they load. One file
  of about 400 lines, much of it comments, with no build step and tested in
  `sw.test.ts`, is easier to read and to trust than a plugin tied to the bundler, and it finds the files to keep
  in the pages themselves instead of in a build manifest.
- **Network first for pages.** Online, a reader always gets the current
  deploy; the saved copy is for when there is no connection, or none worth
  waiting 3 s for. Serving the copy first would be faster on a good
  connection but would show the previous deploy until the next visit.
- **One root layout for every language, over one per language.** A root
  layout per language (route groups) would prerender the right `<html lang>`,
  but needs the experimental `global-not-found` for the 404 page and turns
  every move between languages into a full reload; a top-level `[locale]`
  segment would render unknown addresses on demand instead of from the CDN.
  So `/es/…` routes sit under the one layout, and the boot script sets `lang`
  before the first paint, as it already sorts the device.
- **Translations checked against the English they came from.** A translation
  records each English line it translated (`src/i18n/locks/`), and the tests
  fail when one changes. A change to a translated page then carries into every
  language in the same piece of work, instead of drifting until someone
  notices. New pages and studies don't wait for translations at all.
- **The Reina-Valera 1909 over the 1960.** The 1960 is under copyright; the
  1909 is public domain, like the KJV, and its direct predecessor.
- **MapLibre over Mapbox or Cesium.** No keys or metered billing; Cesium's globe
  and terrain are more than a Bible atlas needs.
