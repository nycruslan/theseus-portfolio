# Sprint 94 (Uc): Quill's demo of "Name first, the record in its wake"

**Outcome: yes.** Every line the milestone promised is on the page. At 1440 × 900 and 1366 × 625 a
hiring executive reads the name first, then the role and lead, has all five systems and their
figures beside them, and sees the record drawn as a wake under the loft. The count line and the
contact links are in the same window. On phones the name, role, lead and links come before the
drawing, as promised. **One gap the promise didn't name:** on a phone, nothing in the first window
says whose record the wake is. The count line ("92 sprints merged by AI agents Ruslan directs")
sits below the key plan, so belief 2 reaches phones as a drawing with no subject.

**Call 1 (the phone's loft): no follow-up.** The loft no longer competes with the name, so "no loft
below 1024" stays unbuilt. The reasons are under "Call 1".

## How I read it

- **The build:** 15b5879 on `sprint/94-the-ink`, built in my own worktree with `pnpm build` and
  served by `next start` on port 3371. I stopped the server and removed the worktree afterwards.
- **The browser:** Playwright with the pre-installed Chromium 1243, launched with
  `--use-gl=swiftshader --enable-unsafe-swiftshader`, at deviceScaleFactor 1. Phones used
  `isMobile` and `hasTouch`. Every load was a new, cold context.
- **The frames:** taken at 300, 800, 1500, 2500 and 5000 ms after navigation. I also logged
  `[data-model]`'s `data-state` changes, the paint and LCP entries, console errors, and the boxes
  of the name, the lead, the links, the systems, the wake, the canvas and the foot.
- **The runs:** three fast runs per window (12 loads). Then one throttled cold run each at 1440 and
  390: 1.6 Mbps down, 150 ms RTT and 4× CPU, by CDP.
- **The full act played live.** With these flags the loft didn't give up at about 500 ms. It went
  `landed` → `lofting` → `settled` on every load, so I watched the inking live and didn't need
  Pixel's held clock.
- **The scripts and frames** are in my scratchpad, not the repository.

| Window | First paint (3 fast runs) | LCP | `lofting` starts | `settled` | Console errors |
|---|---|---|---|---|---|
| 1440 × 900 | 120–352 ms | the h1 | 800–991 ms | 2.9–3.1 s | 0 |
| 1366 × 625 | 156–204 ms | the h1 | 705–899 ms | 2.9–3.0 s | 0 |
| 390 × 664 | 148–252 ms | the lead paragraph | 635–847 ms | 2.8–3.0 s | 0 |
| 320 × 568 | 140–332 ms | the lead paragraph | 710–797 ms | 2.8–3.0 s | 0 |
| 1440 × 900, throttled | 1248 ms | the h1 | 4227 ms | after 5 s | 0 |
| 390 × 664, throttled | 1220 ms | the lead paragraph | 3758 ms | after 5 s | 0 |

## Window by window

### 1440 × 900: delivers it

- **Read first: the name**, at y 98, 150 px (149.76), from first paint at about 0.1 to 0.35 s.
  It is the LCP element on every load.
- **Then, in order:**
  - "VP Engineering, AI Platform" at y 250;
  - the lead at y 285 ("…several thousand employees use every day");
  - the key plan beside them from y 98, with all five systems and their figures above y 484.
- **The drawing comes third:**
  - the hull starts to move at 0.8 to 1.0 s and is home by about 3 s;
  - the eye follows it down into the band, where the wake runs astern;
  - the reading order the milestone asked for holds: name, platform, then ship.
- **The facts in reach, with no scroll:**
  - five systems, each linking to its case study (all five return 200);
  - the count line at y 835, whose "All in the Log" link goes to `/log`;
  - the newest sprint's line at y 855;
  - the contact links at y 842, with Live Studio among them.
- **The inking reads as the record being counted, not as loading:**
  - At 800 ms every stroke has stepped to pencil. At 1x they look fainter, not gone.
  - At 1500 ms the front has reached "11 merged".
  - By about 2 s the front has inked to the transom, while the hull still settles.
  - It is quiet next to the hull, and should be.
  - Iris's question: "does anyone read it as the page still loading?" No. Nothing disappears, and
    the crests and counts stay in ink throughout.
- **What would make a visitor leave:** nothing structural. What costs attention is small, and it
  is all in the record's lettering, where the visitor's question is "is this real and current?":
  - **The foot's second line, "93 · The crew's record, drawn as a wake under his name · Forge,
    Lens, Probe · Gate",** is the crew's jargon. An executive can't tell who drew, checked, tested
    or approved from four bare names and "Gate". Its "93" also sits right under "92 sprints
    merged" with nothing to reconcile them.
  - **The newest week (from 30 Nov) carries 8 strokes but no count.** That follows Iris's ruling 5
    (`.crew/sprint/93/ruling-iris.md`). So the lettered counts (9 + 22 + 10 + 15 + 11 + 17 = 84)
    don't add up to the foot's 92, and the week that shows the crew is working now is the one
    left unlabelled.
  - **The caption's title, "Wake, in plan, at 19°28′",** is a naval architect's line. The caption's
    second line does the explaining, and it does it well.

### 1366 × 625: delivers it, all in one window

- **Read first: the name**, at y 84, 104 px, from first paint at 0.16 to 0.2 s. It is the LCP.
- **What else is in the one window:**
  - the role at y 193 and the lead at y 224;
  - the five systems in two columns beside them, from y 111 to 249;
  - the wake and the loft from y 311 to 561;
  - the count line at y 565, and the links at y 572.
- **The fold reads well at 1x.** "31 earlier, from 13 Oct" is lettered in graphite. This answers
  part of Iris's open follow-up ("read fix round 2's graphite fold words"). I didn't measure the
  13 px gap.
- **The facts in reach:** everything 1440 has, with no scroll.
- **What would make a visitor leave:** the same lettering points as 1440. This is the best-composed
  window of the four. The whole argument fits on one short laptop screen.

### 390 × 664: name first; the record unexplained

- **Read first: the name**, at y 64, 60 px, from first paint at 0.15 to 0.25 s. The LCP is the lead
  paragraph, which is bigger in area, but the name is above it and heavier.
- **Then, in order:**
  - the role at y 135;
  - the lead from y 166 to 282;
  - Case studies, Ask AI, Email, LinkedIn and GitHub as 44 px targets at y 290;
  - Read as page and the motion control;
  - the strip from y 347 to 507, with the loft's canvas at 224 × 149;
  - the key plan from y 524, with the first system wholly in view (y 577 to 657, "Several
    thousand", "~55%").
- **The facts in reach:**
  - the name, the role and the scale in the lead;
  - one system with two figures;
  - every contact link.
- **What is out of reach:**
  - the count line, at y 921;
  - the newest sprint's line, at y 940.
- **What would make a visitor leave:** not the loft (see call 1). The weak point is the drawing's
  meaning:
  - The wake's phone caption is "A crest a week, a stroke a merge."
  - Nothing in the window says merges of what, or by whom.
  - An executive who knows nothing of the crew sees a small chart beside a ship and moves on.
  - So belief 2 is drawn here but not claimed.

### 320 × 568: name first; facts are the lead's words only

- **Read first: the name**, at y 64, 60 px, from first paint at 0.14 to 0.33 s.
- **Then, in order:**
  - the role, with New York under it, at y 135;
  - the lead from y 184 to 300;
  - Case studies and Ask AI, then Email, LinkedIn and GitHub on their own row at y 353, all in
    view;
  - the strip from y 410.
- **The loft at the edge:** its canvas runs from y 451 to 600, so the hull lofts half below the
  fold. It works as a cue to scroll.
- **The facts in reach:** no wake draws here, by Ub's narrowing. No system or figure is in view
  either. The scale ("several thousand employees") comes only from the lead.
- **Out of reach:** the count line, at y 1083.
- **What would make a visitor leave:** on a small phone, belief 1 is carried and belief 2 is
  absent. That is the trade Ub made knowingly, and it is acceptable at this width.

### The throttled cold load (1440 and 390)

- **The name painted at about 1.2 s in the fallback face, and kept it for the whole visit.** This is
  `display: optional`, so the 150 px name, the figures and the body all read in a generic sans. The
  name is still first and still fits. But on a slow first visit the drawing-office identity, the
  site's taste claim, is gone.
  - Both throttled loads did this. All 12 fast loads showed the display face in my frames.
  - Plan risk 2 named this risk. Nobody has acted on it.
- **The loft started at 3.8 to 4.2 s, about 2.5 to 3 s after paint.** So on a slow phone or
  network the visitor meets the wake in ink for about 3 s, then sees it step to pencil and ink in
  again. Iris's review argued that most visitors meet the wake at or after the step. On this
  network model they meet it before.
  - At 1440 this is a gentle redraw, not a fault. At 390 the wake is too small for it to matter.
  - I don't recommend changing the inking. I do correct the premise: Iris estimated the loft at
    0.5 to 2.5 s after paint, and I measured 2.5 to 3 s on this model.

## Call 1: does a phone's loft still pull the eye from the name? No. No follow-up is warranted.

- **In time:** the name paints at 0.14 to 0.25 s, and the loft starts at 0.64 to 0.85 s (3.8 s
  throttled). The name has been on screen for half a second to two and a half seconds before
  anything moves.
- **In space:** the moving thing is a 224 × 149 canvas at y 374 to 523 (390 × 664), or y 451 to
  600 (320 × 568). That puts it under the name, the role, the lead and the links, and half below
  the fold at 320.
- **The cost:** it is the only shaded, moving object on the page, so it becomes the second thing
  the eye goes to, after the name. That is the order the milestone asked for: name, platform, then
  ship.
- **Sprint 91's reason for "no loft below 1024" is gone.** The loft played above the name then.
  Ua moved it below, so removing the loft would cost the phone its one moment and fix nothing.

## What the roadmap should take up next

None of the open follow-ups (`.crew/sprint/93/retro.json`) is a milestone. They are riders, and the
next milestone still needs planning on its own (my next job). In the order I'd ride them:

1. **The record on every phone (Iris's top follow-up, plus this demo's gap).** One S/M sprint.
   - The wake on tall phones (390 × 844, 412 × 780, the Android windows near 412 × 800). These
     are the common phone windows, and today they show no wake.
   - Every phone that draws the wake should name its subject in the first window. Either the
     caption says whose merges these are, or the count line rises above the key plan. The sprint
     measures which one fits at 390 × 664, the tightest window that draws the wake.
   - Without this, the milestone's belief 2 reaches desktops only.
2. **U15's weight (mine to decide), riding with 1, since both touch `components/wake.tsx`.**
   - `[data-wake]` passes 32,768 B near 29 Jan, and the page carries it twice (HTML and RSC).
   - It's dated, so it must be settled before late January.
   - My lean: weigh it compressed, as what a visitor pays, unless thinning the duplicate RSC copy
     is cheap. That is Forge's measurement to make in the sprint.
3. **The foot's lead line in plain words** ("Forge, Lens, Probe · Gate" means nothing to an
   executive). This one is new, from this demo. It rides with whichever sprint next touches
   `components/foot-record.tsx`.
4. **Lens's nits and the `/trials` 390 shift (Forge):** they ride with the next sprint that touches
   those files.
5. **A wake from 768 to 1023:** last. It means moving the body plan out of the band, for few
   visitors. It belongs in a milestone that recomposes tablets, if one comes.
6. **Iris's re-read of the fold words:** at 1366 × 625 "31 earlier, from 13 Oct" reads clearly at
   1x (above). Only the 13 px gap is left for her.

The fallback face on slow cold loads is also worth a rider, not a milestone: measure how often it
happens on Slow 4G, with CDP's platform fonts, as Ua's risk 2 asked.

## What I couldn't verify

- **Feel on a real GPU.** All of this was SwiftShader. Timing is real, smoothness isn't.
- **Firefox and Safari.** Firefox shows the wake still, by Iris's note; I didn't open either.
- **Dark mode, and the Calm and Off modes.** I didn't read them; Iris read them on Pixel's frames.
- **A deployed preview or production.** Neither was reachable, so these are localhost times, with
  one throttled model standing in for a real network.
