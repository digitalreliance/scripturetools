# Design system

Scripture Tools is a set of precise instruments for studying the Bible, presented the
way a technology company presents its products: crisp, fast, keyboard-friendly.
What keeps it from looking like every other dark SaaS page is that its devices
come from the printed Bible itself.

## Principles

1. **Color belongs to Scripture Tools.** Chrome is leather, paper and ink. Hue appears
   only where it encodes data (canon sections, chiasm levels, map regions) or a
   study's own identity. Never as decoration, never as a gradient wash.
2. **The book is the interface.** Borrow devices from printed Bibles and make each
   one do a job: the cover (hero), the contents page (index), the thumb index
   (category navigation), running heads (study top bars), red letters, italic
   supplied words, LORD in small capitals.
3. **Instruments, not cards.** Each study is a pro tool with its own palette and the
   same frame: top bar, outline, canvas, inspector, status bar (`StudyShell`).
4. **One moment of motion per screen.** On the hub's cover it is the
   cross-reference arcs weaving in, then light reading through them, Genesis to
   Revelation, in a slow seamless loop; on its pages, the carousel presenting
   the newest studies, each with a short demo of what it does. Both yield to the
   reader: they hold under the pointer or keyboard focus and rest off screen.
   Everything else moves only in answer to the user. Respect
   `prefers-reduced-motion` everywhere.
5. **Two keystrokes to anything.** `⌘K` finds studies, books and verse references.
6. **Show the source.** Every dataset credits its origin and licence where it is
   shown. When the maker is unknown, the credit says so and asks readers to
   tell us (`CreditRequest`); no study says the project owner supplied it.
   Numbers are computed from the installed KJV, not typed in.

## Color

### Hub

| Token | Hex | Use |
|---|---|---|
| `cover` | `#141210` | Hero background: black calfskin, warm, never pure black |
| `cover-raised` | `#1E1B18` | Raised surfaces on the cover |
| `cover-ink` | `#F2EEE6` | Text on the cover |
| `cover-muted` | `#A39C90` | Secondary text on the cover (6.7:1) |
| `paper` | `#F6F5F1` | India paper: page background below the cover |
| `paper-raised` | `#FCFBF8` | Plates and panels on paper |
| `paper-sunk` | `#ECEAE4` | Wells, hovered rows |
| `paper-line` | `#DCD9D1` | Hairlines on paper |
| `ink` | `#1C1A17` | Text on paper |
| `ink-muted` | `#5F5A52` | Secondary text on paper (6.4:1) |
| `rubric` | `#B3261E` | Rubrication red: words of Christ, and nothing decorative |

### Canon sections (data colours)

Named after manuscript pigments. All sit near luminance 0.2 so they hold at
least 3:1 against both `cover` and `paper`. Validate any new data palette with
the `dataviz` skill.

| Section | Pigment | Hex |
|---|---|---|
| Law (Genesis–Deuteronomy) | Vermilion | `#E2553A` |
| History (Joshua–Esther) | Orpiment | `#B07714` |
| Poetry & Wisdom (Job–Song) | Malachite | `#3C9A5F` |
| Prophets (Isaiah–Malachi) | Verdigris | `#2B93A0` |
| Gospels & Acts | Madder | `#D24A72` |
| Epistles (Romans–Jude) | Ultramarine | `#4A63D9` |
| Revelation | Tyrian | `#9A4FC4` |

### Study palettes

Each study declares a palette in `src/studies/registry.ts`
(`canvas, chrome, raised, line, ink, muted, accent, onAccent, scheme`).
`StudyShell` exposes it as CSS variables and Tailwind colours:
`bg-s-canvas`, `bg-s-chrome`, `bg-s-raised`, `border-s-line`, `text-s-ink`,
`text-s-muted`, `bg-s-accent`, `text-s-on-accent`.

## Type

Two families, clearly distinct.

- **Archivo** (variable weight 100–900, width 62–125): all UI and display type.
  Headlines run wide (`font-stretch` 112–125%) at medium weight for an engineered
  look; dense data labels run semi-condensed (87.5%) with tabular figures instead
  of a monospace face.
