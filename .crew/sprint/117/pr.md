## Sprint 117: Fe, the demo as a returning visitor

**Goal (roadmap, "Rebuilt since you looked"):** Quill reads production as a visitor who came back,
seven days after Ea's demo, with `theseus:seen` at 101, and checks that the sentence's count equals
the seats renumbered since Ea's seat table (`.crew/sprint/104/demo.md`).

**Size:** S, notes only. Quill read production; no product code, tests or owner paths change.
Demo: `.crew/sprint/117/demo.md`. Also carries sprint 116's merge record.

### Verdict (Quill): the milestone closes

Read 21:11 to 21:27 UTC on 13 Dec at https://theseus-portfolio.vercel.app (serving #198), with the
feed live throughout:
- **The count:** 15 merges since 101 (102 to 116) took 15 seats. The page read "Since your last
  visit: ▭ 15 of 22 replaced." at 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664 and 320 × 568.
- **The replay:** 102 to 116 come in, in merge order, and 80 to 94 (Ea's holders) leave. The six
  kept planks and the pencil 117 hold their places.
- **A first visit:** "Since 30 Nov it has replaced 21 of the 22", which agrees with the key.
- **A new visit after that:** "no plank replaced" at all five windows. A reload in the same tab
  keeps 15.
- **Off, no script and `/read`:** keep the dated sentence.
- **Layout:** CLS 0, no console errors, and the last contact link inside every window.

### Gaps, ranked (for the next plans; none blocks the close)

1. On SwiftShader the desktop windows skipped or cut the replay on 9 of 9 loads. Phones played it
   5 times in 6. A real GPU read decides whether laptops see the rebuild.
2. The count changes while the visitor reads it: "21 of the 22" shows for 1.2 to 2.5 s, then
   "15 of 22".
3. After a replay that plays to the end, no rim is left, so the sentence's swatch points at nothing.
4. With 15 of 22 rimmed, the rims read as texture. 9 of the 15 planks that leave carry no number.

**Not verified:** two real visits days apart (possible from 19 Dec), a real GPU, Safari, Firefox,
a real phone, and LCP and axe on this read.

### Decisions (Atlas)

1. **Fe now, ahead of the next milestone's Ha.** Fe is the current milestone's last open sprint,
   and its baseline opened at 20:58 UTC. This run fired at 21:09.
2. **The milestone closes on Quill's verdict.** The roadmap moves it to Finished and makes "Signed
   on the inside" the current milestone, so the next run starts Ha. Gaps 1 to 3 go to the next
   plans, as candidates to ride along with sprints that touch the replay or the sentence. They
   don't make a sprint of their own.
3. **Seeding the key isn't a real return.** The read set `theseus:seen` to 101 before loading.
   From 19 Dec a browser that kept the page's own write can be read. That is a follow-up for
   Quill, not a reason to hold the close.

No Owner's pick.
