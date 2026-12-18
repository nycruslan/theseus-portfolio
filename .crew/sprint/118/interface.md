# Sprint 118: the face's interface (Atlas, for Forge and Probe word for word)

The page and the checks agree on these hooks. Anything not named here is the builder's to choose
and report.

- **The face:** one element `[data-plank-face]` inside `main [data-plan]`, with
  `data-plank-face="rest"` (newest merged plank; also in down) or `"live"` (the pencil plank, on
  the live and open answers), and `data-plank-n="<n>"`.
- **Its two forms,** both in the HTML, one shown: `[data-face-form="full"]` (with the strake, an
  inline SVG path, `[data-face-strake]`) and `[data-face-form="flat"]`. The full form shows only
  when the chunk's existing settled-state attribute says the loft settled (Forge names it in his
  report; Probe reads the same attribute from the code, not a new one).
- **Its words,** in each form:
  - `[data-face-n]`: the plank's number;
  - `[data-face-goal]`: the goal (live: `run.goal`; the element is absent when null);
  - `[data-face-signed]`: rest, `Drawn <who> · Checked <who> · Tested <who or —>`, from
    `signatures()`; live, "Drawing now: <names>, his AI crew · HH:MM UTC" with only "Drawing now"
    in a `[data-face-copper]` span;
  - `[data-face-merged]`: rest only, "Merged on the checks alone" (the Approved cell in words),
    then " · Laid <date>" only when the record has one, then " · signed by his AI crew" from 1366
    (hidden at 1024 to 1365 by CSS, still in the DOM);
  - `[data-face-line]`: live only, the agent's own line within its cap (72 from 1366, 51 at 1024),
    absent past the cap.
- **The boxed hull number:** the hull's number for the shown plank carries `data-boxed=""`, in the
  3D overlay's numbers and on the 2D sheet alike.
- **The phone strip,** below 1024: `p[data-plank-strip]` takes `p[data-crew-line]`'s place (the
  crew line element is gone from `/`), with `[data-strip-n]` (the 24 px boxed number) and two lines
  `[data-strip-line]`: rest, `Drawn <who> · Checked <who>` and "Merged on the checks alone[, <date>]";
  live, the goal (or the names line when null) and "Drawing now: <names>".
- **Gb's poll** (`lib/model/pen-live.ts`) rewrites the face's and the strip's words in place; the
  old `[data-pen]` label and its leader are gone from `/`.
- **No link and no Tab stop** in the face or the strip in this sprint.

## Word rules settled during the build (Atlas, on Probe's questions)

1. Owner-approved records read "Merged on his own call" (foot-record.tsx's words); Gate reads
   "Merged on the checks alone". The strip's line 2 the same.
2. "Laid 13 Dec, 16:11 UTC" (utcDay, utcTime, " UTC"); the strip's date is ", 13 Dec" (utcDay
   only); both drop without a merge.json.
3. Live names: the at-work names form (pen's namesForm, "Atlas, Forge and Probe"); HH:MM is the
   answer's asOf. With nobody working: "Drawing now: his AI crew · HH:MM UTC".
4. `[data-face-line]`: the pen's role form "Name: line", counted whole against 72/51; absent past
   the cap and when nobody works; on open, the run's health line within the cap.
5. Strip live: goal non-null → [goal, "Drawing now: names"]; goal null → one line
   "Drawing now: names".
6. The returning since form with 0 replaced is unpinned; the count > 0 forms are
   "Since your last visit his AI crew replaced 6 of 22." and "… replaced all 22."
7. **Open (Forge, accepted):** never copper, nobody "drawing now" (B4.17). `[data-face-signed]`
   reads "His AI crew · HH:MM UTC" with no `[data-face-copper]`; `[data-face-line]` is the health
   line within 72/51; the strip is [goal, health line], dropping whichever is null, and both null
   → one line "His AI crew".
8. The live strip's "Drawing now" carries the same `[data-face-copper]` span as the face.
9. A role line of 52 to 72 characters is in the DOM with `data-face-wide=""`, hidden from 1024 to
   1365 by CSS.
10. The full form keys on `[data-model]`'s existing `data-state` being "settled" or "still"
    (`lib/model/mount.ts`'s `set()`).
11. **The phone's returning since words shorten** (Forge measured, suite's shell, 320 × 568): every
    "Since your last visit his AI crew replaced ▭ …" form wraps (315 to 322 px of 304). The phone
    reads "Since you left his AI crew replaced ▭ 16 of 22." (287 px), "… replaced ▭ all 22." and
    "… replaced no plank."; the key's returning form from 1024 is unchanged. Iris may change the
    words; the oracle follows.
