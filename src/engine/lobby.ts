import { coreRounds, isMarket } from './calendar';
import { augments } from '../data/augments';
import { HERO_LIST, HERO_MAP, STAR_MULTIPLIERS, type HeroId } from '../data/heroes';
import type { WaveUnitPlacement } from '../data/waves';
import {
  LOBBY_START,
  gainXP,
  XP_COST,
  XP_PER_BATTLE,
  XP_PER_PURCHASE,
  computeActiveTraits,
  findEmptyBenchSlot,
  getRoundIncome,
  getSellValue,
  getStageDefeatDamage,
  countBoardUnits,
  resolveStarMerges,
  rollShop,
} from './economy';
import type { RosterUnit } from './types';

export type PlayerEmblem = 'crown' | 'wave' | 'crossbow' | 'flame' | 'flower' | 'shield';

export interface LobbyPlayer {
  cores?: number[];
  marketPieces?: number;
  id: string;
  name: string;
  isHuman: boolean;
  avatar: HeroId;
  emblem: PlayerEmblem;
  accentColor: string;
  compName: string;
  preferredHeroes: HeroId[];
  hp: number;
  maxHp: number;
  gold: number;
  level: number;
  xp: number;
  streak: number;
  wins: number;
  losses: number;
  alive: boolean;
  eliminatedAtRound: number | null;
  lastOpponentId: string | null;
  roster: RosterUnit[];
}

export interface RoundPairing {
  humanOpponentId: string | null;
  isGhost: boolean;
  botPairs: Array<[string, string, boolean]>; // [aId, bId, bIsGhost]
}

interface BotProfile {
  id: string;
  name: string;
  avatar: HeroId;
  emblem: PlayerEmblem;
  accentColor: string;
  compName: string;
  preferredHeroes: HeroId[];
}

const BOT_PROFILES: BotProfile[] = [
  {
    id: 'bot_nhu_nguyet',
    name: 'Như Nguyệt',
    avatar: 'ca_ong',
    emblem: 'wave',
    accentColor: '#2dd4bf',
    compName: 'Sơn Thủy cứu nguy',
    preferredHeroes: ['kim_quy', 'da_trang', 'au_co', 'tinh_ve', 'ca_ong', 'son_tinh'],
  },
  {
    id: 'bot_anh_tan',
    name: 'Anh Tân',
    avatar: 'trong_thuy',
    emblem: 'crossbow',
    accentColor: '#e65b45',
    compName: 'Cổ Loa phá khiên',
    preferredHeroes: ['trong_thuy', 'kim_quy', 'my_chau', 'cao_lo', 'an_duong_vuong', 'tien_dung'],
  },
  {
    id: 'bot_be_dua_hau',
    name: 'Bé Dưa Hấu',
    avatar: 'da_trang',
    emblem: 'shield',
    accentColor: '#e2aa3d',
    compName: 'Đấu Sĩ chắn sân',
    preferredHeroes: ['da_trang', 'thach_sanh', 'mai_an_tiem', 'tam', 'chan_tinh', 'lac_long_quan'],
  },
  {
    id: 'bot_mau_don',
    name: 'Chị Mẫu Đơn',
    avatar: 'au_co',
    emblem: 'flower',
    accentColor: '#f59e0b',
    compName: 'Tứ Phủ / Hộ Vệ',
    preferredHeroes: [
      'au_co',
      'tho_dia',
      'tao_quan',
      'mau_thoai',
      'mau_thuong_ngan',
      'mau_thuong_thien',
      'lieu_hanh',
    ],
  },
  {
    id: 'bot_lao_chan',
    name: 'Lão Chằn',
    avatar: 'thanh_giong',
    emblem: 'flame',
    accentColor: '#f97316',
    compName: 'Đột kích & Lũ',
    preferredHeroes: ['ngu_tinh', 'lac_long_quan', 'ha_ba', 'thanh_giong', 'thuy_tinh', 'long_vuong'],
  },
];

