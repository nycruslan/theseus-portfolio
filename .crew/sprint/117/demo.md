# Sprint 117: Quill's demo of "Rebuilt since you looked" (Fe)

**Verdict: the milestone closes.** Read as a visitor who last looked at Ea (`theseus:seen` 101),
production says "Since your last visit: ▭ 15 of 22 replaced." at all five windows. 15 is exactly
the seats renumbered by merges since Ea's seat table. The things a returning visitor relies on hold
on every read:
- the replay names only those 15;
- every load ends on the played refit or on the rimmed still, with the words shown;
- the key is moved on, so a new session reads "no plank replaced";
- Off, no script and `/read` keep the dated sentence, which agrees with the key;
- CLS is 0 and no contact link moves.

**The gaps are about who sees the rebuild, and what the words do in the first two seconds:**
- **The rebuild never played in real time on a desktop window here:** 9 of 9 cold loads at 1440,
  1366 and 1024 skipped it or cut it short on SwiftShader. Phones played it 5 times in 6.
- **The count changes under the eye:** a returning visitor reads "21 of the 22" for 1.2 to 2.5 s,
  then "15 of 22".
- **A played replay leaves no rim,** so the sentence's swatch then points at nothing.

## How I read it

- **Production:** https://theseus-portfolio.vercel.app, 13 Dec 2026, 21:11 to 21:27 UTC. That is 7
  days and 14 minutes after Ea's merge (05f0c98, 6 Dec 20:57:45 UTC), and after the 20:58 floor.
  - **It serves #198 (sprint 116):** the plan wrapper's `data-merged` is "1-15 17-116"; the foot
    reads "115 sprints merged …"; the foot lead reads "Newest, 116".
  - **The feed was live throughout** (this sprint, 117, in pencil on seat 0.1; the label carried my
    own command descriptions).
- **The browser:** Playwright 1.64's Chromium headless shell, DPR 1, SwiftShader WebGL, a fresh
  context per read.
  - **The returning visitor** is `localStorage["theseus:seen"] = "101"`, seeded once through the
    context's storage state (not an init script, so the page's own write is what a later load
    reads).
  - **Off** is `theseus:motion = off`, reduced motion is Playwright's `reducedMotion: "reduce"`,
    and no script is `javaScriptEnabled: false`.
- **Scripts** are in the session scratchpad (`fe/`):
  - **`read.mjs <mode>`** watches one cold load per window for 14 s in real time. It samples
    `[data-model]`'s `data-state`, `data-moment`, `data-moment-in`, `-out` and `data-marked`, each
    shown `[data-since]` with its hooks, `theseus:seen` and `theseus:base` every 120 ms, and takes
    a screenshot at every change. It also reads layout shifts with a PerformanceObserver, console
    errors, the page's own `/api/crew` answers, the contact links' boxes, scrollWidth, the key's
    rows and the 2D drawing's seat map (`path[data-plank][data-sprint]`). For returning modes it
    then reloads the same tab (same visit) and opens a new tab (new visit) in the same context.
  - **`clock.mjs`** steps the returning replay on Playwright's clock (E19's method) and clips the
    band every 96 ms.
- **Screenshots** are in `.crew/screenshots/117/` (git-ignored), with each read's JSON beside it:
  - `<mode>-<w>x<h>-<ms>.png`, `-end.png`, `-reload.png` and `-newsession.png`, for the modes
    `return`, `first`, `reducereturn`, `offreturn`, `noscript` and `read`;
  - `run2/`: the second returning pass;
  - `clock/`: the clocked frames, with `sheet-1440.png` and `sheet-390.png`;
  - `rt-1440.png`: the band before and after the stalled read at 1440;
  - `rr-phones.png`: the phones' rimmed still at 2x;
  - `phones.png`: the 390 and 320 ends and 390's new visit.

## The numbers: expected against shown

**Expected, from Ea's table.** Ea's table (`.crew/sprint/104/demo.md`) is the ship at merge 101.
The records since are 15 merges, 102 to 116, every one of them merged (`.crew/sprint/102` to
`116/merge.json`). One merge seats one plank in the next seat of `ORDER`, so 15 merges after 101
take 15 different seats. The expected count is **15 of 22**.

Production's 2D seat map against Ea's table, seat by seat:

