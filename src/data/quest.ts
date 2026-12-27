import type { WaveUnitPlacement } from './waves';
import type { CombatUnit } from '../engine/types';
import type { HeroId } from './heroes';

function foes(...enemies: [HeroId, 1 | 2 | 3, number, number][]): WaveUnitPlacement[] {
  return enemies.map(([heroId, star, row, col]) => ({ heroId, star, row, col }));
}
export type Faction = 'son_tinh' | 'thuy_tinh';
const N = 'ngu_tinh',
  L = 'thuong_luong',
  H = 'ho_tinh',
  C = 'chan_tinh',
  D = 'dai_bang';
function stage(
  name: string,
  story: string,
  tip: string,
  loot: number[],
  ...ids: (HeroId | [HeroId, 2 | 3])[]
) {
  const enemies = foes(
    ...ids.map((entry, i): [HeroId, 1 | 2 | 3, number, number] => {
      const [heroId, star] = typeof entry === 'string' ? [entry, 1 as const] : entry;
      return [heroId, star, [3, 3, 2, 2, 1, 1, 0, 0][i], [2, 4, 3, 1, 5, 2, 4, 6][i]];
    }),
  );
  return { name, story, tip, enemies, loot, ending: 'Vượt ải ' + name };
}
export const chapters = [
  stage(
    'Ngư Tinh quấy biển',
    'Lưới rách, thuyền lật. Kim Quy đã đến bãi chài cùng Dã Tràng.',
    'Mua tướng trong cửa hàng, giữ vững bến cá.',
    [0, 1],
    N,
    N,
  ),
  stage(
    'Sóng dữ cửa biển',
    'Đợt sóng thứ hai mang theo những chiếc vây đen.',
    'Đưa Kim Quy lên trước, bảo vệ Tấm ở phía sau.',
    [3, 4],
    L,
    N,
  ),
  stage(
    'Thuồng Luồng chắn cửa sông',
    'Dưới chân cầu, một con thuồng luồng chặn đường về nguồn.',
    'Giữ 20 vàng để lấy lãi. Lên cấp nếu thiếu chỗ.',
    [2, 6],
    L,
    N,
    N,
  ),
  stage(
    'Âu Cơ khởi nguồn',
    'Âu Cơ dẫn dân làng tìm nơi trú lũ. Khiên sóng sẽ cứu người lâm nguy.',
    'Kích mốc 2 Sơn Thủy bằng hai tướng khác nhau.',
    [5, 7],
    L,
    L,
    N,
    D,
  ),
  stage(
    'Tinh Vệ tích đá',
    'Một cánh chim nhỏ tha từng viên đá ra khơi. Tinh Vệ đã gia nhập đội.',
    'Ghép Nỏ Thần và giữ Tinh Vệ sống đến cuối trận.',
    [0, 3],
    [L, 2],
    N,
    D,
    D,
  ),
  stage(
    'Hồ Tinh mê hoặc',
    'Tiếng gọi trong sương khiến bạn hữu quay giáo vào nhau.',
    'Chọn một lõi và tách chủ lực khỏi đồng minh yếu.',
    [2, 4],
    L,
    [N, 2],
    H,
    D,
    H,
  ),
  stage(
    'Cá Ông cứu nạn',
    'Đoàn thuyền mắc cạn. Cá Ông bơi ngược sóng đến cứu người.',
    'Đưa Cá Ông ra sân để cứu tướng thấp máu.',
    [6, 1],
    [L, 2],
    [N, 2],
    N,
    [D, 2],
    H,
  ),
  stage(
    'Chằn Tinh giữ hang',
    'Chằn Tinh chắn lối vào núi. Máu càng cạn, chùy đá càng nặng.',
    'Dồn sát thương để kết thúc trước khi nó hút lại máu.',
    [5, 0],
    [C, 2],
    [L, 2],
    [D, 2],
    H,
    N,
  ),
  stage(
    'Chọn phe Sơn hay Thủy',
    'Một bên dựng núi bảo vệ làng, một bên mở dòng cho nước thoát. Bạn theo ai?',
    'Phe đối diện sẽ là thủ lĩnh cuối chương.',
    [7, 4],
    [L, 2],
    [C, 2],
    [H, 2],
    D,
    [N, 2],
  ),
  stage(
    'Thánh Gióng lao tuyến sau',
    'Vó ngựa sắt đã vượt qua vách núi. Lửa đang lan tới hậu quân.',
    'Đặt một tướng đỡ đòn ở góc xa làm mồi.',
    [0, 2],
    [L, 2],
    [C, 2],
    ['thanh_giong', 2],
    [N, 2],
    [D, 2],
    H,
  ),
  stage(
    'Đêm trước trận lũ',
    'Trước bình minh, muôn loài kéo về đỉnh Tản Viên.',
    'Chốt đội hình tám tướng, rèn đồ cho tuyến trước.',
    [3, 6],
    [C, 2],
    [L, 2],
    [H, 2],
    [N, 2],
    [D, 2],
    [L, 2],
    [D, 2],
  ),
  stage(
    'Sơn Thủy Tranh Hùng',
    'Trận cuối quyết định vận mệnh vùng châu thổ.',
    'Thử lại từ đầu vòng 12 nếu thua. Không nhận thêm tài nguyên.',
    [],
    [C, 2],
    [L, 2],
    [H, 2],
    [N, 2],
    [D, 2],
    [L, 2],
  ),
];
export function questStage(round: number, side: Faction | null) {
  const ch = chapters[Math.min(12, round) - 1];
  if (!side || round !== 12) return ch;
  const mountain = side === 'son_tinh';
  const boss: HeroId = mountain ? 'thuy_tinh' : 'son_tinh';
  return {
    ...ch,
    name: mountain ? 'Thủy Tinh dâng lũ' : 'Sơn Tinh dựng núi',
    story: mountain
      ? 'Sóng lớn bào mòn khiên. Hãy giữ chủ lực xa tuyến đầu.'
      : 'Núi đá chắn đường. Dùng Gióng vượt núi, đánh vào hậu quân.',
    enemies: [...ch.enemies, ...foes([boss, 2, mountain ? 0 : 3, mountain ? 3 : 3])],
    ending: mountain
      ? 'Dân làng đứng trên triền núi nhìn nước rút. Danh hiệu • Người giữ núi'
      : 'Dòng sông lại thông ra biển. Danh hiệu • Người mở dòng',
  };
}
export const shards = [
  'Kiếm Sắt',
  'Cung Gỗ',
  'Gậy Trúc',
  'Giáp Đồng',
  'Áo Gấm',
  'Đai Da Trâu',
  'Nước Mắt Tiên',
  'Găng Tay Da',
];
export const initialStock = () => [1, 1, 0, 1, 0, 0, 1, 0];
export const relics = [
  {
    name: 'Nỏ Thần',
    cost: [1, 3],
    desc: '+45% tốc đánh, +2 tầm',
    apply(u: CombatUnit) {
      u.baseAs *= 1.45;
      u.range += 2;
    },
  },
  {
    name: 'Thuận Thiên Kiếm',
    cost: [0, 6],
    desc: '+55 công, 20% hút máu',
    apply(u: CombatUnit) {
      u.ad += 55;
      u.lifesteal += 0.2;
    },
  },
  {
    name: 'Giáp Thánh Gióng',
    cost: [3, 3],
    desc: '+450 máu, +45 giáp',
    apply(u: CombatUnit) {
      u.hp += 450;
      u.maxHp += 450;
      u.armor += 45;
    },
  },
  {
    name: 'Đàn Thạch Sanh',
    cost: [1, 2],
    desc: '+55 phép, +35 năng lượng',
    apply(u: CombatUnit) {
      u.ap += 55;
      u.mana = Math.min(u.maxMana, u.mana + 35);
    },
  },
  {
    name: 'Roi Sắt',
    cost: [3, 7],
    desc: '+35 công, +30% tốc đánh',
    apply(u: CombatUnit) {
      u.ad += 35;
      u.baseAs *= 1.3;
    },
  },
  {
    name: 'Ấn Kim Quy',
    cost: [4, 5],
    desc: '+60 kháng phép, +320 máu',
    apply(u: CombatUnit) {
      u.hp += 320;
      u.maxHp += 320;
      u.mr += 60;
    },
  },
  {
    name: 'Ngọc Hút Máu',
    cost: [0, 2],
    desc: '+15 công, +15 phép, hút máu 20%',
    apply(u: CombatUnit) {
      u.ad += 15;
      u.ap += 15;
      u.lifesteal += 0.2;
    },
  },
  {
    name: 'Khiên Mai Rùa',
    cost: [3, 4],
    desc: '+35 giáp và kháng phép, khiên 600 trong 6 giây',
    apply(u: CombatUnit) {
      u.armor += 35;
      u.mr += 35;
      u.shield = 600;
      u.shieldTimer = 6;
    },
  },
  {
    name: 'Thương Tre Ngà',
    cost: [0, 5],
    desc: '+25 công, +250 máu, đánh thêm 4% máu tối đa',
    apply(u: CombatUnit) {
      u.ad += 25;
      u.hp += 250;
      u.maxHp += 250;
      u.spear = true;
    },
  },
  {
    name: 'Rìu Đá Sơn Tinh',
    cost: [0, 0],
    desc: '+40 công, +15 mỗi lần hạ địch trong vòng',
    apply(u: CombatUnit) {
      u.ad += 40;
      u.axe = true;
    },
  },
  {
    name: 'Cung Tre Thánh Gióng',
    cost: [0, 1],
    desc: '+25 công, +25% tốc đánh, đòn thứ 3 bắn thêm 60%',
    apply(u: CombatUnit) {
      u.ad += 25;
      u.baseAs *= 1.25;
      u.bamboo = 0;
    },
  },
  {
    name: 'Chuông Chùa Hồi Mana',
    cost: [6, 6],
    desc: '+45 năng lượng, hồi 20 cho đồng minh yếu khi tung chiêu',
    apply(u: CombatUnit) {
      u.mana = Math.min(u.maxMana, u.mana + 45);
      u.bell = true;
    },
  },
  {
    name: 'Gậy Trúc Tinh Vệ',
    cost: [2, 6],
    desc: '+30 phép, +30 năng lượng, +15% sát thương kỹ năng',
    apply(u: CombatUnit) {
      u.ap += 30;
      u.mana = Math.min(u.maxMana, u.mana + 30);
      u.magicStaff = true;
    },
  },
  {
    name: 'Giáp Đồng Cổ Loa',
    cost: [3, 5],
    desc: '+40 giáp, +300 máu, giảm 25% sát thương chí mạng',
    apply(u: CombatUnit) {
      u.armor += 40;
      u.hp += 300;
      u.maxHp += 300;
      u.braced = true;
    },
  },
  {
    name: 'Dao Găm Hà Bá',
    cost: [0, 7],
    desc: '+20 công, +20% chí mạng. Hạ địch lướt tới mục tiêu yếu nhất, +30% tốc đánh trong 3 giây',
    apply(u: CombatUnit) {
      u.ad += 20;
      u.crit = (u.crit ?? 0) + 0.2;
      u.dagger = true;
    },
  },
  {
    name: 'Găng Tay Chí Mạng',
    cost: [1, 7],
    desc: '+25% chí mạng, +20% tốc đánh, chiêu có thể chí mạng',
    apply(u: CombatUnit) {
      u.crit = (u.crit ?? 0) + 0.25;
      u.baseAs *= 1.2;
      u.spellCrit = true;
    },
  },
  {
    name: 'Mũ Vua Thủy Cung',
    cost: [2, 2],
    desc: '+50 phép, kỹ năng giảm 30% kháng phép',
    apply(u: CombatUnit) {
      u.ap += 50;
      u.crown = true;
    },
  },
  {
    name: 'Dây Chuyền Cá Ông',
    cost: [4, 6],
    desc: '+25 kháng phép, +15 năng lượng. Đồng minh cạnh bên có 300 khiên đầu trận, hồi 2% máu mỗi giây',
    apply(u: CombatUnit) {
      u.mr += 25;
      u.mana = Math.min(u.maxMana, u.mana + 15);
      u.necklace = true;
    },
  },
  {
    name: 'Trống Đồng Cổ Loa',
    cost: [2, 5],
    desc: '+250 máu, +20 phép, tháp nỏ mạnh hơn 50% máu và công',
    apply(u: CombatUnit) {
      u.hp += 250;
      u.maxHp += 250;
      u.ap += 20;
      u.drum = true;
    },
  },
  {
    name: 'Mũi Tên Lông Ngỗng',
    cost: [1, 1],
    desc: '+35% tốc đánh, +1 tầm. Đánh giảm 5% giáp, tối đa 5 lần',
    apply(u: CombatUnit) {
      u.baseAs *= 1.35;
      u.range++;
      u.arrow = true;
    },
  },
  {
    name: 'Áo Choàng Tàng Hình',
    cost: [4, 7],
    desc: '+20 kháng phép, +15% chí mạng. Dưới 40% máu ẩn thân 2 giây và giải hiệu ứng xấu một lần',
    apply(u: CombatUnit) {
      u.mr += 20;
      u.crit = (u.crit ?? 0) + 0.15;
      u.cloak = true;
    },
  },
  {
    name: 'Đao Vệ Quốc',
    cost: [0, 3],
    desc: '+25 công, +35 giáp',
    apply(u: CombatUnit) {
      u.ad += 25;
      u.armor += 35;
    },
  },
  {
    name: 'Gươm Bạch Đằng',
    cost: [0, 4],
    desc: '+25 công, +35 kháng phép',
    apply(u: CombatUnit) {
      u.ad += 25;
      u.mr += 35;
    },
  },
  {
    name: 'Cung Lạc Việt',
    cost: [1, 4],
    desc: '+30% tốc đánh, +30 kháng phép',
    apply(u: CombatUnit) {
      u.baseAs *= 1.3;
      u.mr += 30;
    },
  },
  {
    name: 'Cung Ngà',
    cost: [1, 5],
    desc: '+30% tốc đánh, +300 máu',
    apply(u: CombatUnit) {
      u.baseAs *= 1.3;
      u.hp += 300;
      u.maxHp += 300;
    },
  },
  {
    name: 'Nỏ Liên Châu',
    cost: [1, 6],
    desc: '+30% tốc đánh, +30 năng lượng',
    apply(u: CombatUnit) {
      u.baseAs *= 1.3;
      u.mana = Math.min(u.maxMana, u.mana + 30);
    },
  },
  {
    name: 'Trượng Tản Viên',
    cost: [2, 3],
    desc: '+35 phép, +35 giáp',
    apply(u: CombatUnit) {
      u.ap += 35;
      u.armor += 35;
    },
  },
  {
    name: 'Quạt Ba Tiêu',
    cost: [2, 4],
    desc: '+35 phép, +35 kháng phép',
    apply(u: CombatUnit) {
      u.ap += 35;
      u.mr += 35;
    },
  },
  {
    name: 'Bút Thần',
    cost: [2, 7],
    desc: '+35 phép, +20% chí mạng',
    apply(u: CombatUnit) {
      u.ap += 35;
      u.crit = (u.crit ?? 0) + 0.2;
    },
  },
  {
    name: 'Khiên Lạc Hồng',
    cost: [3, 6],
    desc: '+40 giáp, +35 năng lượng',
    apply(u: CombatUnit) {
      u.armor += 40;
      u.mana = Math.min(u.maxMana, u.mana + 35);
    },
  },
  {
    name: 'Áo Lông Ngỗng',
    cost: [4, 4],
    desc: '+75 kháng phép, +220 máu',
    apply(u: CombatUnit) {
      u.mr += 75;
      u.hp += 220;
      u.maxHp += 220;
    },
  },
  {
    name: 'Đai Hùng Vương',
    cost: [5, 5],
    desc: '+750 máu',
    apply(u: CombatUnit) {
      u.hp += 750;
      u.maxHp += 750;
    },
  },
  {
    name: 'Bình Cam Lộ',
    cost: [5, 6],
    desc: '+400 máu, +30 năng lượng',
    apply(u: CombatUnit) {
      u.hp += 400;
      u.maxHp += 400;
      u.mana = Math.min(u.maxMana, u.mana + 30);
    },
  },
  {
    name: 'Vòng Tay Đồng',
    cost: [5, 7],
    desc: '+350 máu, +20% chí mạng',
    apply(u: CombatUnit) {
      u.hp += 350;
      u.maxHp += 350;
      u.crit = (u.crit ?? 0) + 0.2;
    },
  },
  {
    name: 'Trâm Ngọc Mỵ Châu',
    cost: [6, 7],
    desc: '+35 năng lượng, +20% chí mạng',
    apply(u: CombatUnit) {
      u.mana = Math.min(u.maxMana, u.mana + 35);
      u.crit = (u.crit ?? 0) + 0.2;
    },
  },
  {
    name: 'Song Thủ Hổ Phù',
    cost: [7, 7],
    desc: '+40% chí mạng, +15 công',
    apply(u: CombatUnit) {
      u.crit = (u.crit ?? 0) + 0.4;
      u.ad += 15;
    },
  },
];
export const GEAR_SLOTS = 3;
export type Gear = { stock: number[]; stored: number[]; equipped: Record<string, number[]> };

