import { removerRounds, coreCount, huntStage, isMarket, roundLabel, tuneHunt } from './engine/calendar';
import { RoundTrail } from './components/RoundTrail';
import { BattleReport, ReportButton } from './components/BattleReport';
import { teamReport, type Report } from './engine/report';
import { arts, savedArt } from './data/finishers';
import { Finale, TopFour, finalists, familiar, type Duel } from './components/Finale';
import {complete,openCourt,readSeason,save} from './data/season';
import { courts, HUE_COURT } from './components/Courts';
import { pets, savedPet } from './data/pets';
import { Medal, boons } from './components/Medals';
import { victoryPath, type Prize } from './components/Nghe';
import { autoPlaceBenchLeftmost, formationWarning, movePlan, relocate, type Place } from './engine/formation';
import { UnitInfo } from './components/UnitInfo';
import { Inventory, Item, ItemTooltip } from './components/Inventory';
import { Market } from './components/Carousel';
import { receiveOffer } from './engine/carousel';
import { CoreDraft, CoreTimer, kin } from './components/Festival';
import { augments } from './data/augments';
import { Forge } from './components/Forge';
import {
  GEAR_SLOTS,
  initialStock,
  questStage,
  type Faction,
  chapters,
  wear,
  rollLoot,
  equipLive,
  drops,
  shards,
  forge,
  type Gear,
} from './data/quest';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Eye } from 'lucide-react';
import { HERO_LIST, HERO_MAP, type HeroId } from './data/heroes';
import { SANDBOX_ENEMY_PRESET, SANDBOX_PLAYER_PRESET, type WaveUnitPlacement } from './data/waves';
import { necklaceShields, initCombatState, stepCombat } from './engine/combat';
import {
  LOBBY_START,
  gainXP,
  battleStreak,
  XP_PER_BATTLE,
  XP_PER_PURCHASE,
  XP_COST,
  MAX_LEVEL,
  computeActiveTraits,
  countBoardUnits,
  createInitialPool,
  findEmptyBenchSlot,
  getRoundIncome,
  getSellValue,
  getPveDefeatDamage,
  playerLoss,
  resolveStarMerges,
  replaceCappedOffers,
  purchaseMergeTiming,
  rollShop,
} from './engine/economy';
import { BOARD_COLS, BOARD_ROWS, PLAYER_ROW_START } from './engine/hex';
import {
  advanceBotsEconomyAndBoards,
  computePairings,
  drawStarter,
  createInitialLobby,
  mirrorPlayerBoardToEnemyWave,
  resolveBotVsBotMatches,
  sortLeaderboard,
  type LobbyPlayer,
  type RoundPairing,
} from './engine/lobby';
import { isMuted, playSfx, playVoice, resetVoiceKeys, setMuted, unlockAudio, setPrepDeadline, setBattleMusic, setLobbyMusic } from './engine/sound';
import type { CombatState, GameMode, GamePhase, RosterUnit, ShopSlot } from './engine/types';
import { ArenaScene } from './components/ArenaScene';
import { TopHud } from './components/TopHud';
import { TraitPanel, TraitTeam } from './components/TraitPanel';
import { ShopBar } from './components/ShopBar';
import { HeroDetailModal } from './components/HeroDetailModal';
import { ModelShowcaseModal } from './components/ModelShowcaseModal';
import { LeaderboardRail } from './components/LeaderboardRail';

let uidSeq = 1;
const nextUid = (prefix: string) => `${prefix}_${uidSeq++}`;

function buildSandboxRoster(): RosterUnit[] {
  return SANDBOX_PLAYER_PRESET.map((p) => ({
    uid: nextUid('sb'),
    heroId: p.heroId,
    star: p.star,
    location: { kind: 'board', row: p.row, col: p.col },
  }));
}

interface InitialLobbyState {
  pool: Record<HeroId, number>;
  roster: RosterUnit[];
  players: LobbyPlayer[];
  pairing: RoundPairing;
  shop: ShopSlot[];
}

function createFreshLobbyState(): InitialLobbyState {
  const pool = createInitialPool();
  const roster = [drawStarter(pool, nextUid('u'))];
  const players = createInitialLobby(pool, roster);
  const pairing = computePairings(players);
  const shop = rollShop(LOBBY_START.level, pool);
  return { pool, roster, players, pairing, shop };
}