| Seat | Ea (101) | Now | Seat | Ea (101) | Now |
|---|---|---|---|---|---|
| 0.0 | 88 | **110** | 3.1 | 83 | **105** |
| 0.1 | 95 | 117, pencil (95 under it) | 3.2 | 91 | **113** |
| 0.2 | 101 | 101 | 3.3 | 87 | **109** |
| 1.0 | 89 | **111** | 4.0 | 100 | 100 |
| 1.1 | 92 | **114** | 4.1 | 84 | **106** |
| 1.2 | 82 | **104** | 4.2 | 94 | **116** |
| 1.3 | 99 | 99 | 5.0 | 86 | **108** |
| 2.0 | 96 | 96 | 5.1 | 90 | **112** |
| 2.1 | 81 | **103** | 5.2 | 98 | 98 |
| 2.2 | 85 | **107** | 6.0 | 93 | **115** |
| 3.0 | 97 | 97 | 6.1 | 80 | **102** |

- **16 seats differ:** the 15 by merge, and 0.1, where the live pencil 117 is drawn over 95.
- **The pencil is left out** of every count while live (sprint 109, decision 10). Its seat's merged
  holder, 95, predates 101 anyway, so the expected count is 15 whether the crew is live or down.
- **The page's own replay agrees seat for seat.** `data-moment-in` is "102 … 116" in merge order.
  `data-moment-out` is "80 … 94", which is each seat's holder in Ea's table above.

**Shown, per window** (Full, three cold loads each: two returning, plus the first visit's for the
moment; and reduced motion once):

| Window | Sentence after the swap | Hooks | Swap at (Full / reduced) | Moment in real time, 3 loads | Ends | Phrase box | Contact links' foot | CLS |
|---|---|---|---|---|---|---|---|---|
| 1440 × 900 | "Since your last visit: ▭ 15 of 22 replaced." | `data-count` 15, `data-total` 22, `data-seen` 101, no `data-base` | 2.3 s / 2.1 s | skipped 3 | rimmed still, `data-marked` the 15, 3 of 3 | caption 76 px, 4 lines, y 555 to 631 | 868.2 / 900 | 0 |
| 1366 × 625 | the same | the same | 2.5 s / 2.0 s | skipped 3 | rimmed still, 3 of 3 | 57 px, 3 lines | 598.1 / 625 | 0 |
| 1024 × 768 | the same | the same | 1.9 s / 1.9 s | skipped 2, started and cut 1 | rimmed still, 3 of 3 | 76 px, 4 lines | 751 / 768 | 0 |
| 390 × 664 | the same, on the crew line | the same | 1.6 s / 1.2 s | played 2, skipped 1 | played: no rim, 2; rimmed still, 1 | 18 px, one line, y 570 | 640.9 / 664 | 0 |
| 320 × 568 | the same, on the crew line | the same | 1.4 s / 1.9 s | played 3 | played: no rim, 3 | 18 px, one line, y 434.5 | 549.5 / 568 | 0 |

- **Expected 15, shown 15,** at every window, in Full and reduced motion alike.
- **Swap times** are wall-clock from navigation to the first sample showing the returning words,
  at 120 ms sampling plus screenshot time. Before the swap, every window shows the server's dated
  sentence.
- **Console errors:** none on any load, in any mode.
- **Sideways scroll:** none at any window.
- **The band's top** is y 517 at 1440, 311 at 1366, 457 at 1024, 419 at 390 and 306 at 320.

## The returning replay

**Only the replaced planks move.** On the clock (`clock/sheet-1440.png`, 30 frames, 96 ms apart),
at 1440 frame 0 is the hull rewound to Ea's ship:
- 80, 81, 82, 83, 84 and 85 are lettered on their old seats;
- the six kept planks (96, 97, 98, 99, 100 and 101) and the pencil 117 hold their seats, numbers
  and wash in every frame;
- the 15 lift out in pencil, the hull stands open, and 102 to 116 seat and ink in merge order;
- the last frame has all 22 lettered, with no rim, `done`, and `theseus:seen` 116.

390 shows the same order at a quarter of the size (`clock/sheet-390.png`). N1 checks the same rule
in CI on the rewound hull. My frames are a check by eye, not a pixel map.

**Only 6 of the 15 leaving planks carry a number.** 86 to 94 are no longer on the page, so they
leave unnumbered (sprint 109, decision 6). A visitor who remembers 90 at the stern sees an
unnumbered plank go.

