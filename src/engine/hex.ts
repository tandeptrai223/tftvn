export const BOARD_COLS = 7;
export const BOARD_ROWS = 8; // rows 0..3 enemy, rows 4..7 player
export const PLAYER_ROW_START = 4;
export const BENCH_SIZE = 9;
export const HEX_RADIUS = 0.72;
export const HEX_WIDTH = Math.sqrt(3) * HEX_RADIUS;
export const HEX_HEIGHT = 2 * HEX_RADIUS;
export const HEX_ROW_SPACING = HEX_RADIUS * 1.5;

export interface Axial {
  q: number;
  r: number;
}

export interface GridPos {
  row: number;
  col: number;
}

export function oddRToWorld(row: number, col: number): [number, number] {
  const offsetX = row % 2 === 1 ? HEX_WIDTH * 0.5 : 0;
  const totalW = (BOARD_COLS - 0.5) * HEX_WIDTH;
  const totalH = (BOARD_ROWS - 1) * HEX_ROW_SPACING;
  const x = col * HEX_WIDTH + offsetX - totalW * 0.5;
  const z = row * HEX_ROW_SPACING - totalH * 0.5;
  return [x, z];
}

export function benchSlotToWorld(slot: number): [number, number] {
  const spacing = 1.18;
  const total = (BENCH_SIZE - 1) * spacing;
  const x = slot * spacing - total * 0.5;
  const [, backZ] = oddRToWorld(BOARD_ROWS - 1, 0);
  const z = backZ + 1.95;
  return [x, z];
}

export function offsetToAxial(row: number, col: number): Axial {
  const q = col - (row - (row & 1)) / 2;
  const r = row;
  return { q, r };
}

export function hexDistance(a: GridPos, b: GridPos): number {
  const aa = offsetToAxial(a.row, a.col);
  const bb = offsetToAxial(b.row, b.col);
  const dq = aa.q - bb.q;
  const dr = aa.r - bb.r;
  const ds = -aa.q - aa.r - (-bb.q - bb.r);
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(ds)) / 2;
}

export function worldDistance(ax: number, az: number, bx: number, bz: number): number {
  return Math.hypot(ax - bx, az - bz);
}

export function getNeighbors(row: number, col: number): GridPos[] {
  const isOdd = row % 2 === 1;
  const dirs = isOdd
    ? [
        [0, 1],
        [0, -1],
        [-1, 0],
        [-1, 1],
        [1, 0],
        [1, 1],
      ]
    : [
        [0, 1],
        [0, -1],
        [-1, -1],
        [-1, 0],
        [1, -1],
        [1, 0],
      ];
  const out: GridPos[] = [];
  for (const [dr, dc] of dirs) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr < BOARD_ROWS && nc >= 0 && nc < BOARD_COLS) {
      out.push({ row: nr, col: nc });
    }
  }
  return out;
}

export function findNearestValidTile(
  targetRow: number,
  targetCol: number,
  isBlocked: (r: number, c: number) => boolean,
): GridPos | null {
  if (
    targetRow >= 0 &&
    targetRow < BOARD_ROWS &&
    targetCol >= 0 &&
    targetCol < BOARD_COLS &&
    !isBlocked(targetRow, targetCol)
  ) {
    return { row: targetRow, col: targetCol };
  }
  const visited = new Set<string>();
  const queue: GridPos[] = [{ row: targetRow, col: targetCol }];
  visited.add(`${targetRow},${targetCol}`);
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const n of getNeighbors(cur.row, cur.col)) {
      const k = `${n.row},${n.col}`;
      if (visited.has(k)) continue;
      visited.add(k);
      if (!isBlocked(n.row, n.col)) return n;
      queue.push(n);
    }
  }
  return null;
}
