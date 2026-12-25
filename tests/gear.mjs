import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { initCombatState, stepCombat } = await server.ssrLoadModule('/src/engine/combat.ts');
  const {
    relics,
    equipLive,
    swapRelic,
    forge,
    shards,
    equipStored,
    equipShard,
    takeOff,
    wear,
    rollLoot,
    drops,
  } = await server.ssrLoadModule('/src/data/quest.ts');
  const { necklaceShields } = await server.ssrLoadModule('/src/engine/combat.ts');
  const fresh = () => ({ stock: shards.map(() => 10), stored: [], equipped: {} });
  const actor = (heroId, col) => ({
    uid: heroId,
    heroId,
    star: 1,
    location: { kind: 'board', row: 4, col },
  });
  const battle = () =>
    initCombatState(
      [actor('cao_lo', 1), actor('thach_sanh', 2)],
      [
        { heroId: 'chan_tinh', star: 2, row: 3, col: 2 },
        { heroId: 'ngu_tinh', star: 1, row: 3, col: 1 },
      ],
    );
  assert.equal(relics.length, 36);
  for (const [i, r] of relics.entries()) {
    for (const [a, b] of [r.cost, [...r.cost].reverse()]) {
      const live = battle().units[0];
      live.hp -= 90;
      const expected = { ...live };
      wear(expected, i);
      equipLive(live, [], [-1 - a]);
      equipLive(live, [-1 - a], [i]);
      for (const key of [
        'hp',
        'maxHp',
        'ad',
        'baseAs',
        'ap',
        'armor',
        'mr',
        'mana',
        'crit',
        'range',
        'shield',
      ]) {
        assert(Math.abs((expected[key] ?? 0) - (live[key] ?? 0)) < 1e-6, r.name + ' ' + key);
      }
      const g = fresh(),
        one = equipShard(g, 'u', a),
        two = equipShard(one, 'u', b);
      assert.deepEqual(two.equipped.u, [i], r.name);
      const back = takeOff(two, 'u', i);
      assert.deepEqual(back.stock, two.stock);
      assert.deepEqual(back.stored, [i]);
      assert.deepEqual(forge(two, 'u', i), back);
      assert.deepEqual(forge(two, 'u', -1), back);
      assert.deepEqual(equipStored(back, 'u', i), two);
      assert.deepEqual(equipStored(back, 'v', i).equipped.v, [i]);
      assert.deepEqual(forge(one, 'u', -1), g);
      assert.deepEqual(forge(g, 'u', i), two);
      const c = battle();
      wear(c.units[0], i);
      necklaceShields(c);
      c.units[0].mana = c.units[0].maxMana;
      if (i === 17) assert.equal(c.units[1].shield, 300);
      for (let j = 0; j < 3600 && !c.finished; j++) stepCombat(c, 1 / 45);
      assert(c.finished && c.units.every((u) => Number.isFinite(u.hp)), r.name);
    }
  }
  const mixed = equipShard(forge(forge(forge(fresh(), 'a', 0), 'a', 1), 'b', 0), 'a', 2);
  const sold = forge(mixed, 'a', -1);
  assert.deepEqual(sold.stored, [0, 1]);
  assert.equal(sold.stock[2], mixed.stock[2] + 1);
  assert.equal(equipStored(sold, 'b', 0), sold);
  const both = forge(sold, 'b', -1);
  assert.deepEqual(equipStored(both, 'c', 0).stored, [1, 0]);
  const fullPack = [2, 3, 4].reduce((g, i) => forge(g, 'c', i), both);
  assert.equal(equipStored(fullPack, 'c', 1), fullPack);
  const replaced = swapRelic(fullPack, 'c', 1, 1);
  assert.deepEqual(replaced.equipped.c, [2, 1, 4]);
  assert.deepEqual(replaced.stored, [0, 0, 3]);
  assert.deepEqual(replaced.stock, fullPack.stock);
  const crafted = swapRelic(replaced, 'c', 0, 5);
  assert.deepEqual(crafted.equipped.c, [5, 1, 4]);
  assert.deepEqual(crafted.stored, [0, 0, 3, 2]);
  const poor = { ...crafted, stock: shards.map(() => 0) };
  assert.equal(swapRelic(poor, 'c', 2, 7), poor);
  assert.equal(swapRelic(crafted, 'c', 2, 1), crafted);
  assert.equal(forge(crafted, 'c', 8), crafted);
  const partial = equipShard(fresh(), 'u', 0);
  assert.equal(equipShard(partial, 'u', 3).equipped.u[0], 21);
  const empty = { ...partial, stock: shards.map(() => 0) };
  assert.equal(equipShard(empty, 'u', 3), empty);
  const last = equipShard(forge(forge(fresh(), 'u', 0), 'u', 1), 'u', 3);
  assert.deepEqual(equipShard(last, 'u', 3).equipped.u, [0, 1, 2]);
  const duplicate = equipShard(forge(fresh(), 'u', 0), 'u', 1);
  assert.equal(equipShard(duplicate, 'u', 3), duplicate);
  const full = [0, 1, 2].reduce((g, i) => forge(g, 'u', i), fresh());
  assert.equal(equipShard(full, 'u', 0), full);
  const c = battle();
  rollLoot(c.units, () => 0.999);
  assert.equal(drops(c.units).length, 0);
  c.units.forEach((u) => (u.alive = false));
  assert.deepEqual(drops(c.units), [7]);
  const all = battle();
  rollLoot(all.units, () => 0);
  all.units.forEach((u) => (u.alive = false));
  assert.deepEqual(drops(all.units), [0, 0]);
  console.log(
    '36 recipes in both orders, removal, empty stock, duplicate, capacity, loot, 72 combat runs OK',
  );
} finally {
  await server.close();
}
