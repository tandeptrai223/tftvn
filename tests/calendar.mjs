import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { roundPlan, isHunt, coreCount, roundLabel, tuneHunt, huntStage } =
    await server.ssrLoadModule('/src/engine/calendar.ts');
  const {
    computePairings,
    opponentCandidates,
    drawStarter,
    createInitialLobby,
    advanceBotsEconomyAndBoards,
  } = await server.ssrLoadModule('/src/engine/lobby.ts');
  const waves = Array.from({ length: 24 }, (_, i) => roundPlan(i + 1, false, null));
  const turns = (key) => waves.filter((w) => w[key]).map((w) => w.round);
  assert.deepEqual(turns('core').map(roundLabel), ['2-1', '3-2', '4-2']);
  assert.deepEqual(turns('market'), [7, 14, 21]);
  assert.deepEqual(turns('stage'), [1, 2, 3, 10, 17, 24]);
  assert.equal(coreCount(10), 1);
  assert.equal(coreCount(18), 2);
  assert.equal(coreCount(19), 3);
  assert.equal(roundPlan(6, true, null).core, true);
  assert.equal(roundPlan(9, true, null).faction, true);
  assert.equal(roundPlan(4, true, null).market, false);
  for (let n = 1; n <= 5; n++) {
    const players = Array.from({ length: 6 }, (_, i) => ({
      id: String(i),
      isHuman: i === 0,
      hp: i <= n ? 20 : 0,
      alive: i <= n,
      lastOpponentId: '1',
    }));
    const options = opponentCandidates(players, '1').map((b) => b.id);
    assert.equal(options.length, Math.max(1, n - 1));
    assert.equal(options.includes('1'), n === 1);
    for (let i = 0; i < 30; i++) assert(options.includes(computePairings(players).humanOpponentId));
    players[0].hp = 0;
    assert.equal(opponentCandidates(players, null).length, 0);
  }
  assert(isHunt(3) && !isHunt(4));
  const { HERO_LIST } = await server.ssrLoadModule('/src/data/heroes.ts');
  const { createInitialPool } = await server.ssrLoadModule('/src/engine/economy.ts');
  const { initCombatState, stepCombat } = await server.ssrLoadModule('/src/engine/combat.ts');
  const heroes = HERO_LIST.filter((h) => h.cost === 1);
  let played = 0;
  for (const [index, h] of heroes.entries()) {
    const pool = createInitialPool();
    const starter = drawStarter(pool, 'hero', () => (index + 0.5) / heroes.length);
    assert.equal(starter.heroId, h.id);
    for (let row = 4; row <= 7; row++)
      for (let col = 0; col < 7; col++) {
        const battle = initCombatState(
          [{ ...starter, location: { kind: 'board', row, col } }],
          huntStage(1).enemies,
        );
        tuneHunt(battle, 1);
        for (let t = 0; t < 1200 && !battle.finished; t++) stepCombat(battle, 1 / 30);
        assert.equal(battle.winner, 'player', h.name + ' ' + row + ',' + col);
        played++;
      }
  }
  const pool = createInitialPool(),
    initial = Object.values(pool).reduce((a, b) => a + b);
  let players = createInitialLobby(pool, [drawStarter(pool, 'h')]);
  assert.equal(
    Object.values(pool).reduce((a, b) => a + b),
    initial - 6,
  );
  for (const p of players) assert(p.roster.length === 1 && heroes.some((h) => p.roster[0].heroId === h.id));
  let stock = pool;
  for (const w of waves.slice(1)) {
    if (w.market) continue;
    const next = advanceBotsEconomyAndBoards(players, w.round, stock);
    players = next.players;
    stock = next.pool;
    for (const bot of players.slice(1)) assert.equal(bot.cores.length, coreCount(w.round), w.label);
  }
  console.log(
    played,
    'unassisted wins across',
    heroes.length,
    'starters, all board positions, matching bot schedule',
  );
  console.log('Round events, PvE, overlapping events, scouting forecast and rematches OK');
} finally {
  await server.close();
}