**Where it ends:**
- **A replay played to its last ink** ends on the plain refit, with no rim (sprint 107,
  decision 3). That happened at 390 and 320 in real time, and on the clock.
- **A skipped or cut replay, and reduced motion,** end on the rimmed still. `data-marked` is the
  15, and the sentence is shown. That was 12 of 12 desktop ends (9 in Full, 3 reduced) and every
  phone end that didn't play.

So the milestone's rule held on all 20 returning and first-visit loads: nobody ended without the
change shown, either as motion or as the still.

**In real time on SwiftShader, desktop windows never played the rebuild:**
- 1440 and 1366 skipped it on all three loads; one 1440 first visit skipped it even after its loft
  settled.
- 1024 skipped it twice, and once started and was cut to the still.
- Phones played it 5 times in 6.

This is the same pattern as Ea's read (4 of 5 windows skipped, `.crew/sprint/104/demo.md`). It
says nothing about a real GPU, which is unread.

## The sentence and the key

**A first visit (no storage)** reads "Since 30 Nov it has replaced ▭ 21 of the 22." from 1024. On
phones it reads "Since 30 Nov his crew has replaced 21 of 22." The key reads "Since 7 Dec · 15 of
15", "30 Nov to 6 Dec · 6 of 16" and "Drawing now · 117". 15 + 6 = 21, so the sentence and the key
agree at all five windows. The first visit's replay is the 21 (`data-moment-in` "96 … 116"), and it
writes `theseus:seen` 116 when done.

**On this date the returning count equals the key's first row,** 15 and 15. Ea's newest merge (101,
Sunday 6 Dec 20:57) was the last merge of its week, so the 15 rimmed planks are exactly the wash-0
planks. Here the rims add nothing the wash doesn't already say. A visitor whose base falls
mid-week is the read where the rims carry new information. Probe's fixtures cover that case;
production on this date doesn't.

## Second visit

| Load | 1440 | 1366 | 1024 | 390 | 320 |
|---|---|---|---|---|---|
| Same tab, reload (same visit) | "15 of 22", no replay, `theseus:base` 101 | same | same | same (no rim after a played replay) | same |
| New tab, same browser (new visit) | "no plank replaced." at 1.1 s | at 0.9 s | at 0.9 s | at 0.5 s | at 0.5 s |
| `theseus:seen` after the first load | 116 | 116 | 116 | 116 | 116 |

- **The key advances on every Full and reduced-motion load,** on the played replay or the rimmed
  still, never before (it read 101 in every sample until `done`).
- **The new visit reads "no plank replaced."** with no replay and no rim, the same in reduced
  motion.
- **Before the swap,** the new visit shows the dated "21 of the 22" for 0.5 to 1.1 s.

## Off, no script, `/read`

| Mode, `theseus:seen` 101 | Words at all five windows | `theseus:seen` after | Canvas | Requests to `/api/crew` | Contact links |
|---|---|---|---|---|---|
| Off | the dated "21 of the 22" (phones "… 21 of 22"), on reload and in a new tab too | 101, unchanged | none | 0 | as in Full |
| No script | the dated sentence, the same words | n/a | none | n/a | as in Full |
| `/read` (no storage) | "Since 30 Nov his crew has replaced all 22." (`data-count` 22) | n/a | none | 0 | n/a |

**`/read` and `/` disagree during a run:** "all 22" on `/read`, "21 of the 22" on `/`.
- Both are true. `/` leaves the pencil's seat out, and `/read` draws no pencil.
- 31 merges since 30 Nov (15 + 16 by the key) cover every seat.
- A reader who opens both sees two counts.

## The five-second read, as a returning visitor

**1440 × 900** (`return-1440x900-end.png`):
- The eye goes name, role, lead, then the hull, fully lettered.
- "Since your last visit: ▭ 15 of 22 replaced." is the fourth line of the band's 13 px caption,
  set in ink beside muted text. It is legible, and it's the one place on `/` that speaks to *you*,
  but nothing draws the eye to it.
- The rims are a second inner outline on 15 planks. With the wash already pale on the same 15,
  they read as texture, not as a mark.
- The rebuild, the milestone's event, didn't play here.

**1366 × 625 and 1024 × 768:** the same. The sentence holds the caption's three and four lines, and
everything is in the window.

