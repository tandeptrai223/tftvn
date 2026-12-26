import { randomInt, randomUUID } from 'node:crypto';
import { initCombatState, stepCombat } from '../src/engine/combat';
import {
  createInitialPool,
  rollShop,
  gainXP,
  getSellValue,
  resolveStarMerges,
  countBoardUnits,
  findEmptyBenchSlot,
  replaceCappedOffers,
  MAX_LEVEL,
  XP_COST,
  XP_PER_PURCHASE,
  XP_PER_BATTLE,
} from '../src/engine/economy';
import { drawStarter } from '../src/engine/lobby';
import { relocate } from '../src/engine/formation';
import { HERO_MAP } from '../src/data/heroes';
import type { CombatState, RosterUnit, ShopSlot } from '../src/engine/types';
import type { DuelCommand, DuelPhase } from '../src/engine/duel';

type Pool = ReturnType<typeof createInitialPool>;
function player(pool: Pool) {
  const roster = [drawStarter(pool, randomUUID())];
  return {
    token: randomUUID(),
    hp: 20,
    gold: 6,
    level: 3,
    xp: 0,
    ready: false,
    roster,
    shop: rollShop(3, pool, roster),
    seq: 0,
  };
}
type Player = ReturnType<typeof player>;
type Room = {
  code: string;
  seats: Player[];
  pool: Pool;
  phase: DuelPhase;
  round: number;
  until: number;
  seen: number;
  lastTick: number;
  battle?: CombatState;
  winner?: number;
  lastWinner?: number;
};
function requireState(check: unknown, msg: string): asserts check {
  if (!check) throw new Error(msg);
}
function play(r: Room, p: Player, c: Extract<DuelCommand, { seq: number }>) {
  requireState(r.phase === 'prep' && !p.ready && r.round === c.round, 'Không còn trong lượt xếp quân.');
  requireState(c.seq === p.seq + 1, 'Lệnh đã cũ. Hãy thử lại.');
  switch (c.action) {
    case 'buy': {
      const slot: ShopSlot = p.shop[c.slot];
      requireState(Number.isInteger(c.slot) && slot?.heroId && !slot.bought, 'Ô đã bán.');
      const id = slot.heroId,
        h = HERO_MAP[id];
      requireState(
        p.gold >= h.cost && r.pool[id] > 0 && !p.roster.some((u) => u.heroId === id && u.star === 3),
        'Thiếu vàng hoặc hết tướng.',
      );
      let location: RosterUnit['location'] = { kind: 'bench', slot: findEmptyBenchSlot(p.roster) };
      if (countBoardUnits(p.roster) < p.level) {
        const order = h.stats.range === 1 ? [4, 5, 6, 7] : [6, 7, 5, 4];
        outer: for (const row of order)
          for (const col of [3, 2, 4, 1, 5, 0, 6]) {
            if (
              !p.roster.some(
                (u) => u.location.kind === 'board' && u.location.row === row && u.location.col === col,
              )
            ) {
              location = { kind: 'board', row, col };
              break outer;
            }
          }
      }
      const merged = resolveStarMerges([
        ...p.roster,
        { heroId: id, star: 1, location, uid: randomUUID() },
      ]).roster;
      requireState(
        !merged.some((u) => u.location.kind === 'bench' && u.location.slot < 0),
        'Hàng chờ đã đầy.',
      );
      p.roster = merged;
      p.gold -= h.cost;
      r.pool[id]--;
      slot.bought = true;
      for (const seat of r.seats) seat.shop = replaceCappedOffers(seat.shop, seat.level, r.pool, seat.roster);
      break;
    }
    case 'sell': {
      const u = p.roster.find((x) => x.uid === c.uid);
      requireState(
        u && !(u.location.kind === 'board' && countBoardUnits(p.roster) === 1),
        'Cần giữ ít nhất một tướng trên sân.',
      );
      p.roster = p.roster.filter((x) => x !== u);
      p.gold += getSellValue(u.heroId, u.star);
      r.pool[u.heroId] += 3 ** (u.star - 1);
      break;
    }
    case 'move': {
      const d = c.to;
      requireState(d && (d.kind === 'board' || d.kind === 'bench'), 'Sai vị trí.');
      const next = relocate(
        p.roster,
        c.uid,
        d.kind === 'bench' ? { kind: 'bench', slot: d.slot } : { kind: 'board', row: d.row, col: d.col },
        p.level,
      );
      requireState(next !== p.roster && countBoardUnits(next) > 0, 'Không thể di chuyển đến đây.');
      p.roster = next;
      break;
    }
    case 'xp':
      requireState(p.level < MAX_LEVEL && p.gold >= XP_COST, 'Không thể mua kinh nghiệm.');
      p.gold -= XP_COST;
      Object.assign(p, gainXP(p.level, p.xp, XP_PER_PURCHASE));
      break;
    case 'roll':
      requireState(p.gold >= 2, 'Cần 2 vàng.');
      p.gold -= 2;
      p.shop = rollShop(p.level, r.pool, p.roster);
      break;
    case 'ready':
      p.ready = true;
      break;
    default:
      throw new Error('Lệnh không hợp lệ.');
  }
  p.seq++;
}

