import { augments } from '../data/augments';
import { recordHit } from './report';
import {
  ATTACK_WINDUP,
  ATTACK_RECOVERY,
  contact,
  CAST_SECONDS,
  EXECUTION_END,
  EXECUTION_HIT,
  executionTime,
} from './actionTime';
import { HERO_MAP, STAR_MULTIPLIERS, docCuocForm, type TraitId, type HeroId } from '../data/heroes';
import { computeActiveTraits } from './economy';
import {
  BOARD_COLS,
  BOARD_ROWS,
  findNearestValidTile,
  getNeighbors,
  hexDistance,
  oddRToWorld,
  worldDistance,
} from './hex';
import type { Field, ActiveTrait, CombatState, CombatUnit, RosterUnit, SoundEffect, Team } from './types';
import type { WaveUnitPlacement } from '../data/waves';

let seq = 1;
const nextId = (prefix: string) => `${prefix}_${seq++}`;

function getTraitTier(traits: ActiveTrait[], id: string): number {
  return traits.find((t) => t.id === id)?.activeTier ?? 0;
}

function createUnit(
  uid: string,
  heroId: HeroId,
  star: 1 | 2 | 3,
  team: Team,
  row: number,
  col: number,
  traits: ActiveTrait[],
  preview = false,
): CombatUnit {
  const def = HERO_MAP[heroId];
  const mul = STAR_MULTIPLIERS[star];
  const [x, z] = oddRToWorld(row, col);

  const hoVe = getTraitTier(traits, 'ho_ve') > 0 && def.traits.includes('ho_ve');
  const dauSi = getTraitTier(traits, 'dau_si') > 0 && def.traits.includes('dau_si');
  const thuatSi = getTraitTier(traits, 'thuat_si') > 0 && def.traits.includes('thuat_si');
  const tuBatTu = getTraitTier(traits, 'tu_bat_tu') > 0 && def.traits.includes('tu_bat_tu');

  const maxHp = Math.round(def.stats.hp * mul + (dauSi ? 160 : 0));
  const ad = Math.round(def.stats.ad * mul * (tuBatTu ? 1.2 : 1));
  const ap = Math.round(def.stats.ap + (thuatSi ? 30 : 0) + (tuBatTu ? 20 : 0));

  return {
    uid,
    heroId,
    star,
    team,
    row,
    col,
    x,
    z,
    y: 0,
    targetX: x,
    targetZ: z,
    maxHp,
    hp: maxHp,
    dealt: 0,
    lost: 0,
    absorbed: 0,
    shield: 0,
    shieldTimer: 0,
    sonThuyShieldActive: false,
    sonThuyUsed: false,
    ad,
    ap,
    armor: def.stats.armor + (hoVe ? 25 : 0),
    mr: def.stats.mr + (hoVe ? 25 : 0),
    baseAs: def.stats.as,
    range: def.stats.range,
    mana: def.stats.startMana,
    maxMana: def.stats.maxMana,
    lifesteal: dauSi ? 0.08 : 0,
    attackTimer: preview ? 0.25 : 0.25 + Math.random() * 0.2,
    moveTimer: 0.1,
    castLockTimer: 0,
    stunTimer: 0,
    knockupTimer: 0,
    slowTimer: 0,
    asBuffTimer: 0,
    asBuffAmount: 0,
    dmgBuffTimer: 0,
    dmgBuffAmount: 0,
    pebbles: heroId === 'tinh_ve' ? 2 : 0,
    pebbleTimer: 2.0,
    dashProgress: 0,
    isDashing: false,
    dashStartX: x,
    dashStartZ: z,
    dashEndX: x,
    dashEndZ: z,
    dashDuration: 0.4,
    dashElapsed: 0,
    dashArcHeight: 0,
    hitFlash: 0,
    castAnim: 0,
    attackAnim: 0,
    facingX: team === 'player' ? 1 : -1,
    alive: true,
    deathTimer: 0,
  };
}

export function initCombatState(
  playerUnits: RosterUnit[],
  enemyUnits: WaveUnitPlacement[],
  cores: Record<Team, number[]> = { player: [], enemy: [] },
  preview = false,
): CombatState {
  const boardPlayers = playerUnits.filter((u) => u.location.kind === 'board');
  const playerTraits = computeActiveTraits(boardPlayers.map((u) => u.heroId));
  const enemyTraits = computeActiveTraits(enemyUnits.map((u) => u.heroId));

  const units: CombatUnit[] = [];
  for (const p of boardPlayers) {
    if (p.location.kind !== 'board') continue;
    units.push(
      createUnit(p.uid, p.heroId, p.star, 'player', p.location.row, p.location.col, playerTraits, preview),
    );
  }
  for (const e of enemyUnits) {
    units.push(
      createUnit(
        preview ? 'preview-' + units.length : nextId('e'),
        e.heroId,
        e.star,
        'enemy',
        e.row,
        e.col,
        enemyTraits,
        preview,
      ),
    );
  }

  // Độc Cước — hệ độc nhất Nhất Thể Song Thân: biến đổi toàn thân theo đội hình
  // đồng minh hiện tại trên bàn (nhiều chống chịu/cân bằng -> Sơn, nhiều tuyến sau/hỗ trợ -> Thủy).
  // Giữ nguyên bonus chỉ số từ tộc/hệ (vd: Hộ Vệ +25 giáp/kháng phép) đã cộng ở createUnit.
  const docBase = HERO_MAP.doc_cuoc.stats;
  const playerDocForm = docCuocForm(boardPlayers.map((u) => u.heroId));
  const enemyDocForm = docCuocForm(enemyUnits.map((u) => u.heroId));
  for (const u of units) {
    if (u.heroId !== 'doc_cuoc') continue;
    const form = u.team === 'player' ? playerDocForm : enemyDocForm;
    const mul = STAR_MULTIPLIERS[u.star];
    const hpBonus = u.maxHp - Math.round(docBase.hp * mul);
    const armorBonus = u.armor - docBase.armor;
    const mrBonus = u.mr - docBase.mr;
    if (form === 'son') {
      u.half = 'son';
      u.maxHp = Math.round(1150 * mul) + hpBonus;
      u.hp = u.maxHp;
      u.armor = 45 + armorBonus;
      u.mr = 45 + mrBonus;
      u.mana = 0;
      u.maxMana = 90;
      u.range = 1;
    } else {
      u.half = 'thuy';
      u.maxHp = Math.round(950 * mul) + hpBonus;
      u.hp = u.maxHp;
      u.armor = 35 + armorBonus;
      u.mr = 40 + mrBonus;
      u.mana = 30;
      u.maxMana = 80;
      u.range = 3;
    }
  }

  const state: CombatState = {
    cores,
    fields: [],
    units,
    obstacles: [],
    zones: [],
    vfx: [],
    floats: [],
    logs: [],
    elapsed: 0,
    finished: false,
    winner: null,
    playerTraits,
    enemyTraits,
    screenShake: 0,
    hitStop: 0,
  };
  openBattle(state);
  return state;
}

function addLog(state: CombatState, text: string, color: string) {
  state.logs.unshift({ id: nextId('log'), text, color, time: state.elapsed });
  if (state.logs.length > 6) state.logs.pop();
}

function addFloat(
  state: CombatState,
  text: string,
  color: string,
  x: number,
  z: number,
  y = 1.9,
  scale = 1,
) {
  state.floats.push({
    id: nextId('fl'),
    text,
    color,
    x: x + (Math.random() - 0.5) * 0.35,
    y,
    z: z + (Math.random() - 0.5) * 0.2,
    age: 0,
    duration: 0.95,
    scale,
  });
}

function isMountainAt(state: CombatState, row: number, col: number): boolean {
  return state.obstacles.some((o) => o.row === row && o.col === col && o.life > 0);
}

function isOccupiedByUnit(state: CombatState, row: number, col: number, ignoreUid?: string): boolean {
  return state.units.some((u) => u.alive && u.uid !== ignoreUid && u.row === row && u.col === col);
}

export function necklaceShields(state: CombatState) {
  for (const a of state.units.filter((u) => u.necklace))
    for (const u of state.units)
      if (u !== a && u.team === a.team && hexDistance(a, u) <= 1) applyShield(state, u, 300, 6);
}
function applyShield(
  state: CombatState,
  unit: CombatUnit,
  amount: number,
  duration: number,
  fromSonThuyTrait = false, shared=false,
) {
  if (!unit.alive) return;
  if (!shared && amount>unit.shield) {
    const bond = moon(state,unit);
    if(bond) applyShield(state,bond,Math.min(220,amount*(own(state,unit,'nguyet_duyen')===3?.26:.18)),duration,false,true);
    if(unit.link?.alive && (unit.linkEnd??0)>state.elapsed) applyShield(state,unit.link,Math.min(220,amount*.25),duration,false,true);
  }
  // GDD hard rule: shields DO NOT stack infinitely — take max!
  if (amount >= unit.shield) {
    unit.shield = Math.round(amount);
    unit.shieldTimer = duration;
    unit.sonThuyShieldActive = fromSonThuyTrait;
  }
  state.vfx.push({
    id: nextId('vfx'),
    kind: 'shield_dome',
    color: fromSonThuyTrait ? '#2dd4bf' : '#38d3c3',
    x: unit.x,
    z: unit.z,
    radius: 0.72,
    age: 0,
    duration: 0.55,
  });
  addFloat(state, `+${Math.round(amount)} khiên`, '#3de5d5', unit.x, unit.z, 2.15, 0.92);
}

