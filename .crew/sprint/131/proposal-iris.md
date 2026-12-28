# Sprint 131 proposal (Iris): Full voice

**One line:** the ship got its size. The claim it exists to prove still has none. The band gets a
title in the name's own face, set at deck size and taken from the record: **"His AI crew is drawing
plank 131."** during a run, and **"His AI crew laid plank 129."** between runs. Under it, at text
size, a line names the agents. Each run and each merge rewrites it, so a returning visitor reads a
new headline almost every visit, and none of it is decoration.

## What a visitor sees, at rest

**1440 × 900.** The sky doesn't change: the name at 150 px, the role, the bio and the key plan.
- **The band's title.** It takes the band's top-left, where the 13 px caption and the face's grey
  36 px number sit today. It is set in Sofia Sans Extra Condensed 700 at 44 to 56 px, in ink, on
  one line. "His AI crew is drawing plank 131." measures 418 px at 44 px and 454 px at 48 px in that
  face.
- **The plank number is boxed as the hull boxes it:** a dashed pencil box during a run and a solid
  ink box at rest. The title's box and the hull's are the same drafting callout, so
  the headline points at a plank you can see.
- **Under the title, at 17 px (the bio's size, not 13), the names line:**
  - during a run, "Atlas, Quill and Iris, now: plan the next milestone.", with the copper dot;
  - at rest, "Drawn by Pixel, checked by Lens, tested by Probe, merged on the checks alone, 28 Dec."
- **The caption folds into one 15 px line:** "The Theseus is this site: since 21 Dec it has replaced 7
  of its 22 planks."
- **There is room.** At x 300 to 540 the sheer is 539 to 556 px down and the band starts at 387,
  so the title and its lines have about 150 px of sky above the stern.
- **The hull stays at full size, untouched.**
- **No tool command is printed** (gap 6): "Quill: Read the keel's rules and the foot's link" is on
  production's first window right now.

**390 × 664.** The name, role, bio, notes and the cropped hull are as they are today.
- **The strip's first row becomes the title** at 28 px: "His AI crew laid plank 129." The live
  form measures 275 px of the 358 px column, and the box matches the hull's.
- **The names line follows at 16 px,** then the contact links.
- **Room is the hard limit.** The links' foot is at 649.9 against Full size's 662.3 budget. The
  title takes the room of today's 66 px number box and its three 13 px lines, not of a fact.
- **The plank the title names is lettered on the hull from the first frame.** Today a phone's only
  number for its first 3 s is 85, a plank no longer aboard (gap 2), and a 28 px "129" above it
  would contradict it in large type.

**From 768 to 1366** the band's three forms keep their places:
- **1366 × 625, column:** 397 px wide, so the title is set at 40 px (376 px).
- **1024 × 768, split:** about 60 px of sky over the stern, and the names line goes to the right
  column. This is the tightest window. It also clears gap 5: the face clips "jumpinc" and erases the
  band's top rule.
- **768:** the strip, as on phones.

Each form stays within 33 characters, so it holds one line wherever it fits, and the live, rest and
feed-down forms wrap alike. A swap therefore moves nothing.

## What's wrong today, measured

Read on 28 Dec, 12:13 to 12:40 UTC, from production (https://theseus-portfolio.vercel.app), live on
sprint 131. The browser was the suite's Playwright 1.64 headless shell on SwiftShader, in Full. The
script inventoried every text run painted in view at opacity 0.5 or more, 8 s after a cold load.

| Window | Chars in view | At 13 px or under | Words set at 24 px and over | Lines saying the crew is AI |
|---|---|---|---|---|
| 1440 × 900 | 1,449 | 1,131 (78%) | Theseus · Ruslan Shulga · 131 | 3, all 13 px (y 400, 462, 836) |
| 1366 × 625 | 1,494 | 1,176 (79%) | the same | 3, all 13 px |
| 1024 × 768 | 1,528 | 1,210 (79%) | the same | 3, all 13 px |
| 768 × 1024 | 1,057 | 658 (62%) | Theseus · Ruslan Shulga · 131 | 1, 13 px (y 717) |
| 390 × 664 | 668 | 451 (68%) | the same | 1, 13 px (y 586) |
| 320 × 568 | 395 | 196 (50%) | the same | 1, 13 px (y 450) |

- **A skimmer reads a name and a sprint number.** Read only the type a board member skims (24 px
  and over) and the page says "Theseus, Ruslan Shulga, 131" at every window. The second-largest
  words on `/` are a sprint number that means nothing cold.
- **Eight sizes step from 150 px to 12 px** (150, 36, 30, 21, 17, 16, 13 and 12), with nothing
  between the 21 px role and the name that makes a claim.
- **Belief 2 reaches no one who doesn't read 13 px.** This is Quill's gap 4, re-read today.
- **Names on the drawing:** makers are on 10 of 21 planks at 1440, 1 at 1366 and 1024, and 0 at 768
  and on phones (`.crew/sprint/130/demo.md`). The title's names line names the agents at every
  window, which answers gap 3 without a plank getting thinner.
- **The name's face.** On 2 of 9 cold loads in this session the h1 painted in Liberation Sans:
  - by CDP's platform fonts on 2 of 3 reads, while all 6 screenshot loads were in the display face;
  - with both woff2 preloads in the `Link` header, and the two woff2 responses ending 241 and
    293 ms after their requests, against `display: optional`'s 100 ms;
  - on one more load the bio fell back.

  So it isn't only sprint 130's fulfilled-document artifact, though this session's proxy adds
  latency. A title in the same face doubles what a fallback costs.
- **Hard gates on production today:**
  - axe: 0 serious or critical at 1440 × 900 (live) and at 320 × 568 with reduced motion;
  - no sideways scroll at 320;
  - CLS 0 and the LCP element text on all six loads (the h1 at 236 to 252 ms from 1024, the bio's
    `p` on phones, on this machine's CPU, not the slow phone profile);
  - no new placeholder seen;
  - impeccable's detector wasn't run.

**Today's scores, fresh against the calibration** (D ×2 / O ×2 / C / F), with my chain from sprint
123's canvas in brackets:

| Window | D | O | C | F | Weighted |
|---|---|---|---|---|---|
| 1440 × 900 | 9 | 9.5 | 8.5 | 8.5 | **9.0** (9.1) |
| 1366 × 625 | 9 | 9.5 | 8 | 8.5 | **8.9** (8.9) |
| 1024 × 768 | 8.5 | 9.5 | 7.5 | 8.5 | **8.7** (8.75) |
| 768 × 1024 | 8.5 | 9 | 8 | 9 | **8.7** (8.7) |
| 390 × 664 | 8.5 | 8.5 | 8 | 8.5 | **8.4** (8.5) |
| 320 × 568 | 8 | 8 | 7.5 | 8.5 | **8.0** (8.0) |

At 1440 it now matches the owner's Oryzo (9.0): one object with weight in a calm frame. What holds
it there is that Oryzo's confident type says what the object is, while ours says only who owns it.
Functionality drops half a point everywhere for the same reason: the page's reason to exist is
hard to scan. 1024's craft is gap 5.

## What it serves (PRODUCT.md)

- **Belief 2 at a glance.** "His AI crew" in the name's face, as the second line a skimmer reads,
  with the agents' names under it, at every window.
- **Belief 1 first.** Stop rule 3 holds the order. If the title is read before the role, the role
  takes the same deck size (sprint Vc). "VP Engineering, AI Platform" measures 361 px at 44 px.
- **Principles 2 and 3: show the crew honestly.** Every word is the record: the pencil's or the
  newest plank's number, its date, the signatures and how it merged. It says what the crew is doing
  or last did, never a command.
- **Principle 4: one new signature, and it is at rest.** The headline is the crew's live work. It
  adds no new motion and needs no press.
- **The returning visitor.** Seven merges landed from 21 to 28 Dec, and runs start several times a
  day, so a weekly visitor never sees the same title twice.
- **Accessibility.** The title is server HTML in reading order after the title block. It replaces
  the face's `aria-hidden` number and reads without WebGL, script or motion.

## Defaults I'm steering away from

- Another mark on the hull, or a bigger hull.
- The giant-claim hero: a 150 px "His AI crew builds this site" beside or instead of the name. It
  inverts beliefs 1 and 2.
- A stats strip ("129 sprints · 7 agents · 0.1% original").
- A ticker of the crew's commands, which is a self-typing terminal by another name.
- Agent avatars.

**Set aside:**
- **"Five ships."** Every 22 merges replace a whole hull, so five pencil hulls could stand behind
  today's: the paradox in one image. But at full size the band has no sky left to hold them, and
  stacked sheers read as speed lines. It would also pull the archive, which the brief keeps one
  click deep on `/log`, onto `/`.
- **The livery** ("THESEUS" on the bow): it says the name, not the claim.

## Sprints (each leaves the site whole)

1. **Va, the band's title (M, Forge).** From 768 in the wide, column and split forms:
   - the title and names line, server-rendered in rest, live and down, with the chunk's live swap
     writing the same markup;
   - the caption folded to one 15 px line.

   Riders:
   - gap 5 (1024's clip and rule);
   - gap 6 (the tool line leaves `/`; Atlas's call as a crew habit, and I recommend it);
   - the display face read on 20 cold loads from CI's runner. If any falls back, `swap` with the
     fitted fallback is tried and CLS re-read.
2. **Vb, the phone's title (M, Forge with Pixel).** The title at 26 to 28 px below 768.

   Riders:
   - gap 2: the named plank is lettered from frame 1, and the replay starts after it;
   - gap 1: a live box with under a third of it in frame hides or leads in.
3. **Vc, one hierarchy (M, Forge).** Three sizes in the first window: the name, the deck (the
   title, and the role if stop rule 3 needs it) and text. Every sentence that makes a claim is
   15 px or more: the caption, the since line and the foot record. The key plan's tabular 13 px
   stays.
4. **Vd, the demo (S, Quill, notes only).** Cold reads at the six windows, at rest and live, first
   visit and return.

## Stop rules on the canvas, before Va

I score fresh and on my chain, and hold the rules to the stricter. If any one fails, the milestone
doesn't start, and the plan goes to Quill's.

1. **Size of the claim.** The line saying the crew is AI is in the first window at all six
   windows, in the name's face:
   - at least 3× today's 13 px from 1024 (39 px);
   - at least 2× on phones (26 px).

   Below that it is polish.
2. **The skimmer's read.** The words at 24 px and over, top to bottom, give the name, then the
   role if raised, then the crew line with "AI". No bare sprint number stands at that size.
3. **Belief order, read cold by Probe or Quill, not me.** At 1440 × 900 and 390 × 664:
   - the role and employer are named within 2 s;
   - "built by AI agents" within 3 s (La's rule was 5 s);
   - and the title is not read before the role. If it is, the canvas draws Vc's raised role, and
     that must pass too.
4. **Facts and size kept.**
   - Everything in today's first window stays there at all six windows.
   - The hull keeps at least 95% of today's painted area: still at least 2× 20 Dec's at the three
     desktop windows and 1.5× at 390.
   - The contact links' foot stays within Full size's budgets: 868.2, 598.1, 751, 434.3, 662.3
     and 565.7.
5. **One fit for every state.** The live, rest dated, rest undated and down forms each hold the
   same line count at every pinned window in CI's shell, at the widest three-digit number.
6. **Scores, beating production at all six windows:**
   - rest at 1440 × 900 at least 9.2;
   - live at 1440 at least 9.2;
   - 390 × 664 at least 8.8.

**Later:**
- **Va reverts** if the title is read before the role and Vc can't fix it.
- **The names line is cut** if a cold reader reads it as noise.
- **Vb's delayed replay is cut** if it delays the name's paint by a frame.

## Budgets

- 0 B of script on `/` outside the 3D chunk (B2.10).
- The chunk at most +2 KB gzip across the milestone; Va records the base on main. That buys the
  swap's words and nothing new in 3D.
- `/`'s HTML at most +1 KB brotli: the title replaces the face's number and the caption's clauses.
- 0 new font files or weights. The title is the h1's face at 700, already preloaded.
- CLS 0 through every swap (rest to live, a merge, a return's since line). The LCP element stays
  text and paints no later than today. INP at most 200 ms on the slow profile, at most 8 draws a
  frame.

No sprint touches an owner path or edits `content/`, and none needs an owner answer to start:
- **The words:** the title and names line are crew copy built from the records (numbers, dates,
  signatures from `retro.json`), as today's caption is.
- **The role:** keeps its words, and only its size may change.
- **The fit file:** `lib/trials-fits.ts` changes with its reasons, as in La.

The direction is an Owner's pick that can be undone, as for any L work.

## What I couldn't verify

- **Not read:** a real GPU, Safari, Firefox and a real phone.
- **Not run:** the slow phone profile and impeccable's detector.
- **Fonts:** the fallback count went through this session's proxy, so its rate on a real
  connection is unknown.
- **Load cap:** Vercel's firewall answered 403 to 11 cold loads in a row after about 20 in half
  an hour, so I stopped counting there.
- **The title's fit is measured from text widths and the screenshots' sheer, not built.** The
  canvas has to prove it, at 1024 × 768 first.
- **Quill's proposal:** not read, by design.
