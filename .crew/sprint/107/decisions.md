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
   - `data-out`: each seat's leaving plank, in the order: a sprint, or `original` (before, one
     value). A run of three or more sprints, each one more than the last, is written "a-b", and one
     `original` stands for all when every leaving plank is an original.
   - `data-out-wash`: each leaving plank's wash, aligned, `-` for an original (before, one value).
     It is absent when every leaving plank is an original, and one value stands for all when they
     agree. Probe's `paintSeats` writes `3`, which reads the same way.
   - `data-in`: the replayed sprints in the order, written only where the drawing can't say them.
     Where their merge order is their sprint order, which is every record so far, they are the
     newest `data-count` planks aboard by sprint number. The chunk reads `data-count` off the
     sentence (`[data-since]`) and the planks off the drawing's paths, leaving out the pencil's.
     Where the orders differ, the server writes the list, with runs as above.
   - Today's page reads `data-out="64-84" data-out-wash="3"`. The early site's (E23's page)
     reads `data-out="original"`, byte for byte main's. With one replayed seat, the wrapper reads
     as Ec's did.
   - The chunk maps each sprint to its seat by `path[data-sprint]` in the wide drawing, and writes
     the full lists, space-separated, to `data-moment-in` and `data-moment-out`.
   - **Why so few bytes.** React's Flight server defers any element once a row passes 3,200
     serialized bytes, so bytes added early in `/` move every later cut and reorder the RSC rows.
     Written out in full, the hooks cost the early site +334 B raw but +904 B gzip against main's
     28,124 B. Probe's G7 read +269 B and then +618 B over E23's pin of 28,410, against its +256.
     Gzip over the same rows in another order isn't comparable.
   - **The rule lives in `lib/ship-key.ts`** (`replayOf`, returned as `shipKey(...).replay`), beside
     `sinceOf`, so the sentence's `data-count` and `data-in` count the same planks by construction.
     The leaving plank is the last sprint `seatPlanks` puts in the seat, over every merged sprint,
     that is dated before the base. Filtering the merged sprints first re-indexed them and filed a
     sprint that merged out of order across the base Monday under the wrong seat (Lens on
     `1a9da83`; it can't happen on today's records).
   - **One edit outside my files:** `components/sheet.tsx` passes `replay={key.replay}` to
     `LinesPlan` instead of `replaced`. The rule needs the merge times, and only the sheet has
     them.
   - **Cost, as served** (gzip at Node's default level), against main's build of `d375af1`:
     - the early site's `/`: 28,126 B against main's 28,124, +2 B, with main's row layout;
     - today's `/` (21 seats): +10 B raw, +3 B gzip.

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

     At rest the card is front faces only, as before. It draws both faces only while a seat
     stands open, which three takes as a cull state with the same program, so nothing compiles
     mid-replay. Both faces also ink the far side's sheer under the deck's edge (1,011 px at
     1440, Probe's read of de71f1f), so the replay's frames before its first gap and after its
     last plank home stay the settled frame's.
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

5. **The kept checks that read the hull at rest wait for the replay (Atlas, on Probe's list).**
   Since Fb, `settled` on `/` in Full is the replay's start, not stillness. Probe's one helper pair
   in `e2e/model.ts` (`restPlayed`, `untilRestPlayed`) waits for `data-moment` to leave
   `waiting`/`playing`; B3.1, B3.6, B3.7, B3.11, B3.15, B4.21 and B1.8's Full reads use it, with
   their assertions unchanged. Keeping `data-state` at `lofting` until done was the alternative,
   and it would have broken the loft's own timings (B3.2, motion) and read badly for a loft that
   gives up.

6. **G3's leaving order keeps a slack and a spread (Atlas, Probe's option b).** A plank passing over
   a seat reads in pixels as that seat leaving, so first-change times invert by up to 9 frames on
   d93ffa8 while the chunk starts each seat at exactly its slot. The order holds within 9 frames
   (144 ms) of its predecessor, and the first and last seats leave more than 9 frames apart in
   order. Only the spread caught a reversed-ripple mutant (-35 frames at 1440, -36 at 390,
   `probe.md`). Retiring the clause was rejected: the order is the contract's.

7. **B1.8's colour reads open on the hull after a played replay (Atlas).** The wash gate (E11 to E14
   and the numbers' contrast) is a claim about the washes, which the marked still's rim doesn't
   change, and in real time on SwiftShader every open now ends marked. So those reads, and
   `e2e/wash.ts`'s `plankMap`, seed the played-this-visit flag. The marked still's legibility is
   G6's (it differs only inside the replayed seats) and Iris's (each plank's own colour across
   about half its height at 390, `iris-2.md`).

8. **Iris: ship at 9.1 on d93ffa8** (`iris-2.md`), from 8.75 at c502394 (`iris.md`). Her six
   changes from the early read were all built (decision 4 and Pixel's de71f1f). Her two nits (the
   stern's far-side arcs in the open beat; the riding 64 near 75 for 150 ms) are follow-ups.

9. **Fix round 1: forced colours end the replay, and one layout read a replay (Pixel).** CI on
   `ea53391`, where 107's retro seats all 22, went red on B3.14, B4.21, E1, E22 and shard 4's cap.
   - **B3.14 was the product's** (Probe's read).
     - Forced colours switched on mid-replay hid the model's layer, as they should. But the replay
       played on unseen and kept every replayed seat's number hidden on the 2D drawing, which is
       then the page: at 390 × 844 the 107 was missing, and at 1440 all 22.
     - Now a replay waiting or playing ends there, with its numbers back as the drawing has them,
       and no rim or `data-marked` while the layer is hidden.
     - Turned off again, the frame is drawn anew, marked if the replay never played to its last
       ink. A loft still goes on unseen, as before.
     - Read on the clock at 390 × 844 and 1440 × 900, with forced colours switched on at settled
       + 0, 300, 1,500 and 4,000 ms: each ends `done` with the Off page's numbers in forced
       colours. Turned off, it is marked in the first three and not after the played replay. B3.14
       passes.
   - **B4.21 wasn't a hang.** On the live and open fixtures and with 22 seats, the replay ends
     `done` at playing + 2,800 ms, with no page errors. That holds alone and in B4.21's own
     sequence (three clocked visits side by side, 327 frames each). It is SwiftShader's cost
     against the check's budget (Probe).
   - **A replay frame cost about twice a loft frame there** (Probe). The occlusion read the
     canvas's box every replay frame, after that frame's style writes, which forced a layout of
     the page each frame. It is now read once, with the numbers' middles, on the replay's first
     frame. The gain didn't show through this machine's load: at about 10, `ea53391`'s replay
     frames read 1.02 to 2.12 times its loft's and the fix's 1.22 to 1.55 (1440 × 900, real time
     per 16 ms clock frame, median of 40, four runs each), the replay frames 129 to 235 ms against
     164 to 264. Read it on an idle runner or a GPU.
   - E1 and E22 were Probe's: the numbers read mid-replay, and the pencil's seat moving to 5.0,
     which maps no pixels.

10. **Fix round 1, on CI's reds at ea53391 (Atlas).** Seating 107 made every seat replay, and CI
    went red in four checks plus shard 4's 30-minute cap. B3.14 was the product: forced colours
    switched on mid-replay left the replayed numbers hidden, fixed by Pixel (decision 9). B4.21,
    E22 and E1 were the checks reading mid-replay or a pencil moved to an edge-on seat, fixed by
    Probe with every assertion kept. G3 and G4 moved to `e2e/hull-replay.spec.ts` (shard 1), and G3
    skips its untouched-plank map passes where no plank is untouched (the default server since
    107); the one-since fixture still reads them. Measured locally as CI runs it: shard 4 19.8 min,
    shard 1 19.6 min (`probe.md`, "Fix round 1").

11. **Fix round 2: Lens on `1a9da83` (Pixel).**
    - **Blocked storage no longer rims a played replay.** With sessionStorage blocked, `remember`
      couldn't keep "the replay played", so a visitor who had just watched all the planks refit
      ended on the marked still, against beat 6 and G5. The chunk now also keeps that in memory for
      the page (`replayedHere` in `lib/model/mount.ts`, which outlives a mount, so a Back reads
      it), and `markNow` needs both it and storage to say "not played". The only other reader of
      "2", `played`, gates the loft: with storage blocked the loft plays again on a reload, as
      before.
    - **Leaving planks across an out-of-order merge.** `replayOf` (`lib/ship-key.ts`) walks every
      merged sprint in sprint order, setting `ORDER[i % 22]`, and keeps only those dated before the
      base, instead of re-indexing the filtered list. Probe's oracle takes the same rule.
    - **The comment** in `lib/model/moment.ts` reads "about seven in the air (ten started)", as
      decision 3's table says.

12. **Fix round 2, on Lens's review of 1a9da83 (Atlas).** Both Important findings and all three
    nits were acted on. Pixel: a played replay keeps an in-memory flag, so blocked storage no
    longer rims it (decision 11), the leaving planks hold when sprints merge out of order across
    the base, and the "about seven" comment. Probe: G3 reads the one-since records at 390 too (the
    default server has no untouched plank since 107), G5 counts no frame in the 2 s after done, the
    oracle takes the same out-of-order rule, and G5 checks blocked storage: red on 1a9da83 (all 22
    marked, 13.5% of the covered pixels off), green on d381a2f. Shard 1 measured at 19.6 min.

13. **Held after two fix rounds (Atlas).** Lens on 5fce661: both Important findings of 1a9da83 are
    fixed, and the product traces right, but one Important finding is new: fix round 1 cut B4.21's
    read to the settled frame to clear its timeout, so no check reads the replay's frames with the
    live copper tip (decision 4 measured 7 of the 8 draws there), and the PR's B4.21 line misstated
    it. The sprint skill allows two fix rounds, then a scope cut or a stop. Cutting scope here would
    mean not replaying while the crew is live, which is most of the day on production, so this run
    stops: the PR stays open with `review`, CI green on 5fce661, and the next run takes Lens's fix
    as written (the live fixture at 1440 in G7's clocked loop, its draws and triangles while playing,
    and its done frame against the default's), with the three nits.
14. **Resumed and taken as a third round (Atlas).** The held finding is a missing check, not a
    product fault, and decision 13 already chose to add it rather than cut the live replay. Probe
    added the live fixture at 1440 × 900 to G7's clocked loop (ff02302): at most 8 draws and
    `TRIANGLES_AT(1440)` plus the tip on every frame while playing (read: 6 or 7 draws, peak 26,373
    triangles), `done` reached, and its done frame within one plank's 5% of the default's (0.1%
    off). A mutant drawing the tip twice turns it red at 9 draws. Probe also dated the n newest
    retros so the one-since fixture replays one seat on a PR head (G4: 592 ms), deleted the stray
    doc block and reflowed `e2e/replay.ts`; Pixel reflowed the long comments in `lib/` (df3f202,
    comments only, built chunks byte-identical). Lens reviews the head again.
15. **Two more kept checks wait for the replay (Atlas, Probe).** CI on b1c7728 failed B3.16 (390's
    numbers at rest read []) and W4 (the buffer at 1.5x mid-replay): both waited for `data-state`
    only, which since Fb is where the replay starts, and weren't on decision 5's list. Probe
    reproduced both under load (`data-moment` was `playing` at the read) and gave them decision 5's
    `restPlayed` wait, assertions unchanged (87bc6b4). Other specs that read `/` in Full at rest may
    share the race; they're a follow-up to audit, not findings.
