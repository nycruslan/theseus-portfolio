// The model's life on the page (.crew/sprint/25/contract.md, the data rules, and
// .crew/sprint/26/contract.md where it changes them): built after load when components/model.tsx
// imports this chunk, then landed, lofting and settled, or settled at once; and from then on still,
// drawing only on a resize or a scheme change. It lies on the drawing the page shows at its width,
// and moves to the other one, settled, when a resize crosses 768 px. Its one hook for tests and CSS
// is `[data-model]`'s data-state; nothing is put on window.

import { LENGTH } from "@/lib/half-model";
import {
  CREW_NARROW,
  CREW_WIDE,
  GHOST,
  type Layout,
  MARKS,
  NARROW,
  ORDER,
  PLANKS,
  WIDE,
} from "@/lib/hull-layouts";
import { frameEnd } from "@/lib/phone-frame";
import { swapSince } from "@/lib/since-visit";
import {
  byScale,
  DURATION,
  ease,
  FADE_FROM,
  FADE_HULL,
  GHOST_OUTLINE_PX,
  HURRY,
  KNOCK_DRIVE,
  KNOCK_PACE,
  MOMENT_DRIFT,
  MOMENT_IN,
  MOMENT_LIFT,
  MOMENT_TURN,
  OUTLINE_PX,
  PACE_FILL,
  RIM_NARROW,
  RIM_WIDE,
  SEAM_PX,
  SHADOW_FLOOR,
  SHADOW_UNDER,
  STILL,
} from "./calls";
import {
  type CrewState,
  crewMove,
  detailLayout,
  focusLabel,
  isCrew,
  marksOn,
  readState,
  sameState,
  shown,
  tallied,
  tickSegments,
} from "./crew";
import {
  type GhostPage,
  keelSole,
  near as nearLine,
  pencilLabel,
  readGhost,
  riderLabel,
  riders,
} from "./ghost";
import {
  bandAt,
  buildHull,
  buildShip,
  DESKTOP,
  type Ghost,
  type Hull,
  type Level,
  nearSide,
  PHONE,
  PICK,
  plankBody,
  plankOutline,
  type Ship,
  seatFrame,
  seatPiece,
  type Vec3,
  YARD_DESKTOP,
  YARD_PHONE,
} from "./hull";
import { EDGE, type Frame, type Loft, makeLoft } from "./loft";
import {
  type Beat,
  beatAt,
  clamp,
  HOME,
  movePoint,
  movesAt,
  rewound,
  scheduleOf,
  smoothstep,
  type Units,
  viewOf,
} from "./moment";
import { livePen } from "./pen-live";
import { hatchOf, type Pencil, pencilMarks, readPencil } from "./pencil";
import { knockWindow } from "./press";
import { bakeShadow } from "./shadow";
import { createShips, type Plan, type Ships, type Step } from "./ships";
import {
  createStage,
  type Palette,
  type ReplayFrame,
  type Stage,
  type Washes,
} from "./stage";
import { boardOf, FADE_MS, HOME_MS, OUT_MS, unloftAt } from "./unloft";
import { type MakePress, startYard } from "./yard";

type State = "landed" | "lofting" | "settled" | "still";
type Rest = "settled" | "still";
/**
 * How the model opens (.crew/sprint/27/contract.md): `auto`, the loft once a visit (Full); `settled`
 * (Calm); `loft`, the loft whatever the visit has seen (a press of Full).
 */
export type Open = "auto" | "settled" | "loft";
type Box = NonNullable<Frame["box"]>;
const SVG_NS = "http://www.w3.org/2000/svg";
/** How far under the registered hull frame 1's canvas reaches, in CSS px: the outline's ink. */
const FRAME_ONE_INK = 4;

/**
 * Where the canvas lies on the page and how big its buffer is; on the Log, where it lies over both
 * ships, `box` is the ghost's drawing in it and `theseus` the Theseus's.
 */
type Fit = Frame & {
  left: number;
  top: number;
  buffer: [number, number];
  theseus?: Box & { drawing: number };
  /**
   * On `/`, the band key's boxes, left, top, right and bottom in CSS px from the canvas's top left,
   * which the shadow fades out by: read with the fit, and again when a merge while you look inks
   * the pencil plank (`ink`), so the inked canvas is the next deploy's (I1). Nothing else about
   * the key moves the canvas: a run's end takes the pencil row out of the weeks too, and the
   * canvas stays as it was until the next fit (I3, V5 and D3: no frame where only words change).
   */
  keys: number[][];
};

type Riders = ReturnType<typeof riders>;
type Label = GhostPage["labels"][number];

/**
 * One of the sheet's two drawings, and what the model is on it: its layout, level and ratio cap;
 * on `/`, the sprint in progress it draws in pencil, and its numbers riding their planks
 * (.crew/sprint/34/; .crew/sprint/101/), each label with its span.
 */
type Sheet = {
  drawing: Element;
  layout: Layout;
  level: Level;
  cap: number;
  pencil: Pencil | null;
  ride: Riders | null;
  labels: readonly Label[];
};

/**
 * The once-a-visit flag in sessionStorage: the sheet's loft, the Log's camera move, and /crew's
 * lift off its detail drawing (.crew/sprint/36/contract.md, call 6).
 */
const PLAYED = "theseus:model";
const PLAYED_GHOST = "theseus:ghost";
const PLAYED_CREW = "theseus:crew";
/** A style write of ours on a riding number: its offsets, which the observer leaves alone. */
const OFFSETS = /--ghost-[xy]:[^;]*;?\s*/g;
/** How far a press may travel, in CSS px, and still open its plank: further is a drag or a scroll. */
const PRESS_SLOP = 10;
/**
 * What keeps its own press wherever it lies, over the hull or not: an open plank's face too, which
 * below 1024 lies over the ship, so a press on its words opens nothing under them (Lens on f1379b8).
 */
const CONTROLS =
  "a[href], button, input, select, textarea, label, summary, [data-open-face]";
/** The inputs that end the loft at its settled frame; each still does its own work. */
const INPUTS = ["keydown", "pointerdown", "wheel", "touchstart", "scroll"];
/**
 * What stops the phone's walk: the visitor's own press, wheel or key, a new width, or a Back or
 * Forward (Lens's nit, .crew/sprint/127/decisions.md 5): `walk`.
 */
const WALK_STOPS = ["pointerdown", "wheel", "keydown", "resize", "popstate"];
/** The band key's boxes, each on its own opaque film, which `/`'s shadow fades out by. */
const KEY_BOXES = ".band-caption, .band-head, .band-weeks";
/** Where the page shows the three views rather than the profile (app/globals.css, "The lines plan"). */
const THREE_VIEWS = "(min-width: 48rem)";
/** Quality during the loft (S6): frames slower than these, in a row, step the DPR down or stop. */
const SLOW_MS = 22;
const STALL_MS = 33.4;
/** A 60 Hz frame, rounded up: a frame 1 that took longer moves the loft's clock (`tick`). */
const ONE_FRAME = 17;

/**
 * Each level's hull, built once a visit: a resize back across 768 px or a Back reuses it. A page
 * has one kind, the sheet's card or the Log's ghost (its seats fixed by the page), so the level
 * keys it.
 */
const hulls = new Map<Level, Hull>();
const hullAt = (level: Level, ghost?: Ghost) => {
  const hull = hulls.get(level) ?? buildHull(level, ghost);
  hulls.set(level, hull);
  return hull;
};

/**
 * The Log's two ships at each level, built once a visit (.crew/sprint/55/contract.md): every seat
 * of the ghost is built, and a step's gaps are hidden by state.
 */
type Yard = { theseus: Ship; ghost: Ship; level: Level };
const yards = new Map<Level, Yard>();
const yardAt = (level: Level) => {
  const found = yards.get(level) ?? {
    theseus: buildShip(level, "theseus"),
    ghost: buildShip(level, "ghost"),
    level,
  };
  yards.set(level, found);
  return found;
};
/**
 * A replayed seat's plank as it flies, built once a visit (lib/model/hull.ts, `seatPiece`): at the
 * phone's level on either drawing, since off its seat it stands clear of the card, and the frame's
 * triangles stay within the level's budget with every plank in flight (B3.6: 30,000 from 768 px,
 * where the card, seams and outline take 26,123 and 22 planks at the desktop's level 10,000).
 */
const pieces = new Map<string, ReturnType<typeof seatPiece>>();
const pieceAt = (seat: string) => {
  const piece = pieces.get(seat) ?? seatPiece(PHONE, seat);
  pieces.set(seat, piece);
  return piece;
};

/** A flying plank's near-side outline, at its piece's level, for the numbers it hides. */
const outlines = new Map<string, Vec3[]>();
const outlineAt = (seat: string) => {
  const outline = outlines.get(seat) ?? plankOutline(PHONE, seat);
  outlines.set(seat, outline);
  return outline;
};

/** The ghost's pick hull has every seat; a pick takes the first plank the step shows. */
const EVERY: Ghost = { seats: new Set(PLANKS.map((plank) => plank.id)) };

/**
 * The hulls after the i-th step, as the server draws /log/<n> (lib/lines-plan.ts, `shipsAt`): the
 * first i + 1 merges have seated ORDER's seats in turn, so both ships hold the same seats, and the
 * record's seat is the step's own. The drawing is the truth at rest; a press flies to this.
 */
const stepAt = (i: number): Step => {
  const seats = new Set(ORDER.slice(0, Math.min(i + 1, ORDER.length)));
  return { seated: seats, ghost: seats, current: ORDER[i % ORDER.length] };
};

const pause = () => new Promise((done) => setTimeout(done, 0));

/** A style read, so a transition has a before-change style to start from (notes-iris.md 8). */
const flush = (element: Element) => getComputedStyle(element).opacity;

/**
 * The once-a-visit flag's values: the loft played, and on `/` the replay after it played to its
 * last ink (.crew/sprint/107/decisions.md 3), so a later open this visit shows no rim.
 */
const LOFTED = "1";
const REPLAYED = "2";

const stored = (key: string) => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

const played = (key: string) => {
  const value = stored(key);
  return value === LOFTED || value === REPLAYED;
};

/**
 * The replay played to its last ink on this page: kept here too, since with storage blocked
 * `remember` can't keep it, and a replay just watched must still end with no rim (Lens on
 * 1a9da83). It outlives a mount, so a Back that builds the model again reads it.
 */
let replayedHere = false;

const remember = (key: string, value = LOFTED) => {
  try {
    if (value === REPLAYED || sessionStorage.getItem(key) !== REPLAYED) {
      sessionStorage.setItem(key, value);
    }
  } catch {
    // Storage is blocked: the loft plays again on the next load, and nothing errors.
  }
};

/**
 * Since your visit (.crew/sprint/109/contract.md, "The rule"). `theseus:seen` in localStorage is
 * the newest merged sprint this browser was shown on `/`, and the one thing kept there. A visit reads
 * one base: its first open of `/` reads `theseus:seen` and keeps what it held for the rest of the
 * visit in sessionStorage, `theseus:base` (the sprint, or FIRST for a first visit), the scope of the
 * loft's own flag above, so every later load of `/` in the visit counts from the same base and says
 * the same words though the first one wrote `theseus:seen` on. Only the chunk on `/` reads or writes
 * either key: Off, Save-Data, refused WebGL and no script never load it, `/read` and the other routes
 * never take this path, and a first visit is Fb's replay, marks and sentence as they were. With
 * sessionStorage blocked each load is a visit of its own, as it is for the loft.
 */
const SEEN = "theseus:seen";
const BASE = "theseus:base";
const FIRST = "first";

/** A stored value as a merged sprint: an integer as the chunk writes one, on the records. */
const heldIn = (merged: readonly number[], value: string | null) => {
  const sprint = Number(value);
  return value !== null && String(sprint) === value && merged.includes(sprint)
    ? sprint
    : null;
};

/** The sprint this visit counts from, or null for a first visit. */
function visitBase(merged: readonly number[]): number | null {
  const kept = stored(BASE);
  if (kept === FIRST) return null;
  const visit = heldIn(merged, kept);
  if (visit !== null) return visit;
  let seen: string | null = null;
  try {
    seen = localStorage.getItem(SEEN);
  } catch {
    // Storage is blocked: a first visit.
  }
  const base = heldIn(merged, seen);
  try {
    sessionStorage.setItem(BASE, base === null ? FIRST : String(base));
  } catch {
    // Storage is blocked: the next load reads `theseus:seen` afresh.
  }
  return base;
}

/** A list on the plan's wrapper as the server writes it: a run of sprints "a-b" is a, a + 1, ..., b. */
const runsOf = (plan: Element | null | undefined, name: string) =>
  (plan?.getAttribute(name) ?? "")
    .split(" ")
    .filter(Boolean)
    .flatMap((token) => {
      const [a, b] = token.split("-").map(Number);
      if (b === undefined || !(a && b > a)) return [token];
      return Array.from({ length: b - a + 1 }, (_, k) => String(a + k));
    });

/**
 * Each sentence as the server wrote it, read before any swap: its children, its attributes, and its
 * paragraph's inline style, where the swap holds a min-height (lib/since-visit.ts). A later mount in
 * the same document (a press of Full, a Back) still reads Fb's replay off its count, and Off and
 * print put it back (`unswapSince`).
 */
type Served = {
  children: readonly Node[];
  attributes: readonly (readonly [string, string])[];
  box: string | null;
};
const served = new WeakMap<Element, Served>();
const serve = (sentence: Element) => {
  const found = served.get(sentence);
  if (found) return found;
  const made: Served = {
    children: [...sentence.childNodes].map((node) => node.cloneNode(true)),
    attributes: [...sentence.attributes].map((a) => [a.name, a.value] as const),
    box: sentence.closest("p")?.getAttribute("style") ?? null,
  };
  served.set(sentence, made);
  return made;
};
const serverCount = (sentence: Element | null | undefined) =>
  (sentence &&
    serve(sentence).attributes.find(([name]) => name === "data-count")?.[1]) ??
  null;

/**
 * The server's sentences back where a swap rewrote them (Lens on 54a07c1): wherever the 2D drawing
 * is the page again (a press of Off, print) it rims the first visit's planks, which the server's
 * words and swatch count, so the returning words would contradict it. Its paragraph's held
 * min-height goes with them: the server's words never set fewer lines, so nothing moves.
 */
function unswapSince(root: Element | null | undefined) {
  for (const sentence of root?.querySelectorAll("[data-since][data-seen]") ??
    []) {
    const was = served.get(sentence);
    if (!was) continue;
    sentence.replaceChildren(
      ...was.children.map((node) => node.cloneNode(true)),
    );
    for (const name of sentence.getAttributeNames()) {
      if (!was.attributes.some(([kept]) => kept === name)) {
        sentence.removeAttribute(name);
      }
    }
    for (const [name, value] of was.attributes)
      sentence.setAttribute(name, value);
    const box = sentence.closest("p");
    if (was.box === null) box?.removeAttribute("style");
    else box?.setAttribute("style", was.box);
  }
}

/** Off is the mode now: the control's own hook, which React commits before the effect stops us. */
const offNow = () =>
  document.querySelector('[data-motion][data-mode="off"]') !== null;

// The walk (.crew/sprint/120/contract.md, rule 5; interface.md, "The chunk's seam"): with the chunk,
// `/`'s faces still open and close by the address alone, since every look of an open face keys on
// `:target` (app/globals.css, "The open faces"). The chunk adds what a link can't: the page stays
// where it is, the arrows walk the faces in merge order, a step replaces its entry, Escape and
// "Put it back" close, and focus goes to the opened face and back to the door. Without the chunk
// the links do all of it but these (rule 6); `sheetListen` takes these on and off with the model.

/**
 * The open face's entry was pushed in this document, so its close goes back one; a landing's is
 * replaced by `/` closed. Module state, so it holds across a mount: a Back from the Log puts the
 * page back from the cache, and the model mounts again.
 */
let pushed = false;
/**
 * Focus was in the face, or on nothing in particular, as the address left it: a close gives it to
 * the door.
 */
let held = false;
const opened = () => document.querySelector("[data-open-face]:target");
/** Focus is in the face, or on nothing in particular (the body, or main after the skip link). */
const near = (face: Element | null) => {
  const at = document.activeElement;
  return Boolean(face && at && (face.contains(at) || at.contains(face)));
};
const plain = (event: KeyboardEvent | MouseEvent) =>
  !(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey);
/** Where a revealed face's number may start: under the 52 px bar, its 4 px ring and 16 px of air. */
const REVEAL = 72;

/**
 * `/`'s model while it runs, for Hc's motion (.crew/sprint/121/contract.md; Iris's direction.md):
 * whether a press must wait for the week's moment (check 6), the press to play once it ends, and
 * each move of the address, from the face it leaves to the one it shows.
 */
let unlofts: {
  busy(): boolean;
  hold(press: () => void): void;
  moved(from: Element | null, to: Element | null, press: boolean): void;
  /** Walks the phone's band to face `n`'s plank, then `opens` it: false where it won't walk. */
  walk(n: string, opens: () => void): boolean;
} | null = null;
/** The address is moving by the walk's own open, not a Back or Forward (Iris, direction.md 6). */
let pressed = false;

/** Brings face `n`'s number down under the bar if it opened above the window: only up. */
const inView = (n: string) => {
  const face = document.getElementById(n);
  // Its number is its first child (components/open-faces.tsx).
  const top = face?.checkVisibility()
    ? (face.firstElementChild?.getBoundingClientRect().top ?? REVEAL)
    : REVEAL;
  if (top < REVEAL) scrollBy(0, top - REVEAL);
};

/**
 * Replaces the address's fragment and keeps the entry's state. A fragment's replace leaves the
 * entry none, and Next's router reloads the page on a later Back to an entry whose state lacks its
 * own: a landing walked by ← or a step, then closed, kept `null` (Lens on 1ec8411).
 */
const swap = (hash: string) => {
  const state = history.state;
  location.replace(hash);
  if (state) history.replaceState(state, "");
};

/**
 * Opens face `n` by its address, in a new entry or this one. The browser's fragment scroll, to the
 * top by the face's long scroll margin, has run by the time the address is set, so the page goes
 * back in the same task and no frame shows the jump: a phone's tap whose page jumped let the click
 * after it land on a case study (Quill, decisions.md 2). Focus goes to the face itself, which takes
 * it only from script, so a landing's fragment focuses nothing (interface.md).
 *
 * A link's open (`reveal`: a door, a step, a click or Enter) then brings a face that opened above
 * the window down under the bar: from a page scrolled past the band, the strip's door at 768 put
 * the face's number at −61 (Iris's must-fix on 1ec8411). Only up, and only to the number's top
 * at REVEAL px, so a face already in view doesn't move; at the click, before the unloft's first
 * frame, so the flight plays in a page that holds still (Iris, .crew/sprint/121/direction.md 1).
 * The hull's own press reveals at its click, which `swallow` takes (check 8): at its pointerup the
 * scroll would land that click on what slid under the pointer (decision 2).
 *
 * During the week's moment the press waits, whole, for its end (.crew/sprint/121/, check 6).
 *
 * A `pointer`'s open shows no ring, even after a keyboard pass: focus from script keeps the ring of
 * the element it leaves, and a blur first doesn't drop it in Chromium 156, where `focusVisible`
 * does (Iris's follow-up 1; TypeScript's FocusOptions lacks it).
 */
const show = (
  n: string,
  replace: boolean,
  reveal?: boolean,
  pointer?: boolean,
) => {
  if (unlofts?.busy()) {
    // Released after the press's click has gone, a held open brings its face into view itself
    // (Lens on acdb572): the click's own reveal ran before the face was there.
    unlofts.hold(() => show(n, replace, reveal || !replace, pointer));
    return;
  }
  const [x, y] = [scrollX, scrollY];
  pressed = true;
  if (replace) swap(`#${n}`);
  else {
    // The closed entry keeps no scroll to restore, so a Back to it moves nothing; `hashed` hands
    // the browser its restoring back once the page is there again. The face's own entry, which
    // takes the mode it was pushed from, gets it back at once (Lens on dd0d55b).
    history.scrollRestoration = "manual";
    location.assign(`#${n}`);
    history.scrollRestoration = "auto";
    pushed = true;
  }
  pressed = false;
  scrollTo(x, y);
  const face = document.getElementById(n);
  if (!face) return;
  face.tabIndex = -1;
  face.focus({ preventScroll: true, focusVisible: !pointer } as FocusOptions);
  if (reveal) inView(n);
};

/**
 * Back one entry to the closed page this document opened it from, or, after a landing, the same
 * entry as the page closed, its query kept: an address no element has clears `:target` and
 * scrolls nothing.
 */
const close = () => {
  if (!opened()) return;
  if (unlofts?.busy()) {
    unlofts.hold(close);
    return;
  }
  // Cleared at once, so a second Escape before the Back lands replaces rather than going back two.
  if (pushed) {
    pushed = false;
    return history.back();
  }
  swap("#ship");
  history.replaceState(history.state, "", location.pathname + location.search);
};

/** ← and → walk while focus is near the open face; Escape closes it from anywhere. */
const walkKey = (event: KeyboardEvent) => {
  const face = opened();
  if (!face || !plain(event)) return;
  if (event.key === "Escape") return close();
  const by =
    event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
  if (!by || !near(face)) return;
  const faces = [...document.querySelectorAll("[data-open-face]")];
  const to = faces[faces.indexOf(face) + by];
  if (to) show(to.id, true);
};

/**
 * A plain click or Enter on a link to a face (a door, a step, the drawing's own press): opened in
 * place, a step replacing the open face's entry; on "Put it back", the close. A modified click
 * keeps the browser's new tab or window.
 */
const walkClick = (event: MouseEvent) => {
  // A click's target is an element: the link, or the text's parent inside it.
  const href = (event.target as Element).closest("a")?.getAttribute("href");
  if (href?.[0] !== "#" || event.defaultPrevented || !plain(event)) return;
  const face = document.getElementById(href.slice(1));
  if (href === "#ship") close();
  else if (face?.matches("[data-open-face]")) {
    // Only an open from the closed page reveals: a step's face stands where the one it leaves did
    // (Lens on dd0d55b). Enter's click has no detail; a pointer's counts its presses.
    const open = Boolean(opened());
    const opens = () => show(face.id, open, !open, event.detail > 0);
    // From the closed page a phone's band may walk to the plank first, the address set as it lands
    // (.crew/sprint/127/direction.md, "The walk").
    if (open || !unlofts?.walk(face.id, opens)) opens();
  } else return;
  event.preventDefault();
};

