// Regenerate both views of the furnished house for browsers without WebGL 2.
import { startServer, newPage } from '../tests/_harness.mjs';
import { writeFile } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--enable-webgl'],
});
const server = await startServer(),
  errors = [];
try {
  const page = await newPage(
    await browser.newContext({ viewport: { width: 1400, height: 1180 }, deviceScaleFactor: 1 }),
    errors,
  );
  await page.goto(server.url + '/IoT-Lab');
  const images = await page.evaluate(async () => {
    const { diorama } = await import('./iotlab/diorama.js');
    const canvas = document.createElement('canvas');
    const scene = diorama(canvas, () => {});
    if (!scene) throw Error('WebGL 2 required for rendering');
    const images = [false, true].map((night) => {
      scene.light(night);
      scene.view({ width: 1400, height: 1180, angle: -0.135, elevation: 0.88, scale: 94, target: [0, 0.65, 0] });
      return canvas.toDataURL('image/webp', 0.93);
    });
    scene.destroy();
    return images;
  });
  if (errors.length) throw Error(errors.join('\n'));
  for (const [i, file] of ['house', 'evening'].entries()) {
    if (!images[i].startsWith('data:image/webp;base64,')) throw Error('Cannot export WebP');
    await writeFile(
      new URL('../iotlab/' + file + '.webp', import.meta.url),
      Buffer.from(images[i].split(',')[1], 'base64'),
    );
  }
} finally {
  await browser.close();
  server.close();
}
