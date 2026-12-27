import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { movePlan, relocate, formationWarning } =
    await server.ssrLoadModule('/src/engine/formation.ts');
  const bench = (slot) => ({ kind: 'bench', slot });
  const board = (row, col) => ({ kind: 'board', row, col });
  const team = [board(4, 2), board(4, 4), board(7, 3), bench(0), bench(1)].map((location, i) => ({
    location,
    uid: String(i),
    star: 1,
    heroId: 'tam',
  }));
  for (const a of team)
    for (const b of team) {
      const moved = relocate(team, a.uid, b.location, 3);
      assert.deepEqual(moved[+a.uid].location, b.location);
      assert.deepEqual(moved[+b.uid].location, a.location);
      assert.equal(new Set(moved.map((u) => JSON.stringify(u.location))).size, 5);
    }
  assert.equal(movePlan(team, '3', board(5, 2), 3), 'full');
  assert.equal(relocate(team, '3', board(5, 2), 3), team);
  assert.deepEqual(relocate(team, '3', board(5, 2), 4)[3].location, board(5, 2));
  assert.deepEqual(relocate(team, '0', bench(7), 3)[0].location, bench(7));
  for (const p of [board(3, 1), board(8, 2), board(4, 7), bench(9), bench(-1)])
    assert.equal(relocate(team, '0', p, 3), team);
  assert.deepEqual(formationWarning(team, 3), {
    board: 3,
    bench: 2,
    cap: 3,
    missing: 0,
    message: null,
  });
  assert.equal(formationWarning(team, 4).missing, 1);
  assert.match(formationWarning(team, 4).message, /Chưa xếp đủ đội/);
  assert.equal(formationWarning(team.slice(0, 2), 4).missing, 0);
  console.log('Formation swaps, moves, unit limit, warning and invalid targets OK');
} finally {
  await server.close();
}