function fairy(state: CombatState, u: CombatUnit) {
  if (!HERO_MAP[u.heroId].traits.includes('co_tich')) return 0;
  const tier = getTraitTier(u.team === 'player' ? state.playerTraits : state.enemyTraits, 'co_tich');
  return tier === 7
    ? 0.06 * Math.min(6, Math.floor(state.elapsed / 3))
    : tier === 4
      ? 0.04 * Math.min(5, Math.floor(state.elapsed / 4))
      : 0;
}
function dealDamage(
  state: CombatState,
  attacker: CombatUnit | null,
  target: CombatUnit,
  raw: number,
  kind: 'physical' | 'magic' | 'true',
  onSfx?: (s: SoundEffect, hero?: HeroId, x?: number) => void,
  labelOverride?: string,
  basic = false,
): number {
  if (!target.alive || target.dodge) return 0;

  let dmg = raw * (attacker ? 1 + fairy(state, attacker) : 1);
  if (attacker && attacker.dmgBuffTimer > 0) {
    dmg *= 1 + attacker.dmgBuffAmount;
  }
  if (attacker && !basic) {
    if (attacker.magicStaff) dmg *= 1.15;
    if (attacker.crown) target.shred = true;
    if (attacker.spellCrit && Math.random() < (attacker.crit ?? 0)) dmg *= 1.5 * (target.braced ? 0.75 : 1);
  }
  if (attacker) {
    dmg *=
      1 +
      (attacker.fort ?? 0) * 0.01 +
      ((attacker.surfUntil ?? 0) > state.elapsed && own(state, attacker, 'thuy_cung') === 4 ? 0.3 : 0);
    if (own(state, target, 'yeu_quai') && (has(attacker, 'tu_phu') || has(attacker, 'tu_bat_tu')))
      dmg *= 1.15;
    if ((target.markUntil ?? 0) > state.elapsed) dmg *= 1 + (target.mark ?? 0);
  }
  if(basic&&attacker&&(attacker.blind??0)>state.elapsed)return 0;
  if(!basic&&attacker&&target.heroId==='chang_ngoc_may_man'&&!target.tripped){
    target.tripped=true;if(Math.random()<.5)target.fortune=1;target.dodge=.6;return 0;
  }
  const ward=target.front?own(state,target,'tran_trach'):0;
  if(kind!=='true'){
    let reduction=1;
    if(ward)reduction*=ward===4?.78:.88;
    if((target.wall??0)>state.elapsed)reduction*=.8;
    const rock=state.units.find(a=>a.team===target.team&&a.alive&&(a.anchor??0)>state.elapsed&&hexDistance(a,target)<=2);
    if(rock)reduction*=1-(rock.guardRate??0);
    // Độc Cước dạng Sơn Trụ Bờ: bản thân -25%, đồng minh sau lưng -15% sát thương tầm xa
    if(target.heroId==='doc_cuoc'&&target.half==='son'&&(target.stanceUntil??0)>state.elapsed)
      reduction*=.75;
    else if(attacker&&attacker.range>1){
      const son=state.units.find(a=>a!==target&&a.team===target.team&&a.alive&&
        a.heroId==='doc_cuoc'&&a.half==='son'&&(a.stanceUntil??0)>state.elapsed&&
        Math.abs(a.col-target.col)<=1&&hexDistance(a,target)<=3&&
        (target.team==='player'?target.row>a.row:target.row<a.row));
      if(son)reduction*=.85;
    }
    dmg*=Math.max(.55,reduction); // trần tổng giảm sát thương 45%
  }
  if(kind==='magic'&&attacker){
    const rain=tier(state,attacker,'tu_phap');
    if((target.wet??0)>state.elapsed&&rain)dmg*=rain===3?1.52:1.29;
    if((target.mist??0)>state.elapsed)dmg*=1.12;
  }
  if (kind === 'physical') dmg *= 100 / (100 + effectiveArmor(state, target));
  else if (kind === 'magic') dmg *= 100 / (100 + effectiveResistance(target));
  dmg = Math.max(1, Math.round(dmg));

  // Absorb with shield first
  const hadShield = target.shield > 0;
  const blocked = Math.min(target.shield, dmg);
  let remaining = dmg;
  let shieldBroken = false;
  if (target.shield > 0) {
    const absorbed = Math.min(target.shield, remaining);
    target.shield -= absorbed;
    remaining -= absorbed;
    if (target.shield <= 0) {
      target.shield = 0;
      shieldBroken = true;
    }
  }

  if (
    remaining >= target.hp &&
    HERO_MAP[target.heroId].traits.includes('co_tich') &&
    getTraitTier(target.team === 'player' ? state.playerTraits : state.enemyTraits, 'co_tich') === 7 &&
    !state.units.some((u) => u.team === target.team && u.saved)
  ) {
    target.saved = true;
    target.dodge = 1.5;
    remaining = target.hp - 1;
  }
  if(target.link?.alive && (target.linkEnd??0)>state.elapsed){
    const share=Math.max(0,Math.min(170,remaining*.25,target.link.hp-1));
    target.link.hp-=share;remaining-=share;recordHit(attacker,target.link,share,0);
  }
  const previousHp = target.hp;
  target.hp = Math.max(0, target.hp - remaining);
  recordHit(attacker, target, Math.max(0, previousHp - target.hp), blocked);
  if (target.cloak && target.hp > 0 && target.hp < 0.4 * target.maxHp) {
    target.cloak = false;
    target.hiddenUntil = state.elapsed + 2;
    target.dodge = 2;
    target.shred = false;
    target.charm =
      target.markUntil =
      target.rent =
      target.armorLoss =
      target.knockupTimer =
      target.stunTimer =
      target.slowTimer =
        0;
    addFloat(state, 'Ẩn thân', '#aeafff', target.x, target.z);
  }
  target.hitFlash = 0.18;
  if (basic && attacker && attacker.range <= 1) {
    target.meleeRecoil = { age: 0, x: Math.sin(attacker.yaw ?? 0), z: Math.cos(attacker.yaw ?? 0) };
  }
  // Gain mana on taking damage
  target.mana = Math.min(target.maxMana, target.mana + Math.min(18, Math.max(4, dmg * 0.045)));

  // Lifesteal for attacker
  if (shieldBroken && target.silk) {
    const burst = target.silk;
    target.silk = 0;
    for (const e of state.units.filter(
      (v) => v.alive && v.team !== target.team && hexDistance(target, v) <= 1,
    ))
      dealDamage(state, target, e, burst, 'magic');
  }
  const drain = attacker ? effectiveDrain(state, attacker) : 0;
  if (attacker && attacker.alive && drain > 0 && remaining > 0) {
    const heal = Math.round(remaining * drain);
    if (heal > 0) {
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
    }
  }

  const color = labelOverride
    ? '#ff6b4a'
    : kind === 'magic'
      ? '#58c4ff'
      : kind === 'true'
        ? '#ffd166'
        : '#fff5e1';
  addFloat(state, labelOverride ?? `${dmg}`, color, target.x, target.z, 1.85, dmg >= 250 ? 1.2 : 0.95);

  // Check Sơn Thủy 6 shield-break shockwave
  if (hadShield && shieldBroken && target.sonThuyShieldActive) {
    const traits = target.team === 'player' ? state.playerTraits : state.enemyTraits;
    if (getTraitTier(traits, 'son_thuy') >= 6) {
      state.vfx.push({
        id: nextId('vfx'),
        kind: 'stun_ring',
        color: '#2dd4bf',
        x: target.x,
        z: target.z,
        radius: 1.9,
        age: 0,
        duration: 0.45,
      });
      for (const other of state.units) {
        if (other.alive && other.team !== target.team) {
          if (worldDistance(other.x, other.z, target.x, target.z) <= 2.3) {
            other.stunTimer = Math.max(other.stunTimer, 1.5);
          }
        }
      }
      addLog(state, 'Sơn Thủy 6: Vỡ khiên choáng 1,5s!', '#2dd4bf');
    }
    target.sonThuyShieldActive = false;
  }

  // Trigger Sơn Thủy trait emergency shield (<35% HP, max 1x/round/unit)
  const targetTraits = target.team === 'player' ? state.playerTraits : state.enemyTraits;
  const stTier = getTraitTier(targetTraits, 'son_thuy');
  if (
    target.alive &&
    target.hp > 0 &&
    (!target.sonThuyUsed ||
      (!target.rescue &&
        target.shield <= 0 &&
        core(state, target, 6) &&
        state.units.some((a) => a.team === target.team && a.heroId === 'ca_ong' && a.alive))) &&
    stTier >= 2 &&
    HERO_MAP[target.heroId].traits.includes('son_thuy') &&
    target.hp / target.maxHp < 0.4
  ) {
    target.rescue = target.sonThuyUsed;
    target.sonThuyUsed = true;
    const shieldAmt = stTier >= 6 ? 1050 : stTier >= 4 ? 775 : 350;
    applyShield(state, target, shieldAmt * (target.rescue ? 0.6 : 1), 4.0, true);

    onSfx?.('shield');
    addLog(state, `${HERO_MAP[target.heroId].name} kích khiên Sơn Thủy!`, '#2dd4bf');
  }

  if(basic&&attacker&&ward&&(target.reflected??0)<=state.elapsed){
    target.reflected=state.elapsed+1;dealDamage(state,target,attacker,ward===4?115:65,'magic');
  }
  resolveDeath(state, attacker, target, onSfx);
  return dmg;
}

function resolveDeath(
  state: CombatState,
  attacker: CombatUnit | null,
  target: CombatUnit,
  onSfx?: (s: SoundEffect, hero?: HeroId, x?: number) => void,
) {
  // Handle death
  if (target.hp <= 0 && target.alive) {
    if(!state.finale && !state.revived?.[target.team] && state.units.some(a=>a.team===target.team&&a.tree&&a.tree.until>state.elapsed&&hexDistance(a.tree,target)<=2)){
      (state.revived??={})[target.team]=true;target.hp=target.maxHp*.25;target.dodge=.65;addFloat(state,'Mầm đa','#8fffb8',target.x,target.z);return;
    }
    target.alive = false;
    if(attacker && !state.finale){
      const side=attacker.team;
      const soul=tier(state,attacker,'am_phu');
      if(soul&&(state.soul?.[side]??0)<=state.elapsed){
        const ghost=state.units.filter(a=>a.alive&&a.team===side&&has(a,'am_phu')).sort((a,b)=>a.hp-b.hp)[0];
        if(ghost){healUnit(state,ghost,ghost.maxHp*(soul===3?.2:.11));ghost.mana=Math.min(ghost.maxMana,ghost.mana+(soul===3?38:22));(state.soul??={})[side]=state.elapsed+3.5}
      }
      if(attacker.heroId==='ca_chep_hoa_rong')attacker.scales=(attacker.scales??0)+1;
      if((attacker.prey===target.uid||attacker.heroId==='trau_vang_ho_tay')&&Math.random()<.45)attacker.fortune=(attacker.fortune??0)+1;
    }
    if (!state.finale && attacker?.dagger && attacker.alive) {
      attacker.daggerUntil = state.elapsed + 3;
      const prey = state.units
        .filter((e) => e.alive && e.team !== attacker.team)
        .sort((a, b) => a.hp - b.hp)[0];
      if (prey) leap(state, attacker, prey.row, prey.col);
    }
    if (attacker?.axe) attacker.ad += 15;
    target.deathTimer = 0.45;
    // Kim Quy death passive: pass golden sword (+30% DMG, 4s) to nearest ally carry
    if (target.heroId === 'kim_quy') {
      const allies = state.units.filter((u) => u.alive && u.team === target.team);
      if (allies.length > 0) {
        allies.sort((a, b) => {
          const scoreA = a.ad + (a.range > 1 ? 60 : 0) - worldDistance(a.x, a.z, target.x, target.z) * 10;
          const scoreB = b.ad + (b.range > 1 ? 60 : 0) - worldDistance(b.x, b.z, target.x, target.z) * 10;
          return scoreB - scoreA;
        });
        const carry = allies[0];
        carry.dmgBuffTimer = Math.max(carry.dmgBuffTimer, 4.0);
        carry.dmgBuffAmount = Math.max(carry.dmgBuffAmount, 0.3);
        state.vfx.push({
          id: nextId('vfx'),
          kind: 'sword_pass',
          color: '#fbbf24',
          x: target.x,
          z: target.z,
          x2: carry.x,
          z2: carry.z,
          age: 0,
          duration: 0.75,
        });
        addFloat(state, 'TRẢ GƯƠM +30%', '#ffd166', carry.x, carry.z, 2.5, 1.2);
        addLog(state, `Kim Quy trả gươm vàng cho ${HERO_MAP[carry.heroId].name}!`, '#fbbf24');
        onSfx?.('buff');
      }
    }
  }
}

function carryShot(s: CombatState, u: CombatUnit, from: CombatUnit, to: CombatUnit, delay = 0) {
  s.vfx.push({
    id: nextId('vfx'), kind: 'carry', shooter: u.uid, hero: u.heroId,
    x: from.x, z: from.z, x2: to.x, z2: to.z, color: HERO_MAP[u.heroId].skill.color,
    age: -delay, duration: u.heroId === 'my_chau' ? 0.36 : 0.54,
  });
}

function moon(s:CombatState,u:CombatUnit){
  if(!own(s,u,'nguyet_duyen'))return;
  return s.units.filter(v=>v!==u&&v.alive&&v.team===u.team&&has(v,'nguyet_duyen')&&hexDistance(u,v)<=2)
    .sort((a,b)=>hexDistance(u,a)-hexDistance(u,b))[0];
}
function healUnit(state: CombatState, unit: CombatUnit, amount: number,shared=false) {
  if (!unit.alive || amount <= 0) return;
  const real = Math.min(unit.maxHp - unit.hp, Math.round(amount));
  if (real <= 0) return;
  unit.hp += real;
  const bond=!shared&&moon(state,unit);
  if(bond) healUnit(state,bond,Math.min(170,real*(own(state,unit,'nguyet_duyen')===3?.26:.18)),true);
  addFloat(state, `+${real}`, '#4ade80', unit.x, unit.z, 2.1, 0.9);
}

function knockbackUnit(state: CombatState, target: CombatUnit, fromX: number, fromZ: number) {
  if (!target.alive) return;
  const dirZ = target.z >= fromZ ? 1 : -1;
  const dirX = Math.abs(target.x - fromX) > 0.2 ? Math.sign(target.x - fromX) : 0;
  const candidate = findNearestValidTile(
    Math.min(BOARD_ROWS - 1, Math.max(0, target.row + dirZ)),
    Math.min(BOARD_COLS - 1, Math.max(0, target.col + dirX)),
    (r, c) => isMountainAt(state, r, c) || isOccupiedByUnit(state, r, c, target.uid),
  );
  if (candidate && hexDistance(candidate, target) <= 2) {
    target.row = candidate.row;
    target.col = candidate.col;
    const [nx, nz] = oddRToWorld(candidate.row, candidate.col);
    target.targetX = nx;
    target.targetZ = nz;
    target.isDashing = true;
    target.dashStartX = target.x;
    target.dashStartZ = target.z;
    target.dashEndX = nx;
    target.dashEndZ = nz;
    target.dashElapsed = 0;
    target.dashDuration = 0.22;
    target.dashArcHeight = 0.45;
  }
}

function startDash(unit: CombatUnit, endRow: number, endCol: number, duration: number, arcHeight: number) {
  unit.row = endRow;
  unit.col = endCol;
  const [nx, nz] = oddRToWorld(endRow, endCol);
  unit.targetX = nx;
  unit.targetZ = nz;
  unit.isDashing = true;
  unit.dashStartX = unit.x;
  unit.dashStartZ = unit.z;
  unit.dashEndX = nx;
  unit.dashEndZ = nz;
  unit.dashElapsed = 0;
  unit.dashDuration = duration;
  unit.dashArcHeight = arcHeight;
}

function bfsNextStep(
  state: CombatState,
  unit: CombatUnit,
  target: CombatUnit,
): { row: number; col: number } | null {
  const queue: Array<{ row: number; col: number; first?: { row: number; col: number } }> = [
    { row: unit.row, col: unit.col },
  ];
  const visited = new Set<string>([`${unit.row},${unit.col}`]);

  let bestFallback: { row: number; col: number } | null = null;
  let bestDist = hexDistance(unit, target);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const n of getNeighbors(cur.row, cur.col)) {
      const k = `${n.row},${n.col}`;
      if (visited.has(k)) continue;
      if (isMountainAt(state, n.row, n.col)) continue; // Hard terrain block!
      if (isOccupiedByUnit(state, n.row, n.col, unit.uid)) continue;
      visited.add(k);
      const first = cur.first ?? n;
      const d = hexDistance(n, target);
      if (d <= unit.range) return first;
      if (d < bestDist) {
        bestDist = d;
        bestFallback = first;
      }
      queue.push({ row: n.row, col: n.col, first });
    }
  }
  return bestFallback;
}

