import { petPrices, pets, type PetId } from './pets';
import { tracks } from './festival';

export type Season = {
  xp: number;
  claimed: number[];
  premiumClaimed: number[];
  ranks: Partial<Record<PetId, number>>;
  /** Hình dạng sao đang chọn hiển thị (<= cấp đã tiến hoá); chọn lại bậc trước thoải mái, không tốn đá. */
  forms: Partial<Record<PetId, number>>;
  courts: Record<number, number>;
  wins: number;
  rounds: number;
  stones: number;
  coins: number;
  start: number;
  day: number;
  week: number;
  daily: number;
  stages: number;
  weekly: boolean;
  ticket: boolean;
  choice?: PetId;
  extra: number;
  inventory: Record<string, number>;
  sides: string[];
  underworld: boolean;
  legacy: boolean;
  bought: PetId[];
  /** Bản test: mở full linh thú + sàn đấu để anh kiểm tra. */
  testUnlock?: boolean;
};

export const key = 'son-thuy:hoi-lang-v2';
export const PASS_LEVELS = 50;
export const XP_PER_LEVEL = 100;
export const PASS_DAYS = 56;
export const EXTRA_CHEST_XP = 5100;
export const EXTRA_CHEST_STONES = 100;
/** Tài khoản test: full Linh Thạch để bấm sao test tiến hoá 1★–5★ và sàn 1–5 (đủ nâng mọi linh thú + sàn lên max: 46.500). */
export const TEST_STONES = 99999;
/** Bản test hiện tại mở full linh thú và sàn đấu (anh yêu cầu 27/12). */
export const TEST_UNLOCK_ALL = true;

const day = 86400000;

export const rank = (s: Season, id: PetId) => s.ranks[id] ?? 1;
/** Bậc hình dạng đang hiển thị: mặc định cấp cao nhất đã tiến hoá, chọn lại bậc trước được. */
export const formOf = (s: Season, id: PetId) => Math.max(1, Math.min(rank(s, id), s.forms?.[id] ?? rank(s, id)));
/** Chọn hiển thị hình dạng một bậc đã mở khoá: không mất cấp đã nâng, không tốn Linh Thạch. */
export function chooseForm(s: Season, id: PetId, form: number): Season {
  if (!unlocked(s, id) || !Number.isInteger(form) || form < 1 || form > rank(s, id)) return s;
  return { ...s, forms: { ...s.forms, [id]: form } };
}
export const level = (s: Season) => Math.min(PASS_LEVELS, Math.floor(s.xp / XP_PER_LEVEL));
export const xpIntoLevel = (s: Season) =>
  level(s) >= PASS_LEVELS ? XP_PER_LEVEL : s.xp % XP_PER_LEVEL;
export const xpToNextLevel = (s: Season) =>
  level(s) >= PASS_LEVELS ? 0 : XP_PER_LEVEL - xpIntoLevel(s);
export const cost = (r: number, arena = false) => (arena ? 150 : 100) * 2 ** (r - 1);
export const extraChestCost = (s: Season) => EXTRA_CHEST_XP + 100 * s.extra;

/** Battle Pass level that grants each pass-exclusive pet. */
export const gates: Partial<Record<PetId, number>> = { coc: 10, hac: 30, ke: 45, trau: 45, lan: 50 };
/** Battle Pass level that grants each pass-exclusive court. */
export const courtGate: Record<number, number> = { 2: 5, 3: 20, 4: 40, 8: 50 };

export const missions = [
  { id: 'daily-round', label: 'Chơi một vòng', xp: 60, period: 'Ngày' },
  { id: 'daily-traits', label: 'Kích hoạt 2 tộc hệ', xp: 40, period: 'Ngày' },
  { id: 'weekly', label: 'Đạt Top 3 hoặc chơi 3 vòng', xp: 150, period: 'Tuần' },
] as const;

