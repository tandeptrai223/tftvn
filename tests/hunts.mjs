import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
const random = Math.random;
try {
  const { tuneHunt, huntStage } = await server.ssrLoadModule('/src/engine/calendar.ts');
  const { HERO_LIST } = await server.ssrLoadModule('/src/data/heroes.ts');
  const { initCombatState, stepCombat } = await server.ssrLoadModule('/src/engine/combat.ts');
  const { wear } = await server.ssrLoadModule('/src/data/quest.ts');
  let previous = 1;
  for (let stage = 2; stage <= 8; stage++) {
    let wins = 0,
      hp = 0,
      time = 0;
    const round = 7 * stage - 4;
    const count = 64;
    for (let i = 0; i < count; i++) {
      let seed = 5472 + i * 257;
      Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
      const pool = HERO_LIST.filter((h) => h.cost <= Math.min(stage + 1, 5));
      const size = Math.min(9, stage + 2);
      const roster = Array.from({ length: size }, (_, j) => {
        const h = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        return {
          uid: 'p' + j,
          heroId: h.id,
          star: j < Math.min(size, stage * 2 - 3) ? 2 : 1,
          location: {
            kind: 'board',
            row: (h.stats.range === 1 ? 4 : 6) + Math.floor(j / 7),
            col: [3, 2, 4, 1, 5, 0, 6][j % 7],
          },
        };
      });
      const battle = initCombatState(roster, huntStage(round).enemies);
      tuneHunt(battle, round);
      const team = battle.units.filter((u) => u.team === 'player');
      for (let j = 0; j < stage - 1; j++) wear(team[j % size], (i + j) % 28);
      for (let t = 0; t < 1200 && !battle.finished; t++) stepCombat(battle, 1 / 30);
      wins += Number(battle.winner === 'player');
      time += battle.elapsed;
      hp += team.reduce((n, u) => n + Math.max(0, u.hp) / u.maxHp, 0) / size;
    }
    assert(hp / count < previous, 'remaining HP at stage ' + stage);
    assert(wins / count >= 0.5);
    previous = hp / count;
    console.log(stage, wins, Math.round((hp / count) * 100), Math.round(time / count));
  }
} finally {
  Math.random = random;
  await server.close();
}
