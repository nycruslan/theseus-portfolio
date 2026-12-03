# Sprint 88 contract mutant (Probe)

The stand-in was built in a scratch copy of d3dca7e and never committed. It is a server component with the
contract's markup:
- `[data-key-plan]` after the title block, holding `[data-leads]` and then an `ol` of five `li[data-system]`;
- in each row the title link, an aria-hidden svg with one `[data-stage]` per `plateGeometry` stage, and the
  table's `[data-callout]`s.

One appended CSS block places it:
- in the drawing's corner from 1280, and from 1024 at 720 tall and up;
- after the contact links below 1024, and from 1024 to 1279 under 720;
- with `dl[data-particulars]` shown only in that last band, and the body plan's lines and lettering hidden
  from 1024.

Its measures came within 2 px of Quill's (1024 x 768: band foot 381, links 700.8).

The unedited suite ran on it with `PLAYWRIGHT_PREBUILT=1` and 2 workers: **19 failed, 477 passed (1.1 h)**.

## Reds the contract names

Each is rewritten on `probe/88`, or re-run after the build:
- P4, P5, P7
- B1.4
- plates G4
- B2.3
- B4.24
- W2 and W5 (W2's boxes)
- W13 and W14 (default server and fixtures), which go through window.ts `BLOCK`
- T4 (the sweep is stale)

## Reds the contract doesn't name

| Check | What it pins | Disposition |
|---|---|---|
| crew-replay-home B4.49 | The replay link's Tab place: `lastContact + 1`, then `/crew#keel`, then the Log link | **Rewritten**, with the same intent: the five systems right after the contact links, then the replay link right after the last system (`order` from `lastSystem`). Forge found it too. |
| keyboard "a project link shows keyboard focus as it shows hover…" and "forced colors keep exactly one ring" | Nothing new. Each reaches its link with `tabUntil`, whose bound of 26 stops short once five stops come before Contact ("Tab reaches the Theseus link") | **Hold unedited.** The contract names `tabUntil`'s bound as a harness change. At 31, both pass on the stand-in. |
| sheet.spec B1.6, light and dark | Every link outside the bar is ink and underlined, never copper. The five `/work/<slug>` titles came back as "links outside the bar that aren't underlined". | **Must hold.** The key plan's links need an ink underline at rest, hover and focus. If Iris wants bare titles, that's a decision for Atlas and Lens, not a quiet exemption. Forge was told. |

## The rewritten checks on the stand-in

With `PLAYWRIGHT_BASE_URL`, all 9 of particulars.spec passed (1 fixtures pass skipped).

Plates, plan, keyboard, window, phone-window and tablet-window: 28 passed, 7 fixtures passes skipped. The one red
was G15, which the stand-in didn't build (the rows' `.when` still quoted the figures).

So every G check can be met by markup of the contract's shape.

The feed-state passes ran on the same build with `PLAYWRIGHT_PREBUILT=1`, filtered to B4.24, B4.49, W1, W2, W8,
W13, W14, P3 and B1.6: 21 passed, 3 failed.
- B1.6 failed twice, as above.
- W2 failed, but only on its `key plan` entry. That entry is null until it is recorded on Gb's build, so W2 and
  W5 stay red until then. Every other box held within 0.5 px on the default server and the live fixture.
