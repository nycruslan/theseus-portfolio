# Sprint 127: The walk on phones (Lb3)

**Goal (from the roadmap):** On a phone, a press walks the band to its plank before the face
opens, and every plank aboard has a face.

**Size:** M. Pixel built the walk and the phone's fade, Forge every face aboard; Iris directed and
reviewed, Probe wrote the checks first. The scope is `.crew/sprint/127/decisions.md` 1.

## What a visitor sees

Below 768, pressing the ship when the newest plank is off the band's edge no longer cuts the hull
end to end over an empty strip: the band walks to that plank's end in 400 ms on smoothstep, the 2D
and the 3D moving as one, and the face fades in as it lands (wholly in by about 610 ms). A touch,
a wheel or Escape stops the walk with nothing opened. Steps, arrows, landings on `/#N` and every
Calm press move the band only under an opaque face, and a plank already in view never moves it.
The strip's words and the face's no longer show through each other, opening or closing. And every
plank aboard opens its own face on `/`: 105 to 114, which went to `/log/N`, now open in place.
Nothing changes from 768 up apart from the ten new faces; the marks at 1280 × 800 stay as placed
(Iris, `direction.md` call 2).

## Contract and results

`.crew/sprint/127/contract.md` (Atlas), following Iris's `direction.md`. Probe's checks are in
`e2e/band-walk.spec.ts`, pushed red first (6c64896).

| Check | Result |
|---|---|
| WK1: the walk (timing, curve, holds, registration, landing, interrupts), 390 and 320; live guard | pass |
| WK2: unseen elsewhere, Full and Calm; a seat in view moves nothing | pass |
| WK3: no frame with both texts, at most 3 frames with neither | pass |
| WK4: the door keeps focus and the ring through the walk | pass |
| WK5: no chunk or no scroll timelines: nothing scrolls by script | pass |
| WK6: every plank aboard has a face; the oldest opens on `/` at 1440 and 390 | pass |

**Kept checks moved, each with its reason in the spec:**
- **PF5** (`phone-frame.spec.ts`): under decision 3 its face is the newest whose plank isn't wholly
  in view (122 on 4.0), and a new case lands on 125 on 2.1, which both ends hold: nothing moves.
- **PF3**'s Enter after the arrows and **X5**'s open below 768 wait up to 1 s and 632 ms, since a
  press may walk first; WK1 holds the timing.
- **E23**'s early-site pin is re-recorded at 37,841 B: the early site carries 16 faces where it
  had 12 (+2,004 B gzip).
- **G7 and B4.23** take the walk's chunk share (+477 B).
- **X1's and X4's per-face loops** move, unchanged, from `laid-open.spec.ts` to
  `e2e/every-face.spec.ts` (X1 scripts off, X1 Off with WebGL refused, X4 each face in turn), so
  22 faces don't push shard 3 to its cap. Every assertion is kept: `laid-open.spec.ts` goes from
  129 to 110 `expect` lines and `every-face.spec.ts` holds the 19 that left. The `/log/N` branches
  of X1, X4, Z2 and E22 stay as guards, unreachable while every plank has a face.
- **G3** (`replayed-hull.spec.ts`), on the close-out's stern frame at 390, reads the seats the
  window's edge cuts on a second load with the canvas slid to the other end (be85d48, decision 5).
- No check is retired.

**Budgets:** the chunk is 191,258 B by G7's method, +477 over sprint 126's 190,781 (share
+1,536). B2.10's script over a 404 is unchanged at 2,039 B. `/` on the default server is 38,450 B
by E23's gzip, +3,154 for the faces (rider 3,584). CLS 0.

**The whole suite** ran on the integrated head in four local parts: 646 passed and 1 failed
(B4.23's chunk pin), re-pinned in 4d6c8a0 and green alone. `pnpm verify` passes on 4d6c8a0.

**Lens:** ship on c340af3, one nit (a follow-up). CI then found G3 red on the close-out's stern
frame; Probe's be85d48 fixed the read (decision 5).

**Iris:** `Verdict: ship`, 8.6, on 6e490d1. Better than production at every window she read; axe
clean at 390, 320 and 1440 in light and dark; 1440 matches main to 0 px at rest and settled, and
desk flights still fly. Frames in `.crew/sprint/127/design/` (`built-390-*`, `face-105-*`).

## Decisions

- **The walk is the door's press** (1): a pan inside an open face plays under the film.
- **Every face aboard** (1): measured inside the rider's budget, so the promise needn't name 12.
- **A seat already in view moves nothing** (3), over PF5's cut by `frameEnd` alone.
- **The follow stays main's `--pan-x`** (4): the composited follow softened the svg lines at rest.
- **Pixel's `glide` fix reaches the desk** (`states.md` F1): a press handled inside the frame it
  drew dropped its fade or unloft. Q-series and X-series pass with it.

## Not verified

Safari 26, Firefox and a real phone (the walk's feel at 120 Hz, a finger's contact time); CI's own
shard times (Probe estimates shard 6 at about 26 to 27 of its 30 minutes).

## Follow-ups

In `retro.json`: a second press mid-walk stalls the band for about 100 ms (Iris, cheap); a Back or
Forward during the walk doesn't stop it (Lens's nit); `glide`
redraws on every fade frame below 1024; the 3D leaders of 6.0 and 6.1.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvZx8pEY9h5tGzMvgdW
