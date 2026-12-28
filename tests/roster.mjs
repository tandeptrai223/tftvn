import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { initCombatState, stepCombat } = await server.ssrLoadModule('/src/engine/combat.ts');
  const { HERO_LIST } = await server.ssrLoadModule('/src/data/heroes.ts');
  const { TRAIT_DEFS } = await server.ssrLoadModule('/src/data/traits.ts');
  const { computeActiveTraits, createInitialPool, getRoundIncome } =
    await server.ssrLoadModule('/src/engine/economy.ts');
  const { offers, marketOrder, newDraft, replaceCore } = await server.ssrLoadModule(
    '/src/components/Festival.tsx',
  );
  const { augments } = await server.ssrLoadModule('/src/data/augments.ts');
  assert.equal(augments.length, 24);
  assert.equal(HERO_LIST.length, 61);
  assert.equal(new Set(HERO_LIST.map((h) => h.skill.name)).size, 61);
  assert.equal(new Set(HERO_LIST.map((h) => h.portrait)).size, 61);
  const ids = HERO_LIST.map((h) => h.id);
  const traits = computeActiveTraits([...ids, 'thanh_giong']);
  assert.equal(traits.length, 21);
  for (const t of traits) assert.equal(t.activeTier, Math.max(...TRAIT_DEFS[t.id].breakpoints), t.id);
  const make = (heroId, i = 0) => ({
    uid: 'test' + i,
    heroId,
    star: 2,
    location: { kind: 'board', row: 4 + Math.floor(i / 7), col: i % 7 },
  });
  const pool = createInitialPool();
  augments.forEach((a, i) => assert.equal(a.id, i));
  const testCore = (player, extra = []) => initCombatState(
    [make('son_tinh', 3), ...extra],
    [{heroId: 'son_tinh', row: 3, col: 3, star: 2}],
    {player, enemy: []},
  );
  const base = testCore([]).units[0];
  const [tank, back] = testCore([17, 18], [make('tam', 8)]).units;
  assert.equal(tank.maxHp, base.maxHp + 200);
  assert.equal(tank.armor, base.armor + 30);
  assert.equal(tank.mr, base.mr + 30);
  assert.equal(tank.mana, Math.min(base.maxMana, base.mana + 12));
  assert.equal(back.mana, testCore([], [make('tam', 8)]).units[1].mana);
  assert.equal(testCore([18], [make('tam', 2)]).units[0].maxHp, base.maxHp);
  const rally = testCore([19]);
  const hero = rally.units[0];
  hero.hp = 1;
  hero.mana = 0;
  rally.elapsed = 7.99;
  stepCombat(rally, 0.02);
  stepCombat(rally, 0.02);
  assert.equal(hero.hp, 1 + Math.min(250, Math.round((hero.maxHp - 1) / 4)));
  assert.equal(hero.mana, 15);
  for (const id of ids) {
    const roster = [make(id)];
    const selected = [];
    for (let k = 0; k < 3; k++) {
      let d = newDraft(roster, pool, selected);
      const seen = new Set(d.choices.map((a) => a.id));
      assert.equal(d.left, 2);
      for (const slot of [1, 0]) {
        const previous = d;
        d = replaceCore(d, slot);
        assert.equal(d.left, previous.left - 1);
        assert.notEqual(previous.choices[slot].id, d.choices[slot].id);
        assert.equal(new Set(d.choices.map((a) => a.id)).size, 3);
        if (previous.spares.some((a) => !seen.has(a.id))) assert(!seen.has(d.choices[slot].id));
        seen.add(d.choices[slot].id);
        assert(!selected.includes(d.choices[slot].id));
        assert.equal(d.choices[2], previous.choices[2]);
      }
      assert.equal(replaceCore(d, 2), d);
      const options = offers(roster, pool, selected);
      assert.equal(options.length, 3);
      assert(
        options.every(
          (a) =>
            !selected.includes(a.id) &&
            (!a.trait || HERO_LIST.find((h) => h.id === id).traits.includes(a.trait)),
        ),
      );
      selected.push(options[0].id);
    }
    const s = initCombatState(roster, [{ heroId: 'kim_quy', star: 3, row: 3, col: 0 }], {
      player: [3, 7, 8, 13, 14],
      enemy: [],
    });
    const unit = s.units[0];
    unit.mana = unit.maxMana;
    for (let i = 0; i < 450 && !s.finished; i++) stepCombat(s, 1 / 45);
    assert(id === 'thach_sanh' ? unit.combo > 0 : unit.casts > 0, id);
    assert(
      s.units.every((u) => Number.isFinite(u.hp) && Number.isFinite(u.mana)),
      id,
    );
    if (id === 'cao_lo') assert(s.units.some((u) => u.tower));
    if (id === 'ca_ong') assert.equal(s.units[1].hp, s.units[1].maxHp);
  }
  // Độc Cước: hệ độc nhất Nhất Thể Song Thân, dạng theo hàng xếp, khóa cả giao tranh
  {
    const dc = HERO_LIST.find((h) => h.id === 'doc_cuoc');
    assert.equal(dc.cost, 4);
    assert.deepEqual(dc.traits, ['son_thuy', 'ho_ve', 'tro_chien', 'doc_cuoc']);
    assert.equal(pool.doc_cuoc, pool.ho_phap); // cùng pool 4 tiền, vào shop như thường
    assert.equal(TRAIT_DEFS.doc_cuoc.name, 'Nhất Thể Song Thân');
    assert(TRAIT_DEFS.doc_cuoc.tiers[0].text.includes('Trụ Bờ'));
    assert(TRAIT_DEFS.doc_cuoc.tiers[0].text.includes('Lướt Bè'));
    const mk = (heroId, row, col) => ({
      uid: heroId + row + col, heroId, star: 1, location: { kind: 'board', row, col },
    });
    // Đội thiên chống chịu / cân bằng -> dạng Sơn: HP1150 giáp45 mana0/90, Trụ Bờ khiên500 + khiêu khích
    const sonBattle = initCombatState(
      [mk('doc_cuoc', 4, 3), mk('thach_sanh', 5, 3), mk('tho_dia', 5, 4)],
      [{ heroId: 'kim_quy', star: 1, row: 3, col: 3 }],
      { player: [], enemy: [] },
    );
    const son = sonBattle.units.find((u) => u.heroId === 'doc_cuoc');
    assert.equal(son.half, 'son');
    assert.equal(son.maxHp, 1150);
    assert.equal(son.armor, 45);
    assert.equal(son.mana, 0);
    assert.equal(son.maxMana, 90);
    assert.equal(sonBattle.playerTraits.find((t) => t.id === 'doc_cuoc').activeTier, 1);
    son.mana = son.maxMana;
    const foe = sonBattle.units.find((u) => u.team === 'enemy');
    for (let i = 0; i < 90 && !(son.casts > 0); i++) stepCombat(sonBattle, 1 / 45);
    assert(son.casts > 0 && son.shield >= 500, 'Tru Bo shield 500');
    assert(son.stanceUntil > sonBattle.elapsed, 'Tru Bo stance');
    assert.equal(foe.taunt, son.uid);
    // Hết trụ -> sóng đất 180
    const foeHp = foe.hp;
    son.stanceUntil = sonBattle.elapsed + 0.01;
    stepCombat(sonBattle, 0.02);
    assert(foe.hp < foeHp, 'earth wave after stance');
    // Đội thiên tuyến sau/hỗ trợ -> dạng Thủy: HP950 giáp35 kháng40 (+25 từ Hộ Vệ 2 với Kim Quy) mana30/80, Lướt Bè
    const thuyBattle = initCombatState(
      [mk('kim_quy', 4, 3), mk('doc_cuoc', 6, 3), mk('tam', 6, 4), mk('tinh_ve', 6, 5)],
      [{ heroId: 'kim_quy', star: 1, row: 3, col: 3 }],
      { player: [], enemy: [] },
    );
    const thuy = thuyBattle.units.find((u) => u.heroId === 'doc_cuoc');
    assert.equal(thuy.half, 'thuy');
    assert.equal(thuy.maxHp, 950);
    // kim_quy + doc_cuoc kích Hộ Vệ 2 (+25 giáp, +25 kháng phép) nên phải cộng dồn trên nền 35/40.
    assert.equal(thuy.armor, 60);
    assert.equal(thuy.mr, 65);
    assert.equal(thuy.mana, 30);
    assert.equal(thuy.maxMana, 80);
    assert.equal(thuy.range, 3);
    const carry = thuyBattle.units.find((u) => u.heroId === 'tam');
    carry.hp = Math.round(carry.maxHp * 0.4);
    thuy.mana = thuy.maxMana;
    for (let i = 0; i < 90 && !(thuy.casts > 0); i++) stepCombat(thuyBattle, 1 / 45);
    assert(thuy.casts > 0, 'Luot Be cast');
    assert(carry.shield >= 380, 'Luot Be shield ally 380');
    assert(thuy.shield >= 190, 'Luot Be self shield 50%');
    assert(carry.hp > Math.round(carry.maxHp * 0.4), 'Luot Be heal');
  }
  assert.equal(getRoundIncome(5, 80, true, 1, 8).interest, 8);
  assert.deepEqual(
    marketOrder([
      { alive: true, hp: 30 },
      { alive: false, hp: 0 },
      { alive: true, hp: 10 },
    ]).map((p) => p.hp),
    [10, 30],
  );
  for (let j = 0; j < 30; j++) {
    const group = Array.from({ length: 9 }, (_, i) => ids[(i + j * 3) % ids.length]);
    const s = initCombatState(
      group.map(make),
      group
        .slice()
        .reverse()
        .map((heroId, i) => ({ heroId, row: 3 - Math.floor(i / 7), col: i % 7, star: 2 })),
      { player: [3, 6, 7, 8, 9, 11, 12, 13, 14], enemy: [] },
    );
    for (let t = 0; t < 3600 && !s.finished; t++) stepCombat(s, 1 / 45);
    assert(s.finished && s.units.every((u) => Number.isFinite(u.hp)));
  }
  console.log('61 champions, 21 traits, draft eligibility, market order and 30 full battles OK');
} finally {
  await server.close();
}