// A finished relic stays intact whenever it leaves a champion.
export function equipStored(gear: Gear, uid: string, id: number) {
  const held = gear.equipped[uid] ?? [],
    index = gear.stored.indexOf(id);
  if (index < 0 || held.includes(id) || held.length >= GEAR_SLOTS) return gear;
  const stored = gear.stored.slice();
  stored.splice(index, 1);
  return { ...gear, stored, equipped: { ...gear.equipped, [uid]: [...held, id] } };
}
export function takeOff(g: Gear, uid: string, item: number) {
  const items = g.equipped[uid];
  if (!items?.includes(item)) return g;
  const equipped = { ...g.equipped },
    stock = g.stock.slice(),
    stored = g.stored.slice();
  if (item < 0) stock[-1 - item]++;
  else stored.push(item);
  equipped[uid] = items.filter((i) => i !== item);
  if (!equipped[uid].length) delete equipped[uid];
  return { stock, stored, equipped };
}
export function forge(gear: Gear, uid: string, recipe: number) {
  const items = gear.equipped[uid] ?? [];
  if (recipe < 0) return items.reduce((g, item) => takeOff(g, uid, item), gear);
  if (items.includes(recipe)) return takeOff(gear, uid, recipe);
  if (items.length >= GEAR_SLOTS) return gear;
  const stock = gear.stock.slice();
  for (const i of relics[recipe].cost) if (--stock[i] < 0) return gear;
  return { ...gear, stock, equipped: { ...gear.equipped, [uid]: [...items, recipe] } };
}

