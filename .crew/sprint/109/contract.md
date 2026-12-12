# Fd's contract: since your visit (Atlas, sprint 109)

**The outcome.** A visitor who comes back to `/` in a browser where the 3D model plays sees what
the crew replaced since they last looked, not since the key's oldest week: the replay moves only
those planks, the still rims only those, and the sentence says it ("Since your last visit it has
replaced 6 of the 22."). The browser keeps one integer, `theseus:seen`, with no identity and no
request. A first visit, and every page the 3D doesn't run on, is exactly today's.

The milestone is "Rebuilt since you looked" (`ROADMAP.md`, Fd; `.crew/sprint/105/plan.md`, "Fd" and
"The base for a returning visit"; Iris's words, `.crew/sprint/105/direction-iris.md` call 2). The
storage is the Owner's pick on #186, unanswered, so the crew builds its recommendation ("Keep since
you looked"); a "No" later removes Fd whole.

**Size: M.** Pixel builds the chunk's side, Forge the line and the server's one new hook, Probe
writes the checks first, Iris settles the words and reads the build.

## The rule (briefed word for word to Pixel and Probe)

- **`theseus:seen`** (`localStorage`) is the newest merged sprint the visitor was shown on `/`.
- **It is read** by the chunk on `/` only. A value is held when it is an integer that is a merged
  sprint on the page's records (`data-merged`, below). Anything else (absent, garbage, a sprint
  that never merged, newer than the newest merge, older than the first) reads as a first visit:
  today's sentence, set and marks, unchanged.
- **The seats since it** are those whose holder now (`seatPlanks` over every merged sprint) is a
  sprint greater than `seen`. They replay in merge order, as Fb's do, and each seat's leaving plank
  is its holder at `seen` (`seatPlanks` over the merged sprints up to `seen`), or an original where
  it had none. No number ever rides a plank that isn't its own: where that holder isn't drawable,
  the leaving plank goes unnumbered.
- **It is written** once, with the newest merged sprint, when the replay plays to its last ink or the
  marked still shows (Calm, reduced motion, a stalled loft); never before, and never where the
  chunk's replay doesn't run (Off, Save-Data, refused WebGL, no script, `/read`, other routes).
- **One visit reads one base.** Every load of `/` in the same visit (the chunk's existing
  `sessionStorage` flag) shows the words its first load showed; the replay still plays once. How
  the visit's base is kept is Pixel's, session-scoped only; `localStorage` holds `theseus:seen` and
  nothing new beside it.
- **Nothing replaced since** (`seen` is the newest merge): no replay, no rim, and the sentence says
  so in Iris's words.

## The server's one hook (Forge)

The plan wrapper that carries `data-in` and `data-out` also carries **`data-merged`**: every merged
sprint on the records, ascending, in the wrapper's run format (`runs`, "a-b" for a run). The server's
HTML never depends on storage, so B4.20 holds.

## The words (Iris settles, Forge sets, the chunk swaps through `lib/since-visit.ts`)

- **From 1024 (the key's caption):** "Since your last visit it has replaced 6 of the 22.", "… all
  22." past 21, in the same four lines at 1440, 1366 and 1024.
- **Below 1024 (the crew line):** one line at 320 × 568 with the swatch, at most the column Fc's
  sentence used. Iris's 48-character line ("Since your last visit his crew replaced 6 of 22.") or her
  call on a shorter one; "has replaced 19 of 22" at 320 is the line to beat (`.crew/sprint/108/decisions.md` 4, 6).
- **None since:** Iris's words, one line on the phone.
- The swap keeps the swatch, keeps `data-since`, sets `data-count` and `data-total` to the returning
  figures, drops `data-base` and adds `data-seen`. Off and Read as page keep the server's sentence.

## Checks (Probe writes them failing first; `theseus:seen` set by init script)

1. **101 against today's records:** the sentence's count, `data-moment-in` and the rimmed seats all
   equal the oracle (seats whose holder is > 101, by `seatPlanks`), in merge order; only those seats
   move.
2. **79** gives every seat: "all 22" and 22 replayed.
3. **Garbage, an unmerged number, a future value, one below the first merge:** the first visit, as
   today, sentence and `data-moment-in` equal to the server's.
4. **The write:** read mid-replay, `theseus:seen` is unchanged; after the last ink, or on the marked
   still under Calm and reduced motion, it's the newest merge. Off, refused WebGL and `/read` leave
   it as it was.
5. **One visit:** a second load in the same visit replays nothing and shows the first load's words.
6. **None since:** `seen` at the newest merge: no replay, no rim, Iris's words.
7. **CLS 0** through the swap (J7 and W11's method) at 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664
   and 320 × 568; the phone line one line at 320 × 568; every contact link where it was.
8. **B4.20 and the hook:** `/`'s down state still equals the default server's HTML; `data-merged`
   expands to the records' merged sprints.

## Budgets

0 B of script on `/` outside the 3D chunk (B2.10); the chunk within the milestone's 6 KB gzip
(Fb used 1,293 B); `/`'s HTML within E23's pin (re-record with its reason if `data-merged` needs it);
CLS 0; the LCP element still text; at most 8 draws a frame (B3.6). Shard 2 took 27.4 of its 30
minutes on sprint 108: Probe places the new specs and reads the shard times before the label.

## Riders (Lens's nits on #190)

- The 2D beats end holding nothing (laid-in before laid-out, fill backwards), so done is the
  server's drawing pixel for pixel (`app/globals.css`, about line 1145). Pixel.
- `[style*="--i"]` rather than `[style*="--i:"]` (about line 1072). Pixel.

## Out of scope

The 2D drawing's CSS beats for a returning visitor (with WebGL refused or no script the page stays
the first visit's, and nothing is written there); the Log's marks (Quill's Vd); any banner or
consent UI; a reset control.
