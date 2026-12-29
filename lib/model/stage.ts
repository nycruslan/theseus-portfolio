// The model's scene on WebGLRenderer (.crew/sprint/24/spike/scene/stage.js and scene-webgl.js,
// ported; contract, "Stack"). Three draws a frame at most four: the card (every plank, the deck
// and the transom, one merged mesh), the seams and the outline (two fat-line batches), and the
// shadow once the model lifts; while the crew is live, two more, the pencil plank's copper tip
// (.crew/sprint/34/notes-iris.md, 4.3). On /crew, one more while a tick is shown: the tally's ticks
// in the marks batch (.crew/sprint/36/), so 7 while live. On `/`, one more while the replay plays,
// every plank off its seat in one mesh with its own edges (.crew/sprint/107/): 5, or 7 while live;
// its open seats, the inside, the marked still's rims and, since Vb, the keel (.crew/sprint/133/,
// decision 6) are the card's own draw. Since Gc `/`'s
// ticks are /crew's marks batch, drawn only once the replay has ended (.crew/sprint/113/): 7 while
// live, never with the replay's. Nothing loops here: `draw` draws one frame. The Log's two ships
// are lib/model/ships.ts's (.crew/sprint/55/contract.md).

import {
  BufferAttribute,
  BufferGeometry,
  Color,
  CustomBlending,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  FrontSide,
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
  Quaternion,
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
import { HEIGHT, LENGTH, profile, seamDepth } from "@/lib/half-model";
import { MARKS, PENCIL, PLANKS } from "@/lib/hull-layouts";
import { KEEL_TIMBER } from "@/lib/keel-timber";
import {
  DARK_GAIN,
  DARK_LIGHT,
  INSIDE_LIGHT,
  MOMENT_TURN,
  OUTLINE_PX,
  REPLAY_INSIDE_DARK,
  RIM_WIDE,
  SEAM_DARK,
  SEAM_LIGHT,
  SEAM_PX,
  SEAM_ROOM,
  type Seam,
  SHADOW_DARK,
  SHADOW_FADE,
  SHADOW_LIGHT,
  SHADOW_UNDER,
  seamPx,
  WASH_DARK_GAIN,
  WASH_LIT,
} from "./calls";
import {
  buildHull,
  DECK,
  type Hull,
  nearSide,
  PICK,
  type seatPiece,
  type Vec3,
} from "./hull";
import type { Loft } from "./loft";
import { type Beat, movesAt, type Units } from "./moment";
import type { PencilMarks } from "./pencil";
import { LIGHT, type Shadow } from "./shadow";

/** The sheet's tokens as the page computes them, and the scheme they belong to. */
export type Palette = {
  card: string;
  old: string;
  ink: string;
  /** `/`'s keel (Vb, decision 7): the outline's ink in light, a step darker in dark (`--keel-ink`). */
  keel: string;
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
const X_AXIS = new Vector3(1, 0, 0);

const NO_WASH: Washes = new Map();

/** The most seats a replay moves: every plank. */
const MOST = PLANKS.length;

/**
 * The card: a lit standard material whose colour is each vertex's slot in the state lookup, mixed
 * back to that flat colour while the model lies on the drawing (uLit 0 is the drawing's own fills,
 * exactly: S4). A state's alpha is its share of the pencil's look, the 2D's hatch on the film (the
 * sprint in progress at 1, .crew/sprint/34/; a replayed plank turning pencil in its seat between,
 * .crew/sprint/107/), in the card's own pass: the hatch adds no draw and no triangle. Each slot's
 * look says whether its near side is open, the hull's inside showing through the gap from the far
 * side's back faces, unlit (the yard's grammar, lib/model/ships.ts; drawn only while the stage
 * draws both faces), and its share of the marked still's pencil rim.
 */
const cardUniforms = () => ({
  uLit: { value: 0 },
  uPencil: { value: new Color() },
  uGround: { value: new Color() },
  uInside: { value: new Color() },
  uStates: {
    value: Array.from({ length: SLOTS }, () => new Vector4(1, 1, 1, 0)),
  },
  /**
   * Each slot's open flag and rim share, and on `/` since Hc (.crew/sprint/121/) whether its seat
   * stands open in Fc's look, while its plank is out of it as a face or stands proud.
   */
  uLooks: {
    value: Array.from({ length: SLOTS }, () => new Vector4()),
  },
  /** The hatch: scale, phase and half a stroke, in periods (lib/model/pencil.ts). */
  uHatch: { value: new Vector3() },
  /**
   * The rim's inner and outer distance from a plank's edges and its clear middle, in buffer px,
   * and 1 while any plank is rimmed: the loft's frames skip its work.
   */
  uRim: { value: new Vector4(...RIM_WIDE, 0) },
  /** An open face's seat (Hc): its edge's ink and width in buffer px. */
  uOpen: { value: new Vector4() },
  /** Its frames' ink, and the film over the rest of the card, 0 to 0.55 (Hc). */
  uRib: { value: new Vector4() },
  /**
   * The seam light on `/` (Lc, calls.ts `SEAM_LIGHT`): the lap line's depth in buffer px and its
   * lift, the shadow's depth in buffer px and its darkness, both shares at the loft's lit share;
   * and the lamp's colour the line takes.
   */
  uSeam: { value: new Vector4(0, 0, 1, 0) },
  uLamp: { value: new Color() },
  /**
   * `/`'s keel (Vb, hull.ts `keelMesh`): its copies' moves down the screen, the ink's and the lit
   * edge's, and the outline's half stroke, in buffer px; its run's middle and half width on the
   * buffer, a negative half hiding it, and the buffer's half size; its ink and its lit edge.
   */
  uKeel: { value: new Vector3() },
  uCut: { value: new Vector4(0, -1, 1, 1) },
  uKeelInk: { value: new Color() },
  uKeelLit: { value: new Color() },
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
        `attribute float slot;\nattribute vec4 edge;\nuniform vec4 uStates[${SLOTS}];\nuniform vec4 uLooks[${SLOTS}];\nuniform vec3 uKeel;\nuniform vec4 uCut;\nvarying vec4 vState;\nvarying vec4 vLook;\nvarying vec2 vHull;\nvarying vec4 vEdge;\nvoid main() {`,
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvState = uStates[int(slot + 0.5)];\nvLook = uLooks[int(slot + 0.5)];\nvHull = position.xy;\nvEdge = edge;",
      )
      // The keel's copies (hull.ts, `keelMesh`): square to the keel line on screen, by its tangent's
      // image, and behind everything the card and the lines draw.
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
if (edge.x < -1.5) {
vec4 q = projectionMatrix * modelViewMatrix * vec4(transformed + vec3(1, edge.w, 0), 1);
vec2 t = normalize((q.xy / q.w - gl_Position.xy / gl_Position.w) * uCut.zw);
gl_Position.xy += vec2(t.y, -t.x) * edge.z * (mix(uKeel.x, uKeel.y, edge.y) + uKeel.z) / uCut.zw * gl_Position.w;
gl_Position.z = (.999 - 1e-4 * edge.y) * gl_Position.w;
}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "void main() {",
        "uniform float uLit;\nuniform vec3 uPencil;\nuniform vec3 uGround;\nuniform vec3 uInside;\nuniform vec3 uHatch;\nuniform vec4 uRim;\nuniform vec4 uOpen;\nuniform vec4 uRib;\nuniform vec4 uSeam;\nuniform vec3 uLamp;\nuniform vec4 uCut;\nuniform vec3 uKeelInk;\nuniform vec3 uKeelLit;\nvarying vec4 vState;\nvarying vec4 vLook;\nvarying vec2 vHull;\nvarying vec4 vEdge;\nvoid main() {",
      )
      // The shaders' notes stand here, out of their text, which the chunk ships to every visitor,
      // and that text is set flush left (.crew/sprint/114/decisions.md). A plank's near side carries its distances to its edges;
      // the far side, the deck and the transom carry -1, and an open seat's near side is a gap
      // (`near`). The pencil's look is the 2D's 45° strokes on the film, tiled from the drawing's
      // origin, rising to the bow; each stroke's cover is filtered over a pixel (`stroke`).
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
float near = step(0.0, vEdge.x);
if (vLook.x * near > 0.5 || vEdge.x < -1.5 && abs(gl_FragCoord.x - uCut.x) > uCut.y) discard;
float d = (vHull.x - vHull.y) * uHatch.x + uHatch.y;
float w = max(length(vec2(dFdx(d), dFdy(d))), 1e-4);
float off = abs(fract(d + 0.5) - 0.5);
float stroke = clamp((uHatch.z - off) / w + 0.5, 0.0, 1.0);
diffuseColor.rgb = mix(vState.rgb, mix(uGround, uPencil, stroke), vState.a);
vec3 flatColor = diffuseColor.rgb;`,
      )
      // Through an open seat, the inside: the far side's back faces, unlit. An open face's seat
      // (Hc, .crew/sprint/121/direction.md 3) is Fc's: the inside, flat, the frames across it at
      // the drawing's stations (every tenth of the length) and its edge in ink, uOpen.w buffer px,
      // the 2D's 1.5 px. The film (uRib.w) lies over all of it but an open seat, mixed in sRGB as
      // the lines and the 2D's veil are (Lens on acdb572). Each distance to a plank's edges in
      // hull units over its screen gradient is a distance in px, read outside any branch, so its
      // derivatives are defined. The marked still's rim, uRim buffer px inside the plank's edges,
      // in a uniform branch.
      //
      // The seam light (Lc, calls.ts `SEAM_LIGHT`), under the open seat, the rim and the film: on
      // a near side whose top is a seam, a plank of lifts 1 to 6, whose top (the vertex's depth
      // less its distance under it, in hull y) lies past half a lift under the sheer's lowest
      // point, where lift 0's top is the sheer itself; none on the pencil's hatch, by its share
      // (Iris, direction.md). Its first uSeam.x px under the seam mix toward the lamp, each px by
      // its cover; the shadow under them darkens by uSeam.w and eases out over uSeam.z px, or
      // SEAM_ROOM of the plank's face depth there where that is less. The run is never under
      // 1e-3 px, where smoothstep is undefined (a far side's negative depth included).
      //
      // `/`'s keel (vEdge.x -2, hull.ts `keelMesh`): cut plumb outside its run on the buffer
      // (uCut), and in its ink or, on its lit copy, the lit edge, under the film as the lines are.
      .replace(
        "#include <opaque_fragment>",
        `outgoingLight = mix(flatColor, outgoingLight, uLit);
vec4 px = vEdge / max(vec4(
length(vec2(dFdx(vEdge.x), dFdy(vEdge.x))),
length(vec2(dFdx(vEdge.y), dFdy(vEdge.y))),
length(vec2(dFdx(vEdge.z), dFdy(vEdge.z))),
length(vec2(dFdx(vEdge.w), dFdy(vEdge.w)))), vec4(1e-4));
float inner = min(min(px.x, px.y), min(px.z, px.w));
float lap = near * (1.0 - vState.a) * step(${(seamDepth(0.5) - HEIGHT / 2).toFixed(3)}, -vHull.y - vEdge.z);
float sh = px.z - uSeam.x;
float lit = clamp(0.5 - sh, 0.0, 1.0);
outgoingLight = mix(outgoingLight * (1.0 - uSeam.w * lap * (1.0 - lit) * (1.0 - smoothstep(0.0, clamp(${SEAM_ROOM.toFixed(3)} * (px.z + px.w), 1e-3, uSeam.z), sh))), uLamp, uSeam.y * lap * lit);
if (!gl_FrontFacing) outgoingLight = uInside;
float f = vHull.x * ${10 / LENGTH};
float rib = clamp(0.5 * uOpen.w - abs(fract(f + 0.5) - 0.5) / max(fwidth(f), 1e-4) + 0.5, 0.0, 1.0);
float seat = vLook.z * near;
if (seat > 0.5) outgoingLight = mix(mix(uInside, uRib.rgb, rib), uOpen.rgb, clamp(uOpen.w - inner + 0.5, 0.0, 1.0));
if (uRim.w > 0.5) {
float room = 0.5 * min(px.x + px.y, px.z + px.w);
float fit = min(1.0, room / (uRim.y + uRim.z));
float rim = clamp(inner - uRim.x * fit + 0.5, 0.0, 1.0) * clamp(uRim.y * fit - inner + 0.5, 0.0, 1.0);
outgoingLight = mix(outgoingLight, uPencil, rim * vLook.y * near);
}
if (vEdge.x < -1.5) outgoingLight = mix(uKeelInk, uKeelLit, vEdge.y);
outgoingLight = sRGBTransferEOTF(mix(sRGBTransferOETF(vec4(outgoingLight, 1.0)), sRGBTransferOETF(vec4(uGround, 1.0)), uRib.w * (1.0 - seat))).rgb;
#include <opaque_fragment>`,
      );
  };
  return { material, uniforms };
}

