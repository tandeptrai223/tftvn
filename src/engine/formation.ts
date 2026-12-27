import { BENCH_SIZE, BOARD_ROWS, BOARD_COLS, PLAYER_ROW_START } from './hex';
import type { RosterUnit } from './types';

export type Place = RosterUnit['location'];
export function samePlace(a: Place, b: Place) {
  return a.kind === 'bench'
    ? b.kind === 'bench' && a.slot === b.slot
    : b.kind === 'board' && a.row === b.row && a.col === b.col;
}
export function movePlan(roster: RosterUnit[], uid: string, to: Place, cap: number) {
  const unit = roster.find((u) => u.uid === uid);
  if (!unit || samePlace(unit.location, to)) return null;
  const valid = (v: number, n: number) => Number.isInteger(v) && v >= 0 && v < n;
  if (
    to.kind === 'bench'
      ? !valid(to.slot, BENCH_SIZE)
      : !valid(to.row, BOARD_ROWS) || to.row < PLAYER_ROW_START || !valid(to.col, BOARD_COLS)
  )
    return null;
  const other = roster.find((u) => samePlace(u.location, to));
  if (
    !other &&
    unit.location.kind === 'bench' &&
    to.kind === 'board' &&
    roster.filter((u) => u.location.kind === 'board').length >= cap
  )
    return 'full';
  return { unit, other, to };
}
export function formationWarning(roster: RosterUnit[], cap: number) {
  const board = roster.filter((u) => u.location.kind === 'board').length;
  const bench = roster.length - board;
  const missing = Math.max(0, Math.min(cap, roster.length) - board);
  return {
    board,
    bench,
    cap,
    missing,
    message: missing > 0 ? `Chưa xếp đủ đội: còn ${missing} ô sân trống.` : null,
  };
}
export function relocate(roster: RosterUnit[], uid: string, to: Place, cap: number) {
  const plan = movePlan(roster, uid, to, cap);
  if (!plan || plan === 'full') return roster;
  return roster.map((u) =>
    u === plan.unit
      ? { ...u, location: to }
      : u === plan.other
        ? { ...u, location: plan.unit.location }
        : u,
  );
}
