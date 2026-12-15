import { startServer, launch, newPage, step } from './_harness.mjs';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const server = await startServer(),
  browser = await launch(),
  errors = [];
try {
  for (const width of [1366, 390, 320, 768]) {
    const touch = width < 1000;
    const ctx = await browser.newContext({
      viewport: { width, height: width === 320 ? 640 : width === 1366 ? 768 : 844 },
      isMobile: touch,
      hasTouch: touch,
      colorScheme: width === 320 ? 'dark' : 'light',
    });
    const p = await newPage(ctx, errors);
    p.setDefaultTimeout(3000);
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const hit = (s) => (touch ? p.tap(s) : p.click(s));
    const status = () => p.evaluate(() => JSON.parse(localStorage.getItem('edvault-iot-lab')));
    const url = server.url + '/IoT-Lab';
    const newRule = (touch ? 'nav' : '#rules') + ' [data-action=new]';
    const showRules = async () => {
      if (touch) await hit('nav [data-action=rules]');
    };
    const rules = touch ? 'dialog' : '#entries';
    const close = () => hit('dialog [data-action=close]');
    const layout = async () => {
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
      assert.ok(
        await p.evaluate(() => {
          const rects = [...document.querySelectorAll('.node')].map((n) => n.getBoundingClientRect());
          return (
            document.querySelector('#scroll').clientHeight > 200 &&
            rects.every((a, i) =>
              rects
                .slice(i + 1)
                .every((b) => a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top),
            )
          );
        }),
      );
    };
    await step(width + ' · запуск із каталогу, обране та тема', async () => {
      await p.goto(server.url + '/catalog');
      await p.fill('[data-q]', 'інтернет речей');
      await hit('[data-id=iot-lab].fav');
      await p.reload();
      await p.waitForSelector('[data-id=iot-lab][aria-pressed=true]');
      const a = p.locator('a[href="IoT-Lab"]');
      assert.equal(await a.locator('progress').count(), 0);
      assert.equal(await a.count(), 1);
      assert.ok(await a.locator('img').evaluate((img) => img.naturalWidth > 0));
      await a.evaluate((el) => el.removeAttribute('target'));
      await hit('a[href="IoT-Lab"]');
      await p.waitForURL(url);
      await p.waitForSelector('#node4');
      await layout();
      await hit('#theme');
      await p.reload();
      assert.equal(await p.getAttribute('html', 'data-theme'), width === 320 ? 'light' : 'dark');
      await hit('#theme');
    });
    await step(width + ' · вправа, обидва стани, повернення до проєкту', async () => {
      await p.goto(url);
      await hit('#node1 .state');
      assert.ok(await p.isEnabled('[data-action=undo]'));
      const before = await status();
      assert.equal(before.devices[2].v, false);
      await hit('header [data-action=help]');
      await hit('dialog [data-action=lesson]');
      for (const selector of [
        '#coach [data-id="3"]',
        '#node1 .state',
        '#coach [data-id="7"]',
        '#node2 .state',
        newRule,
      ]) {
        await hit(selector + '.focus');
      }
      await p.selectOption('[data-key=then]', '0');
      assert.ok(await p.isDisabled('#apply'));
      await p.selectOption('[data-key=then]', '1');
      await hit('#apply');
      await hit('#node1 .state');
      assert.match(await p.innerText('#node2 .state'), /Увімкнено/);
      assert.doesNotMatch(await p.innerText('#coach'), /Готово/);
      await hit('#node1 .state');
      assert.match(await p.innerText('#coach'), /Готово/);
      assert.match(await p.innerText('#node2 .state'), /Вимкнено/);
      await hit('#coach [data-action=leave]');
      assert.deepEqual(await status(), before);
      await layout();
    });
    await step(width + ' · конструктор, поріг, АБО, пауза та перевірка', async () => {
      await p.goto(url);
      await hit(newRule);
      await hit('[data-add]');
      await p.selectOption('[data-key=mode]', 'any');
      await p.fill('[data-key=value]', '100');
      assert.ok(await p.isDisabled('#apply'));
      await p.fill('[data-key=value]', '30');
      await p.selectOption('[data-key=target]', '-8');
      await hit('#apply');
      const data = await status();
      assert.equal(data.devices.length, 6);
      assert.equal(data.devices[5].t, 7);
      assert.equal(data.rules[2].mode, 'any');
      await layout();
      await hit('#node3 .state');
      assert.equal((await status()).devices[5].v, true);
      await showRules();
      await hit(rules + ' [data-action=enable][data-id="2"]');
      if (touch) await close();
      await hit('#node3 .face');
      await p.fill('#reading', '19');
      await hit('[data-action=update]');
      assert.equal((await status()).devices[5].v, true);
      await hit('[data-action=check]');
      assert.match(await p.innerText('dialog'), /паузі/);
      await close();
      await showRules();
      await hit(rules + ' [data-action=edit][data-id="2"]');
      await p.selectOption('[data-key=mode]', 'all');
      await hit('#apply');
      assert.equal((await status()).rules[2].mode, 'all');
    });
    await step(width + ' · імпорт, експорт, пошкоджений файл та скасування', async () => {
      await p.goto(url);
      await hit('[data-action=save]');
      await p.fill('#author', 'Ірина');
      await p.fill('#projectName', 'Моя теплиця');
      const downloading = p.waitForEvent('download');
      await hit('[data-action=download]');
      const f = await downloading;
      assert.match(f.suggestedFilename(), /\.edvault$/);
      const buffer = await readFile(await f.path());
      const data = JSON.parse(buffer);
      assert.deepEqual(data, await status());
      await hit('[data-action=projects]');
      await hit('[data-action=template][data-id="4"]');
      await hit('#replace');
      assert.equal((await status()).devices.length, 1);
      const upload = async (buffer) => {
        await hit('[data-action=projects]');
        const chooser = p.waitForEvent('filechooser');
        await hit('[data-action=open]');
        await (await chooser).setFiles({ name: 'demo.edvault', mimeType: 'application/json', buffer });
      };
      await upload(Buffer.from('{}'));
      await p.waitForSelector('dialog:has-text("Файл не відкрився")');
      await close();
      assert.equal((await status()).devices.length, 1);
      await upload(buffer);
      await hit('#replace');
      assert.deepEqual(await status(), data);
      await p.reload();
      assert.equal(await p.locator('.node').count(), data.devices.length);
      if (touch) await hit('nav [data-action=library]');
      await hit((touch ? 'dialog' : '#library') + ' [data-action=add][data-id="10"]');
      await hit('#node6 .state');
      assert.equal((await status()).devices[6].link, true);
      await hit('[data-action=undo]');
      assert.equal((await status()).devices[6].link, false);
      await layout();
    });
    await step(width + ' · старий JSON, перенесення картки, видалення й відновлення', async () => {
      const old = {
        app: 'IoT-Lab',
        version: 1,
        nextId: 3,
        devices: [
          { id: 0, t: 8, x: 0.5, y: 0.5 },
          { id: 1, t: 3, v: false, link: true, x: 0.2, y: 0.2 },
          { id: 2, t: 7, v: false, link: true, x: 0.8, y: 0.2 },
        ],
        rules: [{ a: 1, b: 2, v: true, out: true }],
      };
      await p.setInputFiles('#file', {
        name: 'old.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(old)),
      });
      await hit('#replace');
      await hit('#node1 .state');
      assert.equal((await status()).devices[2].v, true);
      if (!touch) {
        const box = await p.locator('#node1 .face').boundingBox();
        await p.mouse.move(box.x + 40, box.y + 40);
        await p.mouse.down();
        await p.mouse.move(box.x + 55, box.y + 100, { steps: 8 });
        await p.mouse.up();
        assert.ok((await status()).devices[1].y > 0.25);
      }
      await hit('#node1 .face');
      await hit('dialog [data-action=remove]');
      await hit('#delete');
      assert.equal((await status()).rules.length, 0);
      await hit('[data-action=undo]');
      assert.equal((await status()).rules.length, 1);
      await p.evaluate(() => localStorage.setItem('edvault-iot-lab', '{'));
      await p.reload();
      await p.waitForSelector('#node4');
      assert.match(await p.innerText('#message'), /автозбереження/);
    });
    await ctx.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.close();
}
