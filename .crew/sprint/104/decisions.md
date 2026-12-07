# Sprint 104: decisions

1. **The demo stays notes only, but the press fix rides with it (Atlas).** The close-out's retro added
   sprint 104 to the records. That put a three-digit number on seat 1.2, which is led out at 390, and
   CI's E22 failed: a press on 2.2 (85) at 390 × 664 in Full opened `/log/104`. Merging would have
   shipped that to phones, so Pixel fixed it in this PR instead of opening a sprint of its own.
2. **Root cause (Pixel).** `sheetPick` in `lib/model/mount.ts` tested every led-out number's box and a
   4 px band around its leader before the hull. A leader runs from its plank across the planks below,
   so it caught presses meant for them. 104's leader at 390 passes 2.4 px from 2.2's middle. It was
   already there at sprint 103: at 390, 103's leader took 5.1 (90), which E22 never presses. Which
   numbers lead out changes with every merge.
3. **The fix (Pixel), and the contract line it changes.** First a led-out number's box, then the plank
   under the point (an original or the pencil's plank opens nothing), then 4 px around a leader only
   off the planks. Sprint 103's `interface.md` says "a led-out number picks by its box or 4 px round
   its leader". From here the band applies only off the planks. Hover's `data-pick` and cursor
   follow, since they use the same function. The chunk grows 33 B (178,427 B gzip -9).
4. **Evidence.** E18 to E23 pass on the fixed build, and `pnpm verify` passes. Pixel's scratch sweep
   pressed the middle of every seat at 390, 1440, 1024 and 768 in Full, with 0 wrong of 78 on this
   branch's records and on records faked with 105 and with 105 and 106. Sprint 103's records gave 1
   wrong on the old code and 0 on the fixed code.
5. **Left open.** The Log's own `pickAt` also tests leaders before the hull. Its numbers sit aft of
   the hull from 768, but nobody tested whether its leaders ever cross another plank (Pixel). No real
   finger on a real phone has tried it.