// Wall time is supplied by the host, never by a remote seat.
function tick(r: Room, now: number) {
  if (r.phase === 'prep' && (now >= r.until || r.seats.every((p) => p.ready))) {
    const [a, b] = r.seats;
    const enemy = b.roster.flatMap((u) =>
      u.location.kind === 'board'
        ? [{ heroId: u.heroId, star: u.star, row: 7 - u.location.row, col: u.location.col }]
        : [],
    );
    r.battle = initCombatState(a.roster, enemy);
    r.phase = 'combat';
    r.lastTick = now;
  }
  if (r.phase === 'combat') {
    const battle = r.battle!;
    for (let n = 0; n < 120 && r.lastTick + 1000 / 30 <= now && !battle.finished; n++) {
      stepCombat(battle, 1 / 30);
      r.lastTick += 1000 / 30;
    }
    if (!battle.finished) return;
    const winner = battle.winner === 'player' ? 0 : 1;
    const lost = r.seats[1 - winner];
    const survivors = battle.units.filter((u) => u.team === battle.winner && u.alive && !u.tower).length;
    lost.hp = Math.max(0, lost.hp - 2 - survivors - Math.floor(r.round / 4));
    r.lastWinner = winner;
    if (!lost.hp) {
      r.phase = 'end';
      r.winner = winner;
    } else {
      r.phase = 'result';
      r.until = now + 4000;
    }
  } else if (r.phase === 'result' && now >= r.until) {
    r.round++;
    r.phase = 'prep';
    r.battle = undefined;
    r.until = now + 35000;
    r.seats.forEach((p, i) => {
      p.ready = false;
      p.gold += 5 + Math.min(5, Math.floor(p.gold / 10)) + Number(i === r.lastWinner);
      Object.assign(p, gainXP(p.level, p.xp, XP_PER_BATTLE));
      p.shop = rollShop(p.level, r.pool, p.roster, 5, false);
    });
  }
}

// Only render data crosses the wire. Omit graph references, hidden shops and pending commands.
function snapshot(r: Room, p: Player) {
  const { roster, shop, gold, level, xp, seq } = p;
  const battle = r.battle;
  const view = battle
    ? {
        ...battle,
        strikes: undefined,
        logs: [],
        fields: battle.fields.map((f) => ({ ...f, owner: undefined })),
        zones: battle.zones.map((z) => ({ ...z, owner: undefined })),
        units: battle.units.map((u) => ({ ...u, link: undefined, doom: undefined, burning: undefined })),
      }
    : undefined;
  return {
    code: r.code,
    seat: r.seats.indexOf(p),
    round: r.round,
    phase: r.phase,
    until: r.until,
    winner: r.winner,
    lastWinner: r.lastWinner,
    roster,
    shop: shop.map((s) => (s.heroId && r.pool[s.heroId] === 0 ? { heroId: null, bought: true } : s)),
    gold,
    level,
    xp,
    seq,
    battle: view,
    seats: r.seats.map((a) => ({ hp: a.hp, ready: a.ready })),
  };
}
export class Rooms {
  private rooms = new Map<string, Room>();
  advance(now: number) {
    for (const [code, r] of this.rooms) {
      if (now - r.seen > 900000) this.rooms.delete(code);
      else tick(r, now);
    }
  }
  request(c: DuelCommand, now: number) {
    requireState(c && typeof c === 'object', 'Thiếu lệnh.');
    if (c.action === 'create') {
      requireState(this.rooms.size < 64, 'Đã đủ phòng.');
      let code: string;
      do {
        code = String(randomInt(100000, 1000000));
      } while (this.rooms.has(code));
      const pool = createInitialPool(),
        p = player(pool);
      const room: Room = {
        pool,
        code,
        seats: [p],
        phase: 'waiting',
        round: 1,
        seen: now,
        until: 0,
        lastTick: now,
      };
      this.rooms.set(code, room);
      return { ...snapshot(room, p), token: p.token };
    }
    const r = this.rooms.get(c.code);
    requireState(r && now - r.seen <= 900000, 'Phòng đã đóng hoặc mã sai.');
    if (c.action === 'join') {
      requireState(r.phase === 'waiting' && r.seats.length === 1, 'Phòng đã đủ hai người.');
      const p = player(r.pool);
      r.seats.push(p);
      r.seen = now;
      r.phase = 'prep';
      r.until = now + 35000;
      return { ...snapshot(r, p), token: p.token };
    }
    const p = r.seats.find((x) => x.token === c.token);
    requireState(p, 'Phiên không hợp lệ.');
    r.seen = now;
    tick(r, now);
    if (c.action !== 'sync') {
      play(r, p, c);
      tick(r, now);
    }
    return snapshot(r, p);
  }
}
