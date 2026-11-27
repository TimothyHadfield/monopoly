// Browser test (fit pass 2026-11-27): a crowded late game still fits and reads at every size.
// 6 players with 12-letter names, you holding 16 deeds (houses, hotels, 2 mortgaged), all six pieces on one space.
//   node tests/fit-ui.mjs        (needs Playwright in ~/.claude/tools; WebKit)
//   MONO_ROOT=<other checkout> runs it against older code.
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import fs from 'node:fs';
const require = createRequire(join(homedir(), '.claude/tools/') + 'x.js');
const pw = require('playwright');
const ROOT = process.env.MONO_ROOT || join(dirname(fileURLToPath(import.meta.url)), '..');

const T = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(join(ROOT, p), (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': T[extname(p)] || 'application/octet-stream' }); r.end(d); } });
});
await new Promise(ok => srv.listen(0, ok));
const url = 'http://localhost:' + srv.address().port + '/?nosw#play';
let failed = 0;
const check = (ok, msg) => { console.log((ok ? '  PASS  ' : '  FAIL  ') + msg); if (!ok) failed++; };

function crowd(phase) {
  const names = ['Bartholomew', 'Alexandria Q', 'Maximilian', 'Christopher', 'Gwendolyn R', 'Montgomery'];
  const st = Engine.newGame(names.map((n, i) => ({ name: n, kind: i ? 'cpu' : 'human', level: 'medium' })), {}, 7);
  const give = (k, ids) => ids.forEach(i => { st.own[i].owner = k; });
  give(0, [1, 3, 6, 8, 9, 16, 18, 19, 5, 15, 25, 12, 28, 21, 23, 24]);
  [1, 3].forEach(i => { st.own[i].houses = 4; }); [6, 8, 9].forEach(i => { st.own[i].houses = 3; });
  [16, 18, 19].forEach(i => { st.own[i].houses = 5; });
  st.own[23].mort = true; st.own[21].mort = true;
  give(1, [11, 13, 14]); give(2, [26, 27, 29]); give(3, [31, 32, 34]); give(4, [37, 39, 35]);
  [11, 13, 14].forEach(i => { st.own[i].houses = 2; }); [37, 39].forEach(i => { st.own[i].houses = 5; });
  st.players.forEach((p, k) => { p.pos = 24; p.cash = [12345, 1890, 765, 2340, 15, 999][k]; });
  st.players[2].cards = ['chance'];
  st.turn = 0;
  if (phase === 'auction') { st.own[24].owner = -1; st.phase = 'auction'; st.auction = { sq: 24, high: 240, bidder: 3, active: [0, 1, 2, 3, 4, 5], idx: 0 }; }
  else { st.phase = 'end'; st.dice = [3, 4]; }
  return st;
}
const SIZES = [['393x659', 393, 659, true], ['320x568', 320, 568, true], ['659x393 sideways', 659, 393, true], ['1280x800', 1280, 800, false], ['1440x900', 1440, 900, false]];