/**
 * A finger's tap follows its pointerup with a mousedown and a click, hit-tested where it lifted.
 * After the hull's press has opened a face there, they landed on it: focus went to main (1024) or
 * its links were followed, "Put it back" or a step (768; Lens on dd0d55b). Both are the press's
 * own, so the next of each within 500 ms does nothing; a later one, if the tap's never came, does
 * its own work. A mouse's click, which follows its pointerup at once, is the press's too, and
 * `then` runs at it: the press's reveal (check 8), once nothing is left to land on what it scrolls.
 */
const swallow = (up: PointerEvent, then?: () => void) => {
  for (const type of up.pointerType === "touch"
    ? ["mousedown", "click"]
    : ["click"]) {
    addEventListener(
      type,
      (late) => {
        if (late.timeStamp - up.timeStamp < 500) {
          late.preventDefault();
          late.stopPropagation();
          if (late.type === "click") then?.();
        }
      },
      { capture: true, once: true },
    );
  }
};

/**
 * Every move of the address fires this first, while the face it leaves is still the target. That
 * face takes no focus from here on: a fragment navigation focuses a focusable target and scrolls
 * to it, as a later Back to its address would (interface.md, Probe's note).
 */
const popped = () => {
  const face = opened();
  held = near(face);
  face?.removeAttribute("tabindex");
  const to = document.getElementById(location.hash.slice(1));
  unlofts?.moved(face, to?.matches("[data-open-face]") ? to : null, pressed);
};

/** The address has moved, and the page with it: a close gives focus to the door of this width. */
const hashed = () => {
  if (opened()) return;
  history.scrollRestoration = "auto";
  if (held) {
    [...document.querySelectorAll<HTMLElement>("a.face-door")]
      .find((door) => door.checkVisibility())
      ?.focus({ preventScroll: true });
  }
};

const WALK = [
  ["keydown", walkKey],
  ["click", walkClick],
  ["popstate", popped],
  ["hashchange", hashed],
] as const;

/** The sheet's tokens as the page computes them now (contract, "Colours come from the tokens"). */
function palette(): Palette {
  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => css.getPropertyValue(name).trim();
  return {
    card: token("--card"),
    old: token("--card-old"),
    ink: token("--foreground"),
    keel: token("--keel-ink"),
    ground: token("--background"),
    pencil: token("--pencil"),
    copper: token("--accent"),
    vellum: token("--vellum"),
    muted: token("--muted"),
    washes: WEEKS.map((n) => token(`--wash-${n}`)),
    dark: matchMedia("(prefers-color-scheme: dark)").matches,
  };
}

/** The washes, newest first (.crew/sprint/102/contract.md, "The rule"): 3 is three weeks or more. */
const WEEKS = [0, 1, 2, 3] as const;
/** The oldest wash, three weeks or more. */
const OLDEST = WEEKS[3];
const NO_WASHES: Washes = new Map();

/** Each seated plank's week on `/`, as the drawing's `data-wash` says (.crew/sprint/102/interface.md). */
function readWashes(drawing: Element): Washes {
  const washes = new Map<string, number>();
  for (const path of drawing.querySelectorAll("path[data-plank][data-wash]")) {
    const wash = Number(path.getAttribute("data-wash"));
    if (WEEKS.some((n) => n === wash)) {
      washes.set(path.getAttribute("data-plank") ?? "", wash);
    }
  }
  return washes;
}

/**
 * Where the key reads a plank's rendered colour: three points along its body's middle half, each at
 * its band's mid-depth on the near side, so clear of its seams. With each, the points a step along
 * the plank and a step down it (`along`, `down`, FACE_STEP units off) and how far it lies inside
 * its plank, in hull units: half the band's depth to its seams, and to the nearer of its ends.
 * In the model's frame, by seat.
 */
type Face = {
  at: Vec3;
  along: Vec3;
  down: Vec3;
  half: number;
  ends: number;
};
const FACE_STEP = 0.25;
const faces = new Map<string, Face[]>();
function facePoints(seat: string): Face[] {
  const found = faces.get(seat);
  if (found) return found;
  const plank = PLANKS.find((each) => each.id === seat);
  const body = plank && plankBody(plank);
  const points: Face[] = [];
  if (plank && body) {
    const [middle, quarter] = [
      (body[0] + body[1]) / 2,
      (body[1] - body[0]) / 4,
    ];
    for (const x of [middle - quarter, middle, middle + quarter]) {
      const band = bandAt(plank, x);
      if (!band) continue;
      const y = (band[0] + band[1]) / 2;
      points.push({
        at: nearSide(x, y),
        along: nearSide(x + FACE_STEP, y),
        down: nearSide(x, y + FACE_STEP),
        half: (band[1] - band[0]) / 2,
        ends: Math.min(x - plank.x0, plank.x1 - x),
      });
    }
  }
  faces.set(seat, points);
  return points;
}

/**
 * How far, CSS px on the frame `loft` draws at rest, a face point stands inside its plank's drawn
 * face: the nearer of its seams and its ends, each its distance in hull units scaled to the screen
 * by the parallelogram a step along and a step down the plank span there (its area over the side
 * that runs parallel to that edge). A plank turned edge-on spans none, so it has no room.
 */
function faceRoom(loft: Loft, face: Face) {
  const [[mx = 0, my = 0] = [], [ax = 0, ay = 0] = [], [dx = 0, dy = 0] = []] =
    loft.screen([face.at, face.along, face.down], 1);
  const [alongX, alongY, downX, downY] = [ax - mx, ay - my, dx - mx, dy - my];
  const span = Math.abs(alongX * downY - alongY * downX) / FACE_STEP;
  return (
    span *
    Math.min(
      face.half / Math.hypot(alongX, alongY),
      face.ends / Math.hypot(downX, downY),
    )
  );
}

/**
 * The least room, CSS px, round a face point for its pixel to be the plank's own face: the top
 * seam's ink and lit line (SEAM_PX / 2 and the widest lap, 1.2 px) and a px of antialiasing. The
 * counter's 5.0 stands edge-on in the settled pose, so its points read its seams' ink, light in
 * dark: as the newest it set the newest week's swatch near white over mid-grey planks (E12,
 * .crew/sprint/130/).
 */
const FACE_ROOM = SEAM_PX / 2 + 1.2 + 1;

type Rgb = readonly [number, number, number];
/**
 * The middle colour of some, by brightness: a colour drawn, not a blend of them. Of two, the
 * lighter, index ⌊n / 2⌋ ascending, as E11 and E12's gate takes its median (e2e/wash.ts), so the
 * key's swatch for a two-plank week is the plank the gate measures it against
 * (.crew/sprint/122/contract.md, 2).
 */
function middleColour(colours: readonly Rgb[]): Rgb | null {
  const bright = ([r, g, b]: Rgb) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const sorted = [...colours].sort((a, b) => bright(a) - bright(b));
  return sorted[sorted.length >> 1] ?? null;
}
const hex = (rgb: Rgb) =>
  `#${rgb.map((c) => c.toString(16).padStart(2, "0")).join("")}`;

/**
 * The shadow at the loft's settled pose; its texels follow the drawing's scale. On `/` every point
 * casts from SHADOW_FLOOR texels at least; /crew keeps its cast as it was (`crew`).
 */
const shadowFor = (hull: Hull, loft: Loft, crew: unknown) =>
  bakeShadow(
    hull.position,
    hull.index,
    loft.at(1).pose,
    Math.max(1, 2.5 * loft.scale),
    crew ? undefined : SHADOW_FLOOR,
  );

/** The DPR ladder, 2, 1.5, 1: a ratio between rungs steps to the rung below it (1.75 → 1.5). */
const below = (ratio: number) => (ratio > 1.5 ? 1.5 : 1);

/**
 * `/`'s ten tick slots on `drawing`'s pencil plank, where its tally can show (the server drew one,
 * live or open at a seat whose pitch holds, and the stylesheet shows it, from 1024; Iris's call,
 * .crew/sprint/113/): what the pencil number stands over and every number clears, whatever the
 * count shown, so no tick moves a number. None elsewhere.
 */
const slotsOn = (drawing: Element, pencil: Pencil) => {
  const group = drawing.querySelector(".plank-marks");
  return group && shown(group)
    ? tickSegments(pencil.seat, MARKS.max)
    : new Float32Array(0);
};

/**
 * Mounts the model in `host`, `[data-model]`, over the drawing beside it, with the planks the
 * record seats, opening as `open` says. Returns the teardown and `settle`, which ends a loft at its
 * settled frame (Calm pressed, or reduced motion asked for with no mode stored). A page put in the
 * back/forward cache is torn down on pagehide and built again, settled, when it is shown, at
 * whatever width it is shown at.
 */
export function mount(
  host: HTMLElement,
  seated: readonly string[],
  open: Open,
) {
  const seats = new Set(seated);
  // `/`'s pen's words live while you look, in Full only (.crew/sprint/112/contract.md): Calm opens
  // settled, and leaving Full stops the asking for the visit. Before the build, so a load's request
  // leaves ahead of its work.
  const sheet = host.parentElement;
  const unpen =
    open === "settled" || !sheet
      ? undefined
      : livePen(
          sheet,
          runsOf(host.previousElementSibling, "data-merged").map(Number),
          () => model,
        );
  let model = start(host, seats, open, false);
  const hide = () => model.stop();
  const show = (event: PageTransitionEvent) => {
    if (!event.persisted) return;
    model.stop();
    model = start(host, seats, open, true);
  };
  addEventListener("pagehide", hide);
  addEventListener("pageshow", show);
  return {
    // The loader stops the model for Off or for a press of Full, which mounts it again; a pagehide
    // stops only `model`. Off makes the 2D drawing the page, so the server's sentence comes back
    // there, and nowhere else: a Back would show the server's words until frame 1, and a press of
    // Full until its build.
    stop() {
      unpen?.();
      removeEventListener("pagehide", hide);
      removeEventListener("pageshow", show);
      model.stop();
      if (offNow()) unswapSince(host.parentElement);
    },
    settle() {
      unpen?.();
      model.settle();
    },
  };
}