/**
 * The card's buffers at one level: every plank, the deck and the transom, with their slots, and on
 * the sheet each vertex's distances to its plank's edges; on `/`, `keel`'s triangles after its own,
 * so the lit edge's copy draws over the ink's.
 */
export function cardGeometry(
  hull: Pick<Hull, "position" | "normal" | "slot" | "index"> & {
    edge?: Float32Array;
  },
  keel?: Uint16Array,
) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(hull.position, 3));
  geometry.setAttribute("normal", new BufferAttribute(hull.normal, 3));
  geometry.setAttribute("slot", new BufferAttribute(hull.slot, 1));
  if (hull.edge)
    geometry.setAttribute("edge", new BufferAttribute(hull.edge, 4));
  const index = new Uint16Array(hull.index.length + (keel?.length ?? 0));
  index.set(hull.index);
  if (keel) index.set(keel, hull.index.length);
  geometry.setIndex(new BufferAttribute(index, 1));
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
      // The top and bottom seams between the plank's ends, and the butts between its seams.
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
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
 * The replay's planks off their seats in one draw (.crew/sprint/107/contract.md): each replayed
 * seat's near-side plank, in the order, each with its piece's number, so one draw range covers the
 * planks in flight, which are always a run of the order (the planks leave and come in in it, and
 * never both at once). Each piece's vertices carry their distances to its edges, so its edges cost
 * no line batch. Returns the buffers and where each piece's indices start.
 */
