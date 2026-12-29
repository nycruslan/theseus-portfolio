import { gzipSync } from "node:zlib";
import {
  type Browser,
  expect,
  type Page,
  type TestInfo,
} from "@playwright/test";
import {
  type Crew,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
import { layerFor, TIP_TRIANGLES } from "./live-layer";
import {
  arrived,
  DURATION,
  FIRST,
  note,
  pause,
  REST,
  runTo,
  TRIANGLES_AT,
  touchDrag,
} from "./model";
import {
  CLOCK_FRAME,
  canvasAlone,
  canvasClip,
  catchNavigations,
  hooksNow,
  inertRead,
  lateFrames,
  type Moment,
  momentLog,
  momentOf,
  offMap,
  PLAYED_MS,
  pathNow,
  pixelsOff,
  type Replay,
  recordMoment,
  replayOf,
  restMap,
  type SeatMap,
  SLACK_MS,
  seatRegions,
  seatsFor,
  untilHooks,
  valuesOf,
  watchScripts,
} from "./moment";
import {
  doorsRead,
  facedHere,
  hitsAt,
  moved,
  openOf,
  openRead,
  openWords,
  scrollMoves,
  scrollSeen,
  shownDoors,
  shownFaces,
  stillBoxes,
  watchScroll,
} from "./open-face";
import { frameRead, seatCut, swipe } from "./phone-frame";
import type { Image } from "./pixels";
import { holdRefusal } from "./plan";
import {
  baseDay,
  DEFAULT_TOLD,
  DESK,
  LEVELS,
  landed,
  PHONE,
  SPEC,
  sinceSite,
  TOLD,
  TOO_SMALL,
  type Told,
} from "./replay";
import { GHOST, MERGED, ORDER, PLANK_IDS, type Retro } from "./retros";
import {
  type Last,
  type Pencil,
  recordsUpTo,
  retrosUpTo,
  shipOf,
} from "./ship";
import { homeWashes } from "./wash";
import { type ModelRun, openModel, refuseWebGl } from "./webgl";
import { at, reachHome } from "./window";

// Sprint 103, Ec: one plank out, one plank in, and the press (.crew/sprint/103/contract.md, E18 to
// E23); sprint 107, Fb: the week, replayed (.crew/sprint/107/contract.md, G1 to G7). A visitor on /
// in Full watches, once the hull settles, every plank laid since the sentence's date lift out in a
// ripple oldest first, the hull stand open, and the new planks go back in merge order, each inking
// as it seats; whoever doesn't see it move ends on the still hull with those planks rimmed (the
// marked still). E18 to E21 became G1 to G6, keeping every assertion that still describes the
// visitor's view; E22 (the press) stands as written, and E23 (the costs) is G7's first half. Written
// before Fb's build, red on the sprint's base (main's code at d375af1; .crew/sprint/107/probe.md).
// The oracle is e2e/moment.ts's replayOf, the contract's rule in this suite's own lines; the hooks
// are the contract's on [data-model] (data-moment, data-moment-in, data-moment-out, data-marked).
// G3 and G4 run from e2e/canvas-replay.spec.ts since fix round 1, in another shard; the reads both
// files share are e2e/replay.ts's. Sprint 119 (Hb1, .crew/sprint/119/contract.md): E22 is rewritten
// as X2, the same planks, modes, windows and touch drag, with the press landing on /#<n> and its
// face shown in place, not on /log/<n> (Ed's gap 4: a press left / for a 22,592 B page), and its
// last clause unedited; G7 also holds X6's chunk share over Ha's and /'s HTML over Ha's.

/**
 * The early site: the records up to the 16th merged sprint, so six seats still hold their
 * originals and its replay's leaving planks include originals (G1's other branch, E22's original).
 * Frozen in the past, so its / doesn't change as sprints merge (G7's HTML weight is read there).
 */
const EARLY = MERGED[15]?.sprint ?? 0;

/**
 * On the sprint's base (71ae241, the default build), read by E23's own method: the decoded bytes of
 * the scripts a fresh visit to / fetches with WebGL refused, less a 404's (B2.10's method), and the
 * early site's / as served, gzip at Node's default level. G7 holds the build to them. A later
 * sprint that changes /'s client code or markup re-records them on its own base, and says so.
 */
/**
 * Sprint 108 (Fc) re-records the early site's HTML pin, Atlas's call (.crew/sprint/108/decisions.md
 * 5): Fc adds 601 B gzip, 329 B for the rim's two feMorphology filters (one per drawing, kept in the
 * page since Safari is unreliable on data-URL filter references) and 272 B for the beats' markup,
 * past the old base (28,410) plus 256. The base is Fc's final build as served, 28,728 B (G7's
 * own read on a328f79; Pixel's measure was 28,726), and the +256 B budget runs from it as before.
 * The script figure is unchanged: Fc adds no script.
 */
/**
 * Sprint 118 (Ha) re-records it again, as its contract says (.crew/sprint/118/contract.md,
 * "Budgets": Ha's share of /'s HTML at most +2.5 KB brotli, and "E23 is re-recorded with that reason
 * and the measured figure"): the plank's face and its strake inside [data-plan], the phone strip in
 * the crew line's place and the boxed number add 1,436 B gzip on the early site (G7's own read in
 * CI on bceb33b, 30,164 B against Fc's 28,728). The base is that build's, and the +256 B budget
 * runs from it as before. The script figure is unchanged: Ha adds no script (B2.10).
 */
/**
 * Sprint 119 (Hb1) re-records it, as its contract says ("Budgets": "E23's early-site pin is
 * re-recorded with this reason and the measured figure"; decisions.md 11): the open faces outside
 * [data-plan] (rule 1's newest 12 aboard, on the default server and on the early site alike, where 12
 * of its 16 merged planks keep a face: lib/open-faces.ts caps them at 12), the door, and the seat
 * rules add 5,206 B gzip on the early site
 * (G7's own read on forge/119 at efe43e1, Pixel merged at 2e3c928: 35,370 B against Ha's 30,164).
 * The default server's / reads 35,090 B there, +3,944 B over Ha's 31,146 within Hb1's 4,096 (X6,
 * HB1_HOME_SHARE). The base is that build's, and the +256 B budget runs from it as before. The
 * script figure is unchanged: Hb1 adds no script outside the chunk (B2.10).
 */
/**
 * Sprint 120 (Hb2) re-records it, Atlas's call (.crew/sprint/120/decisions.md 4): the pin above was
 * read on forge/119 at efe43e1, before Hb1's fix rounds, and main's own read after Hb1 merged is
 * 35,529 B (CI's run 50471651255 on dbd4715, the "E23 html" annotation), +159 B already. The
 * early site's records are frozen at sprint 17, so the bytes are sprint 119's own markup after
 * efe43e1, its fix rounds (the seat rules moved onto the sheet's :has() in decisions 18 and 19 among
 * them; not traced byte by byte). Unedited, E23 would leave Hb2 97 B of the contract's 256. The base
 * is main's read, and the +256 B budget runs from it as before. The script figure is unchanged.
 */
/**
 * Sprint 124 (La) re-records it, as its contract says ("Budgets": "/'s HTML: at most +0.3 KB by
 * E23's gzip, for the rider and the forms' hooks. E23 is re-recorded with the reason if the HTML
 * grows"): the band's three boxes and the open faces' strake share (each face's --w) add 210 B gzip
 * on the early site, within the contract's 307: G7's own read on the sprint's base, 59c2513 (main's
 * product, where sprints 121 and 122 had already added 98 B over the pin above, untraced), is
 * 35,627 B, and on the sprint branch at d60d093 35,837 B. The base is that build's, and the +256 B
 * budget runs from it as before. The script figure is unchanged: La adds no script outside the
 * chunk (B2.10).
 */
/**
 * Sprint 127 (Lb3) re-records it, as its contract says ("Kept checks this moves": "E23's early-site
 * pin (G7): re-recorded for the faces rider"): every merged plank aboard keeps an open face
 * (lib/open-faces.ts), so the early site's / carries 16 faces where it carried 12, with their seat
 * rules, +2,004 B gzip over the pin above (G7's read on the integrated head 6e490d1, Forge's
 * f236287 with Pixel's walk: 37,841 B; main's product read 35,619 before it, and the contract
 * mutant, FACES infinite, 37,836). The default server's / reads 38,450 B there, +3,158 over the
 * rider's base of 35,292, inside its 3,584 (decisions.md 1). The base is that build's, and the
 * +256 B budget runs from it as before. The script figure is unchanged: the walk is in the chunk
 * (B2.10).
 */
/*
 * Sprint 133 (Vb, .crew/sprint/133/contract.md "Budgets": "/'s HTML: by E23's gzip, at most
 * +1,000 B for Vb; Probe re-records E23 with the reason") re-records the base on main 9d4f03b, Vb's
 * base: the early site's / reads 38,089 B gzip there (this G7, 29 Dec, Probe), +248 B over Lb3's
 * 37,841 B, the growth sprints 128 to 132 took inside the old 256 B (Va's title and the stern's lead
 * the last). The budget is Vb's +1,000 B, the keel's words in their three forms with their RSC copies.
 */
const BASE = { scriptOver404: 2039, earlyHtmlGzip: 38_089 };
/** E23's budget for /'s HTML (sprint 133's contract): at most 1,000 B more gzip. */
const HTML_BUDGET = 1000;
/**
 * The 3D chunk on main (d375af1, sprint 107's base), by B3.6's method at 1440 x 900: the scripts /
 * fetches with the model less those it fetches with WebGL refused, gzip -9. G7 holds Fb to it plus
 * 6 KB (6,144 B), under B3.6's 250,000 B cap. Since Gc (sprint 113, .crew/sprint/113/decisions.md
 * 14 and 19) it also holds Gc's 600 B: Fb's 6 KB was the room Ga and Gb grew in, and Gc's tally takes the
 * chunk past it by design (184,706 B on dc30831, 6,279 B over this base).
 */
const MAIN_CHUNK = 178_427;
const GC_SHARE = 600;
/**
 * Sprint 120 (Hb2, .crew/sprint/120/contract.md, Z6 and "Budgets"): the chunk on Hb1's merged base
 * by G7's own method, 185,043 B (CI's run 50471651255 on dbd4715, the "G7 chunk" annotation), and
 * Hb2's share over it, 768 B gzip -9, for the walk, Escape, focus and the scroll keep. Hb2's share
 * lives in the chunk by design, as Gc's and Gd's did, so the older clauses take it too: Fb's 6 KB
 * over main's (CHUNK_BUDGET) had 128 B left on dbd4715 and the G milestone's over Ga's base 197, and
 * the H milestone's clause over Ha's holds Hb1's share and Hb2's together.
 */
const HB1_CHUNK = 185_043;
const HB2_CHUNK_SHARE = 768;
/**
 * Sprint 121 (Hc, .crew/sprint/121/contract.md "Budgets"; decision 10): the chunk on Hb2's merged
 * base by G7's own method, 185,722 B (CI's run 50516190809 on f971967, job 155871109487, the "G7
 * chunk" annotation), and Hc's chunk as built, pinned to G7's read of Pixel's final head: 189,408 B
 * (+3,686) on 74bd6ba (decision 11), then 189,504 B (+3,782) on 7f6fee1, the 96 B Lens's three
 * Importants cost in fix round 1 (decision 12), then 189,549 B (+3,827) on 9a09acb, fix round 2's
 * 45 B: 39 for the card's film in sRGB (Lens's nit) and about 6 for the held press's reveal
 * (decision 13), then 189,584 B (+3,862) on 0687aa3, the 35 B decision 14's seatless open costs
 * (a face with no seat in the chunk opens as a cut under the film). Decision 10 lets Hc pass the plan's 2,334 B (the H milestone's +3 KB less the
 * 738 B Hb1 and Hb2 spent) to ship the unloft whole, so the per-sprint pin is the measured figure,
 * not a round share. The unloft lives in the chunk by design, as Hb2's walk did, so the older
 * clauses take the same share: Fb's 6 KB over main's and the G milestone's over Ga's base, and the
 * H milestone's clause over Ha's becomes what Hb1, Hb2 and Hc spent (.crew/sprint/121/checks.md).
 */
const HB2_CHUNK = 185_722;
const HC_CHUNK = 189_584;
const HC_CHUNK_SHARE = HC_CHUNK - HB2_CHUNK;
/**
 * Sprint 122 (Hd, an S sprint after Hc; .crew/sprint/122/contract.md "Budgets", decision 8): at
 * most 64 B over Hc's 189,584 B, for the pencil chip's lift counting its painted foot (Pixel's
 * b0babd1 in lib/model/ghost.ts, D1's root cause; +8 B, 189,585 B in CI's job 156289595708). The
 * H milestone's clause over Ha's and the one over Hb2's each take this share. Fb's and the G
 * milestone's clauses, which had room, are unchanged.
 */
const HD_CHUNK_SHARE = 64;
/**
 * Sprint 124 (La, .crew/sprint/124/contract.md "Budgets"): the loft's growth and the canvas clipped
 * to the band, over the chunk on La's base: G7's own read of main's product on 59c2513, 189,585 B
 * (Hd's 189,584 plus its 8 B less 7, as CI's job 156289595708 read it). The contract allows +0.5
 * KB; Pixel's three fixes on the sprint head 6dcc3d9 (the canvas's whole steps, the pencil's keel
 * guard, a leader rounding with its number) take it to 190,197 B, +612, which Atlas named as G7's
 * pin, so the share is the measured figure, as Hc's was (decision 10 of sprint 121). The chunk
 * grows in it by design, as Hc's and Hd's did, so every older clause takes La's share too. The fix
 * round (forge-2's keel room and split lines, Pixel-2's /crew scale and 8 px bow rule, from
 * 2540083) takes it to 190,302 B on the sprint head 558c121, +717, re-read by this G7 there.
 */
const HD_CHUNK = 189_585;
const LA_CHUNK = 190_302;
const LA_CHUNK_SHARE = LA_CHUNK - HD_CHUNK;
/**
 * Sprint 125 (Lb's first half, the makers; .crew/sprint/125/contract.md "Budgets", at most +2 KB
 * gzip over La's 190,302 B): the makers' line solve and fades (lib/model/ghost.ts), the mark rider
 * and clock (mount.ts), the box redraw (pen-live.ts) and the strake number's layer. Pinned as built,
 * as La's was (Atlas's ruling): this G7 read 191,007 B on the sprint's final product head c3455b4,
 * +705, alone, under LCD text, and after the fix round 191,106 B on 3beff6b, +804 (Lens's open plank
 * placed alone and D1's one redraw an answer; CI's read and B4.23's agree), re-read as La's was. The
 * chunk grows in it by design, so every older clause takes Lb's share too, as La's took La's.
 */
const LB_CHUNK = 191_106;
const LB_CHUNK_SHARE = LB_CHUNK - LA_CHUNK;
/**
 * Sprint 127 (Lb3, the walk on phones; .crew/sprint/127/contract.md "Budgets": at most +1,536 B gzip
 * over sprint 126's 190,781 B, "G7 re-pinned as built"): the walk, its interrupts and the phone's
 * fade (lib/model/mount.ts). As built on the integrated head 6e490d1 the chunk reads 191,258 B, +477
 * over sprint 126's (B4.23's read, and this G7's there). Sprint 126 added no share (it read 325 B
 * under Lb's pin), so the base is its read, and every older clause takes Lb3's share, as each took
 * Lb's.
 */
const LB2_CHUNK = 190_781;
const LB3_CHUNK = 191_258;
const LB3_CHUNK_SHARE = LB3_CHUNK - LB2_CHUNK;
/**
 * Sprint 128 (Lc, the card in light; .crew/sprint/128/contract.md "Budgets": at most +800 B gzip by
 * this G7's method over 191,258 B, and decision 4): the seam light and the film shadow's ends live in
 * the chunk by design (lib/model/). Pixel built +627 on bf1eb95; the clause takes the contract's
 * share, as Atlas's decision 4 rules, and every older clause takes it too, as each took Lb3's.
 */
const LC_CHUNK_SHARE = 800;
/**
 * Sprint 129 (Ld, the settled frame's arrival; .crew/sprint/129/contract.md "Budgets", decision 4:
 * at most +950 B gzip by this G7's method over sprint 128's): the loft's clock from its first moving
 * frame and the fade from a frame in motion live in the chunk by design (lib/model/). The base is
 * this G7's read of main's product at 5065562 in CI (run 52096364316, job 161086808619, the "G7
 * chunk" annotation): 191,892 B, Lc's +634 over 191,258. Every older clause takes Ld's share, as
 * each took Lc's.
 */
const LC_CHUNK = 191_892;
const LD_CHUNK_SHARE = 950;
/**
 * Sprint 132 (Va, the title; .crew/sprint/132/contract.md "Budgets", decision 17): the title's swap
 * (pen-live.ts, the contract's +300) and Pixel's stern lead over the sheer (lib/model/ghost.ts,
 * 59589bc), which Atlas took from the milestone's 3 KB because the fault ships with this merge.
 * The base is this G7's read of Va's base in CI, 192,661 B (ecd21aa, run 52465647462, job
 * 162305049742, the "G7 chunk" annotation; the plan's 192,415 is Ld's, never re-weighed); as built
 * on 59589bc the chunk reads 193,136 B (this G7 there, as CI's read agrees), +475, pinned as La's
 * was. Every older clause takes Va's share, as each took Ld's; the milestone ("The keel is his")
 * holds at most 3 KB over Va's base.
 */
const VA_BASE_CHUNK = 192_661;
const VA_CHUNK = 193_136;
const VA_CHUNK_SHARE = VA_CHUNK - VA_BASE_CHUNK;
const V_MILESTONE_SHARE = 3 * 1024;
/**
 * Sprint 133 (Vb, the keel; .crew/sprint/133/contract.md "Budgets"): the keel's mesh lives in the
 * chunk by design, at most +1,200 B gzip -9 over Va's 193,136 B (this G7's read on main 9d4f03b, 29
 * Dec, Probe), out of the 2,597 B the milestone has left; every older clause takes it, as each took
 * Va's. Re-recorded as built when the build lands, as Va's was.
 */
const VB_CHUNK_SHARE = 1200;
const H_MILESTONE_SHARE =
  HC_CHUNK -
  184_984 +
  HD_CHUNK_SHARE +
  LA_CHUNK_SHARE +
  LB_CHUNK_SHARE +
  LB3_CHUNK_SHARE +
  LC_CHUNK_SHARE +
  LD_CHUNK_SHARE +
  VA_CHUNK_SHARE +
  VB_CHUNK_SHARE;
/**
 * Sprint 114 (Gd): the milestone's last 239 B, its merge while you look (see GA_BUDGET). Fb's 6 KB
 * plus Gc's 600 B already holds it (185,050 B against 185,171 B), so CHUNK_BUDGET is unchanged.
 */
const GD_SHARE = 239;
const CHUNK_BUDGET =
  6 * 1024 +
  GC_SHARE +
  HB2_CHUNK_SHARE +
  HC_CHUNK_SHARE +
  LA_CHUNK_SHARE +
  LB_CHUNK_SHARE +
  LB3_CHUNK_SHARE +
  LC_CHUNK_SHARE +
  LD_CHUNK_SHARE +
  VA_CHUNK_SHARE +
  VB_CHUNK_SHARE;
/**
 * Sprint 111 (Ga, Atlas's amendments to .crew/sprint/111/contract.md): the chunk on Ga's base
 * (546ae50), G7's own read on it, and Ga's budget over it. The chunk moves the label with the 3D
 * dot and, since Iris read the frames, chooses the leader's slide in Full against the numbers the
 * 3D sets, with the chip's break: at most 1,024 B gzip -9 (Atlas's ruling, raised from 512; Forge's
 * build measured +740 B).
 */
const GA_BASE_CHUNK = 180_954;
/**
 * Sprint 112 (Gb, Atlas's ruling, .crew/sprint/112/decisions.md 9): Gb's poll lives in the chunk by
 * design, so the clause over Ga's base holds Ga's and Gb's shares together, 1,024 + 2,423 B gzip -9
 * (decisions.md 8, 11, 15 and 16; Gb's share carries the ghost solver's seat fix). B4.23
 * (e2e/live-layer.spec.ts) holds the milestone's +4,096 B over the same base. Sprint 113 (Gc, Atlas's
 * ruling, .crew/sprint/113/decisions.md 14, 18 and 19) adds Gc's 600 B, the tally's, as sprint 112 added Gb's;
 * B4.23 holds Gc's own +600 B over main's 184,213 B and the milestone's total. Sprint 114 (Gd,
 * .crew/sprint/114/contract.md check 5) adds Gd's 239 B, the milestone's last, as sprint 113 added
 * Gc's; B4.23 holds Gd's own +239 B over main's 184,811 B.
 */
const GA_BUDGET =
  1024 +
  2423 +
  GC_SHARE +
  GD_SHARE +
  HB2_CHUNK_SHARE +
  HC_CHUNK_SHARE +
  LA_CHUNK_SHARE +
  LB_CHUNK_SHARE +
  LB3_CHUNK_SHARE +
  LC_CHUNK_SHARE +
  LD_CHUNK_SHARE +
  VA_CHUNK_SHARE +
  VB_CHUNK_SHARE;
/**
 * Sprint 119 (Hb1, .crew/sprint/119/contract.md, X6 and "Budgets"): the chunk on Ha's merged base by
 * G7's method, and Hb1's share of the milestone's +3 KB over it. The contract says 184,781 B, but G7's
 * own read of Ha's merged head is 184,984 B (CI's run 50357849265 on 5b46f76, and this suite on
 * 9456c72), so the pin is the read: 184,781 would leave Hb1 53 B, not 256.
 */
const HA_CHUNK = 184_984;
const HB1_CHUNK_SHARE = 256;
/**
 * Sprint 119 (Hb1, "Budgets"): / on the default server with today's records (22 aboard), as served,
 * gzip by E23's method, on Ha's merged base (9456c72, records to sprint 118, read on that build in
 * this machine's shell: 31,146 B), and Hb1's share over it. A merge moves the read by its goal's
 * bytes, a few dozen, inside the share's margin.
 */
const HA_HOME_GZIP = 31_146;
const HB1_HOME_SHARE = 4096;
const OFF_SETTLED = 0.01;
/** The pencil's plank and tip at rest, as a share of the hull: one plank's at most (B4.21's). */
const PLANK_SHARE = 0.05;

/** The seats / serves at `base`, from its HTML: each path[data-plank]'s data-sprint. */
async function servedSeats(base: string) {
  const html = await fetch(`${base}/`)
    .then((r) => r.text())
    .catch(() => "");
  const seats = new Map<string, number>();
  for (const [tag] of html.matchAll(/<path\b[^>]*>/g)) {
    const seat = tag.match(/\sdata-plank="([^"]+)"/)?.[1];
    const sprint = tag.match(/\sdata-sprint="(\d+)"/)?.[1];
    if (seat && sprint) seats.set(seat, Number(sprint));
  }
  return seats;
}

