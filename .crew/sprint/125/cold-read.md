# Sprint 125: the cold read of the makers (Quill)

**Verdict: the marks stay, and La's rule held.** In Full at 1440 × 900 and 1280 × 800, once the
model rests, "117 Quill", "104 Pixel" and "123 Iris, Quill" read as who built each plank, not as
noise. The face just above the hull teaches what they mean: it sets "Drawn Forge, Pixel" in the
same 13 px type. At 1440 × 900 and 390 × 664, the role and employer are in view at 2 s, and so is
the line that an AI crew builds the ship.

This is the contract's stop rule (`contract.md`, "Stop rule"), read at the windows set by
`decisions.md` 3.

## How I read it

- **The preview wasn't reachable.** The PR's Vercel status was still pending at 10:55 UTC. This
  session's proxy also refuses the preview's host
  (`theseus-portfolio-git-sprint-125-makers-…vercel.app`, HTTP 403, not on the allowlist). So,
  as the brief allows, I built c3455b4 in my scratchpad with `next build` and served it with
  `next start` on port 3361. No `CREW_FEED_URL` was set, so `readCrew()` returned the down state,
  and `/` showed the rest face for 124.
- **The browser** was the suite's Playwright Chromium headless shell:
  - 1440 × 900 and 1280 × 800 at DPR 1;
  - 390 × 664 at DPR 2 with touch.

  Each read used a fresh context in Full, the default. I took screenshots at 2, 5 and 10 s after
  load, with a DOM read at each, and repeated the whole read twice (6 contexts). The model ended
  `still` with its moment `done` every time. That is SwiftShader's software rest; a real GPU's
  `settled` hull isn't read.
- **Up close.** I also shot the band at DPR 2 in light and dark at both desktop windows.
- **The read's output.** Screenshots and data are in my scratchpad (`quill/coldread.json`,
  `quill/r{1,2}-<window>-{2,5,10}s.png`, `quill/band2x-*.png`), not committed.

## The makers' marks (the stop rule's question)

| | 1440 × 900 | 1280 × 800 |
|---|---|---|
| Marks at 2 s | none. The replay letters 80 to 101, and marks wait, by design (direction 2.4) | none (replay) |
| Marks at 5 s and 10 s | 11 of 21 markable planks (124 is the face's, boxed, no mark) | 6 of 21 |
| Shown | 117 Quill, 123 Iris, Quill, 114 / 104 / 121 / 103 / 107 / 113 Pixel, 109 Forge, Pixel, 106 Forge, 116 Iris, Quill | 117 Quill, 123 Iris, Quill, 114 / 104 / 107 / 121 Pixel |
| Same in both runs | yes | yes |
| Contact links' foot | 868.2 of 900 (as at sprint 119) | 769.9 of 800 |
| Console errors, sideways scroll | 0, none | 0, none |

**Why I read them as "who built it":**
- **Each mark is one line with its number, inside its plank.** It is lighter and smaller than the
  number. No mark touches a seam, another number or the band's words, at DPR 1 or DPR 2, in light
  or dark.
- **The key is in view.** The face above sets "Drawn Forge, Pixel" for 124 in the same type, so a
  reader who meets "106 Forge" has just learned what a name beside a number means. The caption
  ("His AI crew rebuilds it a plank a sprint, each numbered for its sprint") makes the names the
  crew's.
- **The hull still reads as a drawing first.** The marks fill long planks along the sheer, the
  short planks at the turn of the bilge carry bare numbers, and so do the led-out ones (110, 111,
  118, 119, 122, 108, 115).
- **For the executive this is the first time the ship says, without a press, that named agents
  built named parts of it.** That is the milestone's point, and it is worth keeping.

## What would still make a visitor miss it, or read it wrong

1. **The shown marks skew the roster toward Pixel.**
   - **The record:** among the 21 markable planks, Forge is on 8 Drawn lists and Pixel on 13.
   - **1440 × 900:** the hull signs Pixel on 8 of its 11 marks (7 alone, once with Forge) and Forge
     on 2 (106, and 109 with Pixel).
   - **1280 × 800:** it names Forge on no plank at all, and Pixel on 4 of 6. The face above still
     names Forge, but only for 124.
   - **Why:** the long planks along the sheer have room, and the record happens to seat Pixel's
     single name there.
   - **The verdict:** every mark is true, and decisions 3 and 4 accepted a fit-by-room floor that
     applies at 1440 only. But a visitor at 1280 could leave thinking Pixel built the ship.
   - **The follow-up:** a lead for Iris in Lb2, with no change asked here. If the hull grows, or a
     larger plank tier frees room, the next placement should prefer covering the names over
     counting marks.
2. **Marks arrive between 2 and 5 s.** The replay holds them back, so the first two seconds show
   numbers only, which are older planks' numbers on a returning replay. That is as designed and
   doesn't touch La's rule, but the "who built it" read is a five-second read, not a glance.
3. **Not read:** the live state (a pencil during a run, with the feed's names), Off, no WebGL, a
   real GPU's settled 3D and the deployed preview's own bytes. Every number here comes from a
   local build of the same head.

## La's rule (role and employer within 2 s, "built by AI agents" within 5 s)

| | 1440 × 900 at 2 s | 390 × 664 at 2 s |
|---|---|---|
| Role, "VP Engineering, AI Platform" | y 250, 21 px | y 135, 18 px |
| Employer, "JPMorgan Chase" | y 287, in the lead | y 168, in the lead |
| Built by AI | caption "His AI crew rebuilds it a plank a sprint" (y 407), face "signed by his AI crew" (y 475), foot "123 sprints merged by AI agents Ruslan directs" (y about 844) | "Since 7 Dec his AI crew replaced all 22" under the ship (y 586) |
| Contact links' foot | 868.2 | 649.9 |

**It holds at both windows by 2 s,** in both runs. 1280 × 800 also had the role (y 229), employer
(y 264), the caption's "His AI crew" and the foot's "AI agents" in view.

**The phone's weak point predates Lb.** The phone never says "The Theseus is this site", so "all
22" leans on the swatch. Below 768 Lb changed nothing (contract check 5), so this is Lb2's question,
not this stop rule's. The phone's 2 s shot painted the fallback text face (`display: optional`,
known since sprint 42).