export function unlocked(s: Season, id: PetId) {
  if (s.testUnlock) return true;
  if (id === 'dua') return s.sides.length === 2;
  if (id === 'banh') return s.bought.includes(id);
  const gate = gates[id];
  return !gate || (gate === 45 ? s.choice === id : s.claimed.includes(gate));
}

export function openCourt(s: Season, i: number) {
  if (s.testUnlock) return true;
  if (i === 9) return s.rounds >= 12;
  if (i === 10) return s.underworld;
  if (i === 11) return s.extra >= 1;
  return !courtGate[i] || s.claimed.includes(courtGate[i]) || (s.legacy && i <= 4);
}

export type Requirement = { unlocked: boolean; label: string; progress: string };

export function petRequirement(s: Season, id: PetId): Requirement {
  const done = unlocked(s, id);
  if (done) return { unlocked: true, label: 'Đã mở khóa', progress: `${rank(s, id)}★` };
  if (id === 'dua') {
    return {
      unlocked: false,
      label: 'Thắng trận cuối cốt truyện ở cả hai phe Sơn Tinh và Thủy Tinh',
      progress: `${s.sides.length}/2 phe`,
    };
  }
  const price = petPrices[id];
  if (price) {
    return {
      unlocked: false,
      label: `Mua bằng ${price} Xu Hội Làng`,
      progress: `${Math.min(s.coins, price)}/${price} xu`,
    };
  }
  const gate = gates[id];
  if (gate === 45 && s.choice) {
    return {
      unlocked: false,
      label: `Đã chọn ${pets[s.choice].name} làm quà cấp 45; linh thú còn lại không mở trong mùa này`,
      progress: 'Đã chốt lựa chọn',
    };
  }
  if (gate === 45) {
    return {
      unlocked: false,
      label: 'Chọn làm quà Battle Pass cấp 45 (chỉ chọn một trong Bạch Kê Con và Trâu Vàng Con)',
      progress: level(s) >= gate ? 'Đang chờ chọn quà' : `Cấp ${level(s)}/${gate}`,
    };
  }
  if (gate) {
    return {
      unlocked: false,
      label: `Nhận thưởng Battle Pass cấp ${gate}`,
      progress: level(s) >= gate ? 'Đã đủ cấp, chờ nhận thưởng' : `Cấp ${level(s)}/${gate}`,
    };
  }
  return { unlocked: true, label: 'Có sẵn từ đầu mùa', progress: `${rank(s, id)}★` };
}

export function courtRequirement(s: Season, i: number): Requirement {
  const done = openCourt(s, i);
  if (done) return { unlocked: true, label: 'Đã mở khóa', progress: `Cấp ${s.courts[i] ?? 1}/5` };
  if (i === 9) {
    return { unlocked: false, label: 'Chơi đủ 12 vòng', progress: `${Math.min(s.rounds, 12)}/12 vòng` };
  }
  if (i === 10) {
    return {
      unlocked: false,
      label: 'Kích hoạt tộc Âm Phủ trong một vòng đấu',
      progress: 'Chưa kích hoạt',
    };
  }
  if (i === 11) {
    return {
      unlocked: false,
      label: 'Mở 1 rương sau Battle Pass cấp 50',
      progress: `${s.xp}/${extraChestCost(s)} XP cho rương đầu`,
    };
  }
  const gate = courtGate[i];
  return {
    unlocked: false,
    label: `Nhận thưởng Battle Pass cấp ${gate}`,
    progress: level(s) >= gate ? 'Đã đủ cấp, chờ nhận thưởng' : `Cấp ${level(s)}/${gate}`,
  };
}

