# Sprint 108's decisions (Fc)

1. **The work (Atlas).** The pre-flight after #188's merge said start 108; the roadmap's next
   sprint is Fc. Atlas wrote the contract from Quill's plan (`.crew/sprint/105/plan.md`, "Fc"),
   Iris's calls 3 and 4, and Fb's rule, with four calls the plan left open:
   - **M, not S:** it adds a behaviour with checks of its own, so Probe writes them first.
   - **Who gets the beats:** no script (`scripting: none`) and WebGL refused, which the page already
     says without new script (the control's Off with Full and Calm disabled). Off pressed or saved
     and reduced motion get the marked still, as the roadmap says. Full or Calm with WebGL never
     plays the 2D beats, so a visitor never sees two replays.
   - **Each load, not once a visit,** for the 2D: no script means nowhere to remember the visit.
     It's 2.8 s, once per load of `/`.
   - **The swatch legend rides with Fc** (Fb's decision 1), Forge's, on the sentence everywhere it
     shows.
2. **The crew (Atlas).** Probe writes M1 to M6 and the list of kept checks the change turns red;
   Pixel builds the beats and the marks on `main > [data-plan]` (`components/lines-plan.tsx`,
   `lib/lines-plan.ts`, the drawing's section of `app/globals.css`); Forge builds the swatch
   (`components/since-sentence.tsx` and its own rules in `app/globals.css`); Iris reads the running
   build early.
3. **The 2D beats (Pixel).** To come.
4. **The phone's sentence drops "has" (Atlas, on Forge's measure).** The legend's 22 px wraps
   "Since 30 Nov his crew has replaced 21 of the 22." at 320 × 568 in the suite's Chromium (277 px
   of a 288 px column before it), which pushed the contact links to 567.5 px against W8's 560. Every
   two-digit count wraps the same way. Where the sentence reads "his crew" (the phone's line and
   `/read`), it now says "his crew replaced", which sets one line with about 10 px to spare and
   matches the returning visitor's form Fd will use. The key's "it has replaced" is unchanged.
   Rejected: a -0.5rem gutter margin (didn't hold in the suite's renderer), negative letter-spacing
   (a change to the type) and a -1rem margin (2 px from the window's edge). Probe moves the phone
   oracle (`e2e/ship.ts`) and F4's words with it; Iris reads it.
5. **E23's pin is re-recorded (Atlas, on Pixel's measure).** Fc adds 601 B gzip to the early
   site's `/` (28,726 B against the pin's 28,410 + 256): 329 B for the rim's two `feMorphology`
   filters, one per drawing, and 272 B for the beats' markup. A CSS data-URL filter would cost 0 B
   of HTML, but Safari is unreliable on data-URL filter references, so the rim would be missing
   there. Correct rims in every browser are worth the bytes, which are HTML and not script. Today's
   `/` grows 795 B gzip. B2.10's script bytes are unchanged.
