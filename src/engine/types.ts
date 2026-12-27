import type { HeroId, TraitId } from '../data/heroes';

export type Team = 'player' | 'enemy';
export type GamePhase = 'prep' | 'combat' | 'round_end' | 'victory' | 'defeat';
export type GameMode = 'waves' | 'sandbox' | 'story';

export interface RosterUnit {
  uid: string;
  heroId: HeroId;
  star: 1 | 2 | 3;
  location: { kind: 'board'; row: number; col: number } | { kind: 'bench'; slot: number };
}

export interface ActiveTrait {
  id: TraitId;
  count: number;
  activeTier: number; // 0 if inactive, otherwise breakpoint reached
}

export interface CombatUnit {
  wet?:number; mist?:number; scared?:number; blind?:number; taunt?:string; tauntEnd?:number;
  wall?:number; anchor?:number; guardRate?:number; shift?:number; borrow?:number; borrowEnd?:number;
  fortune?:number; lucky?:boolean; prey?:string; link?:CombatUnit; linkEnd?:number; reach?:number;
  tree?:{row:number;col:number;until:number}; burning?:{source:CombatUnit;until:number;tick:number;dps:number};
  doom?:{source:CombatUnit;at:number;power:number}; transformed?:boolean; scales?:number;
  front?:boolean; reflected?:number; tripped?:boolean;
  half?: 'son' | 'thuy'; twinUid?: string; mergedUntil?: number; manaSync?: number;
  dealt: number;
  lost: number;
  absorbed: number;
  botItems?: number[];
  loot?: number;
  lootTaken?: boolean;
  shardMana?: number;
  magicStaff?: boolean;
  braced?: boolean;
  dagger?: boolean;
  spellCrit?: boolean;
  crown?: boolean;
  necklace?: boolean;
  drum?: boolean;
  arrow?: boolean;
  cloak?: boolean;
  hiddenUntil?: number;
  armorLoss?: number;
  daggerUntil?: number;
  crit?: number;
  tower?: string;
  stationary?: number;
  moved?: boolean;
  fort?: number;
  immune?: number;
  grove?: { x: number; z: number; until: number };
  silk?: number;
  surf?: boolean;
  surfUntil?: number;
  charge?: boolean;
  heaven?: number;
  slowRate?: number;
  mark?: number;
  markUntil?: number;
  rent?: number;
  shred?: boolean;
  carryCore?: number;
  casts?: number;
  rest?: number;
  rescue?: boolean;
  shots?: number;
  dodge?: number;
  charm?: number;
  lastVictim?: string;
  combo?: number;
  rage?: boolean;
  spear?: boolean;
  axe?: boolean;
  bamboo?: number;
  bell?: boolean;
  saved?: boolean;
  uid: string;
  heroId: HeroId;
  star: 1 | 2 | 3;
  team: Team;
  row: number;
  col: number;
  // Smooth world coords for rendering & motion
  x: number;
  z: number;
  y: number; // jump/knockup arc height
  targetX: number;
  targetZ: number;
  // Stats
  maxHp: number;
  hp: number;
  shield: number;
  shieldTimer: number;
  sonThuyShieldActive: boolean;
  sonThuyUsed: boolean;
  ad: number;
  ap: number;
  armor: number;
  mr: number;
  baseAs: number;
  range: number;
  mana: number;
  maxMana: number;
  lifesteal: number;
  // Statuses & buffs
  attackTimer: number;
  moveTimer: number;
  castLockTimer: number;
  stunTimer: number;
  knockupTimer: number;
  slowTimer: number;
  asBuffTimer: number;
  asBuffAmount: number;
  dmgBuffTimer: number;
  dmgBuffAmount: number;
  pebbles: number; // Tinh Vệ stacks 0..24
  pebbleTimer: number;
  // Animation cues
  dashProgress: number;
  isDashing: boolean;
  dashStartX: number;
  dashStartZ: number;
  dashEndX: number;
  dashEndZ: number;
  dashDuration: number;
  dashElapsed: number;
  dashArcHeight: number;
  hitFlash: number;
  castAnim: number;
  attackAnim: number;
  meleeRecoil?: { age: number; x: number; z: number };
  facingX: number;
  yaw?: number;
  alive: boolean;
  deathTimer: number;
  // Pending telegraph skill (like Tinh Vệ boulder drop)
  pendingBoulder?: {
    x: number;
    z: number;
    timer: number;
    totalDelay: number;
    radius: number;
    damage: number;
    pebbles: number;
  };
  pendingMountain?: {
    timer: number;
    totalDelay: number;
    hexes: Array<{ row: number; col: number }>;
    shieldAmt: number;
  };
}

