# Sprint 92 decisions

## 1. Five kept checks the contract didn't list (Atlas, on Forge's read)

Forge found five checks Ua touches that `.crew/sprint/91/first-contract.md` doesn't name. Accepted,
and passed to Probe word for word:

1. **B2.3** (`e2e/keyboard.spec.ts:500`) and 2. **B4.49** (`e2e/crew-replay-home.spec.ts:131`):
   the foot record's one `/log` link is a new Tab stop between the key plan's last system and the
   revisions. DOM order follows the eye: header, particulars, key plan, `[data-foot-record]`,
   revisions. Both are rewritten to that order with the same assertions.
3. **H10's baseline** (`e2e/home-door.spec.ts:874`): the links move to the foot, near the window's
   bottom from 1024, so the recorded boxes are re-read from Ua's build, as W2's and G13's are.
4. **W3 and W16's 240 px floor** on `[data-plan]` holds unedited. U6's 180 px is the looser of the
   two, so Forge builds to 240 at every window they pin.
5. **U2 is narrowed.** At 1024 to 1279 wide under 720 tall (1024 × 640), a key plan beside the name,
   a 240 px band and the foot can't fit (about 678 px of 640). W13 holds unedited there: the
   particulars stay beside the name, and the key plan follows the sheet. U2's "the key plan wholly
   in the first window from 1024" holds at 1024 × 768 and up. This is the same split Gb made for
   that range (`.crew/sprint/88/`).
6. **B4.24** (`e2e/live-layer.spec.ts:1495`), same cause as B2.3 and B4.49: the foot adds exactly
   one Tab stop, `/log`, right after the five systems, since its lead line carries no link. The
   offsets go from [1, 1, 1] to [2, 1, 1], with the same assertions. W10 and B3.16 hold unedited:
   below 768, Read as page and the motion control stay in the DOM before the header while they show
   after the links, the one place where the Tab order and the eye differ, within W10's clause.