/** Reads / until it seats every plank as `retros` do (a told site serves the build's prerender first). */
async function untilSeats(base: string, retros: readonly Retro[]) {
  const want = JSON.stringify([...seatsFor(retros)].sort());
  const t = Date.now();
  let seen = "";
  while (Date.now() - t < STATE_WAIT + 15_000) {
    seen = JSON.stringify([...(await servedSeats(base))].sort());
    if (seen === want) return "seated as told";
    await pause(1000);
  }
  return `not seated as told after ${Date.now() - t} ms`;
}

/** The early site, once per worker: the feed down (500), the records up to EARLY. */
function earlySite(crew: Crew): Promise<Told> {
  return crew.once(`${SPEC} early`, async () => {
    const site = await crew.site(
      `${SPEC}-early`,
      { status: 500 },
      true,
      recordsUpTo(EARLY).dir,
    );
    const retros = retrosUpTo(EARLY);
    return {
      base: site.baseURL,
      where: `the records up to sprint ${EARLY}, the feed down`,
      retros,
      replay: replayOf(retros),
      seen: await untilSeats(site.baseURL, retros),
    };
  });
}

/**
 * The live fixture with a merged sprint in pencil on its own seat (the layer's rule: a sprint in
 * pencil takes its own retro's seat), once per worker, for E22's pencil plank. Until sprint 107 it
 * was sprint 999 on the next seat, which walks the hull a seat a merge (.crew/STATE.md): with 107's
 * retro it reached 5.0, the counter's edge-on strake, which maps no pixel to press. So E22 pencils
 * the merged sprint on a seat it can press, chosen from the seat maps.
 */
function pencilSite(crew: Crew, sprint: number): Promise<Told> {
  return crew.once(`${SPEC} pencil ${sprint}`, async () => {
    const name = `${SPEC}-pencil-${sprint}`;
    const site = await crew.site(
      name,
      { fixture: "live", patch: { current: { sprint } } },
      true,
    );
    const layer = layerFor(crew.feed.body(name), crew.feed.origin);
    const home = await untilHome(site.baseURL, layer.home, STATE_WAIT);
    return {
      base: site.baseURL,
      where: `the live fixture with sprint ${sprint} in pencil on its own seat`,
      retros: MERGED,
      replay: replayOf(MERGED, null, { sprint, live: true }),
      seen: home.seen === "live" ? "live" : `/ shows ${home.seen}`,
    };
  });
}

/** The feed's `last`, as the site checks its number, from a fixture's body. */
function lastOf(body: unknown): Last {
  const last =
    typeof body === "object" && body !== null
      ? (body as { last?: unknown }).last
      : null;
  if (typeof last !== "object" || last === null) return null;
  const { sprint, mergedAt } = last as { sprint?: unknown; mergedAt?: unknown };
  return typeof sprint === "number" && typeof mergedAt === "string"
    ? { sprint, mergedAt }
    : null;
}

/** A kept fixture's site and its replay: live draws its sprint in pencil, whose seat never replays. */
async function fixtureSite(
  crew: Crew,
  fixture: "live" | "resting",
): Promise<Told> {
  const reached = await reachHome(crew, fixture, SPEC);
  const layer = layerFor(reached.body, crew.feed.origin);
  const pencil: Pencil =
    layer.n === null ? null : { sprint: layer.n, live: layer.home === "live" };
  return {
    base: reached.base,
    where: `the ${fixture} fixture${pencil ? ` (${pencil.sprint} in pencil on ${layer.seat})` : ""}`,
    retros: MERGED,
    replay: replayOf(MERGED, lastOf(reached.body), pencil),
    seen:
      reached.home.seen === reached.want
        ? fixture
        : `/ shows ${reached.home.seen}, not ${reached.want}`,
  };
}

