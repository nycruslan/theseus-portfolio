# Sprint 95 proposal (Iris): Revised since your visit

## The outcome a visitor sees

A visitor who comes back to `/` sees what the crew changed since they were last here. Each part of
the sheet that a sprint has rebuilt since their last visit sits inside a revision cloud, the
draftsman's scalloped line round a change, with a delta (Δ) lettered with that sprint's number. One
line in the foot says it in plain words: "Since your visit on 3 Dec: revisions 92 to 94, clouded."
Inside each cloud, for a beat, whatever stood in that place at their last visit shows in pencil
before the ink settles: the old plank under the new one.

Every part of the sheet also carries its Δ all the time, as a real drawing does: the title block,
the key plan, the wake, the strip and the foot, then each section below. A first-time visitor sees
the newest revision clouded, with its note in the foot: "Last revised: the wake, in sprint 94 on
5 Dec. Pixel drew it, Lens checked it, Probe tested it, the gate approved it." (Quill words it.)

On a phone, the Δs sit at the right ends of the parts' rules, and the cloud wraps the part with its
caption. The name, role, lead and links still come first.

## The belief and the principle

- **Principle 2, made literal.** "Every visible change of the ship maps to real work by the crew."
  Today that mapping lives on an abstract hull whose seats rotate, one per merge. Nobody can point
  at the page and say which part an AI agent built. With this milestone, the page is the ship and
  its parts are the planks.
- **Belief 2, at the point of use.** A board member's question, "what did the agents actually
  do?", is answered by the page they're reading. Each part says which sprint last built it, and
  the note says who drew, checked, tested and approved it, which is principle 3.
- **Belief 3: the drawing's own convention, carried through.** The sheet has had a revision block
  since the redesign, but no row says where on the sheet it changed. On a real drawing every
  revision has its delta on the sheet and a cloud round the change. The convention is half-built.
- **The returning visitor, by design.** PRODUCT.md asks for "work a returning visitor would
  notice", and STATE.md records sprints 68 to 85 spent on fixes nobody noticed. This milestone is
  the mechanism that makes every later sprint noticed, truthfully, with no extra work per sprint.
- **Principle 4's moment:** on a returning visit, the pen clouds what changed, and the old plank
  shows in pencil under the new.
- **Belief 1 is untouched.** The name, role, lead and key plan keep their places, and the name is
  never clouded on its own.

## Production today, scored

