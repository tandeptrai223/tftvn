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

/** Hết giờ chuẩn bị: đưa tướng ngoài cùng bên trái hàng chờ ra sân, lặp tới khi
 * đủ cap hoặc hết hàng chờ. Ô đích ưu tiên theo vai trò: cận chiến hàng trước,
 * tầm xa hàng sau, cột giữa trước. Trả roster mới + số tướng đã đưa ra. */
export function autoPlaceBenchLeftmost(
  roster: RosterUnit[],
  cap: number,
  isRanged: (heroId: RosterUnit['heroId']) => boolean,
  merge: (r: RosterUnit[]) => RosterUnit[] = (r) => r,
) {
  let next = merge(roster);
  let placed = 0;
  const cols = [3, 2, 4, 1, 5, 0, 6].filter((c) => c < BOARD_COLS);
  for (;;) {
    const board = next.filter((u) => u.location.kind === 'board').length;
    if (board >= cap) break;
    const bench = next
      .filter((u) => u.location.kind === 'bench')
      .sort((a, b) =>
        a.location.kind === 'bench' && b.location.kind === 'bench'
          ? a.location.slot - b.location.slot
          : 0,
      );
    if (!bench.length) break;
    const unit = bench[0];
    const rows = isRanged(unit.heroId)
      ? [BOARD_ROWS - 1, BOARD_ROWS - 2, BOARD_ROWS - 3, PLAYER_ROW_START]
      : [PLAYER_ROW_START, PLAYER_ROW_START + 1, PLAYER_ROW_START + 2, BOARD_ROWS - 1];
    const spot = rows
      .flatMap((row) => cols.map((col) => ({ kind: 'board' as const, row, col })))
      .find(
        (p) =>
          !next.some(
            (u) => u.location.kind === 'board' && u.location.row === p.row && u.location.col === p.col,
          ),
      );
    if (!spot) break;
    const moved = relocate(next, unit.uid, spot, cap);
    if (moved === next) break;
    next = merge(moved);
    placed++;
  }
  return { roster: next, placed };
}