- **Libre Baskerville** (400–700, italic): all Scripture text. Baskerville set the
  famous 1763 Cambridge Bible; the KJV text we use is the 1769 standard of the same
  era. Serif body text gets more leading than sans (18/30).

Scale (Bringhurst's classic scale): 12, 13, 14, 16, 18, 21, 24, 36, 48, 72, 96.
Sentence case everywhere. No all-caps labels, no tracked-out eyebrows, no
single accented word inside a headline, no `→` glued to button text, no
`A · B · C` meta strings — lay metadata out as labelled values.

## Layout

- **Desk and iPad.** Designed at 1440, and built to work on a computer or a
  tablet, from a 500 px window (half an iPad in Split View) up, by mouse,
  trackpad, keyboard, pencil or finger. Phones can browse the index; a study
  shows them the device gate, then an optional scaled desktop preview. See
  **Desk and iPad** below.
- Hub: the **cover** (dark hero with the cross-reference arcs) opens onto the
  **pages** (paper). The contents of the pages are navigated by a **thumb index**
  fixed to the right edge: one tab per category, the current one pulled out.
- The cover's **navigation** (`SiteNav`, shared by the index and the About,
  Sources and Translations pages) is one row of 36 px controls on the control
  radius, every item on one centre line: the wordmark (home), then Studies,
  **About** and **Contribute**, a hairline, Search, and the **language menu**
  (the page's language by name, with the translate mark; only the mark under
  1024 px). The page the reader is on is marked
  in ink with a hairline under it. Off the index, Studies leads back to the
  contents there. Sources has no place in the bar: the footer, the About
  page and the search palette lead to `/sources`. Contribute is the same
  menu every study has, with GitHub's mark; on the hub it is about the whole
  project and opens by saying plainly that the project is free and open
  source. It is never filled or coloured: the cover's one filled button is
  the hero's call to action.
- Live studies appear as large **plates** (a live preview in the study's own
  palette). Planned studies appear as compact contents rows. Hierarchy comes from
  status, not from identical cards.
- The pages end with the hub's only footer, one quiet row: the wordmark (back to the cover), All studies,
  About, Sources (`/sources`, every credit), Translations (`/translations`), Printouts
  (`/printouts`), Contribute, Report a mistake, then X and GitHub, the copyright and *Soli Deo Gloria* (linked to Psalm 115:1, the verse
  in the page's Bible as its title). In a window too narrow for one row, X, GitHub and the copyright
  wrap to a second row, right-aligned; below 1024 px the links wrap too, each whole; links never
  break mid-phrase. The About page ends with the
  same footer. Studies have no footer; their way in is the Contribute menu.
- Under the cover, a **carousel** presents the newest live studies (up to
  `SITE.recentStudyCount`, five; most recently released or updated first) one
  plate at a time. Each plate plays its demo as it arrives. A row of tabs
  beneath names every study in it, the current one's hairline filling as its
  time runs, with a pause button first. With a single study there are no tabs
  and nothing rotates.
- 8 px grid. Radii follow hierarchy: plates 16, panels 10, controls 8, tags 5.
  Shadows only on things that truly float (menus, the command palette, popovers).

## The About page

`/about` tells the README's story (what the project is, its principles, how
it is built, how to help, its sources, its dedication) as one long scroll,
in the hub's leather and paper. It is the one page where scrolling is the
choreography, so the reader sets every pace.

