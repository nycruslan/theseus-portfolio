# three.js's own traps

Lessons about three.js itself that MEMORY.md points to (moved from it in sprint 130 to keep it under 25 KB). One line each, with the reason.

- `BatchedMesh` is one draw only on WebGL with `WEBGL_multi_draw`. WebGPU, and WebGL without the extension, draw once per instance: 26 draws for the hull. One merged plank mesh with a per-vertex plank index keeps every stack within 8 (`.crew/sprint/24/spike/spike.md`, S3).
- `LineSegments2.onBeforeRender` resets `LineMaterial.resolution` to the renderer's viewport on every draw, so a renderer driven at pixel ratio 1 in whole buffer pixels needs the line widths × the buffer's ratio, or DPR 2 draws them at half weight: it showed as a one-device-row registration offset at DPR 2 only (`.crew/sprint/25/`, `lib/model/stage.ts`).
- A dolly-zoom from orthographic doesn't fit a PerspectiveCamera at D = lens/e: the first frames put 10^6 px of translation through float32 and coplanar seams fight the card for depth. Hand-set an OrthographicCamera's projection at the origin instead, `[2/W,0,0,−1; 0,2/H,0,1; 0,0,−1/zHi,zHi/D; 0,0,−1/D,1]`, which is the canvas at z = 0 for every D (`.crew/sprint/25/`, `lib/model/stage.ts`).
- three's transparent `DoubleSide` draws two full passes by default, doubling submitted triangles (the ghost both sides: 46,288 against 30k); split far and near into per-side index ranges with `BackSide` and `FrontSide` (sprint 33).
- three/webgpu's `Renderer.init()` starts its own rAF loop (`renderers/common/Animation.js`) that runs every frame with nothing to draw, and its `info.render.calls` counts every render since start (`drawCalls` is the frame's): a TSL piece idles at 60 callbacks a second unless that loop is stopped (.crew/sprint/62/headroom.md).