export const App: React.FC<{initialMode:GameMode; home:()=>void}> = ({initialMode,home}) => {
  const [leaving,leave] = useState(false);
  const init = useMemo(() => createFreshLobbyState(), []);

  const [pet, selectPet] = useState(savedPet);
  const [mode, setMode] = useState<GameMode>('waves');
  const [focusShard, pickShard] = useState<number | null>(null);
  const [gear, setGear] = useState<Gear>({ stock: initialStock(), stored: [], equipped: {} });
  const prepFill = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<GamePhase>('prep');
  const [countdown, setCountdown] = useState(0);
  useEffect(() => {
    if (phase !== 'combat' || countdown > 0) return;
    setBattleMusic(true);
    return () => setBattleMusic(false);
  }, [phase, countdown]);
  // 3-2-1 countdown before combat actually starts; prep timer is untouched.
  useEffect(() => {
    if (countdown <= 0) return;
    playSfx('count_tick');
    const id = window.setTimeout(() => {
      if (countdown === 1) {
        setCountdown(0);
        playSfx('count_go');
      } else setCountdown(countdown - 1);
    }, 700);
    return () => window.clearTimeout(id);
  }, [countdown]);
  const [round, setRound] = useState(1);
  const [side, pickSide] = useState<Faction | null>(null);
  const [boon, pickBoon] = useState('');
  const chapter = useMemo(() => questStage(round, side), [round, side]);
  const act = Math.ceil(round / 4);
  const story = mode === 'story';
  const [hp, setHp] = useState(80);
  const [gold, setGold] = useState<number>(LOBBY_START.gold);
  const [level, setLevel] = useState<number>(LOBBY_START.level);
  const [xp, setXp] = useState<number>(LOBBY_START.xp);
  const [streak, setStreak] = useState(0);
  const [pool, setPool] = useState<Record<HeroId, number>>(init.pool);
  const [roster, setRoster] = useState<RosterUnit[]>(init.roster);
  const [lobbyPlayers, setLobbyPlayers] = useState<LobbyPlayer[]>(init.players);
  const [pairing, setPairing] = useState<RoundPairing>(init.pairing);
  const [scoutingId, setScoutingId] = useState<string | null>(null);
  const [shop, setShop] = useState<ShopSlot[]>(init.shop);
  React.useLayoutEffect(() => {
    const filtered = replaceCappedOffers(shop, level, pool, roster);
    if (filtered !== shop) setShop(filtered);
  }, [shop, level, pool, roster]);
  const [shopLocked, setShopLocked] = useState(false);
  const [inspectUnit, inspect] = useState<string | number | null>(null);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [speed, setSpeed] = useState<1 | 2>(1);
  useEffect(() => {
    const gestures = ['pointerdown', 'keydown', 'touchend'];
    for (const event of gestures) window.addEventListener(event, unlockAudio, true);
    const click = (e: Event) => {
      if ((e.target as HTMLElement).closest('button')) playSfx('click');
    };
    window.addEventListener('pointerdown', click, true);
    return () => {
      for (const event of gestures) window.removeEventListener(event, unlockAudio, true);
      window.removeEventListener('pointerdown', click, true);
    };
  }, []);
  useEffect(() => {
    if (phase === 'combat') return;
    setLobbyMusic(true);
    return () => setLobbyMusic(false);
  }, [phase]);
  const [muted, setMutedState] = useState(isMuted());
  const [lite, setLite] = useState(() => localStorage.getItem('lite') !== 'off');
  const [courtId, setCourtId] = useState(() => {
    if (new URLSearchParams(location.search).get('san') === 'hue' && !localStorage.getItem('court')) return HUE_COURT;
    const n = Number(localStorage.getItem('court') ?? 7);
    return courts[n] && openCourt(readSeason(), n) ? n : 7;
  });
  const [banner, setBanner] = useState<string | null>(
    'Bấm để xem · Kéo để xếp đội · Kéo xuống cửa hàng để bán',
  );
  useEffect(() => {
    const id = setTimeout(
      () => setBanner((text) => (text?.startsWith('Bấm để xem ·') ? null : text)),
      4200,
    );
    return () => clearTimeout(id);
  }, []);
  const [inspectHeroId, setInspectHeroId] = useState<HeroId | null>(null);
  const [showRosterModal, setShowRosterModal] = useState(false);
  const [showShowcase, setShowShowcase] = useState(location.hash === '#than-viet');

  const [cores, choose] = useState<number[]>([]),
    [free, rolls] = useState(0);
  const [baskets, stockBots] = useState<Record<string, number[]>>({});
  const paid = useRef(false);
  const [duel, setDuel] = useState<Duel | null>(null);
  const [topFour, showFour] = useState<LobbyPlayer[] | null>(null);
  const kills = useRef(0);
  const [session, newSession] = useState(0);
  const [reportOpen, showReport] = useState(false);
  const [previousReport, saveReport] = useState<Report>();
  const [removers, setRemovers] = useState(0);
  const plan = useRef<number[] | null>(null);
  const luck=useRef(0);
  function resetDraft() {
    luck.current=0;
    plan.current = null;
    setRemovers(0);
    saveReport(undefined);
    showReport(false);
    newSession((n) => n + 1);
    setDuel(null);
    showFour(null);
    kills.current = 0;
    choose([]);
    rolls(0);
    stockBots({});
    paid.current = false;
  }
  const cap = 5 + Number(cores.includes(0)) + 2 * Number(cores.includes(15));
  const drafting = mode === 'waves' && phase === 'prep' && cores.length < coreCount(round);
  const market = mode === 'waves' && phase === 'prep' && isMarket(round);
  function awardShard(i: number) {
    setGear((g) => ({ ...g, stock: g.stock.map((n, k) => n + Number(k === i)) }));
  }
  function selectCore(id: number, automatic = false) {
    if (!drafting) return;
    if (automatic) showTempBanner('Hết giờ · Đã chọn ' + augments[id].name);
    choose([...cores, id]);
    playSfx('upgrade');
    if (id === 1) rolls(8);
    if (id === 5) awardShard(Math.floor(Math.random() * 8));
    if (id === 2 || id === 16) {
      const upgrade = gainXP(level, xp, id === 2 ? 6 : 24);
      setXp(upgrade.xp);
      setLevel(upgrade.level);
    }
    let cash = id === 0 ? 5 : id === 15 ? 18 : id === 5 ? 2 : 0;
    if ([4, 6, 16].includes(id)) {
      const bag = { ...pool },
        list =
          id === 4
            ? kin(roster, pool)
            : HERO_LIST.filter((h) => (id === 6 ? h.id === 'ca_ong' : h.cost === 4));
      let team = roster;
      for (let i = 0; i < (id === 4 ? 2 : 1); i++) {
        const available = list.filter((h) => bag[h.id] > 0),
          hero = available[Math.floor(Math.random() * available.length)];
        if (!hero) break;
        const slot = findEmptyBenchSlot(team);
        if (slot < 0 && team.filter((u) => u.star === 1 && u.heroId === hero.id).length < 2) {
          cash += hero.cost;
          showTempBanner('Hàng chờ đầy, đã đổi tướng thưởng thành vàng.');
          continue;
        }
        bag[hero.id]--;
        team = resolveStarMerges([
          ...team,
          { uid: 'gift' + id + '_' + i, heroId: hero.id, star: 1, location: { kind: 'bench', slot } },
        ]).roster;
      }
      setPool(bag);
      setRoster(team);
    }
    setGold((g) => g + cash);
  }
  useEffect(() => {
    if (
      !paid.current &&
      cores.includes(10) &&
      roster.some((u) => u.star === 3 && HERO_MAP[u.heroId].traits.includes('co_tich'))
    ) {
      paid.current = true;
      setGold((g) => g + 9);
      setHp((h) => Math.min(80, h + 4));
    }
  }, [cores, roster]);
  // Live combat simulation ref + throttled React render tick
  const combatRef = useRef<CombatState | null>(null);
  const [lineup, setLineup] = useState<{ units: RosterUnit[] }>();
  const trading = (phase === 'prep' && !market && !drafting && !topFour) || phase === 'combat' || phase === 'round_end';
  const [prize, setPrize] = useState<Prize | null>(null);
  const [gathered, setGathered] = useState(0);

  function defeatDamage(c: CombatState) {
    if (mode === 'waves' && !hunt) return playerLoss(round, c, cores).total;
    const won = c.winner === 'player';
    return (
      getPveDefeatDamage(
        round,
        c.units.filter((u) => u.alive && u.team === (won ? 'player' : 'enemy')).length,
        story,
      ) + (!won && cores.includes(13) ? 2 : 0)
    );
  }
  const seasonPoints=useRef(0);
  const finishedBattle = useRef<CombatState | null>(null);
  function finishBattle(c: CombatState) {
    if (combatRef.current !== c || finishedBattle.current === c) return;
    finishedBattle.current = c;
    if (mode !== 'sandbox') playSfx(c.winner === 'player' ? 'victory' : 'defeat');
    if (mode !== 'sandbox' && c.winner === 'player' && hunt && round > 3)
      playVoice('victory', `victory-boss-${round}`);
    if(mode!=='sandbox' && c.units.some(u=>u.team==='player'&&u.lucky))luck.current=2;
    if(mode !== 'sandbox' && !(story && round === 12 && c.winner !== 'player'))
    {
      const old=readSeason();
      const current=save(complete(old,c.winner==='player',c.playerTraits.filter(t=>t.activeTier).length,
        mode==='waves'&&lobbyPlayers.filter(p=>p.alive).length<=3,
        story&&round===12&&side?side:'',c.playerTraits.some(t=>t.id==='am_phu'&&t.activeTier)));
      seasonPoints.current=current.xp-old.xp;
    }else seasonPoints.current=0;
    saveReport({ round, rows: teamReport(c.units) });
    // Resolve from the current roster, since a reserve may have been sold or upgraded.
    if (mode !== 'sandbox') {
      const resolved = resolveStarMerges(roster);
      if (resolved.mergedHeroes.length) {
        setRoster(resolved.roster);
        playSfx('upgrade');
        showTempBanner(
          resolved.mergedHeroes.map((m) => HERO_MAP[m.heroId].name + ' ' + '★'.repeat(m.star)).join(' · '),
        );
      }
    }
    if (
      mode === 'waves' &&
      !hunt &&
      nextOpponent &&
      !pairing.isGhost &&
      (c.winner === 'player' || c.winner === 'enemy')
    ) {
      const won = c.winner === 'player',
        damage = defeatDamage(c),
        other = familiar(nextOpponent, pet);
      const lethal = won && damage >= nextOpponent.hp;
      const choice = savedArt();
      const art = lethal ? (choice === 'cycle' ? arts[kills.current++ % arts.length] : choice) : undefined;
      setDuel({
        attacker: won ? pet : other,
        target: won ? other : pet,
        from: won ? 'Bạn' : nextOpponent.name,
        to: won ? nextOpponent.name : 'Bạn',
        hp: won ? nextOpponent.hp : hp,
        damage,
        art,
      });
      setScoutingId(null);
      setPhase('round_end');
    } else finishRewards(c);
  }
  function finishRewards(c: CombatState) {
    setScoutingId(null);
    if (c.winner === 'player' && mode !== 'sandbox') {
      const income = getRoundIncome(
        round,
        gold,
        true,
        story ? 1 : battleStreak(round, streak, true),
        cap,
        story,
      );
      const tier=c.playerTraits.find(t=>t.id==='phuc_loc')?.activeTier??0;
      const blessing = tier===4 || (tier===2&&Math.random()<.8);
      const shard=blessing&&Math.random()<.35;
      const bonusGold=Math.min(tier===4?7:4,c.units.filter(u=>u.team==='player').reduce((n,u)=>n+(u.fortune??0),0)+Number(blessing&&!shard));
      const amount = income.total + (story ? 4 : 0)+bonusGold;

      setGathered(0);
      let bonus = false;
      if (story || hunt) {
        const due = (plan.current ??= removerRounds(story));
        if (due.length && due[0] <= round) {
          due.shift();
          bonus = true;
        }
      }
      const prize=victoryPath(c, amount, gold, bonus);
      if(shard)prize.path.unshift({x:0,z:0,item:Math.floor(Math.random()*shards.length)});
      setPrize(prize);
    }
    setPhase('round_end');
  }
  function collect(p: Prize, index: number) {
    const pickup = p.path[index];
    if (combatRef.current !== p.battle || !pickup || pickup.taken) return;
    pickup.taken = true;
    if (pickup.remover) {
      setRemovers((n) => n + 1);
      showTempBanner('Đã nhặt dụng cụ tháo đồ');
      playSfx('buy');
    } else if (pickup.item === undefined) {
      setGold((g) => g + p.gold);
      showTempBanner(`Linh thú nhặt +${p.gold} vàng — mua được ngay ở cửa hàng!`);
      playSfx('coin');
    }
    else awardShard(pickup.item);
    setGathered((n) => n + 1);
  }
  useEffect(() => {
    if (phase !== 'round_end') setPrize(null);
  }, [phase]);
  const [, setCombatTick] = useState(0);

  // Keep human player record synchronized inside lobbyPlayers for live leaderboard
  useEffect(() => {
    setLobbyPlayers((prev) =>
      prev.map((p) =>
        p.isHuman
          ? {
              ...p,
              hp,
              gold,
              level,
              xp,
              streak,
              roster,
              alive: hp > 0,
            }
          : p,
      ),
    );
  }, [hp, gold, level, xp, streak, roster]);

  // Allow Esc key to quickly return from scouting to own arena
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (inspectUnit !== null || selectedUid) {
          inspect(null);
          setSelectedUid(null);
        } else if (scoutingId) setScoutingId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scoutingId, inspectUnit, selectedUid]);

  const scoutedPlayer = useMemo(
    () => (scoutingId ? (lobbyPlayers.find((p) => p.id === scoutingId) ?? null) : null),
    [scoutingId, lobbyPlayers],
  );
  const isScouting = mode === 'waves' && !!scoutedPlayer && !scoutedPlayer.isHuman;

  const hunt = mode === 'waves' ? huntStage(round) : null;
  const nextOpponent = useMemo(
    () =>
      pairing.humanOpponentId ? (lobbyPlayers.find((p) => p.id === pairing.humanOpponentId) ?? null) : null,
    [pairing.humanOpponentId, lobbyPlayers],
  );

  const activeEnemies: WaveUnitPlacement[] = useMemo(() => {
    if (hunt) return hunt.enemies;
    if (story) return chapter.enemies;
    if (mode === 'sandbox') return SANDBOX_ENEMY_PRESET;
    if (nextOpponent) return mirrorPlayerBoardToEnemyWave(nextOpponent);
    return [];
  }, [mode, nextOpponent, chapter, story, hunt]);

  // Hương Nhi announcer: important rounds only, once per event/round.
  useEffect(() => { resetVoiceKeys(); }, []);
  useEffect(() => {
    if (mode === 'sandbox' || phase !== 'prep') return;
    if (market) playVoice('draft', `draft-${round}`);
    else if (story && round === 12) playVoice('final', 'final-story');
    else if (mode === 'waves' && lobbyPlayers.filter((p) => p.alive).length <= 2 && round > 3)
      playVoice('final', 'final-duel');
    else if (hunt && round > 3) playVoice('boss', `boss-${round}`);
  }, [mode, phase, market, story, round, hunt, lobbyPlayers]);
  useEffect(() => {
    if (mode !== 'sandbox' && hp > 0 && hp <= 20) playVoice('lowhp', 'lowhp');
  }, [mode, hp]);
  useEffect(() => {
    if (phase === 'victory') playVoice('victory', 'victory-match');
    else if (phase === 'defeat') playVoice('defeat', 'defeat-match');
  }, [phase]);

  // Keep combat visuals and results on the original stars through the reward sequence.
  const snapshot = phase === 'combat' || phase === 'round_end' ? lineup : undefined;
  const displayedRoster = useMemo(
    () =>
      isScouting && scoutedPlayer
        ? scoutedPlayer.roster
        : snapshot
          ? [...snapshot.units, ...roster.filter((u) => u.location.kind === 'bench')]
          : roster,
    [isScouting, scoutedPlayer, snapshot, roster],
  );
  const displayedGear = gear.equipped;
  function changeGear(next: Gear) {
    if (phase === 'combat') {
      for (const unit of combatRef.current?.units ?? []) {
        if (unit.team !== 'player' || !unit.alive) continue;
        const old = gear.equipped[unit.uid],
          current = next.equipped[unit.uid];
        if (current && old !== current) equipLive(unit, old ?? [], current);
      }
    }
    setGear(next);
  }
  const maxBoard = mode === 'sandbox' ? 9 : level;
  const boardCount = countBoardUnits(roster);
  const benchUnits = roster
    .filter((u) => u.location.kind === 'bench')
    .sort((a, b) =>
      a.location.kind === 'bench' && b.location.kind === 'bench' ? a.location.slot - b.location.slot : 0,
    );
  const formation = formationWarning(roster, maxBoard);
  const missingOnBoard = formation.missing;
  const canAutoFill =
    phase === 'prep' && !isScouting && !drafting && !market && missingOnBoard > 0 && benchUnits.length > 0;
  // Ưu tiên sao/giá cao; cận chiến đứng hàng trước (gần địch), tầm xa hàng sau, cột giữa trước.
  const autoFillBoard = () => {
    if (!canAutoFill) return;
    const queue = [...benchUnits].sort(
      (a, b) =>
        b.star - a.star ||
        HERO_MAP[b.heroId].cost - HERO_MAP[a.heroId].cost ||
        HERO_MAP[a.heroId].stats.range - HERO_MAP[b.heroId].stats.range,
    );
    const cols = [3, 2, 4, 1, 5, 0, 6].filter((c) => c < BOARD_COLS);
    let next = roster;
    let placed = 0;
    for (const unit of queue) {
      if (placed >= missingOnBoard) break;
      const ranged = HERO_MAP[unit.heroId].stats.range > 1.5;
      const rows = ranged
        ? [BOARD_ROWS - 1, BOARD_ROWS - 2, BOARD_ROWS - 3, PLAYER_ROW_START]
        : [PLAYER_ROW_START, PLAYER_ROW_START + 1, PLAYER_ROW_START + 2, BOARD_ROWS - 1];
      const spot = rows
        .flatMap((row) => cols.map((col) => ({ kind: 'board' as const, row, col })))
        .find((p) => !next.some((u) => u.location.kind === 'board' && u.location.row === p.row && u.location.col === p.col));
      if (!spot) break;
      const moved = relocate(next, unit.uid, spot, maxBoard);
      if (moved !== next) {
        next = moved;
        placed++;
      }
    }
    if (placed) {
      setRoster(next);
      setSelectedUid(null);
      playSfx('buy');
      showTempBanner(`Đã xếp nhanh ${placed} tướng lên sân (${boardCount + placed}/${maxBoard}). Kéo để chỉnh vị trí.`);
    }
  };
  const selectedUnit = useMemo(
    () => roster.find((u) => u.uid === selectedUid) ?? null,
    [roster, selectedUid],
  );

  const activeTraits = useMemo(() => {
    const targetRoster = displayedRoster;
    const boardHeroIds = targetRoster.filter((u) => u.location.kind === 'board').map((u) => u.heroId);
    return computeActiveTraits(boardHeroIds);
  }, [displayedRoster]);

  const scoutRank = useMemo(() => {
    if (!scoutedPlayer) return 0;
    const ranked = sortLeaderboard(lobbyPlayers);
    return ranked.findIndex((p) => p.id === scoutedPlayer.id) + 1;
  }, [scoutedPlayer, lobbyPlayers]);

  const finalHumanRank = useMemo(() => {
    const ranked = sortLeaderboard(lobbyPlayers);
    return ranked.findIndex((p) => p.isHuman) + 1;
  }, [lobbyPlayers]);

  const showTempBanner = useCallback((msg: string, ms = 2800) => {
    setBanner(msg);
    window.setTimeout(() => {
      setBanner((cur) => (cur === msg ? null : cur));
    }, ms);
  }, []);

  // The simulation runs independently of shop renders. Settle with the latest wallet.
  const settle = useRef(finishBattle);
  React.useLayoutEffect(() => {
    settle.current = finishBattle;
  });
  // rAF loop driving smooth 3D combat physics & skills
  useEffect(() => {
    if (phase !== 'combat' || countdown > 0) return;
    let rafId = 0;
    let lastTime = performance.now();
    let uiAcc = 0;

    const loop = (now: number) => {
      const rawDt = Math.min(0.45, (now - lastTime) / 1000);
      lastTime = now;
      const dt = combatRef.current?.finale ? Math.min(rawDt, 0.12) : rawDt * speed;
      const c = combatRef.current;
      if (c && !c.finished) {
        for (let left = dt; left > 0 && !c.finished; left -= 1 / 30) {
          const wasFinal = !!c.finale;
          stepCombat(c, Math.min(1 / 30, left), playSfx);
          if (!wasFinal && c.finale) {
            setScoutingId(null);
            setShowShowcase(false);
            inspect(null);
            showReport(false);
            setCombatTick((t) => t + 1);
            break;
          }
        }
        uiAcc += rawDt;
        if (uiAcc >= 0.05) {
          uiAcc = 0;
          setCombatTick((t) => t + 1);
        }
        if (c.finished) {
          setCombatTick((t) => t + 1);
          settle.current(c);
          return;
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [phase, speed, countdown]);

  const handleToggleMode = (next: GameMode) => {
    if (next === mode) return;
    if (next === 'story') {
      startStory();
      return;
    }
    setGear({ stock: shards.map(() => 6), stored: [], equipped: {} });
    combatRef.current = null;
    setSelectedUid(null);
    setScoutingId(null);
    setPhase('prep');
    resetDraft();
    setMode(next);
    if (next === 'sandbox') {
      setRoster(buildSandboxRoster());
      showTempBanner('Chế độ Thử Chiêu: thử tự do cả 61 tướng 2★!');
    } else {
      handleRestartLobby();
    }
  };

  function startStory() {
    resetDraft();
    pickSide(null);
    pickBoon('');
    const members: HeroId[] = ['da_trang', 'kim_quy', 'tam'];
    const pool = createInitialPool();
    const team = members.map((heroId, i): RosterUnit => {
      pool[heroId]--;
      return {
        uid: nextUid('quest'),
        heroId,
        star: 1,
        location: { kind: 'board', row: i === 2 ? 7 : 4, col: [3, 2, 3][i] },
      };
    });
    setMode('story');
    setPhase('prep');
    setRoster(team);
    setRound(1);
    setLevel(3);
    setHp(80);
    setGold(14);
    setXp(0);
    setStreak(0);
    setPool(pool);
    setShop(rollShop(3, pool));
    setShopLocked(false);
    setScoutingId(null);
    setSelectedUid(null);
    setBanner(null);
    setGear({ stock: initialStock(), stored: [], equipped: {} });
    combatRef.current = null;
  }
  useEffect(() => {
    if (initialMode === 'story') startStory();
    if(initialMode === 'sandbox') handleToggleMode('sandbox');
  }, []);
  const handleRestartLobby = () => {
    resetDraft();
    setGear({ stock: initialStock(), stored: [], equipped: {} });
    const fresh = createFreshLobbyState();
    combatRef.current = null;
    setMode('waves');
    setPhase('prep');
    setRound(1);
    setHp(80);
    setGold(LOBBY_START.gold);
    setLevel(LOBBY_START.level);
    setXp(LOBBY_START.xp);
    setStreak(0);
    setPool(fresh.pool);
    setRoster(fresh.roster);
    setLobbyPlayers(fresh.players);
    setPairing(fresh.pairing);
    setScoutingId(null);
    setShop(fresh.shop);
    setShopLocked(false);
    setSelectedUid(null);
    showTempBanner('Lobby 6 nhà mới! Bấm bảng xếp hạng bên phải để soi bài đối thủ.');
  };

  function prepareBattle(preview: boolean, scout?: LobbyPlayer, rosterOverride?: typeof roster) {
    const foe = scout ?? (mode === 'waves' && !hunt ? nextOpponent : null);
    const cs = initCombatState(
      rosterOverride ?? roster,
      scout ? mirrorPlayerBoardToEnemyWave(scout) : activeEnemies,
      {
        player: cores,
        enemy: foe?.cores ?? [],
      },
      preview,
    );
    if (!scout && mode === 'waves' && hunt) tuneHunt(cs, round);
    if (!preview && (hunt || story)) rollLoot(cs.units);
    if (foe) {
      const foes = cs.units.filter((u) => u.team === 'enemy');
      (baskets[foe.id] ?? []).forEach((item, k) => {
        const u = foes[k % foes.length];
        if (!u || (u.botItems?.length ?? 0) >= GEAR_SLOTS) return;
        (u.botItems ??= []).push(-1 - item);
        wear(u, -1 - item);
      });
    }
    for (const u of cs.units)
      if (u.team === 'player') {
        for (const i of gear.equipped[u.uid] ?? []) wear(u, i);
        if (story && boon === 'Bền chí') {
          u.maxHp += 175;
          u.hp += 175;
        }
        if (story && boon === 'Trống trận') u.baseAs *= 1.16;
        if (story && boon === 'Mạch nguồn') u.ap += 25;
      }
    necklaceShields(cs);
    return cs;
  }
  const requiresChoice = story && ((round === 9 && !side) || (round === 6 && !boon));
  const ready =
    phase === 'prep' && mode !== 'sandbox' && !drafting && !market && !requiresChoice && !topFour && !duel;
  const handleStartCombat = (automatic = false) => {
    if (drafting || market || phase !== 'prep' || combatRef.current || (!automatic && boardCount === 0))
      return;
    setSelectedUid(null);
    setScoutingId(null);
    if (story && round === 9 && !side) {
      showTempBanner('Hãy chọn phe trong khung truyện bên phải.');
      return;
    }
    if (story && round === 6 && !boon) {
      showTempBanner('Hãy chọn lõi trong khung truyện bên phải.');
      return;
    }
    // Hết giờ chuẩn bị: tướng ngoài cùng bên trái hàng chờ tự ra sân tới khi đủ đội.
    let battleRoster = roster;
    if (automatic && mode !== 'sandbox') {
      const filled = autoPlaceBenchLeftmost(
        roster,
        maxBoard,
        (heroId) => HERO_MAP[heroId].stats.range > 1.5,
        (r) => resolveStarMerges(r).roster,
      );
      if (filled.placed > 0) {
        battleRoster = filled.roster;
        setRoster(filled.roster);
        showTempBanner(`Hết giờ! ${filled.placed} tướng hàng chờ tự ra sân.`);
      }
    }
    const cs = prepareBattle(false, undefined, battleRoster);
    if (mode === 'sandbox')
      for (const unit of cs.units) {
        if (unit.team === 'player' && unit.star === 3 && HERO_MAP[unit.heroId].cost === 5)
          unit.mana = unit.maxMana;
      }
    setLineup({ units: battleRoster.filter((u) => u.location.kind === 'board') });
    combatRef.current = cs;
    setCombatTick((t) => t + 1);
    setPhase('combat');
    setCountdown(3);
  };

  // A single transition owns the automatic roll, including when shop lock is consumed.
  const beginNextRound = (shopLevel: number, nextPool: typeof pool) => {
    setRound(round + 1);
    if (!shopLocked) setShop(rollShop(shopLevel, nextPool, roster));
    setShopLocked(false);
    setPhase('prep');
  };
  const handleProceedAfterCombat = () => {
    const c = combatRef.current;
    if (!c) {
      setPhase('prep');
      return;
    }

    if (mode === 'sandbox') {
      combatRef.current = null;
      setPhase('prep');
      return;
    }

    const won = c.winner === 'player';
    const loot = drops(c.units);

    const nextStreak = story ? (won ? 1 : -1) : battleStreak(round, streak, won);
    const reward = prize?.battle === c ? prize : null;
    const goldTaken = reward?.path.some((p) => p.taken && p.item === undefined && !p.remover);
    if (reward) reward.path.forEach((_, i) => collect(reward, i));
    const before = reward?.before ?? gold;
    const income = getRoundIncome(round, before, won, nextStreak, cap, story);
    // Gold picked up during round_end is already in `gold` (minus any shop purchases);
    // only add it here if the spirit never reached it.
    const nextGold = reward ? gold + (goldTaken ? 0 : reward.gold) : gold + income.total;

    const xpEarned=XP_PER_BATTLE+(won?0:(c.playerTraits.find(t=>t.id==='phuc_loc')?.activeTier??0)*4);
    const { level: nextLevel, xp: nextXp } = gainXP(level, xp, xpEarned);

    const lossDmg = won ? 0 : defeatDamage(c);
    const nextHp = Math.max(0, hp - lossDmg);
    const botLossDmg = won ? defeatDamage(c) : 0;

    if (story) {
      combatRef.current = null;
      if (!won && round === 12) {
        setPhase('prep');
        showTempBanner('Điểm lưu vòng 12 · Giữ nguyên máu, vàng, mảnh và cửa hàng.');
        return;
      }
      if (!won) {
        setHp(nextHp);
        setGold(nextGold);
        setPhase(nextHp ? 'prep' : 'defeat');
        showTempBanner('Thử lại với đội hình mới · +' + income.total + ' vàng');
        return;
      }
      if (round === chapters.length) {
        try {
          localStorage.setItem('danh-hieu-' + side, chapter.ending);
        } catch {}
        setPhase('victory');
        return;
      }

      setGold(nextGold);
      setLevel(Math.max(nextLevel, 3 + Math.floor(round / 2)));
      setXp(nextLevel < 3 + Math.floor(round / 2) ? 0 : nextXp);
      const nextPool = { ...pool };
      const recruit =
        round === 3
          ? 'au_co'
          : round === 4
            ? 'tinh_ve'
            : round === 6
              ? 'ca_ong'
              : round === 9
                ? 'thanh_giong'
                : round === 10
                  ? side
                  : null;
      let team = roster;
      if (recruit) {
        const slot = findEmptyBenchSlot(roster);
        const row = round === 3 ? 5 : 6;
        const spot = Array.from({ length: 7 }, (_, col) => col).find(
          (col) =>
            !roster.some(
              (u) => u.location.kind === 'board' && u.location.row === row && u.location.col === col,
            ),
        );
        if (slot !== -1 || spot !== undefined) {
          const ally: RosterUnit = {
            uid: nextUid('ally'),
            star: 2,
            heroId: recruit,
            location: slot !== -1 ? { kind: 'bench', slot } : { kind: 'board', row, col: spot! },
          };
          team = resolveStarMerges([...roster, ally]).roster;
          setRoster(team);
          nextPool[recruit] = Math.max(0, nextPool[recruit] - 3);
        }
      }
      setPool(nextPool);
      beginNextRound(Math.max(nextLevel, 3 + Math.floor(round / 2)), nextPool);
      showTempBanner(
        'Nhận ' + loot.map((i) => shards[i]).join(' + ') + ' · +' + (income.total + 4) + ' vàng',
      );
      return;
    }
    // Update human + opponent match results
    let updatedPlayers = lobbyPlayers.map((p) => {
      if (p.isHuman) {
        return {
          ...p,
          hp: nextHp,
          gold: nextGold,
          level: nextLevel,
          xp: nextXp,
          streak: nextStreak,
          wins: p.wins + (won ? 1 : 0),
          losses: p.losses + (won ? 0 : 1),
          alive: nextHp > 0,
          eliminatedAtRound: nextHp <= 0 ? round : p.eliminatedAtRound,
          lastOpponentId: hunt ? p.lastOpponentId : pairing.humanOpponentId,
          roster,
        };
      }
      if (!hunt && pairing.humanOpponentId && p.id === pairing.humanOpponentId && !pairing.isGhost) {
        const oppNextHp = Math.max(0, p.hp - botLossDmg);
        return {
          ...p,
          hp: oppNextHp,
          wins: p.wins + (won ? 0 : 1),
          losses: p.losses + (won ? 1 : 0),
          streak: won ? (p.streak <= 0 ? p.streak - 1 : -1) : p.streak >= 0 ? p.streak + 1 : 1,
          alive: oppNextHp > 0,
          eliminatedAtRound: oppNextHp <= 0 ? round : p.eliminatedAtRound,
          lastOpponentId: 'human',
        };
      }
      return p;
    });

    // Resolve bot-vs-bot matches honestly
    const botRes = hunt
      ? { players: updatedPlayers, pool: { ...pool }, highlights: [] }
      : resolveBotVsBotMatches(updatedPlayers, pairing, round, pool);
    updatedPlayers = botRes.players;
    let nextPool = botRes.pool;

    // Return human opponent's units if eliminated by you
    const oppAfter = pairing.humanOpponentId
      ? updatedPlayers.find((p) => p.id === pairing.humanOpponentId)
      : null;
    if (!hunt && !pairing.isGhost && oppAfter && !oppAfter.alive && botLossDmg > 0) {
      for (const u of oppAfter.roster) {
        const copies = u.star === 1 ? 1 : u.star === 2 ? 3 : 9;
        nextPool[u.heroId] = (nextPool[u.heroId] ?? 0) + copies;
      }
    }

    // Advance all living bots' economy, level, shop rolls & board placement
    const nextRound = round + (isMarket(round + 1) ? 2 : 1);
    const adv = advanceBotsEconomyAndBoards(updatedPlayers, nextRound, nextPool);
    updatedPlayers = adv.players;
    nextPool = adv.pool;

    const nextPairing = computePairings(updatedPlayers);

    setStreak(nextStreak);
    setGold(nextGold);
    setLevel(nextLevel);
    setXp(nextXp);
    setHp(nextHp);
    setPool(nextPool);
    showFour(finalists(lobbyPlayers, updatedPlayers));
    setLobbyPlayers(updatedPlayers);
    setPairing(nextPairing);
    setScoutingId(null);
    combatRef.current = null;

    if (nextHp <= 0) {
      setPhase('defeat');
      return;
    }

    const livingCount = updatedPlayers.filter((p) => p.alive).length;
    if (livingCount <= 1) {
      setPhase('victory');
      return;
    }

    beginNextRound(nextLevel, nextPool);

    const oppName = hunt?.name ?? nextOpponent?.name ?? 'đối thủ';
    const elimNote =
      hunt && won
        ? ' · ' + loot.map((i) => shards[i]).join(' + ')
        : botRes.highlights.length > 0
          ? ` · ${botRes.highlights[0]}`
          : '';
    showTempBanner(
      won
        ? `Thắng ${oppName}! +${income.total} vàng (lãi +${income.interest}${income.streakBonus ? ` · thưởng chuỗi +${income.streakBonus} vàng` : ''})${level < MAX_LEVEL ? ' · +' + xpEarned + ' XP' : ''}${elimNote}`
        : `Thua ${oppName} (-${Math.min(hp, lossDmg)} máu) · +${income.total} vàng${income.streakBonus ? ` (thưởng chuỗi thua +${income.streakBonus} vàng)` : ''}${level < MAX_LEVEL ? ' · +' + xpEarned + ' XP' : ''}${elimNote}`,
      3400,
    );
  };

  const handleSelectLeaderboardPlayer = (playerId: string) => {
    if (mode !== 'waves') return;
    if (playerId === 'human') {
      setScoutingId(null);
      return;
    }
    setSelectedUid(null);
    setScoutingId((prev) => (prev === playerId ? null : playerId));
  };

  const advanceRound = useRef(handleProceedAfterCombat);
  React.useLayoutEffect(() => {
    advanceRound.current = handleProceedAfterCombat;
  });
  useEffect(() => {
    const battle = combatRef.current;
    if (phase !== 'round_end' || duel || !battle || battle !== finishedBattle.current) return;
    const delay =
      prize?.battle === battle
        ? Math.max(0, prize.start + prize.duration - performance.now()) + 1300
        : 2400;
    const timer = window.setTimeout(() => {
      if (combatRef.current !== battle || finishedBattle.current !== battle) return;
      finishedBattle.current = null;
      advanceRound.current();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [phase, duel, prize]);

  const handleBuyXp = () => {
    if (!trading || gold < XP_COST || level >= MAX_LEVEL) return;
    setGold((g) => g - XP_COST);
    const { level: nextLevel, xp: nextXp } = gainXP(level, xp, XP_PER_PURCHASE);
    if (nextLevel > level) {
      playSfx('levelup');
      showTempBanner(`Lên Cấp ${nextLevel}! Có thể ra sân ${nextLevel} tướng.`);
    }
    setXp(nextXp);
    setLevel(nextLevel);
  };

  const lastRoll = useRef(-Infinity);
  const handleRoll = () => {
    if (!trading || (!free && gold < 2)) return;
    const now = performance.now();
    if (now - lastRoll.current < 140) return;
    lastRoll.current = now;
    if (free) rolls(free - 1);
    else setGold((g) => g - 2);
    setShop(rollShop(level, pool, roster,5,luck.current>0));
    if(luck.current>0)luck.current--;
    playSfx('roll');
  };

  const handleBuyShopSlot = (index: number) => {
    if (!trading) return;
    const slot = shop[index];
    if (!slot || !slot.heroId || slot.bought) return;
    const def = HERO_MAP[slot.heroId];
    if (gold < def.cost) return;

    const benchSlot = findEmptyBenchSlot(roster);
    const fighting = phase === 'combat';
    const timing = purchaseMergeTiming(roster, slot.heroId, fighting);
    if (benchSlot === -1 && timing !== 'now') {
      showTempBanner(
        fighting
          ? 'Hàng chờ đầy. Hãy bán bớt tướng dự bị.'
          : 'Hàng chờ đầy (9 ô)! Hãy bán bớt hoặc đưa tướng lên bàn.',
      );
      return;
    }

    const tempUnit: RosterUnit = {
      uid: nextUid('u'),
      heroId: slot.heroId,
      star: 1,
      location: { kind: 'bench', slot: Math.max(0, benchSlot) },
    };

    const { roster: merged, mergedHeroes } = resolveStarMerges(
      [...roster, tempUnit],
      fighting ? 'bench' : 'all',
    );
    setRoster(merged);
    setGold((g) => g - def.cost);
    setPool((prev) => ({ ...prev, [slot.heroId!]: Math.max(0, prev[slot.heroId!] - 1) }));
    setShop((prev) => prev.map((s, i) => (i === index ? { ...s, bought: true } : s)));

    if (mergedHeroes.length > 0) {
      const m = mergedHeroes[mergedHeroes.length - 1];
      playSfx('upgrade');
      showTempBanner(`Ghép thành công ${HERO_MAP[m.heroId].name} ${'★'.repeat(m.star)}!`, 3000);
    } else {
      playSfx('buy');
      if (timing === 'after')
        showTempBanner(def.name + ' sẽ ghép sao sau giao tranh nếu vẫn đủ 3 bản sao.');
      else if (benchSlot >= 0)
        showTempBanner(`${def.name} đã vào hàng chờ ô ${benchSlot + 1}/9 · Kéo lên sân hoặc bấm Xếp nhanh.`, 2200);
    }
  };

  useEffect(() => {
    setGear((prev) =>
      Object.keys(prev.equipped).reduce(
        (g, uid) => (roster.some((u) => u.uid === uid) ? g : forge(g, uid, -1)),
        prev,
      ),
    );
  }, [roster]);
  const sellUnit = (selectedUnit: RosterUnit) => {
    if (!selectedUnit || !trading || !roster.some((u) => u.uid === selectedUnit.uid)) return;
    if (phase === 'combat' && selectedUnit.location.kind !== 'bench') return;
    inspect(null);
    const refund = getSellValue(selectedUnit.heroId, selectedUnit.star);
    const copies = selectedUnit.star === 1 ? 1 : selectedUnit.star === 2 ? 3 : 9;
    setRoster((prev) => prev.filter((u) => u.uid !== selectedUnit.uid));
    if (mode !== 'sandbox') {
      setGold((g) => g + refund);
      setPool((prev) => ({
        ...prev,
        [selectedUnit.heroId]: prev[selectedUnit.heroId] + copies,
      }));
    }
    setSelectedUid(null);
    showTempBanner(
      mode === 'sandbox'
        ? 'Đã xóa ' + HERO_MAP[selectedUnit.heroId].name
        : 'Đã bán ' + HERO_MAP[selectedUnit.heroId].name + ' · +' + refund + ' vàng',
    );
    playSfx('sell');
  };

  useEffect(() => {
    pickShard(null);
    inspect(null);
  }, [phase, scoutingId, showShowcase, mode, round]);
  const handleSelectUnit = (uid: string) => {
    if (isScouting || phase !== 'prep') {
      inspect(inspectUnit === uid ? null : uid);
      return;
    }
    inspect(null);
    pickShard(null);
    setSelectedUid(selectedUid === uid ? null : uid);
  };
  const handleDropUnit = (uid: string, to: Place | 'sell' | null) => {
    if (!trading || isScouting || drafting || market) return;

    const unit = roster.find((u) => u.uid === uid);
    if (!unit) return;
    if (
      phase === 'combat' &&
      (unit.location.kind !== 'bench' || (to && to !== 'sell' && to.kind !== 'bench'))
    )
      return;
    inspect(null);
    pickShard(null);
    setSelectedUid(null);
    if (!to) return;
    if (to === 'sell') {
      sellUnit(unit);
      return;
    }
    const plan = movePlan(roster, uid, to, maxBoard);
    if (plan === 'full') {
      showTempBanner('Sân đã đầy. Thả lên một tướng để đổi chỗ.');
      return;
    }
    if (plan) { setRoster((prev) => relocate(prev, uid, to, maxBoard)); playSfx('place'); }
  };
  const handleSandboxAddHero = (heroId: HeroId, ultimate = false) => {
    if (!trading || mode !== 'sandbox') return;
    const promote = ultimate && HERO_MAP[heroId].cost === 5;
    if (promote && phase === 'prep') {
      const existing = roster.find((u) => u.heroId === heroId && u.location.kind === 'board');
      if (existing) {
        setRoster((prev) => prev.map((u) => (u.uid === existing.uid ? { ...u, star: 3 } : u)));
        showTempBanner(HERO_MAP[heroId].name + ' ★★★ · Bắt đầu giao tranh để xem kết liễu');
        return;
      }
    }
    let placed: RosterUnit['location'] | null = null;
    if (phase === 'prep' && boardCount < maxBoard) {
      outer: for (let r = PLAYER_ROW_START; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
          const busy = roster.some(
            (u) => u.location.kind === 'board' && u.location.row === r && u.location.col === c,
          );
          if (!busy) {
            placed = { kind: 'board', row: r, col: c };
            break outer;
          }
        }
      }
    }
    if (!placed) {
      const slot = findEmptyBenchSlot(roster);
      if (slot === -1) {
        showTempBanner('Bàn và hàng chờ đều đã đầy! Kéo tướng xuống dưới để xóa bớt.');
        return;
      }
      placed = { kind: 'bench', slot };
    }
    const newUnit: RosterUnit = {
      uid: nextUid('sb'),
      heroId,
      star: promote ? 3 : 2,
      location: placed,
    };
    setRoster((prev) => [...prev, newUnit]);
    playSfx('buy');
    showTempBanner(`Đã thêm ${HERO_MAP[heroId].name} ${promote ? '★★★' : '★★'}`);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
    if (!next) playSfx('buy');
  };

  const combat = combatRef.current;
  const hasReport = !!combat || !!previousReport;
  const report =
    reportOpen &&
    hasReport &&
    !drafting &&
    !requiresChoice &&
    !market &&
    !duel &&
    !topFour &&
    !showShowcase &&
    !showRosterModal
      ? combat
        ? { round, rows: teamReport(combat.units) }
        : previousReport
      : undefined;
  const shortcut = hasReport && !report ? <ReportButton open={() => showReport(true)} /> : null;
  function removeLoadout(uid: string) {
    const unit = roster.find((u) => u.uid === uid);
    if (!unit || !gear.equipped[uid]?.length) return showTempBanner('Tướng chưa có trang bị');
    if (phase === 'combat' && unit.location.kind === 'board')
      return showTempBanner('Chờ hết giao tranh để tháo đồ trên sân');
    if (mode !== 'sandbox') {
      if (!removers) return showTempBanner('Đã hết dụng cụ tháo đồ');
      setRemovers((n) => n - 1);
    }
    setGear((g) => forge(g, uid, -1));
    playSfx('sell');
    showTempBanner('Đã hoàn toàn bộ trang bị của ' + HERO_MAP[unit.heroId].name + ' về kho');
  }
  const toolsLeft = mode === 'sandbox' ? Infinity : removers;
  const gearTarget = roster.find((u) => u.uid === (inspectUnit ?? selectedUid));
  const reward = phase === 'round_end' && prize?.battle === combat ? prize : null;
  const running = reward && gathered < reward.path.length;
  const result =
    phase === 'round_end' &&
    !duel &&
    combat &&
    mode === 'waves' &&
    !hunt &&
    nextOpponent &&
    !pairing.isGhost
      ? playerLoss(round, combat, cores)
      : null;
  const loser = combat?.winner === 'player' ? nextOpponent?.id : 'human';
  // Show the settled HP immediately after impact while preserving the original values
  // until the next-round transaction resolves all pairings.
  const displayedPlayers = result
    ? lobbyPlayers.map((p) => (p.id === loser ? { ...p, hp: Math.max(0, p.hp - result.total) } : p))
    : lobbyPlayers;
  const afterHit = result && loser === 'human' ? Math.max(0, hp - result.total) : hp;
  const hitPlayer = result ? lobbyPlayers.find((p) => p.id === loser) : undefined;

  const target = inspectUnit ?? (!isScouting && phase === 'prep' ? selectedUnit?.uid : null);
  const info = useMemo(() => {
    if (target === null) return null;
    const member = displayedRoster.find((u) => u.uid === target);
    const bench = member?.location.kind === 'bench';
    const live = !isScouting && phase !== 'prep' && !bench && combat;
    let state: CombatState;
    if (bench && member) {
      state = initCombatState(
        [{ ...member, location: { kind: 'board', row: 7, col: 0 } }],
        [],
        {player: isScouting ? scoutedPlayer?.cores ?? [] : cores, enemy: []},
        true,
      );
      if (!isScouting) for (const item of gear.equipped[member.uid] ?? []) wear(state.units[0], item);
    } else state = live || prepareBattle(true, isScouting && scoutedPlayer ? scoutedPlayer : undefined);
    const foeIndex =
      typeof target === 'number'
        ? target
        : isScouting && !bench
          ? displayedRoster.filter((u) => u.location.kind === 'board').findIndex((u) => u.uid === target)
          : -1;
    const unit =
      foeIndex >= 0
        ? state.units.filter((u) => u.team === 'enemy')[foeIndex]
        : state.units.find((u) => u.uid === target);
    if (!unit) return null;
    const items =
      unit.botItems ?? (unit.team === 'player' && !isScouting ? displayedGear[unit.uid] : undefined) ?? [];
    const location = bench
      ? 'Dự bị'
      : (unit.team === 'enemy' ? 'Đối thủ' : 'Đồng minh') + (live ? ' · Giao chiến' : ' · Đầu trận');
    return { state, unit, items, location };
  }, [
    target,
    displayedRoster,
    displayedGear,
    isScouting,
    phase,
    combat,
    gear,
    scoutedPlayer,
    activeEnemies,
    cores,
    boon,
    baskets,
    story,
    mode,
    hunt,
    nextOpponent,
    roster,
  ]);

  return (
    <TraitTeam.Provider
      value={{
        traits: activeTraits,
        roster: displayedRoster,
        shop: isScouting || mode === 'sandbox' ? [] : shop,
      }}
    >
      <div
        className={`game-shell ${phase === 'combat' && combat?.finale ? 'in-execution' : ''} ${running ? 'nghe-run' : reward ? 'nghe-done' : ''} ${mode === 'waves' ? 'has-lb' : ''}`}
      >
        {duel && (
          <Finale
            duel={duel}
            done={() => {
              if (combatRef.current === combat && combat) {
                setDuel(null);
                finishRewards(combat);
              }
            }}
          />
        )}
        {topFour && <TopFour players={topFour} pet={pet} close={() => showFour(null)} />}
        {topFour ? null : drafting ? (
          <CoreDraft key={'core-' + round} roster={roster} pool={pool} chosen={cores} pick={selectCore} />
        ) : market ? (
          <Market
            roster={roster}
            gear={gear}
            pet={pet}
            players={lobbyPlayers}
            round={round}
            pool={pool}
            pick={(sales) => {
              const next = { ...baskets };
              const stock = { ...pool };
              const updated = lobbyPlayers.map((p) => {
                const prize = sales[p.id];
                if (!prize) return p;
                const gift = receiveOffer(p.isHuman ? roster : p.roster, prize, nextUid('market'), stock);
                if (p.isHuman) {
                  awardShard(prize.shard);
                  setRoster(gift.roster);
                  if (gift.cash) setGold((g) => g + gift.cash);
                  showTempBanner(
                    (gift.cash ? 'Hàng chờ đầy · +' + gift.cash + ' vàng' : HERO_MAP[prize.heroId].name) +
                      ' · ' +
                      shards[prize.shard] +
                      ' về kho',
                  );
                } else next[p.id] = [...(next[p.id] ?? []), prize.shard];
                return {
                  ...p,
                  roster: gift.roster,
                  gold: p.gold + gift.cash,
                  marketPieces: (p.marketPieces ?? 0) + 1,
                };
              });
              setPool(stock);
              stockBots(next);
              setLobbyPlayers(updated);
              setRound(round + 1);
              playSfx('upgrade');
            }}
          />
        ) : null}
        {cores.length > 0 && (
          <div className="chosen">
            {cores.map((id) => (
              <span key={id} title={augments[id].effect}>
                <Medal id={id} /> {augments[id].name}
              </span>
            ))}
          </div>
        )}
        {!showShowcase && (
          <ArenaScene
            lite={lite}
            courtId={courtId}
            pet={pet}
            prize={reward}
            onPickup={(index) => {
              if (reward) collect(reward, index);
              else if (phase === 'combat' && combat && combatRef.current === combat) {
                const u = combat.units[index];
                if (!u || u.alive || u.lootTaken || u.loot === undefined) return;
                u.lootTaken = true;
                showTempBanner(pets[pet].name + ' đã nhặt ' + shards[u.loot], 1400);
                awardShard(u.loot);
              }
            }}
            paused={market || drafting || !!duel || !!topFour}
            equipment={displayedGear}
            phase={phase}
            roster={displayedRoster}
            waveEnemies={activeEnemies}
            combat={combat}
            selectedUid={selectedUid}
            isScouting={isScouting}
            onSelectUnit={handleSelectUnit}
            onDropUnit={handleDropUnit}
            cap={maxBoard}
            sandbox={mode === 'sandbox'}
            onInspectEnemy={(i) => {
              setSelectedUid(null);
              inspect(i === inspectUnit ? null : i);
            }}
          />
        )}

        {mode !== 'sandbox' && !showShowcase && (
          <RoundTrail
            fill={ready ? prepFill : undefined}
            key={round}
            round={round}
            story={story}
            side={side}
            opponent={nextOpponent?.name}
          />
        )}
        {leaving && <div className="exit-lobby"><section><h2>Về sảnh chính?</h2>
          <p>Ván hiện tại sẽ kết thúc. XP mùa đã nhận được giữ lại.</p>
          <button className="rb-btn" onClick={()=>leave(false)}>Ở lại</button>
          <button className="rb-btn" onClick={home}>Về sảnh</button></section></div>}
        <TopHud
          home={()=>leave(true)}
          pet={pet}
          choosePet={(id) => {
            selectPet(id);
            localStorage.setItem('than-thu', id);
            showTempBanner(pets[id].name + ' · Nhấp chuột phải để di chuyển');
          }}
          mode={mode}
          phase={phase}
          round={round}
          maxRounds={story ? chapters.length : 0}
          waveTitle={
            hunt
              ? 'Vòng quái'
              : story
                ? chapter.name
                : nextOpponent
                  ? `Đối thủ: ${nextOpponent.name}`
                  : 'Chế độ Thử Chiêu'
          }
          waveSubtitle={
            hunt
              ? hunt.name
              : story
                ? 'Cốt truyện'
                : nextOpponent
                  ? nextOpponent.compName
                  : '61 tướng đầy đủ'
          }
          hp={afterHit}
          boardCount={boardCount}
          maxBoard={maxBoard}
          speed={speed}
          muted={muted}
          lite={lite}
          courtId={courtId}
          onToggleLite={() => { localStorage.setItem('lite', lite ? 'off' : 'on'); setLite(!lite); }}
          onSelectCourt={(n) => {
            setCourtId(n);
            localStorage.setItem('court', String(n));
            const url = new URL(location.href);
            url.searchParams.delete('san');
            if (url.href !== location.href) history.replaceState(history.state, '', url);
          }}
          onStartCombat={() => handleStartCombat()}
          countdown={
            ready ? (
              <PrepClock
                fill={prepFill}
                key={session + '-' + round}
                paused={showShowcase}
                onEnd={() => handleStartCombat(true)}
              />
            ) : null
          }
          onToggleMode={handleToggleMode}
          onToggleSpeed={() => setSpeed((s) => (s === 1 ? 2 : 1))}
          onToggleMute={handleToggleMute}
          onOpenRoster={() => {
            setInspectHeroId('son_tinh');
            setShowRosterModal(true);
          }}
          onOpenShowcase={() => setShowShowcase(true)}
          onRestart={() =>
            story
              ? startStory()
              : mode === 'sandbox'
                ? (saveReport(undefined),
                  setRoster(buildSandboxRoster()),
                  setGear({ stock: shards.map(() => 6), stored: [], equipped: {} }),
                  setPhase('prep'),
                  (combatRef.current = null))
                : handleRestartLobby()
          }
        />

        {phase === 'combat' && (
          <button
            id="skip"
            className="forgeBtn"
            onClick={() => {
              const battle = combatRef.current;
              if (!battle) return;
              for (let k = 0; k < 4200 && !battle.finished; k++) stepCombat(battle, 1 / 40);
              if (battle.finished) finishBattle(battle);
            }}
          >
            {combat?.finale ? 'Bỏ qua »' : 'Xem kết quả ngay'}
          </button>
        )}
        {report && (
          <BattleReport
            {...report}
            label={mode === 'waves' ? roundLabel(report.round) : String(report.round)}
            live={phase === 'combat'}
            close={() => showReport(false)}
          />
        )}
        {mode !== 'waves' && !(story && phase === 'prep') && shortcut && (
          <div className="report-shortcut">{shortcut}</div>
        )}
        {story && phase === 'prep' && !report && (
          <aside className="chronicle">
            {shortcut && <div>{shortcut}</div>}
            <small>
              HỒI {act} · {['BIỂN ĐỘNG', 'LẤP BIỂN CỨU NẠN', 'TRANH HÙNG'][act - 1]}
            </small>
            <h3>{chapter.name}</h3>
            <p>
              <b>Hương Nhi</b> · {chapter.story}
            </p>
            <p>
              <b>Như Nguyệt</b> · {chapter.tip}
            </p>
            {round === 6 && !boon && (
              <CoreTimer expire={() => pickBoon(boons[Math.floor(Math.random() * boons.length)])} />
            )}
            {round === 6 &&
              !boon &&
              boons.map((name, i) => (
                <button key={name} onClick={() => pickBoon(name)}>
                  <Medal id={augments.length + i} /> {name} · {['+175 máu', '+16% tốc đánh', '+25 phép'][i]}
                </button>
              ))}
            {round === 9 && !side && (
              <>
                <button onClick={() => pickSide('son_tinh')}>Phe Sơn</button>
                <button onClick={() => pickSide('thuy_tinh')}>Phe Thủy</button>
              </>
            )}
            {boon && (
              <div>
                <Medal id={augments.length + boons.indexOf(boon)} /> {boon}{' '}
                {side && ' · Phe ' + (side === 'son_tinh' ? 'Sơn' : 'Thủy')}
              </div>
            )}
            <strong>Thắng trận nhận mảnh ngẫu nhiên</strong>
          </aside>
        )}
        {phase === 'prep' && !isScouting && (
          <Forge
            toolsLeft={toolsLeft}
            removeLoadout={removeLoadout}
            gear={gear}
            selected={gearTarget?.uid ?? null}
            roster={roster}
            onChange={setGear}
          />
        )}
        {trading &&
          !duel &&
          !isScouting &&
          !showShowcase &&
          !drafting &&
          !market && (
            <Inventory
              focus={focusShard}
              pick={pickShard}
              gear={gear}
              selected={gearTarget?.uid ?? null}
              toolsLeft={toolsLeft}
              removeLoadout={removeLoadout}
              roster={roster}
              onChange={changeGear}
              notify={showTempBanner}
            />
          )}
        {info && !drafting && !market && !showShowcase && (
          <UnitInfo
            {...info}
            close={() => {
              inspect(null);
              setSelectedUid(null);
            }}
          />
        )}
        <TraitPanel />

        {/* Right-Side 6-Player TFT Leaderboard (sorted live by HP) */}
        {mode === 'waves' && !report && (
          <LeaderboardRail
            report={shortcut}
            pet={pet}
            players={displayedPlayers}
            scoutingId={scoutingId}
            round={round}
            currentOpponentId={hunt || market ? null : pairing.humanOpponentId}
            onSelectPlayer={handleSelectLeaderboardPlayer}
          />
        )}

        {/* Scouting Overlay Banner */}
        {isScouting && scoutedPlayer && (
          <div className="scout-banner" role="status">
            <Eye size={15} />
            <span>
              Đang soi sân: <strong>{scoutedPlayer.name}</strong> · Hạng #{scoutRank} · {scoutedPlayer.hp}{' '}
              máu · Cấp {scoutedPlayer.level} ({scoutedPlayer.compName}){' '}
              {scoutedPlayer.cores?.map((id) => (
                <span key={id}>
                  <Medal id={id} /> {augments[id].name}{' '}
                </span>
              ))}
            </span>
            <button id="btn-return-home" className="scout-return-btn" onClick={() => setScoutingId(null)}>
              <ArrowLeft size={13} />
              <span>Về sân mình</span>
            </button>
          </div>
        )}

        {!isScouting && banner && <div className="hint-banner">{banner}</div>}

        {/* Live Combat Callout Ticker */}
        {!isScouting &&
          combat &&
          combat.logs.length > 0 &&
          (phase === 'combat' || phase === 'round_end') && (
            <div className="combat-feed" aria-live="polite">
              {combat.logs.slice(0, 3).map((entry) => (
                <div key={entry.id} className="feed-entry" style={{ borderLeftColor: entry.color }}>
                  {entry.text}
                </div>
              ))}
            </div>
          )}

        {/* Round Result Banner */}
        <ItemTooltip />
        {!duel && phase === 'round_end' && combat && (
          <div className={`round-banner ${combat.winner === 'player' ? 'victory' : 'defeat'}`}>
            <h2>
              {running
                ? 'Di chuột/chạm để linh thú chạy nhặt thưởng · ' + gathered + '/' + reward.path.length
                : combat.winner === 'player'
                  ? 'Chiến Thắng!'
                  : 'Thất Bại'}
            </h2>
            {seasonPoints.current>0 &&
              <div style={{color:'#ffda80'}}>+{seasonPoints.current} XP mùa</div>}
            {reward && !running && (
              <strong style={{ color: '#ffd574' }}>
                {pets[pet].name} đã nhặt +{reward.gold} vàng
              </strong>
            )}
            <p>
              {story
                ? combat.winner === 'player'
                  ? chapter.ending
                  : round === 12
                    ? 'Quay về điểm lưu vòng 12. Không nhận thêm vàng hoặc mảnh.'
                    : 'Yêu khí chưa tan. Hãy chỉnh đội hình và thử lại hồi này.'
                : mode === 'sandbox'
                  ? 'Bấm quay lại để đổi đội hình và thử chiêu tiếp!'
                  : combat.winner === 'player'
                    ? `Hạ gục ${hunt?.name ?? nextOpponent?.name ?? 'đối thủ'} trong ${combat.elapsed.toFixed(1)}s.`
                    : `${hunt?.name ?? nextOpponent?.name ?? 'Đối thủ'} còn ${combat.units.filter((u) => u.alive && !u.tower && u.team === 'enemy').length} tướng sống sót.`}
            </p>
            {result && hitPlayer && !running && (
              <div className="loss-breakdown">
                <strong>
                  {hitPlayer.name} −{Math.min(hitPlayer.hp, result.total)} máu · {hitPlayer.hp} →{' '}
                  {Math.max(0, hitPlayer.hp - result.total)}
                </strong>
                <span>
                  Giai đoạn {result.stage} ({result.base}) + {result.units} tướng sống sót
                  {result.extra > 0 ? ' + 2 từ lõi Yêu Quái' : ''} = {result.total} sát thương
                </span>
              </div>
            )}
            {combat.winner === 'player' && drops(combat.units).length > 0 && (
              <div className="lootWon">
                {reward?.path.some((p) => p.remover) && <span>Dụng cụ tháo đồ ×1</span>}
                {drops(combat.units).map((i, k) => (
                  <span key={k}>
                    <Item id={-1 - i} size={31} />
                    {shards[i]}
                  </span>
                ))}
              </div>
            )}
            {!running && (
              <small>
                {mode === 'sandbox'
                  ? 'Tự động trở về sân tập'
                  : story && combat.winner !== 'player'
                    ? 'Đang tổng kết trận đấu…'
                    : 'Đang tổng kết vòng đấu…'}
              </small>
            )}
          </div>
        )}

        {(phase === 'victory' || phase === 'defeat') && (
          <div className={`round-banner ${phase}`}>
            <h2>
              {story
                ? phase === 'victory'
                  ? 'Tản Viên bình yên'
                  : 'Hành trình dang dở'
                : phase === 'victory'
                  ? 'Hạng #1 · Quán Quân!'
                  : `Hạng #${finalHumanRank} / 6`}
            </h2>
            <p>
              {story
                ? phase === 'victory'
                  ? chapter.ending
                  : 'Bạn đã tới ' + chapter.name
                : phase === 'victory'
                  ? 'Bạn đã đánh bại toàn bộ 5 nhà trong Lobby Sơn Thủy!'
                  : 'Hết máu sau hành trình — thử lại lobby mới nhé!'}
            </p>
            <button className="rb-btn" onClick={home}>Về sảnh chính</button>
            <button
              id="btn-play-again"
              className="rb-btn"
              onClick={story ? startStory : handleRestartLobby}
            >
              {story ? 'Chơi lại câu chuyện' : 'Chơi lobby mới'}
            </button>
          </div>
        )}

        {(phase === 'prep' || phase === 'combat') && !isScouting && !showShowcase && !drafting && !market && (
          <>
            {phase === 'prep' && (<div
              role="status"
              style={{
                position: 'fixed', top: 104, left: '50%', transform: 'translateX(-50%)', zIndex: 45,
                display: 'flex', gap: 14, padding: '5px 14px', borderRadius: 999, pointerEvents: 'none',
                background: 'rgba(20,14,10,.88)', border: '1px solid rgba(242,193,78,.5)',
                color: '#ffe8b0', fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap',
              }}
            >
              <span style={{ color: '#ff9d8a' }}>
                ▲ Đội địch phía trên: {hunt?.name ?? (story ? chapter.name : nextOpponent?.name ?? 'Đối thủ')} · {activeEnemies.length} tướng
              </span>
              <span style={{ color: missingOnBoard && benchUnits.length ? '#ffd166' : '#9fe8c0' }}>
                ▼ Đội bạn phía dưới: {boardCount}/{maxBoard} trên sân
                {formation.message
                  ? ` · ${formation.message} Kéo tướng từ hàng chờ lên sân!`
                  : boardCount < maxBoard
                    ? ` · còn thiếu ${maxBoard - boardCount}, mua thêm tướng ở cửa hàng`
                    : ' · đã xếp đủ'}
              </span>
              {canAutoFill && (
                <button type="button" onClick={autoFillBoard} style={{
                  pointerEvents: 'auto', padding: '2px 10px', borderRadius: 999, fontWeight: 800,
                  fontSize: 12, border: '1px solid #8cf0e7', color: '#fff', cursor: 'pointer',
                  background: 'linear-gradient(180deg,#28a99e,#186f68)', whiteSpace: 'nowrap',
                }}>⚡ Xếp nhanh +{Math.min(missingOnBoard, benchUnits.length)}</button>
              )}
            </div>)}
          </>
        )}

        {countdown > 0 && (
          <div aria-live="assertive" style={{position:'fixed',inset:0,zIndex:80,display:'grid',placeItems:'center',pointerEvents:'none',background:'radial-gradient(circle,transparent 30%,rgba(10,5,2,.45) 100%)'}}>
            <div key={countdown} style={{textAlign:'center',color:'#ffe8b0',textShadow:'0 4px 24px rgba(0,0,0,.8)'}}>
              <div style={{fontSize:22,fontWeight:800,letterSpacing:2}}>VÒNG {round} · CHUẨN BỊ GIAO TRANH</div>
              <div style={{fontSize:150,fontWeight:900,lineHeight:1.05}}>{countdown}</div>
            </div>
          </div>
        )}
        <ShopBar
          free={free}
          cap={cap}
          mode={mode}
          phase={phase}
          gold={gold}
          level={level}
          xp={xp}
          shop={shop}
          shopLocked={shopLocked}
          roster={roster}
          onSell={sellUnit}
          onBuyXp={handleBuyXp}
          onRoll={handleRoll}
          onToggleLock={() => setShopLocked((l) => !l)}
          onBuyShopSlot={handleBuyShopSlot}
          onSandboxAddHero={handleSandboxAddHero}
          onInspectHero={(id) => {
            setInspectHeroId(id);
            setShowRosterModal(true);
          }}
        />

        <HeroDetailModal
          heroId={inspectHeroId}
          showAllRoster={showRosterModal}
          onSelectHero={(id) => setInspectHeroId(id)}
          onClose={() => {
            setInspectHeroId(null);
            setShowRosterModal(false);
          }}
        />

        <ModelShowcaseModal open={showShowcase} onClose={() => setShowShowcase(false)} />
      </div>
    </TraitTeam.Provider>
  );
};

export default App;

const PREP_MS = 20000;
function PrepClock({
  fill,
  paused,
  onEnd,
}: {
  fill: React.RefObject<HTMLSpanElement | null>;
  paused: boolean;
  onEnd: () => void;
}) {
  const remaining = useRef(PREP_MS);
  const [seconds, setSeconds] = useState(PREP_MS / 1000);
  const expire = React.useEffectEvent(onEnd);
  useEffect(() => {
    if (paused) return;
    const deadline = performance.now() + remaining.current;
    setPrepDeadline(deadline);
    const bar = fill.current;
    const animation = bar?.animate(
      [{ transform: 'scaleX(' + remaining.current / PREP_MS + ')' }, { transform: 'scaleX(0)' }],
      { duration: remaining.current, fill: 'forwards' },
    );
    let timer = 0;
    function tick() {
      const left = deadline - performance.now();
      if (left <= 0) {
        expire();
        return;
      }
      const n = Math.ceil(left / 1000);
      setSeconds(n);
      bar?.classList.toggle('urgent', n <= 5);
      timer = window.setTimeout(tick, Math.max(1, left - (n - 1) * 1000));
    }
    tick();
    return () => {
      clearTimeout(timer);
      animation?.cancel();
      setPrepDeadline(0);
      remaining.current = Math.max(0, deadline - performance.now());
    };
  }, [paused, fill]);
  return (
    <strong
      role="timer"
      aria-label="Thời gian chuẩn bị"
      style={{ fontVariantNumeric: 'tabular-nums', color: seconds <= 5 ? '#ffe15a' : '#fff0c5' }}
    >
      {seconds}s
    </strong>
  );
}
