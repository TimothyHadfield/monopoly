// The phone's Back with the rules or My stats open, and every player's lot count readable on the laptop:
// node tests/back-ui.mjs [shotDir]   (needs a browser slot; ROOT=<folder> tests another copy)
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check } from '../tools/back-check.mjs';
const noThanks = async p => { const no = p.getByText('No thanks', { exact: true }); if (await no.isVisible().catch(() => false)) await no.click(); };
const rules = p => p.evaluate(() => MonoApp.openRules());

await check({
  dir: process.env.ROOT || join(dirname(fileURLToPath(import.meta.url)), '..'), shots: process.argv[2], ready: noThanks,
  layers: {
    'My stats': { open: p => p.locator('#meBtn').click(), shown: '.pf-panel', close: '.pf-x' },
    Rules: { open: rules, shown: '.coach-rules', close: '.coach-rules .coach-x' },
  },
  more: async (p, ok, name, { back }) => {
    const see = () => p.evaluate(() => ({ path: location.pathname, rules: COACH.rulesOpen(), sheet: !document.getElementById('sheet').hidden }));
    // four and eight players, names up to the 12 letters allowed, a lot count for everybody
    for (const [n, names] of [[4, ['You', 'Hard 1', 'Medium 2', 'Easy 3']], [8, ['Bartholomew', 'Alexandria Q', 'Maximilian', 'Christopher', 'Gwendolyn R', 'Montgomery', 'Anastasia B', 'Bo']]]) {
      await p.evaluate(names => { const st = Engine.newGame(names.map((x, i) => ({ name: x, kind: i ? 'cpu' : 'human', level: ['easy', 'hard', 'medium'][i % 3] })), {}, 7); [1, 3, 6, 8, 9, 11, 13, 14, 16, 18, 19, 21].forEach((q, i) => { st.own[q].owner = i % names.length; }); st.players.forEach((q, i) => { q.cash = [12345, 1890, 1765, 1340][i % 4]; }); st.phase = 'end'; st.dice = [3, 4]; st.turn = 0; MonoApp.S.game = st; MonoApp.S.gm = { mode: 'cpu' }; MonoApp.render(); }, names);
      await p.waitForTimeout(400);
      for (const w of name === 'laptop' ? [1440, 1280, 1024] : [393]) {
        await p.setViewportSize({ width: w, height: name === 'laptop' ? 900 : 659 }); await p.waitForTimeout(250);
        const r = await p.evaluate(() => [...document.querySelectorAll('.prow')].filter(e => e.offsetWidth).map(e => { const nm = e.querySelector('.name'), sub = nm && nm.querySelector('.sub'); if (!sub) return null; const box = nm.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(sub); const q = rg.getBoundingClientRect(); return { t: nm.innerText.replace(/\s+/g, ' '), cut: q.right > box.right + 1 || q.bottom > box.bottom + 1 || sub.scrollWidth > sub.clientWidth + 1 && getComputedStyle(sub).display !== 'inline' }; }).filter(Boolean));
        if (name === 'laptop') ok(`${n} players at ${w}: every line shows its lots`, r.length === n && !r.some(x => x.cut), r.filter(x => x.cut).concat({ lines: r.length }));
        const pg = await p.evaluate(() => [document.documentElement.scrollWidth <= innerWidth, document.documentElement.scrollHeight <= innerHeight]); ok(`${n} players at ${w}: nothing scrolls`, pg[0] && pg[1], pg);
        if (process.argv[2]) await p.screenshot({ path: `${process.argv[2]}/seats-${n}-${w}.png` });
      }
      if (name === 'laptop') await p.setViewportSize({ width: 1440, height: 900 });
    }
    // rules opened over another sheet: one Back returns to the game
    await p.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'logsheet'; document.getElementById('panel').appendChild(b); b.click(); b.remove(); }); await p.waitForTimeout(250);
    let s = await see(); ok('the game sheet opens', s.sheet, s);
    await rules(p); await p.waitForTimeout(250); s = await see(); ok('rules take its place', s.rules && !s.sheet, s);
    await back(); s = await see(); ok('one Back closes them and stays in the game', s.path === '/game/' && !s.rules && !s.sheet, s);
    // the button in Settings
    await p.locator('[data-tab="settings"]:visible').first().click(); await p.locator('[data-act="rules"]:visible').first().click(); await p.waitForTimeout(250); s = await see(); ok('Settings opens the rules', s.rules, s);
    await back(); s = await see(); ok('Back closes them and Settings stays', s.path === '/game/' && !s.rules && await p.evaluate(() => MonoApp.S.tab) === 'settings', s);
  },
});
