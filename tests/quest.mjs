import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { initCombatState, stepCombat } = await server.ssrLoadModule('/src/engine/combat.ts');
  const { chapters, questStage, questSummary, practiceTarget, relics, forge, shards } = await server.ssrLoadModule('/src/data/quest.ts');
  const gear = { stock: shards.map(() => 3), stored: [], equipped: {} };
  for (let i = 0; i < relics.length; i++) {
    const equipped = forge(gear, 'test', i);
    assert.equal(equipped.equipped.test[0], i);
    assert.deepEqual(forge(equipped, 'test', -1), { ...gear, stock: equipped.stock, stored: [i] });
  }
  const full = [1, 2, 3].reduce((g, i) => forge(g, 'test', i), gear);
  assert.equal(forge(full, 'test', 4), full);
  assert.equal(chapters.length, 12);
  assert.deepEqual(
    (({ enemyCount, enemyStars, loot }) => ({ enemyCount, enemyStars, loot }))(questSummary(1, null)),
    { enemyCount: 2, enemyStars: 2, loot: ['Kiếm Sắt', 'Cung Gỗ'] },
  );
  assert.equal(practiceTarget.hp, 8);
  assert.equal(practiceTarget.damage, 12);
  for (let n = 1; n <= 13; n++) {
    const i = Math.min(n, 12);
    const ch = questStage(i, n === 13 ? 'thuy_tinh' : 'son_tinh');
    const roster = [
      'da_trang',
      'kim_quy',
      'tam',
      'thach_sanh',
      'tinh_ve',
      'ca_ong',
      'thanh_giong',
      n === 13 ? 'thuy_tinh' : 'son_tinh',
    ]
      .slice(0, 3 + Math.floor((i - 1) / 2))
      .map((heroId, k) => ({
        uid: String(k),
        heroId,
        star: i > 3 ? 2 : 1,
        location: { kind: 'board', row: [4, 4, 7, 4, 7, 5, 5, 6][k], col: [3, 2, 3, 4, 1, 2, 4, 3][k] },
      }));
    const cs = initCombatState(roster, ch.enemies);
    relics[1].apply(cs.units[0]);
    relics[0].apply(cs.units[2]);
    for (let t = 0; t < 3600 && !cs.finished; t++) stepCombat(cs, 1 / 45);
    console.log(i, ch.name, cs.winner, cs.elapsed.toFixed(2));
    assert(cs.finished && cs.units.every((u) => Number.isFinite(u.hp)));
    assert(cs.units.some((u) => Number.isFinite(u.yaw)));
  }
} finally {
  await server.close();
}
