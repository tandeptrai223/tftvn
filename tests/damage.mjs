import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { playerLoss, stageLoss, getPveDefeatDamage } =
    await server.ssrLoadModule('/src/engine/economy.ts');
  [0, 2, 5, 7, 9, 11, 17, 17].forEach((base, i) => {
    for (const r of [i === 0 ? 1 : 4 + (i - 1) * 7, 3 + i * 7]) {
      assert.equal(stageLoss(r, 9).total, base + 9);
      assert.equal(stageLoss(r, 1, true).total, base + 3);
    }
  });
  const units = [
    { team: 'enemy', alive: true },
    { team: 'enemy', alive: true, star: 3 },
    { team: 'enemy', alive: false },
    { team: 'enemy', alive: true, tower: 'a' },
    { team: 'player', alive: true },
  ];
  assert.deepEqual(playerLoss(11, { winner: 'enemy', units }, [13]), {
    stage: 3,
    base: 5,
    units: 2,
    extra: 2,
    total: 9,
  });
  assert.equal(playerLoss(11, { winner: 'player', units }, [13]).total, 6);
  assert.equal(getPveDefeatDamage(11, 2), 6);
  console.log('Damage stages, survivors, towers, cores and PvE OK');
} finally {
  await server.close();
}