function flightGeometry(pieces: readonly Piece[]) {
  const vertices = pieces.reduce((n, p) => n + p.position.length / 3, 0);
  const indices = pieces.reduce((n, p) => n + p.index.length, 0);
  const position = new Float32Array(vertices * 3);
  const normal = new Float32Array(vertices * 3);
  const edge = new Float32Array(vertices * 4);
  const piece = new Float32Array(vertices);
  const index = new Uint16Array(indices);
  const starts: number[] = [];
  let [v, k] = [0, 0];
  pieces.forEach((each, i) => {
    const n = each.position.length / 3;
    position.set(each.position, v * 3);
    normal.set(each.normal, v * 3);
    edge.set(each.edge, v * 4);
    piece.fill(i, v, v + n);
    starts.push(k);
    index.set(
      each.index.map((j) => j + v),
      k,
    );
    v += n;
    k += each.index.length;
  });
  starts.push(k);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  geometry.setAttribute("edge", new BufferAttribute(edge, 4));
  geometry.setAttribute("piece", new BufferAttribute(piece, 1));
  geometry.setIndex(new BufferAttribute(index, 1));
  return { geometry, starts };
}

/**
 * The replay's planks' material: the card's, lit as the card is, in pencil (the 2D's hatch on the
 * film) with its edges in graphite, blended at each plank's alpha over the hull. Each moves
 * rigidly, turned about the hull's long axis through its middle and then shifted
 * (lib/model/moment.ts, `movePoint`), so its normal turns with it. Off its seat a plank stands in
 * front of the hull, which its flare would otherwise cut into: it takes the near depth. Front faces
 * alone: a lifted plank shows only its outer face, never its back as a slab over the sheer (Iris,
 * 105's "What holds the replay at 9.1").
 */
function flightMaterial() {
  const uniforms = {
    uLit: { value: 0 },
    uGround: { value: new Color() },
    uPencil: { value: new Color() },
    uGraphite: { value: new Color() },
    uHatch: { value: new Vector3() },
    /** The edges' width in buffer px. */
    uEdge: { value: 1 },
    /** Each piece's move, (shift, angle), and its middle and alpha, (centre, alpha). */
    uPieces: {
      value: Array.from({ length: 2 * MOST }, () => new Vector4()),
    },
  };
  const material = new MeshStandardMaterial({
    roughness: 1,
    metalness: 0,
    transparent: true,
    depthWrite: false,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "void main() {",
        `attribute float piece;\nattribute vec4 edge;\nuniform vec4 uPieces[${2 * MOST}];\nvarying float vAlpha;\nvarying vec4 vEdge;\nvarying vec2 vHull;\nvoid main() {`,
      )
      .replace(
        "#include <beginnormal_vertex>",
        `#include <beginnormal_vertex>
int k = int(piece + 0.5) * 2;
vec4 move = uPieces[k];
vec4 at = uPieces[k + 1];
float c = cos(move.w);
float s = sin(move.w);
objectNormal = vec3(objectNormal.x, objectNormal.y * c - objectNormal.z * s, objectNormal.y * s + objectNormal.z * c);`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
vAlpha = at.w;
vEdge = edge;
vHull = position.xy;
vec2 r = transformed.yz - at.yz;
transformed = vec3(transformed.x, at.y + r.x * c - r.y * s, at.z + r.x * s + r.y * c) + move.xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "void main() {",
        "uniform float uLit;\nuniform vec3 uGround;\nuniform vec3 uPencil;\nuniform vec3 uGraphite;\nuniform vec3 uHatch;\nuniform float uEdge;\nvarying float vAlpha;\nvarying vec4 vEdge;\nvarying vec2 vHull;\nvoid main() {",
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
if (vAlpha < 0.002) discard;
float d = (vHull.x - vHull.y) * uHatch.x + uHatch.y;
float w = max(length(vec2(dFdx(d), dFdy(d))), 1e-4);
float off = abs(fract(d + 0.5) - 0.5);
float stroke = clamp((uHatch.z - off) / w + 0.5, 0.0, 1.0);
diffuseColor.rgb = mix(uGround, uPencil, stroke);
diffuseColor.a = vAlpha;
vec3 flatColor = diffuseColor.rgb;`,
      )
      // Its own edges, uEdge buffer px inside it, wherever it flies.
      .replace(
        "#include <opaque_fragment>",
        `outgoingLight = mix(flatColor, outgoingLight, uLit);
vec4 px = vEdge / max(vec4(
length(vec2(dFdx(vEdge.x), dFdy(vEdge.x))),
length(vec2(dFdx(vEdge.y), dFdy(vEdge.y))),
length(vec2(dFdx(vEdge.z), dFdy(vEdge.z))),
length(vec2(dFdx(vEdge.w), dFdy(vEdge.w)))), vec4(1e-4));
float inner = min(min(px.x, px.y), min(px.z, px.w));
outgoingLight = mix(outgoingLight, uGraphite, clamp(uEdge - inner + 0.5, 0.0, 1.0));
gl_FragDepth = 0.0;
#include <opaque_fragment>`,
      );
  };
  return { material, uniforms };
}

