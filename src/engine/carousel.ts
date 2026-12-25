import { HERO_LIST, HERO_MAP, type HeroId } from '../data/heroes';
import { shards } from '../data/quest';
import { findEmptyBenchSlot, resolveStarMerges } from './economy';
import type { LobbyPlayer } from './lobby';
import type { RosterUnit } from './types';

export type Offer = { heroId: HeroId; shard: number };
type Pool = Record<HeroId, number>;
export const closing = 17;
export const unlock = (rank: number) => 2 + Math.floor(rank / 2) * 2.5;
export function carouselOffers(pool: Pool, stage: number): Offer[] {
  const stock = { ...pool };
  const pieces = shards.map((_, i) => i);
  const offers: Offer[] = [];
  while (pieces.length) {
    const price = Math.min(5, Math.max(1, stage - 1 + (offers.length % 3) - 1));
    const available = HERO_LIST.filter((h) => stock[h.id] > 0);
    if (!available.length) break;
    const score = (h: (typeof HERO_LIST)[number]) =>
      Math.abs(h.cost - price) + (offers.some((o) => o.heroId === h.id) ? 10 : 0);
    const best = Math.min(...available.map(score));
    const options = available.filter((h) => score(h) === best);
    const heroId = options[Math.floor(Math.random() * options.length)].id;
    stock[heroId]--;
    offers.push({ heroId, shard: pieces.splice(Math.floor(Math.random() * pieces.length), 1)[0] });
  }
  return offers;
}

export function receiveOffer(team: RosterUnit[], offer: Offer, uid: string, stock: Pool) {
  const { heroId } = offer;
  const slot = findEmptyBenchSlot(team);
  if (
    stock[heroId] <= 0 ||
    (slot < 0 && team.filter((u) => u.heroId === heroId && u.star === 1).length < 2)
  )
    return { roster: team, cash: HERO_MAP[heroId].cost };
  stock[heroId]--;
  return {
    roster: resolveStarMerges([
      ...team,
      { uid, heroId, star: 1, location: { kind: 'bench', slot: Math.max(0, slot) } },
    ]).roster,
    cash: 0,
  };
}

type Point = { x: number; y: number };
const orbit = (angle: number, r: number) => ({
  x: 0.5 + r * Math.cos(angle),
  y: 0.55 + r * 0.91 * Math.sin(angle),
});
export function createRace(order: LobbyPlayer[], offers: Offer[]) {
  const human = order.findIndex((p) => p.isHuman);
  const runners = order.map((player, i) => {
    const angle = Math.PI / 2 + ((i - human) * 2 * Math.PI) / order.length;
    const home = orbit(angle, 0.436);
    const companion = orbit(angle - 0.207, 0.435);
    return {
      ...home,
      home,
      companion,
      dx: 0,
      dy: 0,
      player,
      target: -1,
      dest: null as Point | null,
      chosen: -1,
    };
  });
  const slots = offers.map((item, i) => ({
    ...orbit((i * Math.PI * 2) / offers.length, 0.31),
    item,
    owner: -1,
    dx: 0,
    dy: 0,
    arrived: false,
  }));
  return { runners, slots, human, elapsed: 0, finished: 0 };
}
export type Race = ReturnType<typeof createRace>;
export function stepRace(r: Race, dt: number) {
  r.elapsed += dt;
  const time = r.elapsed;
  const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
  function move(p: Point & { dx: number; dy: number }, dest: Point, speed: number) {
    const d = dist(p, dest);
    const f = d === 0 ? 0 : Math.min(1, (dt * speed) / d);
    p.dx = (dest.x - p.x) * f;
    p.dy = (dest.y - p.y) * f;
    p.x += p.dx;
    p.y += p.dy;
    return d <= dt * speed;
  }
  for (const [i, s] of r.slots.entries()) {
    if (s.owner >= 0) continue;
    const angle = (i * Math.PI * 2) / r.slots.length + time * 0.235;
    const next = orbit(angle, 0.31);
    s.dx = next.x - s.x;
    s.dy = next.y - s.y;
    s.x = next.x;
    s.y = next.y;
  }
  for (const [i, p] of r.runners.entries()) {
    if (time < unlock(i)) continue;
    if (p.target >= 0 && r.slots[p.target].owner >= 0) p.target = -1;
    if (
      p.chosen < 0 &&
      p.target < 0 &&
      (time >= closing || (!p.player.isHuman && time >= unlock(i) + 0.45))
    ) {
      const free = r.slots.filter((s) => s.owner < 0);
      const score = (s: (typeof free)[number]) => dist(s, p) - 0.046 * HERO_MAP[s.item.heroId].cost;
      p.target = r.slots.indexOf(free.sort((a, b) => score(a) - score(b))[0]);
    }
    const dest = p.chosen >= 0 ? p.home : (r.slots[p.target] ?? p.dest);
    if (!dest) {
      p.dx = p.dy = 0;
      continue;
    }
    if (p.chosen < 0) {
      move(p, dest, time >= closing ? 0.54 : p.player.isHuman ? 0.36 : 0.22);
      continue;
    }
    const hero = r.slots[p.chosen];
    const home = move(p, p.home, 0.32);
    // Trail the pet by a stride, then peel off to stand beside it.
    const distance = dist(hero, p);
    const berth = dist(p, p.home) < 0.076;
    hero.arrived =
      move(
        hero,
        berth ? p.companion : p,
        berth ? 0.37 : Math.min(0.39, Math.max(0, (distance - 0.066) / dt)),
      ) && home;
  }
  // Resolve arrivals by distance. A moving target stays available until contact.
  for (const [index, s] of r.slots.entries()) {
    if (s.owner >= 0) continue;
    let nearest = 0.043;
    for (const [i, p] of r.runners.entries()) {
      if (p.chosen >= 0 || time < unlock(i) || (p.target !== index && (p.target >= 0 || !p.dest))) continue;
      const gap = dist(s, p);
      if (gap < nearest) {
        nearest = gap;
        s.owner = i;
      }
    }
    if (s.owner >= 0) {
      const p = r.runners[s.owner];
      p.chosen = index;
      p.target = -1;
      p.dest = null;
    }
  }
  const complete = r.runners.every((p) =>
    p.chosen >= 0 ? r.slots[p.chosen].arrived : time >= closing && r.slots.every((s) => s.owner >= 0),
  );
  if (!r.finished && complete) r.finished = time;
}
