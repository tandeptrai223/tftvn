import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { carouselOffers, createRace, stepRace, receiveOffer, unlock } =
    await server.ssrLoadModule('/src/engine/carousel.ts');
  const { createInitialPool } = await server.ssrLoadModule('/src/engine/economy.ts');
  for (let count = 2; count <= 6; count++)
    for (let human = 0; human < count; human++)
      for (const manual of [false, true]) {
        const pool = createInitialPool();
        const offers = carouselOffers(pool, count);
        assert.equal(new Set(offers.map((o) => o.shard)).size, 8);
        const race = createRace(
          Array.from({ length: count }, (_, i) => ({ id: '' + i, isHuman: i === human })),
          offers,
        );
        if (manual) race.runners[human].target = 3;
        for (let i = 0; i < 780 && !race.finished; i++) {
          const old = race.slots.map((s) => ({ ...s }));
          stepRace(race, 1 / 30);
          race.slots.forEach((s, j) => {
            const distance = Math.hypot(old[j].x - s.x, old[j].y - s.y);
            assert(distance <= 0.4 / 30, 'No teleporting after pickup');
            if (s.owner < 0) assert(distance > 0, 'Unclaimed units orbit continuously');
          });
          race.runners.forEach((p, j) => {
            if (race.elapsed < unlock(j)) assert.equal(p.chosen, -1);
          });
        }
        assert(race.finished);
        for (const p of race.runners) {
          const hero = race.slots[p.chosen];
          assert(hero.arrived);
          assert(Math.hypot(p.x - p.home.x, p.y - p.home.y) < 1e-6);
          assert(Math.hypot(hero.x - p.companion.x, hero.y - p.companion.y) < 1e-6);
        }
        assert.equal(new Set(race.runners.map((p) => p.chosen)).size, count);
        for (const [i, p] of race.runners.entries()) assert.equal(race.slots[p.chosen].owner, i);
        const gift = offers[0];
        const init = pool[gift.heroId];
        const full = Array.from({ length: 9 }, (_, i) => ({
          heroId: offers[1].heroId,
          uid: '' + i,
          location: { kind: 'bench', slot: i },
          star: 3,
        }));
        assert(receiveOffer(full, gift, 'a', pool).cash > 0);
        assert.equal(pool[gift.heroId], init);
        for (let i = 0; i < 2; i++) Object.assign(full[i], { star: 1, heroId: gift.heroId });
        const merged = receiveOffer(full, gift, 'b', pool);
        assert.equal(merged.roster.length, 8);
        assert.equal(pool[gift.heroId], init - 1);
        assert(merged.roster.some((u) => u.heroId === gift.heroId && u.star === 2));
      }
  console.log('Carousel releases, contested picks, timeout, full bench and merges OK');
} finally {
  await server.close();
}
