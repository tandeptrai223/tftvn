import { isFestivalHero } from '../data/heroes';
import { festivalTiming } from './festivalTiming';
// First half anticipates the existing damage tick. Second half is recovery.
export const ATTACK_WINDUP = 0.25;
export const ATTACK_RECOVERY = 0.32;
export function attackPhase(remaining: number) {
  return remaining > ATTACK_RECOVERY
    ? 0.5 * (1 - (remaining - ATTACK_RECOVERY) / ATTACK_WINDUP)
    : 1 - (0.5 * remaining) / ATTACK_RECOVERY;
}
export const CAST_SECONDS = 0.55;

// Time of the visual accent in simulation seconds, including existing delayed impacts.
export const PREVIEW_CAST = 2.2224;
export function contact(id: string) {
  if (isFestivalHero(id)) return festivalTiming[id].impact;
  switch (id) {
    case 'son_tinh':
      return 0.35;
    case 'tinh_ve':
      return 0.45;
    case 'thanh_giong':
      return 0.42;
    case 'ngu_tinh':
      return 0.24;
    case 'thuy_tinh':
      return 0.2;
    case 'lieu_hanh':
    case 'long_vuong':
      return 0.31;
    case 'an_duong_vuong':
    case 'mau_thuong_ngan':
      return 0.235;
    default:
      return 0.265;
  }
}
export function castPhase(id: string, elapsed: number) {
  const at = contact(id);
  return elapsed < at
    ? (0.5 * elapsed) / at
    : Math.min(1, 0.5 + (0.5 * (elapsed - at)) / (CAST_SECONDS - at));
}
export function signaturePhase(id: string, elapsed: number, duration: number) {
  const at = contact(id);
  const start = isFestivalHero(id) ? festivalTiming[id].release/at : 0.64;
  return elapsed < at
    ? (0.34 * (elapsed / at - start)) / (1-start)
    : 0.34 + (0.66 * (elapsed - at)) / (duration - at);
}

// Real seconds. A short hold at the apex leaves time for the camera to clear the caster.
export const EXECUTION_HIT = 2.95;
export const EXECUTION_END = 4.85;
export function executionTime(id: string, age: number) {
  const at = contact(id);
  if (age < EXECUTION_HIT) {
    const f = Math.max(0, age / EXECUTION_HIT);
    return at * (0.56 * (1 - (1 - f) ** 3) + 0.44 * f ** 6);
  }
  return at + (1.14 - at) * Math.min(1, (age - EXECUTION_HIT) / (EXECUTION_END - EXECUTION_HIT));
}