// Relics keep their recipe index. A loose component uses -(index + 1).
export const effects = [
  '+10 công',
  '+10% tốc đánh',
  '+10 phép',
  '+20 giáp',
  '+20 kháng phép',
  '+150 máu',
  '+15 năng lượng',
  '+10% chí mạng',
];
export const itemName = (i: number) => (i < 0 ? shards[-1 - i] : relics[i].name);
export const itemDesc = (i: number) => (i < 0 ? effects[-1 - i] : relics[i].desc);
export function wear(u: CombatUnit, item: number) {
  if (item >= 0) {
    relics[item].apply(u);
    return;
  }
  switch (-1 - item) {
    case 0:
      u.ad += 10;
      break;
    case 1:
      u.baseAs *= 1.1;
      break;
    case 2:
      u.ap += 10;
      break;
    case 3:
      u.armor += 20;
      break;
    case 4:
      u.mr += 20;
      break;
    case 5:
      u.maxHp += 150;
      u.hp += 150;
      break;
    case 6:
      u.shardMana = Math.min(15, u.maxMana - u.mana);
      u.mana += u.shardMana;
      break;
    case 7:
      u.crit = (u.crit ?? 0) + 0.1;
  }
}
// Update a live fighter without resetting wounds, timers or other items' passives.
// Board items can only be added or completed during a fight.
export function equipLive(u: CombatUnit, previous: number[], next: number[]) {
  if (!u.alive) return;
  for (const item of previous) {
    if (item >= 0 || next.includes(item)) continue;
    switch (-1 - item) {
      case 0:
        u.ad -= 10;
        break;
      case 1:
        u.baseAs /= 1.1;
        break;
      case 2:
        u.ap -= 10;
        break;
      case 3:
        u.armor -= 20;
        break;
      case 4:
        u.mr -= 20;
        break;
      case 5:
        u.maxHp -= 150;
        u.hp -= 150;
        break;
      case 6:
        u.mana = Math.max(0, u.mana - (u.shardMana ?? 0));
        u.shardMana = 0;
        break;
      case 7:
        u.crit = (u.crit ?? 0) - 0.1;
        break;
    }
  }
  for (const item of next) if (!previous.includes(item)) wear(u, item);
  u.hp = Math.max(1, Math.min(u.hp, u.maxHp));
}
export function pair(a: number, b: number) {
  return relics.findIndex(({ cost: [x, y] }) => (x === a && y === b) || (x === b && y === a));
}
export function equipShard(g: Gear, uid: string, index: number) {
  if (!g.stock[index]) return g;
  const items = [...(g.equipped[uid] ?? [])];
  const slot = items.findIndex((i) => i < 0);
  if (slot >= 0) {
    const recipe = pair(-1 - items[slot], index);
    if (recipe < 0 || items.includes(recipe)) return g;
    items[slot] = recipe;
  } else {
    if (items.length >= GEAR_SLOTS) return g;
    items.push(-1 - index);
  }
  const stock = g.stock.slice();
  stock[index]--;
  return { ...g, stock, equipped: { ...g.equipped, [uid]: items } };
}
export function rollLoot(units: CombatUnit[], random = Math.random) {
  const foes = units.filter((u) => u.team === 'enemy' && !u.tower);
  const guaranteed = Math.floor(random() * foes.length);
  foes.forEach((u, i) => {
    if (i === guaranteed || random() < 0.36) u.loot = Math.floor(random() * shards.length);
  });
}
export function drops(units: CombatUnit[]) {
  return units.flatMap((u) => (!u.alive && u.loot !== undefined ? [u.loot] : []));
}