I read production (https://theseus-portfolio.vercel.app) on 5 Dec, 01:42 to 02:10 UTC, with sprint
95 drawing. The browser was Chromium 1243 with `--use-gl=swiftshader --enable-unsafe-swiftshader`.
I warmed the fonts, then shot a fresh load settled. A cold visit at 1440 × 900 played the whole act:
`landed` at 582 ms, `lofting` at 815 ms, `settled` at 2,951 ms.

| Window | Measured | D ×2 | O ×2 | C | F | Weighted |
|---|---|---|---|---|---|---|
| 1440 × 900, at rest | h1 y 98–227 at 149.76 px; key plan y 98–484; band y 512–826; links y 842–868 | 8.5 | 9 | 8.5 | 8.5 | **8.7** |
| 1440 × 900, with the act (my Uc read, which holds) | | 9 | 9 | 8.5 | 9 | **8.9** |
| 1366 × 625 | h1 y 84 at 104 px; band y 311–561; foot y 561–609 | 9 | 9 | 8.5 | 9 | **8.9** |
| 390 × 664 | h1 y 64 at 60 px; strip y 347–507; first system from y 577; foot record at y 921 | 8 | 8.5 | 7.5 | 8.5 | **8.2** |
| 320 × 568 | strip y 410–597, its canvas half under the fold; no wake; no system in view | 7.5 | 8 | 7.5 | 8 | **7.8** |

**What holds it down:**
- **At 1440:**
  - The sky under the lead is empty from y 359 to 512.
  - The foot's second line reads "95 · In progress · — · — · drawing now". It's the crew's
    jargon, and the dashes stand for roles nobody has filled yet.
  - The newest week's strokes carry no count.
- **At 390:**
  - The settled hull covers the strip's station numerals 3 to 8 and half of 9, and "10" runs into
    "Base".
  - The wake is one crest and an arm, captioned "A crest a week, a stroke a merge." Nothing says
    whose merges they are (Quill's demo gap).
- **At 320:** "10" meets "Base", and the hull lofts half below the fold.
- **A correction to my own number:** I scored 390 × 664 at 8.6 in sprint 94, on Pixel's frames.
  At rest on production I read 8.2, because I hadn't weighed the hidden numerals then.
- **Against the calibration:** the first screen is Oryzo's kin (9.0): one object under confident
  type. What Oryzo has that we don't is the object at hero scale and the material's weight. At 8.7
  to 8.9 we sit with 'kin (8.7) and Lusion (8.5), and I don't hold us higher.

## Why it's the boldest change that helps most

**Today a returning visitor can't see what changed.** Someone who looked on 3 Dec saw the hull fill
the band, with the name at y 567, bottom right. The crew then rebuilt the whole first screen in
three sprints (92 to 94). Coming back today, that visitor meets a different page, and nothing on it
says so, or says who did it. Someone who looked yesterday sees a few more strokes in the wake and
a new number in the foot. The site's own subject, that it is rebuilt in public plank by plank, is
the one thing it doesn't show on itself. The hull says it as a metaphor; the Log says it in a
table.

**It's bold because it changes what the page is.** The milestone doesn't add a feature; it turns
the page into its own record. No portfolio documents its own construction on its own surface. A
neighbouring site can copy the clouds, but it can't truthfully copy the record under them, which is
PRODUCT.md's positioning word for word.

**The sketch.** I injected Δs and clouds into production's real `/`, settled. The sprint numbers
come from `git log` on each part's component, not from a parts record. The scripts and shots are in
my scratchpad:
`/tmp/claude-0/-home-user-theseus-portfolio/8c6ae589-4c0a-5bb6-bb82-1142a1e27cd2/scratchpad/iris95/`
(`clouds.cjs`, and `shots/cloud-*.png`).

| Window | First visit (the newest revision clouded) | Returning visit (last here at 92) |
|---|---|---|
| 1440 × 900 | Five Δs, each at its part's corner on the sheet's rules, none on text. The wake's cloud runs x 26–665, y 520–818, 8 px inside the band's rules. It reads as drafting, not markup. The links don't move (y 842–868). | Wake and strip both clouded. Two clouds fill the band, the busiest frame I made. Adjacent clouds should merge into one, with both Δs on it. |
| 1366 × 625 | The wake's cloud runs x 26–754, y 319–553, and leaves 4 px to the wake's caption. Here the cloud must follow the zone's own rules, scalloping the band's rule, rather than draw a free line inside. | — |
| 390 × 664 | The title's Δ clipped at the left edge, and a free cloud crossed the wake's caption. So on phones the Δs go at the right ends of the parts' top rules, and the cloud wraps the caption too. | — |

**What the sketch says about the frames:**
- **Δs at 24 px with 11 px numerals are too small at 1x.** The canvas draws them at 28 px with
  12 px numerals at 650 weight.
- **The foot's note holds about 127 characters at 13 px in 1440's 614 px column, and about 120 in
  1366's 600 px.** It must stay on one line, or the links leave 900 and 625. My 140-character draft
  overflowed.
- **The first-visit frame is calmer than I feared.** The Δs read as part of the sheet's frame. One
  cloud draws the eye to the crew's newest work, and here that's the record itself.

**Defaults it steers away from:**
- "What's new" badges, NEW pills and changelog modals;
- "Welcome back" toasts and red and green diff highlights;
- a before-and-after slider and a timeline scrubber;
- git-blame tooltips and a "last updated" date in the footer;
- a glowing outline round the changed part.

**Rejected:**
- **The hull's 22 planks remapped to the site's 22-odd parts.** It's the purest form of the idea:
  a plank per part, replaced when its part changes. But it rewrites the yard and the ghost hull's
  story ("at sprint 23 the last original leaves"), which 40 sprints of `/log` are built on.
- **The live crew's activity on `/`,** as `/crew` streams it. It duplicates `/crew`, puts a poller on
  `/`, and shows nothing between sessions.
- **A Δ that lights its plank on the hull.** The seats rotate, so a part from sprint 60 that still
  stands would point at a plank the hull has already replaced. That mapping would confuse the very
  claim it serves.
- **A bigger hull.** It re-proportions the sheet without adding a moment, and name-first won on
  merit.
- **The sea.** My own stop rule cut it twice, at 7.8.
- **The live part in pencil:** a pencil cloud round the part the sprint now drawing is rebuilding.
  `/` can't know that part: the sprint's branch isn't on main, and the Studio's feed carries only
  the goal. It waits for a feed field the crew doesn't own.

## What changes on `/`, and its script cost

**Throughout the milestone:**
- **The marks (Δ).** An inked triangle per part with the number of the newest sprint that changed
  that part. It's HTML lettering at a fixed px over a non-scaling triangle, like the drawing's other
  lettering. Its accessible name is "Revised in sprint 94". It isn't a link, so the first screen's
  Tab stops don't change.
  - On the first screen the parts are the title block, the key plan, the wake, the strip and the
    foot.
  - Below the first screen each section head carries its Δ: Revisions, Work, Case studies (each
    plate), Projects, Stack, Education and Contact.
  - A part last changed by the owner's own session carries "Owner", not a number. #105 did this
    once to the title block, before sprint 92 rebuilt it.
- **The clouds.** A 1 px ink scallop with a 16 px chord (11 px on phones), as a CSS `border-image`
  on the part's own box. That costs 0 B of script and no layout. Where a zone's rule would double
  it, the scallop replaces that stretch of rule.
- **The note.** The foot's second line, which is today's revision line, becomes the clouded
  revision's note in plain words, on one line. That rides Quill's demo follow-up.
- **The Revisions table** gains a Part column, saying which part each revision changed, as a real
  revision block names its zone.

**The script:**
- **Da: 0 B** on `/`. The marks, the newest cloud and the note are server HTML from a parts record.
- **Db: at most 400 B decoded,** inline. It reads and writes one number in `localStorage`, the
  newest revision this browser has seen. It marks the parts revised since then before first paint,
  and swaps the note's words inside the line's held height.
  - B2.10 has 10 B left, so reopening it is Lens's call, with the reason in the PR.
  - Nothing is sent anywhere, and there's no cookie.
  - With scripts off, or with storage blocked, a visitor sees the first-visit state, which is still
    true.
- **Dc:** at most 30 KB of pencil trace per returning visit, fetched after first paint with low
  priority. None on a first visit.

**What stays:** LCP stays text (the h1), CLS stays 0, and the 3D chunk keeps its 250,000 B cap. The
loft, the inking and the bar don't change. Calm, Off, reduced motion, print and forced colours get
every cloud drawn and still (in forced colours, as CanvasText).

## Sequence

1. **Da (M, Forge): the marks.**
   - **The parts record.** A crew script (not a `package.json` script) maps each part to its
     component files and its CSS selectors in `app/globals.css`. It writes, per part, the newest
     merged sprint that changed it, and commits that as JSON beside the merge records, run with
     `merge-record.mjs`. A change to the `:root` tokens alone doesn't count against every part.
   - **On `/`:** the Δs, the newest revision clouded, the note in plain words, and the Part column.
   - **Riders:**
     - the phone wake's caption names the crew;
     - the station numerals under the phone's settled hull, and "10" against "Base".
   - **Probe first:** a contract mutant run names every kept check that reads the foot's revision
     line, the first windows, the Tab order and `/trials`' fits.
2. **Db (M, Forge, then Pixel): since your visit.**
   - **Since your visit:** the inline script, the since-note, and up to three clouds. They're the
     newest revisions first, adjacent clouds merge, and the rest are counted in the note ("and 2
     more below"). When the whole first screen changed, the note says so rather than clouding the
     sheet.
   - **The pen:** in Full, once a visit, after the hull settles, each cloud is drawn scallop by
     scallop in revision order (about 0.5 s each, 1.6 s at most), then its Δ inks.
   - **The Log:** `/log` and `/crew` take their Δs and since-clouds if the sprint has room. If not,
     they become Dc's rider.
3. **Dc (M–L, Pixel and Forge): the old plank under the new.**
   - **The captures:** the merge-record step also shoots production's first screen at
     1440 × 900 and 390 × 664 for each new revision, and traces it to pencil line art in WebP (at
     most 30 KB each, committed). Captures start with Dc: visits before that get clouds without the
     pencil.
   - **On a returning visit:** inside each cloud, what stood in that place at the visitor's last
     visit shows in pencil, registered to the sheet's frame. It lasts for the pen's beat, then
     leaves as the ink settles.
   - **Quill's demo:** a scripted returning visitor, at 1440 × 900, 1366 × 625, 390 × 664 and
     320 × 568.

The site stays whole after each sprint:
- After Da, every visitor sees true marks and the newest cloud.
- After Db, a returning visitor sees what changed.
- Dc only adds the pencil, and the milestone stands without it.

No sprint edits `content/` or touches an owner path.

## Stop rules

- **On the canvas (Step 2):**
  - **The first-visit still must beat production at rest:** 8.7 at 1440 × 900 and 8.2 at 390 × 664.
  - **The returning visit's storyboard must beat production's act:** 8.9 at 1440 × 900.
  - **Design quality must not fall below production's** (8.5 at 1440, 8 at 390). That's the clutter
    test: the concept can't buy its score with a busier sheet.
  - **Originality must be at least 9.**
  - **A viewer must be able to say what a Δ and a cloud mean from the sheet's own lettering,** at
    both 1440 and 390.
  - If any of these fails, the milestone doesn't start and the next run plans again. Marks without
    clouds would only be polish.
- **After Da:** it must read better than production at 390, 1024, 1366 × 625 and 1440, and every
  contact link must stay in every pinned first window. Otherwise the first screen reverts to main's
  and the milestone stops.
- **Truth:** a part whose Δ the record script can't derive from git, or whose Δ disagrees with that
  sprint's diff, carries no Δ.
- **Db:** if the script needs more than 400 B decoded, or Lens doesn't reopen B2.10, the since-state
  is cut. The milestone ends at Da, where every visitor still sees each sprint's newest cloud.
- **Dc:** the pencil is cut if, on the canvas or in Quill's demo, it reads as a glitch or a loading
  artefact. It's also cut if a returning visit costs more than 30 KB, or a first visit costs
  anything.

## Risks

- **Redlining.** A cloud round someone's résumé can read as a correction. The guards:
  - the name is never clouded alone;
  - the clouds are the sheet's 1 px ink, with a fixed scallop;
  - there are at most three clouds, and adjacent ones merge;
  - the Δs are 28 px.
  - My busiest sketch frame (two clouds filling the band) is the limit, and the canvas has to beat
    production with it.
- **The executive may not know the convention.** A Δ is an engineer's mark, so the plain-words note
  carries the meaning. The canvas tests the words at 1440 and 390, and "Clouded" may lose to "Last
  revised".
- **Attribution is honest only at part level.**
  - `app/globals.css` is 8,567 lines that nearly every sprint touches, so the script reads its
    hunks by selector, and Lens checks the record against the diffs.
  - CI's checkout is shallow, so the record is computed in a full clone and committed, as
    `merge.json` is, with calibration rows of its own.
  - A one-line fix counts as a revision. That's why the word is "revised", not "rebuilt".
- **Notes-only sprints, like this one, change no part.** Once sprint 95 merges, the newest revision
  is 95, but the cloud stays on 94, because 95 changed nothing on the sheet. The note's words have
  to make that read as true, not as a typo. Quill's demo already flagged a "93" right under "92
  merged".
- **Spec churn.** These kept checks are expected to go red:
  - the foot's revision line (the plain-words checks and the live-layer specs);
  - B1.1's first windows, at the note's length;
  - W6's stillness, since the pen moves after settle;
  - U15's weight, which falls due near 29 Jan anyway;
  - `/trials`' fits, since Δs sit on the frame.

  Probe's contract mutant run names every red before Da's build.
- **Dc's pencil.** Registration holds only at the captured windows, so other windows scale the
  nearest capture to the sheet's frame. If that misregisters into a glitch, the stop rule cuts the
  pencil. The repository grows about 40 KB per sprint, so Dc keeps the newest 30 captures.

No sprint edits `content/` or touches an owner path. The facts keep their words, and only what the
sheet says about itself is added.
