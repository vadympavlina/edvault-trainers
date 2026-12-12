import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { startServer, newPage } from './_harness.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--enable-webgl'],
});
const server = await startServer();
const errors = [];
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    colorScheme: 'light',
  });
  const p = await newPage(context, errors);
  p.setDefaultTimeout(12000);
  const click = (a) => p.click('[data-a="' + a + '"]');
  const shot = async (n) => {
    if (process.env.LAB_SHOTS) await p.screenshot({ path: process.env.LAB_SHOTS + '/' + n + '.png' });
  };
  const ready = () => p.waitForSelector('#focusHud.ready');
  const done = () => p.waitForSelector('#focusHud', { state: 'hidden' });
  await p.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { value: 2 }));
  await p.goto(server.url + '/catalog');
  await p.locator('a[href="network-lab"]').click();
  await p.waitForSelector('#pin');
  assert.equal(await p.getAttribute('#world', 'data-quality'), 'eco');
  await p.selectOption('#quality', 'detail');
  assert.equal(await p.getAttribute('#world', 'data-quality'), 'detail');
  await p.selectOption('#quality', 'eco');
  assert.equal(await p.getAttribute('#world', 'data-quality'), 'eco');
  console.log('ok  automatic and manual graphics profiles');
  await shot('start');
  assert.equal(await p.locator('#room').isVisible(), true);
  console.log('ok  catalog and 3D');
  await p.click('#pin');
  await ready();
  await shot('pc');
  await click('plug:9:0');
  await done();
  await shot('choose');
  await p.click('#linkChoices [data-id="4"]');
  await ready();
  await shot('switch');
  const busy = p.locator('[data-a="plug:4:1"]');
  assert.equal(await busy.isDisabled(), true);
  await busy.click({ force: true });
  assert.match(await p.innerText('.portStatus'), /зайнято/);
  await click('plug:4:16');
  await done();
  assert.match(await p.innerText('.pair'), /Порт 16/);
  assert.equal(await p.locator('[data-a=finishRoute]').count(), 0);
  await shot('done');
  await click('check');
  assert.match(await p.innerText('dialog'), /Мережа працює/);
  await click('dismiss');
  console.log('ok  two plugs, occupied port, automatic cable');
  await click('route');
  await p.locator('#editBar [data-a=finishRoute]').click();
  await click('save');
  const download = p.waitForEvent('download');
  await click('download');
  const path = await (await download).path();
  await click('empty');
  await click('new:0:1');
  await p.setInputFiles('#file', path);
  await p.waitForSelector('#message:has-text("Проєкт відкрито")');
  await click('check');
  assert.match(await p.innerText('dialog'), /Мережа працює/);
  await click('dismiss');
  console.log('ok  edit route and reopen');
  await p.click('#theme');
  await shot('dark');
  assert.equal(await p.getAttribute('html', 'data-theme'), 'dark');
  await p.reload();
  await p.waitForSelector('#pin');
  await p.setViewportSize({ width: 390, height: 844 });
  assert.equal(await p.inputValue('#quality'), 'eco');
  await shot('phone');
  await p.click('#pin');
  await ready();
  await click('plug:9:0');
  await done();
  await shot('phoneChoose');
  assert.equal(await p.locator('#linkChoices button:visible').count(), 2);
  await p.click('#linkChoices [data-id="4"]');
  await ready();
  await shot('phoneSwitch');
  await click('plug:4:12');
  await done();
  assert.match(await p.innerText('.pair'), /Порт 12/);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  console.log('ok  mobile and dark theme');
  await p.setViewportSize({ width: 1280, height: 800 });
  for (let i = 0; i < 5; i++) {
    await click('rooms');
    await click('pick:' + i);
    await click('new:' + i + ':0');
    await p.waitForSelector('#pin');
  }
  console.log('ok  all five rooms');
  assert.equal(await p.locator('link[rel="icon"]').getAttribute('href'), 'icons/network-lab.svg');
  assert.equal(await p.locator('[data-tool="pos"]').count(), 0);
  await click('rooms');
  await click('pick:2');
  await click('new:2:0');
  await p.waitForSelector('#pin');
  await shot('cafe');
  assert.match(await p.innerText('#pin'), /Каса 02/);
  await p.click('#pin');
  await ready();
  await shot('register');
  await click('plug:7:0');
  await done();
  await p.click('#linkChoices [data-id="4"]');
  await ready();
  await click('plug:4:4');
  await done();
  await click('check');
  assert.match(await p.innerText('dialog'), /Мережа працює/);
  await click('dismiss');
  console.log('ok  register connected');
  await click('view:grid');
  await p.click('[data-tool="pay"]');
  await p.locator('#flat>svg').click();
  await click('check');
  assert.match(await p.innerText('dialog'), /Термінал · вхід вільний/);
  await click('dismiss');
  await click('view:cube');
  await shot('pay');
  await p.click('#pin');
  await ready();
  await click('plug:8:0');
  await done();
  await p.click('#linkChoices [data-id="3"]');
  await ready();
  await click('plug:3:2');
  await done();
  await click('save');
  const cafeDownload = p.waitForEvent('download');
  await click('download');
  const cafeFile = await (await cafeDownload).path();
  await p.setInputFiles('#file', cafeFile);
  await p.waitForSelector('#message:has-text("Проєкт відкрито")');
  await click('check');
  assert.match(await p.innerText('dialog'), /Мережа працює/);
  assert.match(await p.innerText('dialog'), /Платіжні термінали/);
  await click('dismiss');
  console.log('ok  payment terminal and cafe file');
  // A café used to store its registers as PCs, with the same IDs and port numbers.
  const legacy = JSON.parse(await readFile(cafeFile, 'utf8'));
  delete legacy.cafeVersion;
  legacy.devices = legacy.devices.filter((d) => d.t !== 'pay');
  for (const d of legacy.devices) if (d.t === 'pos') d.t = 'pc';
  await p.setInputFiles('#file', {
    name: 'legacy.edvault',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(legacy)),
  });
  await p.waitForSelector('#side:has-text("Каси"):not(:has-text("Платіжні термінали"))');
  await click('check');
  assert.match(await p.innerText('dialog'), /Мережа працює/);
  await click('dismiss');
  await click('empty');
  await click('new:2:1');
  await click('view:grid');
  await p.click('[data-tool="pos"]');
  await p.locator('#flat>svg').click();
  await click('check');
  assert.match(await p.innerText('dialog'), /Каса 01 · вхід вільний/);
  await click('dismiss');
  console.log('ok  legacy café and new register placement');
  const extras = [
    ['board', 'projector'],
    ['console', 'server'],
    ['kiosk', 'orders'],
    ['tv', 'nas'],
    ['phone', 'cabinet'],
  ];
  const saveLab = async () => {
    await click('save');
    const saved = p.waitForEvent('download');
    await click('download');
    return JSON.parse(await readFile(await (await saved).path(), 'utf8'));
  };
  const openLab = async (data) => {
    await p.setInputFiles('#file', {
      name: 'equipment.edvault',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(data)),
    });
    await p.waitForSelector('#message:has-text("Проєкт відкрито")');
  };
  await p.setViewportSize({ width: 1280, height: 800 });
  for (const [room, pair] of extras.entries()) {
    await click('rooms');
    await click('pick:' + room);
    await click('new:' + room + ':0');
    assert.ok(await p.locator('#tools').evaluate((el) => el.scrollHeight <= el.clientHeight + 1));
    const example = await saveLab();
    // Repair the sample's missing cable so that only the added devices need attention.
    const broken = example.devices.find((d) => !d.up && d.t !== 'isp');
    Object.assign(broken, { up: 4, port: 16, inPort: 0 });
    await openLab(example);
    for (const t of extras.flat())
      assert.equal(await p.locator('[data-tool="' + t + '"]').count(), Number(pair.includes(t)));
    await click('view:grid');
    for (const [i, t] of pair.entries()) {
      await p.click('[data-tool="' + t + '"]');
      const spot = await p.locator('#flat>svg').evaluate((svg, i) => {
        const pt = new DOMPoint(i ? 500 : 250, 490).matrixTransform(svg.getScreenCTM());
        return { x: pt.x, y: pt.y };
      }, i);
      await p.mouse.click(spot.x, spot.y);
      await p.waitForSelector('#flat .node[data-id="' + (example.devices.length + 1 + i) + '"]');
    }
    await click('view:cube');
    await click('check');
    assert.equal(await p.locator('dialog [data-id]').count(), 2);
    await click('dismiss');
    for (const [i, t] of pair.entries()) {
      const id = example.devices.length + 1 + i;
      const dual = ['server', 'nas', 'cabinet'].includes(t);
      await click('check');
      await p.click('dialog [data-id="' + id + '"]');
      await ready();
      assert.equal(await p.locator('#focusHud .jackHit').count(), dual ? 2 : 1);
      await shot('jack-' + t);
      await click('plug:' + id + ':' + Number(dual));
      await done();
      await p.click('#linkChoices [data-id="3"]');
      await ready();
      await click('plug:3:' + (2 + i));
      await done();
    }
    const result = await saveLab();
    assert.deepEqual(
      result.devices.slice(-2).map((d) => d.t),
      pair,
    );
    assert.deepEqual(
      result.devices.slice(-2).map((d) => d.inPort),
      [0, Number(['server', 'nas', 'cabinet'].includes(pair[1]))],
    );
    await openLab(result);
    await shot('extra-' + room);
    await click('check');
    assert.match(await p.innerText('dialog'), /Мережа працює/);
    await click('dismiss');
    console.log('ok ', pair);
  }
  assert.deepEqual(errors, []);
} finally {
  if (errors.length) console.error(errors.slice(0, 3));
  await browser.close();
  server.close();
}
