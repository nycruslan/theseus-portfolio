import * as THREE from "three";
import {
  addLights,
  addReflections,
  COLORS,
  makeDuck,
  makeGlass,
  makeMuseum,
  makeRobot,
  ROBOT_COLORS,
  type Robot,
} from "./figures";

// Puts the museum on screen and moves it. React says what is happening through `show`; this never
// decides anything about the game.

export type Mood = "idle" | "talking" | "thinking" | "refused" | "opened";
export type View = { room: number; mood: Mood };
export type Scene = { show: (view: View) => void; dispose: () => void };

const HEAD_HEIGHT = 1.78;
/** Slower than this, in seconds a frame, the 3D would steal time from the buttons. */
const SLOW_FRAME = 0.08;
/** Seconds the guards go on breathing once nothing happens. Longer would need a pause button. */
const RESTLESS = 5;

/** Where each robot stands in each room: one guard at a time, then all three for the finale. */
function standing(robot: number, room: number) {
  if (room < 3) return { x: robot === room ? 0.75 : 9, z: 0.1, size: 1 };
  return { x: 0.3 + robot * 0.95, z: robot === 1 ? 0.5 : -0.3, size: 0.72 };
}

type Moment = {
  view: View;
  time: number;
  /** Seconds since the view last changed. */
  since: number;
  ease: number;
  pointer: THREE.Vector2;
  calm: boolean;
  /** How much the guards move by themselves, from 1 down to 0 as they settle. */
  life: number;
};

const EYES_OPEN = {
  idle: 1,
  talking: 1.15,
  refused: 1,
  thinking: 0.55,
  opened: 1.45,
};

/** Moves one robot a step nearer to where, and how, it should be standing. */
function poseRobot(robot: Robot, index: number, moment: Moment) {
  const { root, head, eyes } = robot;
  const { view, time, since, ease, pointer, calm, life } = moment;
  const toward = THREE.MathUtils.lerp;
  const thinking = view.mood === "thinking";

  const place = standing(index, view.room);
  root.position.x = toward(root.position.x, place.x, ease * 0.7);
  // A few quick bounces while it speaks, so every reply is answered in the room too.
  const speaking = view.mood === "talking" && !calm && index === view.room;
  root.position.y = speaking
    ? Math.abs(Math.sin(since * 9)) * 0.09 * Math.exp(-since * 1.6)
    : 0;
  root.position.z = toward(root.position.z, place.z, ease);
  root.scale.setScalar(toward(root.scale.x, place.size, ease));

  const breath = Math.sin(time * 2 + index) * 0.02 * life;
  const refusing = view.mood === "refused" && since < 0.9;
  const shake = refusing ? Math.sin(since * 16) * 0.28 : 0;
  const turn = thinking ? -0.35 : pointer.x * 0.5;
  head.position.y = HEAD_HEIGHT + breath;
  head.rotation.y = toward(head.rotation.y, turn + shake, ease);
  head.rotation.x = toward(
    head.rotation.x,
    thinking ? -0.2 : -pointer.y * 0.25,
    ease,
  );
  head.rotation.z = toward(head.rotation.z, thinking ? 0.16 : 0, ease);

  const blinking = life === 1 && (time + index * 1.3) % 4.2 < 0.12;
  const open = blinking ? 0.1 : EYES_OPEN[view.mood];
  for (const eye of eyes) eye.scale.y = toward(eye.scale.y, open, 0.5);
}

const DUCK_HOME = new THREE.Vector3(-1.25, 1.46, 0);
const DUCK_FREE = new THREE.Vector3(-0.5, 1.75, 2.1);
const GLASS_SHUT = 1.83;

/** Without a usable graphics chip, 3D is drawn on the main processor, which starves the page. */
function drawsInSoftware(renderer: THREE.WebGLRenderer) {
  const gl = renderer.getContext();
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL);
  return /swiftshader|llvmpipe|software|basic render/i.test(String(name));
}

