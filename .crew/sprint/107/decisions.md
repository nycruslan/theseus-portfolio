# Sprint 107's decisions (Fb)

1. **The work (Atlas).** The pre-flight after #187's merge said start 107; the roadmap's next
   sprint is Fb. The contract is Atlas's, from Quill's plan and Iris's calls 3 and 4, with three
   calls the plan left open:
   - **Leaving and refit share one order,** the merge order of the planks going in. It reads as
     the record in both directions, and it is the order the key and the sentence already use.
   - **The replay starts on the settled frame for every count, one included,** so E19's start at
     the loft's 92% retires. One clock for every count is the roadmap's rule ("it runs on the
     settled frame, never the loft's clock"), and a single plank on a second clock would be a second
     moment to keep.
   - **The sentence's swatch legend waits for Fc,** which brings the 2D marks: it is HTML and CSS on
     `/` and Forge's, while Fb stays in the 3D chunk.

2. **The server's hooks for the replay (Pixel).** The chunk needs the replayed seats in the order
   and each one's leaving plank. The server already put Ec's on the sheet drawing's wrapper,
   `main > [data-plan]`, so the replay's go there too, with no new element:
   - `data-in`: the replayed sprints in the order, space-separated (new).
   - `data-out`: each one's leaving plank, aligned with `data-in`: a sprint, or `original` (before,
     one value).
   - `data-out-wash`: each leaving plank's wash, aligned, `-` for an original (before, one value).
     It is absent when every leaving plank is an original. One value applies to every entry: the
     server writes one when they all agree, and Probe's `paintSeats` writes `3`.
   - **Both sprint lists are written as runs:** three or more sprints in a row, each one more than
     the last, read "a-b". Today's page reads `data-in="86-106" data-out="64-84"
     data-out-wash="3"`, and the early site's reads `data-in="1-15 17"` with sixteen `original`s.
     Written out in full, the early site's `/` came to +269 B gzip over E23's 28,410 against its
     +256 (Probe's G7 on `c502394`).
   - With one replayed seat, all three read exactly as Ec's did.
   - The chunk maps each sprint to its seat by `path[data-sprint]` in the wide drawing, and copies
     `data-in` and `data-out` to `data-moment-in` and `data-moment-out`.
   - **The rule lives in `lib/ship-key.ts`** (`replayOf`, returned as `shipKey(...).replay`), beside
     `sinceOf`, so the sentence's `data-count` and `data-in` count the same planks by construction.
     The leaving plank is `seatPlanks` over the merged sprints dated before the base.
   - **One edit outside my files:** `components/sheet.tsx` passes `replay={key.replay}` to
     `LinesPlan` instead of `replaced`. The rule needs the merge times, and only the sheet has
     them.
   - **Cost.** I measured by splicing the wrapper and its copy in the RSC payload into the base's
     own page and gzipping at level 6 (`splice.py` in Pixel's scratchpad). Two builds stream the RSC
     rows in a different order, which alone moved gzip by hundreds of bytes, so the two served pages
     can't be compared directly.
     - Today's records, 21 seats: written in full, +374 B raw and +185 B gzip; as runs, +54 B raw
       and +20 B gzip.
     - The early site's lists, against Ec's one `original`: +78 B gzip in full, +31 B as runs.

3. **The replay's clock and the marked still (Pixel).**
   - **States.** `data-state` turns `settled`, or `still` for a loft that gives up, on the loft's
     last frame, as before, so B3's loft timing holds. The replay plays on that settled hull while
     `data-moment` is `playing`, starting on the next animation frame (16 ms on the clock's grid),
     from the ship as it stood at the base: the rest frame shows every replayed seat rewound. This
     follows the Log's press, which flies under its own hook with `data-state` settled. Kept checks
     that read stillness or the settled frame in Full on a first visit wait for `data-moment` to
     leave `waiting`/`playing` (Probe's list, Atlas's go).
   - **The clock** (`lib/model/moment.ts`, `scheduleOf`), for n seats:
     - Each leaving plank takes 300 to 700 ms, starts at most 60 ms apart, and the last is gone by
       900 ms.
     - The hull stands open 300 ms.
     - Each new plank takes 560 to 800 ms, starts at most 90 ms apart, and the last is inked within
       1,600 ms of the first's start.

     | Seats | Leaving starts apart | Leaving plank | In the air at once | New plank | Done at |
     |---|---|---|---|---|---|
     | 1 | — | 700 ms | 1 | 800 ms | 1,800 ms |
     | 19 | 33 ms | 300 ms | 7 | 560 ms, 58 ms apart | 2,800 ms |
     | 21 | 30 ms | 300 ms | 7 | 560 ms, 52 ms apart | 2,800 ms |
     | 22 | 29 ms | 300 ms | 8 | 560 ms, 50 ms apart | 2,800 ms |

     A leaving plank turns pencil in its seat for its first 30%, then lifts (to 62%), drifts astern
     (from 40%) and fades (from 60%). A new plank comes in in pencil, fading in, stands proud at
     half its time, is knocked home by 66%, washes to its week by 90% and inks its number from 78%.
   - **A replay too slow to play.** The loft's ladder runs on the replay's own frames, starting at
     the cap: three frames in a row over 22 ms step the ratio down a rung, and at 1x, six in a row
     over 33.4 ms end the replay on the settled frame, at the cap, on the marked still. With E21's
     40 ms frames at DPR 1 the loft gives up (`still`), and the replay plays its first six frames,
     then ends `done` and marked. Iris agreed with the rule (her early read, change 6).
   - **Who sees the marked still.** Every open that ends on the settled hull without the replay
     having played to its last ink in this tab session, and nobody else:
     - Calm and reduced motion are `done` from the first value and never `playing`.
     - It also shows for a loft nobody could see (off-screen or hidden at frame 1), a replay too
       slow to play, and a replay cut short by a resize, a 768 crossing, the tab hidden or Calm
       pressed. A reload or a Back after any of those shows it too.
     - A replay that played to its last ink writes `theseus:model` = `2` in sessionStorage. The
       loft's own flag was `1`, and both still read as "played". So `done` after a played replay has
       no rim and no `data-marked`, and neither does any later open in that tab session (G5).
     - `data-marked` holds the replayed sprints in the order. It is absent while the context is lost
       (the 2D is the page) and in Off.
   - **Inputs don't end it:** a wheel, a key or a press lets it play on, since there is no skip
     (`.crew/sprint/105/decisions.md` 4). A theme switch recolours it mid-play.

4. **How the 3D draws it (Pixel).**
   - **The card draws every flush state** in its own pass, with no new draw:
     - the leaving plank in its seat and turning pencil, as a share of the hatch (a state's alpha is
       now its pencil share, 1 for the sprint in progress);
     - the open seat, whose near side is discarded while the card draws both faces, so the far
       side's back faces show the hull's inside, unlit;
     - the new plank home and washing from pencil to its week;
     - the marked still's rim.

     At rest the card is front faces only, as before. While the replay plays it draws both faces,
     which three takes as a cull state with the same program, so nothing compiles mid-replay.
   - **One flight draw carries every plank off its seat,** each with its own edges in graphite,
     rolled and moved per piece in the vertex shader. Its draw range covers only the run in flight,
     since the planks leave and come back in the order and never both at once. Its pieces are at the
     phone's level on both drawings. At the desktop's level, 22 planks are 10,000 triangles over the
     card, seams and outline's 26,123, past B3.6's 30,000; at the phone's they are at most 2,600.
     Measured at 1440 × 900: at most 5 draws and 27,019 triangles a frame while playing (7 draws
     with the live tip).
   - **The inside:** light, `INSIDE_LIGHT` (`#8c9491`) as in the yard; dark, the film 55% toward
     black (`REPLAY_INSIDE_DARK`), Iris's change 2, below the oldest wash. The yard's `INSIDE_DARK`
     is unchanged.
   - **The rim** is pencil, drawn in the card's shader from each vertex's distances to its plank's
     ends and seams (a new `edge` attribute on the card's near-side planks; -1 elsewhere):
     - on the three views, 1.5 px wide with its outer edge 2.25 px in;
     - on the phone's drawing, 1 px wide and 1 px in (Iris's change 5);
     - on a plank too small to hold it with 1 px of its middle clear, it draws in toward its seams
       in proportion, so every replayed plank shows one and the key's swatch points (each plank's
       mid-depth) stay its own colour.

     Its work runs behind a uniform branch, so loft frames skip it.
   - **The numbers:**
     - Each replayed seat's span letters the leaving plank while it is aboard: swapped at the
       rewind's midpoint, as Ec's were.
     - At the lift, the span gives its text back and waits for its own plank's ink, and the leaving
       number (`.model-number`, the chunk's own span) rides its plank's middle.
     - A number lettered on its plank eases there as the plank lifts. A led-out one cuts there on
       the lift's first frame as its leader drops (Iris's change 4).
     - The phone's quiet seats letter nothing, so no number rides out of them.
     - A number whose middle lies inside a plank in flight that isn't its own hides, a hard cut,
       until no plank has covered it for 160 ms. A riding number hides under a plank later in the
       order, which is drawn over it.
   - **The counter's planks don't roll** (Iris's change 1). A plank whose seat's outward normal
     points astern past x −0.12 and down past y −0.5 (seats 1.0 to 5.0) lifts and drifts without
     the roll about the hull's long axis, which fanned those strakes into shards. Rolling each plank
     about its own chord is the principled version, left as a follow-up.
