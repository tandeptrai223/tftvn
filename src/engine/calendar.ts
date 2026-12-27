import { chapters, questStage, type Faction } from '../data/quest';
import type { CombatState } from './types';

// The opening has three hunts. Subsequent stages have seven calendar slots,
// including a standalone market with no combat, income or extra shop roll.
export const stageOf = (round: number) => (round <= 3 ? 1 : 2 + Math.floor((round - 4) / 7));
export const stepOf = (round: number) => (round <= 3 ? round : 1 + ((round - 4) % 7));
export const roundLabel = (round: number) => stageOf(round) + '-' + stepOf(round);
export const isHunt = (round: number) => round <= 3 || stepOf(round) === 7;
export const isMarket = (round: number) => stepOf(round) === 4;
export const coreRounds = [4, 12, 19] as const; // 2-1, 3-2, 4-2
export const coreCount = (round: number) => coreRounds.filter((n) => round >= n).length;
const opening = {
  name: 'Ngư Tinh non',
  enemies: [{ heroId: 'ngu_tinh' as const, star: 1 as const, row: 3, col: 3 }],
};
export function huntStage(round: number) {
  if (!isHunt(round)) return null;
  if (round === 1) return opening;
  return chapters[round <= 3 ? round - 2 : Math.min(10, 2 * (stageOf(round) - 1))];
}
// Calibrated against each chapter's roster, including its existing star upgrades.
// Late hunts repeat chapter 11. Taper growth once players reach the level cap.
function huntScale(stage: number) {
  if (stage <= 6) return [1, 1, 0.83, 0.98, 1.23, 1.27, 1.35][stage];
  return 1.35 + 0.7 * (1 - Math.exp(-(stage - 6) / 3));
}
export function tuneHunt(battle: CombatState, round: number) {
  if (round < 1 || !isHunt(round)) return;
  const scaleByStage = huntScale(stageOf(round));
  for (const u of battle.units) {
    if (u.team !== 'enemy') continue;
    if (round > 3) {
      u.hp = u.maxHp = Math.round(u.maxHp * scaleByStage);
      u.ad = Math.round(u.ad * scaleByStage);
      u.ap = Math.round(u.ap * scaleByStage);
      continue;
    }
    if (round === 1) {
      u.hp = u.maxHp = 150;
      u.ad = 14;
      u.armor = u.mr = 0;
      u.mana = 0;
      u.maxMana = 1000;
      continue;
    }
    const openingEase = round === 3 ? 0.78 : 1;
    const scale = (u.heroId === 'thuong_luong' ? 0.5 : 0.6) * openingEase;
    if (u.heroId === 'thuong_luong') u.maxMana = Math.ceil(u.maxMana * 1.6);
    u.hp = u.maxHp = Math.round(u.maxHp * scale);
    u.ad = Math.round(u.ad * 0.55 * openingEase);
    u.ap = Math.round(u.ap * 0.5 * openingEase);
    u.armor = Math.round(u.armor * 0.6 * openingEase);
    u.mr = Math.round(u.mr * 0.6 * openingEase);
    u.mana = 0;
  }
}
export function roundPlan(round: number, story: boolean, side: Faction | null) {
  const stage = story ? questStage(round, side) : huntStage(round);
  return {
    round,
    label: story ? String(round) : roundLabel(round),
    stage: stage?.name,
    core: story ? round === 6 : coreCount(round) > coreCount(round - 1),
    market: !story && isMarket(round),
    faction: story && round === 9,
  };
}

// Pick three different hunts, spread across the opening and later stages.
// A lost hunt carries its unclaimed drop forward to the next PvE victory.
export function removerRounds(story: boolean, random = Math.random) {
  const groups = story
    ? [
        [1, 2, 3],
        [4, 5, 6, 7],
        [8, 9, 10, 11],
      ]
    : [
        [1, 2],
        [3, 10],
        [17, 24],
      ];
  return groups.map((group) => group[Math.floor(random() * group.length)]);
}