let botUidSeq = 1;
const nextBotUid = (prefix: string) => `${prefix}_${botUidSeq++}`;

const FRONTLINE_HEROES = new Set<HeroId>([
  'kim_quy',
  'da_trang',
  'trong_thuy',
  'lac_long_quan',
  'ca_ong',
  'son_tinh',
  'thanh_giong',
]);

function autoPlaceBoard(roster: RosterUnit[], maxBoard: number): RosterUnit[] {
  const sorted = [...roster].sort((a, b) => {
    const scoreA = HERO_MAP[a.heroId].cost * STAR_MULTIPLIERS[a.star] * 10 + (a.star - 1) * 50;
    const scoreB = HERO_MAP[b.heroId].cost * STAR_MULTIPLIERS[b.star] * 10 + (b.star - 1) * 50;
    return scoreB - scoreA;
  });

  const frontSlots: Array<{ row: number; col: number }> = [
    { row: 4, col: 3 },
    { row: 4, col: 1 },
    { row: 4, col: 5 },
    { row: 4, col: 2 },
    { row: 4, col: 4 },
    { row: 5, col: 2 },
    { row: 5, col: 4 },
    { row: 5, col: 0 },
    { row: 5, col: 6 },
  ];
  const backSlots: Array<{ row: number; col: number }> = [
    { row: 7, col: 3 },
    { row: 7, col: 1 },
    { row: 7, col: 5 },
    { row: 7, col: 2 },
    { row: 7, col: 4 },
    { row: 6, col: 1 },
    { row: 6, col: 5 },
    { row: 6, col: 3 },
  ];

  const onBoard = sorted.slice(0, maxBoard);
  const onBench = sorted.slice(maxBoard, maxBoard + 9);

  let fi = 0;
  let bi = 0;
  const placed: RosterUnit[] = onBoard.map((u) => {
    const isFront = FRONTLINE_HEROES.has(u.heroId) || HERO_MAP[u.heroId].stats.range === 1;
    let slot = isFront ? frontSlots[fi++] : backSlots[bi++];
    if (!slot) slot = frontSlots[fi++] ?? backSlots[bi++] ?? { row: 6, col: 0 };
    return { ...u, location: { kind: 'board', row: slot.row, col: slot.col } };
  });

  onBench.forEach((u, idx) => {
    placed.push({ ...u, location: { kind: 'bench', slot: idx } });
  });

  return placed;
}

export function drawStarter(pool: Record<HeroId, number>, uid: string, random = Math.random): RosterUnit {
  const candidates = HERO_LIST.filter((h) => h.cost === 1 && pool[h.id] > 0);
  const hero = candidates[Math.floor(random() * candidates.length)];
  pool[hero.id]--;
  return {
    uid,
    heroId: hero.id,
    star: 1,
    location: { kind: 'board', row: hero.stats.range > 1 ? 6 : 4, col: 3 },
  };
}

export function createInitialLobby(
  pool: Record<HeroId, number>,
  humanStarterRoster: RosterUnit[],
): LobbyPlayer[] {
  const human: LobbyPlayer = {
    id: 'human',
    name: 'Bạn',
    isHuman: true,
    avatar: 'son_tinh',
    emblem: 'crown',
    accentColor: '#f7cf64',
    compName: 'Kỳ thủ Sơn Thủy',
    preferredHeroes: [],
    hp: 80,
    maxHp: 80,
    ...LOBBY_START,
    streak: 0,
    wins: 0,
    losses: 0,
    alive: true,
    eliminatedAtRound: null,
    lastOpponentId: null,
    roster: humanStarterRoster,
  };

  const bots: LobbyPlayer[] = BOT_PROFILES.map((bp) => {
    const chosen = [drawStarter(pool, nextBotUid('bu'))];
    return {
      id: bp.id,
      name: bp.name,
      isHuman: false,
      avatar: bp.avatar,
      emblem: bp.emblem,
      accentColor: bp.accentColor,
      compName: bp.compName,
      preferredHeroes: bp.preferredHeroes,
      hp: 80,
      maxHp: 80,
      ...LOBBY_START,
      streak: 0,
      wins: 0,
      losses: 0,
      alive: true,
      eliminatedAtRound: null,
      lastOpponentId: null,
      roster: autoPlaceBoard(chosen, LOBBY_START.level),
    };
  });

  return [human, ...bots];
}