**390 × 664 and 320 × 568** (`phones.png`): the ship is in the first window (band y 419 and 306).
The line directly under it reads "His AI crew is at work now: Atlas and Quill. / Since your last
visit: ▭ 15 of 22 replaced.", one line each, with every contact link above the fold.
- This is the milestone's best moment: the replay plays where the eye already is.
- It plays unnumbered, though: only 116 and 117 are lettered below 768. A phone visitor sees planks
  swap and a count, but can't tell which planks.

**What would make a returning executive leave:** nothing breaks. The risk is that he doesn't notice:
- on a desk without a fast GPU the rebuild doesn't play;
- the sentence first says 21 and then 15;
- the rimmed still looks like texture.

**The reach today.** The key exists only in browsers that loaded `/` in Full or Calm since Fd
merged (12 Dec 07:06 UTC). A real visitor from Ea's week has no key and reads the dated first
visit. My `seen` of 101 is seeded, as the brief asks. The first real week-later return is
possible from 19 Dec.

## Gaps, ranked by what a visitor would notice

1. **The rebuild isn't seen at a desk without a fast GPU** (Pixel, with Iris on real hardware).
   - 9 of 9 desktop loads skipped or cut it here, while phones played it 5 times in 6.
   - The still and the sentence carry the fact, so the milestone's rule holds, but the event is
     the milestone's title.
   - Read it on a real GPU, Safari and Firefox before claiming it in any plan. If laptops with
     integrated graphics also skip it, the next motion work should play the replay's last beats
     rather than skip to the still.
2. **The count changes under the eye** (Iris and Quill, words; Forge).
   - The server renders the dated "21 of the 22".
   - The chunk swaps to "15 of 22" at the loft's first frame: 1.2 to 2.5 s here, longer on a slow
     network.
   - On a new visit the flip is "21 of the 22" → "no plank replaced." CLS is 0 but the meaning
     shifts. On phones the line sits right under the ship, where the eye is.
   - Options for the next plan:
     - hold the sentence's count back (a neutral form) until the chunk decides, for script-on
       loads only;
     - or accept it, and say in the plan that the first two seconds show the dated count.
   - The rule against script on `/` outside the chunk rules out an inline pre-paint read.
3. **After a played replay the swatch points at nothing** (Iris).
   - The refit ends with no rim (sprint 107, decision 3), but the sentence keeps its ▭.
   - On phones the replay is unnumbered, so afterwards nothing on the hull says which 15 were
     replaced.
   - A visitor who looks back at the hull after the motion has only the count.
4. **The rims read as texture, not a mark** (Iris).
   - They are a 1 to 2 px inner outline: hard to see at 1x on phones (`rr-phones.png`, at 2x), and
     at 1440 on this date doubled by the wash.
   - When 15 of 22 are rimmed, the rimmed set is the hull. The mark is legible only when few seats
     changed.
5. **9 of the 15 leaving planks are unnumbered** (Pixel, sprint 109, decision 6). The rewound hull
   letters 80 to 85 only. A week-later visitor, the milestone's case, sees most of what they saw
   leave without its number.
6. **"No plank replaced." while a plank is being drawn** (Quill and Iris, words, low).
   - A visitor back within a day reads the flattest form beside the live pencil 117 and "at work
     now".
   - It's true, but it's the one moment the crew's work is visibly in progress. The words could
     say so (for example, that 117 is being drawn), within the phone's 51 characters.
7. **`/read` says "all 22" while `/` says "21 of the 22"** during a run (Forge, low). The pencil rule
   applies on `/` only.
8. **The fallback face on cold loads** (Forge, known). The h1 painted in the fallback sans in 2 of
   the 4 end frames I looked at (`return-1440x900-end.png`, `return-320x568-end.png`). Not counted
   by CDP this time.

## What I couldn't verify

- **No real GPU, phone, Safari, Firefox or WebKit.** Every Full read is SwiftShader's.
  - The replay's real-time feel, and whether a laptop plays it, are unread.
  - The clocked frames show the order, not the speed a visitor sees.
- **Two visits genuinely days apart in one browser.** `theseus:seen` was seeded at 101, since
  no browser here kept a key from 6 Dec, and Fd's key didn't exist then.
- **Not rerun:** LCP, axe, script bytes on `/`, forced colours, print, reader fonts at 21 and 24 px,
  and the 1424 × 700 and 1456 × 711 held caption (Fd's left-open items).
- **The phones' rims** were read by eye at 2x, with no pixel measure.
- **Production at rest** wasn't read: the feed was live (117) throughout.
