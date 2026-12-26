# Sprint 127: The walk on phones (Lb3)

**Size M.** Pixel builds the walk and the phone's fade in the chunk (`lib/model/mount.ts`). Forge
builds the composited follow (CSS) and the faces rider (`lib/open-faces.ts`). Probe writes the
checks first, in the prefix **WK** ("walk", used nowhere in `e2e/`, `lib/`, `components/` or a
`.crew/` text file), and runs the contract mutant. Iris's `direction.md` governs the visual detail
and timing; this contract governs scope. Lens reviews. Decisions are in `decisions.md`.

## The outcome

On a phone, pressing the ship when the newest plank is off the band's edge walks the band to it,
a soft 400 ms dolly, and then the plank's face opens. The ship stops jumping end to end over an
empty strip. And every plank aboard opens its own face: a press on any of the 22 stays on `/`.

**Today** (main, e8098a8, Iris's and Forge's reads, no feed, 126 newest on 1.2, a bow frame):
- A door press with the band swiped to the stern cuts it to the bow at the press; for 120 ms the
  strip and since line are gone and the face is at opacity 0 (`design/today-390-press.webp`).
- Closing shows the strip's and the face's words through each other for about 97 ms.
- 12 of 22 planks have a face (115 to 126); a press on 105 to 114 leaves for `/log/N`.

## Checks a visitor would notice (Iris's `direction.md`, "What a check should hold", 1 to 12)

1. **The walk** (her checks 1 to 6), at 390 × 664 and 320 × 568, in Full, band at D's far end:
   only a door press walks, to `frameEnd(D's seat)`'s end, never when D's plank is wholly in view
   (8 px inside each edge); moved by the frame after the press and 20 px or more by 100 ms at 390;
   lands at 400 ms ± 2 frames on smoothstep within 2 px at 100, 200 and 300 ms; until it lands the
   address, the strip, the since line and every box above the band hold, the page doesn't scroll
   either way; the 2D and the canvas share one translate on every frame (0.5 px) and the model
   draws no frame; `#N` is set on the landing frame and the face is wholly in by 600 ms + 2
   frames; a touch or Escape stops it with no face and no address; one press, one walk, one face.
2. **Unseen elsewhere** (her 7 and 8): a step, ← →, a landing on `/#N`, Back or Forward onto a
   face, and every Calm press move the band only on frames where the face is opaque; a close
   moves nothing for 1 s and leaves the plank wholly in view.
3. **The phone's fade** (her 9): below 768, no frame shows both the strip's words and the face's,
   and at most 40 ms shows neither, opening and closing, in Full and Calm.
4. **No new Tab stop** (her 10): PF3's Tab order equals main's; after Enter the door keeps focus
   and the band's ring through the walk.
5. **Without the chunk or scroll timelines** (her 11): nothing scrolls by script; the press opens
   at once, as today. Recorded, as PF5 does.
6. **Every plank aboard has a face:** on the default server and on a live fixture, the faces in
   `/`'s HTML are every merged plank aboard (the pencil's seat excepted, as `facedOf` says), and a
   press on the oldest opens its face on `/`, at 1440 × 900 and 390 × 664.

## Kept checks this moves (the mutant refines the list; each keeps its strength)

- **E22** (`ship-moment.spec.ts`): its press after a swipe now walks first, so its read waits for
  the landing.
- **E23's early-site pin** (G7): re-recorded for the faces rider. Forge measured +2,221 B gzip on
  the early site (37,840 against 35,619), +3,156 on the default server, inside the rider's
  3,584. The reason goes with the re-record.
- **X1's "a plank cut from them keeps /log/N"** (`laid-open.spec.ts`) and the `/log/N` branches
  of X4, Z2, E22: with every plank faced the branch is unreachable on the default server. Probe
  asserts the faces equal the planks aboard (check 6) and names each branch he retires or keeps
  as a guard, with the reason.
- **PF5's "with no scroll animation"** (`phone-frame.spec.ts`) becomes the walk's for a door press.
- **Unedited:** PF1 to PF4, E1 (the composited follow must read as main draws), W8, F2, B2.3,
  B2.9, B2.10, B3.6, X2 to X7 apart from the branches above, the Q-series, and everything from 768
  up.

## Budgets

- **The chunk:** at most +1,536 B gzip over sprint 126's 190,781 (G7 re-pinned as built), leaving
  2,055 B of the milestone for Lc and Ld. Iris expects about 600.
- **Script:** 0 B on `/` outside the chunk (B2.10).
- **`/`'s HTML:** the faces rider's +3,584 B by E23's gzip on the default server, and nothing
  else grows it by more than 256 B.
- **CI:** X1 and X4 open every face, so 22 faces cost shard time. Probe reads the slowest shard
  on the integrated head before the label; a shard near its 30-minute cap gets the opens shared
  out (not trimmed) per STATE.md's "A check trimmed for time moves its coverage".
- CLS 0, INP at most 200 ms on the slow profile, at most 8 draws a frame.

## Stop rules

- The walk is cut (the press cuts at opacity 1, as Calm does) if it delays the face past 600 ms +
  2 frames or the 2D and canvas misregister during it.
- The faces rider falls back to the newest 12, and the roadmap's promise names them, if `/`'s HTML
  passes the rider's 3,584 B.

## Out of scope

- The marks at 1280 × 800: Iris's call is to leave them (`direction.md`, call 2).
- Pixel's 3D leaders for 6.0 and 6.1, short narrow windows' lettering, Safari and Firefox reads:
  follow-ups, unless they ride along in code this sprint touches.
- The light (Lc), the move in (Ld), anything from 768 up, owner paths, `content/`.
