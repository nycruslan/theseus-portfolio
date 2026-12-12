# Sprint 109 (Fd): the returning visitor's words (Iris)

**One sentence for both places, plus its none form. Each fits the server's box at all five
contract windows for every count from 1 to 21 and "all 22". Measured in the suite's Chromium
(Playwright's default headless shell, 156.0.8078.4, revision 1248) by setting the words, in the DOM
below, into production's live `[data-since]`.**

## The words

| Case | Exact text, from 1024 (key's caption) and below 1024 (crew line) |
|---|---|
| Replaced some | `Since your last visit: ▭ 6 of 22 replaced.` |
| Replaced every seat (22) | `Since your last visit: ▭ all 22 replaced.` |
| None since (`seen` is the newest merge) | `Since your last visit: no plank replaced.` |

`▭` is the 18 × 11 swatch. There's no swatch in the none form: nothing rims, so it would be a legend
for nothing. Three changes from the canvas: the colon form, no "it has", no "the".

**The DOM (one shape, both places):**

```html
Since <span class="whitespace-nowrap">your last visit</span>: <span class="whitespace-nowrap"><span aria-hidden="true" class="since-swatch"></span>6 of 22</span> replaced.
Since <span class="whitespace-nowrap">your last visit</span>: <span class="whitespace-nowrap">no plank</span> replaced.
```

`your last visit` holds together the way the date does, so the 1366 caption breaks "Since |
your last visit:", never "Since your | last visit:". `no plank` holds together the way the count does.
The hooks follow the contract: `data-count` = the count (0 for none), `data-total` = 22, `data-seen`,
and no `data-base`.

## What I measured

**Key's caption** (the paragraph's height, server sentence → returning, all counts and none):

| Window | Caption | Server ("Since 30 Nov it has replaced 21 of the 22.") | Returning, 1 to 21 and all | None |
|---|---|---|---|---|
| 1440 × 900 | 200 px | 76 px, 4 lines | 76 px | 76 px |
| 1366 × 625 | 232 px | 57 px, **3 lines** | 57 px | 57 px |
| 1024 × 768 | 200 px | 76 px, 4 lines | 76 px | 76 px |

At 1366 × 625 the caption sets three lines, not four. The contract's "same four lines" holds at
1440 and 1024 only, and Forge found the same.

The breaks at 1440 and 1024 are "…its / sprint. Since your last visit: / ▭ 19 of 22 replaced.".
At 1366 the line can break either way and the sentence still sets three lines:
- "…sprint. Since / your last visit: ▭ 19 of 22 replaced." runs about 210 of 232 px;
- without the nowrap, "…Since your / last visit: ▭ 19 of 22 replaced." runs 182 px.

**Crew line at 320 × 568** (288 px column, one line throughout):

| Text | Width |
|---|---|
| First visit's "Since 30 Nov his crew has replaced 19 of 22." | 277 px |
| First visit, widest form ("30 May", "88 of 22") | 280 px |
| **Returning, widest count (10 to 21)** | **245 px** (43 px spare, 32 px narrower than the line to beat) |
| Returning, "all 22" | 228 px |
| **None** | **223 px** |

At 390 × 664 the same widths hold in a 358 px column. Both forms are 18 px tall (one line) at 320
and at 390.

## Why these, and what I turned down

- **"Since your last visit it has replaced 6 of 22."** (my canvas's verb form, without "the"):
  - It's 278 px at 320, which ties the first visit's line and doesn't beat it.
  - In the key at 1366 × 625 its second line, "…sprint. Since your", is 232.0 of 232 px. It fits by
    0 px. One px less of caption gives it four lines.
  - The sweep agrees: at captions of 226 to 231 px it sets four lines where the server sets three.
    1312 × 660 has a 230 px caption, so a real window would shift.
- **"…it has replaced 6 of the 22."** (the canvas, as written): four lines at 1366 × 625 for every
  two-digit count. Forge measured the same.
- **"Since your visit…"** (Forge's fit): the visitor is on a visit now, so "your visit" can be read
  as this one. "Last" is the word that makes it mean the previous one.
- **"…his crew replaced…":** "Since" with a point in time takes the perfect (sprint 108, my call C).
- **"Replaced since your last visit: ▭ 6 of 22."** It ends on the tally, like the key's rows, but:
  - it splits "last / visit" at 1440;
  - at 1366 it fits only while "Replaced" stays on line 2 (7 px spare);
  - at captions of 217 to 224 px it sets more lines than the server's "all 22" form, and the box
    can't be held against growth.
- **None, "No plank has been replaced since your last visit."** It fits (275 px at 320; 4/3/4 lines).
  But it's a different shape from the count form, and it's passive.
- **None, "Every plank is as you left it."** I liked it best, but it's false while the crew is
  live: the pencil seat is new since the visit.
- **None, with "yet"** ("no plank replaced yet"): the first sentence already says a plank a
  sprint, so "yet" adds a promise the sentence doesn't need.

**Why the colon form.** It keeps the first visit's opening word, "Since", where it was, and the
key's own grammar ("Aboard, by the week laid:"). The returning count and the none case share one
template, so a visitor reads the same frame whether six planks changed or none did. The legend
stands right before the count, as it does in the first visit's sentence.

## For Forge (and Probe)

1. **Hold the caption paragraph's height at the swap.** At most windows the returning sentence
   sets exactly the server's lines. It never sets more lines than any first-visit form, but at
   a few in-between windows it sets fewer:
   - At 1424 × 700 (caption 222 px) and 1456 × 711 (219 px), the server's "21 of the 22" is four
     lines (76 px) and the returning sentence is three (57 px).
   - The key's head and rows would then rise 19 px.
   - Setting the paragraph's `min-height` to its measured height just before the swap keeps CLS 0
     there and costs nothing at the five contract windows, where the heights already match.
   - Your call. None of the five checked windows needs it.
2. **No swatch in the none form**, and Probe's check 6 should expect none. M5 asserts the swatch on
   the server's sentence and is unaffected.
3. **The canvas wording is superseded** for Fd: the canvas has "it has replaced 6 of the 22".

How it was measured: Playwright scripts in my scratchpad set each wording into the shown
`[data-since]` of https://theseus-portfolio.vercel.app at each window (deviceScaleFactor 1). They
read the paragraph's height and the sentence's right edge, and swept the key caption's content width
from 200 to 232 px in 1 px steps. A window sweep (1280 to 1920 wide by 560 to 711 tall) found the
in-between captions above.