/** The shown [data-since]'s words and hooks, with how many are shown. */
function sinceShown(page: Page) {
  return page.evaluate(() => {
    const shown = [...document.querySelectorAll("[data-since]")].filter(
      (el) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
    );
    const one = shown[0];
    return {
      shown: shown.length,
      text: (one?.textContent ?? "").replace(/\s+/g, " ").trim(),
      count: one?.getAttribute("data-count") ?? null,
    };
  });
}

/** A list hook's tokens: "86 87 88" to its numbers' words, "" or absent to none. */
const tokens = (value: string | null) =>
  (value ?? "").split(/\s+/).filter((t) => t !== "");

// ---------------------------------------------------------------------------------------------
// G1

test("G1 it names the week: in Full at 1440 x 900, [data-model]'s data-moment-in is the replayed sprints in merge order and data-moment-out each one's leaving plank (the plank that held its seat at the base, or original), by the contract's rule on the merge records (e2e/moment.ts's replayOf, never lib/), and their length is the shown sentence's data-count, on the default server, the live fixture (its pencil's seat never replayed), the resting fixture, the one-replayed-seat records (which read as Ec's did) and the records up to the 16th merged sprint (whose leaving planks include originals)", async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(420_000);
  const cases: Promise<Told>[] = [Promise.resolve(DEFAULT_TOLD)];
  if (TOLD)
    cases.push(
      fixtureSite(crew, "live"),
      fixtureSite(crew, "resting"),
      sinceSite(crew, 1),
      earlySite(crew),
    );
  for (const pending of cases) {
    const told = await pending;
    expect
      .soft(told.seen, `${told.where} shows its state on /`)
      .not.toMatch(/not|shows/);
    const replay = told.replay;
    expect(replay, `the oracle's replay on ${told.where}`).not.toBeNull();
    if (!replay) continue;
    expect
      .soft(
        replay.seats.length,
        `the oracle's replayed seats against its own count, ${told.where}`,
      )
      .toBe(replay.count);
    const run = await openModel(browser, DESK);
    await run.goto(`${told.base}/`);
    const read = await untilHooks(
      run.page,
      (h) => h.in !== null && h.out !== null && h.in !== "(none)",
    );
    const since = await sinceShown(run.page);
    note(
      testInfo,
      "G1",
      `${told.where}: in "${read.in}", out "${read.out}", data-moment ${read.moment}, data-state ${read.state}, the sentence's data-count ${since.count}; the oracle ${replay.count} seats since ${baseDay(replay)}: in "${replay.in.join(" ")}", out "${replay.out.join(" ")}" on ${replay.seats.join(" ")}`,
    );
    expect
      .soft(read.in, `data-moment-in on ${told.where}`)
      .toBe(replay.in.join(" "));
    expect
      .soft(read.out, `data-moment-out on ${told.where}`)
      .toBe(replay.out.join(" "));
    expect
      .soft(
        [tokens(read.in).length, tokens(read.out).length],
        `data-moment-in's and data-moment-out's lengths against the shown sentence's data-count (${since.count}), ${told.where}`,
      )
      .toEqual([Number(since.count), Number(since.count)]);
    expect.soft(run.errors, `console errors on ${told.where}`).toEqual([]);
    await run.close();
  }
  // The early site's replay has an original among its leaving planks, so that branch is read.
  if (TOLD)
    expect(
      replayOf(retrosUpTo(EARLY))?.out,
      "the early site's oracle's leaving planks",
    ).toContain("original");
});

/**
 * Runs the clock to two frames before the loft's duration, then frame by frame to its rest: a
 * 16 ms tick per real-time read from landed would take the loft's 150 frames past a loaded run's
 * real-time bound.
 */
async function toRest(run: ModelRun, tL: number) {
  await runTo(run, tL + DURATION - 2 * CLOCK_FRAME);
  return run.until(REST, CLOCK_FRAME, 30_000);
}

/** The time of the loft's last frame: the first rest state it took. */
const restTime = (states: { state: string; t: number }[]) =>
  states.find((s) => REST.includes(s.state))?.t ?? Number.NaN;

test(`G2 it starts on the settled frame and plays once: in Full on Playwright's clock at 1440 x 900, data-moment is waiting from mount through the loft, turns playing never before the loft's last frame (the first rest state) and within ${SLACK_MS} ms after it, and done at most ${PLAYED_MS} ms after that (900 + 300 + 1,600 ms and ${SLACK_MS} ms of slack); the loft settles; it never plays a second time on that page: not on a wheel scroll, a resize within the drawing (1280 x 800), a theme switch, a focus change (Tab, the window's blur and focus) or a resize across 768; data-moment-in and data-moment-out are each set once, to the oracle's`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  const replay = replayOf() as Replay;
  const run = await openModel(browser, { ...DESK, clock: true });
  const { first, t: tL } = await landed(run);
  expect(first, "frame 1 is landed").toBe("landed");
  expect(tL, "the landed frame's time").not.toBeNaN();
  const end = await toRest(run, tL);
  const tR = restTime(await run.states());
  await runTo(run, tR + SLACK_MS + PLAYED_MS + 4 * CLOCK_FRAME);
  const log = await momentLog(run.page);
  const moments = log.filter((e) => e.name === "data-moment");
  note(
    testInfo,
    "G2",
    `landed at ${tL}, the loft's last frame ${(tR - tL).toFixed(0)} ms later (${end}); ${moments.map((e) => `${e.value}@${(e.t - tR).toFixed(0)}`).join(" > ") || "no data-moment"} (ms after the loft's last frame); states ${(await run.states()).map((s) => `${s.state}@${(s.t - tL).toFixed(0)}`).join(" > ")}`,
  );
  expect.soft(end, "the loft's rest on the clock").toBe("settled");
  expect
    .soft(
      moments.map((e) => e.value),
      "data-moment's values from mount: waiting, playing, done",
    )
    .toEqual(["waiting", "playing", "done"]);
  const waiting = moments.find((e) => e.value === "waiting");
  const playing = moments.find((e) => e.value === "playing");
  const done = moments.find((e) => e.value === "done");
  expect
    .soft(waiting?.t ?? Number.NaN, "waiting set by the landed frame")
    .toBeLessThanOrEqual(tL);
  const tP = (playing?.t ?? Number.NaN) - tR;
  expect
    .soft(
      tP,
      "ms from the loft's last frame to the first playing frame: never before it",
    )
    .toBeGreaterThanOrEqual(0);
  expect
    .soft(
      tP,
      `ms from the loft's last frame to the first playing frame: within ${SLACK_MS}`,
    )
    .toBeLessThanOrEqual(SLACK_MS);
  expect
    .soft(
      (done?.t ?? Number.NaN) - (playing?.t ?? Number.NaN),
      `ms playing, at most ${PLAYED_MS}`,
    )
    .toBeLessThanOrEqual(PLAYED_MS);

  // Never twice: each visitor's act, then 1.5 s of frames on the clock.
  const settle = () => run.step(1500);
  await run.page.mouse.move(700, 400);
  await run.page.mouse.wheel(0, 400);
  await settle();
  await run.page.mouse.wheel(0, -400);
  await settle();
  await run.page.setViewportSize({ width: 1280, height: 800 });
  await settle();
  await run.page.setViewportSize(DESK);
  await settle();
  await run.page.emulateMedia({ colorScheme: "dark" });
  await settle();
  await run.page.emulateMedia({ colorScheme: "light" });
  await settle();
  for (let i = 0; i < 3; i++) await run.page.keyboard.press("Tab");
  await run.page.evaluate(() => {
    dispatchEvent(new Event("blur"));
    dispatchEvent(new Event("focus"));
  });
  await settle();
  await run.page.setViewportSize({ width: 700, height: 900 });
  await settle();
  await run.page.setViewportSize(DESK);
  await settle();
  const after = await momentLog(run.page);
  note(
    testInfo,
    "G2 after",
    after
      .map((e) => `${e.name}=${e.value}@${(e.t - tL).toFixed(0)}`)
      .join(" > "),
  );
  expect
    .soft(
      valuesOf(after, "data-moment").filter((v) => v === "playing").length,
      "times data-moment turned playing on the page, through a scroll, two resizes, a theme switch and a focus change",
    )
    .toBe(1);
  expect
    .soft((await hooksNow(run.page)).moment, "data-moment at the end")
    .toBe("done");
  expect
    .soft(
      [valuesOf(after, "data-moment-in"), valuesOf(after, "data-moment-out")],
      "data-moment-in and data-moment-out, each set once",
    )
    .toEqual([[replay.in.join(" ")], [replay.out.join(" ")]]);
  expect.soft(run.errors, "console errors").toEqual([]);
  await run.close();
});

// ---------------------------------------------------------------------------------------------
// G5 and G6's settled opens

/**
 * One load of `base`/ on the clock played to 4 frames past done: its hooks, log and canvas there,
 * and the frames it drew in the 2 s of clock after (Lens on 1a9da83: nothing else counts frames
 * after a replay that played to its last ink).
 */
async function playOut(run: ModelRun, base: string) {
  const { t: tL } = await landed(run, base);
  const clip = await canvasClip(run.page);
  await toRest(run, tL);
  const tR = restTime(await run.states());
  await runTo(run, tR + SLACK_MS + PLAYED_MS + 4 * CLOCK_FRAME);
  const played = {
    log: await momentLog(run.page),
    hooks: await hooksNow(run.page),
    image: clip ? await canvasAlone(run.page, clip) : null,
    after: 0,
  };
  const drawn = (await run.frames()).length;
  await run.step(2000);
  played.after = (await run.frames()).length - drawn;
  return { clip, played };
}

/**
 * A played replay's done frame and the reload of its tab: playOut, then the tab reloaded (this
 * visit's loft played, so it opens settled) and stepped to rest, the canvas alone again, and both
 * pages' hooks and log.
 */
async function playedAndReloaded(
  browser: Browser,
  base: string,
  size: { width: number; height: number },
) {
  const run = await openModel(browser, { ...size, clock: true });
  try {
    const { clip, played } = await playOut(run, base);
    await run.page.reload();
    await run.page.evaluate(() => document.fonts.ready);
    await run.until(REST, CLOCK_FRAME, 30_000);
    await untilHooks(run.page, (h) => h.moment !== null, 5000);
    await run.step(4 * CLOCK_FRAME);
    await arrived(run.page);
    const reloaded = {
      log: await momentLog(run.page),
      hooks: await hooksNow(run.page),
      image: clip ? await canvasAlone(run.page, clip) : null,
    };
    return { clip, played, reloaded, errors: [...run.errors] };
  } finally {
    await run.close();
  }
}

test(`G5 done is the settled frame: in Full on the clock at 1440 x 900 and 390 x 664, on the default server, 4 frames after data-moment turns done the canvas is within ${LEVELS} levels of a settled open (the same tab reloaded, which opens settled since this visit's loft played) on all but ${OFF_SETTLED * 100}% of its covered pixels, data-moment is done, and data-marked is absent there and was never set on the page; no frame is drawn in the 2 s after done; and at 1440 x 900 with sessionStorage blocked, a replay played to done ends there too: data-marked absent and never set, the canvas within ${LEVELS} levels of the unmarked settled open on all but ${OFF_SETTLED * 100}%`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  for (const size of [DESK, PHONE]) {
    const where = at(size.width, size.height);
    const read = await playedAndReloaded(browser, "", size);
    expect(read.played.image, `the canvas at done, ${where}`).not.toBeNull();
    expect(read.reloaded.image, `the canvas reloaded, ${where}`).not.toBeNull();
    const d =
      read.played.image && read.reloaded.image
        ? pixelsOff(read.played.image, read.reloaded.image, LEVELS)
        : { covered: 0, off: 0 };
    note(
      testInfo,
      "G5",
      `${where}: data-moment ${JSON.stringify(valuesOf(read.played.log, "data-moment"))}, data-marked ${JSON.stringify(valuesOf(read.played.log, "data-marked"))}; ${d.off} of ${d.covered} covered px more than ${LEVELS} levels off the reload's settled open (data-moment ${read.reloaded.hooks.moment}, data-marked ${read.reloaded.hooks.marked})`,
    );
    expect
      .soft(
        valuesOf(read.played.log, "data-moment"),
        `data-moment's values on the played page, ${where}`,
      )
      .toContain("playing");
    expect
      .soft(read.played.hooks.moment, `data-moment at the end, ${where}`)
      .toBe("done");
    expect
      .soft(
        [read.played.hooks.marked, valuesOf(read.played.log, "data-marked")],
        `data-marked at done, and every value it took on the played page, ${where}`,
      )
      .toEqual([null, []]);
    expect(d.covered, `covered px at done, ${where}`).toBeGreaterThan(0);
    expect
      .soft(
        d.off / d.covered,
        `share of the canvas at done off a settled open, ${where}`,
      )
      .toBeLessThanOrEqual(OFF_SETTLED);
    expect
      .soft(read.played.after, `frames drawn in the 2 s after done, ${where}`)
      .toBe(0);
    expect.soft(read.errors, `console errors, ${where}`).toEqual([]);
    if (size !== DESK || !read.reloaded.image) continue;
    // With sessionStorage blocked (Lens on 1a9da83: a browser blocking site data), a replay played
    // to its last ink still ends unmarked on the settled frame: the reference is the unmarked
    // settled open just read.
    const blocked = await openModel(browser, {
      ...size,
      clock: true,
      throwingStorage: true,
    });
    try {
      const { played } = await playOut(blocked, "");
      const b = played.image
        ? pixelsOff(played.image, read.reloaded.image, LEVELS)
        : { covered: 0, off: 0 };
      note(
        testInfo,
        "G5 storage blocked",
        `${where}: data-moment ${JSON.stringify(valuesOf(played.log, "data-moment"))}, data-marked ${JSON.stringify(valuesOf(played.log, "data-marked"))}; ${b.off} of ${b.covered} covered px more than ${LEVELS} levels off the unmarked settled open; ${played.after} frames in the 2 s after done`,
      );
      expect
        .soft(
          [
            played.hooks.moment,
            played.hooks.marked,
            valuesOf(played.log, "data-moment").includes("playing"),
          ],
          `data-moment and data-marked at done with sessionStorage blocked, and whether it played, ${where}`,
        )
        .toEqual(["done", null, true]);
      expect
        .soft(
          valuesOf(played.log, "data-marked"),
          `data-marked's values on the played page with sessionStorage blocked, ${where}`,
        )
        .toEqual([]);
      expect
        .soft(
          b.covered ? b.off / b.covered : Number.NaN,
          `share of the canvas at done with sessionStorage blocked off the unmarked settled open, ${where}`,
        )
        .toBeLessThanOrEqual(OFF_SETTLED);
    } finally {
      await blocked.close();
    }
  }
});