/**
 * Hc's flyer (.crew/sprint/121/direction.md 1): a seat's near-side plank out of its seat, in its
 * own frame (`board`'s positions: along its chord, toward its top seam, out of the hull, about the
 * chord's middle), unbent toward its developed shape (`board`, lib/develop.ts) by `uPlace.w`,
 * turned and laid by the quaternion `uTurn`, then scaled by `uScale.x` and set at `uPlace.xyz` in
 * the view's CSS px, under the hull's own projection: it turns about its chord, so no end nears,
 * and lands at the canvas's depth, flat. `uScale.w` is its lift up the screen,
 * in clip space; it is opaque, in the transparent pass, after the card. Both faces are the plank's own, lit as the card with the back's normal flipped, in
 * `uColour` at its lit share, with its own edges in ink, and it takes the near depth. One pass for
 * both faces, or three draws a transparent double-sided mesh twice.
 */
function flyerMaterial() {
  const uniforms = {
    uInk: { value: new Color() },
    uEdge: { value: 1 },
    uTurn: { value: new Vector4() },
    uPlace: { value: new Vector4() },
    uScale: { value: new Vector4() },
    uColour: { value: new Vector4() },
  };
  const material = new MeshStandardMaterial({
    roughness: 1,
    metalness: 0,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    forceSinglePass: true,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "void main() {",
        `attribute vec4 edge;
attribute vec2 board;
uniform vec4 uTurn;
uniform vec4 uPlace;
uniform vec4 uScale;
varying vec4 vEdge;
vec3 turn(vec3 v) {
return v + 2.0 * cross(uTurn.xyz, cross(uTurn.xyz, v) + uTurn.w * v);
}
void main() {`,
      )
      .replace(
        "#include <beginnormal_vertex>",
        "#include <beginnormal_vertex>\nobjectNormal = turn(mix(objectNormal, vec3(0.0, 0.0, 1.0), uPlace.w));",
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvEdge = edge;\ntransformed = uPlace.xyz + uScale.x * turn(mix(transformed, vec3(board, 0.0), uPlace.w));",
      )
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\ngl_Position.y += uScale.w * gl_Position.w;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "void main() {",
        "uniform vec3 uInk;\nuniform float uEdge;\nuniform vec4 uColour;\nvarying vec4 vEdge;\nvoid main() {",
      )
      .replace(
        "#include <color_fragment>",
        "#include <color_fragment>\ndiffuseColor.rgb = uColour.rgb;",
      )
      .replace(
        "#include <opaque_fragment>",
        `outgoingLight = mix(uColour.rgb, outgoingLight, uColour.w);
vec4 px = vEdge / max(vec4(
length(vec2(dFdx(vEdge.x), dFdy(vEdge.x))),
length(vec2(dFdx(vEdge.y), dFdy(vEdge.y))),
length(vec2(dFdx(vEdge.z), dFdy(vEdge.z))),
length(vec2(dFdx(vEdge.w), dFdy(vEdge.w)))), vec4(1e-4));
outgoingLight = mix(outgoingLight, uInk, clamp(uEdge - min(min(px.x, px.y), min(px.z, px.w)) + 0.5, 0.0, 1.0));
gl_FragDepth = 0.0;
#include <opaque_fragment>`,
      );
  };
  return { material, uniforms };
}

/**
 * A seat's plank as Hc's flyer draws it: its positions and normals in its own frame, about its
 * chord's middle, and `board`, the same vertices developed flat in that frame.
 */
export type Board = Piece & { board: Float32Array<ArrayBuffer> };

/**
 * Hc's flyer as the stage draws it: its seat and buffers, and its pose, from its seat (all 0) to
 * laid flat in the face's column (all 1). `turn` is the share of its half turn about its chord;
 * `rise`, in CSS px, its lift up the screen; `travel`, its share of the way from there to `to` (its
 * middle in the canvas's CSS px, and the column's px a hull unit); `lay`, its share of its flatten:
 * its developed shape, its chord level, the column's scale, its lit share gone and its wash gone to
 * the card. Its seat stands open while it flies.
 */
export type Flyer = {
  slot: number;
  board: Board;
  /**
   * Its chord's middle and its own frame's axes, in the model's frame, and its chord's length on
   * its seat and laid flat (lib/model/unloft.ts).
   */
  centre: Vec3;
  basis: readonly [Vec3, Vec3, Vec3];
  chord: readonly [number, number];
  turn: number;
  rise: number;
  travel: number;
  to: readonly [number, number, number];
  lay: number;
};

/**
 * The replay's frame on the stage (lib/model/moment.ts): while the loft plays, each replayed
 * seat's share of the way from the drawing's plank to the one that held it at the base; in the
 * replay, every seat's beat, with the planks' lift and drift and the yard's L in the model's units.
 */
export type ReplayFrame =
  | { rewind: number }
  | ({ beats: readonly Beat[] } & Units);

/** One replayed seat: its slot, its near side's middle and outward normal, and its leaving
 * plank's wash (null for the seat's original). */
export type ReplaySeat = {
  slot: number;
  centre: Vec3;
  normal: Vec3;
  was: number | null;
};

/**
 * The replayed seats in the order, each one's plank as it flies, the drawing's hatch, and the
 * marked still's rim on that drawing (calls.ts, `RIM_WIDE`), in CSS px.
 */