const browser = await pw.webkit.launch();
try {
  for (const [tag, w, h, mob] of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: mob, isMobile: mob });
    await ctx.addInitScript(() => { try { localStorage.setItem('coach-offer:mono-first', '1'); } catch (e) {} });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.goto(url);
    await page.waitForFunction(() => window.MonoApp && window.Engine);
    const put = async ph => {
      await page.evaluate(({ src, ph }) => { MonoApp.S.game = eval('(' + src + ')')(ph); MonoApp.S.gm = { mode: 'cpu' }; MonoApp.render(); }, { src: crowd.toString(), ph });
      await page.waitForTimeout(800);
    };
    await put('end');
    const m = await page.evaluate(() => {
      const r = e => e.getBoundingClientRect(), fs = e => parseFloat(getComputedStyle(e).fontSize);
      const mine = r(document.getElementById('mine'));
      const right = Math.min(innerWidth, mine.right) + 1;
      return {
        page: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
        bar: [...document.querySelectorAll('#mine .mbar .btn')].map(e => ({ t: e.textContent.trim(), out: r(e).right > right || r(e).left < -1, squeezed: e.scrollWidth > e.clientWidth + 1 })),
        names: [...document.querySelectorAll('#seats .pn')].map(e => { const t = e.textContent; return { t, shown: Math.floor(t.length * Math.min(1, e.clientWidth / e.scrollWidth)) }; }),
        cash: [...document.querySelectorAll('#seats [data-cash], #seats .scash .short, #mine [data-cash], #panel .prow .cash')].filter(e => e.offsetWidth).map(e => ({ t: e.textContent, px: fs(e), cut: e.scrollWidth > e.clientWidth + 1 })),
        me: (() => { const e = document.querySelector('#mine .mbar .plate .pn'); if (!e) return ''; const t = e.textContent; return t.slice(0, Math.floor(t.length * Math.min(1, e.clientWidth / e.scrollWidth))); })(),
        deedW: Math.min(...[...document.querySelectorAll('#mine .deed')].map(d => r(d).width)),
        deeds: (() => { const box = document.querySelector('#mine .mdeeds'), b = r(box); return [...box.querySelectorAll('.deed')].filter(d => { const q = r(d); return q.right > b.right + 1 || q.bottom > b.bottom + 1 || q.top < b.top - 1 || q.left < b.left - 1; }).length; })(),
      };
    });
    check(m.page[0] <= w && m.page[1] <= h, `${tag}: no page scroll (${m.page.join('x')})`);
    const badBar = m.bar.filter(b => b.out || b.squeezed);
    check(!badBar.length, `${tag}: your buttons all on screen and unsqueezed (${badBar.map(b => b.t + (b.out ? ' off-screen' : ' squeezed')).join(', ') || m.bar.map(b => b.t).join(' ')})`);
    if (w >= 390) check(m.me.length >= 6, `${tag}: your own name shows at least 6 letters ("${m.me}")`);
    const shortN =m.names.filter(n => n.shown < Math.min(6, n.t.length));
    check(!shortN.length, `${tag}: opponents' names show at least 6 letters (${m.names.map(n => n.t.slice(0, n.shown)).join(', ')})`);
    const badCash = m.cash.filter(c => c.px < 12 || c.cut);
    check(m.cash.length >= 6 && !badCash.length, `${tag}: ${m.cash.length} cash amounts >= 12 px and whole (${badCash.map(c => c.t + ' ' + c.px + 'px' + (c.cut ? ' cut' : '')).join(', ') || 'min ' + Math.min(...m.cash.map(c => c.px)) + 'px'})`);
    check(m.deeds === 0, `${tag}: all 16 of your deeds inside your area (${m.deeds} cut off)`);
    // laptop and sideways have room for more than one row of deeds: use it rather than shrinking the cards
    if (w > h) check(m.deedW >= 30, `${tag}: your deed cards ${Math.round(m.deedW)} px wide (>= 30)`);

    // your deeds as a list: one group per colour set, in board order
    await page.click('#mine .mdeeds');
    await page.waitForSelector('#sheet:not([hidden]) .chip');
    const g = await page.evaluate(() => {
      const sets = [...document.querySelectorAll('#sheet .pset')].map(s => [...s.querySelectorAll('.chip')].map(c => c.dataset.g));
      const sh = document.getElementById('sheet');
      return { sets, chips: document.querySelectorAll('#sheet .chip').length, fits: sh.scrollHeight <= sh.clientHeight + 1, minFont: Math.min(...[...sh.querySelectorAll('.chip')].map(c => parseFloat(getComputedStyle(c).fontSize))) };
    });
    const pure = g.sets.length && g.sets.every(s => s.length && s.every(x => x === s[0]));
    // brown, light blue, orange, red, railroads, utilities
    check(g.chips === 16 && pure && g.sets.length === 6, `${tag}: your deeds list groups by colour set (${g.sets.length} groups, ${g.chips} deeds)`);
    check(g.minFont >= 12, `${tag}: deeds list text ${g.minFont}px`);
    if (w >= 390) check(g.fits, `${tag}: your 16-deed list fits its sheet without scrolling`);
    await page.click('#sheet [data-act="close"]');
    await page.waitForTimeout(300);

    // the auction buttons in the middle of the board
    await put('auction');
    const au = await page.evaluate(() => [...document.querySelectorAll('#center .btn')].map(e => { const b = e.getBoundingClientRect(); return { t: e.textContent, h: Math.round(b.height), out: b.left < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1, squeezed: e.scrollWidth > e.clientWidth + 1 }; }));
    const badAu = au.filter(b => b.out || b.squeezed || b.h < 32);
    check(au.length === 4 && !badAu.length, `${tag}: auction buttons fit (${au.map(b => b.t + ' ' + b.h + 'px').join(', ')})`);
    check(!errs.length, `${tag}: no page errors ${errs.join(' | ')}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  srv.close();
}
console.log(failed ? failed + ' FAILED' : 'all passed');
process.exit(failed ? 1 : 0);
