import { HERO_MAP, type HeroId } from '../../data/heroes';

export type AnimState = 'idle' | 'walk' | 'attack' | 'cast' | 'hit' | 'stun' | 'death';

export interface HeroModelProps {
  animState: AnimState;
  strideRate?: number;
  team: 'player' | 'enemy';
  star: 1 | 2 | 3;
  isFlashing?: boolean;
  /** Progress timer normalized for attack/cast swings if available */
  phaseOffset?: number;
  live?: import('../../engine/types').CombatUnit;
  castClock?: { time: number; draw?: number };
  docForm?: 'son' | 'thuy';
}

export const MODELED_3D_HEROES: ReadonlySet<HeroId> = new Set(Object.keys(HERO_MAP) as HeroId[]);
