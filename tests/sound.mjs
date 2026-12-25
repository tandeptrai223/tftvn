import assert from 'node:assert/strict';
import { createServer } from 'vite';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { HERO_LIST } = await server.ssrLoadModule('/src/data/heroes.ts');
  const { initCombatState, stepCombat } = await server.ssrLoadModule('/src/engine/combat.ts');
  for (const { id } of HERO_LIST) {
    const battle = initCombatState(
      [{ uid: 'a', heroId: id, star: 1, location: { kind: 'board', row: 4, col: 3 } }],
      [{ heroId: 'kim_quy', row: 3, col: 3, star: 1 }],
      { player: [], enemy: [] },
      true,
    );
    const [a, b] = battle.units;
    a.mana = 0;
    a.attackTimer = 0.25;
    b.attackTimer = 4;
    b.mana = 0;
    const sounds = [];
    const tick = () =>
      stepCombat(battle, 1 / 60, (event, hero) => {
        if (hero === id) sounds.push(event);
      });
    for (let i = 0; i < 32; i++) tick();
    assert.deepEqual(
      sounds,
      id === 'ca_ong' ? [] : a.range > 1 ? ['ranged', 'impact'] : ['swing', 'melee'],
      id,
    );
    if (id === 'thach_sanh') a.shots = 2;
    a.mana = a.maxMana;
    a.attackTimer = id === 'thach_sanh' ? 0.01 : 5;
    for (let i = 0; i < 46; i++) tick();
    assert.equal(sounds.filter((s) => s === 'cast').length, 1, id);
  }
  console.log('Combat audio timing passed for 30 heroes');
} finally {
  await server.close();
}
