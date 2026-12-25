import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { tuneHunt, huntStage } = await server.ssrLoadModule('/src/engine/calendar.ts');
  const { HERO_LIST } = await server.ssrLoadModule('/src/data/heroes.ts');
  const { initCombatState, stepCombat } = await server.ssrLoadModule('/src/engine/combat.ts');
  const ids = HERO_LIST.filter((h) => h.cost === 1).map((h) => h.id);
  const originalRandom = Math.random;
  try {
    let seed = 142;
    Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    for (const [round, size] of [
      [2, 2],
      [3, 2],
      [3, 3],
    ]) {
      let wins = 0,
        count = 0,
        time = 0;
      for (const first of ids)
        for (const second of ids)
          for (let n = 0; n < 4; n++) {
            const roster = [first, second, ids[(n + ids.indexOf(first) + 1) % ids.length]]
              .slice(0, size)
              .map((heroId, i) => ({
                uid: 'p' + i,
                heroId,
                star: 1,
                location: { kind: 'board', row: i ? 5 : 4, col: [3, 4, 2][i] },
              }));
            const battle = initCombatState(roster, huntStage(round).enemies);
            tuneHunt(battle, round);
            for (let t = 0; t < 1200 && !battle.finished; t++) stepCombat(battle, 1 / 30);
            count++;
            wins += Number(battle.winner === 'player');
            time += battle.elapsed;
          }
      console.log({ round, size, wins, count, seconds: time / count });
      assert(wins / count >= (size === round ? 0.98 : 0.85));
    }
  } finally {
    Math.random = originalRandom;
  }
} finally {
  await server.close();
}
