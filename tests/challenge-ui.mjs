// Challenge games + game log, headless: node tests/challenge-ui.mjs <url> [shotDir]
import { check } from '../../_profile/tools/challenge-check.mjs';
// plays n decisions (everybody's, by the game's own computer); true when the game is over
const steps = (p, n) => p.evaluate((n) => {
  const E = window.Engine, A = window.AI, M = window.MonoApp;
  for (let i = 0; i < n; i++) { const G = M.S.game; if (!G || G.phase === 'over') return true; const me = E.actor(G), a = A.choose(G, me).action; M.doAction(a, G.players[me].kind === 'human'); }
  return M.S.game.phase === 'over';
}, n);
await check({
  game: 'monopoly', url: process.argv[2], out: process.argv[3],
  init: () => { try { if (!localStorage.getItem('monopoly:v1')) localStorage.setItem('monopoly:v1', JSON.stringify({ settings: { speed: 'fast', coach: false }, setup: { seats: [{ name: 'You', kind: 'human' }, { name: 'Ada', kind: 'cpu', level: 'easy' }, { name: 'Bo', kind: 'cpu', level: 'easy' }], rules: { roundLimit: 20 } } })); } catch (e) {} },
  ready: async (p) => { await p.waitForTimeout(500); const no = p.getByText('No thanks', { exact: true }); if (await no.isVisible().catch(() => false)) await no.click(); },
  start: async (p) => { await p.waitForTimeout(400); await p.click('#center [data-act="start"]'); await p.waitForTimeout(400); },
  off: (p) => p.evaluate(() => !document.querySelector('[data-act="undo"], [data-act="hint"]')),
  move: async (p) => { await steps(p, 8); await p.waitForTimeout(300); if (!(await p.evaluate(() => MonoApp.S.gm.thrown))) throw new Error('you have not thrown'); },
  resume: async () => {},
  leave: (p) => p.evaluate(() => { const b = document.querySelector('#panel [data-act="newgame"], #sheet [data-act="newgame"]'); if (b) b.click(); else { document.querySelector('[data-act="logsheet"]').click(); document.querySelector('#sheet [data-act="newgame"]').click(); } }),
  home: async (p) => { await p.waitForTimeout(300); },
  lost: () => { const s = JSON.parse(localStorage['monopoly:v1']); s.game = null; localStorage['monopoly:v1'] = JSON.stringify(s); },
  finish: async (p) => { for (let i = 0; i < 400; i++) { if (await steps(p, 10)) return; await p.waitForTimeout(5); } },
  finishMs: 8000, need: ['n', 'f', 'k', 'l', 'v', 'o', 'sc', 'os'], x: ['place', 'sets', 'houses', 'peak', 'rentIn', 'rentOut', 'jail'],
  verify: (g, p) => p.evaluate((g) => { const st = MonoApp.S.game, w = st.players.map((q, k) => (q.out ? 0 : Math.round(Money.netWorth(st, k)))); return g.sc === w[0] && g.k === st.round && g.x.peak >= g.sc && (g.x.place === 1) === (g.r !== 'l') && (g.x.rentIn > 0 || g.x.rentOut > 0) ? true : JSON.stringify([w, st.round]); }, g),
});