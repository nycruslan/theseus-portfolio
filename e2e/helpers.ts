import type { Page } from "@playwright/test";

/**
 * Test browsers have no graphics chip, and without one the 3D holds still. Claims one, and skips the
 * drawing itself, which takes a chip no time but can hold up a test machine for half a minute.
 */
export async function claimGraphicsChip(page: Page) {
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype;
    gl.drawElements = () => {};
    gl.drawArrays = () => {};
    gl.getParameter = new Proxy(gl.getParameter, {
      apply: (read, context, [name]) =>
        name === 0x9246
          ? "A graphics chip"
          : Reflect.apply(read, context, [name]),
    });
  });
}
