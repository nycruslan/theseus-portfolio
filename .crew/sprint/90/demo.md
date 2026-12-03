# The platform, drawn: the milestone's demo (Quill, sprint 90)

**Outcome: one press from a system reaches its facts at every window, and the figures read without
a table. The first screen names a system at 1440 × 900, 1366 × 625 and 390 × 664, but never ahead
of the ship, and at 320 × 568 it names none.** Nothing I read makes `/` say something false, hides a
fact or breaks a page. No console errors, no sideways scroll, and every press lands. So nothing here
reopens Gd's work. What stays weak for the executive is in "What a returning visitor finds weak":
the platform reads as a well-set index with small glyphs, not yet as a drawing that can stand
beside the ship. At the short laptop window its names are its smallest type, and a small phone
shows none of it.

This is the first half of the demo the plan names (`.crew/sprint/86/plan.md`, "Gd (S)"): `/` on
production. The card and `/read` half runs later on Gd's build, under the last heading.

## How I measured

- **Where:** https://theseus-portfolio.vercel.app on 2026-12-03. It serves #169 (sprint 89): the
  revision block read "Crew resting. Sprint 89 merged 3 Dec, 20:20 UTC" on my first load, then
  "90 The drawing in the share card and the page view · drawing now" once this sprint went live, so
  some frames show the pencil and some don't. portfolio.ruslanshulga.com isn't reachable from this
  session.
- **With what:** Playwright 1.64.0's default Chromium headless shell (1248), the suite's browser,
  at deviceScaleFactor 1 with cold contexts, and with touch for the two phone windows. The scripts
  are in the scratchpad, not in git
  (`/tmp/claude-0/-home-user-theseus-portfolio/2e8cef21-626c-521d-8ad7-3c47691e4fa7/scratchpad/`):
  - `home.cjs`: boxes, type sizes and colours for the drawing, the 3D layer, the name, the role,
    the contact links, the key plan, its head, its leads line, each row's title, silhouette and
    callouts, plus the page's width, height and console errors. Results are in `shots/home.json`.
  - `press.cjs`: a frame every ~500 ms for the first 5 s of a cold load, with FCP and the model's
    state. Then the Tab presses from the page's top to the first system. Then a click (a tap on
    phones) on each of the five titles, and what the case study shows in its first window. Results
    are in `shots/press.json`.
  - `below.cjs` and `cases.cjs`: the sections' heights below the sheet, and a picture of Case
    studies.
- **Screenshots** (all in
  `/tmp/claude-0/-home-user-theseus-portfolio/2e8cef21-626c-521d-8ad7-3c47691e4fa7/scratchpad/shots/`):
  - `home-<w>x<h>.png` (first screen) and `home-<w>x<h>-full.png` (the whole page) for 1440x900,
    1366x625, 390x664 and 320x568;
  - `keyplan-<w>x<h>.png`, the key plan cropped;
  - `t-<w>x<h>-00.png` to `-09.png`, the first five seconds;
  - `land-<w>x<h>-<slug>.png`, the 20 landings after a press;
  - `cases-1440x900.png`, `/`'s Case studies. The sticky bar shows mid-section because of how
    Playwright stitches an element screenshot, not on the page.

## The first screen, measured

| | 1440 × 900 | 1366 × 625 | 390 × 664 | 320 × 568 |
|---|---|---|---|---|
| The ship's drawing (and 3D layer) | 1406 × 475 at y 72 | 737 × 249 at y 72 | 390 × 146 at y 66 (3D 224 × 149) | 320 × 146 at y 93 (3D 224 × 149) |
| The key plan | 394 × 388 at (1001, 129), beside the hull | 763 × 168 at (558, 86), two columns beside the hull | 390 × 373 from y 488, after the contact links | from y 600, **below the fold** |
| First system's title | y 193, 17 px | y 119.5, **13 px** (17.5 px tall) | y 549, 16 px | y 679 (below) |
| Systems wholly in view | 5 of 5 | 5 of 5 | 1, plus the second's title (its "~35%" is cut at 664) | 0 |
| Figures (value / label) | 21 px bold / 13 px | 16.9 px / 13 px | 18 px / 13 px | 18 px / 13 px (below) |
| Silhouettes | 88 × 26 | 80 × 23.6 | 80 × 23.6 | 80 × 23.6 |
| The name (h1) | y 567, 104 px | y 341, 101 px | y 228, 60 px | y 255, 60 px |
| Contact links | y 854, ending at 880 | y 580, ending at 607 | y 432, ending at 476 | y 500; GitHub wraps alone to y 544, ending at 588, past the fold |
| Key plan head ("Key plan · Each opens its case study") | shown | **hidden** (CSS, the compact regime) | shown | shown (below) |

