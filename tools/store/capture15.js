// ストア画像の元になるゲーム画面を撮る（文字は後で重ねる）
//   全言語共通：n-2 引っこ抜く瞬間 / n-3 宙を舞う / n-4 着地 / fg-bg フィーチャーグラフィックの背景
//   言語ごと：<lang>-1 タイトル / <lang>-5 街並み（地名入り） / <lang>-6 結果
const { chromium } = require('playwright');
const RAW = __dirname + '/raw/';
const LANGS = (process.argv[2] || 'ja,en,es,pt,de,fr,it,ko,zh-TW,id,ru,vi,tr,th,ar').split(',');
const NEUTRAL = process.argv[3] !== 'skip-neutral';
// FG_ONLY=1 のときは、フィーチャーグラフィックの背景（fg-bg）だけを撮る
const FG_ONLY = process.env.FG_ONLY === '1';
const HIDE = `body.shot #hud,body.shot #arrows,body.shot #corner,body.shot #combo,body.shot #pull-hint{display:none!important}
  body.nolabel #labels,body.nolabel #popups{display:none!important}
  body.pad #overlay{padding-top:96px;align-items:flex-start}`;
async function ready(p) { await p.waitForFunction(() => !document.getElementById('start').disabled, null, { timeout: 180000 }); await p.addStyleTag({ content: HIDE }); }
const waitT = (p, cond) => p.waitForFunction(cond, null, { timeout: 180000, polling: 100 });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const mk = (lang) => b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  if (NEUTRAL && !FG_ONLY) {
    const ctx = await mk('en');
    await ctx.addInitScript(() => { try { localStorage.setItem('hills_pulled', '1'); } catch (_) {} });
    const p = await ctx.newPage();
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto('http://localhost:8766/?lang=en', { waitUntil: 'load' }); await ready(p);
    await p.click('#start');
    await p.evaluate(() => document.body.classList.add('shot', 'nolabel'));
    await p.waitForTimeout(500);
    await p.evaluate(() => {
      const h = window.__hills;
      h.sprouts.forEach(s => { s.state = 'warn'; s.t = -1e9; s.group.position.y = -9999; });
      const s = h.spawnWithTrain('oedo') || h.spawnWithTrain(null);
      s.state = 'grow'; s.grow = 0.16; s.growTime = 1e9; s.mound.scale.set(1, 1, 1); s.group.position.y = -238 * (1 - s.grow);
      const c = h.cam; c.fly = null; c.target.set(s.spot.x - 60, 0, s.spot.z + 40); c.heading = 0.5; c.dist = 520;
      window.__s = s;
    });
    await p.waitForTimeout(4000);
    const pt = await p.evaluate(() => { const s = window.__s; const a = window.__hills.project(s.spot.x, 20, s.spot.z); return { x: a.x, y: a.y }; });
    await p.mouse.move(pt.x, pt.y + 60); await p.mouse.down();
    for (let i = 1; i <= 6; i++) await p.mouse.move(pt.x, pt.y + 60 - i * 6);
    await p.waitForTimeout(2500);
    await p.evaluate(({ x, y }) => {
      const f = document.createElement('div'); f.id = 'finger';
      Object.assign(f.style, { position: 'fixed', zIndex: 40, width: '64px', height: '150px', transform: 'translate(-50%,-100%)', left: (x + 70) + 'px', top: (y + 40) + 'px', pointerEvents: 'none' });
      f.innerHTML = '<svg viewBox="0 0 64 150" width="64" height="150"><path d="M32 4 L58 40 L42 40 L42 104 L22 104 L22 40 L6 40 Z" fill="#ffcf33" stroke="#000" stroke-width="3" opacity=".95"/><circle cx="32" cy="128" r="18" fill="rgba(255,255,255,.75)" stroke="#000" stroke-width="3"/></svg>';
      document.body.appendChild(f);
    }, pt);
    await p.screenshot({ path: RAW + 'n-2.png' }); console.log('n-2', await p.evaluate(() => window.__s.state));
    await p.evaluate(() => document.getElementById('finger').remove());
    await p.mouse.up();
    await p.evaluate(() => { const h = window.__hills, s = window.__s; s.loosen = 0; s.grow = 0.1; const c = h.cam; c.target.set(s.spot.x, 0, s.spot.z); c.heading = 0.5; c.dist = 760; h.yank(s); });
    await waitT(p, () => window.__s.state === 'fly' && window.__s.t > 0.62);
    await p.screenshot({ path: RAW + 'n-3.png' }); console.log('n-3 line', await p.evaluate(() => window.__s.line));
    await waitT(p, () => window.__s.state === 'landed' && window.__s.t > 0.35);
    await p.screenshot({ path: RAW + 'n-4.png' }); console.log('n-4');
    await ctx.close();
  }
  if (NEUTRAL || FG_ONLY) {
    // フィーチャーグラフィックの背景 1024×500
    const fctx = await b.newContext({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 });
    const f = await fctx.newPage();
    await f.goto('http://localhost:8766/?lang=en', { waitUntil: 'load' }); await ready(f);
    await f.click('#start');
    await f.addStyleTag({ content: '#hud,#arrows,#corner,#radar,#combo,#labels,#popups{display:none!important}' });
    await f.evaluate(() => {
      const h = window.__hills;
      h.sprouts.forEach(s => { s.state = 'warn'; s.t = -1e9; s.group.position.y = -9999; });
      const s = h.spawnWithTrain('oedo') || h.sprouts[0];
      s.state = 'grow'; s.grow = 0.2; s.growTime = 1e9; s.mound.scale.set(1, 1, 1);
      const c = h.cam; c.fly = null; c.target.set(s.spot.x + 60, 0, s.spot.z + 40); c.heading = 0.9; c.dist = 650;
      window.__s = s; h.yank(s);
    });
    await f.waitForFunction(() => window.__s.state === 'fly' && window.__s.t > 0.55, null, { timeout: 180000, polling: 100 });
    await f.screenshot({ path: RAW + 'fg-bg.png' }); console.log('fg-bg');
    await fctx.close();
  }
  for (const L of FG_ONLY ? [] : LANGS) {
    const ctx = await mk(L);
    await ctx.addInitScript(() => { try { localStorage.setItem('hills_pulled', '1'); localStorage.setItem('hills_best3d', '8650'); } catch (_) {} });
    const p = await ctx.newPage();
    p.on('pageerror', e => console.log('ERR', L, e.message));
    await p.goto(`http://localhost:8766/?lang=${encodeURIComponent(L)}&t=${Date.now()}`, { waitUntil: 'load' }); await ready(p);
    await p.evaluate(() => document.body.classList.add('pad'));
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${RAW}${L}-1.png` });
    await p.evaluate(() => document.body.classList.remove('pad'));
    await p.click('#start');
    await p.evaluate(() => {
      document.body.classList.add('shot');
      const h = window.__hills; const c = h.cam; c.fly = null;
      c.target.set(700, 0, 250); c.heading = Math.atan2(1460 - 700, -(170 - 250)); c.dist = 380;
    });
    await p.waitForTimeout(4500);
    await p.screenshot({ path: `${RAW}${L}-5.png` });
    await p.evaluate(() => {
      const g = window.__hills.game;
      Object.assign(g, { score: 8650, pulled: 24, trains: 3 });
      Object.assign(g.counts, { gold: 9, good: 8, ok: 4, old: 2, ripe: 1, rooted: 2 });
      g.rooted = 1; g.time = 999;
    });
    await p.waitForTimeout(3000);
    await p.evaluate(() => document.body.classList.add('pad'));
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${RAW}${L}-6.png` });
    console.log('lang', L, await p.evaluate(() => document.documentElement.lang + ' ' + document.documentElement.dir));
    await ctx.close();
  }
  await b.close();
  console.log('DONE');
})();