export function sortLeaderboard(players: LobbyPlayer[]): LobbyPlayer[] {
  return [...players].sort((a, b) => {
    if (a.alive !== b.alive) return a.alive ? -1 : 1;
    if (!a.alive && !b.alive) {
      return (b.eliminatedAtRound ?? 0) - (a.eliminatedAtRound ?? 0);
    }
    if (b.hp !== a.hp) return b.hp - a.hp;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return a.isHuman ? -1 : 1;
  });
}

export function mirrorPlayerBoardToEnemyWave(player: LobbyPlayer): WaveUnitPlacement[] {
  return player.roster
    .filter((u) => u.location.kind === 'board')
    .map((u) => {
      if (u.location.kind !== 'board') {
        return { heroId: u.heroId, star: u.star, row: 3, col: 3 };
      }
      // Mirror player row 4..7 -> enemy row 3..0 and invert col 0..6 -> 6..0
      return {
        heroId: u.heroId,
        star: u.star,
        row: Math.max(0, Math.min(3, 7 - u.location.row)),
        col: Math.max(0, Math.min(6, 6 - u.location.col)),
      };
    });
}

// Use the same exclusion for the public forecast and the actual draw.
export function opponentCandidates(players: LobbyPlayer[], lastOpponentId: string | null) {
  if (!players.some((p) => p.isHuman && p.alive && p.hp > 0)) return [];
  const bots = players.filter((p) => !p.isHuman && p.alive && p.hp > 0);
  return bots.length > 1 ? bots.filter((b) => b.id !== lastOpponentId) : bots;
}

export function computePairings(players: LobbyPlayer[]): RoundPairing {
  const living = players.filter((p) => p.alive && p.hp > 0);
  const human = living.find((p) => p.isHuman);
  const bots = living.filter((p) => !p.isHuman);

  // Shuffle bots gently
  const poolBots = [...bots].sort(() => Math.random() - 0.5);

  let humanOpponentId: string | null = null;
  let isGhost = false;

  if (human && poolBots.length > 0) {
    // Prefer avoiding consecutive repeat opponent
    const eligible = opponentCandidates(living, human.lastOpponentId);
    const freshIdx = poolBots.findIndex((b) => eligible.includes(b));
    const chosen = poolBots.splice(freshIdx >= 0 ? freshIdx : 0, 1)[0];
    humanOpponentId = chosen.id;
  }

  const botPairs: Array<[string, string, boolean]> = [];
  while (poolBots.length >= 2) {
    const a = poolBots.shift()!;
    const b = poolBots.shift()!;
    botPairs.push([a.id, b.id, false]);
  }
  if (poolBots.length === 1) {
    const leftover = poolBots.shift()!;
    const ghostTarget = living.find((p) => p.id !== leftover.id) ?? leftover;
    botPairs.push([leftover.id, ghostTarget.id, true]);
  }

  return { humanOpponentId, isGhost, botPairs };
}

function estimateTeamPower(roster: RosterUnit[]): number {
  const board = roster.filter((u) => u.location.kind === 'board');
  let power = 0;
  for (const u of board) {
    const def = HERO_MAP[u.heroId];
    const starMul = STAR_MULTIPLIERS[u.star];
    power += (def.cost * 38 + 90) * starMul;
  }
  const traits = computeActiveTraits(board.map((u) => u.heroId));
  for (const t of traits) {
    if (t.activeTier === 6) power *= 1.24;
    else if (t.activeTier === 4) power *= 1.14;
    else if (t.activeTier === 3) power *= 1.11;
    else if (t.activeTier === 2) power *= 1.07;
  }
  return power;
}