The key plan's text is server HTML, so it paints with the first paint (FCP 192–412 ms across the
four). The 3D layer has its canvas by the first sample at 680–918 ms. On desktop it lands and goes
still by 1.5–2.0 s. **On both phones it lofts from about 1.4 s and settles at about 3.3 s**, so the
moving hull takes most of a phone's first five seconds.

## The questions

| The plan asks (`.crew/sprint/86/plan.md`, Gd) | What production showed | Holds? |
|---|---|---|
| Is a system named before the ship is? | **Desktop: beside it, not before it.** At 1440 × 900 the first system's name is at y 193, level with the hull, in the drawing's band. But the hull is 1406 px wide and the key plan 394, so the eye meets the ship first, and the bar's "Theseus" names the ship at the top left. The five names do come before Ruslan's own name (y 567). At 1366 × 625 the key plan (763 px) is wider than the hull (737 px), the best balance of the four windows, but its titles are 13 px, the same size as the labels and smaller than the 16.9 px figures. The figures outrank the names. **Phones: no.** The order is the ship (y 66 / 93), then the name, the role, the bio and the contact links, then the key plan (y 488 / 600). The bio's prose names three systems ("multi-agent orchestration and hybrid retrieval, plus the custom MCP servers") before the key plan does. At 390 × 664 one system and its two figures are wholly in view (549–614). At 320 × 568 none is. In DOM order the title block leads at every width, and the drawing is `aria-hidden`, so a screen reader meets the name first, then the systems. | **Beside, at 1440 and 1366. No, at 390. Absent, at 320.** |
| Are the figures readable without a table? | **Yes.** Each figure sits under its system's name as a value with its label in a line: "Several thousand · Employees using it firm-wide", "~35% · Retrieval precision improvement", "1-2 days vs 1 sprint · Typical feature ship time", "~8 · Product teams routing through". The values are 21 px bold condensed at 1440, 16.9 at 1366 and 18 on phones, and the labels are 13 px in `rgb(85,92,97)` on `rgb(234,241,238)`. No row is a table, and no figure is clipped by its own box at any window. Weak points: "First-pass compliance review · Use case" is set as a figure but isn't one, so the last row reads as a fifth figure with no number. And "a team of 7" in the leads line is the one figure at 13 px. | **Yes** |
| Can a visitor get from a system to its facts in one press? | **Yes, at all four windows, for all five systems** (20 presses, click on desktop, tap on phones). Each lands on `/work/<slug>` at the page's top with no sideways scroll, in 0.13–0.65 s after the press. On landing, the h1 is at y 158 (desktop) or 128 (phones). The first figure is at y 169 beside the summary on desktop, and between y 388 and 543 on phones. **At 320 × 568 the first figure is cut by the fold** on two studies: orchestration's "~55%" at 542 has its label at 582, and document AI's label is at 572. **The plate, the drawing the press "opens", is out of view on phones** (it starts at y 656–893) **and at 1366 × 625** (502–650, at most 123 px showing). Only 1440 × 900 shows its top (507–656). By keyboard the first system is the 16th Tab stop on desktop and the 15th on phones. | **Yes**: the figures in view; the plate one scroll down below 1440 × 900 |

## What a returning visitor finds weak

None of these is broken. They're listed most-noticed first, for the next plan, and none is Gd's.

1. **The platform is an index, not yet a drawing.** The milestone promised "the AI platform Ruslan
   leads as a drawing beside the ship". At 88 × 26 px (80 × 23.6 below 1440) each silhouette reads
   as a glyph at the row's end, not as a system's shape: `keyplan-1440x900.png`. What reaches the
   executive is five named systems with his figures, well set. That beats the 13 px particulars,
   but the ship is still the only drawing they'd remember from the first screen. The plates that
   carry the drawing's promise are on `/work/*` and in Case studies, 2,076 px down at 1440.
2. **1366 × 625, a common laptop window, sets the system names at 13 px and hides the head.** The
   block opens on "Leads a team of 7…" with no "Key plan" or "Each opens its case study", and the
   names are the smallest type in their rows. Their links are 17.5 px tall (the next target is a row
   away, so the spacing rule still holds).
3. **320 × 568 shows no system and loses GitHub.** The key plan starts 32 px below the fold.
   GitHub wraps alone onto a second line ending at y 588. That's the crew's known gap at this
   window, not new.
