# Sprint 130: decisions

## 1. The work is Le, the demo, as S and notes only (Atlas)

The pre-flight said start (sprint 130, after #217 merged), with nothing open and no owner goal. The
milestone "Full size" has one sprint left, Le: Quill's cold reads at the six windows, at rest and
live, on a first visit and a return (`.crew/sprint/123/plan.md`, "Le: The demo"). It is S and
touches only notes, so no contract, no Probe checks and no builder. Fixes the demo finds go to the
roadmap as follow-ups for the next sprint that touches that code; none rides here.

## 2. Production is the demo's site (Atlas)

This branch adds only notes, so main's build is the product under read. Production
(https://theseus-portfolio.vercel.app, deployed from #217) is reachable from this session; the
owner's domain and Vercel previews may not be, as in sprint 122. Quill reads production, with sprint
122's method for rest reads (a saved rest render, `/api/crew` refused) while the feed is live on
this sprint.

## 3. The demo closes the milestone; its gaps ride along (Atlas, on Quill)

Quill's verdict (`demo.md`): the promise holds where a visitor looks first, at all six windows, on
48 cold loads. Gap 1 (the live phone's newest number cut at the band's edge) breaks the clearance
stop rule during a run; it is a fix, so it rides with the next sprint that touches the phone's
labels rather than reopening the milestone, as decision 1 says. Every gap is under Later in
`ROADMAP.md`, "Riders from Full size", with its owner. "Full size" moves to Finished; the next run
plans the next milestone, with "His rules, opened" queued and gap 4 ("AI" only at 13 px) beside it.

## 4. 128's and 129's merge records ride here (Atlas)

Sprint 129's run didn't run `.crew/sprint/32/merge-record.mjs` (`.crew/STATE.md`, "The merge
records"), so 128 and 129 had no `merge.json` and `/` left them undated (Quill's gap 9). This run
wrote both (#216 at 2026-12-27T10:40:46Z, #217 at 2026-12-28T03:10:24Z); no clock change lies
between them and GitHub's times. Quill's gap 6 (Atlas's command descriptions read as first-screen
copy in the live feed) stays open as sprint 122's was: it is the Studio's presentation of this
session's lines, and the descriptions are already short plain lines.

## 5. Fix round 1: the close-out seats 5.0 newest, and nine checks went red (Atlas, Probe, Pixel)

CI on da155b7 went red in six shards though the PR was notes only: the close-out's retro and the
two merge records make 5.0, the led-out, edge-on seat, the newest (and shift the washes). Brief:
`brief-fix-1.md`. Eight were the checks assuming a deep, lettered, pickable newest seat or a pixel
read finer than the page can show; one, E12, was the page: the key's newest-week swatch read 5.0's
seam ink and showed near-white in dark (Pixel, `lib/model/mount.ts`, a face point counts only 2.65
px inside the face). Probe fixed W10, PF2, MI1, MI10, B3.16, Q5, CL1/CL3 and G3 without retiring
any; the changed assertions are listed in the PR for Lens. The PR is no longer notes only, so its
size moves to M. Follow-up (Probe, Iris): G3's fill read can't yet tell a flier from a real change
inside 6 samples.

## 6. Fix round 2: G3's exemption reads the flier, not the plank (Probe, on Lens)

Lens on e472302 found G3's round-1 exemption also excused an untouched plank fading by itself, and a
blink could reset it. Probe's rewrite names a sample only while the replay plays and a flier's paint
or a replayed seat is read over the plank, at most 8 a replay with no reset, and now reads planks
that map no pixel (skipped since before this sprint). Lens's mutants (dim, blink, opacity 0.9) go
red. Both nits taken: B3.16's leader ends within 1 px of the box's border; Q5 and MI10 say why they
skip on a deployed base with 5.0 newest. CI on e472302 was green on all twelve shards.

## 7. Lens on 4a636a4: the description, then ship (Atlas)

Lens's one Important was the GitHub description, read before it was replaced with `pr.md`; it is
replaced, and the review re-requested. Its retro nit is taken (Lens's counts, the run's minutes,
three wentWrong items; the makers' gap stays under Later in `ROADMAP.md`). Its pre-existing note
(leaderUp's comment above dottedLeader in `e2e/motion.spec.ts`) rides with Probe's next touch.

## 8. Lens on fc86fcf: Q5's pinned seat from its own records (Probe, on Lens)

Q5's pinned site found 129's seat through today's `SEATED`, which loses 129 once 2.2 is seated
again 21 merges on. It now reads `seatsOf(retrosUpTo(129))`, as home-makers does; MI10 reads no
seat and needed nothing. Nits taken: CL3 reports and caps (3%) the film it drops as leaders' ink
(0.1 to 1.0% measured); Probe's memory gives G3's cap as 8; leaderUp's comment sits on it. This was
Lens's second fix round; a third would cut scope.
