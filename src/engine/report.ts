import type { CombatUnit } from './types';

export function recordHit(attacker: CombatUnit | null, target: CombatUnit, hp: number, shield: number) {
  if (attacker) attacker.dealt += hp + shield;
  target.lost += hp;
  target.absorbed += shield;
}

// Towers share their summoner's row. Copies of the same hero keep separate rows.
export function teamReport(units: CombatUnit[]) {
  const rows = units
    .filter((u) => u.team === 'player' && !u.tower)
    .map(({ uid, heroId, star, dealt, lost, absorbed }) => ({
      uid,
      heroId,
      star,
      dealt,
      lost,
      absorbed,
      taken: lost + absorbed,
    }));
  for (const u of units) {
    if (!u.tower || u.team !== 'player') continue;
    const hero = rows.find((h) => h.uid === u.tower);
    if (!hero) continue;
    hero.dealt += u.dealt;
    hero.lost += u.lost;
    hero.absorbed += u.absorbed;
    hero.taken += u.lost + u.absorbed;
  }
  return rows;
}
export type Report = { round: number; rows: ReturnType<typeof teamReport> };
