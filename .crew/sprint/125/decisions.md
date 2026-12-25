# Sprint 125: decisions

## 1. Lb ships in two sprints (Atlas)

Lb as planned is two outcomes that share no code: the makers from 768 (lettering on the sheet and
the chunk's riding numbers), and the phone's crop, scroller and pan (a frame function in the 2D and
the 3D, a new scroller with Lens's WCAG call, the walk's pan). La alone took 1,050 minutes and three
fix rounds. Shipping them as one PR would put two risky reviews behind each other. This sprint ships
the makers, the 16 px numbers and the two riders that touch the same lettering (the live door, the
strake number's fade). Lb2 takes the phones and the faces-for-every-plank rider, and the roadmap
gets the line.

## 2. The plank the face shows carries no names (Atlas, on Iris's ask)

The newest plank at rest and the pencil during a run already carry the full signature in the face
just above them, so the names would say it twice. La's settlement 5 already lets the pencil carry
none. Check 2 reads "every plank that shows its number in its plank, has a Drawn list, and is not
the plank the face shows".

## 3. The marks reach where the hull has room, and the PR says where (Atlas, on Iris's ask)

Iris's measured fit (`direction.md`): most planks are signed at 1920 × 1080, 1440 × 900 and
1440 × 790, about half at 1280 × 800 and 1536 × 730, 3 at 1366 × 625, one at 1024 × 768 and up to 6
below 1024. A plank there is about 15 px between its edges, which a 16 px number fills. We keep the
air rather than loosen it: a mark crowding its plank's lines is the noise the stop rule cuts.
The outcome is restated as "the planks with room carry their makers"; the floor stays at
1440 × 900 (half the markable planks), and the PR and `ROADMAP.md` say where planks are signed.
More hull at the smaller windows is Lb2's and Ld's question. Quill's cold read moves from
1024 × 768 to 1440 × 900 and 1280 × 800, where marks show.

## 4. Every maker is named somewhere, as a check (Atlas, on Iris's early read)

On Forge's first build at 1440 × 900 the hull signed 8 of 16 planks, six of them Pixel's, and none
of Forge's nine: every name with a descender dropped. A floor of half let a dishonest ship pass. The
contract's check 2 gains a clause: at 1440 × 900, in Full at rest and in Off, every agent named in
the Drawn list of a markable plank in view is named on at least one shown mark. Iris's two thirds
(11 of 16 Full, 14 of 20 Off) is her review bar, not a check, so the next merge's reshuffle can't
turn CI red on a count. Her air rule for ink below the baseline (one clear row) is in `direction.md`.

## 5. Fix rounds: the open plank stands alone; the column key gives 4 px (Atlas)

Lens on 1c6f9c1 found the open face's outline boxing a plank's names. While a face is open its
number now drops its mark (3beff6b), and MK8 pins it (mutant-proven in the 2D). In Full the chunk
treats the open number as unsigned, so its digits hold still. In the 2D they recentre by half the
names on open, as a cut. Holding them would need per-span widths in the HTML or a re-anchored
line, which is more than a fix round. That's Iris's call in Lb2.

Sprint 124's merge record, missing until this sprint, opens a third week in the column form's
key. The key grows upward and met a live face's fifth line at 1366 × 625 (FS3). Forge stands the
key's slots 5 px over the band's foot (e249953), 4 px under the note's foot. The two never show
together. Accepted over moving the face up (it would break the caption's 4 px) or tightening the
row pitch. Iris may revisit it in Lb2's re-laid column.

G3's cover read honours sprint 103's alpha 0.5 rule, and B4.17 moves to a pointer-less link
instead of hovering it. Both are named in the PR as rewritten kept checks.