export function resolveBotVsBotMatches(
  players: LobbyPlayer[],
  pairings: RoundPairing,
  round: number,
  pool: Record<HeroId, number>,
): { players: LobbyPlayer[]; pool: Record<HeroId, number>; highlights: string[] } {
  const nextPlayers = players.map((p) => ({ ...p, roster: [...p.roster] }));
  const nextPool = { ...pool };
  const highlights: string[] = [];

  for (const [aId, bId, bIsGhost] of pairings.botPairs) {
    const a = nextPlayers.find((p) => p.id === aId);
    const b = nextPlayers.find((p) => p.id === bId);
    if (!a || !b || !a.alive) continue;

    const pA =
      estimateTeamPower(a.roster) *
      (1 + 0.022 * (a.marketPieces ?? 0) + 0.03 * (a.cores?.length ?? 0)) *
      (0.86 + Math.random() * 0.28);
    const pB =
      estimateTeamPower(b.roster) *
      (1 + 0.022 * (b.marketPieces ?? 0) + 0.03 * (b.cores?.length ?? 0)) *
      (0.86 + Math.random() * 0.28);
    const aWon = pA >= pB;

    const boardSize = countBoardUnits((aWon ? a : b).roster);
    const surviving = Math.min(
      boardSize,
      Math.max(1, Math.ceil((Math.abs(pA - pB) / Math.max(1, pA, pB)) * boardSize)),
    );
    const dmg = getStageDefeatDamage(round, surviving);

    if (bIsGhost) {
      if (aWon) {
        a.wins += 1;
        a.streak = a.streak >= 0 ? a.streak + 1 : 1;
      } else {
        const ghostDmg = dmg;
        a.hp = Math.max(0, a.hp - ghostDmg);
        a.losses += 1;
        a.streak = a.streak <= 0 ? a.streak - 1 : -1;
        if (a.hp <= 0) {
          a.alive = false;
          a.eliminatedAtRound = round;
          returnUnitsToPool(a.roster, nextPool);
          highlights.push(`${a.name} đã bị loại!`);
        }
      }
      a.lastOpponentId = b.id;
      continue;
    }

    a.lastOpponentId = b.id;
    b.lastOpponentId = a.id;

    const winner = aWon ? a : b;
    const loser = aWon ? b : a;
    winner.wins += 1;
    winner.streak = winner.streak >= 0 ? winner.streak + 1 : 1;
    loser.losses += 1;
    loser.streak = loser.streak <= 0 ? loser.streak - 1 : -1;
    loser.hp = Math.max(0, loser.hp - dmg);
    if (loser.hp <= 0) {
      loser.alive = false;
      loser.eliminatedAtRound = round;
      returnUnitsToPool(loser.roster, nextPool);
      highlights.push(`${loser.name} bị ${winner.name} hạ gục!`);
    }
  }

  return { players: nextPlayers, pool: nextPool, highlights };
}

function returnUnitsToPool(roster: RosterUnit[], pool: Record<HeroId, number>) {
  for (const u of roster) {
    const copies = u.star === 1 ? 1 : u.star === 2 ? 3 : 9;
    pool[u.heroId] = (pool[u.heroId] ?? 0) + copies;
  }
}

