import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { Vector3 } from 'three';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { HERO_LIST } = await server.ssrLoadModule('/src/data/heroes.ts');
  const { initCombatState, stepCombat } = await server.ssrLoadModule('/src/engine/combat.ts');
  const { contact, EXECUTION_HIT, EXECUTION_END, executionTime } =
    await server.ssrLoadModule('/src/engine/actionTime.ts');
  const { apparition, magnitude } = await server.ssrLoadModule('/src/components/Apparition.ts');
  const prices = new Map();
  for (const { id, cost } of HERO_LIST) {
    prices.set(cost, magnitude(id, 1));
    for (const board of [true, false]) {
      const g = apparition(id, board);
      assert(g.index.count > 0, id);
      for (const a of Object.values(g.attributes)) {
        assert.equal(a.count, g.attributes.position.count, id);
        assert(a.array.every(Number.isFinite), id);
      }
      assert.equal(g, apparition(id, board));
    }
    if (cost < 5 && id !== 'long_vuong') continue;
    for (const team of ['player', 'enemy'])
      for (const star of [2, 3]) {
        const b = initCombatState(
          [3, 5].map((col, i) => ({
            uid: 'u' + i,
            heroId: i ? 'tam' : id,
            star,
            location: { kind: 'board', row: 4, col },
          })),
          [3, 5].map((col, i) => ({ heroId: i ? 'kim_quy' : id, star, row: 3, col })),
          { player: [], enemy: [] },
          true,
        );
        const m = b.units.find((u) => u.team === team && u.heroId === id);
        for (const u of b.units) {
          u.attackTimer = 6;
          u.mana = u === m ? u.maxMana : 0;
        }
        const foes = b.units.filter((u) => u.team !== team);
        for (const e of foes) {
          e.immune = 100;
          e.shield = 1e6;
        }
        for (let i = 0; i < 25 && !m.casts; i++) stepCombat(b, 0.01);
        assert(m.casts, id);
        if (cost < 5 || star !== 3) {
          assert(!b.finale);
          continue;
        }
        assert(b.finale);
        assert.equal(b.vfx.find((v) => v.kind === 'signature').star, 3);
        assert.equal(executionTime(id, EXECUTION_HIT), contact(id));
        assert.equal(b.finale.targets.length, foes.length);
        for (let frame = 0; frame < 120; frame++) stepCombat(b, 1 / 60);
        assert(!b.finished && m.castAnim > 0);
        stepCombat(b, EXECUTION_HIT - 2 - 0.001);
        assert(
          foes.every((e) => e.alive),
          id,
        );
        stepCombat(b, 0.002);
        assert(
          foes.every((e) => !e.alive && e.hp === 0 && e.shield === 0),
          id,
        );
        assert(b.units.filter((u) => u.team === team).every((u) => u.alive));
        for (let i = 0; i < Math.ceil((EXECUTION_END - EXECUTION_HIT) * 60) + 2; i++) stepCombat(b, 1 / 60);
        assert.equal(b.winner, team, id);
      }
  }
  for (let i = 2; i <= 5; i++) assert(prices.get(i) > prices.get(i - 1));
  console.log('60 motifs at two detail levels, price growth, both teams and all 8 finishers OK');
} finally {
  await server.close();
}
