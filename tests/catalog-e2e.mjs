import { startServer, launch, newPage, step } from './_harness.mjs';
import assert from 'node:assert/strict';
const browser = await launch(), server = await startServer(), errors = [];
const count = 11;
try {
  for (const width of [1366,390,320]) {
    const ctx = await browser.newContext({ viewport:{width,height:width===1366?910:844}, hasTouch:width<500, isMobile:width<500, colorScheme:width===320?'dark':'light' });
    const p = await newPage(ctx,errors);
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    p.setDefaultTimeout(3300);
    const press = async selector => {
      const el = p.locator(selector).first();
      if(width<500)await el.tap();else await el.click();
    };
    const shot = async name => {
      if(!process.env.CATALOG_SHOTS)return;
      await p.waitForTimeout(200);
      await p.screenshot({path:process.env.CATALOG_SHOTS+'/trainers-'+name+'-'+width+'.png',clip:{x:0,y:0,width,height:width===1366?910:844},animations:'disabled'});
    };
    await p.goto(server.url+'/catalog');
    await step(width+' · картки, обране, фільтри та тема',async()=>{
      await p.waitForSelector('article');
      assert.equal(await p.locator('article').count(),count);
      assert.ok(await p.evaluate(()=>Array.from(document.images).every(i=>i.naturalWidth)));
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
      await shot('cards');
      await press('.fav');
      await press('[data-cat=favorites]');
      assert.equal(await p.locator('article').count(),1);
      await press('[data-view=list]');
      await press('#theme');
      await p.reload();
      await p.waitForSelector('.list article');
      assert.equal(await p.getAttribute('html','data-theme'),width===320?'light':'dark');
      assert.equal(await p.locator('.fav[aria-pressed=true]').count(),1);
      await shot('list');
      await p.fill('[data-q]','zzzzzzzz');
      assert.equal(await p.locator('article').count(),0);
      await press('[data-reset]');
      await press('[data-view=grid]');
      await press('#theme');
      assert.equal(await p.locator('article').count(),count);
    });
    await step(width+' · реальний формат прогресу, розкладки та скидання',async()=>{
      await p.evaluate(()=>{
        localStorage.setItem('edvault-mouse',JSON.stringify({best:{'click-1':{stars:1},'click-2':{stars:0},obsolete:{stars:3}}}));
        localStorage.setItem('edvault-typing',JSON.stringify({best:{uk:{'home-ао':{stars:3}},en:{'home-fj':{stars:2}}}}));
        localStorage.setItem('edvault-files','{');
      });
      await p.reload();
      await p.waitForSelector('[data-progress=mouse-trainer] progress[value="1"]');
      await p.waitForSelector('[data-progress=typing-trainer] progress[value="2"][max="51"]');
      assert.equal(await p.locator('[data-progress=files-trainer]').textContent(),'Прогрес недоступний');
      assert.equal(await p.locator('a[href=network-lab] progress').count(),0);
      await press('[data-cat=basics]');
      assert.equal(await p.locator('article').count(),5);
      const other=await ctx.newPage();
      await other.goto(server.url+'/catalog');
      await other.evaluate(()=>localStorage.removeItem('edvault-mouse'));
      await p.waitForSelector('[data-progress=mouse-trainer] progress[value="0"]');
    });
    await ctx.close();
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); server.close(); }