export type ReplaySet = {
  seats: readonly ReplaySeat[];
  pieces: readonly Piece[];
  hatch: PencilMarks["hatch"];
  rim: readonly [number, number, number];
};

export type Stage = ReturnType<typeof createStage>;

/**
 * The scene on `canvas`: the sheet's white card model, whose marks batch is the pencil plank's
 * ticks. With `tally`, /crew's card model (.crew/sprint/36/): the sheet's in a detail's box, its
 * shadow fading out at the box's edges.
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
  const mesh = new Mesh(
    cardGeometry(hull, numbered ? hull.keel : undefined),
    card.material,
  );
  mesh.frustumCulled = false;

  const seams = lines(hull.seams, true);
  const outline = lines(hull.outline, false);
  model.add(mesh, seams.line, outline.line);
  // The tally's ticks (/crew's, and `/`'s since Gc), drawn after the seams they lie on, so at an
  // equal depth they win.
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
  // The tally's ticks (.crew/sprint/36/contract.md, "A tick"; on `/` since Gc, .crew/sprint/113/):
  // the marks batch, one draw, graphite at 1.4 px, each a chord 3.5 units up the near side from the
  // lower edge, which the card bulges past as it does past the tip: they take the tip's lift, and
  // its program. Paint order is plank, edge, ticks, then the tip, so the copper covers the ticks'
  // feet on the edge and nothing covers the copper.
  marks.material.onBeforeCompile = tip.run.material.onBeforeCompile;
  tip.run.line.renderOrder = 2;
  tip.dot.line.renderOrder = 2;
  let pencilled: PencilMarks | null = null;
  /** The pencil plank's share of its pencil look: 1, or less while it washes to its week. */
  let washing = 1;
  let painted: {
    palette: Palette;
    seated: ReadonlySet<string>;
    washes: Washes;
  } | null = null;
  // The replay (.crew/sprint/107/): its seats, the frame being drawn, if any, and whether the
  // marked still's rims show. Its planks off their seats are one draw, shown only while one flies.
  let replay: ReplaySet | null = null;
  /** Each replayed seat's place in the order, by slot. */
  let order = new Map<number, number>();
  let starts: number[] = [];
  let playing: ReplayFrame | null = null;
  let marked = false;
  /** The rim on the drawing shown, in CSS px, and the buffer's px per CSS px. */
  let rim: readonly [number, number, number] = RIM_WIDE;
  let scale = 1;
  const rimAt = () => {
    const shown = card.uniforms.uRim.value;
    shown.set(rim[0] * scale, rim[1] * scale, rim[2] * scale, shown.w);
  };
  /** `/`'s keel: its depth in CSS px (`keel`), and its run's ends on the keel line, aft and fore. */
  let keelDepth = 0;
  const ends = numbered
    ? [KEEL_TIMBER.aft, KEEL_TIMBER.fore].map((x) => nearSide(x, profile(x)))
    : null;
  const keelPx = () =>
    card.uniforms.uKeel.value.set(
      keelDepth * scale,
      KEEL_TIMBER.lit.depth * scale,
      KEEL_TIMBER.ink * scale,
    );
  /** `/`'s press picks against a coarse hull, built at the first pick (`pick`). */
  let proxy: Mesh<BufferGeometry, MeshBasicMaterial> | null = null;
  const ray = new Raycaster();
  const flying = flightMaterial();
  const flight = new Mesh(new BufferGeometry(), flying.material);
  flight.frustumCulled = false;
  flight.visible = false;
  model.add(flight);
  // Hc (.crew/sprint/121/): the flyer, in the view's own frame, not the model's; the seats that
  // stand open; the film over the rest of the ship.
  const flyer = flyerMaterial();
  const flyers = new Mesh(new BufferGeometry(), flyer.material);
  flyers.frustumCulled = false;
  flyers.visible = false;
  scene.add(flyers);
  let flown: Flyer | null = null;
  /** Its outline on the canvas in CSS px as last drawn, its seams' points: what numbers it hides. */
  let outlined: [number, number][] = [];
  let opened: ReadonlySet<number> = new Set();
  let film = 0;
  const swing = new Quaternion();
  const spare = new Vector3();
  const turned = new Quaternion();
  const centre = new Vector3();
  const axes = new Matrix4();
  /**
   * The ink of every line, the tip and the ticks as the tokens give it (the edge in graphite and
   * the tip in copper, as the 2D's: never lit), under the film's share, and the card's film.
   */
  const inked = () => {
    if (!painted) return;
    const { palette } = painted;
    for (const [colour, token] of [
      [edges.uGraphite.value, palette.muted],
      [tip.run.material.color, palette.copper],
      [tip.dot.material.color, palette.copper],
      [seams.material.color, palette.ink],
      [outline.material.color, palette.ink],
      [marks.material.color, palette.muted],
    ] as const) {
      // In sRGB, as the page's veil composited over the canvas (Hb's open look).
      colour
        .set(token)
        .convertLinearToSRGB()
        .lerp(old.set(palette.ground).convertLinearToSRGB(), film)
        .convertSRGBToLinear();
    }
    card.uniforms.uRib.value.w = film;
  };
  /**
   * Each replayed seat's leaving plank, as its seat held it: its week's wash, or the original's.
   */
  let was: Color[] = [];
  const old = new Color();
  /** A seated plank's colour: its week's wash on `/`, else the card. */
  const seatedColour = (palette: Palette, wash: number | undefined) =>
    (wash === undefined ? "" : palette.washes[wash]) || palette.card;
  /**
   * Each plank's state: card where the record seats it (on `/`, its week's wash), a greyer card
   * where it is original, and the pencil's hatch on the film where the sprint in progress is drawn,
   * as the 2D fills it. A replayed seat holds the plank that held it at the base as the loft leaves
   * the paper, turns that plank pencil in place, stands open while its planks are off it, and takes
   * its own plank back home in pencil, which washes to its week. The marked still rims every
   * replayed seat.
   */
  const fillStates = () => {
    if (!painted) return;
    const { palette, seated, washes } = painted;
    const looks = card.uniforms.uLooks.value;
    card.uniforms.uRim.value.w = marked && order.size > 0 ? 1 : 0;
    card.uniforms.uStates.value.forEach((state, i) => {
      const id = PLANKS[i]?.id ?? "";
      const wash = washes.get(id);
      // The pencil's share is its whole look, so its tint is its seat's: the colour it washes to
      // once it merges (Gd).
      tint.set(
        i === DECK || seated.has(id)
          ? seatedColour(palette, wash)
          : palette.old,
      );
      let share = i === pencilled?.slot ? washing : 0;
      const look = looks[i];
      look?.set(0, 0, opened.has(i) ? 1 : 0, 0);
      const j = order.get(i);
      if (j !== undefined) {
        if (marked) look?.setY(1);
        const from = was[j];
        if (playing && "rewind" in playing) {
          if (from) tint.lerp(from, playing.rewind);
        } else if (playing) {
          const beat = playing.beats[j]?.seat;
          if (beat?.look === "was" && from) tint.copy(from);
          if (beat?.look === "open") look?.setX(1);
          share = beat?.pencil ?? 0;
          if (beat?.look === "open") share = 0;
        }
      }
      state.set(tint.r, tint.g, tint.b, share);
    });
  };
  /** The replay's colours from the tokens: the leaving planks', the inside's, the pencil's. */
  const seatColours = () => {
    if (!painted) return;
    const { palette } = painted;
    was = (replay?.seats ?? []).map((seat) =>
      new Color().set(
        seat.was === null ? palette.old : seatedColour(palette, seat.was),
      ),
    );
    const inside = card.uniforms.uInside.value;
    if (palette.dark) {
      inside.set(palette.ground).lerp(old.set(0x000000), REPLAY_INSIDE_DARK);
    } else inside.set(INSIDE_LIGHT);
    card.uniforms.uGround.value.set(palette.ground);
    flying.uniforms.uGround.value.set(palette.ground);
    flying.uniforms.uPencil.value.set(palette.pencil);
    flying.uniforms.uGraphite.value.set(palette.muted);
  };
  /**
   * The replay's planks off their seats at the frame's beats: each one's move and alpha, and the
   * draw range over the run of them in flight. While a seat stands open the card draws both faces,
   * so the gap shows the hull's inside; otherwise its front faces alone, as at rest. Both faces
   * also ink the far side's sheer under the deck's edge (1,011 px at 1440, Probe's read of
   * de71f1f), so the replay's frames before its first gap and after its last plank home are the
   * settled frame's.
   */
  const fly = () => {
    const frame = playing && "beats" in playing ? playing : null;
    card.material.side = frame?.beats.some((beat) => beat.seat.look === "open")
      ? DoubleSide
      : FrontSide;
    const pieces = flying.uniforms.uPieces.value;
    let [first, last] = [-1, -1];
    (replay?.seats ?? []).forEach((seat, j) => {
      const beat = frame?.beats[j];
      const move =
        beat && frame ? movesAt(beat, seat.normal, frame, MOMENT_TURN) : null;
      const shown = beat?.out ? move?.out : beat?.into ? move?.into : null;
      const alpha = beat?.out?.alpha ?? beat?.into?.alpha ?? 0;
      const [x, y, z] = seat.centre;
      pieces[2 * j]?.set(...(shown?.shift ?? [0, 0, 0]), shown?.angle ?? 0);
      pieces[2 * j + 1]?.set(x, y, z, shown ? alpha : 0);
      if (shown && alpha > 0) {
        if (first < 0) first = j;
        last = j;
      }
    });
    flight.visible = first >= 0;
    if (first >= 0) {
      const from = starts[first] ?? 0;
      flight.geometry.setDrawRange(from, (starts[last + 1] ?? from) - from);
    }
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
  /** `/`'s seam light in the scheme painted (Lc); none on /crew. */
  let seam: Seam | null = null;
  /**
   * The light at eased progress e: the card's lit share, and the replay's planks' with it, and the
   * seam light, which comes in as the share does, so frame 1 is the 2D's fills (S4). Its widths
   * follow the hull's settled scale and the buffer's px. The lit line runs from the seam to `lap`
   * px under its ink, which covers its first SEAM_PX / 2: measured from the seam itself, a 1.6 px
   * line showed one partly lit row at 1440. /crew's seam shares are 0.
   */
  const lightAt = (e: number, loft: Loft) => {
    const share = Math.min(1, e * 1.25);
    card.uniforms.uLit.value = share * lit;
    flying.uniforms.uLit.value = share * lit;
    const { lap, lift, shade, dark } = seam ?? SEAM_LIGHT;
    const at = loft.at(1).pose.s;
    card.uniforms.uSeam.value.set(
      (SEAM_PX / 2 + seamPx(lap, at)) * scale,
      seam ? lift * share : 0,
      seamPx(shade, at) * scale,
      seam ? dark * share : 0,
    );
  };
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
  // On `/` the shadow ends SHADOW_UNDER px under the settled hull, fading out over that run
  // (`floor`): x, its end in buffer rows from the top, y, the run, z, the buffer's rows, w, the
  // key's fade. None (x far below) elsewhere. Since sprint 128 it also fades out over SHADOW_FADE
  // px by distance to each box of the band's key, its caption, head and weeks (`keys`), whose
  // opaque film ruled an edge across it (Iris, .crew/sprint/128/direction.md, "The film shadow"):
  // each box's left, top, right and bottom in buffer px from the canvas's top left, or far off.
  const below = { value: new Vector4(1e6, 1, 1, 1) };
  const keys = { value: [new Vector4(), new Vector4(), new Vector4()] };
  if (numbered) {
    shadowMaterial.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uBelow: below, uKeys: keys });
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "void main() {",
          "uniform vec4 uBelow;\nuniform vec4 uKeys[3];\nvoid main() {",
        )
        .replace(
          "#include <alphamap_fragment>",
          `#include <alphamap_fragment>
vec2 at = vec2(gl_FragCoord.x, uBelow.z - gl_FragCoord.y);
diffuseColor.a *= 1.0 - smoothstep(uBelow.x - uBelow.y, uBelow.x, at.y);
for (int i = 0; i < 3; i++) diffuseColor.a *= smoothstep(0.0, uBelow.w, length(max(max(uKeys[i].xy - at, at - uKeys[i].zw), 0.0)));`,
        );
    };
  }
  /** Buffer rows per CSS px, the shadow's end in CSS px from the canvas's top, and the key's boxes. */
  let rows = 1;
  let end: number | null = null;
  let keyed: readonly (readonly number[])[] = [];
  const lay = () => {
    below.value.set(
      end === null ? 1e6 : end * rows,
      SHADOW_UNDER * rows,
      below.value.z,
      SHADOW_FADE * rows,
    );
    keys.value.forEach((key, i) => {
      const [l = -1e6, t = -1e6, r = -1e6, b = -1e6] = keyed[i] ?? [];
      key.set(l * rows, t * rows, r * rows, b * rows);
    });
  };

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
      flying.uniforms.uEdge.value = SEAM_PX * ratio;
      // Hc's flyer's edges at the face strake's 1 px, an open seat's at the 2D's 1.5.
      flyer.uniforms.uEdge.value = ratio;
      card.uniforms.uOpen.value.w = 1.5 * ratio;
      scale = ratio;
      rimAt();
      card.uniforms.uCut.value.setZ(buffer[0] / 2).setW(buffer[1] / 2);
      keelPx();
      outline.material.linewidth = OUTLINE_PX * ratio;
      marks.material.linewidth = MARKS.width * ratio;
    },

    /**
     * Swaps the hull for another level's when the page crosses 768 px: the buffers change, the
     * materials and so the compiled programs stay (.crew/sprint/26/contract.md, "Which drawing").
     */
    load(next: Hull) {
      const old = mesh.geometry;
      mesh.geometry = cardGeometry(next, numbered ? next.keel : undefined);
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
     * Where the shadow ends on `/`, in CSS px from the canvas's top (it fades out over the
     * SHADOW_UNDER px above); null, nowhere. And the band key's boxes it fades out by, each its
     * left, top, right and bottom in CSS px from the canvas's top left (at most three).
     */
    end(at: number | null, boxes: readonly (readonly number[])[] = []) {
      end = at;
      keyed = boxes;
      lay();
    },

    /**
     * `/`'s keel (Vb, .crew/sprint/133/contract.md, VB2): its depth in CSS px, as the shown
     * drawing's form sets it. Its run is lib/keel-timber.ts's, cut plumb on the buffer where its
     * ends' keel line lies, as the 2D cuts them. Frame 1 draws none: the 2D's timber shows through.
     */
    keel(depth: number) {
      keelDepth = depth;
      keelPx();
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
      // The keel in ink, with no wash, its lit edge the film at 45% over it, in sRGB as the 2D's.
      card.uniforms.uKeelInk.value.set(palette.keel);
      card.uniforms.uKeelLit.value
        .set(palette.keel)
        .convertLinearToSRGB()
        .lerp(
          old.set(palette.ground).convertLinearToSRGB(),
          KEEL_TIMBER.lit.alpha,
        )
        .convertSRGBToLinear();
      inked();
      flyer.uniforms.uInk.value.set(palette.ink);
      // An open seat's edge in ink, its frames in graphite, or pencil in dark (Fc's).
      for (const [into, token] of [
        [card.uniforms.uOpen.value, palette.ink],
        [
          card.uniforms.uRib.value,
          palette.dark ? palette.pencil : palette.muted,
        ],
      ] as const) {
        old.set(token);
        into.set(old.r, old.g, old.b, into.w);
      }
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
      seam = numbered ? (palette.dark ? SEAM_DARK : SEAM_LIGHT) : null;
      card.uniforms.uLamp.value.copy(sun.color);
    },

    /**
     * The sprint in progress on the sheet (.crew/sprint/34/): its plank hatched on the film and its
     * edge in graphite (uniforms in the card's and the seams' own draws), and while live its copper
     * tip (two draws), as `marks` lays them on the drawing shown; null leaves the hull as the record
     * has it. `share` under 1: the plank merged, its pencil washing to its week (Gd).
     */
    pencil(marks: PencilMarks | null, share = 1) {
      pencilled = marks;
      washing = share;
      // Merged and washing to its week (Gd, Fb's last beat for one plank): the hatch alone, its
      // graphite edge and copper tip gone.
      const ink = share < 1 ? null : pencilled;
      const { edge } = ink ?? {};
      // The pencil's hatch, or the replay's (the same drawing's): the card's only pencil looks.
      const hatch = pencilled?.hatch ?? replay?.hatch;
      card.uniforms.uHatch.value.set(
        hatch?.scale ?? 0,
        hatch?.phase ?? 0,
        hatch?.half ?? 0,
      );
      fillStates();
      if (edge) edges.uEdge.value.set(edge.x0, edge.x1, edge.top, edge.bottom);
      else edges.uEdge.value.set(1e6, -1e6, -1e6, 1e6);
      for (const [part, positions] of [
        [tip.run, ink?.tip?.run],
        [tip.dot, ink?.tip?.dot],
      ] as const) {
        part.line.visible = Boolean(positions);
        if (!positions) continue;
        const old = part.line.geometry;
        part.line.geometry = lineGeometry(positions, false);
        old.dispose();
      }
    },

    /**
     * The replay's seats on the drawing shown (.crew/sprint/107/): their planks' buffers as they
     * fly, their middles and normals, the planks that held them at the base, and the drawing's
     * hatch, which the card's pencil takes too; null, none.
     */
    replay(next: ReplaySet | null) {
      replay = next;
      rim = next?.rim ?? RIM_WIDE;
      rimAt();
      order = new Map((next?.seats ?? []).map((seat, j) => [seat.slot, j]));
      const old = flight.geometry;
      const built = flightGeometry(next?.pieces ?? []);
      flight.geometry = built.geometry;
      starts = built.starts;
      old.dispose();
      const { hatch } = next ?? {};
      flying.uniforms.uHatch.value.set(
        hatch?.scale ?? 0,
        hatch?.phase ?? 0,
        hatch?.half ?? 0,
      );
      if (hatch && !pencilled) {
        card.uniforms.uHatch.value.set(hatch.scale, hatch.phase, hatch.half);
      }
      seatColours();
      fillStates();
      fly();
    },

    /** The replay's frame the next draw shows; null, the hull as it stands. */
    play(frame: ReplayFrame | null) {
      playing = frame;
      fillStates();
      fly();
    },

    /** The marked still: every replayed seat's pencil rim, or none. */
    rim(on: boolean) {
      if (on === marked) return;
      marked = on;
      fillStates();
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
      flight.visible = Boolean(replay);
      flyers.visible = numbered;
      await renderer.compileAsync(scene, camera);
      flyers.visible = false;
      fly();
    },

    /** Draws one frame at eased progress e. */
    draw(e: number, loft: Loft) {
      const pose = project(loft, e);
      model.position.set(pose.x, pose.y, pose.z);
      model.rotation.set(rad(pose.pitch), rad(pose.yaw), 0, "YXZ");
      model.scale.setScalar(pose.s);
      lightAt(e, loft);
      // The keel's run at e; none at frame 1.
      const [[aft = 0] = [], [fore = 0] = []] = ends
        ? loft.screen(ends, e)
        : [];
      card.uniforms.uCut.value
        .setX(((aft + fore) * scale) / 2)
        .setY(ends && e > 0 ? ((fore - aft) * scale) / 2 : -1);
      shadowMaterial.opacity = darkness * Math.min(1, e * 1.4) * (1 - film);
      shadow.visible = e > 0;
      flyers.visible = Boolean(flown);
      if (painted && flown) {
        const { palette, washes } = painted;
        const { uTurn, uPlace, uScale, uColour } = flyer.uniforms;
        const {
          board,
          chord,
          centre: middle,
          turn,
          travel,
          to,
          lay,
          rise,
        } = flown;
        const [x, y, z] = flown.basis;
        model.updateMatrixWorld();
        // Its own frame in the model's, turned by the model's pose, swung toward the view's own as
        // it lays flat, then its half turn about its chord. Its chord's length on screen runs
        // straight from its seat's to its column's, so no frame shows it larger than both: swinging
        // square to the view lengthens it as the scale goes.
        axes.set(...x, 0, ...y, 0, ...z, 0, 0, 0, 0, 1);
        swing
          .setFromRotationMatrix(axes.transpose())
          .premultiply(model.quaternion);
        const seen = (c: number) =>
          Math.hypot(
            ...centre.copy(X_AXIS).applyQuaternion(swing).toArray().slice(0, 2),
          ) * c;
        const from = pose.s * seen(chord[0]);
        swing.slerp(turned.identity(), lay);
        const scale =
          (from + (to[2] * chord[1] - from) * lay) /
          seen(chord[0] + (chord[1] - chord[0]) * lay);
        swing.multiply(turned.setFromAxisAngle(X_AXIS, turn * Math.PI));
        uTurn.value.set(swing.x, swing.y, swing.z, swing.w);
        centre.set(...middle).applyMatrix4(model.matrixWorld);
        uPlace.value.set(
          centre.x + (to[0] - centre.x) * travel,
          centre.y - (to[1] + centre.y) * travel,
          centre.z * (1 - travel),
          lay,
        );
        uScale.value.set(scale, 0, 0, (2 * rise * (1 - travel)) / height);
        tint
          .set(seatedColour(palette, washes.get(PLANKS[flown.slot]?.id ?? "")))
          .lerp(old.set(palette.card), lay);
        uColour.value.set(
          tint.r,
          tint.g,
          tint.b,
          card.uniforms.uLit.value * (1 - lay),
        );
        // Its seams' points as the shader places them, on the canvas.
        const { position, edge } = board;
        const seam = (k: number) =>
          [...Array(position.length / 3).keys()].filter(
            (v) => (edge[4 * v + k] ?? 1) < 1e-3,
          );
        outlined = [...seam(2), ...seam(3).reverse()].map((v) => {
          const p = centre
            .fromArray(position, 3 * v)
            .lerp(
              spare.set(
                board.board[2 * v] ?? 0,
                board.board[2 * v + 1] ?? 0,
                0,
              ),
              lay,
            )
            .applyQuaternion(swing)
            .multiplyScalar(scale)
            .add(spare.set(uPlace.value.x, uPlace.value.y, uPlace.value.z))
            .applyMatrix4(camera.projectionMatrix);
          return [
            ((p.x + 1) * width) / 2,
            ((1 - p.y - uScale.value.w) * height) / 2,
          ];
        });
      }
      renderer.render(scene, camera);
    },

    /**
     * Hc (.crew/sprint/121/): the flyer's planks, one or two, each one's seat open; and the film's
     * share over the rest of the ship. The next draw shows them.
     */
    unloft(next: Flyer | null, share: number) {
      if (next && next.board !== flown?.board) {
        const { board } = next.board;
        flyers.geometry.dispose();
        // The card's buffers, its slots unread.
        flyers.geometry = cardGeometry({ ...next.board, slot: board });
        flyers.geometry.setAttribute("board", new BufferAttribute(board, 2));
      }
      flown = next;
      opened = new Set(next ? [next.slot] : []);
      film = share;
      fillStates();
      inked();
    },

    /** Hc's flyer's outline on the canvas as last drawn, in CSS px; none when none flies. */
    outline: () => (flown ? outlined : []),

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
     * The tally's ticks, as segment pairs in the model's frame; none hides them. A tick ends square,
     * as the 2D's stroke: its quad alone, two triangles.
     */
    mark(positions: Float32Array) {
      marks.line.visible = positions.length > 0;
      if (!positions.length) return;
      const old = marks.line.geometry;
      marks.line.geometry = lineGeometry(positions, true);
      old.dispose();
    },

    dispose() {
      mesh.geometry.dispose();
      card.material.dispose();
      flight.geometry.dispose();
      flying.material.dispose();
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
    // orthographic frame at 1/D = 0. z maps zHi to −1 and −zHi to 1. The lens looks from the
    // loft's centre, the drawing's middle, which on `/` from 768 px stands off the canvas's middle
    // once the canvas is clipped to the band: the z terms move the vanishing point there.
    const [cx] = loft.centre;
    const cy = loft.rise(e);
    camera.projectionMatrix.set(
      2 / width,
      0,
      (1 - (2 * cx) / width) * invD,
      -1,
      0,
      2 / height,
      ((2 * cy) / height - 1) * invD,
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