// Replace one complete relic atomically. An unaffordable choice leaves the original loadout intact.
export function swapRelic(gear: Gear, uid: string, slot: number, recipe: number): Gear {
  const worn = gear.equipped[uid] ?? [];
  const old = worn[slot];
  if (old === undefined || old < 0 || !relics[recipe] || worn.includes(recipe)) return gear;
  const removed = takeOff(gear, uid, old);
  const next = removed.stored.includes(recipe)
    ? equipStored(removed, uid, recipe)
    : forge(removed, uid, recipe);
  if (next === removed) return gear;
  const ordered = worn.slice();
  ordered[slot] = recipe;
  return { ...next, equipped: { ...next.equipped, [uid]: ordered } };
}

/** Dummy used only by finisher previews; it never affects a real match. */
export const practiceTarget = {
  name: 'Mục tiêu giả',
  hp: 8,
  damage: 12,
  note: 'Mục tiêu giả có 8 máu; đòn kết liễu mẫu gây 12 sát thương để xem trọn hiệu ứng.',
} as const;

/** Read-only PvE numbers shown before entering a story stage. */
export function questSummary(round: number, side: Faction | null) {
  const stage = questStage(round, side);
  return {
    round: Math.min(Math.max(round, 1), chapters.length),
    name: stage.name,
    enemyCount: stage.enemies.length,
    enemyStars: stage.enemies.reduce((total, enemy) => total + enemy.star, 0),
    loot: stage.loot.map((index) => shards[index]),
    tip: stage.tip,
  };
}
