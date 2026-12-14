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
