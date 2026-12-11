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
