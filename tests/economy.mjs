import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const {
    LOBBY_START,
    gainXP,
    XP_PER_BATTLE,
    XP_PER_PURCHASE,
    XP_COST,
    SHOP_ODDS,
    getRoundIncome,
    battleStreak,
    xpMarks,
    createInitialPool,
  } = await server.ssrLoadModule('/src/engine/economy.ts');
  const { drawStarter, createInitialLobby } = await server.ssrLoadModule('/src/engine/lobby.ts');
  const pool = createInitialPool();
  for (const p of createInitialLobby(pool, [drawStarter(pool, 'h')]))
    assert.deepEqual([p.level, p.xp, p.gold], [1, 0, 0]);
  for (const n of [1, 2]) assert.deepEqual(SHOP_ODDS[n], [100, 0, 0, 0, 0]);
  let { level, xp, gold } = LOBBY_START;
  for (const [round, want] of [
    [1, [2, 0, 2]],
    [2, [3, 0, 5]],
    [3, [3, 2, 9]],
  ]) {
    gold += getRoundIncome(round, gold, true, battleStreak(round, 0, true)).total;
    ({ level, xp } = gainXP(level, xp, XP_PER_BATTLE));
    assert.deepEqual([level, xp, gold], want);
  }
  assert.equal(XP_COST, 4);
  assert.equal(XP_PER_PURCHASE, 4);
  assert.deepEqual(gainXP(level, xp, XP_PER_PURCHASE), { level: 4, xp: 0 });
  assert.deepEqual(gainXP(3, 4, 4), { level: 4, xp: 2 });
  assert.deepEqual(gainXP(8, 74, 24), { level: 9, xp: 22 });
  assert.deepEqual(xpMarks(0), []);
  assert.deepEqual(xpMarks(6), [4]);
  assert.deepEqual(xpMarks(10), [4, 8]);
  assert.equal(xpMarks(76).at(-1), 72);
  assert.equal(getRoundIncome(4, 9, true, 1).total, 7);
  assert.equal(getRoundIncome(5, 80, true, 1, 8).interest, 8);
  assert.equal(getRoundIncome(7, 80, true, 5).total, 0);
  assert.equal(battleStreak(10, -4, true), -4);
  assert.equal(getRoundIncome(10, 0, true, -4).total, 7);
  assert.equal(getRoundIncome(4, 0, false, -1).total, 5);
  // Tiền chuỗi kiểu TFT (bảng bà 2): 0-1:+0, 2-3:+1, 4:+2, 5+:+3, cả thắng lẫn thua.
  for (const [streak, want] of [[0,0],[1,0],[2,1],[3,1],[4,2],[5,3],[9,3],[-1,0],[-2,1],[-3,1],[-4,2],[-5,3],[-9,3]])
    assert.equal(getRoundIncome(5, 0, streak >= 0, streak).streakBonus, want, `streak ${streak}`);
  // Lãi tính trước thưởng chuỗi: 49 vàng + thắng = lãi 5 (trần), chuỗi cộng riêng.
  const inc = getRoundIncome(5, 49, true, 5);
  assert.deepEqual([inc.interest, inc.winBonus, inc.streakBonus], [5, 1, 3]);
  // Quái/chợ không tăng cũng không reset chuỗi.
  assert.equal(battleStreak(2, 4, false), 4);
  assert.equal(battleStreak(7, -3, true), -3);
} finally {
  await server.close();
}
