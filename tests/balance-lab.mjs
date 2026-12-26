import { createServer } from 'vite';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
const app = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
const original = Math.random;
try {
  const { HERO_LIST: H, HERO_MAP: M } = await app.ssrLoadModule('/src/data/heroes.ts');
  const { TRAIT_DEFS: D } = await app.ssrLoadModule('/src/data/traits.ts');
  const { rollShop, createInitialPool, SHOP_ODDS, getRoundIncome, gainXP } =
    await app.ssrLoadModule('/src/engine/economy.ts');
  const { initCombatState, stepCombat } = await app.ssrLoadModule('/src/engine/combat.ts');
  const { isMarket } = await app.ssrLoadModule('/src/engine/calendar.ts');
  const seed = Number(process.argv[3] || 20261225),
    N = Number(process.argv[4] || 48);
  let state = seed;
  const rng = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  Math.random = rng;
  const pick = (a) => a[Math.floor(rng() * a.length)];
  let battles = 0,
    time = 0,
    timeout = 0;
  function fight(a, b, seed, star) {
    state = seed;
    const map = (h, i) => ({
      heroId: h.id,
      star,
      row: h.stats.range === 1 ? 4 : 6,
      col: [3, 1, 5, 2, 4, 0, 6][i],
    });
    const game = initCombatState(
      a.map((h, i) => ({ uid: 'p' + i, ...map(h, i), location: { kind: 'board', ...map(h, i) } })),
      b.map((h, i) => ({ ...map(h, i), row: 7 - map(h, i).row })),
    );
    for (let i = 0; i < 3000 && !game.finished; i++) stepCombat(game, 1 / 30);
    assert(game.finished && game.units.every((u) => Number.isFinite(u.hp) && Number.isFinite(u.mana)));
    time += game.elapsed;
    timeout += Number(game.elapsed >= 60);
    battles++;
    return Number(game.winner === 'player');
  }
  function pair(a, b, s, star) {
    return fight(a, b, s, star) + 1 - fight(b, a, s, star);
  }
  const heroes = {},
    traits = {},
    shops = {};
  for (const [k, h] of H.entries()) {
    let wins = 0;
    for (let i = 0; i < N; i++) {
      state = seed + 100003 * k + 7919 * i;
      const other = pick(H.filter((o) => o !== h && o.cost === h.cost));
      const allies = [];
      while (allies.length < 4)
        allies.push(
          pick(
            H.filter((o) => o !== h && o !== other && !allies.includes(o) && o.cost <= Math.max(3, h.cost)),
          ),
        );
      wins += pair([h, ...allies], [other, ...allies], state, (i % 2) + 1);
    }
    heroes[h.id] = { cost: h.cost, wins, games: 2 * N };
  }
  console.log('heroes', battles);
  for (const [key, trait] of Object.entries(D)) {
    const tier = trait.breakpoints[0];
    let wins = 0;
    for (let i = 0; i < N; i++) {
      state = seed + 1741 * i + key.charCodeAt(0) * 1234;
      const a = [],
        b = [];
      for (let j = 0; j < Math.max(5, tier); j++) {
        const h = pick(H.filter((o) => !a.includes(o) && o.traits.includes(key) === (j < tier)));
        a.push(h);
        const other = pick(H.filter((o) => !b.includes(o) && o.cost === h.cost && !o.traits.includes(key)));
        assert(other, key);
        b.push(other);
      }
      wins += pair(a, b, state, (i % 2) + 1);
    }
    traits[key] = { tier, wins, games: 2 * N };
  }
  state = seed;
  for (let level = 1; level <= 10; level++) {
    const count = [0, 0, 0, 0, 0];
    const pool = createInitialPool();
    for (let draw = 0; draw < 2000; draw++)
      for (const slot of rollShop(level, pool)) count[M[slot.heroId].cost - 1]++;
    shops[level] = count;
    count.forEach((n, j) => assert(Math.abs(n / 100 - SHOP_ODDS[level][j]) < 2.25));
  }
  let gold = 0,
    level = 1,
    xp = 0;
  const ledger = [];
  for (let round = 1; round <= 20; round++) {
    const earned = getRoundIncome(round, gold, true, 0).total;
    if (isMarket(round)) assert.equal(earned, 0);
    else ({ level, xp } = gainXP(level, xp, 2));
    gold += earned;
    ledger.push({ round, gold, level, xp });
  }
  const report = { seed, N, battles, meanSeconds: time / battles, timeout, heroes, traits, shops, ledger };
  console.log({ battles, timeout, mean: report.meanSeconds });
  if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(report, null, 2) + '\n');
} finally {
  Math.random = original;
  await app.close();
}