export function missionStatus(s: Season, now = Date.now()) {
  const dayIndex = Math.floor((now - s.start) / day);
  const weekIndex = Math.floor(dayIndex / 7);
  const daily = s.day === dayIndex ? s.daily : 0;
  const weeklyDone = s.week === weekIndex && s.weekly;
  const weeklyRounds = s.week === weekIndex ? Math.min(s.stages, 3) : 0;
  const ended = weekIndex >= 8;
  return missions.map((mission) => ({
    ...mission,
    done:
      mission.id === 'daily-round'
        ? Boolean(daily & 1)
        : mission.id === 'daily-traits'
          ? Boolean(daily & 2)
          : weeklyDone,
    progress: ended
      ? 'Mùa đã kết thúc'
      : mission.id === 'weekly'
        ? weeklyDone
          ? 'Đã hoàn thành tuần này'
          : `${weeklyRounds}/3 vòng, hoặc đạt Top 3`
        : daily & (mission.id === 'daily-round' ? 1 : 2)
          ? 'Đã hoàn thành hôm nay'
          : 'Chưa hoàn thành hôm nay',
  }));
}

export function readSeason(): Season {
  const fresh: Season = {
    xp: 0,
    claimed: [],
    premiumClaimed: [],
    ranks: {},
    forms: {},
    courts: {},
    wins: 0,
    rounds: 0,
    stones: TEST_STONES,
    coins: 1000,
    start: Date.now(),
    day: -1,
    week: -1,
    daily: 0,
    stages: 0,
    weekly: false,
    ticket: false,
    extra: 0,
    inventory: {},
    sides: [],
    underworld: false,
    legacy: false,
    bought: [],
    testUnlock: TEST_UNLOCK_ALL,
  };
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const saved = { ...fresh, ...JSON.parse(raw) };
      // Test tiến hoá: nạp full Linh Thạch cho cả bản lưu cũ đã tiêu đá.
      saved.stones = Math.max(saved.stones ?? 0, TEST_STONES);
      saved.testUnlock = TEST_UNLOCK_ALL;
      return saved;
    }
    const old = JSON.parse(localStorage.getItem('son-thuy:season:1') || 'null');
    if (old) {
      return {
        ...fresh,
        xp: old.xp,
        ranks: old.ranks,
        rounds: old.rounds,
        wins: old.wins,
        legacy: true,
        inventory: { 'Ngọc mùa cũ': old.claimed?.length ?? 0 },
      };
    }
  } catch {
    return fresh;
  }
  return fresh;
}

export function save(s: Season) {
  localStorage.setItem(key, JSON.stringify(s));
  return s;
}

export function complete(
  s: Season,
  won: boolean,
  traits = 0,
  top = false,
  side = '',
  ghost = false,
  now = Date.now(),
): Season {
  const d = Math.floor((now - s.start) / day);
  const w = Math.floor(d / 7);
  const next = {
    ...s,
    rounds: s.rounds + 1,
    wins: s.wins + Number(won),
    day: d,
    week: w,
    daily: s.day === d ? s.daily : 0,
    weekly: s.week === w && s.weekly,
    stages: s.week === w ? s.stages + 1 : 1,
    underworld: s.underworld || ghost,
  };
  if (won && side && !s.sides.includes(side)) next.sides = [...s.sides, side];
  if (w >= 8) return next;
  if (!(next.daily & 1)) {
    next.xp += missions[0].xp;
    next.daily |= 1;
  }
  if (!(next.daily & 2) && traits >= 2) {
    next.xp += missions[1].xp;
    next.daily |= 2;
  }
  if (!next.weekly && (next.stages >= 3 || top)) {
    next.weekly = true;
    next.xp += missions[2].xp;
  }
  return next;
}

/** Reward text without the old size-variant placeholder suffix. */
export const rewardLabel = (reward: string) => reward.replace(/ \(bản (?:vừa|lớn)\)$/, '');