// ---------------------------------------------------------------------------------------------
// G6

/**
 * The marked still against an unmarked settled open, at 1440 x 900 on one site: the Calm still M,
 * the reload after a played replay U (unmarked: data-marked absent, the contract's "absent after a
 * played replay"), and the replayed seats' regions from a Calm seat map. M and U may differ only
 * inside the replayed seats (at most OFF_SETTLED of the covered pixels outside them), and do differ
 * inside each (a rim round each plank, so at least 3% of its mapped pixels and 10 px). A seat that
 * maps fewer than TOO_SMALL pixels is too small to hold a rim inside its seams and is only named.
 */
async function marksRead(browser: Browser, told: Told) {
  const replay = told.replay as Replay;
  const map = await restMap(browser, told.base, DESK);
  const calm = await openModel(browser, { ...DESK, stored: "calm" });
  let marked: Image | null = null;
  try {
    await calm.goto(`${told.base}/`);
    await calm.waitFor(REST, FIRST);
    await untilHooks(calm.page, (h) => h.marked !== null, 5000);
    await arrived(calm.page);
    const clip = map?.clip ?? (await canvasClip(calm.page));
    if (clip) marked = await canvasAlone(calm.page, clip);
  } finally {
    await calm.close();
  }
  const open = await playedAndReloaded(browser, told.base, DESK);
  const unmarked = open.reloaded.image;
  if (!map || !marked || !unmarked)
    return {
      map,
      open,
      outside: null,
      inside: [] as string[],
      small: [] as string[],
      covered: 0,
    };
  const regions = seatRegions(map, replay.seats, 3);
  const anyRegion = (i: number) =>
    [...regions.values()].some((r) => r[i] === 1);
  const all = pixelsOff(marked, unmarked, LEVELS);
  const outside = pixelsOff(marked, unmarked, LEVELS, (i) => !anyRegion(i));
  const inside: string[] = [];
  const small: string[] = [];
  for (const seat of replay.seats) {
    const region = regions.get(seat) as Uint8Array;
    const own = PLANK_IDS.indexOf(seat);
    const mine = (i: number) =>
      region[i] === 1 && ((map.index[i] ?? -1) < 0 || map.index[i] === own);
    const d = pixelsOff(marked, unmarked, LEVELS, mine);
    const n = map.seats[seat]?.pixels ?? 0;
    const least = Math.max(10, 0.03 * n);
    // A seat whose plank maps too few pixels to hold a rim inside its seams (5.0's wedge at 1440
    // maps none once inset) is named, not read.
    if (n < TOO_SMALL) small.push(`${seat} (${n} mapped)`);
    else if (d.off < least)
      inside.push(
        `${seat}: ${d.off} px off (${n} mapped; at least ${Math.ceil(least)})`,
      );
  }
  return { map, open, outside, inside, small, covered: all.covered, all };
}

test(`G6 nobody misses it: at 1440 x 900 with Calm stored, with reduced motion, and with a loft that gives up for the still frame (each frame's time 40 ms after the last, E21's), data-moment ends done (Calm and reduced motion done from their first value and never waiting or playing, and drawing no frame over 1.5 s after their rest frame), data-marked equals data-moment-in (the oracle's replayed sprints), and the sentence ([data-since]) is shown with the oracle's words; Off and WebGL refused keep E21's reading (done from the first value, or absent where the chunk never loads); the marked still (Calm) differs from an unmarked settled open (the reload of a tab whose replay played, which opens done with no data-marked) only inside the replayed seats (at most ${OFF_SETTLED * 100}% of the covered pixels outside them, more than ${LEVELS} levels) and inside each of them, on the default server and the one-replayed-seat records`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(600_000);
  const replay = replayOf() as Replay;
  const desk = shipOf().since?.desk ?? "(no sentence by the oracle)";
  const cases = [
    { name: "Calm", options: { stored: "calm" }, chunk: true },
    {
      name: "reduced motion",
      options: { reducedMotion: "reduce" as const },
      chunk: true,
    },
    { name: "Off", options: { stored: "off" }, chunk: false },
    { name: "WebGL refused", options: { refuse: true }, chunk: false },
  ];
  for (const c of cases) {
    const run = await openModel(browser, { ...DESK, ...c.options });
    await run.context.addInitScript(recordMoment);
    await run.goto();
    if (c.chunk) {
      await run.waitFor(REST, FIRST);
      await untilHooks(
        run.page,
        (h) => h.moment !== null && h.marked !== null,
        5000,
      );
      const drawn = (await run.frames()).length;
      await pause(1500);
      expect
        .soft(
          (await run.frames()).length - drawn,
          `frames drawn over 1.5 s after rest, ${c.name}`,
        )
        .toBe(0);
    } else await pause(2000);
    const log = await momentLog(run.page);
    const values = valuesOf(log, "data-moment");
    const hooks = await hooksNow(run.page);
    const since = await sinceShown(run.page);
    note(
      testInfo,
      "G6",
      `${c.name}: data-moment ${JSON.stringify(values)}, data-marked "${hooks.marked}", data-moment-in "${hooks.in}", data-state ${hooks.state}; ${since.shown} sentence shown: "${since.text}"`,
    );
    expect
      .soft(values, `data-moment's values, ${c.name}`)
      .toEqual(c.chunk ? ["done"] : values.length ? ["done"] : []);
    if (c.chunk) {
      expect
        .soft(
          [hooks.marked, hooks.in],
          `data-marked and data-moment-in, ${c.name}: the oracle's replayed sprints, both`,
        )
        .toEqual([replay.in.join(" "), replay.in.join(" ")]);
      expect
        .soft([since.shown, since.text], `the sentence shown, ${c.name}`)
        .toEqual([1, desk]);
    }
    expect.soft(run.errors, `console errors, ${c.name}`).toEqual([]);
    await run.close();
  }
  // A loft that gives up: six frames over 33.4 ms at DPR 1 end it still. Each frame's time comes
  // 40 ms later than the last whatever the machine's load (E21's Probe's mutant run). The replay
  // then plays on the settled frame or ends marked (Ed's gap 3); either way it ends done, marked.
  const hog = await openModel(browser, DESK);
  await hog.context.addInitScript(lateFrames, 40);
  await hog.context.addInitScript(recordMoment);
  await hog.goto();
  const rest = await hog.waitFor(REST, FIRST);
  const hooks = await untilHooks(
    hog.page,
    (h) => h.moment === "done" && h.marked !== null,
    15_000,
  );
  const since = await sinceShown(hog.page);
  note(
    testInfo,
    "G6 late frames",
    `${rest}; data-moment ${JSON.stringify(valuesOf(await momentLog(hog.page), "data-moment"))}, data-marked "${hooks.marked}"; states ${(await hog.states()).map((s) => s.state).join(" > ")}; ${since.shown} sentence shown`,
  );
  // The loft's rest is the harness's own read: it is still when six slow frames come before u = 1,
  // and settled when real frames come over about 400 ms apart under load (d375af1 on 3 workers,
  // Pixel's read of tick). Either way the replay then runs slow, and G6's claim is that it ends
  // marked (below).
  expect
    .soft(REST, "the rest state of a loft whose frames come 40 ms late")
    .toContain(rest);
  expect
    .soft(
      [hooks.moment, hooks.marked],
      "data-moment and data-marked after the loft gave up",
    )
    .toEqual(["done", replay.in.join(" ")]);
  expect
    .soft(
      [since.shown, since.text],
      "the sentence shown after the loft gave up",
    )
    .toEqual([1, desk]);
  await hog.close();

  // The marks, in pixels, and the reload after a played replay.
  const sites: Promise<Told>[] = [Promise.resolve(DEFAULT_TOLD)];
  if (TOLD) sites.push(sinceSite(crew, 1));
  for (const pending of sites) {
    const told = await pending;
    const where = `on ${told.where}`;
    const read = await marksRead(browser, told);
    expect(read.map, `the Calm seat map, ${where}`).not.toBeNull();
    note(
      testInfo,
      "G6 marks",
      `${where}: ${read.all?.off ?? "?"} of ${read.covered} covered px differ between the marked still and the reload's open, ${read.outside?.off ?? "?"} of them outside the ${told.replay?.seats.length} replayed seats; seats with too little: ${read.inside.join("; ") || "none"}; too small to read: ${read.small.join(", ") || "none"}; the reload's data-moment ${JSON.stringify(valuesOf(read.open.reloaded.log, "data-moment"))}, data-marked ${read.open.reloaded.hooks.marked}`,
    );
    expect
      .soft(
        valuesOf(read.open.reloaded.log, "data-moment"),
        `data-moment's values on a reload of a tab whose replay played, ${where}`,
      )
      .toEqual(["done"]);
    expect
      .soft(
        read.open.reloaded.hooks.marked,
        `data-marked on that reload (the unmarked settled open), ${where}`,
      )
      .toBeNull();
    expect
      .soft(
        (read.outside?.off ?? Number.NaN) / Math.max(1, read.covered),
        `share of the covered px outside the replayed seats where the marked still and the unmarked open differ, ${where}`,
      )
      .toBeLessThanOrEqual(OFF_SETTLED);
    expect
      .soft(
        read.inside,
        `replayed seats where the marked still doesn't differ from the unmarked open, ${where}`,
      )
      .toEqual([]);
    expect.soft(read.open.errors, `console errors, ${where}`).toEqual([]);
  }
});

// ---------------------------------------------------------------------------------------------
// E22

/**
 * Where a seat's middle is, in Full at rest and in Off (mapped unrimmed), at one window, on the
 * default server; and, since sprint 126 (Lb2), the seats whose 2D plank lies wholly inside the band
 * in the served frame (every seat from 768, where nothing crops).
 */
type Aim = { full: SeatMap | null; off: SeatMap | null; inFrame: Set<string> };

async function aimAt(
  browser: Browser,
  size: { width: number; height: number },
): Promise<Aim> {
  const full = await restMap(browser, "", size);
  // Since Fc (sprint 108) Off is the marked still, whose pencil rims are no seat's pixels and took
  // the phone's thin newest plank out of the map. So the 2D is mapped where it is unrimmed and
  // still: WebGL refused with the refusal held, the same drawing in the same place as Off's
  // (pixel for pixel on the sprint's base); the presses stay in Off.
  const run = await openModel(browser, { ...size, refuse: true });
  await run.context.addInitScript(holdRefusal);
  await run.goto();
  const off = await offMap(run.page);
  const frame = await frameRead(run.page);
  await run.close();
  const inFrame = new Set(
    size.width < 768
      ? Object.keys(frame.planks).filter((seat) => seatCut(frame, seat) === "")
      : ORDER,
  );
  return { full, off, inFrame };
}

/** E22's named planks: the newest, one of the oldest wash aboard, and the largest at the stern. */
function namedSeats(aim: Aim, moment: Moment) {
  const washes = homeWashes();
  // Sprint 126 (Lb2, the contract's "Kept checks this moves"): below 768 the band crops the hull,
  // and the oldest wash or the stern's largest can lie out of frame, so the three are chosen among
  // the planks wholly in the served frame; a seat out of it shows nothing to press.
  const shown = (seat: string) =>
    aim.inFrame.has(seat)
      ? Math.min(
          aim.full?.seats[seat]?.pixels ?? 0,
          aim.off?.seats[seat]?.pixels ?? 0,
        )
      : 0;
  // The newest merged plank a visitor can press in both modes at this window: the newest's own
  // seat unless it maps too few pixels to press (5.0, the counter's edge-on strake, maps none in
  // the 3D), else the next newest that does (fix round 3, .crew/sprint/108/probe.md). The merges
  // walk the hull a seat a sprint, so this holds for any seat the next one lands on.
  const bySprint = [...seatsFor(MERGED)].sort(([, a], [, b]) => b - a);
  const pressable =
    bySprint.find(([seat]) => shown(seat) >= TOO_SMALL)?.[0] ?? moment.seat;
  const oldest = Math.max(
    ...Object.values(washes).map((w) => (w === null ? -1 : w)),
  );
  const pick = (list: string[]) =>
    [...list].sort((a, b) => shown(b) - shown(a))[0] ?? "";
  const old = pick(
    ORDER.filter((s) => s !== pressable && washes[s] === oldest),
  );
  const stern = pick(
    ORDER.filter((s) => s.endsWith(".0") && s !== pressable && s !== old),
  );
  return [
    {
      seat: pressable,
      why:
        pressable === moment.seat
          ? "the newest"
          : `the newest that maps pixels to press (${moment.seat}, the newest's, maps under ${TOO_SMALL})`,
    },
    { seat: old, why: `wash ${oldest}, the oldest aboard` },
    { seat: stern, why: "at the stern" },
  ];
}