function has(u: CombatUnit, id: TraitId) {
  return !u.tower && HERO_MAP[u.heroId].traits.includes(id);
}
function tier(s: CombatState, u: CombatUnit, id: TraitId) {
  return getTraitTier(u.team === 'player' ? s.playerTraits : s.enemyTraits, id);
}
function core(s: CombatState, u: CombatUnit, id: number) {
  return s.cores[u.team].includes(id);
}
function own(s: CombatState, u: CombatUnit, id: TraitId) {
  return has(u, id) ? tier(s, u, id) : 0;
}
function leap(s: CombatState, u: CombatUnit, destRow: number, col: number) {
  const spot = findNearestValidTile(
    destRow,
    col,
    (r, c) => isMountainAt(s, r, c) || isOccupiedByUnit(s, r, c),
  );
  if (!spot) return;
  if (
    u.heroId !== 'thanh_giong' &&
    s.obstacles.some((o) => Math.abs(o.col - spot.col) < 2 && (o.row - u.row) * (o.row - spot.row) <= 0)
  )
    return;
  startDash(u, spot.row, spot.col, 0.39, 1.21);
  u.moved = true;
}
function openBattle(s: CombatState) {
  // Read the original formation before any opening leaps.
  for (const team of ['player', 'enemy'] as const) {
    for (const id of s.cores[team]) {
      const hero = augments[id]?.hero;
      if (!hero) continue;
      const carry = s.units.filter(u => u.team === team && u.heroId === hero)
        .sort((a,b) => b.star - a.star)[0];
      if (carry) carry.carryCore = id;
    }
    if (!s.cores[team].includes(18)) continue;
    const front = s.units.filter(u => u.team === team && u.row === (team === 'player' ? 4 : 3));
    if (front.length === 1) {
      const tank = front[0];
      tank.hp += 200;
      tank.maxHp += 200;
      tank.armor += 30;
      tank.mr += 30;
    }
  }
  for (const u of s.units) {
    u.front=u.row===(u.team==='player'?4:3);
    const hp=({4:180,6:360,8:600} as Record<number,number>)[own(s,u,'hoi_lang')]??0;
    u.hp+=hp;u.maxHp+=hp;
    const guard = own(s, u, 'ho_ve'),
      blessing = tier(s, u, 'tu_phu'),
      fighter = own(s, u, 'dau_si');
    if (guard === 4) {
      u.armor += 35;
      u.mr += 35;
      applyShield(s, u, 325, 6);
    }
    if (fighter === 4) {
      u.hp += 200;
      u.maxHp += 200;
      u.lifesteal += 0.08;
    }
    if (own(s, u, 'thuat_si') === 4) u.ap += 40;
    if (own(s, u, 'tu_bat_tu') === 4) {
      u.ad = Math.round((u.ad * 1.48) / 1.2);
      u.ap += 28;
    }
    if (blessing) {
      u.baseAs *= blessing === 4 ? 1.17 : 1.09;
      if (blessing === 4 && has(u,'tu_phu')) {
        u.armor += 15;
        u.mr += 15;
      }
      if (core(s, u, 9)) {
        u.baseAs *= 1.12;
        u.immune = 1;
        applyShield(s, u, 100, 3);
      }
    }
    if (core(s, u, 17) && u.col === 3) u.mana = Math.min(u.maxMana, u.mana + 12);
    if (core(s, u, 3) && (u.team === 'player' ? u.row <= 5 : u.row >= 2)) applyShield(s, u, 120, 4);
    const water = own(s, u, 'thuy_cung'),
      knight = own(s, u, 'ky_si');
    if (water || own(s, u, 'thich_khach') || knight) {
      const rear = knight || own(s, u, 'thich_khach');
      leap(s, u, u.team === 'player' ? (rear ? 0 : 2) : rear ? 7 : 5, u.col);
      if (water) {
        u.surf = true;
        u.surfUntil = 4.39;
      }
      if (knight) u.charge = true;
    }
  }
}
function updateTraits(s: CombatState, u: CombatUnit, dt: number) {
  if(u.doom&&u.doom.at<=s.elapsed){
    const {source,power}=u.doom;u.doom=undefined;
    const total=power+(u.maxHp-u.hp)*.32;
    s.vfx.push({id:nextId('vfx'),kind:'doom_burst',color:'#ff4d5a',x:u.x,z:u.z,radius:1.4,age:0,duration:0.75});
    s.screenShake=Math.max(s.screenShake,0.28);
    addLog(s, HERO_MAP[u.heroId].name+' chịu phán quyết Sổ Sinh Tử (-'+Math.round(total)+')', '#c29cff');
    dealDamage(s,source,u,total,'true');
  }
  if(u.burning&&u.burning.tick<=s.elapsed){
    const fire=u.burning;fire.tick+=.5;if(fire.tick>fire.until)u.burning=undefined;
    dealDamage(s,fire.source,u,fire.dps*.5,'magic');
  }
  if(u.reach&&u.reach<=s.elapsed){u.range--;u.reach=undefined}
  if(!u.transformed&&((u.heroId==='so_dua'&&u.hp<u.maxHp*.4)||(u.scales??0)>=2)){
    u.transformed=true;u.baseAs*=1.45;u.hp+=u.maxHp*.3;u.maxHp*=1.3;
    s.vfx.push({id:nextId('vfx'),kind:'lotus_pulse',color:'#ffda52',x:u.x,z:u.z,radius:1.8,age:0,duration:0.65});
    s.vfx.push({id:nextId('vfx'),kind:'hit_spark',color:'#ffed82',x:u.x,z:u.z,radius:0.9,age:0,duration:0.45});
    addFloat(s,u.heroId==='ca_chep_hoa_rong'?'Hóa Rồng!':'Hóa thân!','#ffe182',u.x,u.z);
    addLog(s, HERO_MAP[u.heroId].name+(u.heroId==='ca_chep_hoa_rong'?' vượt vũ môn hóa Rồng!':' biến thân!'), '#f0c54d');
  }
  const moving = u.isDashing || Math.hypot(u.targetX - u.x, u.targetZ - u.z) > 0.09;
  u.stationary = moving ? 0 : (u.stationary ?? 0) + dt;
  if (moving) u.moved = true;
  u.fort = u.stationary >= 2.5 ? [0,0,28,0,55][own(s,u,'co_loa')] : 0;
  if (u.immune && u.immune > s.elapsed) {
    u.charm = 0;
    u.stunTimer = 0;
    u.knockupTimer = 0;
    u.slowTimer = 0;
  }
  if (tier(s, u, 'tu_phu') && u.hp < u.maxHp * 0.5) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * (tier(s,u,'tu_phu')===4?.019:.015) * dt);
  if (u.grove && Math.hypot(u.x - u.grove.x, u.z - u.grove.z) < 2.25 && u.grove.until > s.elapsed) {
    u.armor += dt * 7;
    u.mr += dt * 7;
  }
  if (u.silk && u.shield <= 0) u.silk = 0;
  if (u.shieldTimer <= 0) u.silk = 0;
}
function extraSpeed(s: CombatState, u: CombatUnit) {
  let bonus = u.sonThuyShieldActive && u.shield > 0 && own(s, u, 'son_thuy') >= 4 ? 0.25 : 0;
  if (own(s, u, 'cung_thu')) bonus += 0.2 + Math.min(0.32, 0.04 * Math.floor(s.elapsed));
  if ((u.surfUntil ?? 0) > s.elapsed) bonus += 0.4 + (core(s, u, 11) ? 0.3 : 0);
  if (has(u, 'yeu_quai') && u.hp < u.maxHp * 0.7)
    bonus += [0,0,.6,0,1.05][own(s,u,'yeu_quai')] + (core(s, u, 13) ? 0.2 : 0);
  if ((u.heaven ?? 0) > s.elapsed && u.heroId === 'thanh_giong') bonus += 0.32;
  if(u.hp<u.maxHp*.5)bonus+=({4:.16,6:.3,8:.46} as Record<number,number>)[own(s,u,'hoi_lang')]??0;
  if(moon(s,u))bonus+=own(s,u,'nguyet_duyen')===3?.22:.12;
  return 1 + bonus + ((u.daggerUntil ?? 0) > s.elapsed ? 0.3 : 0);
}
function pulse(
  s: CombatState,
  u: CombatUnit,
  p: { x: number; z: number },
  power: number,
  life: number,
  style: Field['style'],
) {
  s.fields.push({ owner: u, x: p.x, z: p.z, life, power, style, tick: 0.5 });
}
function updateFields(s: CombatState, dt: number) {
  s.fields = s.fields.filter((f) => {
    f.life -= dt;
    f.tick -= dt;
    if (f.tick <= 0) {
      f.tick += 0.5;
      for (const t of s.units.filter((v) => v.alive && Math.hypot(v.x - f.x, v.z - f.z) <= 2.42)) {
        if (t.team === f.owner.team) {
          if (f.style !== 'tide' && f.style !== 'forest') healUnit(s, t, f.power * 0.5);
        } else if (f.style === 'tide' || f.style === 'spirit')
          dealDamage(
            s,
            f.owner,
            t,
            (f.power + (f.style === 'tide' ? (t.maxHp - t.hp) * 0.08 : 0)) * 0.5,
            'magic',
          );
        else if (f.style !== 'forest') {
          t.slowTimer = 0.68;
          t.slowRate = f.style === 'hearth' ? 0.25 : 0.3;
        }
      }
    }
    return f.life > 0;
  });
  for (const team of ['player', 'enemy'] as const) {
    if (Math.floor(s.elapsed / 5) > Math.floor((s.elapsed - dt) / 5)) {
      const shooter = s.units.find((u) => u.team === team && u.alive && own(s, u, 'co_loa') === 4);
      if (shooter) {
        const enemies = s.units
          .filter((e) => e.alive && e.team !== team)
          .sort((a, b) => (b.markUntil ?? 0) - (a.markUntil ?? 0));
        for (const e of enemies)
          if (e.row === enemies[0].row) {
            dealDamage(s, shooter, e, 340, 'physical');
            s.vfx.push({
              id: nextId('vfx'),
              kind: 'projectile',
              shooter: shooter.uid,
              x: shooter.x,
              z: shooter.z,
              x2: e.x,
              z2: e.z,
              color: '#ffe990',
              age: 0,
              duration: 0.34,
            });
          }
      }
    }
    const duo = s.units.find((u) => u.team === team && u.heroId === 'son_tinh' && core(s, u, 12));
    if (duo)
      for (const rock of s.obstacles.filter((o) => o.team === team && !o.broken)) {
        if (
          s.zones.some((z) => z.kind === 'flood_wave' && z.team === team && Math.abs(rock.z - z.z) < 1.9)
        ) {
          rock.broken = true;
          rock.life = 0.12;
          const hit = s.units.filter(
            (e) => e.alive && e.team !== team && Math.hypot(e.x - rock.x, e.z - rock.z) < 2.8,
          );
          for (const e of hit) {
            dealDamage(s, duo, e, 200 / hit.length, 'magic');
            e.slowTimer = 3;
            e.slowRate = 0.3;
          }
          s.vfx.push({
            id: nextId('vfx'),
            kind: 'mountain_slam',
            color: '#c8ffff',
            x: rock.x,
            z: rock.z,
            radius: 2.7,
            age: 0,
            duration: 0.78,
          });
        }
      }
  }
}
function castSkill(
  state: CombatState,
  unit: CombatUnit,
  target: CombatUnit,
  onSfx?: (s: SoundEffect, hero?: HeroId, x?: number) => void,
) {
  const def = HERO_MAP[unit.heroId];
  const starIdx = unit.star - 1;
  const support = own(state, unit, 'tro_chien');
  const apScale = (unit.ap / 100) * (support === 4 ? 1.55 : support ? 1.25 : 1);
  unit.mana = 0;
  unit.shardMana = 0;
  unit.castAnim = CAST_SECONDS;
  unit.castLockTimer = 0.3;

  const allies = state.units.filter((u) => u.alive && u.team === unit.team);
  const enemies = state.units.filter((u) => u.alive && u.team !== unit.team);

  if (unit.bell) {
    const low = [...allies].sort((a, b) => a.hp - b.hp)[0];
    low.mana = Math.min(low.maxMana, low.mana + 20);
  }
  const power = def.skill.values[starIdx] * apScale;
  const weak = [...allies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
  const area = (u: CombatUnit) => enemies.filter((e) => hexDistance(u, e) <= 1);
  const hub = [...enemies].sort((a, b) => area(b).length - area(a).length)[0];
  const focal = [
    'tao_quan',
    'kim_quy',
    'da_trang',
    'chan_tinh',
    'mau_thuong_thien',
    'au_co',
    'chu_teu',
    'banh_chung_banh_giay',
    'chang_ngoc_may_man',
    'nghe_da',
    'ga_chin_cua',
    'ho_phap',
    'bach_ke_tinh',
    'ky_lan',
  ].includes(unit.heroId)
    ? unit
    : [
          'ca_ong',
          'tien_dung',
          'mau_thoai',
          'chu_dong_tu',
          'tam',
          'co_tien_oc',
          'ong_but',
          'chu_cuoi',
          'ong_to_ba_nguyet',
          'chuc_nu',
        ].includes(unit.heroId)
      ? weak
      : [
            'mai_an_tiem',
            'lieu_hanh',
            'long_vuong',
            'coc_kien_troi',
            'phap_van',
            'ngua_chin_hong_mao',
            'trau_vang_ho_tay',
            'chim_lac',
            'than_tru_troi',
          ].includes(unit.heroId)
        ? hub
        : target;
  const accent = {
    id: nextId('vfx'),
    kind: 'signature' as const,
    shooter: unit.uid,
    star: unit.star,
    hero: unit.heroId,
    x: focal.x,
    z: focal.z,
    color: def.accentColor,
    age: 0,
    duration: def.cost >= 4 ? 1.16 : def.cost <= 2 ? 0.97 : 0.8,
  };
  state.vfx.push(accent);
  if (def.cost === 5 && unit.star === 3) {
    unit.casts = (unit.casts ?? 0) + 1;
    state.finale = {
      caster: unit.uid,
      age: 0,
      struck: false,
      targets: enemies.map(({ x, z }) => ({ x, z })),
    };
    unit.meleeRecoil = undefined;
    unit.attackAnim = 0;
    state.screenShake = 0;
    state.vfx = [accent];
    state.floats = [];
    onSfx?.('buff');
    accent.x = 0;
    accent.z = 0;
    accent.duration = 1.14;
    addLog(state, def.name + ' ★★★ · ' + def.skill.name, '#ffda69');
    return;
  }
  function center(at: { x: number; z: number }) {
    accent.x = at.x;
    accent.z = at.z;
  }
  unit.casts = (unit.casts ?? 0) + 1;
  if (own(state, unit, 'tro_chien') === 4) weak.mana = Math.min(weak.maxMana, weak.mana + 30);
  if (own(state, unit, 'tu_phu') === 4) for (const a of allies) a.immune = state.elapsed + 1;
  if (own(state, unit, 'tu_bat_tu') === 4) pulse(state, unit, target, 74, 4, 'spirit');
  if (has(unit, 'tu_bat_tu') && core(state, unit, 14) && unit.casts === 1)
    for (const e of area(target)) {
      e.shield = 0;
      e.slowTimer = 2;
      e.slowRate = 0.3;
    }
  if (own(state, unit, 'thuy_cung') === 4)
    for (const e of area(target)) {
      e.slowTimer = 2.5; e.wet=state.elapsed+4;
      e.slowRate = 0.7;
      dealDamage(state, unit, e, 210 * apScale, 'magic');
    }
  if (own(state, unit, 'thuat_si') === 4 && unit.heroId !== 'mau_thoai')
    for (const e of area(focal)) e.shred = true;
  const near = (u:CombatUnit,n=1)=>enemies.filter(e=>e.alive && hexDistance(u,e)<=n);
  const friends = (n=2)=>allies.filter(a=>hexDistance(a,unit)<=n);
  const low = [...enemies].sort((a,b)=>a.hp-b.hp)[0];
  const strong = [...enemies].sort((a,b)=>b.ad-a.ad)[0];
  const speed=(u:CombatUnit,f:number,t=3)=>{u.asBuffTimer=t;u.asBuffAmount=f};
  const hit=(e:CombatUnit,m=1,physical=false)=>dealDamage(state,unit,e,power*m,physical?'physical':'magic');
  const fear=(e:CombatUnit,t:number)=>{
    e.stunTimer=Math.max(e.stunTimer,t*((e.scared??0)>state.elapsed?.5:1));
    e.scared=state.elapsed+5;knockbackUnit(state,e,unit.x,unit.z);
  };
  const swap=(a:CombatUnit,b:CombatUnit)=>{
    const {row,col}=a;
    startDash(a,b.row,b.col,.3,.52);startDash(b,row,col,.3,.52);
  };
  const taunt=(sec:number)=>{for(const e of near(unit,2)){e.taunt=unit.uid;e.tauntEnd=state.elapsed+sec}};
  const duration=1+.5*starIdx;
  const pushFx=(kind:CombatState['vfx'][number]['kind'],color:string,x:number,z:number,opt?:Partial<CombatState['vfx'][number]>)=>{
    state.vfx.push({id:nextId('vfx'),kind,color,x,z,age:0,duration:0.55,...opt});
  };
  switch (unit.heroId) {
    case 'doc_cuoc': {
      if (unit.half === 'thuy') {
        // Lướt Bè: lướt tới đồng minh thấp máu nhất, khiên cho đồng minh và
        // 50% cho bản thân (khiên lấy max, không cộng dồn vô hạn), đẩy lùi +
        // làm chậm 30% địch xung quanh, gây sát thương, hồi máu 1 lần/mục tiêu.
        const ally = [...allies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] ?? unit;
        center(ally);
        if (ally !== unit) leap(state, unit, ally.row, ally.col);
        const shield = [380, 560, 900][starIdx] * apScale;
        applyShield(state, ally, shield, 4);
        if (ally !== unit) applyShield(state, unit, shield * 0.5, 4);
        const heal = [120, 180, 300][starIdx] * apScale;
        healUnit(state, ally, heal);
        if (ally !== unit) healUnit(state, unit, heal);
        pushFx('wave_tether', '#2fbfae', unit.x, unit.z, { x2: ally.x, z2: ally.z, duration: 0.5 });
        pushFx('stun_ring', '#7fe7dc', ally.x, ally.z, { radius: 1.9, duration: 0.55 });
        for (const e of enemies) {
          if (hexDistance(e, ally) > 1) continue;
          knockbackUnit(state, e, ally.x, ally.z);
          e.slowTimer = Math.max(e.slowTimer, 2);
          e.slowRate = Math.max(e.slowRate ?? 0, 0.3);
          hit(e, [220, 330, 550][starIdx] / def.skill.values[starIdx]);
        }
        addLog(state, 'Độc Cước Lướt Bè dựng khiên giữ carry', '#2fbfae');
      } else {
        // Trụ Bờ: khiên lớn, giảm 25% sát thương nhận và che sau lưng trong
        // lúc trụ, khiêu khích địch trong 2 ô; hết trụ sóng đất (stepCombat).
        center(unit);
        applyShield(state, unit, power, 4);
        unit.stanceUntil = state.elapsed + 4;
        unit.stancePower = [180, 270, 450][starIdx] * apScale;
        taunt(2);
        pushFx('stun_ring', '#e8a33d', unit.x, unit.z, { radius: 2.4, duration: 0.6 });
        pushFx('sand_burst', '#c98a4b', unit.x, unit.z, { radius: 1.6, duration: 0.5 });
        addLog(state, 'Độc Cước Trụ Bờ giữ tuyến trước', '#e8a33d');
      }
      break;
    }
    case 'ong_ba_bi': {
      const victim=near(unit,2).sort((a,b)=>a.hp-b.hp)[0]??target;
      center(victim);
      pushFx('wave_tether','#d65a31',victim.x,victim.z,{x2:unit.x,z2:unit.z,duration:0.48});
      pushFx('stun_ring','#ffb84d',victim.x,victim.z,{radius:1.1,duration:0.45});
      leap(state,victim,unit.row,unit.col);fear(victim,duration);hit(victim);
      addLog(state,def.name+' bỏ bao '+HERO_MAP[victim.heroId].name, '#eb8652');break;
    }
    case 'so_dua': {
      const line=[...enemies].sort((a,b)=>hexDistance(a,unit)-hexDistance(b,unit)).slice(0,3);
      let prevX=unit.x, prevZ=unit.z;
      line.forEach((e,i)=>{
        pushFx('fire_dash','#76c442',prevX,prevZ,{x2:e.x,z2:e.z,duration:0.42});
        pushFx('sand_burst','#e0a954',e.x,e.z,{radius:1.05,duration:0.4});
        prevX=e.x;prevZ=e.z;
        hit(e,1-i*.23,true);center(e);
      });
      const end=line[line.length-1];leap(state,unit,end.row,end.col);
      addLog(state,def.name+' lăn nảy qua '+line.length+' mục tiêu', '#76c442');break;
    }
    case 'chu_teu':
      center(unit);taunt(duration+.5);unit.dodge=duration+.5;
      pushFx('stun_ring','#e63a2e',unit.x,unit.z,{radius:2.2,duration:0.55});
      pushFx('surf_splash','#62f5df',unit.x,unit.z,{x2:target.x,z2:target.z,duration:0.48});
      for(const e of near(unit,2)){e.slowRate=.25;e.slowTimer=duration+.5}
      addLog(state,def.name+' té nước khiêu khích!', '#62f5df');break;
    case 'banh_chung_banh_giay':
      center(unit);
      pushFx('lotus_pulse','#5ec942',unit.x,unit.z,{radius:2.4,duration:0.6});
      for (const a of allies){
        speed(a,[.1,.15,.25][starIdx]);
        if((a.row-unit.row)*(unit.team==='player'?1:-1)>0){
          a.wall=state.elapsed+3;
          pushFx('shield_dome','#fff2a6',a.x,a.z,{radius:0.85,duration:0.55});
        }
      }
      addLog(state,def.name+' dựng chắn & tăng tốc đánh!', '#f0c54d');break;
    case 'chang_ngoc_may_man':
      center(unit);unit.dodge=0.55+0.15*starIdx;
      pushFx('hit_spark','#ffd242',unit.x,unit.z,{radius:0.9,duration:0.45});
      addFloat(state,'Vấp ngã!','#ffe57f',unit.x,unit.z);
      if(!unit.tripped && Math.random()<.28){
        unit.fortune=Math.min(1,(unit.fortune??0)+1);
        addFloat(state,'Lộc nhỏ!','#ffde59',unit.x,unit.z);
      }
      addLog(state,def.name+' vấp ngã né đòn!', '#f0c54d');break;
    case 'thang_bom':
      center(strong);speed(unit,Math.min(.55,.2+strong.asBuffAmount));
      pushFx('sand_burst','#7ec946',unit.x,unit.z,{radius:1.4,duration:0.45});
      pushFx('wave_tether','#ffde66',strong.x,strong.z,{x2:unit.x,z2:unit.z,duration:0.48});
      addFloat(state,'Đổi buff!','#b7ff75',strong.x,strong.z);
      strong.asBuffTimer=0;strong.dmgBuffTimer=0;strong.slowRate=.35;strong.slowTimer=3;
      addLog(state,def.name+' quạt mo đổi buff '+HERO_MAP[strong.heroId].name, '#8ee05e');break;
    case 'co_tien_oc':
      unit.hiddenUntil=state.elapsed+2;unit.dodge=2;center(weak);healUnit(state,weak,power);
      pushFx('lotus_pulse','#e8a845',unit.x,unit.z,{radius:1.3,duration:0.55});
      pushFx('wave_tether','#ffe88a',unit.x,unit.z,{x2:weak.x,z2:weak.z,duration:0.52});
      addLog(state,def.name+' chui vỏ hồi máu '+HERO_MAP[weak.heroId].name, '#f7d06b');break;
    case 'cay_tre_tram_dot':{
      const dx=target.x-unit.x,dz=target.z-unit.z;
      let hitCount=0, farX=target.x, farZ=target.z, maxD=0;
      for(const e of enemies){
        const x=e.x-unit.x,z=e.z-unit.z;
        if(x*dx+z*dz>0 && Math.abs(x*dz-z*dx)<.8*Math.hypot(dx,dz)){
          e.stunTimer=duration+.5;hit(e);hitCount++;
          pushFx('stun_ring','#ffe066',e.x,e.z,{radius:1.05,duration:0.5});
          const d=Math.hypot(x,z);if(d>maxD){maxD=d;farX=e.x;farZ=e.z;}
        }
      }
      pushFx('bamboo_line','#5d9e32',unit.x,unit.z,{x2:farX,z2:farZ,duration:0.65});
      if(hitCount)addLog(state,def.name+' Khắc Nhập trói '+hitCount+' địch', '#7ed9b2');
      break;
    }
    case 'coc_kien_troi':
    case 'phap_van': {
      center(hub);const cloud=unit.heroId==='phap_van';
      const rain=near(hub,cloud?3:2).sort((a,b)=>a.hp-b.hp);
      pushFx('lotus_pulse',cloud?'#4ea8ff':'#3899ff',hub.x,hub.z,{radius:cloud?3.1:2.2,duration:0.75});
      for(const e of rain){e.wet=state.elapsed+5;if(cloud){e.mist=state.elapsed+5;hit(e,.55)}}
      if(cloud){
        for(const a of allies)if(hexDistance(a,hub)<=3){
          a.mana=Math.min(a.maxMana,a.mana+15);
          pushFx('hit_spark','#b5ffff',a.x,a.z,{radius:0.7,duration:0.4});
        }
        addLog(state,def.name+' gọi mưa mây làm ướt '+rain.length+' địch', '#78b4ff');
      } else if(rain[0]){
        pushFx('lightning_arc','#ffe46b',hub.x,hub.z,{x2:rain[0].x,z2:rain[0].z,duration:0.45});
        hit(rain[0]);
        addLog(state,def.name+' kêu mưa đánh sấm!', '#78b4ff');
      }
      break;
    }
    case 'nghe_da':
      center(unit);unit.anchor=state.elapsed+4;unit.guardRate=[.12,.18,.28][starIdx];
      pushFx('mountain_slam','#7d9e66',unit.x,unit.z,{radius:2.3,duration:0.65});
      pushFx('shield_dome','#ffd04d',unit.x,unit.z,{radius:1.15,duration:0.7});
      addLog(state,def.name+' Trấn Cửa Đình (-'+Math.round(unit.guardRate*100)+'% ST)', '#7ed9b2');break;
    case 'ngua_chin_hong_mao':
      center(hub);
      pushFx('fire_dash','#ff4b1a',unit.x,unit.z,{x2:hub.x,z2:hub.z,duration:0.55});
      leap(state,unit,hub.row,hub.col);unit.charge=true;
      state.zones.push({
        id:nextId('zone'),kind:'fire_trail',team:unit.team,owner:unit,
        x:hub.x,z:hub.z,radius:1.85,life:3.0,maxLife:3.0,tickTimer:0.4,
        damagePerSec:power/3,shieldDrainPerSec:0,
      });
      for(const e of near(hub,2)){e.burning={until:state.elapsed+3,source:unit,dps:power/3,tick:state.elapsed+.5}}
      addLog(state,def.name+' để lại vòng lửa hồng!', '#ff6a26');break;
    case 'ong_but':
      center(weak);
      pushFx('fire_dash','#ffd452',unit.x,unit.z,{x2:weak.x,z2:weak.z,duration:0.42});
      leap(state,unit,weak.row,weak.col);
      weak.stunTimer=weak.knockupTimer=weak.slowTimer=weak.charm=0;weak.mana=Math.min(weak.maxMana,weak.mana+20);
      pushFx('lotus_pulse','#d4fff5',weak.x,weak.z,{radius:1.5,duration:0.6});
      pushFx('shield_dome','#ffd452',weak.x,weak.z,{radius:0.95,duration:0.55});
      applyShield(state,weak,power,4);
      addLog(state,def.name+' hiện thân cứu '+HERO_MAP[weak.heroId].name, '#ffd452');break;
    case 'than_tai':
      for(const a of friends()){applyShield(state,a,power,3);pushFx('shield_dome','#ffcf48',a.x,a.z,{radius:0.85,duration:0.55});}
      pushFx('sword_pass','#ffcf48',unit.x,unit.z,{x2:target.x,z2:target.z,duration:0.45});
      pushFx('stun_ring','#ffe55c',target.x,target.z,{radius:1.0,duration:0.45});
      target.stunTimer=1;
      if(Math.random()<.5){unit.fortune=1;addFloat(state,'+Lộc vàng!','#ffe052',unit.x,unit.z);}
      addLog(state,def.name+' rải lộc vàng!', '#f0c54d');break;
    case 'chu_cuoi':
      center(weak);pulse(state,unit,weak,power*.55,5,'marsh');
      pushFx('lotus_pulse','#45c768',weak.x,weak.z,{radius:2.2,duration:0.7});
      unit.tree={row:weak.row,col:weak.col,until:state.elapsed+5};
      addLog(state,def.name+' trồng Mầm Đa gần '+HERO_MAP[weak.heroId].name, '#7ed9b2');break;
    case 'ong_to_ba_nguyet': {
      const partner=allies.filter(a=>a!==weak).sort((a,b)=>b.hp-a.hp)[0];center(weak);
      if(partner){
        for(const a of [weak,partner]){a.link=a===weak?partner:weak;a.linkEnd=state.elapsed+4}
        pushFx('red_thread','#ff2e63',weak.x,weak.z,{x2:partner.x,z2:partner.z,duration:0.7});
      }
      applyShield(state,weak,power,4);
      addLog(state,def.name+' se chỉ đỏ kết duyên!', '#ef82b1');break;
    }
    case 'ca_chep_hoa_rong':
      pushFx('surf_splash','#f0a61c',unit.x,unit.z,{x2:target.x,z2:target.z,duration:0.48});
      pushFx('hit_spark','#45fff2',target.x,target.z,{radius:1.0,duration:0.42});
      hit(target,1,true);
      addLog(state,def.name+(unit.transformed?' phun sóng Rồng!':' quẫy vảy vàng!'), '#f0c54d');break;
    case 'chim_than_an_khe':
      unit.prey=target.uid;
      pushFx('sword_pass','#ffdc4f',unit.x,unit.z,{x2:target.x,z2:target.z,duration:0.42});
      pushFx('stun_ring','#24b87e',target.x,target.z,{radius:1.15,duration:0.55});
      addFloat(state,'Đánh dấu!','#ffd859',target.x,target.z);
      hit(target,.85,true);
      addLog(state,def.name+' đánh dấu Túi Ba Gang!', '#f0c54d');break;
    case 'ma_da':{
      const e=[...enemies].sort((a,b)=>hexDistance(unit,b)-hexDistance(unit,a))[0];center(e);
      pushFx('wave_tether','#148ea8',e.x,e.z,{x2:unit.x,z2:unit.z,duration:0.58});
      pushFx('surf_splash','#a0f5ff',e.x,e.z,{x2:unit.x,z2:unit.z,duration:0.52});
      if((e.shift??0)<=state.elapsed)leap(state,e,unit.row,unit.col);
      e.shift=state.elapsed+4;e.mana=Math.max(0,e.mana-30);e.slowTimer=3;e.slowRate=.4;hit(e);
      addLog(state,def.name+' kéo '+HERO_MAP[e.heroId].name+' xuống sông!', '#70e0f0');break;
    }
    case 'ga_chin_cua':{
      const circle=near(unit);center(unit);
      pushFx('stun_ring','#e63a24',unit.x,unit.z,{radius:1.8,duration:0.48});
      circle.forEach(e=>{hit(e,1,true);pushFx('hit_spark','#38e8d8',e.x,e.z,{radius:0.8,duration:0.35});});
      speed(unit,.12*circle.length);
      addLog(state,def.name+' Chín Cựa chém vòng ('+circle.length+' địch)', '#eb8652');break;
    }
    case 'chuc_nu':{
      const partner=allies.filter(a=>a!==weak).sort((a,b)=>b.hp-a.hp)[0];
      center(weak);applyShield(state,weak,power,4);
      pushFx('shield_dome','#f55cb5',weak.x,weak.z,{radius:0.95,duration:0.55});
      if(partner){
        pushFx('red_thread','#9ee6ff',weak.x,weak.z,{x2:partner.x,z2:partner.z,duration:0.68});
        pushFx('shield_dome','#9ee6ff',partner.x,partner.z,{radius:0.95,duration:0.55});
        swap(weak,partner);applyShield(state,partner,power,4);
      }
      addLog(state,def.name+' bắc Cầu Ô Thước!', '#ef82b1');break;
    }
    case 'phap_loi':{
      const wetTarget=enemies.filter(e=>(e.wet??0)>state.elapsed).sort((a,b)=>a.hp-b.hp)[0];
      const e=wetTarget??low;
      center(e);
      pushFx('lightning_arc','#a855ff',unit.x,unit.z,{x2:e.x,z2:e.z,duration:0.55});
      if(wetTarget)addFloat(state,'Sét x Ướt!','#ffe96b',e.x,e.z);
      hit(e);
      const chains=near(e,2).filter(a=>a!==e).slice(0,own(state,unit,'tu_phap')===3?3:2);
      let chainFrom=e;
      for(const a of chains){
        pushFx('lightning_arc','#d099ff',chainFrom.x,chainFrom.z,{x2:a.x,z2:a.z,duration:0.5});
        hit(a,.45);
        chainFrom=a;
      }
      state.screenShake=Math.max(state.screenShake,0.22);
      addLog(state,def.name+' giáng sét lan '+chains.length+' mục tiêu!', '#a878ff');break;
    }
    case 'ho_phap':
      center(unit);taunt(3);unit.immune=state.elapsed+3;
      pushFx('mountain_slam','#d92626',unit.x,unit.z,{radius:2.2,duration:0.6});
      pushFx('shield_dome','#ffd242',unit.x,unit.z,{radius:1.2,duration:0.65});
      addLog(state,def.name+' trấn cổng chùa (miễn khống chế)!', '#ffcf48');break;
    case 'trau_vang_ho_tay':
      center(hub);
      pushFx('fire_dash','#f0ad1c',unit.x,unit.z,{x2:hub.x,z2:hub.z,duration:0.5});
      for(const e of near(hub,2)){
        pushFx('surf_splash','#45e6ff',unit.x,unit.z,{x2:e.x,z2:e.z,duration:0.46});
        knockbackUnit(state,e,unit.x,unit.z);hit(e,.8,true);
      }
      leap(state,unit,hub.row,hub.col);
      state.screenShake=Math.max(state.screenShake,0.2);
      addLog(state,def.name+' lao sóng Hồ Tây!', '#f0c54d');break;
    case 'hon_truong_ba':
      center(strong);
      pushFx('wave_tether','#8642ff',unit.x,unit.z,{x2:strong.x,z2:strong.z,duration:0.6});
      pushFx('shield_dome','#78ffe8',unit.x,unit.z,{radius:0.9,duration:0.5});
      if((strong.shift??0)<=state.elapsed)swap(unit,strong);
      strong.shift=state.elapsed+4;unit.borrow=strong.ad*.3;unit.borrowEnd=state.elapsed+4;
      strong.borrow=-unit.borrow;strong.borrowEnd=unit.borrowEnd;hit(strong,.7);
      addLog(state,def.name+' hoán hồn với '+HERO_MAP[strong.heroId].name, '#c29cff');break;
    case 'bach_ke_tinh':
      center(unit);
      pushFx('stun_ring','#fff7dc',unit.x,unit.z,{radius:2.4,duration:0.58});
      pushFx('lotus_pulse','#ff9d2e',unit.x,unit.z,{radius:2.6,duration:0.62});
      for(const e of near(unit,2)){fear(e,duration);e.blind=state.elapsed+2;hit(e,.55)}
      for(const a of allies){a.immune=state.elapsed+2;speed(a,.24)}
      addLog(state,def.name+' gáy tan bóng đêm!', '#ffd478');break;
    case 'chim_lac':
      center(hub);unit.hiddenUntil=state.elapsed+2;unit.dodge=2;
      pushFx('boulder_telegraph','#d99a26',hub.x,hub.z,{radius:2.4,duration:0.45});
      pushFx('feather_rain','#ffdf66',hub.x,hub.z,{radius:2.5,power:8,duration:0.95});
      for(const a of allies)speed(a,.35,2);near(hub,2).forEach(e=>hit(e,1,true));
      addLog(state,def.name+' thả mưa lông vũ Trống Đồng!', '#ffcf48');break;
    case 'diem_vuong':
      center(low);low.doom={source:unit,at:state.elapsed+1.8,power};
      pushFx('stun_ring','#c92638',low.x,low.z,{radius:1.4,duration:0.6});
      addFloat(state,'Sổ Sinh Tử!','#ff8896',low.x,low.z);
      addLog(state,def.name+' ghi tên '+HERO_MAP[low.heroId].name+' vào Sổ Sinh Tử!', '#c29cff');break;
    case 'ky_lan':
      center(unit);unit.lucky=true;
      pushFx('lotus_pulse','#22d99a',unit.x,unit.z,{radius:2.8,duration:0.78});
      addFloat(state,'Giáng phúc!','#ffe575',unit.x,unit.z);
      for(const a of friends()){
        healUnit(state,a,power*.42);applyShield(state,a,power*.6,4);
        pushFx('shield_dome','#ffda52',a.x,a.z,{radius:0.85,duration:0.55});
      }
      addLog(state,def.name+' giáng phúc tăng vận may!', '#f0c54d');break;
    case 'than_tru_troi':
      center(hub);
      state.obstacles.push({
        id:nextId('pillar'),pillar:true,team:unit.team,
        row:hub.row,col:hub.col,x:hub.x,z:hub.z,life:4.0,maxLife:4.0,
      });
      pushFx('mountain_slam','#d9a441',hub.x,hub.z,{radius:2.6,duration:0.7});
      for(const e of near(hub,2)){e.knockupTimer=e.stunTimer=1.6;hit(e)}
      for(const a of allies)if(hexDistance(a,hub)<=3){speed(a,.4,4);if(!a.reach)a.range++;a.reach=state.elapsed+4}
      state.screenShake=Math.max(state.screenShake,0.34);
      addLog(state,def.name+' dựng Cột Chống Trời!', '#7ed9b2');break;
    case 'tao_quan':
      pulse(state, unit, unit, power, 4, 'hearth');
      break;
    case 'tho_dia': {
      const ally = allies
        .filter((a) => a !== unit && a.mana < a.maxMana && a.heroId !== 'thach_sanh')
        .sort((a, b) => b.ad * b.baseAs - a.ad * a.baseAs)[0];
      if (ally) center(ally);
      if (ally) ally.mana = Math.min(ally.maxMana, ally.mana + def.skill.values[starIdx]);
      unit.castLockTimer = 0.5;
      unit.rest = unit.casts >= 3 ? Infinity : state.elapsed + 7;
      break;
    }
    case 'my_chau':
      center(enemies.reduce((best, e) => (e.ad > best.ad ? e : best)));
      for (const e of enemies
        .slice()
        .sort((a, b) => b.ad - a.ad)
        .slice(0, 3)) {
        if (unit.carryCore === 23) carryShot(state, unit, unit, e, contact(unit.heroId));
        e.mark = def.skill.values[starIdx] / 100;
        e.markUntil = state.elapsed + 5;
      }
      break;
    case 'chu_dong_tu':
      pulse(state, unit, weak, power, 5, 'marsh');
      break;
    case 'tien_dung':
      if (weak.shield <= power) {
        applyShield(state, weak, power, 4);
        weak.silk = power * 0.6;
      }
      break;
    case 'an_duong_vuong': {
      const marked = [...enemies].sort((a, b) => (b.markUntil ?? 0) - (a.markUntil ?? 0))[0];
      const row = (marked.markUntil ?? 0) > state.elapsed ? marked.row : target.row;
      if (row === marked.row) center(marked);
      for (const e of enemies.filter((e) => e.row === row)) {
        dealDamage(state, unit, e, power * (unit.moved ? 1 : 1.25), 'physical', onSfx);
        state.vfx.push({
          id: nextId('vfx'),
          kind: 'projectile',
          shooter: unit.uid,
          color: '#ffdd68',
          x: unit.x,
          z: unit.z,
          x2: e.x,
          z2: e.z,
          age: -contact(unit.heroId),
          duration: 0.31,
        });
      }
      break;
    }
    case 'cao_lo': {
      const spot = findNearestValidTile(
        unit.team === 'player' ? 7 : 0,
        unit.col,
        (r, c) => isMountainAt(state, r, c) || isOccupiedByUnit(state, r, c),
      );
      if (spot && !allies.some((a) => a.tower === unit.uid)) {
        const tower = createUnit(
          nextId('tower'),
          unit.heroId,
          unit.star,
          unit.team,
          spot.row,
          spot.col,
          [],
        );
        const fort = core(state, unit, 8);
        tower.tower = unit.uid;
        tower.hp = tower.maxHp = power * (fort ? 0.75 : 1);
        tower.range = 15;
        tower.baseAs = fort ? 1.4 : 1;
        tower.ad = unit.ad * 0.75;
        if (unit.drum) {
          tower.hp *= 1.5;
          tower.maxHp = tower.hp;
          tower.ad *= 1.5;
        }
        center(tower);
        state.units.push(tower);
      }
      break;
    }
    case 'ha_ba': {
      const prey = [...enemies].sort((a, b) => b.ad * b.baseAs - a.ad * a.baseAs)[0];
      leap(
        state,
        unit,
        prey.row + (unit.team === 'player' ? -1 : 1) < 0
          ? 0
          : Math.min(7, prey.row + (unit.team === 'player' ? -1 : 1)),
        prey.col,
      );
      center(prey);
      prey.rent = state.elapsed + 4;
      dealDamage(state, unit, prey, power, 'physical', onSfx);
      break;
    }
    case 'mau_thoai':
      leap(state, weak, unit.team === 'player' ? 7 : 0, weak.col);
      healUnit(state, weak, power);
      break;
    case 'mau_thuong_ngan': {
      for (const e of enemies.filter((e) => e.row === target.row))
        dealDamage(state, unit, e, power, 'physical', onSfx);
      unit.grove = { x: unit.x, z: unit.z, until: state.elapsed + 6 };
      pulse(state, unit, unit, 0, 6, 'forest');
      break;
    }
    case 'long_vuong':
      pulse(state, unit, hub, power, 5, 'tide');
      break;
    case 'mau_thuong_thien':
      for (const a of allies) {
        a.asBuffTimer = 5;
        a.asBuffAmount = Math.max(a.asBuffAmount, def.skill.values[starIdx] / 100);
        a.immune = state.elapsed + 1.5;
        a.heaven = state.elapsed + 5;
      }
      break;
    case 'lieu_hanh':
      for (const e of area(hub)) dealDamage(state, unit, e, power, 'magic', onSfx);
      for (const a of allies) if (hexDistance(a, hub) <= 2) healUnit(state, a, power * 0.34);
      break;

    case 'tam': {
      unit.rest = state.elapsed + (unit.carryCore === 21 && unit.star === 3 ? 5 : 8);
      unit.dodge = 1.5 + starIdx * 0.5;
      const friend = allies.sort((a, b) => a.hp - b.hp)[0];
      center(friend);
      const vengeance = unit.carryCore === 21;
      friend.hp = Math.min(friend.maxHp, friend.hp + power * (vengeance ? 0.5 : 1));
      if (vengeance) {
        const foe = enemies.filter(e => e.alive).sort((a,b) => a.hp - b.hp)[0];
        if (foe) {
          carryShot(state, unit, friend, foe, contact(unit.heroId));
          dealDamage(state, unit, foe, [220,410,820][starIdx] * unit.ap / 100, 'magic');
        }
      }
      state.vfx.push({
        id: nextId('vfx'),
        kind: 'lotus_pulse',
        x: friend.x,
        z: friend.z,
        color: '#74ffc0',
        radius: 1.2,
        age: -contact(unit.heroId),
        duration: 0.63,
      });
      addLog(state, 'Tấm hóa chim Vàng Anh cứu ' + HERO_MAP[friend.heroId].name, def.accentColor);
      break;
    }
    case 'mai_an_tiem':
    case 'dai_bang':
    case 'chan_tinh':
    case 'ho_tinh':
    case 'ngu_tinh':
    case 'thuong_luong': {
      const id = unit.heroId,
        melon = id === 'mai_an_tiem',
        snake = id === 'thuong_luong';
      const crowd = (e: CombatUnit) => enemies.filter((f) => hexDistance(e, f) <= 1).length;
      const mark = melon
        ? [...enemies].sort((a, b) => crowd(b) - crowd(a))[0]
        : id === 'ngu_tinh'
          ? [...enemies].sort((a, b) => a.hp - b.hp)[0]
          : target;
      if (id !== 'chan_tinh') center(mark);
      unit.yaw = Math.atan2(mark.x - unit.x, mark.z - unit.z);
      if (id === 'ngu_tinh') {
        const dest = findNearestValidTile(
          mark.row,
          mark.col,
          (r, c) => isMountainAt(state, r, c) || isOccupiedByUnit(state, r, c, unit.uid),
        );
        if (dest) startDash(unit, dest.row, dest.col, 0.24, 0.42);
      }
      if (snake) applyShield(state, unit, [300, 450, 800][starIdx], 4);
      for (const foe of enemies) {
        const d = hexDistance(foe, mark);
        if (
          melon
            ? d > 2
            : id === 'chan_tinh'
              ? hexDistance(foe, unit) > 1
              : snake
                ? foe.row !== mark.row
                : foe !== mark
        )
          continue;
        dealDamage(
          state,
          unit,
          foe,
          power * (melon ? (unit.carryCore === 22 ? [1, 0.75, 0.15] : [1, 0.55, 0.1])[d] : 1),
          snake || id === 'ho_tinh' ? 'magic' : 'physical',
          onSfx,
          def.skill.name,
        );
        if (id === 'ngu_tinh' && !foe.alive) unit.hp += (unit.maxHp - unit.hp) * 0.3;
        if (id === 'ho_tinh') foe.charm = 1.5 + 0.5 * starIdx;
        if (id === 'dai_bang') {
          foe.knockupTimer = 0.6;
          foe.stunTimer = 0.6;
        }
        if (snake) {
          foe.slowTimer = 2;
          foe.slowRate = 0.4;
          const row = foe.row + (unit.team === 'enemy' ? 1 : -1);
          if (
            row >= 0 &&
            row < BOARD_ROWS &&
            !isMountainAt(state, row, foe.col) &&
            !isOccupiedByUnit(state, row, foe.col, foe.uid)
          )
            startDash(foe, row, foe.col, 0.24, 0.23);
        }
      }
      if (unit.carryCore === 22) {
        const next = enemies.filter(e => e.alive && hexDistance(e, mark) <= 2)
          .sort((a,b) => a.hp - b.hp)[0];
        if (next) {
          const extra = power * [0.3, 0.45, 0.65][starIdx];
          const delay = contact(unit.heroId);
          carryShot(state, unit, mark, next, delay);
          state.vfx.push({ id: nextId('vfx'), kind: 'lotus_pulse', x: next.x, z: next.z,
            radius: 1.2, color: '#bafa73', age: -delay - 0.324, duration: 0.35 });
          dealDamage(state, unit, next, extra, 'physical');
          for (const e of area(next).filter(e => e !== next && e.alive).slice(0,2))
            dealDamage(state, unit, e, extra / 2, 'physical');
        }
      }
      state.vfx.push({
        id: nextId('vfx'),
        kind: melon || id === 'ho_tinh' ? 'lotus_pulse' : 'sand_burst',
        x: mark.x,
        z: mark.z,
        color: def.accentColor,
        radius: melon ? 2 : 1,
        age: -contact(unit.heroId),
        duration: 0.46,
      });
      addLog(state, def.name + ' • ' + def.skill.name, def.accentColor);
      break;
    }
    case 'kim_quy': {
      state.zones.push({
        id: nextId('zone'),
        kind: 'kim_quy_pool',
        team: unit.team,
        x: unit.x,
        z: unit.z,
        radius: 1.9,
        life: 4.0,
        maxLife: 4.0,
        tickTimer: 0.25,
        damagePerSec: 0,
        shieldDrainPerSec: 0,
      });
      state.vfx.push({
        id: nextId('vfx'),
        kind: 'shield_dome',
        color: '#2da69b',
        x: unit.x,
        z: unit.z,
        radius: 1.7,
        age: 0,
        duration: 0.6,
      });
      addLog(state, 'Kim Quy trải Hồ Nước Cổ Loa (chậm 30%)', '#2da69b');
      onSfx?.('wave');
      break;
    }

    case 'da_trang': {
      const shieldAmt = def.skill.values[starIdx] * apScale;
      applyShield(state, unit, shieldAmt, 3.0);
      const others = allies
        .filter((a) => a.uid !== unit.uid)
        .sort((a, b) => worldDistance(a.x, a.z, unit.x, unit.z) - worldDistance(b.x, b.z, unit.x, unit.z));
      if (others[0]) {
        applyShield(state, others[0], shieldAmt, 3.0);
      }
      state.vfx.push({
        id: nextId('vfx'),
        kind: 'sand_burst',
        color: '#e6b85c',
        x: unit.x,
        z: unit.z,
        radius: 1.5,
        age: -contact(unit.heroId),
        duration: 0.5,
      });
      addLog(state, `Dã Tràng xúc cát tạo khiên ${Math.round(shieldAmt)}`, '#e0b35e');
      onSfx?.('shield');
      break;
    }

    case 'au_co': {
      const asBoost = unit.star === 3 ? 0.5 : unit.star === 2 ? 0.3 : 0.2;
      const healAmt = def.skill.values[starIdx] * apScale;
      for (const a of allies) {
        a.asBuffTimer = Math.max(a.asBuffTimer, 4.0);
        a.asBuffAmount = Math.max(a.asBuffAmount, asBoost);
        if (worldDistance(a.x, a.z, unit.x, unit.z) <= 3.6) {
          healUnit(state, a, healAmt);
        }
      }
      state.vfx.push({
        id: nextId('vfx'),
        kind: 'lotus_pulse',
        color: '#f7c948',
        x: unit.x,
        z: unit.z,
        radius: 4.5,
        age: 0,
        duration: 0.8,
      });
      addLog(state, `Âu Cơ: Bọc Trăm Trứng (+${Math.round(asBoost * 100)}% tốc đánh)!`, '#f2c14e');
      onSfx?.('buff');
      break;
    }

    case 'lac_long_quan': {
      const dmg = def.skill.values[starIdx] * apScale;
      // Pick mid-line enemy
      const destTile = findNearestValidTile(
        target.row,
        target.col,
        (r, c) => isMountainAt(state, r, c) || isOccupiedByUnit(state, r, c, unit.uid),
      );
      const sx = unit.x;
      const sz = unit.z;
      if (destTile) {
        startDash(unit, destTile.row, destTile.col, 0.35, 1.0);
      }
      const lx = unit.dashEndX;
      const lz = unit.dashEndZ;
      if (destTile) center({ x: lx, z: lz });
      state.vfx.push({
        id: nextId('vfx'),
        kind: 'surf_splash',
        color: '#2dd4bf',
        x: sx,
        z: sz,
        x2: lx,
        z2: lz,
        radius: 1.9,
        age: 0,
        duration: 0.65,
      });
      let totalDealt = 0;
      for (const e of enemies) {
        if (worldDistance(e.x, e.z, lx, lz) <= 2.35) {
          totalDealt += dealDamage(state, unit, e, dmg, 'magic', onSfx);
        }
      }
      if (totalDealt > 0) {
        applyShield(state, unit, totalDealt * 0.4, 3.5);
      }
      state.screenShake = Math.max(state.screenShake, 0.2);
      addLog(state, `Lạc Long Quân lướt sóng gây ${totalDealt} phép!`, '#2dc6c6');
      onSfx?.('wave');
      break;
    }

    case 'trong_thuy': {
      const bonus = def.skill.values[starIdx];
      const baseSkill = 130 * STAR_MULTIPLIERS[unit.star];
      const hadShield = target.shield > 0;
      if (hadShield) {
        const broken = target.shield;
        target.shield = 0;
        target.sonThuyShieldActive = false;
        state.vfx.push({
          id: nextId('vfx'),
          kind: 'shield_shatter',
          color: '#ff5c42',
          x: target.x,
          z: target.z,
          radius: 1.35,
          age: 0,
          duration: 0.6,
        });
        dealDamage(
          state,
          unit,
          target,
          baseSkill + bonus,
          'physical',
          onSfx,
          `PHÁ KHIÊN -${Math.round(broken)}!`,
        );
        state.screenShake = Math.max(state.screenShake, 0.3);
        state.hitStop = 0.05;
        addLog(
          state,
          `Trọng Thủy chẻ vỡ ${Math.round(broken)} khiên của ${HERO_MAP[target.heroId].name}!`,
          '#ff6b4a',
        );
        onSfx?.('shatter');
      } else {
        dealDamage(state, unit, target, baseSkill, 'physical', onSfx);
        state.vfx.push({
          id: nextId('vfx'),
          kind: 'hit_spark',
          color: '#e65b45',
          x: target.x,
          z: target.z,
          radius: 0.9,
          age: 0,
          duration: 0.35,
        });
        onSfx?.('attack');
      }
      break;
    }

    case 'tinh_ve': {
      // Pick densest enemy cluster
      let bestCenter = target;
      let bestCount = -1;
      for (const e of enemies) {
        const cnt = enemies.filter((o) => worldDistance(o.x, o.z, e.x, e.z) <= 2.3).length;
        if (cnt > bestCount) {
          bestCount = cnt;
          bestCenter = e;
        }
      }
      const totalDmg =
        def.skill.values[starIdx] *
        apScale *
        (1 + 0.12 * unit.pebbles) *
        (core(state, unit, 7) && unit.casts === 1 ? 0.75 : 1);
      center(bestCenter);
      const delay = contact('tinh_ve');
      unit.pendingBoulder = {
        x: bestCenter.x,
        z: bestCenter.z,
        timer: delay,
        totalDelay: delay,
        radius: 2.05,
        damage: totalDmg,
        pebbles: unit.pebbles,
      };
      state.vfx.push({
        id: nextId('vfx'),
        kind: 'boulder_telegraph',
        color: '#f28b50',
        x: bestCenter.x,
        z: bestCenter.z,
        radius: 2.05,
        age: 0,
        duration: delay,
      });
      addLog(state, `Tinh Vệ thả bãi ${unit.pebbles} viên đá!`, '#f28b50');
      break;
    }

    case 'ca_ong': {
      // Pure rescue! NO damage!
      const lowest = [...allies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (!lowest) break;
      const sx = unit.x;
      const sz = unit.z;
      const spot = findNearestValidTile(
        lowest.row,
        lowest.col,
        (r, c) => isMountainAt(state, r, c) || isOccupiedByUnit(state, r, c, unit.uid),
      );
      if (spot && hexDistance(spot, unit) >= 1) {
        startDash(unit, spot.row, spot.col, 0.32, 0.85);
      }
      const shieldAmt = def.skill.values[starIdx] * apScale;
      applyShield(state, lowest, shieldAmt, 4.0, false);
      state.vfx.push({
        id: nextId('vfx'),
        kind: 'wave_tether',
        color: '#2dd4bf',
        x: sx,
        z: sz,
        x2: lowest.x,
        z2: lowest.z,
        radius: 1.5,
        age: 0,
        duration: 0.75,
      });
      // Push back enemies around saved ally
      for (const e of enemies) {
        if (worldDistance(e.x, e.z, lowest.x, lowest.z) <= 2.3) {
          knockbackUnit(state, e, lowest.x, lowest.z);
        }
      }
      addLog(
        state,
        `Cá Ông lướt cứu ${HERO_MAP[lowest.heroId].name} (+${Math.round(shieldAmt)} khiên)!`,
        '#2dd4bf',
      );
      onSfx?.('shield');
      break;
    }

    case 'thanh_giong': {
      // Jump OVER mountains straight to farthest enemy backline!
      const backline = enemies
        .filter((e) => !e.tower)
        .sort(
          (a, b) => worldDistance(b.x, b.z, unit.x, unit.z) - worldDistance(a.x, a.z, unit.x, unit.z),
        )[0];
      if (!backline) break;
      unit.yaw = Math.atan2(backline.x - unit.x, backline.z - unit.z);
      const sx = unit.x;
      const sz = unit.z;
      const dest = findNearestValidTile(
        backline.row,
        backline.col,
        (r, c) => isMountainAt(state, r, c) || isOccupiedByUnit(state, r, c, unit.uid),
      );
      if (dest) {
        startDash(unit, dest.row, dest.col, 0.42, 2.5); // High heroic leap over mountains!
      }
      const ex = unit.dashEndX;
      const ez = unit.dashEndZ;
      center(dest ? { x: ex, z: ez } : backline);
      state.vfx.push({
        id: nextId('vfx'),
        kind: 'fire_dash',
        color: '#f97316',
        x: sx,
        z: sz,
        x2: ex,
        z2: ez,
        radius: 1.4,
        age: 0,
        duration: 0.85,
      });
      // Drop fire trail zones along the path
      for (let i = 1; i <= 3; i++) {
        const t = i / 4;
        state.zones.push({
          id: nextId('zone'),
          kind: 'fire_trail',
          owner: unit,
          team: unit.team,
          x: sx + (ex - sx) * t,
          z: sz + (ez - sz) * t,
          radius: 1.05,
          life: 3.0,
          maxLife: 3.0,
          tickTimer: 0.25,
          damagePerSec: 75 * unit.star,
          shieldDrainPerSec: 0,
        });
      }
      // Burst damage & knock-up at landing!
      const dmg = def.skill.values[starIdx] * apScale;
      for (const e of enemies) {
        if (worldDistance(e.x, e.z, ex, ez) <= 2.1) {
          dealDamage(state, unit, e, dmg, 'magic', onSfx);
          e.knockupTimer = Math.max(e.knockupTimer, 1.1);
          e.stunTimer = Math.max(e.stunTimer, 1.1);
        }
      }
      state.screenShake = Math.max(state.screenShake, 0.35);
      addLog(state, 'Thánh Gióng cưỡi ngựa sắt nhảy núi phun lửa!', '#f97316');
      onSfx?.('fire_dash');
      break;
    }

    case 'son_tinh': {
      // Raise a real 3-hex mountain wall splitting the middle row!
      const midRow = unit.team === 'player' ? 3 : 4;
      const centerCol = Math.min(5, Math.max(1, target.col));
      const hexes = [
        { row: midRow, col: centerCol - 1 },
        { row: midRow, col: centerCol },
        { row: midRow, col: centerCol + 1 },
      ];
      const shieldAmt =
        def.skill.values[starIdx] *
        apScale *
        (allies.some((a) => a.heroId === 'thuy_tinh') && !core(state, unit, 12) ? 0.8 : 1);
      const [x, z] = oddRToWorld(midRow, centerCol);
      center({ x, z });
      const delay = contact('son_tinh');
      unit.pendingMountain = { timer: delay, totalDelay: delay, hexes, shieldAmt };
      for (const h of hexes) {
        const [hx, hz] = oddRToWorld(h.row, h.col);
        state.vfx.push({
          id: nextId('vfx'),
          kind: 'boulder_telegraph',
          color: '#6bb07c',
          x: hx,
          z: hz,
          radius: 0.8,
          age: 0,
          duration: delay,
        });
      }
      addLog(state, 'Sơn Tinh dựng dãy núi Tản Viên chắn sân!', '#6bb07c');
      break;
    }

    case 'thuy_tinh': {
      const dps =
        def.skill.values[starIdx] *
        apScale *
        (allies.some((a) => a.heroId === 'son_tinh') && !core(state, unit, 12) ? 0.8 : 1);
      const drainPerSec = unit.star === 3 ? 600 : unit.star === 2 ? 320 : 180;
      const startZ = unit.team === 'player' ? 3.5 : -3.5;
      const endZ = unit.team === 'player' ? -3.5 : 3.5;
      state.zones.push({
        id: nextId('zone'),
        kind: 'flood_wave',
        owner: unit,
        team: unit.team,
        x: 0,
        z: startZ,
        radius: 5.5,
        life: 5.0,
        maxLife: 5.0,
        tickTimer: 0.2,
        damagePerSec: dps,
        shieldDrainPerSec: drainPerSec,
        dirZ: unit.team === 'player' ? -1 : 1,
        startZ,
        endZ,
      });
      state.vfx.push({
        id: nextId('vfx'),
        kind: 'flood_sweep',
        color: '#38bdf8',
        x: 0,
        z: startZ,
        x2: 0,
        z2: endZ,
        radius: 5.5,
        age: 0,
        duration: 1.8,
      });
      // Immediately push frontline enemies back 1 hex!
      for (const e of enemies) {
        const isFrontline = (e.team === 'enemy' && e.row >= 2) || (e.team === 'player' && e.row <= 5);
        if (isFrontline) {
          knockbackUnit(state, e, unit.x, unit.z);
        }
      }
      state.screenShake = Math.max(state.screenShake, 0.32);
      addLog(state, 'Thủy Tinh dâng nước phá thế, bào mòn khiên!', '#38bdf8');
      onSfx?.('wave');
      break;
    }
  }
}

export function stepCombat(
  state: CombatState,
  dt: number,
  onSfx?: (s: SoundEffect, hero?: HeroId, x?: number) => void,
) {
  if (state.finished) return;

  // Decay screen shake
  state.screenShake = Math.max(0, state.screenShake - dt * 1.4);

  // Brief impact hit-stop
  if (state.hitStop > 0) {
    state.hitStop -= dt;
    return;
  }

  const before = state.elapsed;
  state.elapsed += dt;
  for (const u of state.units) {
    if (u.heroId !== 'doc_cuoc' || !u.stanceUntil || state.elapsed < u.stanceUntil) continue;
    const power = u.stancePower ?? 0;
    u.stanceUntil = undefined;
    u.stancePower = undefined;
    if (!u.alive || !power) continue;
    state.vfx.push({ id: nextId('vfx'), kind: 'sand_burst', color: '#c98a4b', x: u.x, z: u.z, radius: 2.2, age: 0, duration: 0.55 });
    for (const e of state.units)
      if (e.alive && e.team !== u.team && hexDistance(u, e) <= 2)
        dealDamage(state, u, e, power, 'magic');
    addLog(state, 'Độc Cước hết Trụ Bờ, sóng đất lan ra', '#e8a33d');
  }
  if (before < 8 && state.elapsed >= 8) {
    for (const u of state.units) {
      if (!u.alive || !core(state, u, 19)) continue;
      healUnit(state, u, Math.min(250, (u.maxHp - u.hp) * 0.25));
      u.mana = Math.min(u.maxMana, u.mana + 15);
      addFloat(state, 'Diên Hồng', '#ffd277', u.x, u.z, 2.6, 0.9);
    }
  }
  if (!state.finale) updateFields(state, dt);

  // Age VFX & floating text
  state.vfx = state.vfx.filter((v) => {
    const previous = v.age;
    if (state.finale && v.kind === 'signature' && v.shooter === state.finale.caster)
      v.age = executionTime(v.hero!, state.finale.age + dt);
    else v.age += dt;
    if (onSfx && v.hero && !state.finale) {
      if (v.kind === 'signature') {
        const at = contact(v.hero);
        if (previous < at && v.age >= at) onSfx('cast', v.hero, v.x);
      } else if (v.kind === 'carry' && v.hero !== 'thach_sanh' &&
        previous < v.duration * 0.6 && v.age >= v.duration * 0.6) onSfx('impact', v.hero, v.x2);
      else if (v.kind === 'projectile' && v.age >= v.duration) onSfx('impact', v.hero, v.x2);
    }
    return v.age < v.duration;
  });
  state.floats = state.floats.filter((f) => {
    f.age += dt;
    f.y += dt * 1.25;
    return f.age < f.duration;
  });

  // The first five-cost three-star cast owns this brief cinematic. Age visuals
  // independently of other actions so neither a pending projectile nor a save can cancel it.
  const finale = state.finale;
  if (finale) {
    const caster = state.units.find((u) => u.uid === finale.caster)!;
    finale.age += dt;
    caster.castAnim = Math.max(0, CAST_SECONDS - executionTime(caster.heroId, finale.age));
    for (const u of state.units) if (!u.alive) u.deathTimer = Math.max(0, u.deathTimer - dt);
    if (!finale.struck && finale.age >= EXECUTION_HIT) {
      finale.struck = true;
      onSfx?.(
        caster.heroId === 'son_tinh'
          ? 'mountain'
          : caster.heroId === 'thuy_tinh'
            ? 'wave'
            : caster.heroId === 'lieu_hanh'
              ? 'shatter'
              : 'shield',
      );
      for (const target of state.units) {
        if (!target.alive || target.team === caster.team) continue;
        recordHit(caster, target, target.hp, target.shield);
        target.shield = target.hp = 0;

        state.vfx.push({
          kind: 'hit_spark',
          hero: caster.heroId,
          star: 3,
          color: HERO_MAP[caster.heroId].skill.color,
          id: nextId('vfx'),
          age: 0,
          duration: 0.47,
          x: target.x,
          z: target.z,
        });
        resolveDeath(state, caster, target, onSfx);
      }
    }
    if (finale.age >= EXECUTION_END) {
      state.winner = caster.team;
      state.finished = true;
      onSfx?.(caster.team === 'player' ? 'victory' : 'defeat');
    }
    return;
  }

  // Update mountains
  state.obstacles = state.obstacles.filter((o) => {
    o.life -= dt;
    return o.life > 0;
  });

  // Update ground zones
  state.zones = state.zones.filter((z) => {
    z.life -= dt;
    if (z.kind === 'flood_wave' && z.startZ !== undefined && z.endZ !== undefined) {
      const progress = 1 - Math.max(0, z.life / z.maxLife);
      z.z = z.startZ + (z.endZ - z.startZ) * Math.min(1, progress * 1.15);
    }
    z.tickTimer -= dt;
    if (z.tickTimer <= 0) {
      z.tickTimer = z.kind === 'flood_wave' ? 0.5 : 0.5;
      for (const u of state.units) {
        if (!u.alive || u.team === z.team) continue;
        const inZone =
          z.kind === 'flood_wave'
            ? Math.abs(u.z - z.z) <= 2.35
            : worldDistance(u.x, u.z, z.x, z.z) <= z.radius;
        if (!inZone) continue;

        if (z.kind === 'kim_quy_pool') {
          u.slowTimer = Math.max(u.slowTimer, 0.75);
          u.slowRate = 0.3;
        }
        if (z.shieldDrainPerSec > 0 && u.shield > 0) {
          const drain = Math.round(z.shieldDrainPerSec * 0.5);
          u.shield = Math.max(0, u.shield - drain);
          addFloat(state, `-${drain} khiên`, '#38bdf8', u.x, u.z, 2.2, 0.85);
        }
        if (z.damagePerSec > 0) {
          dealDamage(state, z.owner ?? null, u, z.damagePerSec * 0.5, 'magic', onSfx);
        }
      }
    }
    return z.life > 0;
  });

  // Update units
  for (const unit of state.units) {
    if (!unit.alive) {
      unit.deathTimer = Math.max(0, unit.deathTimer - dt);
      continue;
    }

    updateTraits(state, unit, dt);
    if(!unit.alive)continue;
    if (
      state.units.some(
        (a) => a !== unit && a.team === unit.team && a.alive && a.necklace && hexDistance(a, unit) <= 1,
      )
    )
      unit.hp = Math.min(unit.maxHp, unit.hp + 0.02 * unit.maxHp * dt);

    unit.dodge = Math.max(0, (unit.dodge ?? 0) - dt);
    unit.charm = Math.max(0, (unit.charm ?? 0) - dt);
    if (unit.heroId === 'chan_tinh' && unit.hp < unit.maxHp * 0.5 && !unit.rage) {
      unit.rage = true;
      unit.lifesteal += 0.23;
      unit.armor += 35;
      unit.baseAs *= 1.44;
    }
    // Visual timers
    if (unit.meleeRecoil && (unit.meleeRecoil.age += dt) > 0.2) unit.meleeRecoil = undefined;
    unit.hitFlash = Math.max(0, unit.hitFlash - dt);
    unit.castAnim = Math.max(0, unit.castAnim - dt);
    unit.attackAnim = unit.attackAnim > ATTACK_RECOVERY ? 0 : Math.max(0, unit.attackAnim - dt);
    unit.stunTimer = Math.max(0, unit.stunTimer - dt);
    unit.slowTimer = Math.max(0, unit.slowTimer - dt);
    unit.asBuffTimer = Math.max(0, unit.asBuffTimer - dt);
    unit.dmgBuffTimer = Math.max(0, unit.dmgBuffTimer - dt);
    unit.castLockTimer = Math.max(0, unit.castLockTimer - dt);

    if (unit.knockupTimer > 0) {
      unit.knockupTimer = Math.max(0, unit.knockupTimer - dt);
      unit.y = Math.sin((unit.knockupTimer / 1.1) * Math.PI) * 1.45;
    } else if (!unit.isDashing) {
      unit.y = 0;
    }

    if (unit.shield > 0) {
      unit.shieldTimer -= dt;
      if (unit.shieldTimer <= 0) {
        unit.shield = 0;
        unit.sonThuyShieldActive = false;
      }
    }

    // Smooth dash / leap motion
    if (unit.isDashing) {
      unit.dashElapsed += dt;
      const t = Math.min(1, unit.dashElapsed / unit.dashDuration);
      const ease = t * (2 - t);
      unit.x = unit.dashStartX + (unit.dashEndX - unit.dashStartX) * ease;
      unit.z = unit.dashStartZ + (unit.dashEndZ - unit.dashStartZ) * ease;
      unit.y = Math.sin(t * Math.PI) * unit.dashArcHeight;
      if (t >= 1) {
        unit.isDashing = false;
        unit.y = 0;
      }
    } else {
      unit.x += (unit.targetX - unit.x) * Math.min(1, dt * 10);
      unit.z += (unit.targetZ - unit.z) * Math.min(1, dt * 10);
    }

    // Trait passive regen / mana regen
    const traits = unit.team === 'player' ? state.playerTraits : state.enemyTraits;
    if (getTraitTier(traits, 'thuat_si') > 0 && HERO_MAP[unit.heroId].traits.includes('thuat_si')) {
      unit.mana = Math.min(unit.maxMana, unit.mana + 2 * dt);
    }
    if (
      getTraitTier(traits, 'tu_bat_tu') === 4 &&
      HERO_MAP[unit.heroId].traits.includes('tu_bat_tu') &&
      unit.hp / unit.maxHp <= 0.5
    ) {
      unit.hp = Math.min(unit.maxHp, unit.hp + unit.maxHp * 0.02 * dt);
    }

    // Tinh Vệ pebble accumulation (1 every 2s, max 24)
    if (unit.heroId === 'tinh_ve' && unit.pebbles < 24) {
      unit.pebbleTimer -= dt;
      if (unit.pebbleTimer <= 0) {
        unit.pebbleTimer = 2.0;
        unit.pebbles = Math.min(24, unit.pebbles + 1);
      }
    }

    // Resolve Tinh Vệ pending boulder telegraph!
    if (unit.pendingBoulder) {
      unit.pendingBoulder.timer -= dt;
      if (unit.pendingBoulder.timer <= 0) {
        const pb = unit.pendingBoulder;
        unit.pendingBoulder = undefined;
        const enemies = state.units.filter(
          (e) => e.alive && e.team !== unit.team && worldDistance(e.x, e.z, pb.x, pb.z) <= pb.radius + 0.45,
        );
        state.vfx.push({
          id: nextId('vfx'),
          kind: 'boulder_rain',
          color: '#f28b50',
          x: pb.x,
          z: pb.z,
          radius: pb.radius,
          age: 0,
          duration: 0.7,
          power: pb.pebbles,
        });
        if (enemies.length > 0) {
          const perTarget = pb.damage / enemies.length;
          for (const e of enemies) {
            dealDamage(state, unit, e, perTarget, 'magic', onSfx);
          }
        }
        state.screenShake = Math.max(state.screenShake, 0.35);
        onSfx?.('boulder');
      }
    }

    // Resolve Sơn Tinh pending mountain wall!
    if (unit.pendingMountain) {
      unit.pendingMountain.timer -= dt;
      if (unit.pendingMountain.timer <= 0) {
        const pm = unit.pendingMountain;
        unit.pendingMountain = undefined;
        for (const h of pm.hexes) {
          const [hx, hz] = oddRToWorld(h.row, h.col);
          // Push any unit standing inside the mountain hex off it
          for (const u of state.units) {
            if (u.alive && u.row === h.row && u.col === h.col) {
              knockbackUnit(state, u, hx, hz);
            }
          }
          state.obstacles.push({
            id: nextId('mtn'),
            team: unit.team,
            row: h.row,
            col: h.col,
            x: hx,
            z: hz,
            life: 6.0,
            maxLife: 6.0,
          });
          state.vfx.push({
            id: nextId('vfx'),
            kind: 'mountain_slam',
            color: '#6bb07c',
            x: hx,
            z: hz,
            radius: 0.85,
            age: 0,
            duration: 0.65,
          });
        }
        // Grant stone shield to allies behind mountain
        for (const a of state.units) {
          if (!a.alive || a.team !== unit.team) continue;
          const behind = (unit.team === 'player' && a.row >= 4) || (unit.team === 'enemy' && a.row <= 3);
          if (behind) {
            applyShield(state, a, pm.shieldAmt, 4.5, false);
          }
        }
        state.screenShake = Math.max(state.screenShake, 0.42);
        onSfx?.('mountain');
      }
    }

    if (unit.stunTimer > 0 || unit.castLockTimer > 0 || unit.isDashing) continue;

    const enemies = state.units.filter(
      (e) =>
        e.alive &&
        (e.hiddenUntil ?? 0) <= state.elapsed &&
        e !== unit &&
        (unit.charm ? e.team === unit.team : e.team !== unit.team),
    );
    if (enemies.length === 0) continue;
    enemies.sort((a, b) => hexDistance(unit, a) - hexDistance(unit, b));
    const target = ((unit.tauntEnd??0)>state.elapsed?enemies.find(e=>e.uid===unit.taunt):null)??enemies[0];
    unit.yaw = Math.atan2(target.x - unit.x, target.z - unit.z);
    unit.facingX = target.x >= unit.x ? 1 : -1;

    const dist = hexDistance(unit, target);

    // Cast skill if full mana (and in range, or global/support/leap skill)
    const canGlobalCast =
      (unit.star === 3 && HERO_MAP[unit.heroId].cost === 5) ||
      unit.heroId === 'au_co' ||
      unit.heroId === 'ca_ong' ||
      unit.heroId === 'thanh_giong' ||
      unit.heroId === 'son_tinh' ||
      unit.heroId === 'thuy_tinh' ||
      unit.heroId === 'tinh_ve' ||
      unit.heroId === 'phap_van' ||
      unit.heroId === 'phap_loi' ||
      unit.heroId === 'diem_vuong' ||
      unit.heroId === 'chim_lac' ||
      unit.heroId === 'ong_but' ||
      unit.heroId === 'chuc_nu' ||
      unit.heroId === 'ong_to_ba_nguyet' ||
      unit.heroId === 'ma_da' ||
      unit.heroId === 'ngua_chin_hong_mao' ||
      unit.heroId === 'than_tru_troi' ||
      unit.heroId === 'ky_lan' ||
      unit.heroId === 'chu_cuoi' ||
      dist <= unit.range;

    if (
      !unit.tower &&
      (unit.rest ?? 0) <= state.elapsed &&
      !unit.charm &&
      unit.heroId !== 'thach_sanh' &&
      unit.mana >= unit.maxMana &&
      canGlobalCast
    ) {
      castSkill(state, unit, target, onSfx);
      if (state.finale) return;
      continue;
    }

    // Attack if within range
    if (dist <= unit.range) {
      if (
        unit.range <= 1 &&
        unit.heroId !== 'ca_ong' &&
        unit.attackTimer > 0.12 &&
        unit.attackTimer - dt <= 0.12
      )
        onSfx?.('swing', unit.heroId, unit.x);
      unit.attackTimer -= dt;
      if (unit.attackTimer > 0 && unit.attackTimer <= ATTACK_WINDUP)
        unit.attackAnim = ATTACK_RECOVERY + unit.attackTimer;
      if (unit.attackTimer <= 0) {
        unit.attackTimer = 1 / attackSpeed(state, unit);
        unit.attackAnim = ATTACK_RECOVERY;
        unit.mana = Math.min(unit.maxMana, unit.mana + 11);

        // Trọng Thủy passive: extra shield break on normal attack!
        if (unit.heroId === 'ca_ong') continue;
        let dmg = unit.ad+((unit.borrowEnd??0)>state.elapsed?(unit.borrow??0):0);
        if(unit.prey===target.uid)dmg*=1.35;
        if(unit.transformed&&unit.heroId==='ca_chep_hoa_rong')dealDamage(state,unit,target,unit.ad*.38,'magic');
        unit.shots = (unit.shots ?? 0) + 1;
        if(unit.heroId==='ho_phap'&&unit.shots%3===0)target.stunTimer=1;
        if (unit.heroId === 'tinh_ve' && core(state, unit, 7) && unit.shots % 2 === 0)
          unit.pebbles = Math.min(24, unit.pebbles + 1);
        if (unit.charge) {
          target.stunTimer = 1.5;
          dmg *= 1.75;
          unit.charge = false;
        }
        if (unit.surf) {
          unit.surf = false;
          target.slowTimer = 2.5;
          target.slowRate = 0.5;
        }
        if (Math.random() < critChance(state, unit))
          dmg *= (own(state, unit, 'thich_khach') ? 1.85 : 1.5) * (target.braced ? 0.75 : 1);
        if (unit.heroId === 'thach_sanh' && unit.shots % 3 === 0) {
          onSfx?.('cast', unit.heroId, target.x);
          state.vfx.push({
            id: nextId('vfx'),
            kind: 'signature',
            shooter: unit.uid,
            star: unit.star,
            hero: unit.heroId,
            x: target.x,
            z: target.z,
            color: '#ffaa44',
            // The third axe strike has already completed its wind-up.
            age: contact(unit.heroId),
            duration: 0.97,
          });
        }

        if (unit.spear) dmg += target.maxHp * 0.04;
        if (unit.bamboo !== undefined && ++unit.bamboo % 3 === 0) dmg += unit.ad * 0.6;
        if (unit.heroId === 'thach_sanh') {
          unit.combo = unit.lastVictim === target.uid ? Math.min(6, (unit.combo ?? 0) + 1) : 0;
          unit.lastVictim = target.uid;
          dmg *= 1 + unit.combo * [0.08, 0.12, 0.2][unit.star - 1];
        }
        let label: string | undefined;
        if (unit.heroId === 'trong_thuy' && target.shield > 0) {
          const extra = target.shield;
          dmg += HERO_MAP.trong_thuy.skill.values[unit.star - 1];
          target.shield -= extra;
          label = `-${Math.round(dmg)} (-${extra} khiên)`;
        }

        if (unit.arrow && !target.dodge) target.armorLoss = Math.min(5, (target.armorLoss ?? 0) + 1);
        onSfx?.(unit.range > 1 ? 'ranged' : 'melee', unit.heroId, unit.x);
        dealDamage(state, unit, target, dmg, 'physical', onSfx, label, true);

        if (unit.carryCore === 20 && unit.shots % 3 === 0) {
          carryShot(state, unit, target, target);
          const extra = unit.ad * [0.6, 0.9, 1.4][unit.star - 1];
          const hit = dealDamage(state, unit, target, extra, 'physical');
          if (unit.star === 3 && hit > 0) healUnit(state, unit, 150);
          for (const e of state.units.filter(e => e.alive && e.team !== unit.team &&
            e !== target && hexDistance(e, target) <= 1).slice(0,2)) {
            dealDamage(state, unit, e, extra / 2, 'physical');
          }
        }
        if (unit.carryCore === 23) {
          const marked = state.units.filter(e => e.alive && e.team !== unit.team &&
            (e.markUntil ?? 0) > state.elapsed).sort((a,b) => a.hp - b.hp);
          for (const e of marked.slice(0, 2)) {
            carryShot(state, unit, unit, e, 0.06);
            dealDamage(state, unit, e, unit.ad * [0.3, 0.45, 0.65][unit.star - 1], 'magic');
          }
        }

        if (unit.range > 1) {
          state.vfx.push({
            id: nextId('vfx'),
            kind: 'projectile',
            hero: unit.heroId,
            shooter: unit.uid,
            color: HERO_MAP[unit.heroId].skill.color,
            x: unit.x,
            z: unit.z,
            x2: target.x,
            z2: target.z,
            age: 0,
            duration: 0.22,
          });
        }
        const early = unit.heroId !== 'dai_bang' && HERO_MAP[unit.heroId].cost <= 2;
        if (unit.range <= 1 || early) {
          state.vfx.push({
            id: nextId('vfx'),
            kind: 'hit_spark',
            hero: early ? unit.heroId : undefined,
            color: HERO_MAP[unit.heroId].accentColor,
            x: target.x,
            z: target.z,
            radius: 0.5,
            age: unit.range > 1 ? -0.22 : 0,
            duration: early ? 0.34 : 0.18,
          });
        }
      }
    } else {
      if((unit.anchor??0)>state.elapsed)continue;
      // Move toward target around Sơn Tinh mountains!
      unit.moveTimer -= dt;
      if (unit.moveTimer <= 0) {
        unit.moveTimer = unit.slowTimer > 0 ? 0.62 : 0.44;
        const step = bfsNextStep(state, unit, target);
        if (step) {
          unit.row = step.row;
          unit.col = step.col;
          const [nx, nz] = oddRToWorld(step.row, step.col);
          unit.targetX = nx;
          unit.targetZ = nz;
        }
      }
    }
  }

  // Check combat end
  const playerAlive = state.units.some((u) => !u.tower && u.alive && u.team === 'player');
  const enemyAlive = state.units.some((u) => !u.tower && u.alive && u.team === 'enemy');
  if (!playerAlive || !enemyAlive || state.elapsed >= 60) {
    state.finished = true;
    if (playerAlive && !enemyAlive) {
      state.winner = 'player';
      onSfx?.('victory');
    } else if (!playerAlive && enemyAlive) {
      state.winner = 'enemy';
      onSfx?.('defeat');
    } else {
      const pHp = state.units.filter((u) => u.team === 'player').reduce((s, u) => s + u.hp, 0);
      const eHp = state.units.filter((u) => u.team === 'enemy').reduce((s, u) => s + u.hp, 0);
      state.winner = pHp >= eHp ? 'player' : 'enemy';
    }
  }
}

export function effectiveArmor(s: CombatState, u: CombatUnit) {
  return Math.max(
    0,
    (u.armor + (u.fort ?? 0)+(u.heroId==='ho_phap'?Math.min(70,(u.stationary??0)*6):u.heroId==='trau_vang_ho_tay'?90*(1-u.hp/u.maxHp):0)) * (1 - (u.armorLoss ?? 0) * 0.05) * ((u.rent ?? 0) > s.elapsed ? 0.7 : 1),
  );
}
export function effectiveResistance(u: CombatUnit) {
  return Math.max(0, (u.mr + (u.fort ?? 0)) * (u.shred ? 0.7 : 1));
}
export function effectiveDrain(s: CombatState, u: CombatUnit) {
  return (
    u.lifesteal +
    (has(u, 'yeu_quai') && u.hp < u.maxHp * 0.7
      ? [0,0,.3,0,.55][own(s,u,'yeu_quai')] + (core(s, u, 13) ? 0.15 : 0)
      : 0)
  );
}
export function critChance(s: CombatState, u: CombatUnit) {
  return (u.crit ?? 0) + (own(s, u, 'thich_khach') ? 0.25 : 0);
}
export function attackSpeed(s: CombatState, u: CombatUnit) {
  return Math.max(
    0.25,
    u.baseAs *
      extraSpeed(s, u) *
      (1 + fairy(s, u)) *
      (1 + (u.asBuffTimer > 0 ? u.asBuffAmount : 0)) *
      (u.slowTimer > 0 ? 1 - (u.slowRate ?? 0.3) : 1),
  );
}