function start(
  host: HTMLElement,
  seated: ReadonlySet<string>,
  open: Open,
  back: boolean,
) {
  const plan = host.previousElementSibling;
  // The Log's ghost (.crew/sprint/33/): one drawing at every width, the profile alone. Its seats and
  // numbers are the drawing's own, as the server drew them from the data rules.
  const ghostDrawing = plan?.matches("[data-ghost]")
    ? plan.querySelector(".plan-ghost")
    : null;
  // The Log's other ship (.crew/sprint/55/contract.md): the Theseus, drawn on the same profile above
  // the ghost, in the same canvas. A press swaps both drawings' markup for the step's (`swapped`).
  const shipyard = ghostDrawing
    ? (host.parentElement?.querySelector("[data-theseus]") ?? null)
    : null;
  let theseusDrawing = shipyard?.querySelector(".plan-theseus") ?? null;
  let wide = ghostDrawing ?? plan?.querySelector(".plan-wide");
  let narrow = ghostDrawing ?? plan?.querySelector(".plan-narrow");
  if (!wide || !narrow || (ghostDrawing && !theseusDrawing)) {
    return { stop() {}, settle() {}, marks() {}, ink() {} };
  }
  let ghost: GhostPage | undefined = ghostDrawing
    ? readGhost(ghostDrawing)
    : undefined;
  let theseus: GhostPage | undefined = theseusDrawing
    ? readGhost(theseusDrawing)
    : undefined;
  // /crew's detail drawings (.crew/sprint/36/contract.md, "The hull on /crew"): `.plan-wide` and
  // `.plan-narrow` too, told apart by the plan's `data-focus`. What they show changes with each
  // told answer, so it is read again whenever the drawing changes (`sync`).
  const crew = isCrew(plan) ? plan : null;
  const key = crew ? PLAYED_CREW : ghost ? PLAYED_GHOST : PLAYED;
  /** What /crew's drawing shows now, the last time it was read. */
  let told: CrewState | null = crew ? readState(crew, wide) : null;
  /**
   * A drawing's pencil plank and its number, read off the drawing: the Log's ghost shows no pencil
   * (.crew/sprint/34/). On /crew the pencil is the run's while it is live or open, its tip only
   * while live, and the number riding the hull is the focus plank's, in every state.
   */
  const pencilled = (drawing: Element, layout: Layout) => {
    if (crew) {
      const run = told?.run;
      const found =
        run === "live" || run === "open" ? readPencil(drawing) : null;
      const label = focusLabel(drawing);
      // At its anchor's own point on the hull, which at rest is the point the move holds, so it
      // keeps its frame-1 place: centred between the plank's projected edges, as `/`'s number is,
      // it strayed up to 0.55 px under the turn (B4.36's bound is 1 px).
      return {
        pencil: found && { ...found, live: found.live && run === "live" },
        ride: label
          ? riders(
              { labels: [riderLabel(label, undefined, layout)] },
              layout,
              true,
            )
          : null,
        labels: [],
      };
    }
    if (ghost) return { pencil: null, ride: null, labels: [] };
    // On `/` every plank's number rides its plank, as the Log's do (.crew/sprint/100/
    // first-contract.md, E1): each settles on its own plank clear of the lines and the others,
    // around the pencil's number, which keeps its own place (pinned) on its chip.
    const pencil = readPencil(drawing);
    const found = pencil && pencilLabel(drawing, pencil, layout);
    // Its number stands over the tally's ten slots, and every number its place would meet them
    // with leads out (Gc).
    const label = found && {
      ...found,
      slots: () => slotsOn(drawing, pencil),
    };
    const labels = readGhost(drawing, layout, []).labels.map((each) =>
      label && each.span === label.span ? label : each,
    );
    return {
      pencil,
      ride: labels.length ? riders({ labels }, layout, false, true) : null,
      labels,
    };
  };
  // The level and the cap follow the drawing, not the device (.crew/sprint/26/contract.md, "The
  // calls I made"): the three views from 768 px, the profile and half-breadth plan below. The
  // ghost's one drawing takes the desktop's level and cap from 768 px, the phone's below, and so do
  // /crew's two details (its contract, "The levels").
  const layouts = crew
    ? {
        wide: detailLayout(crew, CREW_WIDE),
        narrow: detailLayout(crew, CREW_NARROW),
      }
    : ghost
      ? { wide: GHOST, narrow: GHOST }
      : { wide: WIDE, narrow: NARROW };
  const sheets: Record<"wide" | "narrow", Sheet> = {
    wide: {
      drawing: wide,
      layout: layouts.wide,
      // The Log's two ships take the lower levels (.crew/sprint/55/contract.md, call 2).
      level: ghost ? YARD_DESKTOP : DESKTOP,
      cap: 2,
      ...pencilled(wide, crew ? layouts.wide : WIDE),
    },
    narrow: {
      drawing: narrow,
      layout: layouts.narrow,
      level: ghost ? YARD_PHONE : PHONE,
      cap: 1.5,
      ...pencilled(narrow, crew ? layouts.narrow : NARROW),
    },
  };
  /**
   * /crew's move turns about the plank being drawn, fixed at first paint: the tally's middle on its
   * lower edge if the server drew one, else the focus number's anchor (its contract, "Full").
   */
  const move = crew
    ? crewMove(crew.dataset.focus ?? "", tallied(crew))
    : undefined;
  const shownSheet = () =>
    matchMedia(THREE_VIEWS).matches ? sheets.wide : sheets.narrow;
  const canvas = document.createElement("canvas");
  host.append(canvas);
  /**
   * `/`'s leaders (.crew/sprint/101/decisions.md, 4 and 6): each led-out number's, from its
   * plank straight down to the number, drawn over the canvas as the 2D draws its own, in graphite
   * at 0.75 px (`.model-leaders`, app/globals.css). Not in the canvas: there a leader read as hull
   * to anything that reads the canvas's coverage (the framed height, the hull's foot over a
   * number, a refit's rest frame), and a frame that drew it before the numbers' places were
   * solved drew none, or the last fit's.
   */
  const leaderLayer =
    crew || ghost ? null : document.createElementNS(SVG_NS, "svg");
  const leaderPath = leaderLayer
    ? document.createElementNS(SVG_NS, "path")
    : null;
  // A phone's dotted number's dot (case b), in --foreground with no stroke, as the 2D's
  // `circle.ln-dot` (Forge's interface for Lens's round).
  const dotPath = leaderLayer ? document.createElementNS(SVG_NS, "path") : null;
  if (leaderLayer && leaderPath && dotPath) {
    leaderLayer.setAttribute("class", "model-leaders");
    leaderLayer.setAttribute("aria-hidden", "true");
    leaderLayer.style.display = "none";
    dotPath.style.fill = "var(--foreground)";
    dotPath.style.stroke = "none";
    leaderLayer.append(leaderPath, dotPath);
    host.append(leaderLayer);
  }
  /**
   * The leaders' path as last written, so a frame that keeps them writes nothing. With none the
   * layer isn't rendered at all: an empty svg over the canvas still moved the text under its box
   * by a level at frame 1 (B3.1's hand-off at 390 x 844, 82 px below the band).
   */
  let leaderD = "";
  let dotD = "";
  /** How far the canvas's left edge stands past the leaders' layer's, CSS px (`apply`). */
  let leaderShift = 0;
  const writeLeaders = ({ lines, dots }: { lines: string; dots: string }) => {
    if (!leaderLayer || !leaderPath || !dotPath) return;
    if (lines === leaderD && dots === dotD) return;
    [leaderD, dotD] = [lines, dots];
    for (const [path, d] of [
      [leaderPath, lines],
      [dotPath, dots],
    ] as const) {
      if (d) path.setAttribute("d", d);
      else path.removeAttribute("d");
    }
    leaderLayer.style.display = lines || dots ? "" : "none";
  };
  /**
   * The week, replayed (.crew/sprint/107/contract.md): on `/`, once a loft and on its settled
   * frame, every plank laid since the base lifts out in pencil in a ripple, oldest first, the hull
   * stands open, and the new planks go back in, in merge order, each washing and inking its number;
   * whoever doesn't see it ends on the marked still. The drawing's wrapper names them: the replayed
   * sprints in the order, each seat's leaving plank aligned (a sprint, or "original"), and each
   * leaving plank's wash, one value for all if it gives one (data-in, data-out, data-out-wash;
   * .crew/sprint/107/decisions.md 2). Ec's one-plank moment is its case of one. Each laying is a
   * sprint going in, the record of its seat's leaving plank, the number lettered on that plank
   * (none for an original) and its wash (null, an original's face).
   */
  type Laying = {
    into: string;
    out: string;
    number: string | null;
    was: number | null;
  };
  const fb = ((): Laying[] => {
    if (crew || ghost) return [];
    const list = (name: string) => runsOf(plan, name);
    // The replayed sprints: as the wrapper lists them, or where it doesn't (their merge order is
    // their sprint order), the sentence's count of the newest planks aboard, oldest first.
    const count = Number(
      serverCount(host.parentElement?.querySelector("[data-since]")),
    );
    const aboard = [
      ...sheets.wide.drawing.querySelectorAll(
        "path[data-plank][data-sprint]:not([data-pencil])",
      ),
    ]
      .map((path) => Number(path.getAttribute("data-sprint")))
      .sort((a, b) => a - b);
    const into = plan?.hasAttribute("data-in")
      ? list("data-in")
      : count > 0
        ? aboard.slice(-count).map(String)
        : [];
    // One leaving plank's value stands for every one (all originals), as one wash does.
    const given = list("data-out");
    const out = given.length === 1 ? into.map(() => given[0] ?? "") : given;
    const was = list("data-out-wash");
    if (!into.length || !plan?.hasAttribute("data-out")) return [];
    if (out.length !== into.length) return [];
    return into.map((sprint, i) => {
      const leaving = out[i] ?? "original";
      const wash = Number(was.length === 1 ? was[0] : was[i]);
      return {
        into: sprint,
        out: leaving,
        number: leaving === "original" ? null : leaving,
        was:
          leaving === "original" || !WEEKS.some((n) => n === wash)
            ? null
            : wash,
      };
    });
  })();
  /**
   * Since your visit (.crew/sprint/109/contract.md, "The rule"): on `/`, every merged sprint on the
   * records (the wrapper's data-merged, ascending) and the sprint this visit counts from, null for
   * a first visit, which replays Fb's week as before.
   */
  const visit = (() => {
    if (crew || ghost) return null;
    const merged = runsOf(plan, "data-merged").map(Number);
    const newest = merged.at(-1);
    if (newest === undefined) return null;
    return { merged, newest, base: visitBase(merged) };
  })();
  /**
   * A returning visitor's replay, in the rule's words: the seats whose holder now is a sprint after
   * the base, read off the drawing, which seats every merged sprint as `seatPlanks` does (the
   * pencil's seat never replays, as in Fb, since its holder isn't drawn), in merge order as Fb's:
   * those merged before Fb's base in sprint order, then Fb's own in its order. Each seat's leaving
   * plank is its holder at the base, `seatPlanks` over the merged sprints up to it (a prefix, so
   * each keeps its own place in ORDER), or its original. Empty when nothing was replaced since: no
   * replay, no rim.
   *
   * A leaving plank is lettered only where the chunk can draw it as it was, its wash known: an
   * original never is, one of Fb's leaving planks takes the wash the wrapper gives, and any other
   * (it has left the page) takes the washes on either side of it in merge order, the planks aboard
   * and Fb's, since a wash only deepens with age: where both agree that is its wash. Where they
   * don't, it leaves unnumbered in the newer side's (the youngest it can be, the nearest to how the
   * visitor last saw it), so no number rides a plank in a wash that isn't its own (Pixel's call,
   * .crew/sprint/109/).
   */
  const returning = ((): Laying[] | null => {
    const base = visit?.base;
    if (!visit || base == null) return null;
    const then = new Map<string, number>();
    visit.merged.forEach((sprint, i) => {
      const seat = ORDER[i % ORDER.length];
      if (seat && sprint <= base) then.set(seat, sprint);
    });
    // Every wash the page gives, by sprint: the planks aboard and Fb's leaving ones.
    const washes = new Map<number, number>();
    for (const path of sheets.wide.drawing.querySelectorAll(
      "path[data-plank][data-sprint][data-wash]:not([data-pencil])",
    )) {
      washes.set(
        Number(path.getAttribute("data-sprint")),
        Number(path.getAttribute("data-wash")),
      );
    }
    for (const each of fb) {
      if (each.number !== null && each.was !== null) {
        washes.set(Number(each.number), each.was);
      }
    }
    const known = [...washes].sort(([a], [b]) => a - b);
    const leaving = (held: number) => {
      const own = washes.get(held);
      const newer = known.find(([sprint]) => sprint > held)?.[1] ?? OLDEST;
      const older = known.findLast(([sprint]) => sprint < held)?.[1] ?? OLDEST;
      return {
        number: own !== undefined || newer === older ? String(held) : null,
        was: own ?? newer,
      };
    };
    const rank = new Map(fb.map((each, i) => [Number(each.into), i]));
    return [
      ...sheets.wide.drawing.querySelectorAll(
        "path[data-plank][data-sprint]:not([data-pencil])",
      ),
    ]
      .map(
        (path) =>
          [
            path.getAttribute("data-plank") ?? "",
            Number(path.getAttribute("data-sprint")),
          ] as const,
      )
      .filter(([, sprint]) => sprint > base)
      .sort(([, a], [, b]) => {
        const [i, j] = [rank.get(a), rank.get(b)];
        if (i === undefined || j === undefined) {
          return i === j ? a - b : i === undefined ? -1 : 1;
        }
        return i - j;
      })
      .map(([seat, sprint]): Laying => {
        const held = then.get(seat);
        return held === undefined
          ? { into: String(sprint), out: "original", number: null, was: null }
          : { into: String(sprint), out: String(held), ...leaving(held) };
      });
  })();
  /**
   * None on a landing on a plank's open face, `/#N` (Iris, .crew/sprint/119/direction.md 3): the
   * replay would seat the open plank again. Nor the marked still, whose showing is seen, so
   * `theseus:seen` stays as it was and the next open of `/` plays the week. The face is the one
   * `:target` shows, so `/#N` for a plank without one, or junk, opens `/` as it is.
   */
  const replay = (() => {
    const order = returning ?? fb;
    if (!order.length || document.querySelector("[data-open-face]:target")) {
      return null;
    }
    const seats = order.map((laying) => {
      const path = sheets.wide.drawing.querySelector(
        `path[data-plank][data-sprint="${laying.into}"]:not([data-pencil])`,
      );
      const seat = path?.getAttribute("data-plank") ?? "";
      const slot = PLANKS.findIndex((plank) => plank.id === seat);
      return { seat, slot, ...laying, ...seatFrame(seat) };
    });
    if (seats.some((seat) => seat.slot < 0)) return null;
    return {
      seats,
      schedule: scheduleOf(seats.length),
      into: order.map((laying) => laying.into).join(" "),
      out: order.map((laying) => laying.out).join(" "),
    };
  })();
  /** Each replayed seat's place in the order. */
  const replayed = new Map(replay?.seats.map((seat, j) => [seat.seat, j]));
  /**
   * The visit is seen (Fd's write): `theseus:seen` takes the newest merged sprint once the replay
   * plays to its last ink or the marked still shows (Calm, reduced motion, a stalled loft, a cut
   * replay), never before; once a mount, since the value can only be the records' newest.
   */
  let saw = false;
  const sawAll = () => {
    if (saw || !visit) return;
    saw = true;
    try {
      localStorage.setItem(SEEN, String(visit.newest));
    } catch {
      // Storage is blocked: the next visit is a first visit.
    }
  };
  /**
   * A returning visitor's words, once the model shows (frame 1, or a restored context's): every
   * `[data-since]` on the page, the key's and the crew line's, each in its own form
   * (lib/since-visit.ts). A first visit keeps the server's. A load in Off never mounts, so it keeps
   * the server's, and a press of Off puts them back (`mount`'s stop). Print shows the 2D drawing
   * rimmed as the first visit's, so the server's words print, and the visitor's come back after.
   */
  // Print, by its events and by the print media query, which an emulated print turns too: the
  // server's words while it applies, the visitor's again after, once frame 1 has asked for them.
  const paper = matchMedia("print");
  /** Frame 1 has asked for the visitor's words; they are on the page now. */
  let wanted = false;
  let worded = false;
  const reword = () => {
    if (!wanted || worded || paper.matches || !returning) return;
    if (visit?.base == null) return;
    worded = true;
    const figures = {
      seen: visit.base,
      count: returning.length,
      total: PLANKS.length,
    };
    for (const sentence of host.parentElement?.querySelectorAll(
      "[data-since]",
    ) ?? []) {
      serve(sentence);
      swapSince(sentence, figures);
    }
  };
  const sinceWords = () => {
    wanted = true;
    reword();
  };
  const printing = () => {
    if (!worded) return;
    worded = false;
    unswapSince(host.parentElement);
  };
  const reprint = () => (paper.matches ? printing() : reword());
  if (returning) {
    addEventListener("beforeprint", printing);
    addEventListener("afterprint", reword);
    paper.addEventListener("change", reprint);
  }
  /** Where the replay is: waiting for the loft's settled frame, playing, or done. */
  type MomentState = "waiting" | "playing" | "done";
  // A settled open is known at mount (Calm, a Back, this visit's loft already played): done from
  // the first value. A loft that frame 1 finds unseen rests then, and is done with that frame.
  let momentState: MomentState =
    replay && open !== "settled" && !back && !(open === "auto" && played(key))
      ? "waiting"
      : "done";
  const setMoment = (next: MomentState) => {
    momentState = next;
    if (!crew && !ghost) host.dataset.moment = next;
  };
  if (!crew && !ghost) {
    // Absent where nothing is merged; the hooks are the records', never the clock's.
    if (replay) {
      host.dataset.momentOut = replay.out;
      host.dataset.momentIn = replay.into;
    }
    setMoment(momentState);
  }
  /** The frame the next draw shows of it, and its lengths on the drawing shown. */
  let momentFrame: ReplayFrame | null = null;
  let units: Units = {
    lift: 0,
    drift: 0,
    into: 0,
    view: [0, 0, 1],
    up: [0, 1, 0],
  };
  /** The drawing the stage's replay was laid for. */
  let seatedOn: Sheet | null = null;
  /**
   * Each leaving plank's number, which rides it out, as the drawing letters a plank: the chunk's
   * own span in the layer, since the drawing has no number for a plank no longer aboard. An
   * original has none, nor has a returning visitor's leaving plank the chunk can't letter.
   */
  const outNumbers = (replay?.seats ?? []).map((seat) => {
    if (seat.number === null) return null;
    const span = document.createElement("span");
    span.className = "model-number";
    span.textContent = seat.number;
    if (seat.was !== null) span.dataset.wash = String(seat.was);
    span.hidden = true;
    host.append(span);
    return span;
  });
  let numbers = ghost ? riders(ghost) : null;
  /** The Theseus's numbers, riding its planks as the ghost's ride theirs. */
  let theseusNumbers = theseus ? riders(theseus) : null;
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const forced = matchMedia("(forced-colors: active)");
  let sheet = shownSheet();
  let cap = Math.min(devicePixelRatio, sheet.cap);
  let ratio = cap;
  let alive = true;
  let state: State | null = null;
  let raf = 0;
  let stage: Stage | null = null;
  let hull: Hull | null = null;
  let loft: Loft | null = null;
  /** The Log's scene, its two ships at the level shown, and the Theseus's loft (the ghost's is `loft`). */
  let ships: Ships | null = null;
  let yard: Yard | null = null;
  let theseusLoft: Loft | null = null;
  let fit: Fit | null = null;
  /** The drawing the stage is laid on: behind `sheet` while a crossing waits for the build. */
  let on: Sheet | null = null;
  /** The programs' compile, while it runs: a teardown waits for it before disposing (Lens). */
  let compiling: Promise<unknown> | null = null;
  /** Frame 1 can be drawn: the build is done. */
  let built = false;
  // The loft's clock and its quality counters.
  let begin = 0;
  /** The eased share the last frame drew, and that frame kept to fade out (`keep`). */
  let drawn = 0;
  let kept: HTMLCanvasElement | null = null;
  /** The move's length from `begin`: the loft's, less what frame 1's own task cost (`tick`). */
  let span = DURATION;
  let last = 0;
  let slow = 0;
  let stall = 0;
  let skip = false;
  // A redraw waits for the tab to be shown and the model to be near the screen.
  let pending = false;
  // A crossing of 768 px waits two frames for its reading to hold (sprint 25's decision 13).
  let crossing = 0;
  // A lost context: nothing can be drawn, and the state to come back to once it is restored.
  let blank = false;
  let resume: Rest = "settled";

  const moving = () => state === "landed" || state === "lofting";

  const set = (next: State) => {
    state = next;
    host.dataset.state = next;
  };

  /**
   * The layer's box against the viewport, as its children are painted. Under forced colours the
   * layer has none. Below 768 the stylesheet slides the drawing and each of the layer's children
   * with the band's scroller (`--pan`, .crew/sprint/126/interface.md), so a child's place is its
   * painted box less this one: the slide is read off the canvas, which no script slides.
   */
  const box = () => {
    const r = host.getBoundingClientRect();
    const pan =
      canvas.getBoundingClientRect().left -
      r.left -
      (Number.parseFloat(canvas.style.left) || 0);
    return new DOMRect(r.x + pan, r.y, r.width, r.height);
  };
  /**
   * What must be on screen: the layer, which is the drawing's row on the sheet; on the Log, whose
   * main is a flex column below 1024 px, the layer is all of main, so the drawing (spike, sprint 33).
   */
  /** On the Log, the box over both ships: the Theseus's drawing's top to the ghost's bottom. */
  const shipsBox = () => {
    const g = sheet.drawing.getBoundingClientRect();
    const t = theseusDrawing?.getBoundingClientRect() ?? g;
    const [left, top] = [Math.min(g.left, t.left), Math.min(g.top, t.top)];
    const right = Math.max(g.right, t.right);
    const bottom = Math.max(g.bottom, t.bottom);
    return new DOMRect(left, top, right - left, bottom - top);
  };
  const shownBox = () =>
    box().width > 0
      ? ghost
        ? shipsBox()
        : (crew ? sheet.drawing : host).getBoundingClientRect()
      : box();
  /** On screen now: the loft plays only to someone who can see it. */
  const visible = () => {
    const r = shownBox();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
  };
  /** Within a viewport of the screen, as the observer's margin is: a redraw waiting for that is
   * drawn before the model scrolls into view (Lens's nit on #72). */
  const near = () => {
    const r = shownBox();
    return r.width > 0 && r.bottom > -innerHeight && r.top < 2 * innerHeight;
  };

  /**
   * On `/` the drawing runs past the band, which clips it, so the canvas is only the part the band
   * holds (.crew/sprint/124/contract.md, "Budgets": never the drawing's box, 2.6 Mpx at full size),
   * and from 768 the loft still looks from the drawing's middle (`box`). Below 768 the band pans
   * the 1.5× drawing sideways, and the canvas slides with it (`box`), over the band's whole reach:
   * the scroller's content width × the band's height (.crew/sprint/126/contract.md, "Budgets";
   * `reach`), so a swipe draws nothing. Chromium paints an svg
   * root and composites a canvas each at its layout place rounded to whole layout px: CSS px under
   * an emulated DPR, as the checks run, device px on a real screen. So the canvas's corners stand a
   * whole count of steps from the drawing's, a step being whole in both (1 CSS px at DPR 1 and 2,
   * 2 at 1.5), just inside the band, and both round alike: placed by device px alone, frame 1 read
   * 0.5 px low at 1440 x 900 at DPR 2, emulated (B3.1's 1.12; .crew/sprint/124/).
   */
  const pageStep = () => {
    let n = 1;
    while (n < 4 && (n * devicePixelRatio) % 1) n++;
    return n;
  };
  const banded = (g: DOMRect, h: DOMRect) => {
    if (ghost || crew) return g;
    const n = pageStep();
    const lattice = (from: number, to: number, whole: (v: number) => number) =>
      from + n * whole((to - from) / n);
    const left = lattice(g.left, Math.max(g.left, h.left), Math.ceil);
    const top = lattice(g.top, Math.max(g.top, h.top), Math.ceil);
    const right = lattice(g.left, Math.min(g.right, h.right), Math.floor);
    const bottom = lattice(g.top, Math.min(g.bottom, h.bottom), Math.floor);
    return new DOMRect(left, top, right - left, bottom - top);
  };

  /**
   * Below 768 the band's whole reach, which its scroller pans: the layer's width runs on to the
   * content's, its stern end and bow end the same 20 px off the hull's (interface.md), and its
   * height is the band's own, so the hull rides to the band's middle (Iris, direction.md 1).
   */
  const reach = (g: DOMRect, h: DOMRect) => {
    const {
      box: [x0, , w],
      ox,
      s,
    } = sheet.layout;
    const k = g.width / w;
    const stern = g.left + (ox - x0) * k;
    const band = plan?.getBoundingClientRect() ?? h;
    return new DOMRect(
      h.left,
      band.top,
      2 * (stern - h.left) + LENGTH * s * k,
      band.height,
    );
  };

  /** The band key's shown boxes as laid now, in CSS px from `at`, the canvas's corner (Fit). */
  const keysFrom = (at: { left: number; top: number }) =>
    [...(host.parentElement?.querySelectorAll(KEY_BOXES) ?? [])]
      .filter((key) => key.getClientRects().length)
      .map((key) => {
        const r = key.getBoundingClientRect();
        return [
          r.left - at.left,
          r.top - at.top,
          r.right - at.left,
          r.bottom - at.top,
        ];
      });

  const measure = (): Fit => {
    // Below 768 the drawing as painted, its svg, whichever box the stylesheet's pan slides.
    const g = (
      (sheet === sheets.narrow && sheet.drawing.querySelector("svg")) ||
      sheet.drawing
    ).getBoundingClientRect();
    const h = box();
    const p = ghost
      ? shipsBox()
      : banded(g, sheet === sheets.narrow ? reach(g, h) : h);
    // Whole buffer pixels, and the CSS size they make: round(css × dpr) / dpr (S4, rule 1).
    const buffer: [number, number] = [
      Math.round(p.width * ratio),
      Math.round(p.height * ratio),
    ];
    // Chromium lays a box out in 1/64 px, flooring: every canvas's CSS size is rounded up to it, so
    // the buffer is never more than the ratio times the size the page lays out (107 / 1.5 = 71.333
    // reads back 71.328 at 390, over the 1.5 cap: B5.23; `/`'s 380 rows at 1.5 read 253.328 since
    // sprint 101's 380 px narrow drawing: B3.6).
    const css = (n: number) => Math.ceil((n / ratio) * 64) / 64;
    // On the Log each ship registers on its own drawing in the canvas, and turns inside it. Chromium
    // composites a canvas on whole device pixels, and a ship lies where it would have put a canvas
    // of its own on that drawing, so frame 1 registers as the ghost's own canvas did: drawn at its
    // drawing's fractional place, the ghost on /log/13 read 1.12 px off its 2D at 1440 (Y12).
    const t = theseusDrawing?.getBoundingClientRect();
    const device = (n: number) => Math.round(n * devicePixelRatio);
    // A ship turns inside the part of its drawing the canvas holds: whole buffer rows can stop the
    // canvas up to half a row short of the lower drawing's bottom, and the ghost's keel then inked
    // the last row (0.67 at 1440 × 900, DPR 1: B5.18's edge clause). Frame 1 reads only the top.
    const within = (r: DOMRect) => {
      const top = (device(r.top) - device(p.top)) / devicePixelRatio;
      return {
        left: (device(r.left) - device(p.left)) / devicePixelRatio,
        top,
        height: Math.min(r.height, css(buffer[1]) - top),
      };
    };
    // The band's canvas holds the drawing's middle part, which lies the canvas's whole steps from its
    // corner (`banded`), so frame 1 registers wherever the two round to.
    const clipped = !ghost && p !== g;
    return {
      left: p.left - h.left,
      top: p.top - h.top,
      drawing: g.width,
      width: css(buffer[0]),
      height: css(buffer[1]),
      viewport: innerHeight,
      buffer,
      ratio,
      keys: keysFrom(p),
      ...(ghost && t
        ? { box: within(g), theseus: { ...within(t), drawing: t.width } }
        : {}),
      // The band's top rule is its first px (`.band-key::before`; from 768 to 1023, with no rule,
      // the px of air check 1 keeps), and the bow keeps clear of it by its outline's ink, the
      // sheet's 1.6 px (lib/model/loft.ts, `Frame.rule`).
      ...(clipped
        ? {
            box: {
              left: g.left - p.left,
              top: g.top - p.top,
              height: g.height,
            },
            rule: h.top - p.top + 1,
            edge: EDGE + (OUTLINE_PX - GHOST_OUTLINE_PX) / 2,
            // The settled model's rise over the band (VB3), the shown drawing's.
            lift:
              Number.parseFloat(
                getComputedStyle(sheet.drawing).getPropertyValue(
                  "--model-lift",
                ),
              ) || 0,
          }
        : {}),
    };
  };

  /**
   * How low on the canvas the band lets a number reach, in CSS px from its top: 2 px over the
   * layer's foot, where the band clips it. Read once a fit (Lens: it was two layout reads a frame).
   */
  const footOf = (next: Fit) => box().height - next.top - 2;
  let foot = Number.POSITIVE_INFINITY;

  /**
   * Where `/`'s shadow ends, in CSS px from the canvas's top: SHADOW_UNDER px under the settled
   * hull's lowest point, so every server draws the same one, and never past 2 px over the layer's
   * foot, where the band clips it (Atlas's call, .crew/sprint/101/: the rest frame fits the band).
   * From 768 too since sprint 128, where the band's foot rule cut a slab of it (Iris), and 2 px
   * higher there: the rule is the layer's last row, and the fade's last px still rounded to a
   * level of shadow 1 to 3 px over it at 1024 × 768. The phone's end is as it was.
   */
  const shadowEnd = (next: Fit) => {
    if (!loft || !hull) return null;
    let low = Number.NEGATIVE_INFINITY;
    for (const [, y] of loft.screen(hull.points, 1)) low = Math.max(low, y);
    return Math.min(
      low + SHADOW_UNDER,
      footOf(next) - (sheet === sheets.narrow ? 0 : 2),
    );
  };

  /**
   * Lays the canvas on the drawing and solves the loft for it, at that drawing's level; the
   * shadow too unless `keep` (a step of the ratio mid-move, on the same drawing).
   */
  const apply = (next: Fit, keep = false) => {
    if (ships) return applyShips(next);
    if (!stage) return;
    const level = hullAt(sheet.level, ghost?.hull);
    const reshade = !ghost && (!keep || level !== hull);
    const changed = level !== hull;
    if (changed) stage.load(level);
    hull = level;
    fit = next;
    on = sheet;
    Object.assign(canvas.style, {
      left: `${next.left}px`,
      top: `${next.top}px`,
      width: `${next.width}px`,
      height: `${next.height}px`,
    });
    // The leaders lie over the canvas, their layer's left edge a whole step on the page
    // (`pageStep`) up to a step left of the canvas's, so the svg's root, which Chromium rounds to a
    // whole layout px as it does the drawing's, paints where it is laid and a leader snapped to a
    // pixel in it is snapped on the page. Laid on the canvas's own corner, 0.41 px off a pixel at
    // 1366 x 625, it painted every leader that far from where it was snapped (.crew/sprint/124/).
    if (leaderLayer) {
      const n = pageStep();
      const left = box().left + scrollX + next.left;
      leaderShift = left - n * Math.floor(left / n);
      Object.assign(leaderLayer.style, {
        left: `${next.left - leaderShift}px`,
        top: `${next.top}px`,
        width: `${next.width + leaderShift}px`,
        height: `${next.height}px`,
      });
    }
    stage.fit(next.buffer, [next.width, next.height]);
    loft = makeLoft(next, hull.points, sheet.layout, move);
    // `/`'s keel (Vb): its depth as the shown drawing's form sets it (`--keel-depth`, the phone's
    // 3.5 px where none is set, as `.ln-keel` falls back), and the settled hull's sole it hangs from.
    if (!crew && !ghost) {
      keeled = keelSole(loft);
      keelDepth =
        Number.parseFloat(
          getComputedStyle(sheet.drawing).getPropertyValue("--keel-depth"),
        ) || 3.5;
      stage.keel(keelDepth);
    }
    if (replay) {
      // The replay's lengths in the model's units at the settled scale, by the hull's own scale
      // (calls.ts, `byScale`), and the view's direction at the settled pose.
      const { s, yaw, pitch } = loft.at(1).pose;
      units = {
        lift: byScale(MOMENT_LIFT, s),
        drift: byScale(MOMENT_DRIFT, s),
        into: byScale(MOMENT_IN, s),
        ...viewOf(yaw, pitch),
      };
      if (seatedOn !== sheet) {
        seatedOn = sheet;
        stage.replay({
          seats: replay.seats,
          pieces: replay.seats.map((seat) => pieceAt(seat.seat)),
          hatch: hatchOf(sheet.layout),
          rim: sheet === sheets.narrow ? RIM_NARROW : RIM_WIDE,
        });
      }
    }
    if (reshade) stage.shade(shadowFor(hull, loft, crew));
    // The shadow fades out by the band key's boxes (Iris, .crew/sprint/128/direction.md): from
    // 1024, where the key shows, wherever the band's form lays it.
    if (!crew) stage.end(shadowEnd(next), next.keys);
    // A landed plank's column moves with the page's layout.
    if (out) out.to = undefined;
    stage.pencil(
      sheet.pencil && pencilMarks(sheet.pencil, sheet.layout, sheet.level),
    );
    tally();
    led = "";
    keelRide = undefined;
    frameOne = null;
    unfirstLeads();
    foot = footOf(next);
    // The fade is written anew on this drawing: after a crossing at rest the last one's value
    // matched and the wide drawing's outline came back unfaded (Lens on aab5504).
    faded = "";
    numbers?.reset();
    // The other drawing is hidden: its number goes back to its place, and this one's is placed anew.
    for (const other of [sheets.wide, sheets.narrow]) {
      if (other === sheet) other.ride?.reset();
      else {
        other.ride?.clear();
        (other.drawing as HTMLElement).style.removeProperty("--hull-fade");
      }
    }
    if (changed) remark();
  };

  /**
   * The Log's canvas over both ships (.crew/sprint/55/contract.md): each loft registers its ship
   * on its own drawing, and both settle at the ghost's turn (Iris, section 0).
   */
  function applyShips(next: Fit) {
    if (!ships) return;
    const level = yardAt(sheet.level);
    const changed = level !== yard;
    if (changed) ships.load(level);
    yard = level;
    fit = next;
    on = sheet;
    Object.assign(canvas.style, {
      left: `${next.left}px`,
      top: `${next.top}px`,
      width: `${next.width}px`,
      height: `${next.height}px`,
    });
    ships.fit(next.buffer, [next.width, next.height]);
    loft = makeLoft(next, level.ghost.points, GHOST);
    theseusLoft = makeLoft(
      {
        ...next,
        drawing: next.theseus?.drawing ?? next.drawing,
        box: next.theseus,
        // Its outline is the sheet's 1.6 px, heavier than the ghost's 1.4 that EDGE allows for:
        // held at its drawing's length, its bow's ink took half the canvas's top row (Y12).
        edge: EDGE + (OUTLINE_PX - GHOST_OUTLINE_PX) / 2,
      },
      level.theseus.points,
      GHOST,
    );
    led = "";
    numbers?.reset();
    theseusNumbers?.reset();
    if (changed) remark();
  }

  /** The ticks the stage holds: what the next frame draws, and `data-marks` once it has. */
  let marked = 0;
  /**
   * The ticks on the pencil plank as the drawing shows them now: /crew's (its contract, "A tick"),
   * and since Gc `/`'s, the shown drawing's from 1024 once the replay has ended, so the run's stage
   * waits for the ship to come up to now (.crew/sprint/113/contract.md).
   */
  function tally() {
    const { pencil, drawing } = on ?? sheet;
    // No pencil: no seat, so no ticks.
    const ticks = tickSegments(
      pencil?.seat ?? "",
      crew ? (told?.marks ?? 0) : momentState === "done" ? marksOn(drawing) : 0,
    );
    stage?.mark(ticks);
    marked = ticks.length / 6;
  }

  /** The planks the stage fills as seated card: on /crew, the drawing's now (call 3). */
  const seats = () => told?.seated ?? seated;
  /** Each seated plank's week, on `/` only: the Log's and /crew's drawings carry none. */
  const washes = () =>
    crew || ghost ? NO_WASHES : readWashes(sheets.wide.drawing);

  /**
   * /crew's drawing changed: a told answer set `data-run`, added or took ticks, or seated planks
   * anew (call 3). Read again, and if the frame would differ, the stage takes it and draws 1 frame
   * at rest, or the move's next frame does; a change that draws the same frame draws none.
   */
  const sync = () => {
    if (!crew) return;
    const next = readState(crew, sheet.drawing);
    if (sameState(told, next)) return;
    told = next;
    reread();
    redraw();
  };

  /**
   * Both drawings read again into the stage, for the next frame: /crew's told answer, and `/`'s
   * pencil plank inked in its seat when its run merged while the page was open (Gd,
   * .crew/sprint/114/): the drawing has it seated in its week's wash, with no pencil, so the
   * stage's card washes it, its pencil marks go, and its number settles as a seated one.
   */
  function reread() {
    if (!alive) return;
    for (const each of [sheets.wide, sheets.narrow]) {
      each.ride?.clear();
      Object.assign(each, pencilled(each.drawing, each.layout));
    }
    if (!stage || !on) return;
    stage.paint(palette(), seats(), washes());
    stage.pencil(on.pencil && pencilMarks(on.pencil, on.layout, on.level));
    tally();
  }

  /** Puts the model on the drawing shown: that drawing's level, ratio cap, loft and shadow. */
  const register = () => {
    cap = Math.min(devicePixelRatio, sheet.cap);
    ratio = cap;
    apply(measure());
  };

  /**
   * The lines a ship's numbers clear at rest on the Log: all its seams, whichever seats the step
   * fills, and its outline; not the record's mark, which moves each step and lies on seams anyway.
   * A number's place then depends only on its own plank and the pose (Iris, press-iris.md 7).
   */
  const linesOf = (ship: Ship | undefined) => {
    if (!ship) return new Float32Array(0);
    const all = new Float32Array(ship.seams.length + ship.outline.length);
    all.set(ship.seams);
    all.set(ship.outline, ship.seams.length);
    return all;
  };

  /** The leaders laid last, as "e:shown", so a frame that keeps them rebuilds no batch. */
  let led = "";

  /** Each led-out number's leader as segment pairs in its ship's frame. */
  const pairs = (lines: { points: number[][] }[]) => {
    const all: number[] = [];
    for (const { points } of lines) {
      for (let i = 1; i < points.length; i++) {
        all.push(...(points[i - 1] ?? []), ...(points[i] ?? []));
      }
    }
    return new Float32Array(all);
  };

  /** Sets both ships' numbers on the frame at e, each on its own drawing in the canvas. */
  const placeNumbers = (e: number) => {
    if (!fit || !loft || !theseusLoft) return;
    const shown = matchMedia(THREE_VIEWS).matches;
    const at = (box?: Box): [number, number] => [box?.left ?? 0, box?.top ?? 0];
    numbers?.place(
      loft,
      fit.drawing / GHOST.box[2],
      e,
      shown,
      () => linesOf(yard?.ghost),
      at(fit.box),
    );
    theseusNumbers?.place(
      theseusLoft,
      (fit.theseus?.drawing ?? fit.drawing) / GHOST.box[2],
      e,
      shown,
      () => linesOf(yard?.theseus),
      at(fit.theseus),
    );
  };

  /** One frame of the Log's two ships at e, and, at rest, their numbers riding them. */
  const drawShips = (e: number) => {
    if (!ships || !loft || !theseusLoft) return;
    const shown = matchMedia(THREE_VIEWS).matches;
    const key = `${e}:${shown}`;
    if (key !== led) {
      led = key;
      ships.lead({
        ghost: pairs(numbers?.leaders(e, shown) ?? []),
        theseus: pairs(theseusNumbers?.leaders(e, shown) ?? []),
      });
    }
    ships.draw(e, { theseus: theseusLoft, ghost: loft });
    if (pressing) ride();
    else placeNumbers(e);
  };

  /**
   * The lines the sheet's numbers clear at rest: the near side's seams and butts and the whole
   * outline. The card is opaque, so the far side's seams, behind it, aren't drawn to clear.
   */
  const sheetLines = (level: Hull | null) => {
    if (!level) return new Float32Array(0);
    const near: number[] = [];
    const { seams, outline } = level;
    for (let i = 0; i + 5 < seams.length; i += 6) {
      if ((seams[i + 2] ?? 0) + (seams[i + 5] ?? 0) >= 0) {
        for (let j = 0; j < 6; j++) near.push(seams[i + j] ?? 0);
      }
    }
    const all = new Float32Array(near.length + outline.length);
    all.set(near);
    all.set(outline, near.length);
    return all;
  };

  /**
   * The keel's lettering on `/` (.crew/sprint/133/contract.md, VB4; `[data-keel-ride]`): in the band's
   * column and split forms a bare leader up from the foot rule to the timber's foot, in the wide
   * form the words under it. In Full each rides from the 2D's timber to the settled hull's
   * (`keelSole`) as the model lofts: the leader's top by its cut, its foot staying on the rule, and
   * the words whole. Whole device pixels, as the numbers' are; on the narrow drawing, none.
   */
  const keel =
    crew || ghost
      ? null
      : (host.parentElement?.querySelector<HTMLElement>(
          "[data-ship-key] [data-keel-ride]",
        ) ?? null);
  /** The settled hull's sole (ghost.ts, `keelSole`) and the keel's depth, CSS px: read once a fit. */
  let keeled: ReturnType<typeof keelSole> | null = null;
  let keelDepth = 0;
  /**
   * How far the lettering rides down and across at rest, and whether by its cut (the leader) or
   * whole (the words): read once the numbers' places are solved, with the ride taken out of its
   * box. Forge's anchors (app/globals.css, `[data-keel-ride]`): the leader's top reaches the settled
   * timber's foot at its own column, and the words' top keeps 2 px under the timber's lowest foot
   * over their columns. The words also go forward until they start 90 px past each led-out number
   * aft of them, as VB4 reads it in Full (decision 12: below the 1440 band's width 115 closed on
   * them to 5 px), and stop 4 px short of the key (VB5).
   */
  let keelRide: readonly [number, number, boolean] | null | undefined;
  const keelRideOf = () => {
    const form =
      keel && getComputedStyle(keel).getPropertyValue("--band-form").trim();
    if (!keel || !keeled || !loft || !form || !keel.getClientRects().length)
      return null;
    const { e: mx, f: my } = new DOMMatrixReadOnly(
      getComputedStyle(keel).transform,
    );
    const wide = form === "wide";
    const box = (
      wide ? keel.querySelector("[data-keel-words]") : keel
    )?.getBoundingClientRect();
    const at = canvas.getBoundingClientRect();
    if (!box) return null;
    // The box unmoved, in the canvas's px.
    const [l, t, r] = [
      box.left - mx - at.left,
      box.top - my - at.top,
      box.right - mx - at.left,
    ];
    const down = (dx: number) => {
      let low = Number.NEGATIVE_INFINITY;
      for (let c = l + dx; c <= (wide ? r + dx : l); c++)
        low = Math.max(low, keeled?.get(Math.round(c)) ?? low);
      return low + keelDepth + (wide ? 2 : 0) - t;
    };
    let dx = 0;
    if (wide) {
      // Each led-out number's box at rest: hung under its leader's foot, or set off its far end.
      const top = t + down(0);
      for (const { seat, points } of on?.ride?.leaders(1, true) ?? []) {
        const s = on?.labels
          .find((label) => label.seat === seat)
          ?.span.getBoundingClientRect();
        const [w, h] = [s?.width ?? 0, s?.height ?? 0];
        const [x = 0, y = 0] =
          loft.screen([points[points.length > 2 ? 0 : 1] ?? [0, 0, 0]], 1)[0] ??
          [];
        const dy = Math.max(0, y - h / 2 - top - box.height, top - y - h - 1);
        if (x < (l + r) / 2)
          dx = Math.max(
            dx,
            x + w / 2 + Math.sqrt(Math.max(0, 8100 - dy * dy)) - l,
          );
      }
      // The key's head, the left of its lines (the caption's box is the title's row).
      const key = keel.parentElement
        ?.querySelector(".band-head")
        ?.getBoundingClientRect();
      if (key?.width) dx = Math.min(dx, key.left - at.left - 4 - r);
    }
    return [down(dx), dx, !wide] as const;
  };
  const keelAt = (e: number) => {
    if (!keel || !loft) return;
    if (on !== sheets.wide) return unkeel();
    if (keelRide === undefined) keelRide = keelRideOf();
    if (!keelRide) return unkeel();
    const step = 1 / devicePixelRatio;
    const [down, across, cut] = keelRide;
    const px = (v: number) => Math.round((v * e) / step) * step;
    // The leader can't reach up past its 2D top (Forge's markup); the words go either way.
    const [x, y] = [px(across), px(cut ? Math.max(0, down) : down)];
    // Unmoved, no transform at all: translate(0, 0) alone re-rasters the words at frame 1, 828 px
    // of the drawing changed at the hand-off at 1440 x 900 (B3.1).
    if (!x && !y) return unkeel();
    keel.style.setProperty("--keel-x", `${x}px`);
    keel.style.setProperty("--keel-y", `${y}px`);
    keel.style.setProperty("--keel-cut", `${cut ? y : 0}px`);
    // The clip only where there's a cut: a 0 px inset alone re-inked the L (B3.1, 26 px).
    keel.toggleAttribute("data-cut", cut);
  };
  function unkeel() {
    keel?.style.removeProperty("--keel-x");
    keel?.style.removeProperty("--keel-y");
    keel?.style.removeProperty("--keel-cut");
    keel?.removeAttribute("data-cut");
  }

  /**
   * `/`'s key (components/ship-key.tsx): in Full its swatches show each week's planks as the rest
   * frame drew them, `--wash-lit-n` (.crew/sprint/102/interface.md), read back from that frame:
   * per plank the middle of its face points, per week the middle of its planks. Only the weeks
   * aboard; written only when they change, and taken off with the model (teardown, Off, a lost
   * context), when the swatches fall back to the flat `--wash-n`. Each point read back is a sync
   * round trip to the GPU (three a plank, 66 in all: 14 ms in the cloud's SwiftShader past the
   * frame's own), so none is read while the key isn't drawn: below 1024, where the phones are.
   * Crossing 1024 moves the drawing, whose refit draws the rest frame again and reads it then.
   */
  const shipKey =
    crew || ghost
      ? null
      : (host.parentElement?.querySelector<HTMLElement>("[data-ship-key]") ??
        null);
  let swatched = "";
  /**
   * With a face `open` or moving (Hc) the frame drawn is filmed and its plank out of its seat, so
   * the key keeps what it has read; with none read yet (a landing, a seatless face, a new scheme) it
   * reads once from the rest frame drawn for it alone, then draws the open one over it, in this task
   * (.crew/sprint/121/states.md). Never a read a frame (Lens on ac96fa8).
   */
  const swatch = (open: unknown) => {
    if (!shipKey || !stage || !loft || (open && swatched)) return;
    if (shipKey.getClientRects().length === 0) return unswatch();
    if (open) {
      stage.unloft(null, 0);
      stage.draw(1, loft);
    }
    const weeks = new Map<number, Rgb[]>();
    const rest = loft;
    for (const [seat, wash] of washes()) {
      // Only where the frame draws the plank's face round the point: one turned edge-on (5.0 on the
      // counter) leaves its week's middle, as E11's map of the picture finds no pixel on it.
      const drawn = facePoints(seat).filter(
        (face) => faceRoom(rest, face) >= FACE_ROOM,
      );
      const read = stage.sample(
        rest.screen(
          drawn.map(({ at }) => at),
          1,
        ),
      );
      const plank = middleColour(read.filter((each) => each !== null));
      if (plank) weeks.set(wash, [...(weeks.get(wash) ?? []), plank]);
    }
    if (open) {
      lifted();
      stage.draw(1, loft);
    }
    const colours = WEEKS.map((n) => {
      const week = middleColour(weeks.get(n) ?? []);
      return week ? hex(week) : "";
    });
    const text = colours.join();
    if (text === swatched) return;
    swatched = text;
    // An empty value removes the property (CSSOM's setProperty): a week not aboard takes its fill.
    colours.forEach((colour, n) => {
      shipKey.style.setProperty(`--wash-lit-${n}`, colour);
    });
  };
  function unswatch() {
    swatched = "";
    for (const n of WEEKS) shipKey?.style.removeProperty(`--wash-lit-${n}`);
  }
  /** Both drawings' 2D hull at full ink again: the model went, or its state did. */
  function unfade() {
    faded = "";
    for (const each of [sheets.wide, sheets.narrow]) {
      (each.drawing as HTMLElement).style.removeProperty("--hull-fade");
    }
  }

  /**
   * The 2D hull's lines fade as the loft settles on `/` (FADE_HULL, Iris's switch): a share of the
   * way, over the loft's last FADE_FROM of e on a smoothstep, written on the drawing shown only when
   * it changes. A per-frame value, not a CSS transition, so nothing outside the layer animates (W6).
   */
  let faded = "";
  const fadeHull = (e: number) => {
    if (!FADE_HULL || crew || !on) return;
    const u = Math.min(1, Math.max(0, (e - (1 - FADE_FROM)) / FADE_FROM));
    const value = (FADE_HULL * u * u * (3 - 2 * u)).toFixed(3);
    if (value === faded) return;
    faded = value;
    (on.drawing as HTMLElement).style.setProperty("--hull-fade", value);
  };

  /**
   * Frame 1's canvas on `/` ends FRAME_ONE_INK px under the registered hull, which is all it draws
   * (no shadow at e 0): a number the 2D sets lower, as the phone's under the station figures,
   * then doesn't overlap the canvas, so Chromium doesn't lift it into a layer of its own, where it
   * loses LCD anti-aliasing and its glyphs change at the hand-off (B3.1 at 390 x 844 on CI, 386
   * px). From the first lofting frame the canvas is whole.
   */
  let frameOne: string | null = null;
  const clipFrameOne = (e: number) => {
    if (crew || !loft || !hull || !fit) return;
    if (e > 0) {
      if (canvas.style.clipPath) canvas.style.clipPath = "";
      return;
    }
    if (frameOne === null) {
      let low = Number.NEGATIVE_INFINITY;
      for (const [, y] of loft.screen(hull.points, 0)) low = Math.max(low, y);
      const cut = Math.max(0, Math.floor(fit.height - low - FRAME_ONE_INK));
      frameOne = `inset(0 0 ${cut}px 0)`;
    }
    canvas.style.clipPath = frameOne;
  };

  /**
   * Frame 1 is the drawing (B3.1, B3.7), but the drawing's leaders and the phone's dots are svg
   * under the canvas, and on the hull's face frame 1's opaque card covered them: a dotted number's
   * dot and its inclined leader at 390 (sprint 101's case b; the newest's since 103 took seat 2.1,
   * where B3.7 reads 2.1's fill on the leader's ink), and a led-out leader where it leaves its
   * plank. So at frame 1 an svg of its own over the canvas, styled as the leaders' layer, draws the
   * drawing's own leaders and dots in the drawing's own units and ink, clipped to the hull, where
   * the canvas covers them: outside the hull the drawing's own show. The canvas stays whole, so the
   * model's silhouette is its own (B3.1's registration; a canvas masked under the marks had edges
   * inside the hull). From the first lofting frame the copy goes, the 2D's leaders go with the
   * hollow drawing, and the chunk draws its own. It comes and goes but never moves: the leaders'
   * layer moved from the hull's box back to the canvas's was a layout shift through the moment
   * (E23, CLS 0.024 at 1440) (.crew/sprint/103/decisions.md).
   */
  let firstLeads: SVGSVGElement | null = null;
  const unfirstLeads = () => {
    firstLeads?.remove();
    firstLeads = null;
  };
  const frameOneLeaders = (e: number) => {
    if (!leaderLayer || !frameOne || e > 0) return unfirstLeads();
    if (firstLeads) return;
    const svg = on?.drawing.querySelector("svg");
    const m = svg?.getScreenCTM();
    const hullD = svg?.querySelector("clipPath path")?.getAttribute("d");
    // The hull's clip path is never rendered, so its drawn outline gives the box.
    const hullBox = svg?.querySelector(".ln-outline")?.getBoundingClientRect();
    if (!svg || !m || !hullD || !hullBox?.width) return;
    const shown = (element: Element) => {
      const style = getComputedStyle(element);
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        Number(style.opacity) > 0
      );
    };
    const marks: Element[] = [];
    for (const path of svg.querySelectorAll("path.ln-leader")) {
      const d = path.getAttribute("d");
      if (!d || !shown(path)) continue;
      const copy = document.createElementNS(SVG_NS, "path");
      copy.setAttribute("d", d);
      copy.style.vectorEffect = "non-scaling-stroke";
      marks.push(copy);
    }
    for (const dot of svg.querySelectorAll("circle.ln-dot")) {
      if (!shown(dot)) continue;
      const copy = document.createElementNS(SVG_NS, "circle");
      for (const name of ["cx", "cy", "r"]) {
        copy.setAttribute(name, dot.getAttribute(name) ?? "0");
      }
      copy.style.fill = "var(--foreground)";
      copy.style.stroke = "none";
      marks.push(copy);
    }
    if (!marks.length) return;
    // The copy takes the hull's box, not the canvas's, and a compositing layer of its own: an svg
    // over the canvas otherwise took the key plan's glyphs below the hull into its layer, and they
    // changed at the hand-off (B3.1 at 390 x 844, DPR 2: 116 px outside the profile). Its corner
    // keeps the drawing svg's sub-pixel phase, whole CSS px from the svg's, as Chromium snaps each
    // svg root's offset alike: the copy then lands on the 2D's pixels (a leader 0.5 px off read 175
    // against the drawing's 145 at B3.7's point on 2.1).
    const page = svg.getBoundingClientRect();
    const layer = box();
    const [x, y] = [
      page.left + Math.floor(hullBox.left - page.left),
      page.top + Math.floor(hullBox.top - page.top),
    ];
    const tracing = document.createElementNS(SVG_NS, "svg");
    tracing.setAttribute("class", "model-leaders");
    tracing.setAttribute("aria-hidden", "true");
    Object.assign(tracing.style, {
      left: `${x - layer.left}px`,
      top: `${y - layer.top}px`,
      width: `${Math.ceil(hullBox.right - x)}px`,
      height: `${Math.ceil(hullBox.bottom - y)}px`,
      willChange: "transform",
    });
    const group = document.createElementNS(SVG_NS, "g");
    // The drawing's own units on the layer's CSS px.
    group.setAttribute(
      "transform",
      `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e - x} ${m.f - y})`,
    );
    const clip = document.createElementNS(SVG_NS, "clipPath");
    clip.id = "model-frame-one";
    const hullPath = document.createElementNS(SVG_NS, "path");
    hullPath.setAttribute("d", hullD);
    clip.append(hullPath);
    const clipped = document.createElementNS(SVG_NS, "g");
    clipped.setAttribute("clip-path", "url(#model-frame-one)");
    clipped.append(...marks);
    group.append(clip, clipped);
    tracing.append(group);
    // Over the leaders' layer, which draws none at frame 1.
    leaderLayer.after(tracing);
    firstLeads = tracing;
  };

  /** The loft's clock while it plays, ms since its start and its length: the marks fade by it. */
  let loftClock: readonly [number, number] | null = null;
  /**
   * The plank whose face the address shows, by its number, as `:target` has it by the next frame:
   * its hull number stands without its mark (app/globals.css, "The makers"). Set at each move of
   * the address (`faceMoved`), whose popstate comes while `:target` is still the face it leaves.
   */
  let facing = opened()?.id ?? null;

  const draw = (e: number) => {
    if (ships) return drawShips(e);
    if (!stage || !loft) return;
    drawn = e;
    clipFrameOne(e);
    // A cross-fade owns the 2D hull's lines while it runs: the replay's own draws would cut them to
    // the settled share on its next frame (Lens on 318b4d9).
    if (!fadeFrame) fadeHull(e);
    const rider = fit ? on?.ride : null;
    if (replay) stage.play(momentFrame);
    if (!crew) lifted();
    stage.draw(e, loft);
    // At rest the key takes the weeks' colours from the frame just drawn, in this task: never from
    // a frame the replay is drawing. A face can be open with no motion record: a seatless one, or a
    // landing before its rest lands it (states.md).
    if (e === 1 && !moving() && momentFrame === null) swatch(out || opened());
    // The ticks' one test hook beside data-state: the ticks this frame drew (/crew's contract, "At
    // rest"; on `/` since Gc).
    host.dataset.marks = String(marked);
    if (fit && rider) {
      // On the sheet the band clips what runs past its foot (its 1 px rule inside the layer).
      rider.place(
        loft,
        fit.drawing / (on?.layout ?? sheet.layout).box[2],
        e,
        true,
        () => (crew ? new Float32Array(0) : sheetLines(hull)),
        [fit.box?.left ?? 0, fit.box?.top ?? 0],
        crew ? Number.POSITIVE_INFINITY : foot,
        leaderShift,
        loftClock,
        momentState === "done",
        facing,
      );
    }
    // After the places are solved: the words clear the led-out numbers' rest.
    keelAt(e);
    numberReplay(e);
    // The sheet's leaders follow their numbers out, once the places are solved (none at frame 1,
    // where the 2D draws its own, and frame 1's own svg copies what of it the canvas covers).
    if (leaderLayer) writeLeaders(leadersAt(rider, e));
    frameOneLeaders(e);
  };

  /** The replay's beats in the frame the next draw shows, if it plays. */
  const beatsNow = () =>
    momentFrame && "beats" in momentFrame ? momentFrame.beats : null;
  /**
   * Whether a replayed seat's span letters the plank that held it at the base: from the rewind's
   * midpoint while the loft plays, and from the replay's start until that plank lifts.
   */
  const heldAt = (beat: Beat | undefined) =>
    beat
      ? !beat.lifted
      : Boolean(
          momentFrame && "rewind" in momentFrame && momentFrame.rewind >= 0.5,
        );

  /**
   * While the plank that held it at the base is on the seat, the seat's own span letters it in its
   * place: inside the plank at 1440, led out on its leader where the drawing leads it out, that
   * sprint's number and wash in the span's own text and ink, swapped in one frame (Iris's E24 read,
   * .crew/sprint/103/decisions.md 3.5: two numbers in one box are a smear, and two side by side
   * read as one). An original has no number, nor a leaving plank the chunk can't letter (Fd's
   * `returning`): the span is blank then.
   */
  const holding = new Map<HTMLElement, { text: string; wash: string | null }>();
  const swap = (span: HTMLElement, held: boolean, j: number) => {
    const own = holding.get(span);
    const seat = replay?.seats[j];
    if (held && !own && seat) {
      holding.set(span, {
        text: span.textContent ?? "",
        wash: span.getAttribute("data-wash"),
      });
      if (seat.number === null) span.style.opacity = "0";
      else span.textContent = seat.number;
      if (seat.was === null) span.removeAttribute("data-wash");
      else span.setAttribute("data-wash", String(seat.was));
    } else if (!held && own) {
      holding.delete(span);
      span.textContent = own.text;
      if (own.wash === null) span.removeAttribute("data-wash");
      else span.setAttribute("data-wash", own.wash);
      span.style.removeProperty("opacity");
    }
  };

  /**
   * Where each leaving number starts riding, read once, the replay's first frame, before any span
   * gives its text back: a number lettered on its plank eases from its lettering place, in the
   * layer, to its plank's middle as the plank lifts; a led-out one (`at` null) is on its plank's
   * face from the lift's first frame, a hard cut as its leader drops, so it never sits alone in the
   * figures' row (Iris's early read, .crew/sprint/107/iris.md, change 4). Null where the drawing
   * letters no number (the phone's quiet seats): none rides out of it.
   */
  type From = { at: readonly [number, number] | null };
  let outFrom: (From | null)[] | null = null;
  const readOutFrom = () => {
    const layer = box();
    const led = new Set(on?.ride?.leaders(1, true).map((each) => each.seat));
    return (replay?.seats ?? []).map((seat): From | null => {
      const label = on?.labels.find((each) => each.seat === seat.seat);
      const box = label?.span.getBoundingClientRect();
      if (!box?.width) return null;
      if (led.has(seat.seat)) return { at: null };
      return {
        at: [
          box.left + box.width / 2 - layer.left,
          box.top + box.height / 2 - layer.top,
        ],
      };
    });
  };

  /** A plank in flight on screen: its place in the order, its seat, and its outline. */
  type Shape = { j: number; seat: string; points: [number, number][] };
  /**
   * Every plank in flight drawn at alpha 0.5 or more, off its seat, in the canvas's CSS px, as the
   * stage moves it (the yard's rule, `occlude`).
   */
  const shapesAt = (e: number, beats: readonly Beat[]): Shape[] => {
    if (!replay || !loft) return [];
    const at = loft;
    return replay.seats.flatMap((seat, j): Shape[] => {
      const beat = beats[j];
      const out = beat?.out && beat.out.lift > 0 && beat.out.alpha >= 0.5;
      const into = beat?.into && beat.into.proud > 0 && beat.into.alpha >= 0.5;
      if (!beat || !(out || into)) return [];
      const moves = movesAt(beat, seat.normal, units, MOMENT_TURN);
      const move = out ? moves.out : moves.into;
      const points = at
        .screen(
          outlineAt(seat.seat).map((p) => movePoint(p, move, seat.centre)),
          e,
        )
        .map(([x, y]) => [x, y] as [number, number]);
      return [{ j, seat: seat.seat, points }];
    });
  };

  /**
   * The replay's numbers at e. A replayed seat's span letters the plank its seat holds (`swap`)
   * until that plank lifts, then waits for its own plank's ink. Each leaving plank's own number
   * (`.model-number`, in the layer) takes over at the lift from where the seat's span stood, rides
   * to its plank's middle as it lifts, then rides it, in pencil on a film chip (app/globals.css),
   * and fades with it. No number stands on a moving plank that isn't its own (`occlude`). Each
   * offset is whole device pixels, as the riding numbers' are.
   */
  const numberReplay = (e: number) => {
    const [at, place] = [loft, fit];
    if (!replay || !at || !place || !on) return;
    const beats = beatsNow();
    if (beats && !outFrom) outFrom = readOutFrom();
    for (const label of on.labels) {
      const j = label.seat === undefined ? undefined : replayed.get(label.seat);
      if (j === undefined) continue;
      const beat = beats?.[j];
      const held = heldAt(beat);
      swap(label.span, held, j);
      if (held) continue;
      const ink = beat ? beat.numbers.into : 1;
      if (ink < 1) label.span.style.opacity = ink.toFixed(3);
      else label.span.style.removeProperty("opacity");
    }
    const shapes = beats ? shapesAt(e, beats) : [];
    occludeReplay(shapes);
    const step = 1 / devicePixelRatio;
    const snap = (n: number) => Math.round(n / step) * step;
    replay.seats.forEach((seat, j) => {
      const span = outNumbers[j];
      if (!span) return;
      const beat = beats?.[j];
      const from = outFrom?.[j];
      const alpha = beat?.numbers.out ?? 0;
      if (!beat || !from || alpha <= 0) {
        span.hidden = true;
        return;
      }
      // The plank turns about its middle, so its number rides the middle's shift alone.
      const shift = movesAt(beat, seat.normal, units, MOMENT_TURN).out.shift;
      const point = seat.centre.map((v, k) => v + (shift[k] ?? 0)) as Vec3;
      const [px = 0, py = 0] = at.screen([point], e)[0] ?? [];
      // From its seat's lettering place to its plank's middle as it lifts, or there at once.
      const [mx, my] = [place.left + px, place.top + py];
      const t = beat.out?.lift ?? 1;
      const [x, y] = from.at
        ? [
            from.at[0] + (mx - from.at[0]) * t,
            from.at[1] + (my - from.at[1]) * t,
          ]
        : [mx, my];
      // A plank later in the order flies over the earlier ones: under one, the number hides.
      const [cx, cy] = [x - place.left, y - place.top];
      span.hidden = shapes.some(
        (shape) => shape.j > j && inside(shape.points, cx, cy),
      );
      span.style.opacity = alpha.toFixed(3);
      span.style.transform = `translate(${snap(x)}px, ${snap(y)}px)`;
      span.toggleAttribute("data-pencil", true);
    });
  };

  /**
   * The drawing's numbers a moving plank passes over (Iris's E24 read, .crew/sprint/103/
   * decisions.md 3.1; the yard's rule, as the Log's `occlude`): a number whose middle lies inside a
   * plank in flight that isn't its own is hidden, a hard cut, and stays hidden until no plank has
   * covered it for CLEAR ms of the replay, so nothing blinks between two planks passing. The
   * numbers paint above the canvas. Each one's middle is read once, at the replay's first frame,
   * and follows its riding offset after, so no frame reads the layout.
   */
  type Under = {
    span: HTMLElement;
    seat: string | undefined;
    x: number;
    y: number;
    gx: number;
    gy: number;
    hidden: boolean;
    covered: number;
  };
  const CLEAR = 160;
  let under: Under[] | null = null;
  /** The replay's clock at the frame the next draw shows, in ms from its first frame. */
  let playMs = 0;
  const offsetOf = (span: HTMLElement, name: string) =>
    Number.parseFloat(span.style.getPropertyValue(name)) || 0;
  /** The drawing's numbers' middles on the canvas, and their riding offsets, now. */
  const underAt = (labels: readonly Label[]) => {
    const r = canvas.getBoundingClientRect();
    return labels.flatMap(({ span, seat }): Under[] => {
      const box = span.getBoundingClientRect();
      if (!box.width) return [];
      return [
        {
          span,
          seat,
          x: box.left + box.width / 2 - r.left,
          y: box.top + box.height / 2 - r.top,
          gx: offsetOf(span, "--ghost-x"),
          gy: offsetOf(span, "--ghost-y"),
          hidden: false,
          covered: Number.NEGATIVE_INFINITY,
        },
      ];
    });
  };
  const occludeReplay = (shapes: readonly Shape[]) => {
    if (!replay || !on || !beatsNow()) return unocclude();
    // Read once, the replay's first frame: a read each frame, after this frame's style writes,
    // forced a layout of the page every frame.
    under ??= underAt(on.labels);
    for (const each of under) {
      const x = each.x + offsetOf(each.span, "--ghost-x") - each.gx;
      const y = each.y + offsetOf(each.span, "--ghost-y") - each.gy;
      if (
        shapes.some(
          (shape) => shape.seat !== each.seat && inside(shape.points, x, y),
        )
      ) {
        each.covered = playMs;
      }
      const hide = playMs - each.covered < CLEAR;
      if (hide === each.hidden) continue;
      each.hidden = hide;
      if (hide) each.span.style.visibility = "hidden";
      else each.span.style.removeProperty("visibility");
    }
  };
  function unocclude() {
    for (const each of under ?? []) {
      if (each.hidden) each.span.style.removeProperty("visibility");
    }
    under = null;
  }

  /** The seats whose number the replay hides now: their leaders go with them. */
  const unlettered = () => {
    const hidden = new Set<string>();
    if (!replay || !momentFrame) return hidden;
    const beats = beatsNow();
    replay.seats.forEach((seat, j) => {
      const beat = beats?.[j];
      const shown = heldAt(beat)
        ? seat.number !== null
        : (beat?.numbers.into ?? 1) >= 0.5;
      if (!shown) hidden.add(seat.seat);
    });
    for (const each of under ?? []) {
      if (each.hidden && each.seat) hidden.add(each.seat);
    }
    return hidden;
  };

  /** The replay's numbers back as the drawing has them: the new ones inked, the old ones gone. */
  function unmoment() {
    momentFrame = null;
    outFrom = null;
    playMs = 0;
    unocclude();
    for (const span of outNumbers) if (span) span.hidden = true;
    for (const each of [sheets.wide, sheets.narrow]) {
      for (const label of each.labels) {
        const j =
          label.seat === undefined ? undefined : replayed.get(label.seat);
        if (j === undefined) continue;
        swap(label.span, false, j);
        label.span.style.removeProperty("opacity");
      }
    }
  }

  /**
   * The marked still (.crew/sprint/107/contract.md; decisions.md 3): at rest after an open that
   * didn't play the replay to its last ink this visit, every replayed plank's pencil rim, and
   * `data-marked`, the replayed sprints in the order. None while the context is lost, where the
   * drawing is the page, or once the replay has played this visit. Its showing is seen.
   */
  const markNow = () => {
    const shown =
      Boolean(replay && stage) &&
      momentState === "done" &&
      !blank &&
      !forced.matches &&
      !replayedHere &&
      stored(key) !== REPLAYED;
    stage?.rim(shown);
    if (shown && replay) {
      host.dataset.marked = replay.into;
      sawAll();
    } else delete host.dataset.marked;
  };

  /**
   * The replay is done: its numbers back as the drawing has them, its hook done, and, once it has
   * played to its last ink, remembered for the visit and seen; else the marked still.
   */
  const endMoment = (played = false) => {
    unmoment();
    if (replay && momentState !== "done") setMoment("done");
    tally();
    if (played) {
      replayedHere = true;
      remember(key, REPLAYED);
      sawAll();
    }
    markNow();
  };

  /**
   * The sheet's leaders at e as one path in the canvas's CSS px; at rest each on a device pixel's
   * middle, so a leader straight down the screen inks one column, as the 2D's does.
   */
  const leadersAt = (rider: Riders | null | undefined, e: number) => {
    if (!rider || !loft) return { lines: "", dots: "" };
    const at = loft;
    const dpr = devicePixelRatio;
    const sx = leaderShift;
    // At rest on the pixel holding the point, in the layer, whose left edge is a whole pixel.
    const crisp = (x: number) =>
      e < 1 ? x + sx : (Math.floor((x + sx) * dpr) + 0.5) / dpr;
    // A replayed seat's leader goes with its number while the replay hides it.
    const hidden = unlettered();
    const leaders = rider
      .leaders(e, true)
      .filter((leader) => !hidden.has(leader.seat));
    const lines = leaders
      .map(({ points, x: across }) =>
        at
          .screen(points, e)
          .map(
            ([x, y], j) =>
              `${j ? "L" : "M"}${crisp(e < 1 ? x : (across ?? x)).toFixed(2)} ${y.toFixed(2)}`,
          )
          .join(""),
      )
      .join("");
    // Each dot a disc at its leader's top, drawn as two arcs.
    const dots = leaders
      .flatMap(({ dot }) => {
        const [x = 0, y = 0] = (dot && at.screen([dot.at], e)[0]) ?? [];
        if (!dot) return [];
        const [cx, r] = [crisp(x), dot.r];
        return [
          `M${(cx - r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
        ];
      })
      .join("");
    return { lines, dots };
  };

  const listen = (active: boolean) => {
    for (const type of INPUTS) {
      if (active) {
        addEventListener(type, input, { capture: true, passive: true });
      } else {
        removeEventListener(type, input, { capture: true });
      }
    }
  };

  const step = (next: number) => {
    ratio = next;
    apply(measure(), true);
  };

  /**
   * The settled frame, at rest: drawn once, then nothing. A still frame has no frame rate to
   * keep, so it is drawn at the cap whatever the move stepped down to. On `/`, a replay waiting on
   * a loft someone sees plays from it, the next frame (.crew/sprint/107/contract.md, beat 2: on the
   * settled frame, never the loft's clock, a loft that gave up for the still frame too), from the
   * ship as it stood at the base; any other rest ends it, on the marked still.
   */
  const rest = (kind: Rest) => {
    // Where the drawing was the page until now (Calm, a later load, a Back's mount, a context
    // restored), the settled frame fades in over it: the sheet's --arrive times this one change
    // of state (app/globals.css; .crew/sprint/129/direction.md, call 2).
    const arrive = state ? null : host.parentElement?.style;
    arrive?.setProperty("--arrive", "240ms");
    // The kept frame's share of the move, which its 2D hull lines stood at (`crossFade`).
    const [from, moved] = [drawn, moving()];
    loftClock = null;
    listen(false);
    cancelAnimationFrame(raf);
    raf = 0;
    if (ratio < cap) step(cap);
    const replays =
      momentState === "waiting" &&
      open !== "settled" &&
      visible() &&
      !document.hidden;
    if (!replays) endMoment();
    set(kind);
    if (replays) momentFrame = { rewind: 1 };
    draw(1);
    if (arrive) setTimeout(() => arrive.removeProperty("--arrive"), 240);
    if (kept) crossFade(kept, from, moved);
    kept = null;
    if (replays) raf = requestAnimationFrame(playFirst);
    else release();
  };

  /** The replay's frame `ms` into it: every replayed seat's beat. */
  const playAt = (ms: number) => {
    if (!replay) return;
    playMs = ms;
    momentFrame = {
      beats: replay.seats.map((_, j) => beatAt(ms, j, replay.schedule)),
      ...units,
    };
  };

  // The replay's clock: its own first frame, and its last.
  let playFrom = 0;
  /** The ms the frames `stall` counts have taken, so the end can judge a run cut short. */
  let stalled = 0;

  /** The replay's first frame: the settled frame's next, which starts its clock. */
  const playFirst = (now: number) => {
    raf = 0;
    if (!alive || momentState !== "waiting") return;
    playFrom = now;
    last = now;
    slow = 0;
    stall = 0;
    stalled = 0;
    setMoment("playing");
    playAt(0);
    draw(1);
    raf = requestAnimationFrame(playTick);
  };

  /**
   * A replay frame. It keeps the loft's ladder on its own frames, from the cap (decisions.md 3):
   * three frames in a row above SLOW_MS step the ratio down a rung; at 1x, six above STALL_MS are
   * a replay too slow to play, which ends on the settled frame, marked. It ends on the settled
   * frame once its last plank has inked: played, unless it got there inside a run of slow frames
   * as long as six take. Frames far enough apart reach the end before a sixth is counted, and a
   * loft that gave up then ended with no rim (.crew/sprint/131/decisions.md 7, G6).
   */
  const playTick = (now: number) => {
    raf = 0;
    if (!alive || momentState !== "playing" || !replay) return;
    const interval = now - last;
    last = now;
    const ms = now - playFrom;
    slow = interval > SLOW_MS ? slow + 1 : 0;
    stall = interval > STALL_MS ? stall + 1 : 0;
    stalled = stall ? stalled + interval : 0;
    // Six frames over STALL_MS last over 6 x STALL_MS: a run the end cuts short reads by its time.
    if (ms >= replay.schedule.end) return unplay(stalled <= 6 * STALL_MS);
    if (ratio > 1 && slow >= 3) {
      slow = 0;
      stall = 0;
      stalled = 0;
      step(below(ratio));
    } else if (ratio <= 1 && stall >= 6) {
      return unplay();
    }
    playAt(ms);
    draw(1);
    raf = requestAnimationFrame(playTick);
  };

  /**
   * A replay playing ends on the settled frame, at the cap: played to its last ink, or cut short
   * (too slow, a resize, a crossing, the tab hidden, Calm), on the marked still.
   */
  const unplay = (played = false) => {
    if (momentState !== "playing") return;
    cancelAnimationFrame(raf);
    raf = 0;
    if (ratio < cap) step(cap);
    endMoment(played);
    draw(1);
    // A Calm press's kept frame whose settle the tab cut (`shown`) goes, a cut.
    if (kept) unkeep();
    release();
  };

  const tick = (now: number) => {
    raf = 0;
    if (!alive) return;
    const interval = now - last;
    last = now;
    const length = loft?.duration ?? DURATION;
    // The move starts a frame in on its first moving frame, whatever frame 1's own task cost (its
    // first draw, 250 to 780 ms on SwiftShader, had it start 40 to 81% eased): that cost comes off
    // the move's length, never its start, so it still settles `length` after frame 1 and the replay
    // starts on the same frame (.crew/sprint/129/direction.md, call 3). However slow frame 1 was,
    // the move plays where main's did, only shorter (B3.3 on CI); one past the length settles.
    if (state === "landed" && now - begin > ONE_FRAME && now - begin < length) {
      span = ((begin + length - now) * length) / (length - ONE_FRAME);
      begin += length - span;
    }
    const u = (now - begin) / span;
    loftClock = [u * length, length];
    if (skip || u >= 1) return rest("settled");
    // Three frames in a row above 22 ms step the DPR down a rung; at DPR 1, six above 33.4 ms
    // give up the move for the settled frame. Nothing steps up mid-move; rest does.
    slow = interval > SLOW_MS ? slow + 1 : 0;
    stall = interval > STALL_MS ? stall + 1 : 0;
    if (ratio > 1 && slow >= 3) {
      slow = 0;
      stall = 0;
      step(below(ratio));
    } else if (ratio <= 1 && stall >= 6) {
      return rest("still");
    }
    if (state === "landed") set("lofting");
    // As the hull leaves the paper, every replayed seat rewinds to the plank that held it at the
    // base, so the replay plays forward from the ship as it stood then.
    if (replay && momentState === "waiting") {
      momentFrame = { rewind: rewound(u * length) };
    }
    draw(ease(u));
    raf = requestAnimationFrame(tick);
  };

  /** Frame 1, or the settled frame: Calm, a second load, a Back, or nobody to see it. */
  const first = (now: number) => {
    raf = 0;
    if (!alive || blank) return;
    // The page may have crossed 768 px while the chunk downloaded or the scene built.
    if (on !== sheet) register();
    flush(canvas);
    sinceWords();
    // A press of Full asked for the loft: it counts as this visit's, shown or not.
    if (open === "loft") remember(key);
    if (
      open === "settled" ||
      back ||
      (open === "auto" && played(key)) ||
      !visible() ||
      document.hidden
    ) {
      return rest("settled");
    }
    remember(key);
    set("landed");
    draw(0);
    begin = now;
    last = now;
    span = loft?.duration ?? DURATION;
    listen(true);
    raf = requestAnimationFrame(tick);
  };

  const input = () => {
    // The input ends the loft first, as `settle` does: whatever the kept frame's draw does, the
    // next tick rests (.crew/sprint/129/decisions.md 15: B3.9 on CI held lofting 30 s).
    skip = true;
    keep();
  };

  /** The cross-fade's frame while it runs, and a Calm press's settle a frame on (`settle`). */
  let fadeFrame = 0;
  let settling = 0;
  /**
   * The kept frame out and the settled one in, 240 ms linear on the page's clock (its rAF stamps,
   * as `glide`'s), summed in the layer (plus-lighter), so the hull is never dimmer than either,
   * and the 2D hull's lines from the kept frame's share to the settled one's (Iris on the build).
   * The numbers and leaders come in with it by the sheet's --arriving (app/globals.css) only where
   * they `moved` (a loft cut short): from rest (Calm mid-replay) they stand (decision 10).
   */
  const crossFade = (old: HTMLCanvasElement, from: number, moved: boolean) => {
    const start = performance.now();
    host.style.isolation = "isolate";
    old.style.mixBlendMode = "plus-lighter";
    // Each frame's opacity is the clock's: reduced motion's 240 ms transition would chase it.
    canvas.style.transition = old.style.transition = "none";
    const frame = (now: number) => {
      const t = clamp((now - start) / 240);
      if (moved) host.parentElement?.style.setProperty("--arriving", `${t}`);
      canvas.style.opacity = `${t}`;
      old.style.opacity = `${1 - t}`;
      fadeHull(from + (1 - from) * t);
      if (t < 1) fadeFrame = requestAnimationFrame(frame);
      else unkeep();
    };
    frame(start);
  };
  /** The cross-fade ended, or cut: a lost context, a replay ended by the tab (`unplay`), Off. */
  const unkeep = () => {
    cancelAnimationFrame(fadeFrame);
    cancelAnimationFrame(settling);
    fadeFrame = settling = 0;
    kept = null;
    for (const each of host.querySelectorAll("canvas"))
      if (each !== canvas) each.remove();
    canvas.style.opacity = canvas.style.transition = "";
    host.style.isolation = "";
    host.parentElement?.style.removeProperty("--arriving");
  };
  /**
   * The frame on screen when a settle cuts a motion short (an input or Calm mid-loft, Calm
   * mid-replay), drawn again in that task and kept as an image over the canvas, where `rest`
   * fades it out as the settled frame fades in (.crew/sprint/129/direction.md, call 2).
   */
  const keep = () => {
    // One at a time: a settle during a cross-fade cuts.
    if (kept || fadeFrame || crew || !stage || !state || blank) return;
    draw(drawn);
    kept = document.createElement("canvas");
    kept.width = canvas.width;
    kept.height = canvas.height;
    kept.getContext("2d")?.drawImage(canvas, 0, 0);
    kept.style.cssText = canvas.style.cssText;
    canvas.after(kept);
  };

  /** A redraw at rest, for a new size or scheme: now if it can be seen soon, or once it can. */
  const redraw = () => {
    if ((!stage && !ships) || !state || moving() || pressing) return;
    if (document.hidden || !near()) {
      pending = true;
      return;
    }
    pending = false;
    draw(1);
  };

  /**
   * The page shows the other drawing: re-registered on it, settled, no loft and no frame until the
   * rebuild is ready, all in one task. Only a reading that still holds two frames on counts: a
   * full-page capture gives the page a 1 × 1 viewport for about 14 ms (sprint 25's decision 13).
   */
  const cross = () => {
    crossing = 0;
    if (!alive) return;
    const next = shownSheet();
    if (next === sheet) return refit();
    // A press in flight lands at once, on the drawing it flew over.
    finish(false);
    sheet = next;
    // A face open across the crossing frames its seat, as its open below 768 would have.
    cut(opened());
    // Mid-build, frame 1 registers on it; with the context lost, the restore does. The cap is the
    // new drawing's now, so the build's own fit doesn't lay the old one's on it (Lens, #73).
    cap = Math.min(devicePixelRatio, sheet.cap);
    ratio = cap;
    if (!state) return;
    register();
    rest("settled");
  };

  /** Re-fits the canvas to the drawing's box, within one drawing; a crossing waits (cross). */
  const refit = () => {
    if (!alive) return;
    if (shownSheet() !== sheet) {
      crossing ||= requestAnimationFrame(() => {
        crossing = requestAnimationFrame(cross);
      });
      return;
    }
    // Nothing is laid out to fit: the layer under forced colours, or a drawing with no box.
    if ((!stage && !ships) || !box().width) return;
    // A refit is at rest or ends the move, so it is at the cap; a zoom may have moved the cap.
    cap = Math.min(devicePixelRatio, sheet.cap);
    ratio = cap;
    const next = measure();
    if (!next.buffer[0] || !next.buffer[1]) return;
    // Where the canvas lies, and on the Log where each ship lies in it.
    const where = (f: Fit) =>
      [
        f.buffer.join(),
        f.left,
        f.top,
        f.drawing,
        f.viewport,
        f.box?.left,
        f.box?.top,
        f.theseus?.left,
        f.theseus?.top,
      ].join();
    if (fit && on === sheet && where(fit) === where(next)) return;
    finish(false);
    // A replay playing ends on the new size's settled frame, marked.
    if (momentState === "playing") {
      cancelAnimationFrame(raf);
      raf = 0;
      endMoment();
    }
    apply(next);
    if (moving()) rest("settled");
    else redraw();
    release();
  };

  const recolour = () => {
    if (ships) {
      finish(false);
      ships.paint(palette());
      return redraw();
    }
    if (!stage) return;
    stage.paint(palette(), seats(), washes());
    // The other scheme's colours go now: the redraw may wait for the model to come near.
    unswatch();
    redraw();
  };

  /**
   * Ends a loft at its settled frame within 2 frames, or opens the model settled (Calm); a replay
   * waiting on the settled frame or playing ends there at once, on the marked still.
   */
  const settle = () => {
    open = "settled";
    skip = true;
    const kind = state;
    if (kind === "landed" || kind === "lofting") keep();
    else if (kind && momentState !== "done") {
      keep();
      cancelAnimationFrame(raf);
      raf = 0;
      // With a frame kept, the next frame, so its draws and the settled frame's are two frames'
      // (B3.6), on a handle of its own: a refit or a forced-colours change ends the replay on `raf`
      // and leaves this settle to come, and a lost context or Off cancels it with the kept frame.
      // With none (a cross-fade already runs, which keeps the hull's lines), at once, as before.
      if (kept)
        settling = requestAnimationFrame(() => {
          settling = 0;
          rest(kind);
        });
      else rest(kind);
    }
  };

  /**
   * Forced colours hide the layer (app/globals.css), so the drawing is the page, as Off's: a
   * replay waiting or playing ends there, its numbers back as the drawing has them, and no rim
   * shows (Probe's B3.14 read of ea53391: mid-replay, every replayed seat's number stayed hidden).
   * A loft goes on unseen, as before. Turned off again, the frame is drawn anew, marked if the
   * replay never played to its last ink.
   */
  const unforced = () => {
    if (forced.matches) {
      if (momentState === "done") return markNow();
      if (!moving()) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      endMoment();
      return release();
    }
    markNow();
    redraw();
    // A face opened while the 2D drawing was the page lies landed now (states.md, F16).
    release();
  };

  const shown = () => {
    if (document.hidden) {
      // A press lands, to be drawn once the tab is back.
      finish(false);
      // The tab went away mid-move: stop asking for frames, and settle when it's back. A replay
      // playing ends when it's back, on the marked still.
      if ((moving() || momentState === "playing") && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        skip = true;
      }
      return;
    }
    if (moving() && !raf) rest("settled");
    else if (momentState === "playing" && !raf) unplay();
    else if (pending) redraw();
  };

  /**
   * A lost context leaves a blank canvas over a hollow drawing, and the browser may never give it
   * back: the state goes, so the whole drawing returns, as with the model Off (Lens's nit on #72).
   */
  const lost = () => {
    finish(false);
    unkeep();
    blank = true;
    // A move cut short comes back settled; a still frame stays still.
    if (state) resume = state === "still" ? "still" : "settled";
    cancelAnimationFrame(raf);
    raf = 0;
    listen(false);
    pending = false;
    state = null;
    delete host.dataset.state;
    // The drawing is the page again, as it stands: a replay cut short is done, with no rim, and a
    // face's motion ends where its address is, a held press dropped (Lens on ac96fa8).
    endMoment();
    waiting = null;
    endOut();
    unswatch();
    unpick();
    // The marks go with the hover now, so the restored frame inks no plank the pointer has left
    // (Lens's nit on 9b8743a).
    remark();
  };

  /** three rebuilds its state first (its listener was added before this one); the settled frame
   * is drawn again and the state comes back with it. */
  const restored = () => {
    blank = false;
    if (!alive || !built) return;
    if (on !== sheet) register();
    sinceWords();
    rest(resume);
  };

  const seen = new IntersectionObserver(
    (entries) => {
      if (pending && entries.some((entry) => entry.isIntersecting)) redraw();
    },
    { rootMargin: "100% 0px" },
  );
  seen.observe(ghost ? wide : (crew ?? host));
  // /crew's drawing follows the poll (call 4: the interface between Forge's drawing and this
  // chunk). Every change to it but our own riding offsets is read again (`sync`); a told answer
  // that changes nothing changes no node, so it draws nothing.
  const ours = (record: MutationRecord) =>
    record.type === "attributes" &&
    record.attributeName === "style" &&
    record.target instanceof Element &&
    (record.oldValue ?? "").replace(OFFSETS, "").trim() ===
      (record.target.getAttribute("style") ?? "").replace(OFFSETS, "").trim();
  const watched = crew
    ? new MutationObserver((records) => {
        if (!records.every(ours)) sync();
      })
    : null;
  if (crew) {
    watched?.observe(crew, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeOldValue: true,
    });
  }
  // The ghost's pick (.crew/sprint/33/contract.md, "The pick"): at rest the canvas takes the
  // pointer (app/globals.css). A mouse or pen over a plank inks its edges, sets data-pick and the
  // hand cursor, with one frame per plank crossed; a click, a tap that lifts within 10 px, opens the
  // record of the sprint that took it out. A record's own plank keeps its mark.
  type Target = { seat: string; side: number };
  /** The plank under the mouse or pen, and the press in progress, with what it landed on. */
  let hovered: Target | null = null;
  let press: {
    id: number;
    x: number;
    y: number;
    button: number;
    touch: boolean;
    target: Target | null;
  } | null = null;
  const same = (a: Target | null | undefined, b: Target | null | undefined) =>
    a?.seat === b?.seat && a?.side === b?.side;
  /** The ink marks: the record's plank, and the one under the pointer or the finger. */
  function remark() {
    const record = ghost?.current
      ? { seat: ghost.current, side: 1 }
      : undefined;
    const lit = press?.touch ? press.target : hovered;
    // The scene inks the step's record seat itself, on both ships (`show`).
    ships?.hover(same(lit, record) ? null : lit);
  }
  const resting = () => state === "settled" || state === "still";
  /** The plank under a point of the viewport, as the settled frame draws it. */
  const pickAt = (x: number, y: number): Target | null => {
    // Hover is off while a press moves a plank (Iris, section 6).
    if (!ghost || (!stage && !ships) || !loft || !resting() || pressing) {
      return null;
    }
    const r = canvas.getBoundingClientRect();
    // A number set aft of the hull picks its plank: its box, and 4 px round its leader, from
    // 768 px, where they show (both led-out numbers: 5.0's, and 3.0's by Iris's decision).
    for (const leader of numbers?.leaders(1, sheet === sheets.wide) ?? []) {
      const box = ghost.labels
        .find((label) => label.seat === leader.seat)
        ?.span.getBoundingClientRect();
      const on =
        box?.width &&
        x >= box.left &&
        x <= box.right &&
        y >= box.top &&
        y <= box.bottom;
      const line = loft
        .screen(leader.points, 1)
        .map(([px, py]) => [px + r.left, py + r.top] as const);
      if (on || nearLine(line, x, y, 4)) return { seat: leader.seat, side: 1 };
    }
    const page = ghost;
    // The Log's pick hull has every seat: the first hit the step shows is the plank.
    const hit = ships?.pick(x - r.left, y - r.top, (slot) =>
      page.numbers.has(PLANKS[slot]?.id ?? ""),
    );
    const seat = hit ? PLANKS[hit.slot]?.id : undefined;
    return hit && seat && ghost.numbers.has(seat)
      ? { seat, side: hit.side }
      : null;
  };
  // The cursor is the canvas's, written only when it changes: a style write on main restyles its
  // whole table (spike-pixel.md, section 3).
  const hover = (next: Target | null) => {
    if (same(next, hovered)) return;
    hovered = next;
    if (next) host.dataset.pick = next.seat;
    else delete host.dataset.pick;
    canvas.style.cursor = next ? "pointer" : "";
    remark();
    redraw();
  };
  /** Back to no hover and no press: the state went, or the model did. */
  function unpick() {
    press = null;
    hovered = null;
    sheetPress = null;
    sheetOver = null;
    delete host.dataset.pick;
    canvas.style.cursor = "";
    canvas.style.pointerEvents = "";
    numbers?.clear();
    theseusNumbers?.clear();
    sheets.wide.ride?.clear();
    sheets.narrow.ride?.clear();
    writeLeaders({ lines: "", dots: "" });
    unfirstLeads();
    unkeel();
    unfade();
  }
  const moved = (event: PointerEvent) => {
    if (event.pointerType !== "touch" && !press) {
      hover(pickAt(event.clientX, event.clientY));
    }
  };
  const left = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    // A mouse or pen press dragged off the canvas is a cancelled click: its release lands off the
    // canvas, and a press left set would stop every hover until the next press here.
    if (press?.id === event.pointerId) press = null;
    hover(null);
  };
  const down = (event: PointerEvent) => {
    if (event.button !== 0 && event.button !== 1) return;
    const touch = event.pointerType === "touch";
    press = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      button: event.button,
      touch,
      target: pickAt(event.clientX, event.clientY),
    };
    // The finger's plank shows its ink edges from the press, until the navigation or a cancel.
    if (touch && press.target) {
      remark();
      redraw();
    }
  };
  const up = (event: PointerEvent) => {
    const done = press;
    press = null;
    if (!done || done.id !== event.pointerId) return;
    const travel = Math.hypot(event.clientX - done.x, event.clientY - done.y);
    const opens = Boolean(ghost && done.target && travel <= 10);
    // As the table's links: the middle button, Cmd and Ctrl open the record in a new tab.
    const tab =
      done.button === 1 || event.metaKey || event.ctrlKey || event.shiftKey;
    // A tap that opens its record here keeps its plank inked until the page goes; one that
    // scrolled, or opened a tab, leaves this page as it was (Lens's nit on 9b8743a).
    if (done.touch && done.target && !(opens && !tab)) {
      remark();
      redraw();
    }
    if (!ghost || !done.target || !opens) return;
    const href = `/log/${ghost.numbers.get(done.target.seat)}`;
    if (tab) {
      // No opener, so the tab starts its own session and plays the move (B5.20).
      window.open(href, "_blank", "noopener");
    } else location.assign(href);
  };
  const cancel = () => {
    const had = press?.touch && press.target;
    press = null;
    if (had) {
      remark();
      redraw();
    }
  };
  if (ghost) {
    canvas.addEventListener("pointermove", moved);
    canvas.addEventListener("pointerleave", left);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", cancel);
  }

  // `/`'s press (.crew/sprint/103/contract.md, "The press"): at rest, a primary press and release
  // within PRESS_SLOP px on a lettered merged plank, as the 3D draws it, opens its sprint's page in
  // the Log, as the drawing's own links do with no model. The layer stays out of hit testing, so
  // a finger's drag scrolls the page through it and nothing in it takes a Tab stop: the window
  // hears the pointer, and the canvas takes it only while a mouse is over such a plank, for the
  // hand cursor. A drag or a scroll opens nothing.
  /** The lettered merged planks, seat to sprint, read off the drawing: not the pencil's or the
   * originals'. */
  const lettered = new Map<string, number>();
  if (!crew && !ghost) {
    for (const path of wide.querySelectorAll(
      "path[data-plank][data-sprint]:not([data-pencil])",
    )) {
      lettered.set(
        path.getAttribute("data-plank") ?? "",
        Number(path.getAttribute("data-sprint")),
      );
    }
  }
  let sheetPress: {
    id: number;
    x: number;
    y: number;
    button: number;
    seat: string;
  } | null = null;
  let sheetOver: string | null = null;
  /**
   * The lettered merged plank under a point of the viewport at rest, by its seat: for a press
   * (`exact`) against the hull as drawn, for hover against the coarse one.
   */
  const sheetPick = (x: number, y: number, exact = false): string | null => {
    if (!stage || !loft || !on || !resting() || forced.matches) return null;
    const r = canvas.getBoundingClientRect();
    if (!r.width) return null;
    const [sheet, at] = [on, loft];
    const ours = (seat: string | undefined) =>
      seat && lettered.has(seat) ? seat : null;
    const shown = sheet.ride?.leaders(1, true) ?? [];
    // A led-out number's box is ink over the canvas: it picks its plank first.
    const boxed = shown.find((leader) => {
      const box = sheet.labels
        .find((label) => label.seat === leader.seat)
        ?.span.getBoundingClientRect();
      return Boolean(
        box?.width &&
          x >= box.left &&
          x <= box.right &&
          y >= box.top &&
          y <= box.bottom,
      );
    });
    if (boxed) return ours(boxed.seat);
    // Then a plank under the point decides, lettered or not. A leader runs from its plank across
    // the planks below it to its number under the hull, and its band took presses on their faces:
    // 104's, led out of 1.2 at 390, opened 104 from 2.2's middle (.crew/sprint/104/).
    const within = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    const slot = within ? stage.pick(x - r.left, y - r.top, exact) : null;
    if (slot !== null) return ours(PLANKS[slot]?.id);
    // Off the planks, 4 px round a leader picks its number.
    const led = shown.find((leader) =>
      nearLine(
        at
          .screen(leader.points, 1)
          .map(([px, py]) => [px + r.left, py + r.top] as const),
        x,
        y,
        4,
      ),
    );
    return ours(led?.seat);
  };
  /** The plank under the mouse: the hook, and the canvas takes the pointer for the hand. */
  const sheetHover = (seat: string | null) => {
    if (seat === sheetOver) return;
    sheetOver = seat;
    if (seat) host.dataset.pick = seat;
    else delete host.dataset.pick;
    canvas.style.pointerEvents = seat ? "auto" : "";
    canvas.style.cursor = seat ? "pointer" : "";
  };
  const sheetMoved = (event: PointerEvent) => {
    if (event.pointerType === "touch" || sheetPress) return;
    sheetHover(sheetPick(event.clientX, event.clientY));
  };
  const sheetDown = (event: PointerEvent) => {
    sheetPress = null;
    if ((event.button !== 0 && event.button !== 1) || !event.isPrimary) return;
    // A control that happens to lie over the hull keeps its own press.
    const target = event.target;
    if (target instanceof Element && target.closest(CONTROLS)) return;
    const seat = sheetPick(event.clientX, event.clientY, true);
    if (!seat) return;
    sheetPress = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      button: event.button,
      seat,
    };
  };
  const sheetUp = (event: PointerEvent) => {
    const done = sheetPress;
    sheetPress = null;
    if (!done || done.id !== event.pointerId) return;
    const travel = Math.hypot(event.clientX - done.x, event.clientY - done.y);
    if (travel > PRESS_SLOP) return;
    const n = lettered.get(done.seat);
    const href = `/log/${n}`;
    // As the drawing's links: the middle button, Cmd, Ctrl and Shift open the record in a new tab,
    // and a plain press opens the plank's face in place, by its address, where the page has it
    // (.crew/sprint/119/contract.md, X2), as the walk opens it: the page still, focus on the face,
    // and over an open face in its entry, so one Back still closes (.crew/sprint/120/, rule 5).
    if (done.button === 1 || event.metaKey || event.ctrlKey || event.shiftKey) {
      window.open(href, "_blank", "noopener");
    } else if (document.getElementById(`${n}`)) {
      const open = Boolean(opened());
      show(`${n}`, open, false, true);
      swallow(event, open ? undefined : () => inView(`${n}`));
    } else location.assign(href);
  };
  const sheetCancel = () => {
    sheetPress = null;
  };
  const sheetInputs = [
    ["pointermove", sheetMoved],
    ["pointerdown", sheetDown],
    ["pointerup", sheetUp],
    ["pointercancel", sheetCancel],
  ] as const;
  const sheetListen = (active: boolean) => {
    if (crew || ghost) return;
    for (const [type, handler] of sheetInputs) {
      if (active) addEventListener(type, handler, { passive: true });
      else removeEventListener(type, handler);
    }
    // Not passive: a click on a face's link is the walk's, not the browser's.
    for (const [type, handler] of WALK) {
      if (active) addEventListener(type, handler as EventListener);
      else removeEventListener(type, handler as EventListener);
    }
  };
  sheetListen(true);

  // Hc, the unloft (.crew/sprint/121/contract.md; Iris, direction.md; the hooks, interface.md). In
  // Full from 1024 a face's plank comes out of the ship on one clock, `u` (lib/model/unloft.ts): up
  // at 1/700 a ms as it opens, down at 1/500 as it goes back, turned round where it stands by a
  // reversal. The canvas draws the plank (the flyer), its open seat and the film over the rest; the
  // page's layers (the closed face, its door, the caption, the open face or its note) are Web
  // Animations held at the same `u`, so words and plank can't drift apart. Calm, reduced motion and
  // every width below 1024 fade the words on a clock of FADE_MS instead, the old out by 80 ms and
  // the new in from 120, and the canvas cuts at 100, between them. Off loads none of this, and stays
  // a cut. A walk is a cut. While a face is open its plank lies landed in the column, its seat open
  // and the ship under the film. (The proud cue was cut for the chunk's budget, decision 8.)
  const desk = matchMedia("(width >= 64rem)");
  /** Where on the unloft's clock the landed strake's number starts to come in (`run`). */
  const STRAKE_IN = 0.85;
  const full = () =>
    document.querySelector("[data-motion]")?.getAttribute("data-mode") ===
    "full";
  const seatOf = (n: string | null) =>
    [...lettered].find(([, m]) => `${m}` === n)?.[0] ?? "";
  type Board = ReturnType<typeof boardOf> & { slot: number };
  const boards = new Map<string, Board>();
  const boardAt = (seat: string) => {
    const found = boards.get(seat) ?? {
      ...boardOf(pieceAt(seat), PHONE.rows),
      slot: PLANKS.findIndex((plank) => plank.id === seat),
    };
    boards.set(seat, found);
    return found;
  };
  type Out = {
    n: string;
    seat: string;
    face: HTMLElement;
    /** The clock, 0 on its seat to 1 laid; which way it runs, and from when. */
    u: number;
    dir: number;
    at: number;
    /**
     * Calm's or a narrow window's fade, on FADE_MS, rather than the unloft: as the mode and the
     * width stand when each motion starts (`run`), never when the record was made.
     */
    fade?: boolean;
    /** Its middle laid in the column, in the canvas's CSS px, and the column's px a hull unit. */
    to?: readonly [number, number, number] | null;
    layers: Animation[];
    /** The hull's numbers it can fly over, read once a motion. */
    under?: ReturnType<typeof underAt>;
  };
  let out: Out | null = null;
  /** A press the week's moment holds, to play once it ends (check 6). */
  let waiting: (() => void) | null = null;
  let gliding = 0;
  /** The page draws itself: the context is lost, or forced colours show the 2D drawing. */
  const still = () => blank || forced.matches;
  /** The model is off its rest, or the week's moment plays: a press waits (check 6). */
  const busy = () => !still() && (!resting() || momentState !== "done");
  /**
   * Any motion ends where its address has gone, a cut: landed if its face is `face`, else home. In
   * a replace's popstate `:target` is still the face being left, so `faceMoved` passes the new one
   * (.crew/sprint/121/states.md, F15).
   */
  const endOut = (face = opened()) => {
    cancelAnimationFrame(gliding);
    gliding = 0;
    hook();
    fading(out, false);
    out = out && face === out.face ? { ...out, u: 1, dir: 0 } : null;
  };
  const newOut = (n: string, face: HTMLElement, u = 0): Out => ({
    n,
    seat: seatOf(n),
    face,
    u,
    dir: 0,
    at: 0,
    layers: [],
  });
  /** The flyer, its open seat and the film, as the next draw shows them. */
  const lifted = () => {
    const o = out;
    // A face with no seat to fly from (the pencil's own, merge-lag) lies open under the film all the
    // same, Hb1's 0.55 (decision 14); so does a seated one the replay holds unlanded. Only at rest:
    // over the loft the page's veil is the film (.crew/sprint/121/states.md, F1).
    if (!o || !desk.matches || blank) {
      return stage?.unloft(
        null,
        desk.matches && resting() && opened() ? 0.55 : 0,
      );
    }
    const board = boardAt(o.seat);
    // Where it lands (direction.md 1): the closed face's strake, hidden since sprint 124 where the
    // band's form lands a plank (.crew/sprint/124/direction.md), its left edge the landing's and its
    // middle on the landing's centre line, at that strake's scale.
    const svg = host.parentElement?.querySelector<SVGSVGElement>(
      ":scope > [data-plan] > .face svg",
    );
    const at = svg?.getBoundingClientRect();
    const across = svg?.viewBox.baseVal.width;
    if (o.to === undefined && at && across) {
      const c = canvas.getBoundingClientRect();
      const [a, b0, b1] = board.box;
      const scale = at.width / across;
      o.to = [
        at.left - c.left - a * scale,
        at.top + at.height / 2 - c.top - ((b0 + b1) / 2) * scale,
        scale,
      ];
    }
    // Calm's canvas cuts half way, between the words going and coming.
    const u = o.fade ? Math.round(o.u) : o.u;
    const pose = unloftAt(u);
    stage?.unloft(
      o.to && u
        ? {
            ...board,
            ...pose,
            to: o.to,
            rise: 8 * (loft?.at(1).pose.s ?? 1) * pose.lift,
          }
        : null,
      pose.film,
    );
  };
  /** The hooks Probe reads (interface.md): the motion running now and its plank, or none. */
  const hook = (kind = "", n = "") => {
    if (kind) Object.assign(host.dataset, { unloft: kind, unloftN: n });
    else {
      delete host.dataset.unloft;
      delete host.dataset.unloftN;
    }
  };
  /**
   * A face going keeps its look, inert, while its words go (app/globals.css, `data-fading`); its
   * layers and the numbers it hid come back as the page has them.
   */
  const fading = (o: Out | null, on: boolean) => {
    if (!o) return;
    o.face.inert = on;
    o.face.toggleAttribute("data-fading", on);
    if (on) return;
    for (const layer of o.layers) layer.cancel();
    for (const { span } of o.under ?? []) span.style.visibility = "";
    o.layers = [];
    o.under = undefined;
  };
  /**
   * Runs `o`'s clock up or down from now, with its hook and the page's layers held at it: the
   * closed face's form, its door (and the door's ring), the caption and the title go as the open
   * face, or its note, comes (direction.md 1 and 6). In Full the shown plank's words hold, and since sprint 124
   * its face shows no strake to go. Below 1024, the face alone.
   */
  const run = (o: Out, dir: number) => {
    o.dir = dir;
    o.at = performance.now();
    // Full to Calm (`settle`, no remount) or a window across 1024 with a face open: the close goes
    // as the mode and width now say (Lens on 686cf26; .crew/sprint/121/states.md, M1 to M4).
    o.fade = !full() || !desk.matches;
    hook(o.fade ? "fade" : dir > 0 ? "out" : "home", o.n);
    const page = host.parentElement;
    const closed = page?.querySelector(":scope > [data-plan] > .face");
    // The face's own plank by its hook: its number left it for the title (sprint 132, VA8).
    const own = !o.fade && closed?.getAttribute("data-plank-n") === o.n;
    const [gone, come] = o.fade ? [0.4, 0.6] : [0.171, 0.771];
    o.under ??= on ? underAt(on.labels) : [];
    // Laid afresh at the clock's `u` in this task, so a reversal's layers take the new `fade` too.
    for (const layer of o.layers) layer.cancel();
    type Layer = [Element | null | undefined, number, string?];
    const layers: Layer[] = desk.matches
      ? [
          [own ? null : closed?.querySelector(".face-full"), 1],
          [page?.querySelector(":scope > .open-faces > .door-line"), 1],
          [page?.querySelector(":scope > .band-key > .band-caption"), 1],
          // The title, whose place the open face takes from 1024 (sprint 132), goes with them.
          [page?.querySelector(":scope > .title-block .title-line"), 1],
          [own ? o.face.lastElementChild : o.face, 0],
          // The landed strake's number, the face's ::after, by its --strake-n on the face, which
          // is there from the press, where the ::after isn't yet: it comes in with the words, on
          // the clock's last STRAKE_IN, so a put-back takes it first, gone by 75 ms where the words
          // take 114 (sprint 125; La's decision 8, Iris's amendments in direction.md 5).
          [o.face, 0, "--strake-n"],
        ]
      : [
          [o.face, 0],
          // Below 768 the strip and the since line, which the face covers, go first and come back
          // last, so no frame shows their words and the face's at once (.crew/sprint/127/
          // direction.md, "The rider"); the door's cue, gone under the face, comes back with its
          // strip line (Iris on 6f0d63b).
          ...[
            ...((sheet === sheets.narrow &&
              page?.querySelectorAll(
                ":scope>.title-block :is([data-plank-strip],[data-since],.face-door)",
              )) ||
              []),
          ].map((element): Layer => [element, 1]),
        ];
    o.layers = layers.flatMap(([element, going, property = "opacity"]) => {
      if (!(element instanceof Element)) return [];
      const strake = property !== "opacity";
      const layer = element.animate(
        [
          { [property]: going },
          {
            [property]: 0,
            offset: strake && !o.fade ? STRAKE_IN : going ? gone : come,
          },
          { [property]: 1 - going },
        ].map((frame) =>
          strake ? frame : { ...frame, visibility: "visible" },
        ),
        { duration: o.fade ? FADE_MS : OUT_MS, fill: "both" },
      );
      // Held where the clock stands, from the press's own task: a put-back starts at 1.
      layer.pause();
      layer.currentTime = o.u * (o.fade ? FADE_MS : OUT_MS);
      return [layer];
    });
    gliding ||= requestAnimationFrame(glide);
  };
  /**
   * A frame of the clock's motion, drawn in its own task (a press's task only sets its hooks, for
   * INP). The hull's numbers under the flyer hide, a cut, by the replay's rule (direction.md 1,
   * must 3). The end pose ends its hook and its layers: landed, the clock still; home, its seat
   * closed.
   */
  function glide(now: number) {
    gliding = 0;
    const o = out;
    if (!alive || !resting() || !o?.dir) return;
    o.u = clamp(
      o.u +
        (o.dir * Math.max(0, now - o.at)) /
          (o.fade ? FADE_MS : o.dir > 0 ? OUT_MS : HOME_MS),
    );
    o.at = now;
    for (const layer of o.layers) {
      layer.currentTime = o.u * (o.fade ? FADE_MS : OUT_MS);
    }
    // Ended only at the end it runs to: a frame stamped before the press's task, as rAF's can be
    // when the press is handled in the frame it draws, has moved it nowhere, and once read u 0 as
    // home, which dropped a phone's fade and its cut (.crew/sprint/127/states.md).
    const more = o.dir > 0 ? o.u < 1 : o.u > 0;
    if (!more) {
      o.dir = 0;
      hook();
      fading(o, false);
      if (o.u) cut(o.face);
      else out = null;
    }
    draw(1);
    const shape = stage?.outline() ?? [];
    for (const { span, seat, x, y } of more ? (o.under ?? []) : []) {
      span.style.visibility =
        seat !== o.seat && inside(shape, x, y) ? "hidden" : "";
    }
    if (more) gliding = requestAnimationFrame(glide);
  }
  /**
   * Below 768, where the drawing follows the band's scroll, the end of its range that frames
   * face `n`'s seat (interface.md, "A face's cut"), as `[data-pan]`'s scrollLeft: none where there's
   * no such seat, or where its 2D plank, butt to butt, lies 8 px or more inside each edge of the
   * band as it stands (.crew/sprint/127/direction.md, "Where the walk is seen"). A bow frame runs
   * right to left, its range −R to 0. Without scroll timelines the band never moves by script,
   * since the drawing wouldn't follow (check 5).
   */
  const endOf = (n: string | null | undefined) => {
    const seat = seatOf(n ?? null);
    const pan = document.querySelector("[data-pan]");
    const plank = narrow
      ?.querySelector(`path[data-plank="${seat}"]`)
      ?.getBoundingClientRect();
    const band = pan?.getBoundingClientRect();
    // None in a short window too, where the scroller is `display: contents` and has no range.
    const range = pan ? pan.scrollWidth - pan.clientWidth : 0;
    if (
      !pan ||
      !plank?.width ||
      !band ||
      range < 1 ||
      sheet !== sheets.narrow ||
      !CSS.supports("(timeline-scope:--pan) and (animation-timeline:--pan)") ||
      (plank.left >= band.left + 8 && plank.right <= band.right - 8)
    )
      return null;
    const stern = getComputedStyle(pan).direction === "rtl" ? -range : 0;
    return {
      pan,
      from: pan.scrollLeft,
      to: frameEnd(seat) === "bow" ? stern + range : stern,
      range,
    };
  };
  /**
   * Below 768 a face's open cuts the band to its seat's end where it isn't in view, on a frame the
   * face covers it whole, with no pan; each step cuts again, and the band stays there once it
   * closes (.crew/sprint/126/contract.md, check 5; .crew/sprint/127/direction.md, check 7). A face
   * that fades in cuts on its last frame (`glide`), so Calm's press never shows the jump.
   */
  const cut = (face: Element | null) => {
    const end = endOf(face?.getAttribute("data-open-face"));
    if (end) end.pan.scrollLeft = end.to;
  };
  /**
   * The walk (.crew/sprint/127/direction.md, "The walk"): below 768 in Full at rest, the door's
   * press from the closed page, while D's plank isn't wholly in view, scrolls the band itself to
   * the end that frames it, a dolly of 200 + 200 d / R ms on smoothstep, d of its range R to go.
   * The drawing and the canvas follow that one scroll on the scroll timeline, so they keep
   * register and the model draws nothing. The face opens by its address on the frame it lands.
   * Until then nothing is open, so the strip, the since line and Back are as at rest. A press, a
   * wheel, a key but Enter, or a Back or Forward stops it where it stands with nothing open (a
   * tap's click then walks again from there); a change of width opens the face at once, cut as any
   * open is. A press whose click comes while it runs (Enter's) is its own: swallowed, so the band
   * goes on at speed rather than walking again from rest (Iris, 127's retro).
   */
  const idle = () => {};
  let unwalk = idle;
  const walk = (n: string, opens: () => void) => {
    if (unwalk !== idle) return true;
    const end = full() && stage && !still() && !busy() && endOf(n);
    if (!end) return false;
    const { pan, from, to, range } = end;
    // On the page's clock, from the press, as rAF's runs (a test's clock moves both, never an
    // event's own stamp).
    const [width, start] = [innerWidth, performance.now()];
    const time = 200 + (200 * Math.abs(to - from)) / range;
    let frame = requestAnimationFrame(function step(now) {
      const u = clamp((now - start) / time);
      // At least a pixel from the first frame drawn, which the band's whole-pixel scroll would
      // otherwise round away for 15 ms or so: under way by the frame after the press (check 2).
      const d = Math.abs(to - from) * smoothstep(0, 1, u);
      pan.scrollLeft = from + Math.sign(to - from) * Math.max(1, d);
      // Landed on the frame the scroll reads its end, so the address goes with it (check 5).
      if (Math.abs(to - from) - d < 0.5) {
        unwalk();
        pan.scrollLeft = to;
        opens();
      } else frame = requestAnimationFrame(step);
    });
    const halt = (event: Event) => {
      const resized = event.type === "resize";
      if (
        resized
          ? innerWidth === width
          : (event as KeyboardEvent).key === "Enter"
      )
        return;
      unwalk();
      if (resized) opens();
    };
    unwalk = () => {
      unwalk = idle;
      cancelAnimationFrame(frame);
      for (const type of WALK_STOPS) removeEventListener(type, halt, true);
    };
    for (const type of WALK_STOPS)
      addEventListener(type, halt, { capture: true, passive: true });
    return true;
  };
  /** A face opens, closes or is walked to: `popped`, at the address's every move. */
  const faceMoved = (
    from: Element | null,
    to: Element | null,
    press: boolean,
  ) => {
    // A face's id is its plank's number (components/open-faces.tsx).
    facing = to?.id ?? null;
    // With no canvas to move, or the model off its rest, a move is a cut: the rest lands an open
    // face (`release`), and a held press waits for it (Lens on ac96fa8).
    if (!stage || still() || busy()) {
      endOut(to);
      cut(to);
      return;
    }
    const n = to?.getAttribute("data-open-face") ?? "";
    const o = out;
    if (to instanceof HTMLElement && seatOf(n)) {
      fading(o, false);
      // Pressed again on its way home: the clock turns up where it stands, its layers laid again at
      // its `u` in this task.
      if (o?.n === n && o.dir < 0 && !from) return run(o, 1);
      // A walk, and a Back or Forward that reopens a face, are cuts (direction.md 5 and 6): the
      // new plank lies landed, the old one home at once. Only the walk's own opens move.
      out = newOut(n, to, from || !press ? 1 : 0);
      if (out.u < 1) return run(out, 1);
      hook();
      cut(to);
      return draw(1);
    }
    // A face with no seat opens as a cut under the film, and the put-back is only for an address
    // that leaves every face (Lens on eef0204, decision 14). Its film follows `:target`, which
    // moves after this popstate: drawn the next frame.
    if (to) {
      fading(o, false);
      out = null;
      hook();
      return requestAnimationFrame(() => draw(1));
    }
    const was = from?.getAttribute("data-open-face") ?? "";
    const back =
      o?.n === was
        ? o
        : from instanceof HTMLElement && seatOf(was)
          ? newOut(was, from, 1)
          : null;
    // Closing a face with no seat lifts its film, the next frame.
    if (!back) return requestAnimationFrame(() => draw(1));
    out = back;
    fading(back, true);
    run(back, -1);
  };
  /**
   * The moment has ended, or the model has come to rest: a held press plays, and a landing on
   * `/#N` lies landed, a cut (direction.md 6).
   */
  const release = () => {
    if (crew || ghost || busy()) return;
    const press = waiting;
    waiting = null;
    press?.();
    const face = opened();
    const n = face?.getAttribute("data-open-face") ?? "";
    if (!out && face instanceof HTMLElement && seatOf(n)) {
      out = newOut(n, face, 1);
      draw(1);
    }
  };
  if (!crew && !ghost) {
    unlofts = {
      // Only where the press would unloft: below 1024 nothing in the canvas answers a face, so it
      // opens at once, a cut until the rest lands it (states.md, P3; X5's Z3 at 390).
      busy: () => desk.matches && busy(),
      hold: (press) => {
        waiting = press;
      },
      moved: faceMoved,
      walk,
    };
    // A landing on a face, or a mount under one (a mode's change), cuts as its open would have.
    cut(opened());
  }
  const sized = new ResizeObserver(refit);
  for (const element of [wide, narrow, host, crew, theseusDrawing]) {
    if (element) sized.observe(element);
  }
  if (theseusDrawing) seen.observe(theseusDrawing);
  addEventListener("resize", refit);
  scheme.addEventListener("change", recolour);
  forced.addEventListener("change", unforced);
  document.addEventListener("visibilitychange", shown);

  // The press (.crew/sprint/55/contract.md; Iris's calls, press-iris.md): Forge's controller
  // (lib/model/yard.ts) takes the Log's step links and keys, and asks this for one plank's move
  // between two steps. Full flies it in beats, Calm fades it, and a jump, an unseen page or a model
  // not yet drawn takes the step at once. The scene is the truth for the canvas; the drawings,
  // swapped once the plank lands, are the truth for the numbers, and at rest for both.
  /** The merged sprints, ascending: the steps the controller indexes. */
  let steps: readonly number[] = [];
  /** The step the hulls show at rest, read off the drawings or flown to. */
  let showing: Step | null = null;
  /** A step the controller asked for while a plank still moved: it plays once that one is home. */
  type Next = {
    from: number;
    to: number;
    pace: number | undefined;
    /** When it was asked for: its plank keeps to the pace from then. */
    asked: number;
    done: () => void;
  };
  /** The press in progress: its plan, which way it plays, and how it ends. */
  let pressing: {
    plan: Plan;
    back: boolean;
    /** The later of its two steps, as the controller indexes them. */
    hi: number;
    to: Step;
    /** When its clock started; NaN until its first frame, for a riffle's step (`begin`). */
    begin: number;
    /** The press's own length in ms, its beats' clock. */
    length: number;
    /**
     * The part of the press it plays, in ms of it played forward (all of it, or a quick step's
     * knock), and the ms it plays that part in: a riffle's step plays it faster.
     */
    window: [number, number];
    span: number;
    /** It draws the carry: a quick step's knock or lift alone doesn't, nor solves its arc. */
    carries: boolean;
    /** It lands with the record's marks: Yc's press and a riffle's stop; a paced step doesn't. */
    marks: boolean;
    /** The beat drawn last, in ms into the press played forward. */
    at: number;
    done: () => void;
    /** The step asked for behind it, while it hurries home. */
    next: Next | null;
    /** The leaving number on steps 24 to 51: a card plank's, riding it and fading with it. */
    rider: { span: HTMLElement; x: string; y: string; clone: boolean } | null;
    /** Scroll lands it only from its first frame: the words' swap may scroll the page itself. */
    scrolls: boolean;
    /** The numbers the flying plank can pass over: their middles on the canvas, and if hidden. */
    under: { span: HTMLElement; x: number; y: number; hidden: boolean }[];
  } | null = null;

  /** Whether (x, y) is inside a polygon (even-odd). */
  const inside = (shape: readonly [number, number][], x: number, y: number) => {
    let found = false;
    for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
      const [xi = 0, yi = 0] = shape[i] ?? [];
      const [xj = 0, yj = 0] = shape[j] ?? [];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
        found = !found;
      }
    }
    return found;
  };

  /**
   * The numbers a press's flight can hide, both drawings' but its seat's and the one riding it:
   * each one's middle on the canvas, read once at the start, since at rest no number moves.
   */
  const underFlight = (rider: HTMLElement | undefined) => {
    const r = canvas.getBoundingClientRect();
    return [...(ghost?.labels ?? []), ...(theseus?.labels ?? [])]
      .map(({ span }) => ({ span, box: span.getBoundingClientRect() }))
      .filter(
        ({ span, box }) =>
          span !== rider && box.width > 0 && span.style.visibility !== "hidden",
      )
      .map(({ span, box }) => ({
        span,
        x: box.left + box.width / 2 - r.left,
        y: box.top + box.height / 2 - r.top,
        hidden: false,
      }));
  };

  /**
   * A number whose middle is inside the flying plank's outline is under it, and hidden, a hard cut
   * as occlusion is (Iris, section 7): the numbers paint above the canvas.
   */
  const occlude = () => {
    const p = pressing;
    if (!p || !ships) return;
    const shape = ships.over();
    for (const each of p.under) {
      const under = Boolean(shape && inside(shape, each.x, each.y));
      if (under === each.hidden) continue;
      each.hidden = under;
      each.span.style.visibility = under ? "hidden" : "";
    }
  };

  /** The step the drawings show: the Theseus's seated planks, the ghost's seats, the record's. */
  const readStep = (): Step => ({
    seated: theseus?.hull.seats ?? new Set(),
    ghost: ghost?.hull.seats ?? new Set(),
    current: ghost?.current,
  });
  const sameStep = (a: Step | null, b: Step) =>
    Boolean(a) &&
    a?.current === b.current &&
    [...PLANKS].every(
      ({ id }) =>
        a?.seated.has(id) === b.seated.has(id) &&
        a?.ghost.has(id) === b.ghost.has(id),
    );

  /**
   * Frames left in which a scroll is the page's own: the controller swaps the step's words, and
   * scroll anchoring may then move the page, its scroll event a frame after the layout.
   */
  let quiet = 0;
  const reworded = ghost
    ? new MutationObserver((records) => {
        const words = records.some((record) => {
          const at =
            record.target instanceof Element
              ? record.target
              : record.target.parentElement;
          return !at?.closest("[data-ghost], [data-theseus], [data-model]");
        });
        if (words) quiet = 2;
      })
    : null;
  if (host.parentElement) {
    reworded?.observe(host.parentElement, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  }

  /**
   * Any input lands a moving plank at once (the contract; Iris, section 6), but a held key's
   * repeats: they are the press that started it, still down, and a held ← or → riffles
   * (.crew/sprint/56/contract.md), its repeats every 30 ms or so, which would cut each step short.
   */
  const pressInput = (event: Event) => {
    if (event.type === "scroll" && (!pressing?.scrolls || quiet > 0)) return;
    if (event instanceof KeyboardEvent && event.repeat) return;
    // Escape ends a riffle anywhere (the contract, point 4): it lands with the marks, one frame.
    finish(true, event instanceof KeyboardEvent && event.key === "Escape");
  };
  const pressListen = (active: boolean) => {
    for (const type of INPUTS) {
      if (active) {
        addEventListener(type, pressInput, { capture: true, passive: true });
      } else removeEventListener(type, pressInput, { capture: true });
    }
  };

  /**
   * The numbers at the press's seat that leave at its start (Iris, section 6): the Theseus's, and
   * the ghost's where the press changes the ghost (steps 1 to 23); from 24 its number stays.
   */
  const atSeat = (plan: Plan) =>
    [
      ...(plan.lo.ghost.has(plan.seat) === plan.hi.ghost.has(plan.seat)
        ? []
        : (ghost?.labels ?? [])),
      ...(theseus?.labels ?? []),
    ]
      .filter((label) => label.seat === plan.seat)
      .map((label) => label.span);

  /**
   * The numbers a step back brought home, copies in the drawing until the step's own drawing
   * replaces it; a riffle back with its pages late leaves one a step.
   */
  const clones = new Set<HTMLElement>();

  /**
   * Torn down before the step's page came (Lens's nit on Yc): the drawings are the page again, the
   * step before's, so every number the presses hid or faded is back and their copies go. Their
   * places are the drawing's own once `unpick` clears the offsets.
   */
  const unhide = () => {
    for (const clone of clones) clone.remove();
    clones.clear();
    for (const { span } of [
      ...(ghost?.labels ?? []),
      ...(theseus?.labels ?? []),
    ]) {
      span.style.removeProperty("visibility");
      span.style.removeProperty("opacity");
    }
  };

  /**
   * The press's numbers: every one at its seat hidden, but on steps 24 to 51 the card plank's that
   * leaves, which rides it and fades (Iris, section 1). Played back, that number is the plank's
   * coming home, which the drawing doesn't hold yet: a copy of the seat's span, renumbered.
   */
  const hideNumbers = (plan: Plan, back: boolean, hi: number) => {
    const own = theseus?.labels.find((label) => label.seat === plan.seat)?.span;
    for (const span of atSeat(plan)) span.style.visibility = "hidden";
    // The plank that leaves forward is the step before's: an original has no number.
    const holder = steps[hi - ORDER.length];
    if (!own || !plan.lo.seated.has(plan.seat) || holder === undefined) {
      return null;
    }
    const span = back ? (own.cloneNode(true) as HTMLElement) : own;
    if (back) {
      span.textContent = String(holder);
      own.after(span);
      clones.add(span);
    }
    span.style.visibility = "";
    return {
      span,
      x: own.style.getPropertyValue("--ghost-x"),
      y: own.style.getPropertyValue("--ghost-y"),
      clone: back,
    };
  };

  /**
   * The leaving number at the press's beat `ms` (played forward): riding its plank's lift and
   * fading with it in Full, fading in place in Calm, gone once the new plank is in.
   */
  function ride(ms = pressing?.at ?? 0) {
    const p = pressing;
    const rider = p?.rider;
    if (!p || !rider || !ships) return;
    const { style } = rider.span;
    const shift = (base: string, by: number) =>
      `${(Number.parseFloat(base) || 0) + by}px`;
    const flown = p.plan.kind === "fade" ? null : ships.flown();
    style.setProperty("--ghost-x", shift(rider.x, flown?.dx ?? 0));
    style.setProperty("--ghost-y", shift(rider.y, flown?.dy ?? 0));
    const alpha =
      ms <= 0
        ? 1
        : ms >= p.length
          ? 0
          : p.plan.kind === "fade"
            ? 1 - ms / p.length
            : (flown?.alpha ?? 0);
    style.opacity = String(alpha);
  }

  /** One frame of the press at `ms` into it played forward. */
  const pressFrame = (ms: number) => {
    if (!pressing || !ships) return;
    pressing.at = ms;
    ships.beat(ms);
    drawShips(1);
    occlude();
  };

  /**
   * The step's seat and kind on the layer, the one hook for checks and CSS: set when a step starts,
   * which for a step asked for during a hurry is when it was asked, so its pace is kept to the
   * controller's clock; written only on a change, since every write is a record to an observer.
   */
  const tag = (hi: number) => {
    const seat = ORDER[hi % ORDER.length] ?? "";
    const kind = open === "settled" ? "fade" : "fly";
    if (host.dataset.press !== seat) host.dataset.press = seat;
    if (host.dataset.pressKind !== kind) host.dataset.pressKind = kind;
  };
  const untag = () => {
    delete host.dataset.press;
    delete host.dataset.pressKind;
  };

  /**
   * The marks a riffle's paced steps left off: an unpaced landing brings them back, or `land` when
   * the riffle ends between steps (Iris, riffle-iris.md, section 2, "Marks and copper").
   */
  let unmarked = false;

  /**
   * Lands the press at its end: the step's frame, drawn once, or left for the next redraw when
   * nobody can see it (`draw` false, or a hidden page); a cold load's frame, but for a riffle's
   * paced step, whose marks wait for the stop. Then its `go` resolves. Returns the step asked for
   * behind it, if any.
   */
  function landing(draw: boolean): Next | null {
    const p = pressing;
    if (!p || !ships) return null;
    cancelAnimationFrame(raf);
    raf = 0;
    pressListen(false);
    const end = p.back ? 0 : p.length;
    p.at = end;
    ships.beat(end, true, p.marks);
    // The frame is the step's at the cap, as a still frame is (`rest`).
    if (ratio < cap) step(cap);
    if (draw && !document.hidden && near()) {
      pending = false;
      drawShips(1);
    } else pending = true;
    pressing = null;
    ships.press(null);
    ships.show(p.to, p.marks);
    unmarked = !p.marks;
    showing = p.to;
    if (p.rider && !p.rider.clone) p.rider.span.style.opacity = "0";
    for (const each of p.under) {
      if (each.hidden) each.span.style.visibility = "";
    }
    // A step asked for behind it has started already: its seat stays on the layer.
    if (!p.next) untag();
    p.done();
    return p.next;
  }

  /**
   * Lands the press at once (`land`, any input, a hidden page, a teardown), and a step asked for
   * behind it with it, whose plank never left: one frame, the last step's. With `mark`, the riffle
   * has ended (`land`), and the step lands with the record's marks whatever its pace. Idempotent,
   * and nothing at rest.
   */
  function finish(draw = true, mark = false) {
    if (pressing && mark) pressing.marks = true;
    const next = landing(draw && !pressing?.next);
    if (!next) return;
    play(next.from, next.to, next.pace, 0, next.done);
    if (pressing && mark) pressing.marks = true;
    landing(draw);
  }

  const pressTick = (now: number) => {
    raf = 0;
    const p = pressing;
    if (!p || !alive) return;
    // From its first frame a scroll lands it too, but for a scroll the words' swap made.
    p.scrolls = true;
    if (quiet > 0) quiet--;
    if (Number.isNaN(p.begin)) p.begin = now;
    const t = Math.max(0, now - p.begin);
    if (t >= p.span) {
      // Home: its frame now, and the step asked for behind it from the next frame.
      const next = landing(true);
      if (next) {
        play(next.from, next.to, next.pace, now - next.asked, next.done);
      }
      return;
    }
    // The loft's quality rule: three frames over 22 ms step the ratio down a rung; at 1, six over
    // 33.4 ms land the plank, the frame then still.
    const interval = now - last;
    last = now;
    slow = interval > SLOW_MS ? slow + 1 : 0;
    stall = interval > STALL_MS ? stall + 1 : 0;
    if (ratio > 1 && slow >= 3) {
      slow = 0;
      stall = 0;
      step(below(ratio));
      if (loft && theseusLoft) {
        ships?.press(p.plan, { theseus: theseusLoft, ghost: loft }, p.carries);
      }
    } else if (ratio <= 1 && stall >= 6) {
      finish(false);
      return rest("still");
    }
    // The part it plays, on its own clock: a riffle's step plays the press's frames faster.
    const [a, b] = p.window;
    const u = t / p.span;
    pressFrame(p.back ? b - (b - a) * u : a + (b - a) * u);
    raf = requestAnimationFrame(pressTick);
  };

  /**
   * A step asked for while a plank still moves, a riffle's, whose clock doesn't wait: the plank
   * hurries home, the rest of its beats in at most HURRY ms on a faster clock, never a jump from
   * mid-air (Iris, section 2, "The first plank hurries"); the step plays once it is home.
   */
  const hurry = (p: NonNullable<typeof pressing>, next: Next) => {
    const [a, b] = p.window;
    const left = p.back ? p.at - a : b - p.at;
    const rate = (b - a) / p.span;
    p.window = p.back ? [a, p.at] : [p.at, b];
    p.span = Math.max(1, Math.min(HURRY, rate > 0 ? left / rate : 0));
    p.begin = next.asked;
    p.next = next;
    // It is the riffle's first page now: the marks stay off until the stop (Iris, section 2).
    p.marks = false;
    tag(Math.max(next.from, next.to));
  };

  /**
   * One step's move from `from` to `to`, `hurried` ms after the controller asked for it; `done`
   * once its plank has landed, or at once for a jump, a page nobody sees, or hulls not yet drawn.
   * With `pace`, a riffle's step (Iris, riffle-iris.md, section 2): from KNOCK_PACE up it flies,
   * Yc's press fitted into PACE_FILL of the pace (leaving STILL at least) less the hurry before
   * it, never slower than the press; below, its knock alone in KNOCK_DRIVE ms; Calm's fade keeps
   * its 240 ms inside 400.
   * Without, Yc's press, whole.
   */
  function play(
    from: number,
    to: number,
    pace: number | undefined,
    hurried: number,
    done: () => void,
  ) {
    const target = stepAt(to);
    // Not drawn yet: frame 1 reads the drawing the controller swaps in once this resolves.
    if (
      !alive ||
      !ships ||
      !built ||
      blank ||
      !state ||
      !loft ||
      !theseusLoft ||
      !fit
    ) {
      untag();
      return done();
    }
    // A moving loft lands first: play starts only from rest (B3.1).
    if (moving()) rest("settled");
    showing = target;
    // A jump, or a page nobody sees: the step at once, drawn when it can be seen.
    if (Math.abs(to - from) !== 1 || document.hidden || !near()) {
      untag();
      ships.show(target);
      unmarked = false;
      redraw();
      return done();
    }
    const hi = Math.max(from, to);
    const back = to < from;
    const plan: Plan = {
      seat: ORDER[hi % ORDER.length] ?? "",
      lo: stepAt(hi - 1),
      hi: stepAt(hi),
      kind: open === "settled" ? "fade" : hi < ORDER.length ? "carry" : "crew",
      narrow: sheet === sheets.narrow,
      drawing: fit.drawing,
    };
    // Hover is off, and the record's marks leave both ships, at the press's start: its first
    // frame draws that, so nothing is drawn now.
    hovered = null;
    press = null;
    delete host.dataset.pick;
    canvas.style.cursor = "";
    const quick =
      pace !== undefined && plan.kind !== "fade" && pace < KNOCK_PACE;
    ships.press(plan, { theseus: theseusLoft, ghost: loft }, !quick);
    tag(hi);
    const length = ships.length(plan);
    const window: [number, number] = quick
      ? knockWindow(plan.kind, plan.narrow, back)
      : [0, length];
    const span =
      pace === undefined
        ? length
        : quick
          ? KNOCK_DRIVE
          : Math.max(
              KNOCK_DRIVE,
              Math.min(length, Math.round(pace * PACE_FILL), pace - STILL) -
                hurried,
            );
    const now = performance.now();
    pressing = {
      plan,
      back,
      hi,
      to: target,
      // A quick step's clock starts on its first frame, so its cut to the knock is seen whole.
      begin: quick ? Number.NaN : now,
      length,
      window,
      span,
      carries: !quick,
      marks: pace === undefined,
      at: back ? window[1] : window[0],
      done,
      next: null,
      rider: null,
      scrolls: false,
      under: [],
    };
    const p = pressing;
    p.rider = hideNumbers(plan, back, hi);
    p.under = underFlight(p.rider?.span);
    last = now;
    slow = 0;
    stall = 0;
    pressListen(true);
    raf = requestAnimationFrame(pressTick);
  }

  /**
   * The controller's press (lib/model/yard.ts): `go` moves the hulls from one step to the next,
   * `land` lands a moving plank at once. A `go` while a plank still moves (a riffle's step, on
   * its own clock) hurries that plank home first; an input has already landed it (`pressInput`).
   */
  const makePress: MakePress = (list) => {
    steps = list;
    return {
      go: (from: number, to: number, pace?: number) =>
        new Promise<void>((done) => {
          // Two steps asked for within one hurry: the waiting one lands at once with the moving.
          if (pressing?.next) finish();
          const p = pressing;
          if (p && alive && Math.abs(to - from) === 1) {
            hurry(p, { from, to, pace, asked: performance.now(), done });
            return;
          }
          finish();
          play(from, to, pace, 0, done);
        }),
      land() {
        if (pressing) return finish(true, true);
        // The riffle ended between its steps: the record's marks come back, one frame.
        if (!unmarked || !ships || !showing) return;
        unmarked = false;
        ships.show(showing);
        redraw();
      },
    };
  };

  /**
   * The controller swapped a drawing's markup for the step's (lib/model/yard.ts): read both again.
   * Their numbers are new nodes, placed on the hulls before the next paint. At rest, a drawing that
   * shows another step than the hulls do (a slow page, a jump) is the truth, and draws a frame.
   */
  const swapped = () => {
    if (!alive || !ghost) return;
    const g = plan?.querySelector(".plan-ghost");
    const t = shipyard?.querySelector(".plan-theseus");
    if (!g || !t || (g === wide && t === theseusDrawing)) return;
    const before = leadsNow();
    for (const old of [wide, theseusDrawing]) {
      if (old) {
        sized.unobserve(old);
        seen.unobserve(old);
      }
    }
    numbers?.clear();
    theseusNumbers?.clear();
    // The copies left with the drawing they were in.
    clones.clear();
    wide = g;
    narrow = g;
    theseusDrawing = t;
    sheets.wide.drawing = g;
    sheets.narrow.drawing = g;
    for (const element of [g, t]) {
      sized.observe(element);
      seen.observe(element);
    }
    ghost = readGhost(g);
    theseus = readGhost(t);
    numbers = riders(ghost);
    theseusNumbers = riders(theseus);
    if (pressing) {
      // Mid-press, the drawing is the step the plank left, as at the press's start: a riffle's
      // step after a hurry starts before the last one's drawing comes. Its numbers stand on the
      // hulls as at rest, its seat's leave or ride the plank, and the leaders follow them.
      const p = pressing;
      placeNumbers(1);
      led = "";
      p.rider = hideNumbers(p.plan, p.back, p.hi);
      p.under = underFlight(p.rider?.span);
      ride();
      occlude();
      return;
    }
    if (!ships) return;
    const drawn = readStep();
    const changed = !sameStep(showing, drawn) || before !== leadsNow();
    showing = drawn;
    if (changed) {
      ships.show(drawn, !unmarked);
      led = "";
    }
    if (!state) return;
    if (changed) redraw();
    else placeNumbers(1);
  };
  /** Both ships' leaders at rest, as text, so a swap that keeps them draws no frame. */
  function leadsNow() {
    const shown = matchMedia(THREE_VIEWS).matches;
    return [numbers, theseusNumbers]
      .map((each) => pairs(each?.leaders(1, shown) ?? []).join())
      .join("|");
  }
  const swaps = ghost ? new MutationObserver(swapped) : null;
  for (const element of [plan, shipyard]) {
    if (element && swaps) swaps.observe(element, { childList: true });
  }
  /** The controller's teardown, once it has taken the Log's step links. */
  const unyard = ghost ? startYard(document, makePress) : null;

  function stop() {
    // The controller first: torn down mid-flight it puts the step's page up at once; then the
    // plank lands, unseen, and `go` resolves.
    unyard?.();
    finish(false);
    unhide();
    swaps?.disconnect();
    reworded?.disconnect();
    alive = false;
    cancelAnimationFrame(raf);
    cancelAnimationFrame(crossing);
    listen(false);
    seen.disconnect();
    sized.disconnect();
    watched?.disconnect();
    removeEventListener("resize", refit);
    removeEventListener("beforeprint", printing);
    removeEventListener("afterprint", reword);
    paper.removeEventListener("change", reprint);
    scheme.removeEventListener("change", recolour);
    forced.removeEventListener("change", unforced);
    document.removeEventListener("visibilitychange", shown);
    sheetListen(false);
    unpick();
    unmoment();
    unwalk();
    // Hc's motion and hooks go with the model; Off's open face is the drawing's own (a cut).
    endOut();
    waiting = null;
    unlofts = null;
    for (const span of outNumbers) span?.remove();
    // Off and a teardown leave no replay: the drawing is the ship as it stands.
    delete host.dataset.moment;
    delete host.dataset.momentOut;
    delete host.dataset.momentIn;
    delete host.dataset.marked;
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", restored);
    // three's compile polls the programs on a timer: disposing under it is left until it settles.
    const done = stage ?? ships;
    const dispose = () => done?.dispose();
    if (compiling !== null) compiling.then(dispose, dispose);
    else dispose();
    stage = null;
    ships = null;
    unkeep();
    canvas.remove();
    leaderLayer?.remove();
    unfirstLeads();
    unswatch();
    delete host.dataset.state;
    delete host.dataset.marks;
  }

  // The build, in steps with a yield between them, so a key press isn't held behind one long
  // task (build note 9): the geometry, the renderer and scene, the loft, the shadow, the programs.
  const build = async () => {
    await pause();
    if (!alive) return;
    if (ghost) return buildShips();
    hull = hullAt(sheet.level);
    await pause();
    if (!alive) return;
    stage = createStage(canvas, hull, Boolean(crew), !crew);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    await pause();
    if (!alive || !stage) return;
    stage.paint(palette(), seats(), washes());
    apply(measure(), true);
    remark();
    await pause();
    if (!alive || !stage || !loft) return;
    if (!ghost) stage.shade(shadowFor(hull, loft, crew));
    await pause();
    if (!alive || !stage || !loft) return;
    compiling = stage.compile(loft);
    await compiling;
    compiling = null;
    built = true;
    if (alive && !blank) raf = requestAnimationFrame(first);
  };
  /** The Log's build: both ships at the drawing's level, the scene, the lofts, the programs. */
  async function buildShips() {
    yard = yardAt(sheet.level);
    await pause();
    if (!alive) return;
    ships = createShips(canvas, yard, buildHull(PICK, EVERY));
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    await pause();
    if (!alive || !ships) return;
    ships.paint(palette());
    showing = readStep();
    ships.show(showing);
    apply(measure(), true);
    remark();
    await pause();
    if (!alive || !ships || !loft || !theseusLoft) return;
    compiling = ships.compile({ theseus: theseusLoft, ghost: loft });
    await compiling;
    compiling = null;
    built = true;
    if (alive && !blank) raf = requestAnimationFrame(first);
  }
  build().catch(() => {
    // No WebGL after all, or the build failed: the drawing is the page, as with the model Off.
    compiling = null;
    stop();
  });

  // The run's ticks changed: one frame draws them; its run merged: the drawing is read again
  // (lib/model/pen-live.ts).
  return {
    stop,
    settle,
    marks() {
      tally();
      sheet.ride?.reset();
      keelRide = undefined;
      redraw();
    },
    /**
     * The pencil plank merged (Gd): read again, and at rest it washes from pencil to its week as
     * Fb's replay washes a plank home, its last beat for one plank (lib/model/moment.ts), a frame
     * each until it is the record's; else one frame of the record.
     */
    ink() {
      const was = on?.pencil && pencilMarks(on.pencil, on.layout, on.level);
      reread();
      // The key as the deploy will serve it, its pencil row gone and its newest row one more: the
      // shadow fades by it from the ink's first frame, which draws anyway (I1). A refit here would
      // draw the inked end for a frame mid-wash and end a replay or a loft (Lens, #216).
      if (fit && stage && !crew) {
        fit.keys = keysFrom(canvas.getBoundingClientRect());
        stage.end(shadowEnd(fit), fit.keys);
      }
      if (!was || state !== "settled" || momentState !== "done")
        return redraw();
      // At a third of the replay's pace: a plank seen inking alone reads slower (Iris).
      const one = scheduleOf(1);
      const home = performance.now() / 3 - one.inFrom - HOME * one.inPlank;
      const wash = () => {
        const { pencil } = beatAt(performance.now() / 3 - home, 0, one).seat;
        stage?.pencil(pencil > 0 ? was : null, pencil);
        draw(1);
        if (pencil > 0) raf = requestAnimationFrame(wash);
      };
      raf = requestAnimationFrame(wash);
    },
  };
}
