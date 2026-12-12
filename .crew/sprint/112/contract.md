# Gb's contract: live while you look (Atlas, sprint 112)

**The outcome.** A visitor who reads `/` while the crew is at work sees the pen's words change
without a reload: about every 30 s the label from 1024, and the crew line below it, take the
feed's newest words in place, with nothing on the page moving. When the run ends while they read,
the page becomes today's resting `/`, and the asking stops. A visitor who lands on a render that is
old (the prerender after a quiet spell, which reads down) still gets the live words, at the first
answer.

The milestone is "Drawing now" (`ROADMAP.md`); the plan is `.crew/sprint/110/plan.md` ("Gb"), the
design Iris's canvas with her answers in `.crew/sprint/110/direction-iris.md` (answer 8: the time is
the answer's own clock; poll at load only when the served words are over 60 s old). Ga's rule for
the words, `.crew/sprint/111/contract.md` ("The rule"), is unchanged and is the swap's oracle.

**Size: M.** Probe runs the contract mutant and writes the checks first; Pixel builds (the chunk is
his), with Forge only if the server's markup must change; Iris reads the running build.

## The rule (briefed word for word to Pixel and Probe)

- **Who asks.** Only the 3D chunk, only on `/`, and only in **Full** with WebGL 2. Off, Calm
  (which reduced motion chooses), refused WebGL, forced colours, scripts off, `/read`, `/log` and
  `/crew` never ask `/api/crew` from this code. `/crew`'s own poller (B4.25 to B4.32) is untouched.
- **When it asks.**
  - **At load,** once the chunk has mounted: one request when the served render is not live or
    open, or its `asOf` is more than 60 s before the browser's clock. A fresh live or open render
    (60 s or younger) waits for the first 30 s tick instead.
  - **Then every 30 s,** while the newest answer is live or open (judged by Ga's rule, with the
    10-minute stale rule at the browser's clock) **and** the tab is shown. Hidden stops the timer;
    shown again asks once at once if 30 s or more have passed, then resumes the 30 s rhythm.
  - **It stops for the visit** when an answer is resting or down (or stale), or the mode leaves
    Full. Pressing Full again later doesn't restart it; a reload does.
  - A failed or slow request (over 10 s) counts as no change: the words stay, the next tick asks.
- **What the swap shows.** After each answer the label and the crew line read exactly what the
  server would render for that answer at that moment (Ga's rule, the same caps and both forms):
  - live to live, or open to open: the words and line 2's time change in place;
  - rest or down to live or open: the label and the live crew line appear, placed as the server
    would place them for the current pencil seat, including the leader's slide;
  - live or open to rest, down or stale: today's resting words and markup, the label gone, the
    crew line's dot gone.
  The words come from one module both the server and the chunk use (`lib/pen-words.ts` and
  `lib/pen-leader.ts` today), so they can't drift apart.
- **What never moves.** A swap draws no WebGL frame and moves nothing above the band; CLS stays 0
  (the label lives in its own box on the band, as in Ga). No focus change, no live region: the
  label is plain text, as Ga ruled (no announcement every 30 s).

## Checks (Probe writes them failing first, with a fresh prefix he picks)

All on `page.clock` with `/api/crew` answered from fixtures (crew-live's method), at 1440 × 900 in
Full unless named.
1. **The swap.** Served live with fixture A, the answer becomes B (another agent, another line,
   a later `asOf`): within one 30 s tick line 1 and line 2 equal the oracle's words for B, and line
   2's time is B's `asOf`. Live to open gives open's words and graphite leader. Also at 390 × 664:
   the crew line's names change.
2. **The ends.** Live to resting: the page's label and crew line equal the resting server render's,
   and no request follows in the next 10 fake minutes. The same for down and for a live answer past
   the stale rule.
3. **The old render.** Served down (the suite's own server), the answer live: the first request
   goes at load, and the live words show within 2 s of the chunk's mount. Served live with an
   `asOf` 5 minutes old: a request at load; 30 s old: none until the first tick.
4. **Nobody else asks.** No request to `/api/crew` from `/` in 10 fake minutes, live answer, in:
   Off, Calm, reduced motion, refused WebGL, a hidden tab (and one at once on shown, past 30 s).
   None from the chunk on `/log` or `/crew` (`/crew`'s own count unchanged from today).
5. **Nothing moves.** Through every swap in 1 to 3, at 1440 × 900, 1366 × 625, 1024 × 768 and
   390 × 664: CLS 0, every contact link and everything above the band where it was, the label one
   box clear of the hull and plank numbers by 4 px as L2 reads it, and no WebGL frame drawn by the
   swap itself.

## Kept checks this touches (named before the build)

- **`live-layer.spec.ts` B4.23,** "with WebGL on the same 3D chunk": rewritten to "the 3D chunk
  within the milestone's +4 KB", for Lens, reason: the chunk now carries the poll by design. Its
  WebGL-refused clause is kept unedited.
- **B2.10** (`read.spec.ts`, 0 B of script on `/` outside the chunk) and `/crew`'s 16,384 B budget:
  unedited.
- **The stillness reads** (B4.21's 0 frames in 2 s, B3.16, B3.23, W11, W17): unedited. The load
  request on the down server is the one new thing in their window; Probe's mutant run says whether
  any reads it, and the contract is amended before the build if one does.
- Anything else the mutant run turns red is listed in `decisions.md` before the build.

## Budgets

- 0 B of script on `/` outside the chunk; the chunk at most **+1,536 B gzip** over main's, leaving
  the milestone's +4 KB room for Gc and Gd (Ga spent 904 B).
- `/`'s HTML unchanged except attributes the chunk needs to read the served state, at most +64 B of
  E23's remaining 182 B.
- CLS 0; LCP still the h1's text; at most 8 draws a frame.
- The suite's count stays a multiple of 4; shard times read before the label.

## Out of scope

The marks (Gc), a merge while you look (Gd), `/crew`, `/read`, `/api/crew`'s answer or caching,
and `content/`.