export function createScene(
  canvas: HTMLCanvasElement,
  onDuck: () => void,
): Scene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const weak = drawsInSoftware(renderer);
  renderer.shadowMap.enabled = !weak;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.wall);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);

  const duck = makeDuck();
  duck.position.copy(DUCK_HOME);
  const glass = makeGlass();
  glass.position.set(-1.25, GLASS_SHUT, 0);
  const robots = ROBOT_COLORS.map(makeRobot);
  robots.forEach(({ root }, index) => {
    root.position.x = standing(index, 0).x;
  });
  scene.add(makeMuseum(), duck, glass, ...robots.map(({ root }) => root));
  addLights(scene, weak ? null : renderer);

  let view: View = { room: 0, mood: "idle" };
  let changedAt = 0;
  let wokenAt = 0;
  let resting = false;
  let squeezedAt = -10;
  let frame = 0;
  let onScreen = true;
  let slowFrames = 0;
  let ready = false;
  let gone = false;
  const pointer = new THREE.Vector2();
  const stillness = matchMedia("(prefers-reduced-motion: reduce)");
  /** Draw only when something changes: the visitor asked for it, or the machine can't keep up. */
  let calm = weak || stillness.matches;
  const clock = new THREE.Timer();

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(weak ? 1 : Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    const wide = width > 860;
    camera.aspect = width / height;
    // Far enough back to fit the duck and the guard, whatever the shape of the window.
    const distance = Math.max(
      wide ? 9 : 7.4,
      (wide ? 14.4 : 7.6) / camera.aspect,
    );
    camera.position.set(0, 1.9, distance);
    camera.lookAt(0, wide ? 1.35 : 1.45, 0);
    // The words sit on the left of a wide window, so the museum moves to the right.
    if (wide)
      camera.setViewOffset(width, height, -width * 0.215, 0, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  function pose(time: number, ease: number) {
    const toward = THREE.MathUtils.lerp;
    const opened = view.mood === "opened";
    const since = time - changedAt;
    const awake = wokenAt + RESTLESS - time;
    const life = calm ? 0 : THREE.MathUtils.clamp(awake, 0, 1);
    glass.position.y = toward(
      glass.position.y,
      opened ? 5.5 : GLASS_SHUT,
      ease * 0.6,
    );

    const target = opened ? DUCK_FREE : DUCK_HOME;
    duck.position.lerp(target, ease * 0.6);
    const hop =
      opened && !calm
        ? Math.abs(Math.sin(since * 5)) * Math.exp(-since * 0.7)
        : 0;
    const squeeze =
      Math.exp(-(time - squeezedAt) * 5) *
      Math.cos((time - squeezedAt) * 22) *
      0.22;
    duck.scale.set(1 + squeeze, 1 - squeeze + hop * 0.12, 1 + squeeze);
    duck.position.y += hop * 0.09;

    robots.forEach((robot, index) => {
      poseRobot(robot, index, {
        view,
        time,
        since,
        ease,
        pointer,
        calm,
        life,
      });
    });
  }

  /** Jump to the end of a change and draw it once. */
  function drawStill() {
    if (!ready) return;
    // Long after whatever just happened, so every movement has finished.
    const settled = clock.getElapsed() + 100;
    for (let step = 0; step < 60; step++) pose(settled, 1);
    renderer.render(scene, camera);
  }

  function loop() {
    frame = requestAnimationFrame(loop);
    clock.update();
    slowFrames = clock.getDelta() > SLOW_FRAME ? slowFrames + 1 : 0;
    if (slowFrames > 4) {
      calm = true;
      run();
      return;
    }
    pose(clock.getElapsed(), 1 - Math.exp(-clock.getDelta() * 8));
    renderer.render(scene, camera);
    if (clock.getElapsed() - wokenAt > RESTLESS) {
      cancelAnimationFrame(frame);
      resting = true;
    }
  }

  function run() {
    cancelAnimationFrame(frame);
    resting = false;
    clock.update();
    wokenAt = clock.getElapsed();
    if (!ready || !onScreen || document.hidden) return;
    if (calm) drawStill();
    else loop();
  }

  /** Something happened, so the guards have a reason to move again. */
  function wake() {
    if (resting) run();
    else wokenAt = clock.getElapsed();
  }

  function settle() {
    calm = weak || stillness.matches;
    run();
  }

  function look(event: PointerEvent) {
    pointer.set(
      (event.clientX / innerWidth) * 2 - 1,
      1 - (event.clientY / innerHeight) * 2,
    );
    if (!calm) wake();
  }

  function press(event: MouseEvent) {
    const box = canvas.getBoundingClientRect();
    const at = new THREE.Vector2(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(at, camera);
    if (!ray.intersectObject(duck, true).length) return;
    if (!calm) wake();
    squeezedAt = clock.getElapsed();
    onDuck();
  }

  /** The browser took the graphics chip away and gave it back: draw again what was on it. */
  function redraw() {
    if (!weak) addReflections(scene, renderer);
    run();
  }

  const sizes = new ResizeObserver(() => {
    resize();
    if (calm) drawStill();
    else wake();
  });
  const sight = new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? true;
    run();
  });
  sizes.observe(canvas);
  sight.observe(canvas);
  addEventListener("pointermove", look, { passive: true });
  canvas.addEventListener("click", press);
  canvas.addEventListener("webglcontextrestored", redraw);
  document.addEventListener("visibilitychange", run);
  stillness.addEventListener("change", settle);
  resize();
  // The graphics chip prepares in the background, so the page stays quick to answer.
  void renderer.compileAsync(scene, camera).then(() => {
    if (gone) return;
    ready = true;
    run();
  });

  return {
    show(next) {
      view = next;
      if (!calm) wake();
      changedAt = clock.getElapsed();
      if (calm) drawStill();
    },
    dispose() {
      gone = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      removeEventListener("pointermove", look);
      canvas.removeEventListener("click", press);
      canvas.removeEventListener("webglcontextrestored", redraw);
      document.removeEventListener("visibilitychange", run);
      stillness.removeEventListener("change", settle);
      scene.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return;
        node.geometry.dispose();
        node.material.dispose();
      });
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
