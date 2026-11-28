# Printouts

Every study on Scripture Tools has a **printout**: the study set on pages, made
to be printed and studied beside the Bible. A printout is not a picture of the
screen. It is what a student needs on paper to work through the study with a
Bible open: its pictures redrawn for print, the short passages it turns on
printed in full (longer ones pointed to, to read in that Bible), boxes to tick
and lines to write on.

Printed together, the printouts make **one book**. Every printout shares the
same pages, type, running heads and folios, opens with the same kind of cover
and ends with the same back page, so a student who prints them all, in the
order of the [Printouts page](https://scripturetools.vercel.app/printouts),
has one cohesive book of studies.

This guide is for anyone making a printout, human or AI session. Read
[the text stays as it is](../CONTRIBUTING.md#start-here-the-text-stays-as-it-is)
first: it applies to paper as much as to the screen.

## The rules

1. **A printout follows its study.** A session that builds a study builds the
   study only. When it finishes, it ends its report with the prompt that hands
   the printout to a new session (see [Handing a printout to a new
   session](#handing-a-printout-to-a-new-session)), as it does for each
   translation.
2. **English only.** Printouts are written in English and are not translated.
   The Translations page doesn't list them.
3. **Built from the study's own data.** A printout reads the same data and
   computed numbers as its study, and quotes the King James text only from the
   installed data (`readPassage`, the study's payload), never retyped. Nothing
   is paraphrased, shortened or changed.
4. **A guide to the Bible, not a copy of it.** Short passages in full, longer
   ones by reference, never a whole book, and about 40 pages at most (see
   [How much of the Bible to print](#how-much-of-the-bible-to-print)).
5. **Show, don't teach; name what comes from outside the text.** The same three
   commitments as the site. A printout's words explain how to read the picture,
   never what to believe; every source is credited on its pages, and an unknown
   maker says so (`Gathered from unknown internet sources.`, with
   `CreditRequest`).
6. **No one's name, God's glory.** Each printout names the project it comes
   from, on its cover and the foot of every page, and ends with the project's
   dedication: *Soli Deo Gloria*, Psalm 115:1 read from the KJV data, and the
   line that the work carries no one's name. The back page (`PrintBackPage`)
   does this for every printout; don't write another.
7. **The best version you can make.** Each printout is designed for its study:
   the pages it needs, within the budget, laid out for how a student will use
   it. Take the time a book designer would.

## How it is built

```
src/print/
  printouts.ts           PRINTOUTS: which studies have a printout, and the day each was made
  status.ts              where each printout stands (ready, needs a look, not made yet)
  prompt.ts              the hand-off prompt for a new session
src/components/print/
  PrintDocument.tsx      the document: sets the blocks into pages, the bar with Print and the paper
  paper.ts               the page: Letter or A4, one type area (170 × 236 mm) for both
  paginate.ts            how blocks fall into pages (tested)
  parts.tsx              what a printout is written with: sections, prose, facts, numbers,
                         figures, callouts, lists, tick boxes, ruled lines, short passages of Scripture
  Reference.tsx          PrintReference: a longer passage pointed to, to read in the Bible
  budget.ts              SCRIPTURE_BUDGET: how much Scripture a printout prints in full, and how many pages
  Cover.tsx              PrintCover: the first page of every printout
  BackPage.tsx           PrintBackPage (notes and the colophon) and PrintNotesPage
  PrintoutsPage.tsx      /printouts: every printout, in book order, and where each stands
src/studies/<slug>/print/   one study's printout: its blocks and its pictures for paper
src/app/studies/<slug>/print/page.tsx   its route: /studies/<slug>/print
```

**Pages.** Every page has the same type area, 170 × 236 mm, small enough for
Letter and for A4, so a printout is set into pages once and prints on either;
only the margins change. Inside it: a running head (the study's title on the
outer edge, the section on the inner), the text, and a folio (the page number
on the outer edge, the project's mark on the inner), mirrored on left and right
pages as in a book.

**Blocks.** A printout is a list of blocks: pieces that are never split across
pages, such as a section's opening, one pair of passages, one group of rows in
a table. `PrintDocument` lays every block in one column at the type area's
width, measures each once the fonts have loaded, and fills the pages in order.
A block can start a new page (`breakBefore`) or keep with the block after it
(`keepWithNext`, for a section's opening). Keep each block well under a page;
a block too tall for its page is outlined in red on screen and named in the
console.

**Cover and back.** Every printout opens with `PrintCover`: the project and the
study's category, the title, a sentence on what it shows, its picture, a few
facts, "In this printout" with each section's page, a few lines on using it
beside a Bible, and the study's address. It ends with `PrintBackPage`: lines
for notes, then the colophon. Where the pages would come to an odd number, a
page of ruled lines goes before the back page, so every printout has an even
number of pages and, printed on both sides, starts on a new sheet of the book.

**On screen**, the pages lie on a desk under a bar: back to the study, the page
count, Letter or A4 (remembered for every printout), All printouts, and Print.
The pages scale to the window, so a printout opens on a phone too. **In
print**, only the pages remain.

## How much of the Bible to print

A printout is a guide to studying the Bible, not a copy of it. The student has
a Bible open beside it, so a printout prints what the study needs on the page
in front of them, and points to the rest. Whole books are never printed, and a
single printout never runs to more than about 40 pages.

| Print | When | How |
|---|---|---|
| **In full** | The study is about the passage's own words: set side by side with another, marked up (shared words, a pattern), or counted. And it is short: at most 300 words, about a dozen verses or half an average chapter. Psalm 23 or a stanza of Psalm 119 fits; a chapter doesn't. | `PrintPassage` |
| **By reference** | Anything longer: a chapter, a story, a list (a genealogy, a journey's stops, the tabernacle's measurements). Give the reference, how many verses, a box to tick once read, and the few words that matter, quoted exactly. | `PrintReference` |
| **As a place** | Where the study is about where things are (an index by chapter, a map's stops), the references alone. | a table of references |

For the whole printout, the passages printed in full add up to at most 6,000
words (about 15 of its pages), and the printout to about 40 pages. If a design
would print more, choose: print in full only the passages the study sets side
by side, and point to the rest.

The kit holds the line (`SCRIPTURE_BUDGET`, `src/components/print/budget.ts`):

- `PrintPassage` refuses a passage over 300 words: the build stops and names it.
- `PrintReference` checks its quoted words against the KJV text of the passage.
- `PrintDocument` warns in the browser's console past 40 pages.
- Each printout has a test that adds up what it prints in full against the
  budget, as Revelation's mirror's does
  (`src/studies/revelation-chiasm/print/__tests__/budget.test.ts`).

Revelation's mirror prints both halves of all 51 pairs, because reading them
side by side is the study: 102 passages of at most 5 verses (156 words), 4,072
words in all, about a third of Revelation, in 30 pages. Its index of every
passage by chapter points to the rest of the book by reference.

## Making a printout

Start from the prompt (`npm run printouts -- prompt <slug>`), then:

1. **Know the study.** Use it, read its About and its code. Ask what a student
   would want on the desk beside an open Bible: what to read, in what order,
   what to look for, where to write.
2. **Plan the pages.** Most printouts want something like this, in this order,
   leaving out what the study has no use for:

   | Part | What it holds |
   |---|---|
   | Cover | `PrintCover`, with the study's main picture redrawn for paper |
   | What this study shows | The idea, explained once, with a drawing; how the printout is arranged |
   | The picture | The study's views redrawn for print: static, labelled, readable at print size |
   | At a glance | Every item in one table, with a box to tick as the student reads each in their Bible |
   | In full | Each item with its short passages printed in full (`PrintPassage`), longer ones by reference (`PrintReference`), and a line for notes |
   | How it is made | How the numbers are counted, with the key ones set large (`PrintNumbers`) |
   | Where it differs | Where a source and the KJV disagree |
   | Keep in mind, and sources | What comes from outside the text, and every source with its licence |
   | Index | A way in from the Bible: every item by chapter, by book, by name |
   | Back | `PrintBackPage` |

3. **Write it** in `src/studies/<slug>/print/Printout.tsx`, a server component
   that builds its blocks from the study's data with the parts in
   `src/components/print/parts.tsx` and renders `PrintDocument`. Redraw the
   study's pictures as static SVG in `print/figures.tsx`; the study's own
   drawings can be reused where they read well on paper. Add
   `print/__tests__/budget.test.ts`, adding up the Scripture it prints in full
   against `SCRIPTURE_BUDGET`.
4. **Add the route**, `src/app/studies/<slug>/print/page.tsx`, rendering it
   with `metadata` (its title names the PDF a browser saves).
5. **List it** in `PRINTOUTS` (`src/print/printouts.ts`) with today's date as
   `made`. The study's top bar shows Print, and the Printouts page lists it.
6. **Check every page**, on screen and in print, on Letter and on A4: nothing
   outlined in red, nothing cut off, no page nearly empty that needn't be,
   every running head right, and no more than about 40 pages. Print to PDF
   from the browser and read it at full size. Then `npm test`,
   `npm run typecheck`, `npm run lint`.

### Design rules for paper

- **Sizes are physical.** Write them in points and millimetres (`text-[9pt]`,
  `mt-[4mm]`): they print at exactly that size. Body text 9–9.5 pt, small text
  no less than 7 pt, labels in drawings at least 6.5 pt as printed.
- **Two faces, as on the site.** Archivo for everything but Scripture; Libre
  Baskerville for Scripture, with the translators' supplied words in italic,
  the words of Christ in red and LORD in small capitals (`PrintPassage` does
  this).
- **Ink on white.** Colour only where it carries data (a study's level or
  section colours). Every coloured thing also has a letter, a label or a
  position, so it reads on a black-and-white printer: shared words are
  underlined, not only tinted.
- **Hairlines that print.** Use `printLine` (or `var(--print-line)`) for rules
  at 0.2 mm; ink rules at 0.25–0.35 mm. No shadows, no backgrounds behind text.
- **Something to do.** A student studies with a pencil: tick boxes beside
  items to read, a line or a page for notes, page numbers in the contents.
- **Plain words.** The site's voice ("Writing" in `docs/DESIGN.md`): sentence
  case, specific, no commentary. Quote Scripture only from the data.

## Keeping printouts in step

A printout reads its study's data, so a corrected verse or pair reaches it at
once. What it can't follow on its own is a study that grows: a new view, more
data. When a study's `updated` date (`src/studies/registry.ts`) moves past its
printout's `made` date, the Printouts page and `npm run printouts` mark the
printout **Needs a look** and print the prompt to bring it in step. Whoever
does that goes through the printout, designs what changed, and sets `made` to
the day it is done.

## Handing a printout to a new session

When a session finishes a new study, it ends its final message with the
printout prompt, ready to paste into a new session, after the translation
prompts. `npm run printouts -- prompt <slug>` prints it:

```
Make the printout for the study "Revelation's mirror" (/studies/revelation-chiasm, code in
src/studies/revelation-chiasm). Follow docs/PRINTING.md: in English only, built with the print kit
from the study's own data, every verse quoted exactly from the installed King James text. Make it
the best printed version of this study you can design: work out what a student needs on paper to
study it beside their Bible (its pictures redrawn for print, short passages in full and longer ones
by reference, room to write), take the pages that needs within the guide's budget (never a whole
book, about 40 pages at most), and keep it one piece with the other printouts in the book. Check
every page on screen and in print, on Letter and on A4, so nothing runs off a page, then run npm
test, npm run typecheck and npm run lint.
```

`npm run printouts` lists every live study's printout and prints a prompt for
each that isn't ready.