function grantReward(s: Season, reward: string) {
  for (const part of rewardLabel(reward).split(' + ')) {
    const quantity = part.match(/×\s*(\d+)$/);
    const leading = part.match(/^(\d+)\s+(.+)$/);
    const amount = Number(quantity?.[1] ?? leading?.[1] ?? 1);
    const name = quantity ? part.replace(/\s*×\s*\d+$/, '') : (leading?.[2] ?? part);
    if (name === 'Linh Thạch') s.stones += amount;
    else if (name === 'Xu Hội Làng' || name === 'Xu') s.coins += amount;
    else s.inventory[name] = (s.inventory[name] ?? 0) + amount;
  }
}

export function claimable(s: Season) {
  const levels: number[] = [];
  for (let n = 1; n <= level(s); n++) {
    if (!s.claimed.includes(n)) {
      // Level 45 needs an explicit pet choice, so it is not claim-all ready.
      if (n !== 45) levels.push(n);
    } else if (s.ticket && !s.premiumClaimed.includes(n)) {
      levels.push(n);
    }
  }
  return levels;
}

export function claim(s: Season, n: number, choice?: PetId): Season {
  if (!Number.isInteger(n) || n < 1 || n > level(s)) return s;
  const freeClaimed = s.claimed.includes(n);
  const premiumPending = s.ticket && !s.premiumClaimed.includes(n);
  if (freeClaimed && !premiumPending) return s;
  if (!freeClaimed && n === 45 && choice !== 'ke' && choice !== 'trau') return s;

  const result: Season = {
    ...s,
    claimed: freeClaimed ? s.claimed : [...s.claimed, n],
    premiumClaimed: premiumPending ? [...s.premiumClaimed, n] : s.premiumClaimed,
    inventory: { ...s.inventory },
  };
  if (!freeClaimed && n === 45) result.choice = choice;
  if (!freeClaimed) grantReward(result, tracks[n - 1][0]);
  if (premiumPending) grantReward(result, tracks[n - 1][1]);
  return result;
}

export function enableTicket(s: Season): Season {
  return s.ticket ? s : { ...s, ticket: true };
}

export function openExtraChest(s: Season): Season {
  if (s.xp < extraChestCost(s)) return s;
  return { ...s, extra: s.extra + 1, stones: s.stones + EXTRA_CHEST_STONES };
}

export function buyPet(s: Season, id: PetId): Season {
  const price = petPrices[id];
  if (!price || unlocked(s, id) || s.coins < price) return s;
  return { ...s, coins: s.coins - price, bought: [...s.bought, id] };
}

export function ascend(s: Season, id: PetId | number): Season {
  const arena = typeof id === 'number';
  if (arena ? !openCourt(s, id) : !unlocked(s, id)) return s;
  const current = arena ? (s.courts[id] ?? 1) : rank(s, id);
  const price = cost(current, arena);
  if (current >= 5 || s.stones < price) return s;
  return {
    ...s,
    stones: s.stones - price,
    ...(arena
      ? { courts: { ...s.courts, [id]: current + 1 } }
      : { ranks: { ...s.ranks, [id]: current + 1 }, forms: { ...s.forms, [id]: current + 1 } }),
  };
}

/** Tổng Linh Thạch để nâng linh thú từ cấp hiện tại lên cấp đích (0 nếu đích không cao hơn). */
export function ascendCost(current: number, target: number): number {
  let total = 0;
  for (let r = current; r < Math.min(5, target); r++) total += cost(r);
  return total;
}

/** Bấm sao đích là nâng thật một mạch tới cấp đó; thiếu đá hoặc đích không cao hơn cấp thật thì giữ nguyên. */
export function ascendTo(s: Season, id: PetId, target: number): Season {
  const current = rank(s, id);
  if (!unlocked(s, id) || target <= current || target > 5) return s;
  if (s.stones < ascendCost(current, target)) return s;
  let next = s;
  for (let r = current; r < target; r++) next = ascend(next, id);
  return next;
}

export function title(s: Season) {
  return s.claimed.includes(50) && s.ticket ? 'Truyền Thuyết Sơn Thủy' : 'Lữ khách';
}
