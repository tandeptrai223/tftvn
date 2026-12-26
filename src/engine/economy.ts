import { stageOf, isHunt, isMarket } from './calendar';
import { HERO_LIST, HERO_MAP, type CostTier, type HeroId } from '../data/heroes';
import { TRAIT_ORDER, TRAIT_DEFS } from '../data/traits';
import { BENCH_SIZE } from './hex';
import type { ActiveTrait, RosterUnit, ShopSlot, CombatState } from './types';

// Exact pool counts from GDD v4 (section 5.3)
export const POOL_COUNTS: Record<CostTier, number> = {
  1: 17,
  2: 16,
  3: 14,
  4: 11,
  5: 7,
};

export const LOBBY_START = { level: 1, xp: 0, gold: 0 } as const;
export const XP_PER_BATTLE = 2;
export const XP_PER_PURCHASE = 4;
export const XP_COST = 4;
export const MAX_LEVEL = 10;
export const LEVEL_XP_REQ: Record<number, number> = {
  1: 2,
  2: 2,
  3: 6,
  4: 10,
  5: 20,
  6: 36,
  7: 48,
  8: 76,
  9: 96,
  10: 0,
};

export function gainXP(level: number, xp: number, amount: number) {
  xp += amount;
  while (level < MAX_LEVEL && xp >= LEVEL_XP_REQ[level]) {
    xp -= LEVEL_XP_REQ[level];
    level++;
  }
  return { level, xp: level === MAX_LEVEL ? 0 : xp };
}

export function xpMarks(required: number) {
  return Array.from(
    { length: Math.max(0, Math.ceil(required / XP_PER_PURCHASE) - 1) },
    (_, i) => (i + 1) * XP_PER_PURCHASE,
  );
}

export const SHOP_ODDS: Record<number, [number, number, number, number, number]> = {
  1: [100, 0, 0, 0, 0],
  2: [100, 0, 0, 0, 0],
  3: [75, 25, 0, 0, 0],
  4: [55, 30, 15, 0, 0],
  5: [45, 33, 20, 2, 0],
  6: [30, 40, 25, 5, 0],
  7: [15, 29, 36, 18, 2],
  8: [11, 23, 34, 26, 6],
  9: [7,17,30,33,13],
  10:[5,10,20,40,25],
};

export function createInitialPool(): Record<HeroId, number> {
  const pool = {} as Record<HeroId, number>;
  for (const h of HERO_LIST) {
    pool[h.id] = POOL_COUNTS[h.cost];
  }
  return pool;
}

export function rollShop(
  level: number,
  pool: Record<HeroId, number>,
  roster: RosterUnit[] = [],
  count = 5,
  lucky = false,
): ShopSlot[] {
  const capped = new Set(roster.filter((u) => u.star === 3).map((u) => u.heroId));
  const available = HERO_LIST.filter((h) => pool[h.id] > 0 && !capped.has(h.id));
  const odds = SHOP_ODDS[Math.min(MAX_LEVEL, Math.max(1, level))];
  const slots: ShopSlot[] = [];
  const offered = new Map<HeroId,number>();

  for (let i = 0; i < count; i++) {
    // Pick cost tier
    const r = Math.random() * 100;
    let acc = 0;
    let chosenCost: CostTier = 1;
    for (let c = 0; c < 5; c++) {
      acc += odds[c];
      if (r < acc) {
        chosenCost = (c + 1) as CostTier;
        break;
      }
    }

    // Filter heroes of chosen cost with pool > 0
    let candidates = available.filter((h) => h.cost === chosenCost);
    if (candidates.length === 0) {
      candidates = available;
    }
    if (candidates.length === 0) {
      slots.push({ heroId: null, bought: true });
      continue;
    }

    if(lucky && Math.random()<.22){
      const wanted = candidates.filter(h=>roster.some(u=>u.heroId===h.id));
      if(wanted.length)candidates=wanted;
    }
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    slots.push({ heroId: picked.id, bought: false });
    // Offers do not reserve the shared pool, but the same shop must not
    // advertise more copies than are physically available.
    const shown=(offered.get(picked.id)??0)+1;
    offered.set(picked.id,shown);
    if(shown>=pool[picked.id])available.splice(available.indexOf(picked),1);
  }

  return slots;
}