export interface MountainObstacle {
  broken?: boolean;
  pillar?: boolean;
  id: string;
  team: Team;
  row: number;
  col: number;
  x: number;
  z: number;
  life: number;
  maxLife: number;
}

export interface GroundZone {
  owner?: CombatUnit;
  id: string;
  kind: 'kim_quy_pool' | 'fire_trail' | 'flood_wave' | 'boulder_crater';
  team: Team;
  x: number;
  z: number;
  radius: number;
  life: number;
  maxLife: number;
  tickTimer: number;
  damagePerSec: number;
  shieldDrainPerSec: number;
  // Optional sweep direction for flood wave
  dirZ?: number;
  startZ?: number;
  endZ?: number;
}

export interface VfxEvent {
  star?: number;
  shooter?: string;
  hero?: HeroId;
  id: string;
  kind:
    | 'carry'
    | 'signature'
    | 'projectile'
    | 'shield_dome'
    | 'shield_shatter'
    | 'wave_tether'
    | 'sword_pass'
    | 'boulder_telegraph'
    | 'boulder_rain'
    | 'mountain_slam'
    | 'flood_sweep'
    | 'fire_dash'
    | 'lotus_pulse'
    | 'sand_burst'
    | 'surf_splash'
    | 'hit_spark'
    | 'stun_ring'
    | 'lightning_arc'
    | 'feather_rain'
    | 'red_thread'
    | 'doom_burst'
    | 'bamboo_line';
  color: string;
  x: number;
  z: number;
  x2?: number;
  z2?: number;
  radius?: number;
  age: number;
  duration: number;
  power?: number;
}

export interface FloatingText {
  id: string;
  text: string;
  color: string;
  x: number;
  y: number;
  z: number;
  age: number;
  duration: number;
  scale?: number;
}

export interface CombatLogEntry {
  id: string;
  text: string;
  color: string;
  time: number;
}

export interface Field {
  owner: CombatUnit;
  x: number;
  z: number;
  power: number;
  life: number;
  tick: number;
  style: 'tide' | 'spirit' | 'forest' | 'hearth' | 'marsh';
}
export interface CombatState {
  soul?:Partial<Record<Team,number>>;
  revived?:Partial<Record<Team,boolean>>;
  finale?: { caster: string; age: number; struck: boolean; targets: { x: number; z: number }[] };
  fields: Field[];
  cores: Record<Team, number[]>;
  units: CombatUnit[];
  obstacles: MountainObstacle[];
  zones: GroundZone[];
  vfx: VfxEvent[];
  floats: FloatingText[];
  logs: CombatLogEntry[];
  elapsed: number;
  finished: boolean;
  winner: Team | 'draw' | null;
  playerTraits: ActiveTrait[];
  enemyTraits: ActiveTrait[];
  screenShake: number;
  hitStop: number;
}

export interface ShopSlot {
  heroId: HeroId | null;
  bought: boolean;
}

export type SoundEffect =
  | 'buy'
  | 'sell'
  | 'upgrade'
  | 'roll'
  | 'combat_start'
  | 'attack'
  | 'swing'
  | 'melee'
  | 'ranged'
  | 'impact'
  | 'cast'
  | 'shield'
  | 'shatter'
  | 'wave'
  | 'mountain'
  | 'boulder'
  | 'fire_dash'
  | 'buff'
  | 'victory'
  | 'defeat'
  | 'coin'
  | 'place'
  | 'click'
  | 'levelup'
  | 'count_tick'
  | 'count_go';
