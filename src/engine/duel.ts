import type { CombatState, RosterUnit, ShopSlot } from './types';
export type DuelPhase = 'waiting' | 'prep' | 'combat' | 'result' | 'end';
export type Seat = { code: string; token: string };
export type DuelMove =
  | { action: 'buy'; slot: number }
  | { action: 'sell'; uid: string }
  | { action: 'move'; uid: string; to: RosterUnit['location'] }
  | { action: 'ready' | 'roll' | 'xp' };
export type DuelCommand =
  | { action: 'create' }
  | { action: 'join'; code: string }
  | (Seat & { action: 'sync' })
  | (Seat & DuelMove & { seq: number; round: number });
export type DuelView = {
  code: string;
  token?: string;
  seat: number;
  round: number;
  phase: DuelPhase;
  until: number;
  winner?: number;
  lastWinner?: number;
  roster: RosterUnit[];
  shop: ShopSlot[];
  gold: number;
  level: number;
  xp: number;
  seq: number;
  battle?: CombatState;
  seats: { hp: number; ready: boolean }[];
};