// A merge can happen while the shop is locked or between rounds.
export function replaceCappedOffers(
  shop: ShopSlot[],
  level: number,
  pool: Record<HeroId, number>,
  roster: RosterUnit[],
) {
  // Preserve valid offers first, then fill all gaps from a single residual pool.
  const left = { ...pool };
  const gaps: number[] = [];
  shop.forEach(({heroId, bought}, index) => {
    if (bought || !heroId) return;
    if (!(left[heroId] > 0) || roster.some(u => u.star === 3 && u.heroId === heroId)) gaps.push(index);
    else left[heroId]--;
  });
  if (!gaps.length) return shop;
  const fresh = rollShop(level, left, roster, gaps.length);
  const next = shop.slice();
  gaps.forEach((index, i) => { next[index] = fresh[i]; });
  return next;
}

export function computeActiveTraits(heroIds: HeroId[]): ActiveTrait[] {
  const unique = Array.from(new Set(heroIds));
  const counts: Partial<Record<string, number>> = {};
  for (const id of unique) {
    const def = HERO_MAP[id];
    for (const t of def.traits) {
      counts[t] = (counts[t] || 0) + 1;
    }
  }


  const out: ActiveTrait[] = [];
  for (const tid of TRAIT_ORDER) {
    const count = counts[tid] || 0;
    if (count === 0) continue;
    const activeTier = Math.max(0, ...TRAIT_DEFS[tid].breakpoints.filter((b) => count >= b));
    out.push({ id: tid, count, activeTier });
  }

  out.sort((a, b) => {
    if (b.activeTier > 0 !== a.activeTier > 0) return b.activeTier > 0 ? 1 : -1;
    if (b.activeTier !== a.activeTier) return b.activeTier - a.activeTier;
    return b.count - a.count;
  });

  return out;
}

export function findEmptyBenchSlot(roster: RosterUnit[]): number {
  const used = new Set<number>();
  for (const u of roster) {
    if (u.location.kind === 'bench') used.add(u.location.slot);
  }
  for (let i = 0; i < BENCH_SIZE; i++) {
    if (!used.has(i)) return i;
  }
  return -1;
}

export function countBoardUnits(roster: RosterUnit[]): number {
  return roster.filter((u) => u.location.kind === 'board').length;
}

export function getSellValue(heroId: HeroId, star: 1 | 2 | 3): number {
  const base = HERO_MAP[heroId].cost;
  if (star === 1) return base;
  if (star === 2) return Math.max(1, base * 3 - 1);
  return Math.max(1, base * 9 - 2);
}

// Only an immediate merge can make space for a purchase on a full bench.
export function purchaseMergeTiming(roster: RosterUnit[], heroId: HeroId, combat: boolean) {
  let bench = 0,
    board = 0;
  for (const u of roster) {
    if (u.heroId !== heroId || u.star !== 1) continue;
    if (u.location.kind === 'bench') bench++;
    else board++;
  }
  if (bench >= 2 || (!combat && bench + board >= 2)) return 'now';
  return bench + board === 2 ? 'after' : 'none';
}

/**
 * Automatically merges 3 identical copies of the same hero & star into star+1.
 * Prefers keeping board position over bench slot.
 */
