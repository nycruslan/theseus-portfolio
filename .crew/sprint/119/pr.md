## Sprint 119: any plank opens by its address (Hb1)

**Goal (roadmap, "Signed on the inside"):** a press on a plank no longer leaves `/`. Each of the
newest 12 merged planks opens its signed face in place, at `/#N`, with no script at every width.
The face names who drew, checked and tested the plank, how it merged and the first thing that went
wrong, with links to its record and its neighbours and "Put it back". Back closes it.

**Size:** M. The roles:
- Quill: the cold read of Ha (passes, `cold-read.md`) and the contract, which splits Hb into Hb1
  and Hb2.
- Iris: the direction for the open face (`direction.md`, frames in `design/`, and a new section on
  the canvas).
- Probe: the contract mutant and the X checks, written red before the build.
- Forge: the build. Pixel: the chunk's skip of the replay on a `/#N` landing.

Files: `.crew/sprint/119/contract.md`, `interface.md`, `decisions.md` (1 to 22) and `checks.md`
(every new, rewritten, narrowed and re-recorded check, with its reason).

### The contract's checks

| # | Check | Result |
|---|---|---|
| X1 | Every address opens its face; the cut planks keep `/log/N` | green locally on b5f3bcd and probe/119 |
| X2 | A press opens in place within 100 ms; one Back closes it (E22) | green locally (at most 57 ms) |
| X3 | A shared `/#N` lands still: no scroll, no replay, `theseus:seen` untouched, CLS 0 | green locally |
| X4 | Opening moves nothing else; contact links stay in the window | green locally |
| X5 | Keyboard and screen readers without script; the door's Tab stop; axe | green locally |
| X6 | Costs (G7): `/` +3,946 B gzip of 4,096; chunk +50 B of 256; 0 B script outside the chunk | green locally |
| X7 | One boxed hull number after a live run's number drops and returns (Lens's nit) | green locally |

The full suite's result is CI's on the head.

### For Lens: checks retired, narrowed and re-recorded

None is retired. `checks.md` gives each change's reason. The narrowings:
- **X5's axe** exempts only the veiled `aria-hidden` hull lettering while a face is open.
- **X5** skips 0 px runs ("· Laid" and the time kept for screen readers on phones).
- **E22's modifier press in Off** opens `/#N` in a new tab (decision 7: Off has no script).
- **X1** reads the open seat as painted, from 1024 only (decisions 9 and 11).
- **B1.6** exempts the door (decision 11).
- **F7** takes the faces' wrapper.
- **B2.7's print read** sets `[data-open-face]` aside; X1 reads the faces open.
- **G7's X6 HTML read** becomes a note, not a gate. Today's records change with every merge's
  retro, and E23 holds growth on frozen records (decision 15).
- **`laid-open.spec.ts`'s `test.skip(`** is the suite's `PLAYWRIGHT_BASE_URL` guard for a deployed
  target. CI never sets it, so every assertion runs.
- **S4 in pencil** moves to shard 2 by a rename (`lines-clear-pencil.spec.ts`), unedited.

**Re-recorded:** E23's early site, 30,164 to 35,370 B, for the 12 faces it serves. G7 pins Ha's
chunk at its measured 184,984 B, not the contract's 184,781.

### Decisions (`decisions.md`)

- **Ha stays,** on Quill's cold read.
- **Hb is split.** Hb2 takes the phone's door, the scripted walk and the strip from 768 to 1023.
- **The HTML budget cuts faces to the newest 12** (107 to 118). 97 to 106 keep `/log/N`.
- **Open and close are a cut.** The fade is Hc's, and so is the scripted strake.
- **Iris moved "went wrong" and the links into the caption's column from 1024.** Under the words
  they covered plank numbers from 1024 to 1365. The canvas shows why:
  https://claude.ai/artifact/YaG6J1ZaXKqdVTuFxnrL9L

### The owner's earlier pick

#198 asked whether the open face prints the sprint's first "went wrong", and it is still unticked.
This sprint builds the recommended answer, printing it. A tick for "leave it off" drops the line in
the next run.

### Review and CI

- **Lens:**
  - changes on f1379b8, with two Importants: the 2D replay restarted on close, and a press went
    through an open face;
  - changes on 26325a1, with one Important: the door's number painted over the face in forced
    colours;
  - ship on b93299f, 473e64f and 21d1880.
- **After the ship on 473e64f the CSS changed:** Probe measured Hb1 making `/`'s style recalc
  about 36% dearer, which pushed CI's T14 to 208 ms against 200. Forge anchored the seat rules'
  `:has()` on `.sheet` and set the veil's tokens once on `.plan-view` (e1acbd5). The extra cost over
  main dropped from +53% to +10%, and 92 of 96 first screens are pixel-identical (decisions 18
  and 19).
- **Iris:** changes on f1379b8, 9.1 at 1440, with two must-fixes, both fixed. Her verdict is on the
  PR as advice.
- **CI:** on four-shard runners about 1.35× slower, shards passed the 30-minute cap with no test
  failing. Owner chores #204 asks for five shards or a 40-minute cap.

### Not done, for later sprints

- Iris's ride-alongs: the station-line nubs under the flat form, and the strake's number on its face
  from 1366.
- Faces for 97 to 106, if a later budget allows.
- "Went wrong" is clamped to 3 lines from 1024. More lines where the band has room is Iris's
  follow-up.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvdG1RYcCw2i19maijF
