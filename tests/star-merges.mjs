import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const {
    resolveStarMerges: merge,
    purchaseMergeTiming: timing,
    findEmptyBenchSlot,
  } = await server.ssrLoadModule('/src/engine/economy.ts');
  const unit = (i, star = 1, heroId = 'kim_quy') => ({
    uid: String(i),
    heroId,
    star,
    location: i < 0 ? { kind: 'board', row: 4, col: -i } : { kind: 'bench', slot: i },
  });
  for (const team of [
    [unit(-1), unit(0)],
    [unit(-1), unit(-2)],
  ]) {
    assert.equal(timing(team, 'kim_quy', true), 'after');
    assert.equal(timing(team, 'kim_quy', false), 'now');
    const live = merge([...team, unit(1)], 'bench');
    assert.equal(live.mergedHeroes.length, 0);
    assert.deepEqual(live.roster, [...team, unit(1)]);
    assert.deepEqual(merge(live.roster).roster, [unit(-1, 2)]);
    assert.equal(merge(live.roster.slice(0, -1)).mergedHeroes.length, 0);
  }
  const chain = [unit(-1, 2), unit(0, 2), unit(1), unit(2), unit(3)];
  const live = merge(chain, 'bench');
  assert.deepEqual(live.roster, [unit(-1, 2), unit(0, 2), unit(1, 2)]);
  assert.deepEqual(merge(live.roster).roster, [unit(-1, 3)]);
  assert.deepEqual(merge([unit(-1), unit(0), unit(1), unit(2)], 'bench').roster, [unit(-1), unit(0, 2)]);
  assert.deepEqual(
    merge(
      Array.from({ length: 9 }, (_, i) => unit(i)),
      'bench',
    ).roster,
    [unit(0, 3)],
  );
  const full = [unit(-1), unit(0), ...Array.from({ length: 8 }, (_, i) => unit(i + 1, 1, 'other' + i))];
  assert.equal(findEmptyBenchSlot(full), -1);
  assert.equal(timing(full, 'kim_quy', true), 'after');
  full[2] = unit(1);
  assert.equal(timing(full, 'kim_quy', true), 'now');
  console.log('Deferred board merges, bench chains, cancellations, full bench and position priority OK');
} finally {
  await server.close();
}
