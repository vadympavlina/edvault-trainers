import { startServer, newPage, step } from './_harness.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const b = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--enable-webgl'],
});
const server = await startServer(),
  errors = [];
try {
  for (const width of [1366, 390, 320, 768]) {
    const mobile = width < 1000,
      flat = width === 320 || width === 768;
    const ctx = await b.newContext({
      viewport: { width, height: width === 1366 ? 768 : width === 320 ? 640 : 844 },
      isMobile: mobile,
      hasTouch: mobile,
      colorScheme: flat ? 'dark' : 'light',
    });
    const p = await newPage(ctx, errors);
    p.setDefaultTimeout(9000);
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    if (flat)
      await p.addInitScript(() => {
        const orig = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (k, ...args) {
          return k.includes('webgl') ? null : orig.call(this, k, ...args);
        };
      });
    const hit = (s) => (mobile ? p.tap(s) : p.click(s));
    const data = () => p.evaluate(() => JSON.parse(localStorage.getItem('edvault-iot-lab')));
    const ready = () => p.waitForSelector('#home[data-renderer="' + (flat ? 'plan' : '3d') + '"]:visible');
    const shot = async (s = '') => {
      if (process.env.HOUSE_SHOTS) {
        await p.waitForTimeout(250);
        await p.screenshot({ path: process.env.HOUSE_SHOTS + '/house' + width + s + '.png' });
      }
    };
    const url = server.url + '/IoT-Lab';
    await step(width + ' · режим, сигнал від датчика й синхронізація схеми', async () => {
      await p.goto(url);
      await hit('[data-action=home]');
      await ready();
      assert.equal(await p.locator('.pin').count(), 4);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
      await shot();
      const beforeLight = await data();
      await hit('[data-camera=light]');
      await p.waitForSelector('#home.evening');
      assert.deepEqual(await data(), beforeLight);
      assert.equal(await p.isVisible('[data-camera=pins]'), !flat);
      if (!flat) {
        await hit('[data-camera=pins]');
        assert.equal(await p.isVisible('#pin1'), false);
        await shot('evening');
        await hit('[data-camera=pins]');
      }
      await hit('[data-camera=light]');
      assert.equal(await p.locator('#pin3 small').innerText(), '20 °C');
      assert.ok(
        await p.evaluate(
          () =>
            document.querySelector('#camera').getBoundingClientRect().right >=
            document.querySelector('[data-camera=expand]').getBoundingClientRect().right - 1,
        ),
      );
      await hit('[data-tool=toggle]');
      assert.equal((await data()).devices[2].v, false);
      assert.equal(await p.locator('.fx4').count(), 0);
      await hit('[data-action=graph]');
      assert.match(await p.innerText('#node2 .state'), /Вимкнено/);
      await hit('#node1 .state');
      await hit('[data-action=home]');
      await p.waitForSelector('.fx4');
      await hit('#pin3');
      await hit('[data-tool=toggle]');
      assert.equal((await data()).devices[4].v, true);
      await p.waitForSelector('.fx5');
      await hit('[data-tool=toggle]');
      await hit('[data-camera=expand]');
      assert.ok(await p.isVisible('body.homeWide'));
      await hit('[data-camera=expand]');
    });
    await step(width + ' · розміщення, зміна кімнати й керування камерою', async () => {
      if (mobile) await hit('nav [data-action=library]');
      await hit((mobile ? 'dialog' : '#library') + ' [data-action=add][data-id="3"]');
      const stage = await p.locator('#stage').boundingBox();
      const pt = { x: stage.width * 0.68, y: stage.height * 0.64 };
      if (mobile) await p.tap('#stage', { position: pt });
      else await p.click('#stage', { position: pt });
      assert.equal(Math.floor((await data()).devices[5].spot / 24), 3);
      await hit('[data-tool=toggle]');
      assert.equal((await data()).devices[5].link, true);
      await hit('[data-tool=move]');
      await p.selectOption('[data-place]', '2');
      assert.equal(Math.floor((await data()).devices[5].spot / 24), 2);
      await shot('focus');
      await hit('[data-camera=reset]');
      if (!mobile) {
        const n = await p.locator('#pin5').boundingBox();
        await p.mouse.move(n.x + n.width / 2, n.y + n.height / 2);
        await p.mouse.down();
        await p.mouse.move(stage.x + stage.width * 0.6, stage.y + stage.height * 0.7, { steps: 4 });
        await p.mouse.up();
        assert.equal(Math.floor((await data()).devices[5].spot / 24), 3);
      }
      await p.selectOption('#room', '0');
      await hit('[data-camera=in]');
      await hit('[data-camera=reset]');
      await hit('#homeList');
      await hit('dialog [data-action=locate][data-id="1"]');
      assert.match(await p.innerText('#inspector'), /Рух/);
    });
    await step(width + ' · файл з координатами, повторне відкриття та скасування', async () => {
      const before = await data();
      await hit('[data-action=save]');
      const f = p.waitForEvent('download');
      await hit('[data-action=download]');
      const buffer = await readFile(await (await f).path());
      assert.deepEqual(JSON.parse(buffer).devices, before.devices);
      await p.goto(url + '?view=home');
      await ready();
      await hit('[data-tool=move]');
      await p.selectOption('[data-place]', '3');
      assert.equal(Math.floor((await data()).devices[1].spot / 24), 3);
      await hit('[data-action=undo]');
      assert.deepEqual((await data()).devices, before.devices);
      await p.setInputFiles('#file', { name: 'house.edvault', mimeType: 'application/json', buffer });
      await hit('#replace');
      assert.deepEqual((await data()).devices, before.devices);
      await hit('[data-action=graph]');
      await p.waitForSelector('#node5 .state');
      await hit('[data-action=home]');
      assert.equal(await p.locator('.pin').count(), 5);
    });
    await step(width + ' · датчики в різних кімнатах і нове правило для поливу', async () => {
      if (mobile) await hit('nav [data-action=new]');
      else await hit('#rules [data-action=new]');
      assert.match(await p.innerText('[data-key=id]'), /Вітальня/);
      await p.selectOption('[data-key=id]', '5');
      await p.selectOption('[data-key=target]', '-8');
      await hit('#apply');
      assert.equal((await data()).rules.length, 3);
      await hit('[data-camera=reset]');
      await hit('#homeList');
      await hit('dialog [data-action=locate][data-id="5"]');
      await hit('[data-tool=toggle]');
      await p.waitForSelector('.fx7');
      assert.equal((await data()).devices[6].v, true);
      await hit('[data-tool=toggle]');
      assert.equal(await p.locator('.fx7').count(), 0);
      await p.reload();
      await ready();
      assert.equal(await p.locator('.pin').count(), 6);
    });
    await ctx.close();
  }
  assert.deepEqual(errors, []);
} finally {
  console.log(errors);
  await b.close();
  server.close();
}
