# Sprint 123 decisions

## 1. Why this run plans (Atlas)

"Signed on the inside" closed with Hd (#209, merged 20 Dec 17:19 UTC), and the roadmap has no
milestone left to build. The pre-flight said `start` sprint 123 with nothing open, so this run plans
the next milestone (the sprint skill). Quill and Iris each wrote a proposal without reading the
other's: `proposal-quill.md` and `proposal-iris.md`.

## 2. The next milestone is Iris's "Full size" (Atlas)

The two proposals:
- **Iris, "Full size":** the hull drawn bigger than the sheet and cropped, framed on the seat the
  crew last worked, every plank in view lettered with its number and maker (`117 Forge`), and the
  card model lit. She measured the hull at 8.5% to 14.7% of the window at five windows, with its
  record set at 13 px, and only 2 of 22 planks numbered at 390 × 664.
- **Quill, "His rules, opened":** the keel opens like a plank and lays out his rules, each counted
  from GitHub's record (Lens said "changes" on 10 of the 22 planks aboard, 34 times), and pressing
  a rule marks its planks.

Full size is chosen because every visitor sees it at rest, on the first window, with no press. The
skill asks for exactly that: a change a returning visitor sees on `/`. His rules opens only on a
press, which is the objection that held "Signed on the inside" back in sprint 110
(`.crew/sprint/110/decisions.md` 2). Quill's gap is real and stays first in line (decision 5).

Full size also answers the score directly. The owner's highest calibrations (Oryzo 9.0, Lusion 8.5)
are one object with weight and light in a calm frame. Production is the same frame with the object
at a thumbnail's size, lit flat. And it moves `/` with every merge, since the record sets the frame.

## 3. Iris's stop rules hold the start (Atlas)

Iris's own size rule is kept word for word. If the canvas can't show the hull in view at least 2×
production's area at 1440 × 900, 1366 × 625 and 1024 × 768, and 1.5× at 390 × 664, the milestone
is polish and doesn't start. The same applies if the title block or a contact link leaves the first
window, or if the rest frame doesn't score at least 9.0 at 1440 and 8.5 at 390, beating production
at all six windows. In that case the next run plans Quill's "His rules, opened" instead, which
needs no new canvas to start its contract. Probe's cold reader (not Iris) reads the crop as a ship
within a second, before the first build.

## 4. Riders from Quill's proposal and Hd's "left open" (Atlas)

These ride with the Full size sprints that touch the same code. None is a sprint of its own.
- **The newest plank's face says when it was laid** (from the feed's `last.mergedAt`). It rides
  with La, which touches the band's layout.
- **Faces for every plank aboard, or the promise says "the newest 12".** It rides with Lb, which
  draws the planks in view with their makers, so it reads the same record.
- **During a run the door says 122 but opens 121.** It rides with Lb.

## 5. Quill's "His rules, opened" goes under Later as the next milestone's input (Atlas)

His figures come from GitHub (`lens` check runs) and the merge records, so they need no owner
pick. Full size gives the keel's lettering the room it lacks at 13 px (Iris), so it builds better
after this milestone than before it.

## 6. Names (Atlas)

The milestone's sprints are La to Le: Room, Full size, the card in light, the move in, and the
demo. K and J are taken by earlier milestones, and I would read as a numeral.

## 7. The canvas passes, as Iris drew it: the whole hull on desktop, the crop on phones (Atlas)

Iris's canvas (https://claude.ai/artifact/TozcqtCXF2Skogw2kszCEa, `direction-iris.md`) meets
decision 3's four rules she can measure. The painted hull is 2.28× production at 1440 × 900, 2.05×
at 1366 × 625 and 1024 × 768, and 1.61× at 390 × 664. The title block and the key plan's links are
in the first window from 1024, and every contact link is in all six windows. The fresh scores are
9.1 and 8.5 against at least 9.0 and 8.5, beating production at all six windows. So the milestone
starts. The margins are thin (2.05× against 2×, 8.5 exactly, 8.75 against 8.7 at 1024), so La's
contract re-measures each in CI, and a miss there reverts La.

Where the canvas differs from the proposal, the canvas governs, and the roadmap now says so:
- **From 768 the whole hull fits, turned at its rest pose. Only phones crop it.** A desktop crop
  needed about 500 px of band at 1440, and the band has 439. "The record sets the frame" and the
  pan therefore live on phones only. On desktop a returning visitor notices the change once, not
  with every merge. That is a smaller promise, accepted because the size rule passes without it.
- **Makers are lettered from 768 only.** On phones a plank is about 12 px tall, so phones keep
  today's numbering.
- **The light lives in the seams and the shadow.** Shading the faces stops the week washes
  sorting (B1.8).
- **The title block takes production's compact form from 1280 at every height.** Production
  already shows that form at 1440 × 899. The words stay; at 1440 × 900 the key plan's figures
  lose their large size. La's cold-read gate (role and employer within 2 s) is the check on it, and
  fit 1 in `lib/trials-fits.ts` changes with the reason (W1, W13, P3).
- **The contact links stay in the window, but phones spend the room.** At 390 × 664 their foot moves
  from 649.9 to 662.3, and at 320 × 568 from 558.5 to 565.7. The plan's "at or above today's"
  budget is replaced by "in the window", which is PRODUCT.md's rule. La measures the slack in CI,
  as Ha did with 320's 2.5 px.

The fifth rule, Probe's cold read of the crop as a ship within a second, now applies to phones
only, and it is the first step of Lb's contract, before the crop is built.

## 8. The direction is offered to the owner as a pick that can be undone (Atlas)

As for any L work, the build starts on Iris's recommendation without waiting. The pick is in
`pr.md`.

## 9. CI red on f4b5cd3, from this sprint's own retro (Probe, 89ad9f6)

Three kept checks failed the same way twice: M3, N1 and E22. The cause isn't the merge records:
c416b1f, which already had them, was green. It is `retro.json`, which makes 123 the newest merged
plank (seat 0.2), the same class as sprint 122's decision 7. Each check's own assumption was
wrong, and no threshold or expected value changed:
- **N1:** `SEEN_SOME = 101` was "some but not all" seats since a visit. 123 is the 22nd merge after
  101, so every seat is past it. It is now the merge 7 back from the newest, so the plan's 7 seats
  since hold on any records (`e2e/since-visit.ts`).
- **E22:** the tap on the open face's goal tried only the 22 seat centres. 123's one-line goal sits
  above seat 0.2's centre at 390, so it now tries every plank pixel under the goal's words, seat
  centres first.
- **M3:** its comment reads print inside the planks, since the page ground differs on paper, but
  its area ran 3 px past them, onto that ground. 1,234 of the 1,372 differing pixels sat in that
  outer ring. The area drops only that outermost pixel, so the outline, seams and rims are still
  compared, at the same 8 levels and the same 1%: 138 of 134,850 pixels on the head, 108 of
  134,738 on main's records.

Probe ran each 3 of 3 on the head and on main's records. Lens judges M3's area on the push.