export function advanceBotsEconomyAndBoards(
  players: LobbyPlayer[],
  round: number,
  pool: Record<HeroId, number>,
): { players: LobbyPlayer[]; pool: Record<HeroId, number> } {
  const nextPool = { ...pool };
  const nextPlayers = players.map((p) => {
    if (p.isHuman || !p.alive) return p;

    const cores = [...(p.cores ?? [])];
    const eligible = (id: number) => {
      const { trait, hero } = augments[id];
      if (hero) return p.roster.some(u => u.heroId === hero && u.location.kind === 'board');
      return !trait || p.roster.some((u) => HERO_MAP[u.heroId].traits.includes(trait));
    };
    const candidates =
      round === coreRounds[0]
        ? [0, 2, 3, 17]
        : round === coreRounds[1]
          ? [7, 8, 9, 11, 18, 20, 21, 22, 23].filter(eligible)
          : round === coreRounds[2]
            ? [14, 12, 15, 19].filter(eligible)
            : [];
    const picked = candidates.length
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : round === coreRounds[1]
        ? [3, 2, 0].find((id) => !cores.includes(id))
        : undefined;
    if (picked !== undefined) cores.push(picked);
    // Credit the preceding battle before applying the incoming core.
    const completed = round - (isMarket(round - 1) ? 2 : 1);
    const income = getRoundIncome(
      completed,
      p.gold,
      p.streak > 0,
      p.streak,
      5 + Number(p.cores?.includes(0) ?? false) + 2 * Number(p.cores?.includes(15) ?? false),
    );
    let gold = p.gold + income.total + (picked === 0 ? 5 : picked === 15 ? 18 : 0);
    let { level, xp } = gainXP(p.level, p.xp, XP_PER_BATTLE + (picked === 2 ? 6 : 0));

    // Buy XP smoothly to keep pace with GDD curve (lvl 6-8 by mid-late game)
    const targetLevel =
      round <= 2 ? 3 : round <= 4 ? 4 : round <= 7 ? 5 : round <= 10 ? 6 : round <= 14 ? 7 : 8;
    while (level < targetLevel && gold >= 12) {
      gold -= XP_COST;
      ({ level, xp } = gainXP(level, xp, XP_PER_PURCHASE));
    }

    // Roll up to 2 shops and pick preferred heroes honestly from shared pool
    let roster = [...p.roster];
    const maxRolls = p.hp <= 30 || gold >= 35 ? 3 : 1;
    for (let r = 0; r < maxRolls; r++) {
      if (r > 0) {
        if (gold < 4) break;
        gold -= 2;
      }
      const shop = rollShop(level, nextPool);
      for (const slot of shop) {
        if (!slot.heroId || slot.bought) continue;
        const def = HERO_MAP[slot.heroId];
        if (gold < def.cost) continue;

        const isPreferred = p.preferredHeroes.includes(slot.heroId);
        const ownedCount = roster.filter((u) => u.heroId === slot.heroId).length;
        const wantsBuy =
          isPreferred || ownedCount >= 1 || (def.cost >= 4 && level >= 6) || roster.length < level;

        if (!wantsBuy) continue;

        const benchSlot = findEmptyBenchSlot(roster);
        if (benchSlot === -1 && ownedCount < 2) continue;

        const temp: RosterUnit = {
          uid: nextBotUid('bu'),
          heroId: slot.heroId,
          star: 1,
          location: { kind: 'bench', slot: Math.max(0, benchSlot) },
        };
        const merged = resolveStarMerges([...roster, temp]);
        roster = merged.roster;
        gold -= def.cost;
        nextPool[slot.heroId] = Math.max(0, nextPool[slot.heroId] - 1);
      }
    }

    // Trim excess weak bench units back to pool so bench stays tidy
    if (roster.length > level + 5) {
      const sortedKeep = [...roster].sort((a, b) => {
        const scoreA =
          a.star * 100 + HERO_MAP[a.heroId].cost * 10 + (p.preferredHeroes.includes(a.heroId) ? 25 : 0);
        const scoreB =
          b.star * 100 + HERO_MAP[b.heroId].cost * 10 + (p.preferredHeroes.includes(b.heroId) ? 25 : 0);
        return scoreB - scoreA;
      });
      const sellList = sortedKeep.slice(level + 4);
      roster = sortedKeep.slice(0, level + 4);
      for (const s of sellList) {
        gold += getSellValue(s.heroId, s.star);
        nextPool[s.heroId] += s.star === 1 ? 1 : s.star === 2 ? 3 : 9;
      }
    }

    roster = autoPlaceBoard(roster, level);

    return {
      ...p,
      cores,
      gold,
      xp,
      level,
      roster,
    };
  });

  return { players: nextPlayers, pool: nextPool };
}
