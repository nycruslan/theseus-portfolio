import type { Page } from "@playwright/test";

/** Test browsers have no graphics chip, and without one the 3D holds still. Claims one. */
export async function claimGraphicsChip(page: Page) {
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype;
    gl.getParameter = new Proxy(gl.getParameter, {
      apply: (read, context, [name]) =>
        name === 0x9246
          ? "A graphics chip"
          : Reflect.apply(read, context, [name]),
    });
  });
}
