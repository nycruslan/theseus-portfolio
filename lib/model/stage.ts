// The model's scene on WebGLRenderer (.crew/sprint/24/spike/scene/stage.js and scene-webgl.js,
// ported; contract, "Stack"). Three draws a frame at most four: the card (every plank, the deck
// and the transom, one merged mesh), the seams and the outline (two fat-line batches), and the
// shadow once the model lifts; while the crew is live, two more, the pencil plank's copper tip
// (.crew/sprint/34/notes-iris.md, 4.3). On /crew, one more while a tick is shown: the tally's ticks
// in the marks batch (.crew/sprint/36/), so 7 while live. On `/`, one more while the moment plays,
// its two planks in one mesh with their own edges (.crew/sprint/103/): 5, or 7 while live. Nothing
// loops here: `draw` draws one frame. The Log's two ships are lib/model/ships.ts's
// (.crew/sprint/55/contract.md).

import {
  BufferAttribute,
  BufferGeometry,
  Color,
  CustomBlending,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  LinearFilter,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OneFactor,
  OneMinusSrcAlphaFactor,
  OrthographicCamera,
  PlaneGeometry,
  Raycaster,
  RGBAFormat,
  Scene,
  SrcAlphaFactor,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { MARKS, PENCIL, PLANKS } from "@/lib/hull-layouts";
import {
  DARK_GAIN,
  DARK_LIGHT,
  INSIDE_DARK,
  INSIDE_LIGHT,
  MARK_PX,
  MOMENT_TURN,
  OUTLINE_PX,
  SEAM_PX,
  SHADOW_DARK,
  SHADOW_FADE,
  SHADOW_LIGHT,
  SHADOW_UNDER,
  WASH_DARK_GAIN,
  WASH_LIT,
} from "./calls";
import {
  buildHull,
  DECK,
  type Hull,
  PICK,
  type seatPiece,
  type Vec3,
} from "./hull";
import type { Loft } from "./loft";
import { type Beat, type Move, movesAt, type Units } from "./moment";
import type { PencilMarks } from "./pencil";
import { LIGHT, type Shadow } from "./shadow";

/** The sheet's tokens as the page computes them, and the scheme they belong to. */
export type Palette = {
  card: string;
  old: string;
  ink: string;
  ground: string;
  pencil: string;
  /** Live now (.crew/sprint/34/): the copper tip on the pencil plank, and nothing else. */
  copper: string;
  /** The ghost's tokens (.crew/sprint/33/): the planks' vellum and the outline's graphite. */
  vellum: string;
  muted: string;
  /** `/`'s weeks, newest first: `--wash-0` to `--wash-3` (.crew/sprint/102/interface.md). */
  washes: readonly string[];
  dark: boolean;
};

/** Each seated plank's week on `/`, by seat: 0 the newest, 3 three weeks back or more. */
export type Washes = ReadonlyMap<string, number>;

/** One slot per plank and one for the deck: the state lookup (contract, build note 1). */
const SLOTS = PLANKS.length + 1;
/** The light scheme's sky bounce under the hull: the spike's rig, kept (notes-iris.md, call 6). */
export const GROUND_LIGHT = "#9fb2ad";
/** The rig, light scheme: a soft sky, a frontal fill so the lit card stays card, and a sun. */
export const SKY = 1.6;
export const FILL = 0.9;
export const SUN = 1.4;

const rad = (deg: number) => (deg * Math.PI) / 180;

const NO_WASH: Washes = new Map();

/** A state's alpha for the pencil plank: below 0.75, the card shader hatches it. */
const HATCHED = 0.5;

/**
 * The card: a lit standard material whose colour is each vertex's slot in the state lookup, mixed
 * back to that flat colour while the model lies on the drawing (uLit 0 is the drawing's own fills,
 * exactly: S4), with the pencil hatch where a state's alpha flags it (.crew/sprint/34/), in the
 * card's own pass: the hatch adds no draw and no triangle.
 */
const cardUniforms = () => ({
  uLit: { value: 0 },
  uPencil: { value: new Color() },
  uStates: {
    value: Array.from({ length: SLOTS }, () => new Vector4(1, 1, 1, 1)),
  },
  /** The hatch: scale, phase and half a stroke, in periods (lib/model/pencil.ts). */
  uHatch: { value: new Vector3() },
});

function cardMaterial(uniforms = cardUniforms()) {
  const material = new MeshStandardMaterial({
    roughness: 1,
    metalness: 0,
    // The ink lies on the card: the card steps back a hair so a line never loses the depth test,
    // where an offset in the geometry would show in the side view (S4, rule 3; build note 4).
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "void main() {",
        `attribute float slot;\nuniform vec4 uStates[${SLOTS}];\nvarying vec4 vState;\nvarying vec2 vHull;\nvoid main() {`,
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvState = uStates[int(slot + 0.5)];\nvHull = position.xy;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "void main() {",
        "uniform float uLit;\nuniform vec3 uPencil;\nuniform vec3 uHatch;\nvarying vec4 vState;\nvarying vec2 vHull;\nvoid main() {",
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        diffuseColor.rgb = vState.rgb;
        // Alpha at or below 0.25 flags the moment's open seat: the hull's inside, in shade, unlit
        // (.crew/sprint/103/). Below 0.75 the pencil hatch: the 2D's 45° strokes, tiled from the
        // drawing's origin, rising to the bow; each stroke's cover is filtered over a pixel.
        float openSeat = step(vState.a, 0.25);
        float d = (vHull.x - vHull.y) * uHatch.x + uHatch.y;
        float w = max(length(vec2(dFdx(d), dFdy(d))), 1e-4);
        float off = abs(fract(d + 0.5) - 0.5);
        float stroke = clamp((uHatch.z - off) / w + 0.5, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, uPencil, step(vState.a, 0.75) * (1.0 - openSeat) * stroke);
        vec3 flatColor = diffuseColor.rgb;`,
      )
      .replace(
        "#include <opaque_fragment>",
        "outgoingLight = mix(flatColor, outgoingLight, uLit * (1.0 - openSeat));\n#include <opaque_fragment>",
      );
  };
  return { material, uniforms };
}

/** The card's buffers at one level: every plank, the deck and the transom, with their slots. */
export function cardGeometry(
  hull: Pick<Hull, "position" | "normal" | "slot" | "index">,
) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(hull.position, 3));
  geometry.setAttribute("normal", new BufferAttribute(hull.normal, 3));
  geometry.setAttribute("slot", new BufferAttribute(hull.slot, 1));
  geometry.setIndex(new BufferAttribute(hull.index, 1));
  return geometry;
}

/** A batch of fat lines' segments at one level. */
function lineGeometry(positions: Float32Array, quads: boolean) {
  const geometry = new LineSegmentsGeometry();
  geometry.setPositions(positions);
  // S2's fix for the triangle budget: the seams are smooth polylines, so each segment is drawn as
  // its middle quad, two triangles, without the round caps' four. The outline keeps its caps,
  // since it turns corners at the stem, the counter and the transom.
  if (quads) geometry.setIndex([2, 4, 3, 4, 5, 3]);
  return geometry;
}

/** A batch of fat lines; `fit` sets their weight. */
function lines(positions: Float32Array, quads: boolean) {
  const material = new LineMaterial();
  const line = new LineSegments2(lineGeometry(positions, quads), material);
  line.frustumCulled = false;
  return { line, material };
}

/**
 * The sheet's seams with the pencil plank's edges in graphite (notes-iris.md, 4.2): its seams and
 * butts, solid, since a dash doesn't hold under the turn's foreshortening. Each fragment knows where
 * on the hull it is (its segment's end, interpolated), and the edges are whole seams at one depth
 * and butts at one station, so the colour starts and stops exactly at the plank's ends, in the
 * batch's own draw.
 */
function pencilSeams(material: LineMaterial) {
  const uniforms = {
    uGraphite: { value: new Color() },
    /** The plank's stern and bow ends and its top and bottom seams; inside out, it shows none. */
    uEdge: { value: new Vector4(1e6, -1e6, -1e6, 1e6) },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace(
      "void main() {",
      "varying vec2 vSeam;\nvoid main() {\nvSeam = (position.y < 0.5 ? instanceStart : instanceEnd).xy;",
    );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "void main() {",
        "varying vec2 vSeam;\nuniform vec3 uGraphite;\nuniform vec4 uEdge;\nvoid main() {",
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        // The top and bottom seams between the plank's ends, and the butts between its seams.
        float e = 0.01;
        bool along = vSeam.x >= uEdge.x - e && vSeam.x <= uEdge.y + e;
        bool down = vSeam.y <= uEdge.z + e && vSeam.y >= uEdge.w - e;
        bool seam = along && (abs(vSeam.y - uEdge.z) < e || abs(vSeam.y - uEdge.w) < e);
        bool butt = down && (abs(vSeam.x - uEdge.x) < e || abs(vSeam.x - uEdge.y) < e);
        if (seam || butt) diffuseColor.rgb = uGraphite;`,
      );
  };
  return uniforms;
}

/** A seat's near-side plank, alone, at the level drawn (lib/model/hull.ts, `seatPiece`). */
export type Piece = ReturnType<typeof seatPiece>;

/**
 * The moment's two planks in one draw (.crew/sprint/103/contract.md): the seat's near-side plank
 * twice, the leaving one (which 0) and the new one (which 1), each moved by its own shift in the
 * model's frame, coloured as card, pencil or between, and inked at its own edges by the distances
 * each vertex carries, so their edges cost no line batch.
 */
function momentGeometry(piece: Piece) {
  const n = piece.position.length / 3;
  const twice = (values: Float32Array) => {
    const out = new Float32Array(values.length * 2);
    out.set(values);
    out.set(values, values.length);
    return out;
  };
  const which = new Float32Array(2 * n).fill(1, n);
  const index = new Uint16Array(piece.index.length * 2);
  index.set(piece.index);
  index.set(
    piece.index.map((i) => i + n),
    piece.index.length,
  );
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new BufferAttribute(twice(piece.position), 3),
  );
  geometry.setAttribute("normal", new BufferAttribute(twice(piece.normal), 3));
  geometry.setAttribute("edge", new BufferAttribute(twice(piece.edge), 4));
  geometry.setAttribute("which", new BufferAttribute(which, 1));
  geometry.setIndex(new BufferAttribute(index, 1));
  return geometry;
}