/** The page's place now: its path and its address's fragment. */
const urlNow = (page: Page) => {
  const url = new URL(page.url());
  return `${url.pathname}${url.hash}`;
};

/** Clicks at `point` and reports where the page went within 800 ms: a caught navigation, a soft one (a new path or address), or nowhere. */
async function pressAt(
  page: Page,
  nav: Awaited<ReturnType<typeof catchNavigations>>,
  point: { x: number; y: number } | undefined,
  tap = false,
) {
  if (!point) return "no place to press";
  nav.arm();
  const before = urlNow(page);
  if (tap) await page.touchscreen.tap(point.x, point.y);
  else await page.mouse.click(point.x, point.y);
  await pause(800);
  nav.disarm();
  const soft = urlNow(page) !== before ? urlNow(page) : null;
  return nav.caught[0] ?? soft ?? "nothing";
}

/**
 * Times face `n`'s showing from the press's release (X2: within 100 ms): a capturing pointerup
 * listener, then every frame until the face is visible, for 2 s at most.
 */
function watchOpen(page: Page, n: number) {
  return page.evaluate((face) => {
    const w = window as Window & { __open?: { up: number; shown: number } };
    w.__open = { up: Number.NaN, shown: Number.NaN };
    addEventListener(
      "pointerup",
      () => {
        const open = w.__open;
        if (!open) return;
        open.up = performance.now();
        const frame = () => {
          if (document.querySelector(face)?.checkVisibility())
            open.shown = performance.now();
          else if (performance.now() - open.up < 2000)
            requestAnimationFrame(frame);
        };
        frame();
      },
      { capture: true, once: true },
    );
  }, openOf(n));
}

/** What the press opened: the face's delay from the release, the shown faces, history and scroll. */
function openedRead(page: Page) {
  return page.evaluate((open) => {
    const w = window as Window & { __open?: { up: number; shown: number } };
    return {
      delay: (w.__open?.shown ?? Number.NaN) - (w.__open?.up ?? Number.NaN),
      shown: [...document.querySelectorAll(open)]
        .filter((f) => f.checkVisibility())
        .map((f) => f.getAttribute("data-open-face")),
      // The session history's place (the Navigation API): a press adds one entry after this one,
      // where history.length can't tell, since after a Back a push replaces the forward entry.
      entries:
        (
          window as Window & {
            navigation?: { currentEntry?: { index: number } };
          }
        ).navigation?.currentEntry?.index ?? Number.NaN,
      scrollY,
    };
  }, "[data-open-face]");
}

/**
 * One Back, then the page once the address has left `from`: what shows, where it stands. With
 * `closes`, the Back closes the face, and the read waits for the close (`untilClosed`), at most that
 * bound from the Back; else 300 ms after the address leaves.
 */
async function backFrom(page: Page, from: string, closes?: number) {
  if (closes !== undefined) await markClose(page);
  await page.evaluate(() => history.back());
  await expect
    .poll(() => urlNow(page), { timeout: 3000 })
    .not.toBe(from)
    .catch(() => undefined);
  if (closes !== undefined) await untilClosed(page, closes);
  else await pause(300);
  return {
    url: urlNow(page),
    ...(await openedRead(page)),
    boxes: await stillBoxes(page),
  };
}

/** A press with a modifier (or the middle button) at `point`: the new tab's path, and where the page stayed. */
async function pressNewTab(
  run: ModelRun,
  point: { x: number; y: number },
  how: "Control" | "Shift" | "middle",
) {
  const opened = run.context
    .waitForEvent("page", { timeout: 5000 })
    .catch(() => null);
  if (how === "middle")
    await run.page.mouse.click(point.x, point.y, { button: "middle" });
  else {
    await run.page.keyboard.down(how);
    await run.page.mouse.click(point.x, point.y);
    await run.page.keyboard.up(how);
  }
  const tab = await opened;
  let path: string | null = null;
  if (tab) {
    await tab
      .waitForURL((url) => url.href !== "about:blank", {
        waitUntil: "commit",
        timeout: 5000,
      })
      .catch(() => undefined);
    const url = new URL(tab.url());
    path = `${url.pathname}${url.hash}`;
    await tab.close();
  }
  await pause(300);
  return { path, here: urlNow(run.page), ...(await openedRead(run.page)) };
}

/**
 * A close's bound (sprint 121, decision 20): in Full from 1024 the put-back leaves no face by
 * 700 ms; below 1024, and Calm's fade, by 200. Off's cut ends at once.
 */
const closeBy = (width: number) => (width >= 1024 ? 700 : 200);

/** Marks the page's time at the next `type` event (or now, with no type), for `untilClosed`. */
function markClose(page: Page, type?: "click" | "keydown") {
  return page.evaluate((type) => {
    const w = window as Window & { __closeAt?: number };
    w.__closeAt = type ? Number.NaN : performance.now();
    if (type)
      addEventListener(
        type,
        () => {
          if (Number.isNaN(w.__closeAt)) w.__closeAt = performance.now();
        },
        { capture: true, once: true },
      );
  }, type);
}

/**
 * Waits for a close to end, at most `bound` ms from its marked event: no face shown and
 * `[data-model]` without data-unloft, which the chunk removes in the task of the frame that draws
 * the motion's end (interface.md). A fixed pause read Hc's put-back mid-motion (decision 20). It
 * never fails itself: the reads after it judge the page as it stands.
 */
async function untilClosed(page: Page, bound: number) {
  await page.waitForFunction(
    (bound) => {
      const w = window as Window & { __closeAt?: number; __closeFrom?: number };
      w.__closeFrom ??= performance.now();
      const from = Number.isNaN(w.__closeAt ?? Number.NaN)
        ? w.__closeFrom
        : w.__closeAt;
      const past = performance.now() - (from ?? 0) >= bound;
      const done =
        ![...document.querySelectorAll("[data-open-face]")].some((f) =>
          f.checkVisibility(),
        ) &&
        !document.querySelector("[data-model]")?.hasAttribute("data-unloft");
      if (done || past) w.__closeFrom = undefined;
      return done || past;
    },
    bound,
    { polling: 16, timeout: bound + 10_000 },
  );
}

/**
 * Clicks the link named `name` in face `n`: "pressed", "absent", or why the click didn't land.
 * With `closes`, the link closes the face: the read waits for the close (`untilClosed`), at most
 * that bound, where a step's cut is read at 300 ms.
 */
async function clickIn(
  page: Page,
  n: number,
  name: string | RegExp,
  closes?: number,
) {
  const link = page.locator(`${openOf(n)} a`, { hasText: name }).first();
  if ((await link.count()) === 0) return "absent";
  if (closes !== undefined) await markClose(page, "click");
  const why = await link
    .click({ timeout: 3000 })
    .then(() => "pressed")
    .catch((error: Error) =>
      error.message.split("\n").slice(0, 8).join(" | ").slice(0, 400),
    );
  if (closes !== undefined) await untilClosed(page, closes);
  else await pause(300);
  return why;
}

/** Opens `base`/ in `mode`, at rest (Full: the moment done), with navigations caught. */
async function pressPage(
  browser: Browser,
  size: { width: number; height: number },
  base: string,
  mode: "full" | "off",
) {
  const run = await openModel(browser, {
    ...size,
    touch: size.width < 768,
    ...(mode === "off" ? { stored: "off" } : {}),
  });
  const nav = await catchNavigations(run.page);
  await run.goto(`${base}/`);
  if (mode === "full") {
    await run.waitFor(REST, FIRST);
    await untilHooks(run.page, (h) => h.moment === "done", 10_000);
  }
  return { run, nav };
}

/**
 * Z4 (sprint 120, Hb2: Lens's nit, the chunk's half): in Full at rest from scrollY 120, a press on
 * the newest plank (1440) or a tap on the door (390), a step, ←, Escape, Put it back and Back each
 * leave scrollY at 120 through every scroll event, to 0.5 px. Each action's scroll trace is noted.
 */
