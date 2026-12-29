import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { movePlan, relocate, formationWarning, autoPlaceBenchLeftmost } =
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
  // Hết giờ: tướng ngoài cùng bên trái hàng chờ tự ra sân, lặp tới khi đủ cap.
  const mk = (uid, location, heroId = 'tam') => ({ uid, location, star: 1, heroId });
  const ranged = (id) => id === 'xa';
  let r = autoPlaceBenchLeftmost([mk('a', bench(2)), mk('b', bench(0)), mk('c', bench(1), 'xa')], 2, ranged);
  assert.equal(r.placed, 2);
  assert.equal(r.roster.find((u) => u.uid === 'b').location.kind, 'board'); // trái nhất ra trước
  assert.equal(r.roster.find((u) => u.uid === 'b').location.row, 4); // cận chiến hàng trước
  assert.equal(r.roster.find((u) => u.uid === 'c').location.row, 7); // tầm xa hàng sau
  assert.equal(r.roster.find((u) => u.uid === 'a').location.kind, 'bench'); // đủ cap thì dừng
  // Hàng chờ trống / sân đầy: không làm gì.
  assert.equal(autoPlaceBenchLeftmost([mk('a', board(4, 3))], 3, ranged).placed, 0);
  assert.equal(autoPlaceBenchLeftmost([mk('a', board(4, 3)), mk('b', bench(0))], 1, ranged).placed, 0);
  // Trùng nâng sao ngay rồi lấp tiếp (merge giả lập gộp 3 bản sao thành 1).
  const merge3 = (list) => {
    const same = list.filter((u) => u.heroId === 'tam' && u.star === 1);
    if (same.length < 3) return list;
    const keep = same.find((u) => u.location.kind === 'board') ?? same[0];
    return list.filter((u) => u === keep || !same.includes(u)).map((u) => u === keep ? { ...u, star: 2 } : u);
  };
  r = autoPlaceBenchLeftmost([mk('a', bench(0)), mk('b', bench(1)), mk('c', bench(2)), mk('d', bench(3), 'xa')], 2, ranged, merge3);
  assert.equal(r.roster.filter((u) => u.location.kind === 'board').length, 2);
  assert.equal(r.roster.find((u) => u.star === 2).location.kind, 'board');
  console.log('Formation swaps, moves, unit limit, warning and invalid targets OK');
} finally {
  await server.close();
}
