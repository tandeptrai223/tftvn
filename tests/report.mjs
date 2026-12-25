import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { initCombatState, stepCombat } = await server.ssrLoadModule('/src/engine/combat.ts');
  const { teamReport } = await server.ssrLoadModule('/src/engine/report.ts');
  function duel() {
    return initCombatState(
      [{ uid: 'one', heroId: 'thach_sanh', star: 1, location: { kind: 'board', row: 4, col: 3 } }],
      [{ heroId: 'kim_quy', star: 1, row: 3, col: 3 }],
      { player: [], enemy: [] },
      true,
    );
  }
  const state = duel();
  const [a, b] = state.units;
  a.attackTimer = 0.25;
  b.attackTimer = 4;
  a.mana = b.mana = 0;
  a.ad = 10000;
  b.shield = 47;
  b.shieldTimer = 4;
  b.hp = 12;
  for (let t = 0; t < 40 && b.alive; t++) stepCombat(state, 1 / 60);
  assert.equal(a.dealt, 59);
  assert.equal(b.absorbed, 47);
  assert.equal(b.lost, 12);
  assert.equal(teamReport(duel().units)[0].dealt, 0);
  const rows = teamReport([
    a,
    b,
    { ...a, uid: 'two', dealt: 21 },
    { ...a, uid: 'tower', tower: 'one', lost: 23, absorbed: 10, dealt: 13 },
  ]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].dealt, 72);
  assert.equal(rows[0].taken, 33);
  assert.equal(rows[1].dealt, 21);
  console.log('Team report: effective damage, shields, reset, copies and tower attribution OK');
} finally {
  await server.close();
}
