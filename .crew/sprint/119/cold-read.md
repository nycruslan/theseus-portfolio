# Sprint 119: the cold read of Ha (Quill)

**Verdict: it passes. Ha stays, and Hb starts.** At rest on production, at 1440 × 900 and
390 × 664, a five-second read names who drew the newest plank (Forge) and what approved it (the
checks alone, not his own call). Every word on the face matches `/log/118`, and no contact link
leaves its place: 0 px at 1440, and at 390 the 9 px the plan priced (decision 5 below).

This is the roadmap's "After Ha" stop rule (`ROADMAP.md`, "The stop rules"). The other half, the
pencil form against the label's caps, was settled at Ha's review (`.crew/sprint/118/decisions.md`
13 and 14).

## How I read it

- **Production includes #202.** `https://theseus-portfolio.vercel.app/` served the face's hooks
  (`[data-plank-face]`, `[data-face-form]`, `[data-plank-strip]`) and plank 118's face, 18:43 UTC
  on 18 Dec. The rest render and the later live render load the same nine scripts, so they come
  from one deployment.
- **The browser** was the suite's Playwright headless shell (Chromium 156.0.8078.4), 1440 × 900 at
  DPR 1, and 390 × 664 at DPR 2 with touch. Each was a fresh context in Full, the default. I took
  screenshots at 5 s and 10 s after load. The script is in my scratchpad (`coldread.mjs`), and
  its output is `.crew/screenshots/119/coldread.json`.
- **At rest.** Sprint 119's run turned the feed live while I read, so production's ISR render
  turned live too. For the rest read, the browser got production's own rest render of this
  deployment for `/`, fetched at 18:43 UTC before the ISR render turned, with `/api/crew` refused
  so nothing flipped it. Every other request went to production.
- **Live.** I also read production as served, untouched, with the feed live on sprint 119.
- **The record.** I fetched `/log/118` from production.

Screenshots, git-ignored, in `.crew/screenshots/119/`: `1440x900-rest-5s.png`,
`1440x900-rest-10s.png`, `390x664-rest-5s.png`, `390x664-rest-10s.png`, and the same four for
`live`.

## What a visitor reads in five seconds, at rest

| | 1440 × 900 | 390 × 664 |
|---|---|---|
| Face, as shown | "118 Land on the ship and read who built its newest plank / Drawn Forge · Checked Lens · Tested Probe / Merged on the checks alone · signed by his AI crew" (full form, at y 518 to 592, under the key plan) | Strip under the ship: a boxed "118", then "Drawn Forge · Checked Lens / Merged on the checks alone" (y 552 to 586) |
| Hull number | 118 boxed at its seat | 118 boxed on a leader by 10 s. At 5 s the returning replay was still hatching planks |
| Who drew it? | Forge | Forge |
| What approved it? | The checks alone | The checks alone |
| Contact links' foot | 868.2 of 900 | 649.94 of 664 |
| Sideways scroll | none (1440) | none (390) |

**The record, `/log/118`:** goal "Land on the ship and read who built its newest plank"; Drawn
Forge, Checked Lens, Tested Probe, Approved Gate.
- "Merged on the checks alone" is the Gate cell in words. The Log's key reads "Gate is CI, his rules
  and Lens's review".
- No "Laid": the deployed build has no `merge.json` for its own newest (decision 2). Sprint 119's
  branch adds it, and the next deploy will show it.

**Every word on the face is the record's.**

**The contact links:**
- **1440 × 900:** 868.2, the same as Fe measured on production before Ha (`.crew/sprint/117/demo.md`).
- **390 × 664:** 649.94, against 640.9 before Ha. That is the +9 px the plan priced for the strip,
  which `.crew/sprint/118/decisions.md` 5 accepted: it reads "moves" as leaving the window or W8's
  8 px margin. The links end 14.1 px inside the window. I hold the stop rule to that reading,
  since it was set before the build. The links are lower than they were, and a visitor wouldn't
  notice.

## What would still make the executive leave, or miss it

1. **During a run, no merged plank is signed in the first window.** That is about 76% of visits.
   - **At 1440:** the face is the pencil 119, "Any plank opens (Hb) / Drawing now: Atlas, Quill
     and Iris, his AI crew · 18:43 UTC". Its third line is the agent's tool line, "Quill: Find a
     resting feed fixture and the saved page's deployment id", which is log jargon to an
     executive.
   - **At 390:** the strip gives the goal and "Drawing now: Atlas, Quill and Iris".
   - **Who approved anything** is left to the count line ("103 on the checks alone, 14 on his own
     call"), and the phone doesn't show it. This is as designed, and it is the strongest reason
     for Hb: one press on 118 should answer it while the crew works.
2. **"Merged on the checks alone" says what approved it, not who.** The reader has to infer that
   the checks were the approver and that Ruslan didn't sign it. The foot's count line makes the
   contrast at 1440, and on a phone nothing does. It is enough for the stop rule. Hd should read
   whether a stranger gets "the checks" without the foot.
3. **At 1440 the face reads as two objects.** The strake (x 907 to 1150) sits about 200 px right
   of the words (x 289 to 706) and carries only its number. Iris's Hb item puts the strake's
   number on its face from 1366 (`.crew/sprint/118/decisions.md` 14).
4. **The phone strip at rest gives no goal.** A phone visitor learns who signed 118 but not what
   it was.
5. **Cold loads painted the fallback face** in the rest reads at both windows (`display:
   optional`, known since sprint 42). It isn't Ha's.

## Noticed, not judged

- **A failed feed fetch kept the live face.** On a live served page with `/api/crew` refused at
  the network, 390 × 664 kept "Drawing now" after the refusal. Decision 3 returns the rest face on
  a resting, down or failing *answer*, and a refused connection may be outside it. I didn't read
  the code or retry, so it is only a lead for Forge.
- **Console:** no errors in the live reads. The rest reads logged one, my own refused feed.