export function resolveStarMerges(
  roster: RosterUnit[],
  scope: 'all' | 'bench' = 'all',
): {
  roster: RosterUnit[];
  mergedHeroes: Array<{ heroId: HeroId; star: 2 | 3 }>;
} {
  let current = [...roster];
  const mergedHeroes: Array<{ heroId: HeroId; star: 2 | 3 }> = [];

  let changed = true;
  while (changed) {
    changed = false;
    for (const star of [1, 2] as const) {
      const grouped = new Map<HeroId, RosterUnit[]>();
      for (const u of current) {
        // Reapply the restriction on every pass, including 2-star chains.
        if (scope === 'bench' && u.location.kind !== 'bench') continue;
        if (u.star === star) {
          const arr = grouped.get(u.heroId) ?? [];
          arr.push(u);
          grouped.set(u.heroId, arr);
        }
      }
      for (const [heroId, units] of grouped.entries()) {
        if (units.length >= 3) {
          // Prefer keeping a board unit
          units.sort((a, b) =>
            a.location.kind === 'board' && b.location.kind === 'bench'
              ? -1
              : a.location.kind === 'bench' && b.location.kind === 'board'
                ? 1
                : 0,
          );
          const keeper = units[0];
          const removeIds = new Set([units[1].uid, units[2].uid]);
          const nextStar = (star + 1) as 2 | 3;
          current = current
            .filter((u) => !removeIds.has(u.uid))
            .map((u) => (u.uid === keeper.uid ? { ...u, star: nextStar } : u));
          mergedHeroes.push({ heroId, star: nextStar });
          changed = true;
          break;
        }
      }
      if (changed) break;
    }
  }

  return { roster: current, mergedHeroes };
}

// Hunts preserve the last PvP streak. Markets grant no second payout.
export function battleStreak(round: number, previous: number, won: boolean) {
  if (isHunt(round) || isMarket(round)) return previous;
  return won ? Math.max(0, previous) + 1 : Math.min(0, previous) - 1;
}

// round identifies the fight just completed, not the incoming shop.
export function getRoundIncome(
  round: number,
  gold: number,
  won: boolean,
  streak: number,
  cap = 5,
  story = false,
): {
  base: number;
  interest: number;
  winBonus: number;
  streakBonus: number;
  total: number;
} {
  if (!story && isMarket(round)) return { base: 0, interest: 0, winBonus: 0, streakBonus: 0, total: 0 };
  const base = story ? (round <= 2 ? 2 : round === 3 ? 3 : 5) : Math.min(5, round + 1);
  const winBonus = won && (story || !isHunt(round)) ? 1 : 0;
  const interest = Math.min(cap, Math.floor((gold + (story ? 0 : winBonus)) / 10));
  const absStreak = Math.abs(streak);
  const streakBonus = absStreak >= 5 ? 3 : absStreak === 4 ? 2 : absStreak >= 2 ? 1 : 0;
  return { base, interest, winBonus, streakBonus, total: base + interest + winBonus + streakBonus };
}

export function getPveDefeatDamage(round: number, survivingEnemies: number, story = true): number {
  const stage = story ? Math.ceil(round / 5) : stageOf(round);
  const baseTable = [0, 0, 2, 4, 6, 8, 11, 14];
  const base = baseTable[Math.min(7, stage)];
  return base + Math.min(8, survivingEnemies);
}

// The stage bonus caps, survivors do not.
const penalties = [0, 2, 5, 7, 9, 11, 17];
export function stageLoss(round: number, survivors: number, bloodPact = false) {
  const stage = stageOf(round);
  const base = penalties[Math.min(stage, penalties.length) - 1];
  const units = Math.max(0, survivors);
  const extra = bloodPact ? 2 : 0;
  return { stage, base, units, extra, total: base + units + extra };
}
export function playerLoss(round: number, battle: Pick<CombatState, 'units' | 'winner'>, cores: number[]) {
  const winner = battle.winner === 'player' ? 'player' : 'enemy';
  const survivors = battle.units.filter((u) => u.alive && !u.tower && u.team === winner).length;
  return stageLoss(round, survivors, winner === 'enemy' && cores.includes(13));
}
export function getStageDefeatDamage(round: number, survivors: number) {
  return stageLoss(round, survivors).total;
}
