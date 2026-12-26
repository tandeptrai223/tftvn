import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { rollShop, createInitialPool, replaceCappedOffers } =
    await server.ssrLoadModule('/src/engine/economy.ts');
  const { removerRounds, isHunt } = await server.ssrLoadModule('/src/engine/calendar.ts');
  const { forge } = await server.ssrLoadModule('/src/data/quest.ts');
  const { victoryPath } = await server.ssrLoadModule('/src/components/Nghe.tsx');
  for (let i = 0; i < 100; i++) {
    const turns = removerRounds(false);
    assert.equal(new Set(turns).size, 3);
    assert(turns.every(isHunt));
    assert.equal(new Set(removerRounds(true)).size, 3);
  }
  const path = victoryPath(
    { units: [{ team: 'enemy', alive: false, x: 1, z: 1, loot: 2 }] },
    3,
    0,
    true,
  ).path;
  assert.equal(path.length, 3);
  assert.equal(path.filter((p) => p.remover).length, 1);
  const gear = { stock: Array(8).fill(0), stored: [4], equipped: { a: [0, 5, -3], b: [2] } };
  const result = forge(gear, 'a', -1);
  assert.deepEqual(result.stored, [4, 0, 5]);
  assert.equal(result.stock[2], 1);
  assert.deepEqual(result.equipped, { b: [2] });
  const pool = createInitialPool();
  const [a, b] = Object.keys(pool);
  const roster = [
    { heroId: a, star: 3, location: { kind: 'board' } },
    { heroId: b, star: 3, location: { kind: 'bench' } },
  ];
  const shop = [
    { heroId: a, bought: false },
    { heroId: b, bought: true },
    { heroId: Object.keys(pool)[2], bought: false },
  ];
  const filtered = replaceCappedOffers(shop, 3, pool, roster);
  assert.notEqual(filtered[0].heroId, a);
  assert.equal(filtered[1], shop[1]);
  assert.equal(filtered[2], shop[2]);
  assert.equal(replaceCappedOffers(filtered, 3, pool, roster), filtered);
  for (let level = 1; level <= 9; level++)
    for (let i = 0; i < 80; i++)
      assert(rollShop(level, pool, roster).every((s) => s.heroId !== a && s.heroId !== b));
  assert(rollShop(1, { [a]: 3 }, roster).every((s) => s.bought && s.heroId === null));
  assert(rollShop(1, { [a]: 5 }, []).every((s) => s.heroId === a));
  const short = rollShop(1, { [a]: 3 }, []);
  assert.deepEqual(short.map(s=>s.heroId), [a, a, a, null, null]);
  assert.deepEqual(short.map(s=>s.bought), [false, false, false, true, true]);
  const low = replaceCappedOffers([{heroId:a,bought:false},{heroId:a,bought:false}],1,{[a]:1},[]);
  assert.deepEqual(low.map(s=>s.heroId),[a,null]);
  console.log('Remover drops, complete gear returns, capped offers and shop isolation passed');
} finally {
  await server.close();
}