- **The opening** is pinned in a cover-like frame while every verse of the
  KJV, one mark each, takes shape: set once on arrival (Genesis to
  Revelation, a white-hot front cooling to each book's pigment), then, as the
  reader scrolls, the 31,102 verses, the 66 books set like words in justified
  lines of type, the 1,189 chapters hanging from one line, and the cover's
  cross-reference arcs rising over them. Captions cross-fade with their counts
  running up; a rail of buttons beneath jumps to each stage, and the colour key
  names the canon groups. Every number is computed from the data.
- **Sections** follow, each numbered and opened like a chapter: a hairline
  with its number, a title whose words rise from behind their line, a lede.
  Prose and Scripture worth reading slowly come up to full ink word by word as
  they are reached. The three commitments are plates that stack as the reader
  scrolls (sticky only on a window at least 1024 × 720).
- A **running head** takes over once the navigation scrolls away: the
  section's name, that section's leather or paper, a hairline filling with the
  reader's progress, and a Sections menu.
- Under reduced motion, or without scripts, nothing pins or moves: the
  opening shows its four counts above the finished figure, and everything
  else is simply in place.
- **Sources** is the About page's short table (the code and the Bible text)
  and a pointer to `/sources`. Every study's sources and licences live on
  that page, grouped by category, built from each study's `sources` and
  `credits` in the registry. A study credits what it uses there; the About
  page never lists them, so it stays the same length as studies are added.
  A credit with no licence says so ("Licence not yet stated") rather than
  guessing.
- Sections live in `src/components/about/sections.ts`. To add one, write a
  component in `sections/` from the kit (`kit.tsx`, `motion.tsx`) and add a
  line to the list; the page, running head and menu number and name it.

## Desk and iPad

Scripture Tools is made for the two places people study at length: a desk and
an iPad. Every page, and every study from now on, works on both. On a phone,
the index works too, so anyone can see what is here; the studies show a phone
the device gate instead (below).

### Who gets what

A blocking script in `<head>` (`DeviceBootScript`) sorts the device before
the first paint, by its screen rather than its window, so turning it or
splitting the screen never changes the answer:

| Device | Rule | Gets |
|---|---|---|
| Computer | anything with a fine pointer (touchscreen laptops included) | the app |
| Tablet | touch-first, shorter screen side at least `SITE.minTabletWidth` (600 px) | the app, tuned for touch (`html[data-device="tablet"]`) |
| Phone | touch-first, shorter side under 600 px, even held sideways | the index, laid out for a phone; on a study, the device gate (`html[data-device="phone"]`) |

Pages a phone can browse are listed in `PHONE_PAGES`
(`src/components/device/phone-pages.ts`); today that is the index, the About,
Sources and Translations pages and the offline page, each in every language
it is translated into. While one is on screen, `<html>` carries
`data-phone-page` (set by the boot script on first load and by `DeviceRoute`
as the reader moves between pages), and the gate stays away. A new page that
works at phone width joins the list; a study never does.

A window narrower than `SITE.minWindowWidth` (500 px: Slide Over, a squeezed
browser) shows the gate's other face on a study, asking for a wider window;
widening it brings everything back as it was. The index fits any width.

### Layout by width

- **1024 px and up** (`SITE.dockedPanelsWidth`; a computer, an iPad on its
  side): the full layout. A study's outline, canvas and inspector sit side by
  side.
- **Under 1024 px** (an iPad held upright): the hub's carousel and contents
  stack, the thumb index slims to its names, and in a study the canvas takes
  the width. The outline slides over it from the left. The inspector sits
  beneath it at a height the reader drags, or drags down to put away, and
  choosing something brings it up. A wide inspector can lay content side by
  side (`@container/inspector`), as Revelation's mirror does with a pair's two
  halves.
- **Under 1024 px**: the navigation's language menu shows only its mark, and
  Search drops its ⌘K hint.
- **Under 768 px**: the navigation leaves out Studies (the cover's "Browse
  studies" and the footer's All studies do its job), and the footer's links
  wrap.
- **Under 720 px**: the thumb index steps aside, and top-bar buttons with a
  `shortLabel` show only their icons.
- **Under 640 px** (a phone, on the index and the other phone pages): one
  column with 20 px gutters. The cover's navigation keeps About and shows
  Contribute, Search and the language menu as icons (under 390 px the
  wordmark drops its mark to make room, and under 360 px About leaves for the
  footer); its two buttons stack full width; under the cross-reference
  figure a colour key names the canon groups, since the bands are too narrow
  to label; study rows use smaller thumbnails; the footer stacks.

### Touch rules (for every study)

1. **Size for a finger.** Under `pointer-coarse:` controls grow from 32 to
   40 px, the top bar from 48 to 56, and list rows to at least 36. The shell's
   parts (`ToolButton`, `Segmented`, `InspectorTabs`, `ShellSearch`) do this
   already; size anything new the same way. Marks in a diagram get an
   invisible hit area of at least ~24 px (`useCoarsePointer` for sizes drawn
   in script).
2. **Hover only previews.** Gate hover handlers with `canHover`
   (`src/lib/pointer.ts`) so a tap selects instead of leaving a preview stuck.
   Nothing may be reachable only by hovering.
3. **Every shortcut has a button.** Keys are a shortcut, never the only way:
   arrow keys have step buttons, `[` and `]` have panel toggles, F has Fold.
   Keyboard hints (`⌘K`, "Press F") hide under `pointer-coarse:`, and hint copy
   says what a finger does instead ("Point at a book" becomes "Touch a book").
4. **Gestures stay simple.** Tap to choose; slide to scrub along a scale
   (`touch-pan-y`, so vertical swipes still scroll the page); drag only a
   visible handle. No long-press-only and no multi-finger-only actions.
5. **Text you read stays selectable; chrome doesn't.** Scripture can be
   selected and copied. Diagram labels and controls are `select-none`, so a
   long press doesn't select them.
6. **Feedback without hover.** Hover styles only apply where hover exists
   (Tailwind's `hover:`), so pressed controls also get an `active:` state.
   Taps never flash grey and never wait for a double-tap.
7. **Check it on both.** Look at every change at 1440×900, iPad landscape
   (1180×820) and iPad upright (820×1180), by touch as well as by mouse.

### The phone gate

On a study, a phone sees the gate. It says what the link opens (the study's
name and summary), then offers to send the link to a tablet or computer (the
system share sheet), copy it, preview the desktop layout scaled to fit, or go
back to browse every study on the index. On a phone held sideways it lays out
in two columns. The preview is remembered, and applies to studies only: the
index always shows a phone its own layout.

### On the home screen

Added to an iPad's home screen, the site opens full screen like an app
(`app/manifest.ts`, `app/apple-icon.tsx`). With no address bar there, each
study's **Share** button is how a view gets passed on.

### Offline

The site saves itself to the device on the first visit, so a study opened
from the home screen works on a plane (see **Offline reading** in
`docs/ARCHITECTURE.md`). Being offline changes as little as possible, and
says so only where it matters:

- **Studies** carry on as they are. While the device has no connection, the
  status bar starts with **Offline** (a crossed-out cloud and the word), and
  the Contribute menu opens with a note that its GitHub links need a
  connection. Nothing is disabled: Share still works offline.
- **The About page** says, under "One frame for every study", that the site
  works offline (and, beside it, how to keep it on an iPad), then one line for
  this device, with a dot like a
  study's status: filled when saved ("Saved on this device today"), hollow
  while saving or when it can't be. Offline, the line says the reader is
  reading the saved copy.
- **A page that isn't saved** leads, offline, to `/offline`: what happened
  ("This page isn't saved on this device"), the address they were opening,
  **Try again** and **Go to the index**, then every page that is kept, each a
  link that opens offline. It is laid out for phones too (`PHONE_PAGES`).

## Studies (micro-apps)

Every study renders inside `StudyShell` (`src/components/shell`):

```
┌────────────────────────────────────────────────────────────────────┐
│ ‹ Index │ Title        [view switch]   [tools]       [find] [action] │ 48
├───────────┬────────────────────────────────────────┬───────────────┤
│ outline   │ canvas                                 │ inspector     │
│ 264       │                                        │ 336           │
├───────────┴────────────────────────────────────────┴───────────────┤
│ status                                                     status │ 28
└────────────────────────────────────────────────────────────────────┘
```

Under 1024 px the same frame rearranges (see **Desk and iPad**): the outline
slides over the canvas and the inspector moves beneath it.

The top bar always ends with the **language menu**, **About** (when the study
passes one; see below), **Share**, **Print** (once the study has a printout;
see **Printouts** below) and **Contribute**, before the inspector toggle. The language menu names the study's language (only its mark under
1024 px) and lists every language: the ones the study is translated into lead
there, on the same view; the others say "Not translated yet". Share sends a link to the exact view, hash included: the
share sheet under a finger, the clipboard elsewhere. **Contribute** is
rendered by `StudyShell` from the study's `slug`. It offers to report a mistake or suggest an
improvement (a GitHub issue prefilled with the study and the exact view, hash
included), or read the study's code, then the project on GitHub. The hub's navigation
opens the same menu (`SiteContributeMenu`) for the whole project. Links are built in `src/lib/contribute.ts`
from `SITE.repo`.

Shareable state lives in the URL hash. Every study has a keyboard path through
its main interaction and visible focus, and a touch path through everything
(see the touch rules). Panels collapse with `[` and `]`. Pass the shell the
reader's current choice as `selection`, so that under 1024 px choosing
something brings up the inspector.

### A study's About

Every study tells its own story in an **About** sheet: what it is, and above
all why it is worth a reader's time. It opens from the top bar's About
button (and from anywhere the study points to it, such as a welcome card's
"More insight"), over the study, so there is room to read. The study passes
`about` to `StudyShell` and writes its sections with the parts in
`src/components/shell/about.tsx`; the shell does the rest:

- **The hero:** the study's own illustration (rendered on the server and
  passed in, playing its demo once as the sheet opens), "About this study",
  the title, a one- or two-sentence lede saying what it is, and a few
  labelled facts.
- **The sections,** each with a heading, beside a contents list that marks
  the one being read (where the sheet is 896 px or wider). Jumping there
  never touches the URL hash.
- **The closing row:** report a mistake or suggest an improvement, with the
  exact view the reader came from.

Write the sections in this order, leaving out any the study has no use for:

| Section | What it holds |
|---|---|
| What it is | The idea the study shows, explained once, with a drawing if one helps (`AboutLead`, `AboutFigure`, `AboutProse`) |
| Why it matters | A lead that tells the reader's story (the problem the study solves for them), then three or four things it lets them do (`AboutPoints`) |
| How to read it | Each view or tool, as cards that open it (`AboutActions`), and any legend |
| Where to start | Two to four places worth opening first, each a card that goes there |
| How it is made | How the numbers are counted, with the key ones set large (`AboutNumbers`) |
| Where it differs | Where a source and the KJV disagree, and how the study reads it (`AboutTable`) |
| Keep in mind | What comes from outside the text and how far it reaches (`AboutCallout`) |
| Sources | Every source, with its licence (`AboutSources`) |
| Shortcuts | Every key, beside what it does (`AboutShortcuts`) |

"Why it matters" is about the reader, never about a doctrine: what they can
see, check or do with the study that they couldn't easily do with the page
alone. Quote Scripture only in exact KJV words, set with `AboutQuote` (words
of Christ in red), and keep the quotations in the study's data with a test
that finds each in its verse. Every number in an About is computed, like
everywhere else. Every card or button that acts on the study closes the sheet
first. Keys pressed inside the sheet stay there: Space and the arrows scroll
it, and the study's own shortcuts wait until it closes.

### A study's welcome card

A study that has a **welcome card** shows it every time the study is launched,
whether or not the reader has been there before: never remember a dismissal in
`localStorage` or anywhere else. Closing it, pressing Escape or choosing one of
its actions puts it away for that visit only. Give it a **More insight** button
that opens the study's About, and a way back to the card from the About.

## Languages

The site is written in English and translated page by page
(`docs/TRANSLATING.md`). A reader in another language should always know what
they are reading and never be stranded:

- **The language menu**, in the navigation and every study's top bar, names
  each language in itself ("English", "Español"), the page's language ticked.
  A language the page isn't in yet stays listed, dimmed, with "Not translated
  yet"; the menu ends with the way to the Translations page.
- **"In English".** Where a page in another language offers a study or page
  that isn't translated yet, it says so before the reader goes: a quiet tag on
  paper ("En inglés", `InEnglishTag`), or on the cover's filled button. The
  study keeps its English name in the contents until it is translated. Links
  to English pages carry `hrefLang="en"`.
- **Words, not just strings.** Numbers, dates, book names and references
  follow the language (31.102; 25 de noviembre de 2026; Salmo 115:1), and
  every verse comes from that language's Bible. Spanish runs about a fifth
  longer than English: let labels wrap between items, never inside one, and
  check every translated page at the usual sizes.
- **The Translations page** (`/translations`, and in every language it is
  translated into) is a table of every part of the site against every
  language. Its marks use ink, not colour: a filled dot when translated, a
  ring when the English changed after translation ("Needs an update"), a half
  dot when partly translated, a hollow dot when not started, a muted dot for
  the English source. A translated cell links to that page in that language.
  On a phone the English column, the same in every row, steps aside. Below
  the table: the Bible each language quotes, how translation works, and how to
  help.

## Printouts

Every study has a printout (`docs/PRINTING.md`): the study set on pages, to
print and study beside the Bible. Printed together the printouts make one
book, so they share one design, the site's own carried onto paper:

- **One page.** A type area of 170 × 236 mm on Letter or A4: a running head
  (the study's title on the outer edge, the section on the inner, over an ink
  rule), the text, and a folio (the page number on the outer edge, the
  project's mark on the inner), mirrored left and right as in a book.
- **One cover, one back.** Every printout opens with the same cover (the
  project and category, the title set large, a sentence, the study's picture,
  labelled facts, the contents with page numbers, how to use it beside a
  Bible, the study's address) and ends with the same back page: lines for
  notes, then the colophon with *Soli Deo Gloria* and Psalm 115:1. An even
  number of pages, so each starts on a new sheet when printed on both sides.
- **Type.** Archivo and Libre Baskerville as on screen, set in points: body
  9–9.5 pt, nothing under 6.5 pt. Section openings at 17 pt, wide.
- **Ink.** Black on white; colour only for data, always beside a letter or
  label so it survives a black-and-white printer; shared words underlined,
  not only tinted. Hairlines of 0.2 mm that a home printer keeps. No shadows.
- **Scripture.** Short passages in full, set like the screen's (Baskerville,
  supplied words in italic, words of Christ in red); longer ones pointed to
  by reference, with a box to tick once read and the key words quoted. Never a
  whole book; about 40 pages at most (`docs/PRINTING.md`).
- **For a pencil.** Tick boxes beside what a student reads, a line for notes
  beside each item, pages of ruled lines at the back.
- **On screen** the pages lie on a desk (`paper-sunk`) under a bar: back to
  the study, the page count, Letter or A4, All printouts, and Print, the bar's
  one filled button. The pages scale to the window. A study's top bar offers
  its printout with a printer icon, beside Share.

## Motion

Use `motion` for UI transitions; canvas animation runs on
`requestAnimationFrame`. On the About page, motion is tied to the scroll
(`src/components/about/scroll.ts` gives each tracked element its progress as
`--p`, and styles read `var(--p, 1)` so their final frame is the default):
it moves only as the reader scrolls, holds when they stop, and runs back
when they scroll back. Durations: 120 ms for hover/press, 200–280 ms for
panels and popovers, up to 2.4 s for an orchestrated moment.
Ease-out for entrances, ease-in-out for moves. Under reduced motion, render the
final frame.

The cover's light is the one thing that keeps moving, and it follows the same
rules as the data: it is the arcs' own pigment, never a wash laid over them. A
front reads from Genesis to Revelation every 18 s. As it reaches the earlier
chapter of each link, light runs along the arc to the later chapter, at
300 px/s, with a white-hot head, a tail in the arc's colour, and an afterglow
that settles in about 2 s. The resting arcs dim to 80% to give it room. The
strongest links carry the most light; weak links only glow. Each arc starts a
little early or late and runs a little fast or slow, so the heads never march
in step. Pointing at a book fades the light out in 200 ms and holds it in
place until the pointer leaves. It never runs under reduced motion or without
WebGL2; the woven figure then simply stays still.

The hub carousel holds each study for 8 s: its plate's demo (at most ~6 s; for
Revelation's mirror, the brackets drawing in and then the walk to the centre),
then a rest. The new plate fades in over the old in 500 ms. Rotation runs only
while the carousel is on screen; it holds while the pointer is over it or
keyboard focus is inside it, and the pause button stops it and finishes the
drawing. Under reduced motion it starts stopped and plays no demos. A demo first
plays when the carousel scrolls into view, not on load.

## Writing

Plain, specific, sentence case, active voice. Name things by what they are to a
reader of the Bible, not how they are built. Buttons say what happens: "Open
study", "Copy link", "Show the centre". Errors say what happened and what to do.
