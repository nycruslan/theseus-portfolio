import { expect } from "@playwright/test";
import { crewTest as test } from "./crew-feed";
import { fullFormShows } from "./face";
import {
  CLEAR,
  jobsFor,
  LONGEST_REST,
  type Swept,
  sweep,
  THIRDS,
} from "./lines-clear";
import { note } from "./model";

// Sprint 118, Ha: the plank laid out clears the lines plan (.crew/sprint/118/contract.md, check 4),
// at rest: each seat's holder as the newest merged plank (the records up to it, the feed resting),
// and the longest rest records on their own seats (decision 13, Important 2 on a558633). The
// pencil on every seat is e2e/home-plank-pencil.spec.ts's; the reads are e2e/lines-clear.ts's.
// Split by state in round 7 so the sweep leaves CI's second shard, which hit its 30-minute cap on
// a558633: this half sorts into the third shard, that one into the first (decision 13, Important 3;
// the expected split is in .crew/sprint/118/checks.md, round 7).

test.describe.configure({ mode: "default" });
test.skip(
  Boolean(process.env.PLAYWRIGHT_BASE_URL),
  "PLAYWRIGHT_BASE_URL is set: these checks need this checkout's build, served from copies pointed at the fixture server",
);

/**
 * Each job's reads against the contract: / showed the job's state, one face whose shown form is the
 * mode's, its plank the job's, its ink clear of the hull's paint and the numbers' glyphs by CLEAR,
 * and every glyph it paints inside [data-plan]'s box (decision 13, Important 2 on a558633).
 */
function clearHolds(swept: Swept[]) {
  const lines: string[] = [];
  for (const job of swept) {
    expect
      .soft(job.seen, `the state / shows on the ${job.name} site`)
      .toBe(job.expected);
    for (const { read, hull, near, where, mode, holder } of job.clears) {
      expect.soft(read.count, `one face ${where}`).toBe(1);
      // Sprint 124 (La): in the split band form (1024 x 768) the closed face keeps its flat form
      // over the settled model too (Iris's call, .crew/sprint/124/direction.md).
      expect
        .soft(read.shownForm, `the shown form ${where} (${read.bandForm})`)
        .toBe(
          mode === "full" && fullFormShows(read.bandForm) ? "full" : "flat",
        );
      expect
        .soft(read.rects.length, `the face's laid-out ink ${where}`)
        .toBeGreaterThan(0);
      expect
        .soft(
          read.outside,
          `glyphs of the shown form outside [data-plan] ${where}`,
        )
        .toEqual([]);
      expect
        .soft(
          hull.pixels,
          `the hull's painted pixels (the sheer and every plank${mode === "off" ? ", the numbers' leaders" : ", the canvas"}) within ${CLEAR} px of the face's ink ${where}${hull.first ? `, first at ${hull.first.map((v) => v.toFixed(1)).join(", ")}` : ""}`,
        )
        .toBe(0);
      expect
        .soft(
          near,
          `plank numbers' glyphs within ${CLEAR} px of the face's ink ${where}`,
        )
        .toEqual([]);
      expect.soft(read.n, `the face's plank ${where}`).toBe(String(holder));
      lines.push(
        `${where}: ${read.shownForm} ${JSON.stringify(read.shownBox)}`,
      );
    }
  }
  return lines.sort().join("; ");
}

const HOW = `at 1440 x 900, 1366 x 625 and 1024 x 768, in Off (WebGL refused, the flat form) and settled in Calm (the full form over the model at rest; since sprint 124 the flat form in the split band form, 1024 x 768), the face's shown ink (every character's box and the strake) is ${CLEAR} px or more from the hull's painted pixels (the sheer and every plank: the 2D's in Off with the numbers' leaders, the canvas in Full) and from every plank number's painted glyphs, and every glyph the shown form paints lies inside [data-plan]'s box (decision 13)`;

for (const [i, seats] of THIRDS.entries()) {
  test(`S4 clear of the drawing at rest, seats ${seats.join(", ")} (${i + 1} of 3): with each seat's holder the newest merged plank (the records up to it, resting), ${HOW}`, async ({
    browser,
    crew,
  }) => {
    test.setTimeout(900_000);
    note(
      test.info(),
      "seats",
      clearHolds(await sweep(browser, crew, jobsFor(seats, "rest"))),
    );
  });
}

test(`S4 clear of the drawing, the longest rest records (sprints ${LONGEST_REST.join(" and ")}: the longest goal, and the longest signature with how it merged): each the newest merged plank on records up to it, on its own seat, ${HOW}`, async ({
  browser,
  crew,
}) => {
  test.setTimeout(600_000);
  expect(LONGEST_REST.length, "the longest rest records found").toBeGreaterThan(
    0,
  );
  note(
    test.info(),
    "records",
    clearHolds(await sweep(browser, crew, jobsFor([], "rest", LONGEST_REST))),
  );
});
