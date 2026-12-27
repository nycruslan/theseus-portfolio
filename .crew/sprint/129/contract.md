# Sprint 129: The settled frame arrives (Ld)

**Size M.** Pixel builds in the chunk (`lib/model/`, and CSS for the fade from the 2D if that is
where it lives). Probe writes the checks first, in a prefix he picks (unused in `e2e/`, `lib/`,
`components/` and `.crew/` text; `MI` is the suggestion), and runs them red on main. Iris's
`direction.md` (this folder) governs the visual detail and its numbered checks are the source;
this contract governs scope. Lens reviews. Decisions are in `decisions.md`.

## The outcome

The milestone's move in is cut under its own stop rule: frame 1 is already full size (decision 5).
What a visitor gets instead: the hull never jumps. Wherever the settled 3D frame arrives without
the loft (Calm, a later load in the visit, a skip mid-motion) it fades in over 240 ms as reduced
motion's already does, and on a slow device the loft starts from its first frame instead of most
of the way through. The first press on a plank opens its face (Hd's gap 3, `first-press.md`).

## Checks a visitor would notice

Iris's checks 1 to 11 in `direction.md`, "What a visitor would notice, as checks". New behaviour:
6 (Calm fades at open), 7 (later loads fade), 8 (a mid-motion settle fades; it goes with call 2's
second half if the bytes cut it), 10 (the first moving frame). Kept and widened as she writes:
1, 2, 3, 4, 5, 9, 11. Plus:

12. **The first press plays.** From 1024, a cold visit's first press on a drawn plank, once the
    model is settled, lifts it out of its seat on every cold context Probe runs (Pixel's
    `first-press.md` gives the method and today's count).

Check 10 runs in real time on SwiftShader: Probe sizes it to hold in CI (repeats, a bound from
the rAF stamps, not a picture), or says why it can't and it becomes reported.

## Budgets

- The chunk: at most +950 B gzip by G7's method over sprint 128's (B4.23 and G7 take Ld's share).
- 0 B of script on `/` outside the chunk (B2.10). `/`'s HTML unchanged (E23 stays pinned).
- CLS 0 across every fade; the LCP element still text; at most 8 draws a frame, the fade's frames
  included; a visible answer within 100 ms of a press; every contact link in the window.

## Kept checks this likely moves

`motion.spec.ts` (B3.2 to B3.4, B3.16), `model-loft.spec.ts`, `ship-moment.spec.ts` (G1 to G7,
E21), `hull-replay.spec.ts`, `laid-open-motion.spec.ts` (Q6), `model-cost.spec.ts`. A check that
moves is re-recorded with its reason, never loosened; one the work retires is named in the PR.

## Out of scope

Any camera move beyond the dolly, any pan the visitor didn't ask for, the loft's length and ease,
frame 1, the rest frame, the replay's schedule, the 3D leaders of 6.0 and 6.1, the tap that stalls
mid-walk, owner paths and `content/`.