4. **On phones the hull lofts for about 2 s** (1.4 to 3.3 s) of the first five, above the name. The
   eye goes to the motion, which is the crew's story, not his.
5. **After the press, the case study leads with a different figure from the key plan:**
   orchestration's key plan puts "Several thousand" first, and its page puts "~55%" first. The order
   is the contract's table (`lib/key-plan.ts`), but a visitor who pressed for one figure meets the
   other first.
6. **`/` is long below the sheet.** Case studies is 1,969 px at 1440 × 900 (+937 over the
   pre-plate 1,032, within Iris's moved G3 budget of +1,150) and 2,837 px at 390 × 664, so Projects
   starts at y 4,045 and 5,902. Each figure now appears twice on `/` (the key plan and its row's plate),
   and "several thousand" a third time in the bio.

Clean at all four windows: 0 console errors, `scrollWidth` equal to the window's width, HTTP 200,
fonts loaded (Sofia Sans, its Extra Condensed and the Figure Tilde face, whose tilde reads as a
tilde in every screenshot).

## The card and `/read` (on Gd's build)

Read on fe2547d (`sprint/90-drawing-shared`) from the build's renders in the scratchpad
(`/tmp/claude-0/-home-user-theseus-portfolio/2e8cef21-626c-521d-8ad7-3c47691e4fa7/scratchpad/`):
`card-final.png` (1200 × 630), `card-final-600.png`, `read-final-screen-{320,390,1440}.png`,
`read-final-print-794.png` and the A4 `read-final-print.pdf` (4 pages, which I rendered to
`quill-pdf/p-1.png` to `p-4.png`). These are the crew's renders in Playwright's Chromium, not a
real messenger's preview or a printer.

- **The card, pasted in a message.** It's all platform, with no ship. "Ruslan Shulga" is set large
  on the left, then "VP Engineering at JPMorgan Chase." and "Leads a team of 7 across AI research,
  backend and platform". The five systems are on the right, each with its silhouette and figures as
  `/` sets them. At 600 px wide, a common preview size, the names and figures still read, but the
  labels drop to about 10 px. The card's own words never say "AI Platform": the role line is the
  bio's first sentence. The preview's title under it does ("Ruslan Shulga — VP Engineering, AI
  Platform", `lib/metadata.ts`). This is the milestone's strongest frame: in one glance it says who
  he is, what he built and at what scale.
- **`/read`, on screen and on paper.** Case studies now gives each system its name, its figures in
  the figure face, and its silhouette on the right, above the unchanged prose. Nothing wraps badly
  at 320. The prose's figures are also on page 1, in the JPMorgan role's summary, so paper names
  the systems with their figures before Case studies does. In the A4 PDF, Case studies starts on
  page 2 and breaks after the gateway. Multimodal document pipelines carries over alone to the top
  of page 3, leaving about a fifth of page 2 blank. The silhouettes print at about 21 mm wide, small
  but crisp.

| The three questions | The card | `/read` |
|---|---|---|
| A system named before the ship? | **Yes.** There's no ship, and the five systems take the right half beside the name. | **Yes.** No ship. On paper, the Work summary names them with figures on page 1. |
| Figures readable without a table? | **Yes** at 1200 and 600 for values, with labels at about 10 px at 600. | **Yes**, on screen at all three widths and in print. |
| A system to its facts in one press? | **No, by design.** The card is one link to `/`, so it's two presses. | **Yes on screen**, since each title links to its case study. **No on paper**, which prints no addresses but the page's own. |

## The milestone's verdict

**"The platform, drawn" delivers its outcome for the hiring executive on a desktop and in a shared
link, and only half of it on a phone.** The ROADMAP's outcome holds in substance: his five systems
and his figures, quoted word for word, sit in `/`'s first screen beside the ship at 1440 × 900 and
1366 × 625, each opens its case study in one press, and the card carries all of it. Before the
milestone, those figures were 13 px rows read last. Two parts of the promise fall short, and I'd
say so plainly rather than tick them:

- **"Sees the platform as a drawing".** In the first screen it's an index with 88 px glyphs. The
  drawings that earn the word are the plates, one press or two screens away. The ship is still the
  only thing on `/` an executive would remember as drawn.
- **Phones.** At 390 × 664 one system is in view, and at 320 × 568 none. The phone first screen
  still leads with the crew's ship and its 2 s loft.

Neither is a defect, and nothing published is false, so the milestone closes with sprint 90. The
next plan should start from these two gaps rather than polish them away: the phone's first screen
for his facts, and a key plan an executive reads as a drawing.
