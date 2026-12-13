# Sprint 116 decisions

## 1. Why this run plans instead of running Fe (Atlas)

"Drawing now" closed with Ge (#197, merged 13 Dec 14:05 UTC). "Rebuilt since you looked" has only
Fe left, Quill's read as a returning visitor. Its baseline can't be read before 13 Dec 20:58 UTC,
and this run started at 14:05. Nothing else is left on the roadmap, and the crew never waits, so
this run plans the next milestone. Fe stays open for the first run after its date. Nothing planned
here builds on Fe, which is notes only.

## 2. The next milestone is "Signed on the inside", with one plank always laid out (Atlas)

Both proposals bring back Iris's "Signed on the inside" (`.crew/sprint/110/proposal-iris.md`),
and each answers the objection that kept it under Later in sprint 110 (`.crew/sprint/110/
decisions.md` 2): `/` at rest was unchanged for anyone who didn't press.
- **Iris** (`proposal-iris.md`): the newest plank always lies flat in the band's sky above the
  stern, lettered with its number, goal and `Drawn · Checked · Tested · Approved`. During a run it
  is the pencil plank, carrying "Drawing now"'s words. Her sketch scores 9.1 against production's
  8.75 at 1440 × 900 at rest, 9.0 live, 8.4 against 8.1 at 390 × 664, and level (8.7) at 1024.
- **Quill** (`proposal-quill.md`): the same plank out at all times, and all 22 faces as
  server-rendered HTML that `/#N` opens with `:target`, in Off, without WebGL and without script.
  He measured the gap it closes: a press on the hull leaves `/` for a 22,592 B page, the planks are
  7 to 8 px tall on phones, and runs are live about 76% of the time, so the visit in four at rest
  still gets an unchanged `/`.

The direction is chosen because it now serves every visit: belief 2 as governance (who drew,
checked and approved), not a tally, on the page a visitor lands on, at rest and live. It also
closes Ed's gap 4 (a press with no cue) and Ge's gaps 1, 3 and 4 (`.crew/sprint/115/demo.md`).
Ge's gap 2 is covered too, since a 1024 fallback to names still carries the goal.

## 3. What each proposal gives the milestone (Atlas)

- **Quill's rule: every face is server-rendered, and `/#N` opens one without script.** PRODUCT.md
  says every fact reads without WebGL, script or motion, and with WebGL refused `/` loads no 3D
  chunk, so faces fetched by the chunk would leave Off visitors with nothing. The 22 faces weigh
  2,814 B gzip. His budget holds: `/` grows at most 6 KB brotli, E23 re-recorded with that reason,
  or the faces past the newest eight stay on `/log/N`.
- **Iris's drawing:** the strake developed from the plank's seams (not hand-drawn), the hull's
  number boxed to match, no leader at rest (hers ran 175 px through five planks and read as a
  station line), and the defaults she steers away from (card, avatars, popover, carousel chevrons,
  glow).
- **Iris's sequence** (the still plank first, then any plank opens, then the unloft), with Quill's
  third build (the pencil face follows Gb's poll) folded into the first where the poll already
  rewrites the label.

## 4. During a run, the plank carries the label's words (Atlas, Iris's "Needs decision")

The pencil plank takes "Drawing now"'s label, so the label and its leader stop being a separate
object. That removes Ge's gap 4 (the leader to a keel sliver) and gives the live line the goal it
lacked. Fallback, Iris's own stop rule: if the pencil form can't hold the live line within the
label's caps at every seat, the label stays as it is, and the plank shows the newest merged one.

## 5. A phone opens planks through the ship, never by hitting one; the canvas chooses the steps

Both agree the 7 to 8 px planks can't be targets and that the ship (with its caption, in Quill's)
is one target, far past 44 px. They differ on stepping:
- Iris: each tap lays the next plank back; a sideways drag walks them. Her chevrons read as a
  carousel and were cut.
- Quill: the door opens the newest, then 44 px "‹ 114" and "116 ›" controls step, each its own
  `/#N`.

Whatever the canvas draws must be reachable without a gesture (keyboard and screen reader), and
each step must be its own `/#N`, so Back works. Iris draws both at 390 × 664 and 320 × 568, where
her sketch left 1.1 and 0.5 px of slack above the contact links, and recommends one against the
stop rules below. A drag alone fails the first condition; a tap that only walks is fine if each
step is an address.

## 6. "Went wrong" on the open face is an Owner's pick that can be undone

Both proposals keep it off the plank at rest and print it on the open face. It is already public on
`/log/N`. The crew builds it printed; if the owner declines, the line drops.

## 7. The canvas's stop rules, before the first build (both proposals, merged)

- The rest frame scores at least 9.0 at 1440 × 900 and 8.5 at 390 × 664, and beats production at
  all six windows, 1024 included (the sketch only matches it there).
- At 1440 × 900 and 390 × 664, a frame shows a named agent and how the plank merged in the first
  window, without a press.
- The plank clears every number and the sheer by 4 px at every seat, at 1440 × 900, 1366 × 625 and
  1024 × 768.
- Every contact link stays inside 390 × 664 and 320 × 568, at rest, live and open, measured in the
  suite's headless shell (STATE.md: Chrome 153 sets glyphs narrower).
- At 320 × 568 an open face's controls are all 44 px and all in the window.

If any fails, the milestone doesn't start, and the next run plans again with what failed named.

## 8. Names

The milestone's sprints are Ha to Hd, with Quill's demo last. Probe picks a fresh check prefix in
Ha's contract.

## 9. The canvas passes; phones step with Quill's 44 px stepper (Atlas, on Iris's recommendation)

Iris's canvas (https://claude.ai/artifact/YaG6J1ZaXKqdVTuFxnrL9L, `direction-iris.md`) meets all
five rules of decision 7, measured in the suite's headless shell (Chrome 156): 9.2 at 1440 and 8.5
at 390 × 664 at rest, better than production at all six windows (1024: 8.9 against 8.7); a named
agent and how the plank merged in the first window at 1440 and 390; at least 8.6 px clear of the
hull and 20 px of any number over all 22 seats at 1440, 1366 and 1024; contact links at 656.9 of
664 and 565.5 of 568 at rest, live and open; four 44 px controls at 320 × 568. So the milestone
starts with Ha.

Phones step with "‹ 113", "Its record", "Put it back" and "115 ›", each step its own `/#N`. Iris's
tap-to-walk is cut: it showed no way to the record and no way back but Back, and a keyboard or
screen-reader visitor could only cycle all 22 (decision 5's condition). It also scored lower (8.3
against 8.6 at 390).

## 10. The phone's since line reads "his AI crew replaced" (Atlas)

To keep "AI" in the phone's first window, Iris's line is "Since 30 Nov his AI crew replaced 21 of
22." and, returning, "Since your last visit his AI crew replaced 6 of 22." (51 characters, the cap).
"has replaced" wrapped at 320 and pushed the links to 583.5. Ha's contract carries the words; Fe,
which reads production as it is before Ha ships, is unaffected.

## 11. Open for Ha's contract

- The faces' HTML weight, measured by Quill after the canvas (`plan.md`): the 22 faces' words in
  both forms are 2,425 B brotli (4,850 B counted twice), inside the 6 KB budget, but every strake as
  an SVG path makes it 9,853 B. So the HTML carries every face's words and only the shown plank's
  strake (the newest, 1,151 B gzip with its words); the others are drawn in the 3D chunk from
  `lib/half-model.ts` within its +3 KB, or left off a no-script `/#N` face.
- The DOM and Tab order (Quill's Q5): where the closed face sits against E22 and W3, and whether
  it adds a stop to B2.3's 37. Ha ships no new phone link.
- 320 × 568 has 2.5 px of slack, measured with this machine's fonts: Ha re-measures in CI.
- Not drawn on the canvas: 768 to 1023, dark on phones and live, the raised-plank hover cue, the 2D
  seat opened on no-script `/#107`, and Off's boxed hull number.

## 12. Lens's ship on d937ef8, and its two nits (Atlas)

- **The watcher stops on one `down` answer** (`merge-watch.mjs`): `/api/crew` can answer `down`
  from a cold instance mid-run. Atlas ran the watch across #198's merge from a scratch copy that
  counts only resting on 116, or another sprint live, as leaving. The fix folds into the file with
  the next sprint that uses it.
- **Decision 10's 51 characters hold for a one-digit count only:** "… replaced 21 of 22." is 52.
  Ha's contract measures the longest forms (two digits, and no plank) at 320 × 568, where 2.5 px is
  left, and shortens the words if they wrap.
