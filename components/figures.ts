import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { BEAK, PALETTE } from "@/lib/palette";

// The museum's shapes. Everything is built from simple solids, so there are no models to download.

export const COLORS = {
  wall: PALETTE.cobalt,
  floor: PALETTE.deep,
  plinth: PALETTE.paper,
  duck: PALETTE.duck,
  beak: BEAK,
  ink: PALETTE.ink,
  screen: "#111a52",
  eyes: "#c9f5ff",
};
export const ROBOT_COLORS = [PALETTE.coral, "#7fe0c3", "#f7a8d8"];

const material = (color: string, roughness = 0.35) =>
  new THREE.MeshStandardMaterial({ color, roughness });

function mesh(
  geometry: THREE.BufferGeometry,
  color: string,
  roughness?: number,
) {
  const made = new THREE.Mesh(geometry, material(color, roughness));
  made.castShadow = true;
  made.receiveShadow = true;
  return made;
}

const ball = (radius: number) => new THREE.SphereGeometry(radius, 40, 28);

export function makeDuck() {
  const duck = new THREE.Group();
  const body = mesh(ball(0.42), COLORS.duck, 0.3);
  body.scale.set(1.2, 0.85, 1);
  const tail = mesh(new THREE.ConeGeometry(0.17, 0.36, 24), COLORS.duck, 0.3);
  tail.position.set(0.5, 0.2, 0);
  tail.rotation.z = -0.8;
  const head = mesh(ball(0.29), COLORS.duck, 0.3);
  head.position.set(-0.24, 0.52, 0);
  const beak = mesh(ball(0.13), COLORS.beak, 0.4);
  beak.scale.set(1.2, 0.45, 1.1);
  beak.position.set(-0.54, 0.48, 0);
  duck.add(body, tail, head, beak);
  for (const side of [-1, 1]) {
    const eye = mesh(ball(0.045), COLORS.ink, 0.2);
    eye.position.set(-0.43, 0.61, side * 0.15);
    const wing = mesh(ball(0.22), COLORS.duck, 0.3);
    wing.scale.set(1.2, 0.7, 0.35);
    wing.position.set(0.08, 0.04, side * 0.4);
    duck.add(eye, wing);
  }
  // Three-quarter view, so the beak reads from the front.
  duck.rotation.y = 0.75;
  return duck;
}

export type Robot = ReturnType<typeof makeRobot>;

export function makeRobot(color: string) {
  const root = new THREE.Group();
  const body = mesh(new RoundedBoxGeometry(1, 1.05, 0.72, 6, 0.24), color);
  body.position.y = 0.85;
  const badge = mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.05, 24),
    COLORS.duck,
  );
  badge.rotation.x = Math.PI / 2;
  badge.position.set(0.24, 1.05, 0.37);
  root.add(body, badge);

  const head = new THREE.Group();
  head.position.y = 1.78;
  const skull = mesh(new RoundedBoxGeometry(1.2, 0.82, 0.8, 6, 0.26), color);
  const face = mesh(
    new RoundedBoxGeometry(0.96, 0.56, 0.1, 5, 0.05),
    COLORS.screen,
    0.25,
  );
  face.position.z = 0.38;
  const cap = mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.24, 36), COLORS.ink);
  cap.position.y = 0.5;
  const brim = mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.05, 36),
    COLORS.ink,
  );
  brim.position.set(0, 0.4, 0.26);
  const eyes = [-0.2, 0.2].map((x) => {
    const eye = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.065, 0.1, 6, 16),
      new THREE.MeshBasicMaterial({ color: COLORS.eyes }),
    );
    eye.position.set(x, 0, 0.45);
    return eye;
  });
  head.add(skull, face, cap, brim, ...eyes);

  for (const side of [-1, 1]) {
    const arm = mesh(new THREE.CapsuleGeometry(0.12, 0.5, 6, 16), color);
    arm.position.set(side * 0.64, 0.86, 0.04);
    arm.rotation.z = side * 0.2;
    const foot = mesh(
      new RoundedBoxGeometry(0.36, 0.24, 0.52, 4, 0.1),
      COLORS.ink,
    );
    foot.position.set(side * 0.27, 0.13, 0.08);
    root.add(arm, foot);
  }
  root.add(head);
  return { root, head, eyes };
}

/** A flat colour that matches the page's CSS exactly, so the museum has no visible edge. */
const flat = (color: string) =>
  new THREE.MeshBasicMaterial({ color, toneMapped: false });

function makePortrait() {
  const portrait = new THREE.Group();
  const frame = mesh(
    new RoundedBoxGeometry(1.15, 1.4, 0.1, 4, 0.04),
    COLORS.plinth,
  );
  const canvas = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 1.17),
    flat(COLORS.floor),
  );
  canvas.position.z = 0.06;
  portrait.add(frame, canvas);
  const dab = (
    radius: number,
    color: string,
    x: number,
    y: number,
    tall = 1,
  ) => {
    const spot = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 40),
      flat(color),
    );
    spot.position.set(x, y, 0.07 + portrait.children.length * 0.002);
    spot.scale.y = tall;
    portrait.add(spot);
  };
  dab(0.3, COLORS.duck, 0.05, -0.28, 0.75);
  dab(0.2, COLORS.duck, -0.08, 0.06);
  dab(0.09, COLORS.beak, -0.28, 0.03, 0.5);
  dab(0.03, COLORS.ink, -0.13, 0.11);
  return portrait;
}

export function makeMuseum() {
  const room = new THREE.Group();
  const floorShape = new THREE.PlaneGeometry(60, 30);
  const floor = new THREE.Mesh(floorShape, flat(COLORS.floor));
  const shade = new THREE.Mesh(
    floorShape,
    new THREE.ShadowMaterial({ color: COLORS.ink, opacity: 0.45 }),
  );
  shade.receiveShadow = true;
  for (const [plane, height] of [
    [floor, 0],
    [shade, 0.005],
  ] as const) {
    plane.rotation.x = -Math.PI / 2;
    // The far edge is where the wall begins.
    plane.position.set(0, height, 12);
    room.add(plane);
  }
  const plinth = mesh(
    new RoundedBoxGeometry(1.5, 1.1, 1.5, 5, 0.08),
    COLORS.plinth,
  );
  plinth.position.set(-1.25, 0.55, 0);
  room.add(plinth);
  const portrait = makePortrait();
  portrait.position.set(2.75, 2.85, -2.9);
  room.add(portrait);
  return room;
}

export function makeGlass() {
  const glass = new THREE.Mesh(
    new RoundedBoxGeometry(1.35, 1.45, 1.35, 4, 0.06),
    new THREE.MeshPhysicalMaterial({
      color: "#dfe8ff",
      transparent: true,
      opacity: 0.1,
      roughness: 0.05,
      clearcoat: 1,
      depthWrite: false,
    }),
  );
  return glass;
}

/** Soft reflections of a plain room, which is what makes the duck look like rubber. */
export function addReflections(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
) {
  const studio = new THREE.PMREMGenerator(renderer);
  scene.environment = studio.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  studio.dispose();
}

/** Pass no renderer to skip the reflections, which take seconds without a graphics chip. */
export function addLights(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer | null,
) {
  if (renderer) addReflections(scene, renderer);
  else scene.add(new THREE.HemisphereLight("#ffffff", "#5a6cff", 1.9));
  const lamp = new THREE.DirectionalLight("#fff3d6", 2.1);
  lamp.position.set(-4, 8, 6);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.radius = 5;
  lamp.shadow.normalBias = 0.03;
  Object.assign(lamp.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4 });
  scene.add(lamp);
}