/**
 * The moment's planks' material: the card's, lit as the card is, blended at each plank's alpha
 * over the hull. A plank's look runs from its card colour to the pencil's (the film with the
 * hatch), and its edges from ink to graphite with it; flush on its seat it lies at the card's own
 * depth and offset, so it draws over the card there and under the seams.
 */
function momentMaterial() {
  const uniforms = {
    uLit: { value: 0 },
    uGround: { value: new Color() },
    uPencil: { value: new Color() },
    uInk: { value: new Color() },
    uGraphite: { value: new Color() },
    uHatch: { value: new Vector3() },
    /** The edges' width in buffer px. */
    uEdge: { value: 1 },
    uMove: { value: [new Matrix4(), new Matrix4()] },
    uColour: { value: [new Color(), new Color()] },
    /** Each plank's pencil share, edge share and alpha. */
    uLook: { value: [new Vector4(), new Vector4()] },
  };
  const material = new MeshStandardMaterial({
    roughness: 1,
    metalness: 0,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    // Each plank moves rigidly (a turn about its middle and a shift), so its normal turns with it.
    shader.vertexShader = shader.vertexShader
      .replace(
        "void main() {",
        "attribute float which;\nattribute vec4 edge;\nuniform mat4 uMove[2];\nvarying float vWhich;\nvarying vec4 vEdge;\nvarying vec2 vHull;\nvoid main() {",
      )
      .replace(
        "#include <beginnormal_vertex>",
        "#include <beginnormal_vertex>\nmat4 move = which < 0.5 ? uMove[0] : uMove[1];\nobjectNormal = mat3(move) * objectNormal;",
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvWhich = which;\nvEdge = edge;\nvHull = position.xy;\ntransformed = (move * vec4(transformed, 1.0)).xyz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "void main() {",
        "uniform float uLit;\nuniform vec3 uGround;\nuniform vec3 uPencil;\nuniform vec3 uInk;\nuniform vec3 uGraphite;\nuniform vec3 uHatch;\nuniform float uEdge;\nuniform vec3 uColour[2];\nuniform vec4 uLook[2];\nvarying float vWhich;\nvarying vec4 vEdge;\nvarying vec2 vHull;\nvoid main() {",
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        bool second = vWhich > 0.5;
        vec4 look = second ? uLook[1] : uLook[0];
        // The pencil's look: the film with the hatch, as the card draws the sprint in progress.
        float d = (vHull.x - vHull.y) * uHatch.x + uHatch.y;
        float w = max(length(vec2(dFdx(d), dFdy(d))), 1e-4);
        float off = abs(fract(d + 0.5) - 0.5);
        float stroke = clamp((uHatch.z - off) / w + 0.5, 0.0, 1.0);
        diffuseColor.rgb = mix(second ? uColour[1] : uColour[0], mix(uGround, uPencil, stroke), look.x);
        diffuseColor.a = look.z;
        vec3 flatColor = diffuseColor.rgb;`,
      )
      .replace(
        "#include <opaque_fragment>",
        `outgoingLight = mix(flatColor, outgoingLight, uLit);
        // Its own edges, uEdge buffer px inside it: each distance in hull units over its screen
        // gradient is a distance in px, wherever the plank flies.
        vec4 px = vEdge / max(vec4(
          length(vec2(dFdx(vEdge.x), dFdy(vEdge.x))),
          length(vec2(dFdx(vEdge.y), dFdy(vEdge.y))),
          length(vec2(dFdx(vEdge.z), dFdy(vEdge.z))),
          length(vec2(dFdx(vEdge.w), dFdy(vEdge.w)))), vec4(1e-4));
        float inner = min(min(px.x, px.y), min(px.z, px.w));
        float cover = clamp(uEdge - inner + 0.5, 0.0, 1.0) * look.y;
        outgoingLight = mix(outgoingLight, mix(uInk, uGraphite, look.x), cover);
        // Off its seat a plank stands in front of the hull, which its flare would otherwise cut
        // into: it takes the near depth. Flush on its seat it tests as the card does, so the
        // seams stay over it.
        gl_FragDepth = look.w > 0.5 ? 0.0 : gl_FragCoord.z;
        #include <opaque_fragment>`,
      );
  };
  return { material, uniforms };
}

/**
 * The moment's frame on the stage (lib/model/moment.ts): before it, the seat's share of the way
 * from the drawing's plank to the one it replaced; in it, the beat, with the leaving plank's lift
 * and drift and the yard's L in the model's units.
 */
export type MomentFrame = { rewind: number } | ({ beat: Beat } & Units);

/**
 * The moment's seat on the drawing shown: its slot, its near side alone at the level drawn, its
 * outward normal, the replaced plank's wash (null for the seat's original), and the drawing's
 * pencil hatch.
 */
export type MomentSeat = {
  slot: number;
  piece: Piece;
  centre: Vec3;
  normal: Vec3;
  was: number | null;
  hatch: PencilMarks["hatch"];
};

const turnAxis = new Vector3();
const about = new Matrix4();

/** A plank's move as a matrix: turned about its middle `centre`, then shifted (`movesAt`). */
function rigid(out: Matrix4, { shift, axis, angle }: Move, centre: Vec3) {
  const [cx, cy, cz] = centre;
  out.makeTranslation(-cx, -cy, -cz);
  about.makeRotationAxis(turnAxis.set(...axis), angle);
  out.premultiply(about);
  about.makeTranslation(cx + shift[0], cy + shift[1], cz + shift[2]);
  return out.premultiply(about);
}

export type Stage = ReturnType<typeof createStage>;

/**
 * The scene on `canvas`: the sheet's white card model. With `tally`, /crew's
 * card model (.crew/sprint/36/): the sheet's, whose ink marks batch is the pencil plank's ticks.
 * `numbered`, the sheet on `/` since Ea, whose every plank carries its number over the canvas and,
 * since Eb, its week's wash: each seated plank's albedo is its wash, lit at WASH_LIT (under
 * WASH_DARK_GAIN in the dark scheme), so a week reads as one tone (.crew/sprint/102/).
 */
export function createStage(
  canvas: HTMLCanvasElement,
  hull: Hull,
  tally = false,
  numbered = false,
) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  // Buffer pixels are set exactly by `fit`, never as css × ratio, which three floors.
  renderer.setPixelRatio(1);

  const scene = new Scene();
  const model = new Group();
  scene.add(model);

  const card = cardMaterial(cardUniforms());
  const mesh = new Mesh(cardGeometry(hull), card.material);
  mesh.frustumCulled = false;

  const seams = lines(hull.seams, true);
  const outline = lines(hull.outline, false);
  model.add(mesh, seams.line, outline.line);
  // /crew's ticks, drawn after the seams they lie on, so at an equal depth they win.
  const marks = lines(new Float32Array(6), false);
  marks.line.visible = false;
  marks.line.renderOrder = 1;
  model.add(marks.line);
  const tint = new Color();

  // The sprint in progress: its plank's slot,
  // its edge in the seams' batch, and while live its copper tip (notes-iris.md, 4.3): the 2D's run
  // and dot in the same CSS px, unlit, exactly the token, drawn after the seams they lie on. A
  // batch's lines share one weight, so the run and the dot are a batch each: two draws, while live.
  const edges = pencilSeams(seams.material);
  const tip = {
    run: lines(new Float32Array(6), false),
    dot: lines(new Float32Array(6), false),
  };
  /**
   * How far the tip is drawn toward the camera, in clip space: its run and dot lie flat to the
   * screen at the seam's depth, and the card around a seam bulges toward the camera above it (the
   * hull is wider there), which would hide the dot's upper half and thin the run. A dot's width of
   * depth clears that, while the rest of the hull still hides a tip turned away.
   */
  const lift = { value: 0 };
  for (const part of [tip.run, tip.dot]) {
    part.line.visible = false;
    part.line.renderOrder = 1;
    part.material.onBeforeCompile = (shader) => {
      shader.uniforms.uLift = lift;
      shader.vertexShader = shader.vertexShader
        .replace("void main() {", "uniform float uLift;\nvoid main() {")
        .replace(
          "#include <logdepthbuf_vertex>",
          "gl_Position.z -= uLift * gl_Position.w;\n#include <logdepthbuf_vertex>",
        );
    };
    model.add(part.line);
  }
  // The dot's round caps are the material's discard: alpha to coverage smooths their edge under
  // MSAA. Not the run's: where its spans' caps overlap at a joint, partial coverage lightens it.
  tip.dot.material.alphaToCoverage = true;
  // /crew's ticks (.crew/sprint/36/contract.md, "A tick"): the marks batch, one draw, graphite at
  // 1.4 px, each a chord 3.5 units up the near side from the lower edge, which the card bulges past
  // as it does past the tip: they take the tip's lift. Paint order is plank, edge, ticks, then the
  // tip, so the copper covers the ticks' feet on the edge and nothing covers the copper.
  if (tally) {
    marks.material.onBeforeCompile = tip.run.material.onBeforeCompile;
    tip.run.line.renderOrder = 2;
    tip.dot.line.renderOrder = 2;
  }
  let pencilled: PencilMarks | null = null;
  let painted: {
    palette: Palette;
    seated: ReadonlySet<string>;
    washes: Washes;
  } | null = null;
  // The moment (.crew/sprint/103/): its seat, and the frame being drawn, if any. Its two planks are
  // one draw, shown only while it plays.
  let seat: MomentSeat | null = null;
  let playing: MomentFrame | null = null;
  /** `/`'s press picks against a coarse hull, built at the first pick (`pick`). */
  let proxy: Mesh<BufferGeometry, MeshBasicMaterial> | null = null;
  const ray = new Raycaster();
  const moving = momentMaterial();
  const flight = new Mesh(new BufferGeometry(), moving.material);
  flight.frustumCulled = false;
  flight.visible = false;
  model.add(flight);
  /** The hull's inside, in shade, which the open seat shows: the yard's (ships.ts, `paint`). */
  const inside = new Color();
  /** The plank the newest merge replaced, as its seat held it: its week's wash, or the original's. */
  const was = new Color();
  const old = new Color();
  /** A seated plank's colour: its week's wash on `/`, else the card. */
  const seatedColour = (palette: Palette, wash: number | undefined) =>
    (wash === undefined ? "" : palette.washes[wash]) || palette.card;
  /**
   * Each plank's state: card where the record seats it (on `/`, its week's wash), a greyer card
   * where it is original, and the pencil's hatch on the film where the sprint in progress is drawn,
   * as the 2D fills it. The moment's seat holds the plank it replaced as the loft leaves the paper,
   * is open (the inside, unlit) while its planks are off it, and is its own again once the new one
   * is home.
   */
  const fillStates = () => {
    if (!painted) return;
    const { palette, seated, washes } = painted;
    card.uniforms.uStates.value.forEach((state, i) => {
      const id = PLANKS[i]?.id ?? "";
      const pencil = i === pencilled?.slot;
      const wash = washes.get(id);
      tint.set(
        pencil
          ? palette.ground
          : i === DECK || seated.has(id)
            ? seatedColour(palette, wash)
            : palette.old,
      );
      if (seat && i === seat.slot && playing) {
        if ("rewind" in playing) tint.lerp(was, playing.rewind);
        else if (playing.beat.open) {
          state.set(inside.r, inside.g, inside.b, 0);
          return;
        }
      }
      state.set(tint.r, tint.g, tint.b, pencil ? HATCHED : 1);
    });
  };
  /** The moment's colours from the tokens: the replaced plank's, the new one's, the inside's. */
  const seatColours = () => {
    if (!painted || !seat) return;
    const { palette, washes } = painted;
    was.set(seat.was === null ? palette.old : seatedColour(palette, seat.was));
    const [colourOut, colourIn] = moving.uniforms.uColour.value;
    colourOut?.copy(was);
    colourIn?.set(
      seatedColour(palette, washes.get(PLANKS[seat.slot]?.id ?? "")),
    );
    if (palette.dark) {
      inside.set(palette.ground).lerp(old.set(palette.old), INSIDE_DARK);
    } else inside.set(INSIDE_LIGHT);
    moving.uniforms.uGround.value.set(palette.ground);
    moving.uniforms.uPencil.value.set(palette.pencil);
    moving.uniforms.uInk.value.set(palette.ink);
    moving.uniforms.uGraphite.value.set(palette.muted);
  };
  /** The moment's two planks at the frame's beat: their shifts, looks and alphas. */
  const fly = () => {
    const frame = playing && "beat" in playing ? playing : null;
    const { out, into } = frame?.beat ?? { out: null, into: null };
    flight.visible = Boolean(seat && (out || into));
    if (!seat || !frame) return;
    const moves = movesAt(frame.beat, seat.normal, frame, MOMENT_TURN);
    const [moveOut, moveIn] = moving.uniforms.uMove.value;
    const [lookOut, lookIn] = moving.uniforms.uLook.value;
    if (moveOut) rigid(moveOut, moves.out, seat.centre);
    if (moveIn) rigid(moveIn, moves.into, seat.centre);
    if (out)
      lookOut?.set(out.pencil, out.edge, out.alpha, out.lift > 0 ? 1 : 0);
    else lookOut?.set(1, 0, 0, 0);
    if (into) {
      lookIn?.set(1 - into.wash, into.edge, into.alpha, into.proud > 0 ? 1 : 0);
    } else lookIn?.set(1, 0, 0, 0);
  };

  const sky = new HemisphereLight(0xffffff, GROUND_LIGHT, SKY);
  const fill = new DirectionalLight(0xffffff, FILL);
  fill.position.set(0, 0, 1);
  const sun = new DirectionalLight(0xffffff, SUN);
  sun.position.set(...LIGHT);
  scene.add(sky, fill, sun);

  // The shadow blends as a transparent plane would, but in the opaque pass and before the card
  // (renderOrder only sorts within a pass), so the card always paints over it: no part of the
  // model is ever tinted by the sheet's shadow, wherever the pose puts it.
  const shadowMaterial = new MeshBasicMaterial({
    blending: CustomBlending,
    blendSrc: SrcAlphaFactor,
    blendDst: OneMinusSrcAlphaFactor,
    blendSrcAlpha: OneFactor,
    blendDstAlpha: OneMinusSrcAlphaFactor,
    depthWrite: false,
  });
  const shadow = new Mesh(new PlaneGeometry(1, 1), shadowMaterial);
  shadow.renderOrder = -1;
  shadow.frustumCulled = false;
  scene.add(shadow);
  let darkness = SHADOW_LIGHT;
  /** The card's lit mix at rest: 1, or on `/` the wash's, WASH_LIT. */
  let lit = 1;
  // On /crew the canvas is a detail's box and the shadow falls past it: it fades out over the last
  // SHADOW_FADE px inside each edge, so it never ends in a ruled line where the box cuts it. The
  // buffer's size and the fade, in buffer px, set by `fit`.
  const frame = { value: new Vector3(1, 1, 1) };
  if (tally) {
    shadowMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uFrame = frame;
      shader.fragmentShader = shader.fragmentShader
        .replace("void main() {", "uniform vec3 uFrame;\nvoid main() {")
        .replace(
          "#include <alphamap_fragment>",
          `#include <alphamap_fragment>
          vec2 inside = min(gl_FragCoord.xy, uFrame.xy - gl_FragCoord.xy);
          diffuseColor.a *= smoothstep(0.0, uFrame.z, min(inside.x, inside.y));`,
        );
    };
  }
  // On `/`'s phone drawing the shadow ends SHADOW_UNDER px under the settled hull, fading out over
  // that run (`floor`): x, its end in buffer rows from the top, y, the run, z, the buffer's rows.
  // None (x far below) elsewhere.
  const below = { value: new Vector3(1e6, 1, 1) };
  if (numbered) {
    shadowMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uBelow = below;
      shader.fragmentShader = shader.fragmentShader
        .replace("void main() {", "uniform vec3 uBelow;\nvoid main() {")
        .replace(
          "#include <alphamap_fragment>",
          `#include <alphamap_fragment>
          float down = uBelow.z - gl_FragCoord.y;
          diffuseColor.a *= 1.0 - smoothstep(uBelow.x - uBelow.y, uBelow.x, down);`,
        );
    };
  }
  /** Buffer rows per CSS px, and the shadow's end in CSS px from the canvas's top, if any. */
  let rows = 1;
  let end: number | null = null;
  const lay = () =>
    below.value.set(
      end === null ? 1e6 : end * rows,
      SHADOW_UNDER * rows,
      below.value.z,
    );

  // One camera for every frame, at the world's origin so the view is the identity. Its projection
  // is set per frame: orthographic at 1/D = 0, a dolly-zoom whose frustum at z = 0 is the canvas
  // after. A perspective camera at distance D would put 10^6 px of translation into float32 in the
  // first frames (D = lens / e), and the seams would fight the card for depth. An orthographic
  // camera's flag keeps the lighting's view direction straight down at the sheet.
  const camera = new OrthographicCamera();
  let [width, height] = [1, 1];

  return {
    /** Sizes the buffer in whole pixels and the scene in the canvas's CSS px. */
    fit(buffer: readonly [number, number], css: readonly [number, number]) {
      renderer.setSize(buffer[0], buffer[1], false);
      [width, height] = css;
      // LineSegments2 sets each line's resolution to the viewport before it draws, and the
      // viewport is in buffer pixels here, so the weights are too: the drawing's CSS px × ratio.
      const ratio = buffer[0] / width;
      frame.value.set(buffer[0], buffer[1], SHADOW_FADE * ratio);
      rows = buffer[1] / height;
      below.value.z = buffer[1];
      lay();
      tip.run.material.linewidth = PENCIL.tip.width * ratio;
      tip.dot.material.linewidth = PENCIL.tip.dot * ratio;
      seams.material.linewidth = SEAM_PX * ratio;
      moving.uniforms.uEdge.value = SEAM_PX * ratio;
      outline.material.linewidth = OUTLINE_PX * ratio;
      marks.material.linewidth = (tally ? MARKS.width : MARK_PX) * ratio;
    },

    /**
     * Swaps the hull for another level's when the page crosses 768 px: the buffers change, the
     * materials and so the compiled programs stay (.crew/sprint/26/contract.md, "Which drawing").
     */
    load(next: Hull) {
      const old = mesh.geometry;
      mesh.geometry = cardGeometry(next);
      old.dispose();
      for (const [part, positions, quads] of [
        [seams, next.seams, true],
        [outline, next.outline, false],
      ] as const) {
        const old = part.line.geometry;
        part.line.geometry = lineGeometry(positions, quads);
        old.dispose();
      }
    },

    /**
     * Where the shadow ends on `/`'s phone drawing, in CSS px from the canvas's top (it fades out
     * over the SHADOW_UNDER px above); null, nowhere.
     */
    end(at: number | null) {
      end = at;
      lay();
    },

    /** Lays the baked shadow on the sheet. */
    shade(baked: Shadow) {
      const old = shadowMaterial.alphaMap;
      const map = new DataTexture(
        baked.data,
        baked.width,
        baked.height,
        RGBAFormat,
      );
      map.magFilter = LinearFilter;
      map.minFilter = LinearFilter;
      map.needsUpdate = true;
      shadowMaterial.alphaMap = map;
      old?.dispose();
      shadow.geometry.dispose();
      shadow.geometry = new PlaneGeometry(baked.worldWidth, baked.worldHeight);
      shadow.position.set(baked.x, baked.y, 0);
    },

    /**
     * The tokens and the record: each plank's state (on `/` its week's wash), the ink, the rig and
     * the shadow's darkness.
     */
    paint(
      palette: Palette,
      seated: ReadonlySet<string>,
      washes: Washes = NO_WASH,
    ) {
      painted = { palette, seated, washes };
      seatColours();
      fillStates();
      card.uniforms.uPencil.value.set(palette.pencil);
      // The edge in graphite and the tip in copper, as the 2D's: tokens, never lit.
      edges.uGraphite.value.set(palette.muted);
      tip.run.material.color.set(palette.copper);
      tip.dot.material.color.set(palette.copper);
      seams.material.color.set(palette.ink);
      outline.material.color.set(palette.ink);
      marks.material.color.set(tally ? palette.muted : palette.ink);
      // `/`'s wash sets its lit share in both schemes (`numbered`); /crew keeps 1 and × DARK_GAIN.
      lit = numbered ? WASH_LIT : 1;
      const gain = palette.dark ? (numbered ? WASH_DARK_GAIN : DARK_GAIN) : 1;
      for (const light of [sky, fill, sun]) {
        light.color.set(palette.dark ? DARK_LIGHT : 0xffffff);
      }
      sky.intensity = SKY * gain;
      sky.groundColor.set(palette.dark ? palette.ground : GROUND_LIGHT);
      fill.intensity = FILL * gain;
      sun.intensity = SUN * gain;
      shadowMaterial.color.set(palette.dark ? 0x000000 : palette.ink);
      darkness = palette.dark ? SHADOW_DARK : SHADOW_LIGHT;
    },

    /**
     * The sprint in progress on the sheet (.crew/sprint/34/): its plank hatched on the film and its
     * edge in graphite (uniforms in the card's and the seams' own draws), and while live its copper
     * tip (two draws), as `marks` lays them on the drawing shown; null leaves the hull as the record
     * has it.
     */
    pencil(marks: PencilMarks | null) {
      pencilled = marks;
      const { hatch, edge } = pencilled ?? {};
      card.uniforms.uHatch.value.set(
        hatch?.scale ?? 0,
        hatch?.phase ?? 0,
        hatch?.half ?? 0,
      );
      fillStates();
      if (edge) edges.uEdge.value.set(edge.x0, edge.x1, edge.top, edge.bottom);
      else edges.uEdge.value.set(1e6, -1e6, -1e6, 1e6);
      for (const [part, positions] of [
        [tip.run, pencilled?.tip?.run],
        [tip.dot, pencilled?.tip?.dot],
      ] as const) {
        part.line.visible = Boolean(positions);
        if (!positions) continue;
        const old = part.line.geometry;
        part.line.geometry = lineGeometry(positions, false);
        old.dispose();
      }
    },

    /**
     * The moment's seat on the drawing shown (.crew/sprint/103/): its planks' buffers at the level
     * drawn, its normal, the plank it replaced and the drawing's hatch; null, none.
     */
    seat(next: MomentSeat | null) {
      seat = next;
      const old = flight.geometry;
      flight.geometry = next
        ? momentGeometry(next.piece)
        : new BufferGeometry();
      old.dispose();
      const { hatch } = next ?? {};
      moving.uniforms.uHatch.value.set(
        hatch?.scale ?? 0,
        hatch?.phase ?? 0,
        hatch?.half ?? 0,
      );
      seatColours();
      fillStates();
    },

    /** The moment's frame the next draw shows; null, the hull as it stands. */
    moment(frame: MomentFrame | null) {
      playing = frame;
      fillStates();
      fly();
    },

    /**
     * The plank under a point of the canvas, in CSS px from its top left, as the last frame drew
     * it: its slot, or null off the planks (the deck, the transom, the sheet). Hover asks a coarse
     * hull no frame draws, with the drawn one's plank edges (.crew/sprint/33/spike-pixel.md,
     * section 3), a tenth of the cost a move; a press (`exact`) asks the drawn card itself, whose
     * front faces are what the canvas shows, so a thin keel strake picks as it is painted.
     */
    pick(x: number, y: number, exact = false) {
      proxy ??= (() => {
        const made = new Mesh(
          cardGeometry(buildHull(PICK)),
          new MeshBasicMaterial({ side: DoubleSide }),
        );
        made.visible = false;
        model.add(made);
        model.updateMatrixWorld(true);
        return made;
      })();
      const target = exact ? mesh : proxy;
      const at = (z: number) =>
        new Vector3(2 * (x / width) - 1, 1 - 2 * (y / height), z).applyMatrix4(
          camera.projectionMatrixInverse,
        );
      const start = at(-1);
      ray.ray.origin.copy(start);
      ray.ray.direction.copy(at(1).sub(start).normalize());
      const [hit] = ray.intersectObject(target, false);
      if (!hit?.face) return null;
      const slot = Math.round(
        target.geometry.getAttribute("slot").getX(hit.face.a),
      );
      return slot < PLANKS.length ? slot : null;
    },

    /** Compiles every program, the shadow's too, before frame 1 (S6; build note 5). */
    async compile(loft: Loft) {
      project(loft, 1);
      shadow.visible = true;
      flight.visible = Boolean(seat);
      await renderer.compileAsync(scene, camera);
      flight.visible = false;
    },

    /** Draws one frame at eased progress e. */
    draw(e: number, loft: Loft) {
      const pose = project(loft, e);
      model.position.set(pose.x, pose.y, pose.z);
      model.rotation.set(rad(pose.pitch), rad(pose.yaw), 0, "YXZ");
      model.scale.setScalar(pose.s);
      card.uniforms.uLit.value = Math.min(1, e * 1.25) * lit;
      moving.uniforms.uLit.value = card.uniforms.uLit.value;
      shadowMaterial.opacity = darkness * Math.min(1, e * 1.4);
      shadow.visible = e > 0;
      renderer.render(scene, camera);
    },

    /**
     * The colours the last frame drew at `points` (the canvas's CSS px), read back in the task that
     * drew it, since the buffer isn't kept past the page's next composite: `/`'s key shows each
     * week's rendered colour (.crew/sprint/102/interface.md, `--wash-lit-n`). A point off the
     * buffer, or where the card isn't opaque (an edge), reads null.
     */
    sample(points: readonly (readonly [number, number])[]) {
      const gl = renderer.getContext();
      const { width: across, height: down } = canvas;
      const out = new Uint8Array(4);
      return points.map(([x, y]) => {
        const px = Math.floor((x / width) * across);
        const py = Math.floor((y / height) * down);
        if (px < 0 || py < 0 || px >= across || py >= down) return null;
        gl.readPixels(px, down - 1 - py, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, out);
        const [r = 0, g = 0, b = 0, a = 0] = out;
        return a === 255 ? ([r, g, b] as const) : null;
      });
    },

    /**
     * /crew's ticks, as segment pairs in the model's frame; none hides them. A tick ends square, as
     * the 2D's stroke: its quad alone, two triangles.
     */
    mark(positions: Float32Array) {
      marks.line.visible = positions.length > 0;
      if (!positions.length) return;
      const old = marks.line.geometry;
      marks.line.geometry = lineGeometry(positions, tally);
      old.dispose();
    },

    dispose() {
      mesh.geometry.dispose();
      card.material.dispose();
      flight.geometry.dispose();
      moving.material.dispose();
      proxy?.geometry.dispose();
      proxy?.material.dispose();
      for (const part of [seams, outline, marks, tip.run, tip.dot]) {
        part.line.geometry.dispose();
        part.material.dispose();
      }
      shadow.geometry.dispose();
      shadowMaterial.alphaMap?.dispose();
      shadowMaterial.dispose();
      renderer.dispose();
      // Free the context now, not when the canvas is collected: one context alive after Back.
      renderer.forceContextLoss();
    },
  };

  /** Sets the camera for eased progress e and returns the model's pose. */
  function project(loft: Loft, e: number) {
    const { pose, invD } = loft.at(e);
    // Depth runs over ±0.9 of the nearest camera distance, so every point stays in front of it.
    const zHi = 0.9 * loft.lens;
    // z maps to clip depth as −z / zHi: the tip's lift is a dot's width of it (CSS px).
    lift.value = PENCIL.tip.dot / zHi;
    // x_c = 2x/W − 1, y_c = 2y/H + 1, w_c = 1 − z/D: the canvas at z = 0 for every D, and an
    // orthographic frame at 1/D = 0. z maps zHi to −1 and −zHi to 1.
    camera.projectionMatrix.set(
      2 / width,
      0,
      0,
      -1,
      0,
      2 / height,
      0,
      1,
      0,
      0,
      -1 / zHi,
      zHi * invD,
      0,
      0,
      -invD,
      1,
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    return pose;
  }
}