async function z4(
  browser: Browser,
  size: { width: number; height: number },
  point: { x: number; y: number } | undefined,
  testInfo: TestInfo,
) {
  const where = `Z4, Full, ${at(size.width, size.height)}, from scrollY 120`;
  const { run, nav } = await pressPage(browser, size, "", "full");
  const page = run.page;
  const phone = size.width < 768;
  const traces: string[] = [];
  try {
    const { d } = await facedHere(page);
    const from = async () => {
      await page.evaluate(() => scrollTo(0, 120));
      await pause(150);
      await watchScroll(page);
    };
    /** Where to press to open: the door's centre (390) or the newest plank's, at scrollY 120. */
    const press = async () => {
      if (phone) {
        const b = shownDoors(await doorsRead(page))[0]?.box;
        if (!b) return "no door";
        return pressAt(
          page,
          nav,
          { x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2 },
          true,
        );
      }
      // The seat map's point was taken at scrollY 0.
      return point
        ? pressAt(page, nav, { x: point.x, y: point.y - 120 })
        : "no point";
    };
    const kept = async (what: string) => {
      const seen = await scrollSeen(page);
      traces.push(
        `${what}: ${seen.from} > ${seen.seen.join(" ") || "(no scroll event)"} > ${seen.now}`,
      );
      return scrollMoves(seen);
    };
    // A press, then a step (its own link, clicked where it stands), ←, and Escape.
    await from();
    const went = await press();
    expect.soft(went, `the press, ${where}`).toMatch(/^\/#\d+$/);
    expect
      .soft(await kept("the press"), `scrollY through the press, ${where}`)
      .toEqual([]);
    const opened = Number(urlNow(page).replace(/^\/#/, ""));
    const step = await page.evaluate((face) => {
      const a = [...document.querySelectorAll(`${face} a[href^="#"]`)].find(
        (l) =>
          l.getClientRects().length > 0 &&
          /^#\d+$/.test(l.getAttribute("href") ?? ""),
      );
      const r = a?.getBoundingClientRect();
      return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
    }, `[data-open-face="${opened}"]`);
    await watchScroll(page);
    if (step) {
      if (phone) await page.touchscreen.tap(step.x, step.y);
      else await page.mouse.click(step.x, step.y);
      await pause(300);
    }
    expect.soft(step, `a step in face ${opened}, ${where}`).not.toBeNull();
    expect
      .soft(await kept("a step"), `scrollY through a step, ${where}`)
      .toEqual([]);
    for (const key of ["ArrowLeft", "Escape"]) {
      await watchScroll(page);
      if (key === "Escape") await markClose(page, "keydown");
      await page.keyboard.press(key);
      // ← is a cut; Escape's put-back is waited out (decision 20).
      if (key === "Escape") await untilClosed(page, closeBy(size.width));
      else await pause(300);
      expect
        .soft(await kept(key), `scrollY through ${key}, ${where}`)
        .toEqual([]);
    }
    expect
      .soft(shownFaces(await openRead(page)), `faces after Escape, ${where}`)
      .toEqual([]);
    // Put it back.
    await from();
    await press();
    await watchScroll(page);
    const put = await page.evaluate(() => {
      const a = [...document.querySelectorAll("[data-open-face] a")].find(
        (l) =>
          l.getClientRects().length > 0 &&
          (l.getAttribute("aria-label") ?? l.textContent ?? "").trim() ===
            "Put it back",
      );
      const r = a?.getBoundingClientRect();
      return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
    });
    if (put) {
      await markClose(page, "click");
      if (phone) await page.touchscreen.tap(put.x, put.y);
      else await page.mouse.click(put.x, put.y);
      await untilClosed(page, closeBy(size.width));
    }
    expect.soft(put, `Put it back to press, ${where}`).not.toBeNull();
    expect
      .soft(await kept("Put it back"), `scrollY through Put it back, ${where}`)
      .toEqual([]);
    // Back.
    await from();
    await press();
    await watchScroll(page);
    await markClose(page);
    await page.evaluate(() => history.back());
    await untilClosed(page, closeBy(size.width));
    expect
      .soft(await kept("Back"), `scrollY through one Back, ${where}`)
      .toEqual([]);
    expect
      .soft(shownFaces(await openRead(page)), `faces after one Back, ${where}`)
      .toEqual([]);
    expect.soft(d, `D, ${where}`).toBeGreaterThan(0);
    expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
  } finally {
    note(testInfo, "Z4 scroll", `${where}: ${traces.join(" | ")}`);
    await run.close();
  }
}

test("E22 a press opens the sprint, in place (X2, sprint 119): at 1440 x 900 and 390 x 664 (with touch), in Full at rest and in Off, a mouse click at the middle of three named merged planks (the newest that maps pixels to press in both modes at that window, one of the oldest wash, the largest at the stern; each found by a seat map painted through data-wash) takes the page to /#<its number> with no new document (one history entry) and its face ([data-open-face]) shown within 100 ms of the release, and Full's presses fetch no script; one Back shows / closed with every box above the band, [data-plan]'s and the contact links' as before the press to 0.5 px and scrollY unchanged; at 390 a tap on the newest does the same, and in Full a tap on its open face's goal leaves the address and the face unchanged; on the newest, Put it back closes the face the same way, and a step opens the next face (the one before, on the last) with one Back returning to the face before it; at 1440, Ctrl, Shift and the middle button open /log/<its number> in a new tab from Full and /#<its number> from Off (decisions.md 7), and leave / closed; a click on an original plank (the records up to the 16th merged sprint) or on the pencil's (a merged sprint in pencil on its own seat, live, the seat both maps show most of) goes nowhere and opens no face, and on the early site /#<the number the ghost hull gives an original seat> shows none; at 390 a touch drag from the newest plank scrolls the page and goes nowhere; and nothing in [data-plan] or [data-model] is a Tab stop or a link or focusable element outside aria-hidden (B2.3's bound and C9's walk hold the rest). Since Lb2 (sprint 126): at 390 the three named planks are chosen among the planks wholly in the served frame, a 150 px sideways drag from the newest plank moves the band 100 px or more and goes nowhere, and a fourth press, on a plank that drag brought into frame, opens D's face too. Since Hb2 (sprint 120): at 390 the phone's door lies over the ship, so every press and tap there, the original's and the pencil's included, opens D's face (the shown plank's where it has a face, else the newest with one), not the pressed plank's, and the drag starts on the door; in Full a step followed by one Back closes to / (steps replace their entry), while Off keeps Back returning to the face before it; and Z4: in Full at rest from scrollY 120, at 1440 x 900 and 390 x 664 with touch, a press on the newest plank or a tap on the door, a step, ←, Escape, Put it back and one Back each leave scrollY at 120 through every scroll event", async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(900_000);
  const moment = momentOf() as Moment;
  const seats = seatsFor(MERGED);
  const early = TOLD ? earlySite(crew) : null;
  let pencil: Promise<Told> | null = null;
  let pencilSeat = "";
  const earlySeats = seatsFor(retrosUpTo(EARLY));
  const originals = ORDER.filter((s) => !earlySeats.has(s));
  for (const size of [DESK, PHONE]) {
    const where = at(size.width, size.height);
    const aim = await aimAt(browser, size);
    expect(aim.full, `the 3D seat map, ${where}`).not.toBeNull();
    expect(aim.off, `the 2D seat map, ${where}`).not.toBeNull();
    const named = namedSeats(aim, moment);
    const newest = named[0]?.seat ?? moment.seat;
    // The pencil's seat: the one both maps show most of at 1440, other than the newest's.
    if (TOLD && !pencil) {
      const shown = (seat: string) =>
        Math.min(
          aim.full?.seats[seat]?.pixels ?? 0,
          aim.off?.seats[seat]?.pixels ?? 0,
        );
      pencilSeat =
        ORDER.filter((seat) => seat !== newest).sort(
          (a, b) => shown(b) - shown(a),
        )[0] ?? "";
      pencil = pencilSite(crew, seats.get(pencilSeat) ?? 0);
    }
    note(
      testInfo,
      "E22 aim",
      `${where}: ${named.map((n) => `${n.seat} (${seats.get(n.seat)}, ${n.why}) at ${JSON.stringify(aim.full?.seats[n.seat]?.centre)} in Full, ${JSON.stringify(aim.off?.seats[n.seat]?.centre)} in Off`).join("; ")}`,
    );
    for (const mode of ["full", "off"] as const) {
      const map = mode === "full" ? aim.full : aim.off;
      const { run, nav } = await pressPage(browser, size, "", mode);
      const scripts = watchScripts(run.page);
      const presses: { seat: string; why: string; tap: boolean }[] = [
        ...named.map((n) => ({ ...n, tap: false })),
        ...(size.width < 768
          ? [{ seat: newest, why: "the newest, tapped", tap: true }]
          : []),
      ];
      // Below 768 the phone's door lies over the ship and takes every press to D's face, the
      // shown plank's, not the pressed plank's (sprint 120, rule 3: the roadmap's 7 to 8 px planks
      // and the misfire Quill measured).
      const phone = size.width < 768;
      const { d } = await facedHere(run.page);
      // Rule 1's cut (decisions.md 9): a plank without a face keeps its press to /log/N.
      const faces = await run.page.evaluate(() =>
        [...document.querySelectorAll("[data-open-face]")].map((f) =>
          Number(f.getAttribute("data-open-face")),
        ),
      );
      expect
        .soft(
          faces.length,
          `faces on / (rule 1: at least the newest 8), ${mode}, ${where}`,
        )
        .toBeGreaterThanOrEqual(8);
      expect
        .soft(
          faces.includes(seats.get(newest) ?? 0),
          `the newest plank pressed (${newest}) has a face, ${mode}, ${where}`,
        )
        .toBe(true);
      for (const n of presses) {
        const sprint = phone ? d : (seats.get(n.seat) ?? 0);
        const what = `${n.tap ? "a tap" : "a click"} on ${n.seat}, ${n.why}, in ${mode}, ${where}${phone ? `, the door's to ${d}` : ""}`;
        if (!faces.includes(sprint)) {
          const went = await pressAt(
            run.page,
            nav,
            map?.seats[n.seat]?.centre,
            n.tap,
          );
          expect
            .soft(went, `${what}, a plank without a face (rule 1's cut)`)
            .toBe(`/log/${sprint}`);
          // The caught navigation (answered 204) leaves Playwright waiting on it before the next
          // action, so the page is opened afresh.
          const kept = scripts.length;
          await run.goto("/");
          if (mode === "full") {
            await run.waitFor(REST, FIRST);
            await untilHooks(run.page, (h) => h.moment === "done", 10_000);
          }
          // The reload's own scripts aren't a press's; any a press fetched before it stay.
          scripts.splice(kept);
          continue;
        }
        const before = await stillBoxes(run.page);
        const was = await openedRead(run.page);
        await watchOpen(run.page, sprint);
        const went = await pressAt(
          run.page,
          nav,
          map?.seats[n.seat]?.centre,
          n.tap,
        );
        const opened = await openedRead(run.page);
        note(
          testInfo,
          "X2 open",
          `${what}: ${went}, face shown ${opened.delay.toFixed(1)} ms after the release`,
        );
        expect.soft(went, what).toBe(`/#${sprint}`);
        expect
          .soft(opened.shown, `the faces shown after ${what}`)
          .toEqual([String(sprint)]);
        expect
          .soft(
            opened.delay,
            `ms from the release to face ${sprint} shown, ${what}`,
          )
          .toBeLessThanOrEqual(100);
        expect
          .soft(
            opened.entries - was.entries,
            `history entries moved forward by ${what}`,
          )
          .toBe(1);
        // A tap on the open face's words is no press (Lens's Important, fix round 2; mount.ts's
        // sheetUp): at 390 in Full the face lies over the hull, so a tap on its goal, at a point
        // where a plank of the seat map lies under it, must leave the address and the face.
        if (n.tap && mode === "full" && went === `/#${sprint}`) {
          // Every plank pixel of the seat map, the seats' centres first: a goal's words fall over a
          // centre only by the newest's wording (face 123's single line passes just above 0.2's,
          // .crew/sprint/123/), and any mapped pixel is a plank under the words alike.
          const points = Object.values(map?.seats ?? {}).flatMap((seat) =>
            seat?.centre ? [seat.centre] : [],
          );
          if (map)
            map.index.forEach((own, i) => {
              if (own >= 0)
                points.push({
                  x: map.clip.x + (i % map.clip.width) + 0.5,
                  y: map.clip.y + Math.floor(i / map.clip.width) + 0.5,
                });
            });
          const goal = await run.page.evaluate(
            ({ face, goal, points }) => {
              const root = document.querySelector(face);
              const words = root
                ? [root, ...root.querySelectorAll("*")]
                    .filter(
                      (e) =>
                        e.getClientRects().length > 0 &&
                        (e.textContent ?? "").includes(goal),
                    )
                    .at(-1)
                : undefined;
              const rects = words ? [...words.getClientRects()] : [];
              const within = (pt: { x: number; y: number }) =>
                rects.some(
                  (r) =>
                    pt.x >= r.left &&
                    pt.x <= r.right &&
                    pt.y >= r.top &&
                    pt.y <= r.bottom,
                );
              const over = points.filter(within).find((pt) => {
                const hit = document.elementFromPoint(pt.x, pt.y);
                return Boolean(
                  hit && words?.contains(hit) && !hit.closest("a"),
                );
              });
              if (over) return { ...over, overPlank: true, words: "the goal" };
              // Fix round 2 (Lens on 1608): where the goal lies over no mapped plank (below 768 the
              // 1.5x hull stands under the goal line), any of the face's own words that do, never a
              // link, so the tap still tests a press the ship would have taken.
              for (const el of root ? [...root.querySelectorAll("*")] : []) {
                if (el.closest("a") || el.getClientRects().length === 0)
                  continue;
                const own = [...el.childNodes].some(
                  (n) =>
                    n.nodeType === Node.TEXT_NODE &&
                    (n.textContent ?? "").trim(),
                );
                if (!own) continue;
                const boxes = [...el.getClientRects()];
                const pt = points.find(
                  (p) =>
                    boxes.some(
                      (r) =>
                        p.x >= r.left &&
                        p.x <= r.right &&
                        p.y >= r.top &&
                        p.y <= r.bottom,
                    ) &&
                    (() => {
                      const hit = document.elementFromPoint(p.x, p.y);
                      return Boolean(
                        hit && el.contains(hit) && !hit.closest("a"),
                      );
                    })(),
                );
                if (pt)
                  return {
                    ...pt,
                    overPlank: true,
                    words: (el.textContent ?? "").trim().slice(0, 40),
                  };
              }
              const r = words?.getClientRects()[0];
              return r
                ? {
                    x: r.left + r.width / 2,
                    y: r.top + r.height / 2,
                    overPlank: false,
                    words: "the goal",
                  }
                : null;
            },
            {
              face: openOf(sprint),
              goal: openWords(sprint)?.goal ?? "(none)",
              points,
            },
          );
          note(testInfo, "E22 goal tap", `${where}: ${JSON.stringify(goal)}`);
          // Sprint 126 (Lb2; a red the contract mutant found, not on the contract's list; fix round
          // 2, Lens on 1608): below 768 the 1.5x hull stands at the band's middle, under the open
          // face's goal line, so the tap is taken on whichever of the face's own words lies over a
          // mapped plank (goal?.words). Where none does, the clause isn't exercised there, and says
          // so in the report; from 768 it holds as written.
          if (size.width < 768 && !goal?.overPlank)
            note(
              testInfo,
              "E22 goal tap not exercised",
              `${where}: none of face ${sprint}'s words lies over a plank of the seat map, ${what}`,
            );
          else
            expect
              .soft(
                goal?.overPlank,
                `face ${sprint}'s words (${goal?.words}) over a plank of the seat map, ${what}`,
              )
              .toBe(true);
          if (goal) {
            nav.arm();
            await run.page.touchscreen.tap(goal.x, goal.y);
            await pause(800);
            nav.disarm();
            expect
              .soft(
                [
                  nav.caught,
                  urlNow(run.page),
                  (await openedRead(run.page)).shown,
                ],
                `a tap on face ${sprint}'s goal over a plank, ${where}: the address and the face unchanged`,
              )
              .toEqual([[], `/#${sprint}`, [String(sprint)]]);
            // A caught navigation leaves Playwright waiting on it: the page is opened afresh, and
            // the reads after this press start from / closed.
            if (nav.caught.length > 0) {
              const kept = scripts.length;
              await run.goto("/");
              await run.waitFor(REST, FIRST);
              await untilHooks(run.page, (h) => h.moment === "done", 10_000);
              scripts.splice(kept);
              continue;
            }
          }
        }
        if (went === `/#${sprint}`) {
          const back = await backFrom(run.page, went, closeBy(size.width));
          expect
            .soft([back.url, back.shown], `one Back after ${what}: / closed`)
            .toEqual(["/", []]);
          expect
            .soft(back.scrollY, `scrollY after one Back, ${what}`)
            .toBe(was.scrollY);
          expect
            .soft(
              moved(before, back.boxes),
              `boxes moved from before the press to after one Back, ${what}`,
            )
            .toEqual([]);
        }
        if (pathNow(run.page) !== "/") {
          await run.goto("/");
          if (mode === "full") await run.waitFor(REST, FIRST);
        }
      }
      // The other ways out, on the newest: Put it back, and a step with one Back.
      const n0 = phone ? d : (seats.get(newest) ?? 0);
      const centre = map?.seats[newest]?.centre;
      const before = await stillBoxes(run.page);
      const was = await openedRead(run.page);
      if ((await pressAt(run.page, nav, centre)) === `/#${n0}`) {
        const put = await clickIn(
          run.page,
          n0,
          "Put it back",
          closeBy(size.width),
        );
        const closed = await openedRead(run.page);
        expect
          .soft(
            [put, urlNow(run.page).replace(/#.*/, ""), closed.shown],
            `Put it back on face ${n0}: pressed, on /, no face shown, ${mode}, ${where}`,
          )
          .toEqual(["pressed", "/", []]);
        expect
          .soft(closed.scrollY, `scrollY after Put it back, ${mode}, ${where}`)
          .toBe(was.scrollY);
        expect
          .soft(
            moved(before, await stillBoxes(run.page)),
            `boxes moved by opening and putting back face ${n0}, ${mode}, ${where}`,
          )
          .toEqual([]);
      } else
        expect
          .soft(
            false,
            `a click on ${newest} opened face ${n0}, ${mode}, ${where}`,
          )
          .toBe(true);
      if ((await pressAt(run.page, nav, centre)) === `/#${n0}`) {
        const later = await clickIn(run.page, n0, "›");
        const stepped =
          later === "pressed" ||
          (later === "absent" &&
            (await clickIn(run.page, n0, "‹")) === "pressed");
        const on = await openedRead(run.page);
        expect
          .soft(
            stepped && on.shown.length === 1 && on.shown[0] !== String(n0),
            `a step from face ${n0} opens another face (${on.shown.join() || "none"}), ${mode}, ${where}`,
          )
          .toBe(true);
        expect
          .soft(
            urlNow(run.page),
            `the step's address is the shown face's, ${mode}, ${where}`,
          )
          .toBe(`/#${on.shown[0] ?? ""}`);
        const back = await backFrom(
          run.page,
          urlNow(run.page),
          mode === "full" ? closeBy(size.width) : undefined,
        );
        // With the chunk a step replaces its entry, so one Back from any step closes to / (sprint
        // 120, rule 5); in Off each step is its own entry, and Back returns to the face before it.
        expect
          .soft(
            [back.url, back.shown],
            mode === "full"
              ? `one Back after the step closes to /, ${mode}, ${where}`
              : `one Back after the step returns to face ${n0}, ${mode}, ${where}`,
          )
          .toEqual(mode === "full" ? ["/", []] : [`/#${n0}`, [String(n0)]]);
      } else
        expect
          .soft(
            false,
            `a second click on ${newest}, after Put it back, opened face ${n0}, ${mode}, ${where}`,
          )
          .toBe(true);
      // Read before the modifiers' block, whose reload fetches the page's scripts again.
      if (mode === "full")
        expect
          .soft(scripts, `scripts fetched by Full's presses, ${where}`)
          .toEqual([]);
      // A modifier or the middle button opens a new tab: the record from Full, as before Hb1 (the
      // chunk's sheetUp), and in Off the 2D link's own address, /#<n>, its face open there, since Off
      // has no script to send it elsewhere (B2.10; .crew/sprint/119/decisions.md 7).
      const tabbed = mode === "full" ? `/log/${n0}` : `/#${n0}`;
      if (size === DESK && centre) {
        await run.goto("/");
        if (mode === "full") await run.waitFor(REST, FIRST);
        for (const how of ["Control", "Shift", "middle"] as const) {
          const read = await pressNewTab(run, centre, how);
          expect
            .soft(
              [read.path, read.here, read.shown],
              `${how} on ${newest}, ${mode}, ${where}: ${tabbed} in a new tab, / closed here`,
            )
            .toEqual([tabbed, "/", []]);
        }
      }
      const inert = await inertRead(run.page);
      expect
        .soft(
          inert,
          `Tab stops, and links or focusables outside aria-hidden, in [data-plan] and [data-model], ${mode}, ${where}`,
        )
        .toEqual({ stops: [], exposed: [] });
      expect.soft(run.errors, `console errors, ${mode}, ${where}`).toEqual([]);
      await run.close();
    }
    // Nothing: an original plank and the pencil's.
    const elsewhere: [Promise<Told> | null, string[], string][] = [
      [early, originals, "an original plank"],
      [pencil, [pencilSeat], "the pencil's plank"],
    ];
    for (const [pending, candidates, what] of elsewhere) {
      if (!pending) continue;
      const told = await pending;
      expect
        .soft(told.seen, `${told.where} shows its state`)
        .not.toMatch(/not|shows/);
      for (const mode of ["full", "off"] as const) {
        const map = mode === "full" ? aim.full : aim.off;
        const seat =
          [...candidates].sort(
            (a, b) =>
              (map?.seats[b]?.pixels ?? 0) - (map?.seats[a]?.pixels ?? 0),
          )[0] ?? "";
        const { run, nav } = await pressPage(browser, size, told.base, mode);
        const went = await pressAt(run.page, nav, map?.seats[seat]?.centre);
        // Below 768 the door over the ship takes the press to that site's D (sprint 120, rule 3):
        // the early site's newest merged plank, or on the pencil's site rule 2's D, the pencilled
        // sprint where rule 1 keeps its face among the newest 12, else the newest with a face (the
        // oracle's doorOf; Forge on 8189a4d: 101 in pencil is aboard but past the 12, so D is 119).
        const door =
          size.width < 768
            ? pending === early
              ? EARLY
              : (await facedHere(run.page)).d
            : null;
        expect
          .soft(
            went,
            `a click on ${what} (${seat}) on ${told.where}, ${mode}, ${where}`,
          )
          .toBe(door === null ? "nothing" : `/#${door}`);
        expect
          .soft(
            (await openedRead(run.page)).shown,
            `faces shown after a click on ${what} (${seat}) on ${told.where}, ${mode}, ${where}`,
          )
          .toEqual(door === null ? [] : [String(door)]);
        // An original's address: the number the ghost hull letters its seat with (X1).
        const ghost = GHOST[seat];
        if (pending === early && ghost !== undefined) {
          await run.page.goto("about:blank");
          await run.page.goto(`${told.base}/#${ghost}`);
          expect
            .soft(
              (await openedRead(run.page)).shown,
              `faces shown on ${told.where}'s /#${ghost} (${seat}, an original there), ${mode}, ${where}`,
            )
            .toEqual([]);
        }
        await run.close();
      }
    }
    // A touch drag that starts on the door, over the newest plank, scrolls and opens nothing (since
    // sprint 120 the door lies over the ship below 768, so a drag on the ship starts on it).
    if (size.width < 768)
      for (const mode of ["full", "off"] as const) {
        const map = mode === "full" ? aim.full : aim.off;
        const from = map?.seats[newest]?.centre;
        const { run, nav } = await pressPage(browser, size, "", mode);
        if (from) {
          const [hit] = await hitsAt(run.page, [from]);
          expect
            .soft(
              hit?.href,
              `the drag's start, over the newest plank, is on the door, ${mode}, ${where}`,
            )
            .toMatch(/^#\d+$/);
        }
        nav.arm();
        if (from) await touchDrag(run.page, from.x, from.y, 150);
        await pause(800);
        const scrolled = await run.page.evaluate(() => scrollY);
        expect
          .soft(
            scrolled,
            `px scrolled by a 150 px touch drag from the newest plank, ${mode}, ${where}`,
          )
          .toBeGreaterThanOrEqual(100);
        expect
          .soft(
            [...nav.caught, urlNow(run.page)],
            `where the drag went, ${mode}, ${where}`,
          )
          .toEqual(["/"]);
        await run.close();
        // Sprint 126 (Lb2): a sideways drag joins the vertical one. The same 150 px from the newest
        // plank, toward the frame's far end, moves the band 100 px or more, the page not sideways,
        // and goes nowhere.
        const side = await pressPage(browser, size, "", mode);
        const served = await frameRead(side.run.page);
        side.nav.arm();
        if (from)
          await swipe(
            side.run.page,
            from.x,
            from.y,
            served.pos < served.max / 2 ? -150 : 150,
          );
        await pause(800);
        const swiped = await frameRead(side.run.page);
        expect
          .soft(
            Math.abs(swiped.scrollLeft - served.scrollLeft),
            `px the band moved by a 150 px sideways drag from the newest plank, ${mode}, ${where}`,
          )
          .toBeGreaterThanOrEqual(100);
        expect
          .soft(
            [...side.nav.caught, urlNow(side.run.page), swiped.scrollX],
            `where the sideways drag went, and the page's scrollX, ${mode}, ${where}`,
          )
          .toEqual(["/", 0]);
        // A fourth press, on a plank the swipe brought into frame, opens D's face too.
        const brought = Object.keys(swiped.planks).find(
          (seat) =>
            !aim.inFrame.has(seat) &&
            seatCut(swiped, seat) === "" &&
            seats.has(seat),
        );
        expect
          .soft(
            brought,
            `a plank the swipe brought into frame, ${mode}, ${where}`,
          )
          .toBeDefined();
        const box = brought ? swiped.planks[brought] : undefined;
        const centre = await side.run.page.evaluate((seat) => {
          const path = document.querySelector(
            `main > [data-plan] .plan-narrow path[data-plank="${seat}"]`,
          );
          const r = path?.getBoundingClientRect();
          return r ? r.top + r.height / 2 : null;
        }, brought ?? "");
        const { d } = await facedHere(side.run.page);
        const went = await pressAt(
          side.run.page,
          side.nav,
          box && centre !== null
            ? { x: (box[0] + box[1]) / 2, y: centre }
            : undefined,
        );
        expect
          .soft(
            [went, (await openedRead(side.run.page)).shown],
            `a press on ${brought}, brought into frame by the swipe, ${mode}, ${where}, the door's to ${d}`,
          )
          .toEqual([`/#${d}`, [String(d)]]);
        await side.run.close();
      }
    await z4(browser, size, aim.full?.seats[newest]?.centre, testInfo);
  }
});

// ---------------------------------------------------------------------------------------------
// G7 (E23, and the chunk)

/** The decoded bytes of the scripts a fresh visit to `url` fetches, B2.10's method. */
async function scriptBytes(browser: Browser, url: string, refuse: boolean) {
  const context = await browser.newContext();
  if (refuse) await context.addInitScript(refuseWebGl);
  const page = await context.newPage();
  const bodies: Promise<number>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script")
      bodies.push(
        response
          .body()
          .then((b) => b.length)
          .catch(() => Number.NaN),
      );
  });
  await page.goto(url);
  await page.evaluate(() => new Promise((done) => setTimeout(done, 1500)));
  const sizes = await Promise.all(bodies);
  await context.close();
  return sizes.reduce((a, b) => a + b, 0);
}

test(`G7 it costs no more (E23 kept, and the chunk): / with WebGL refused fetches exactly the base's script bytes over a 404's (B2.10's method; B2.10 and B3.6 hold the rest unedited); the early site's / as served grows at most ${HTML_BUDGET} B gzip over the base's; on the clock at 1440 x 900 and 1366 x 625, and on the live fixture (the copper tip drawn) at 1440 x 900, through the loft and the replay to done, CLS stays 0, no box above the band moves, and every frame drawn while playing has at most 8 draws and the level's triangles (live, plus the tip's), and the live fixture's done frame differs from the default server's, within one plank's share; and the 3D chunk (B3.6's method at 1440 x 900, gzip -9) grows at most ${CHUNK_BUDGET} B over main's ${MAIN_CHUNK} B, and since Ga at most ${GA_BUDGET} B over its base's ${GA_BASE_CHUNK} B (Ga's 1,024, Gb's 2,423, Gc's 600 and Gd's 239, Gb's poll, Gc's tally and Gd's ink being in the chunk by design), and stays under 250,000 B; since Ha the chunk grows at most ${H_MILESTONE_SHARE} B over Ha's ${HA_CHUNK} B (the H milestone as Hb1, Hb2 and Hc spent it, and sprint 122's ${HD_CHUNK_SHARE} B, decision 8; Hb1's ${HB1_CHUNK_SHARE} B, then Hb1's and Hb2's, before; decisions 10 to 14), since Hc (sprint 121) at most ${HC_CHUNK_SHARE + HD_CHUNK_SHARE} B over Hb2's ${HB2_CHUNK} B (Hc's ${HC_CHUNK_SHARE} B and sprint 122's; Hb2's ${HB2_CHUNK_SHARE} B over Hb1's ${HB1_CHUNK} B before it; and Hb2's and Hc's shares taken into Fb's and the G milestone's clauses, as Gc's and Gd's were), since sprint 122 at most ${HD_CHUNK_SHARE} B over Hc's ${HC_CHUNK} B (the pencil chip's lift, decision 8), since sprint 124 (La) at most ${LA_CHUNK_SHARE} B over its base's ${HD_CHUNK} B (the loft's growth and the canvas clipped to the band, as built), since sprint 125 (Lb's makers) at most ${LB_CHUNK_SHARE} B over La's ${LA_CHUNK} B (as built), since sprint 127 (Lb3, the walk) at most ${LB3_CHUNK_SHARE} B over sprint 126's ${LB2_CHUNK} B (as built), since sprint 128 (Lc, the card in light) at most ${LC_CHUNK_SHARE} B over sprint 127's ${LB3_CHUNK} B (the contract's share), since sprint 129 (Ld, the settled frame's arrival) at most ${LD_CHUNK_SHARE} B over sprint 128's ${LC_CHUNK} B (the contract's share), since sprint 132 (Va, the title, with the stern's lead, decision 17) at most ${VA_CHUNK_SHARE} B over Va's base's ${VA_BASE_CHUNK} B (as built) and the milestone's ${V_MILESTONE_SHARE} B over it, since sprint 133 (Vb, the keel's mesh) at most ${VB_CHUNK_SHARE} B over Va's ${VA_CHUNK} B (the contract's share), each share taken into every older clause, and / on the default server as served is noted against Ha's ${HA_HOME_GZIP} B (Hb1's ${HB1_HOME_SHARE} B share, met on its build; E23 holds growth on frozen records)`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(420_000);
  const home = await scriptBytes(browser, "/", true);
  const missing = await scriptBytes(browser, "/probe-no-such-page", true);
  note(
    testInfo,
    "E23 script",
    `/ (WebGL refused) ${home} B, a 404 ${missing} B: ${home - missing} B over, the base's ${BASE.scriptOver404}`,
  );
  expect
    .soft(
      home - missing,
      "decoded script bytes on / over a 404's, against the base's",
    )
    .toBe(BASE.scriptOver404);
  // The default server is the down state; a deployment's / is another state's, so told sites only.
  if (TOLD) {
    const html = await fetch(
      new URL("/", testInfo.project.use.baseURL ?? "").toString(),
    ).then((r) => r.text());
    const gzip = gzipSync(Buffer.from(html)).length;
    note(
      testInfo,
      "X6 html",
      `the default server: / ${Buffer.byteLength(html)} B raw, ${gzip} B gzip, ${gzip - HA_HOME_GZIP >= 0 ? "+" : ""}${gzip - HA_HOME_GZIP} B against Ha's ${HA_HOME_GZIP} (budget +${HB1_HOME_SHARE})`,
    );
    // A note, not a gate (fix round 3, Lens's nit): today's records grow with every merge, so a
    // fixed 31,146 B would turn red on a merge's retro (this sprint's own close-out has about 150 B
    // to spare). Hb1's share was met on its build (35,090 B, +3,944, checks.md), and E23 below holds
    // any later growth on frozen records.
  }
  if (TOLD) {
    const told = await earlySite(crew);
    expect
      .soft(told.seen, `${told.where} shows its records`)
      .toBe("seated as told");
    const html = await fetch(`${told.base}/`).then((r) => r.text());
    const gzip = gzipSync(Buffer.from(html)).length;
    note(
      testInfo,
      "E23 html",
      `${told.where}: / ${Buffer.byteLength(html)} B raw, ${gzip} B gzip; the base's ${BASE.earlyHtmlGzip} B gzip`,
    );
    expect
      .soft(
        gzip - BASE.earlyHtmlGzip,
        `gzip bytes / grew over the base's, ${told.where}`,
      )
      .toBeLessThanOrEqual(HTML_BUDGET);
  }
  // The live fixture at 1440 too (Lens on 5fce661, decision 13): the crew is live most of the day on
  // production, and its copper tip is two of the frame's draws (decision 4 measured 7 of the 8).
  const visits: { size: { width: number; height: number }; told: Told }[] = [
    { size: DESK, told: DEFAULT_TOLD },
    { size: { width: 1366, height: 625 }, told: DEFAULT_TOLD },
  ];
  if (TOLD) visits.push({ size: DESK, told: await fixtureSite(crew, "live") });
  /** The default server's canvas 4 frames past done at 1440, the live fixture's reference. */
  let reference: Image | null = null;
  for (const { size, told } of visits) {
    const live = told !== DEFAULT_TOLD;
    const where = `${at(size.width, size.height)}${live ? `, ${told.where}` : ""}`;
    if (live)
      expect.soft(told.seen, `${told.where} shows live on /`).toBe("live");
    const run = await openModel(browser, { ...size, clock: true });
    const { t: tL } = await landed(run, told.base);
    const clip = size === DESK ? await canvasClip(run.page) : null;
    const above = () =>
      run.page.evaluate(() => {
        const band = document.querySelector("main > [data-plan]");
        const top = band?.getBoundingClientRect().top ?? 0;
        return [...document.querySelectorAll("body *")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.width > 0 &&
              r.bottom <= top &&
              !el.closest("[data-model], main > [data-plan], script, style")
            );
          })
          .map((el, i) => {
            const r = el.getBoundingClientRect();
            return `${i} <${el.tagName.toLowerCase()}> ${r.left.toFixed(1)},${r.top.toFixed(1)} ${r.width.toFixed(1)}x${r.height.toFixed(1)}`;
          });
      });
    const first = await above();
    await toRest(run, tL);
    const tR = restTime(await run.states());
    await runTo(run, tR + SLACK_MS + PLAYED_MS + 4 * CLOCK_FRAME);
    const last = await above();
    const log = await momentLog(run.page);
    const playing =
      log.find((e) => e.name === "data-moment" && e.value === "playing")?.t ??
      Number.NaN;
    const done =
      log.find((e) => e.name === "data-moment" && e.value === "done")?.t ??
      Number.NaN;
    const during = (await run.frames()).filter(
      (f) => f.t >= playing && f.t <= done,
    );
    const cls = await run.page.evaluate(
      () => (window as Window & { __cls?: number }).__cls ?? Number.NaN,
    );
    const image = clip ? await canvasAlone(run.page, clip) : null;
    const moment = (await hooksNow(run.page)).moment;
    const tip = live ? TIP_TRIANGLES : 0;
    note(
      testInfo,
      "E23 moment",
      `${where}: ${first.length} boxes above the band; CLS ${cls}; ${during.length} frames while playing (${playing} to ${done} ms), at most ${Math.max(0, ...during.map((f) => f.draws))} draws and ${Math.max(0, ...during.map((f) => f.triangles))} triangles (draws by frame ${during.map((f) => f.draws).join(" ")}); data-moment ${moment} at the end`,
    );
    expect
      .soft(during.length, `frames drawn while playing, ${where}`)
      .toBeGreaterThan(0);
    expect.soft(cls, `layout shift through the moment, ${where}`).toBe(0);
    expect
      .soft(last, `the boxes above the band, at rest against landed, ${where}`)
      .toEqual(first);
    expect
      .soft(
        Math.max(0, ...during.map((f) => f.draws)),
        `draws in a frame while playing, ${where}`,
      )
      .toBeLessThanOrEqual(8);
    expect
      .soft(
        Math.max(0, ...during.map((f) => f.triangles)),
        `triangles in a frame while playing, against the level's ${TRIANGLES_AT(size.width)} plus ${tip} for the tip, ${where}`,
      )
      .toBeLessThanOrEqual(TRIANGLES_AT(size.width) + tip);
    await run.close();
    if (!live) {
      if (size === DESK) reference = image;
      continue;
    }
    // Live, the done frame is the default's but for the pencil's plank and its tip: they differ,
    // within one plank's share of the hull (B4.21's settled rule).
    expect.soft(moment, `data-moment at the end, ${where}`).toBe("done");
    expect(image, `the canvas at done, ${where}`).not.toBeNull();
    expect(
      reference,
      "the default server's canvas at done, 1440",
    ).not.toBeNull();
    if (!image || !reference) continue;
    expect(
      [image.width, image.height],
      `the canvas's size at done against the default server's, ${where}`,
    ).toEqual([reference.width, reference.height]);
    const d = pixelsOff(image, reference, LEVELS);
    note(
      testInfo,
      "E23 live done",
      `${where}: ${d.off} of ${d.covered} covered px more than ${LEVELS} levels off the default server's done frame`,
    );
    expect(d.covered, `covered px at done, ${where}`).toBeGreaterThan(0);
    expect
      .soft(d.off, `px off the default server's done frame, ${where}`)
      .toBeGreaterThan(0);
    expect
      .soft(
        d.off / d.covered,
        `share of the canvas at done off the default server's (one plank's at most), ${where}`,
      )
      .toBeLessThanOrEqual(PLANK_SHARE);
  }
  // The 3D chunk: the scripts / fetches with the model, less those it fetches with WebGL refused.
  const full = await openModel(browser, DESK);
  await full.goto();
  await full.waitFor(REST, FIRST);
  await pause(500);
  const list = (await full.scripts()).list;
  await full.close();
  const off = await openModel(browser, { ...DESK, refuse: true });
  await off.goto();
  await pause(3500);
  const offPaths = new Set(
    (await off.scripts()).list.map((s) => new URL(s.url).pathname),
  );
  await off.close();
  const chunk = list.filter((s) => !offPaths.has(new URL(s.url).pathname));
  const gzip9 = chunk.reduce((n, s) => n + s.gzip9, 0);
  note(
    testInfo,
    "G7 chunk",
    `${chunk.map((s) => `${new URL(s.url).pathname} ${s.gzip9} B`).join("; ")}: ${gzip9} B gzip -9, ${gzip9 - MAIN_CHUNK >= 0 ? "+" : ""}${gzip9 - MAIN_CHUNK} B against main's ${MAIN_CHUNK} (budget +${CHUNK_BUDGET}); ${250_000 - gzip9} B left of 250,000`,
  );
  expect(
    chunk.length,
    "scripts / fetches with the model beyond the refused page's",
  ).toBeGreaterThan(0);
  expect
    .soft(
      gzip9 - MAIN_CHUNK,
      "the 3D chunk's growth over main's, gzip -9 bytes",
    )
    .toBeLessThanOrEqual(CHUNK_BUDGET);
  expect
    .soft(
      gzip9 - GA_BASE_CHUNK,
      `the 3D chunk's growth over Ga's base's ${GA_BASE_CHUNK} B, gzip -9 bytes`,
    )
    .toBeLessThanOrEqual(GA_BUDGET);
  expect
    .soft(
      gzip9 - HA_CHUNK,
      `the 3D chunk's growth over Ha's ${HA_CHUNK} B, gzip -9 bytes (the H milestone as Hb1, Hb2 and Hc spent it, decision 10, and sprint 122's share, decision 8)`,
    )
    .toBeLessThanOrEqual(H_MILESTONE_SHARE);
  expect
    .soft(
      gzip9 - HB2_CHUNK,
      `the 3D chunk's growth over Hb2's ${HB2_CHUNK} B, gzip -9 bytes (Hc's share, sprint 121, sprint 122's, decision 8, sprint 124's and sprint 125's)`,
    )
    .toBeLessThanOrEqual(
      HC_CHUNK_SHARE +
        HD_CHUNK_SHARE +
        LA_CHUNK_SHARE +
        LB_CHUNK_SHARE +
        LB3_CHUNK_SHARE +
        LC_CHUNK_SHARE +
        LD_CHUNK_SHARE +
        VA_CHUNK_SHARE +
        VB_CHUNK_SHARE,
    );
  expect
    .soft(
      gzip9 - HC_CHUNK,
      `the 3D chunk's growth over Hc's ${HC_CHUNK} B, gzip -9 bytes (sprint 122's share, decision 8, sprint 124's and sprint 125's)`,
    )
    .toBeLessThanOrEqual(
      HD_CHUNK_SHARE +
        LA_CHUNK_SHARE +
        LB_CHUNK_SHARE +
        LB3_CHUNK_SHARE +
        LC_CHUNK_SHARE +
        LD_CHUNK_SHARE +
        VA_CHUNK_SHARE +
        VB_CHUNK_SHARE,
    );
  expect
    .soft(
      gzip9 - HD_CHUNK,
      `the 3D chunk's growth over La's base's ${HD_CHUNK} B, gzip -9 bytes (sprint 124's share, La's as built on 558c121, and sprint 125's)`,
    )
    .toBeLessThanOrEqual(
      LA_CHUNK_SHARE +
        LB_CHUNK_SHARE +
        LB3_CHUNK_SHARE +
        LC_CHUNK_SHARE +
        LD_CHUNK_SHARE +
        VA_CHUNK_SHARE +
        VB_CHUNK_SHARE,
    );
  expect
    .soft(
      gzip9 - LA_CHUNK,
      `the 3D chunk's growth over La's ${LA_CHUNK} B, gzip -9 bytes (sprint 125's share, as built on c3455b4, and sprint 127's)`,
    )
    .toBeLessThanOrEqual(
      LB_CHUNK_SHARE +
        LB3_CHUNK_SHARE +
        LC_CHUNK_SHARE +
        LD_CHUNK_SHARE +
        VA_CHUNK_SHARE +
        VB_CHUNK_SHARE,
    );
  expect
    .soft(
      gzip9 - LB2_CHUNK,
      `the 3D chunk's growth over sprint 126's ${LB2_CHUNK} B, gzip -9 bytes (sprint 127's share, the walk, as built on 6e490d1, and sprint 128's)`,
    )
    .toBeLessThanOrEqual(
      LB3_CHUNK_SHARE +
        LC_CHUNK_SHARE +
        LD_CHUNK_SHARE +
        VA_CHUNK_SHARE +
        VB_CHUNK_SHARE,
    );
  expect
    .soft(
      gzip9 - LB3_CHUNK,
      `the 3D chunk's growth over sprint 127's ${LB3_CHUNK} B, gzip -9 bytes (sprint 128's share, Lc's light, the contract's +800, and sprint 129's)`,
    )
    .toBeLessThanOrEqual(
      LC_CHUNK_SHARE + LD_CHUNK_SHARE + VA_CHUNK_SHARE + VB_CHUNK_SHARE,
    );
  expect
    .soft(
      gzip9 - LC_CHUNK,
      `the 3D chunk's growth over sprint 128's ${LC_CHUNK} B, gzip -9 bytes (sprint 129's share, Ld's arrival, the contract's +950, and sprint 132's)`,
    )
    .toBeLessThanOrEqual(LD_CHUNK_SHARE + VA_CHUNK_SHARE + VB_CHUNK_SHARE);
  expect
    .soft(
      gzip9 - VA_BASE_CHUNK,
      `the 3D chunk's growth over Va's base's ${VA_BASE_CHUNK} B, gzip -9 bytes (sprint 132's share, the title's swap and the stern's lead, as built on 59589bc, and sprint 133's)`,
    )
    .toBeLessThanOrEqual(VA_CHUNK_SHARE + VB_CHUNK_SHARE);
  expect
    .soft(
      gzip9 - VA_CHUNK,
      `the 3D chunk's growth over Va's ${VA_CHUNK} B, gzip -9 bytes (sprint 133's share, the keel's mesh, the contract's +${VB_CHUNK_SHARE})`,
    )
    .toBeLessThanOrEqual(VB_CHUNK_SHARE);
  expect
    .soft(
      gzip9 - VA_BASE_CHUNK,
      `the 3D chunk's growth over Va's base's ${VA_BASE_CHUNK} B across "The keel is his", gzip -9 bytes (the milestone's 3 KB)`,
    )
    .toBeLessThanOrEqual(V_MILESTONE_SHARE);
  expect
    .soft(gzip9, "the 3D chunk, gzip -9 bytes")
    .toBeLessThanOrEqual(250_000);
});
