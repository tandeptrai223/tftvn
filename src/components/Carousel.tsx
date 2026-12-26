import { DongSon } from './DongSon';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { HERO_MAP, type HeroId } from '../data/heroes';
import { shards, effects } from '../data/quest';
import { savedPet, type PetId } from '../data/pets';
import { createInitialPool } from '../engine/economy';
import { createInitialLobby, type LobbyPlayer } from '../engine/lobby';
import { stageOf, roundLabel } from '../engine/calendar';
import {
  carouselOffers,
  createRace,
  stepRace,
  unlock,
  closing,
  type Race,
  type Offer,
} from '../engine/carousel';
import { playSfx, unlockAudio } from '../engine/sound';
import { marketOrder } from './Festival';
import { Item, ItemTooltip } from './Inventory';
import { HomeBoard } from './HomeBoard';
import type { RosterUnit } from '../engine/types';
import type { Gear } from '../data/quest';
import { House } from 'lucide-react';
import { HeroModel3D } from './models3d/HeroModel3D';
import { familiar } from './Finale';
import { rank, readSeason } from '../data/season';
import { Companion } from './Nghe';
import { ImperialGate } from './Imperial';
import './carousel.css';

function Figures({ race, pet }: { race: Race; pet: PetId }) {
  const root = useRef<Group>(null!);
  const level = useMemo(() => rank(readSeason(), pet), [pet]);
  useFrame(({ viewport }, dt) => {
    root.current.children.forEach((g, i) => {
      const slot = race.slots[i],
        p = slot ?? race.runners[i - race.slots.length];
      const moving = Math.abs(p.dx) + Math.abs(p.dy) > 1e-8;
      const angle = moving ? Math.atan2(p.dx * viewport.width, (p.dy * viewport.height) / 0.6) : 0;
      const diff = angle - g.rotation.y;
      g.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 17));
      g.position.set((p.x - 0.5) * viewport.width, 0, ((p.y - 0.5) * viewport.height) / 0.6);
      g.scale.setScalar(Math.min(viewport.height / 11, viewport.width / 14) * (slot ? 0.91 : 1));
      if (!slot && moving) {
        const runner = race.runners[i - race.slots.length];
        if (!runner.player.isHuman || level !== 3 || pet === 'ly') {
          g.position.y = 0.11 * Math.abs(Math.sin(race.elapsed * 12 + i));
        }
      }
    });
  });
  return (
    <>
      <hemisphereLight args={['#fff2cf', '#728994', 1.8]} />
      <directionalLight position={[4, 9, 6]} intensity={2.6} />
      <group ref={root}>
        {race.slots.map(({ item, arrived, owner }, i) => (
          <group key={'h' + i}>
            <HeroModel3D
              heroId={item.heroId}
              star={1}
              team="player"
              animState={arrived ? 'idle' : 'walk'}
              strideRate={owner < 0 ? 0.62 : 1.4}
            />
          </group>
        ))}
        {race.runners.map((p) => (
          <group key={p.player.id}>
            <Companion portrait runner={p} level={p.player.isHuman ? level : 1} pet={familiar(p.player, pet)} prize={null} />
          </group>
        ))}
      </group>
    </>
  );
}
export function Market({
  roster,
  gear,
  practice = false,
  players,
  pet,
  round,
  pool,
  pick,
}: {
  roster: RosterUnit[];
  gear: Gear;
  practice?: boolean;
  players: LobbyPlayer[];
  pet: PetId;
  round: number;
  pool: Record<HeroId, number>;
  pick: (rewards: Record<string, Offer>) => void;
}) {
  const [home, setHome] = useState(false);
  const [hover, inspect] = useState(-1);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'KeyH') setHome((h) => !h);
      if (e.key === 'Escape') setHome(false);
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  const [missed, setMissed] = useState(false);
  const [race] = useState(() => createRace(marketOrder(players), carouselOffers(pool, stageOf(round))));
  const [, redraw] = useState(0);
  const finish = useRef(pick);
  finish.current = pick;
  const floor = useRef<HTMLDivElement>(null);
  const me = race.runners[race.human];
  const opens = unlock(race.human);
  useEffect(() => {
    const nodes = floor.current!.querySelectorAll<HTMLElement>('[data-orbit]');
    let frame = 0,
      previous = performance.now(),
      label = '';
    const run = (now: number) => {
      let delta = Math.max(0, (now - previous) / 1000);
      previous = now;
      const before = me.chosen,
        aiming = me.target;
      while (delta > 0 && !race.finished) {
        const dt = Math.min(delta, 0.04);
        stepRace(race, dt);
        delta -= dt;
      }
      if (race.finished) race.elapsed += delta;
      if (aiming >= 0 && me.target < 0 && me.chosen < 0) setMissed(true);
      if (before < 0 && me.chosen >= 0) playSfx('buy');
      if (race.finished && race.elapsed - race.finished > 0.85) {
        finish.current(
          Object.fromEntries(
            race.runners.filter((p) => p.chosen >= 0).map((p) => [p.player.id, race.slots[p.chosen].item]),
          ),
        );
        return;
      }
      const state =
        Math.floor(race.elapsed * 2) +
        '/' +
        race.runners.map((p) => p.chosen).join(',') +
        race.slots.map((s) => Number(s.arrived)).join('');
      if (state !== label) {
        label = state;
        redraw((n) => n + 1);
      }
      if (floor.current) {
        nodes.forEach((node, i) => {
          const pt = race.slots[i] ?? race.runners[i - race.slots.length];
          node.style.left = pt.x * 100 + '%';
          node.style.top = pt.y * 100 + '%';
        });
      }
      frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [race, me]);
  function steer(i: number) {
    if (race.elapsed >= closing || me.chosen >= 0 || race.slots[i].owner >= 0) return;
    setMissed(false);
    me.target = i;
    me.dest = null;
    redraw((n) => n + 1);
  }
  const selected = race.slots[me.chosen >= 0 ? me.chosen : me.target]?.item;
  const waiting = Math.max(0, Math.ceil(opens - race.elapsed));
  return (
    <div
      className={home ? 'lotus-market with-home' : 'lotus-market'}
      role="dialog"
      aria-label="Chợ phiên"
      onContextMenu={(e) => e.preventDefault()}
    >
      <ImperialGate />
      {home ? (
        <HomeBoard
          roster={roster}
          gear={gear}
          practice={practice}
          seconds={Math.max(0, Math.ceil(closing - race.elapsed))}
          close={() => setHome(false)}
          part={race.slots[hover]?.owner === -1 ? race.slots[hover].item.shard : selected?.shard}
        />
      ) : (
        <button className="peek-open" title="Xem sân nhà (H)" onClick={() => setHome(true)}>
          <House size={17} />
          Xem sân nhà
        </button>
      )}
      {practice && <ItemTooltip />}
      <header>
        <small>PHỐ HIẾN　◆　VÒNG {roundLabel(round)}</small>
        <h2>Chợ phiên</h2>
        <p>
          {me.chosen >= 0
            ? race.slots[me.chosen].arrived
              ? 'Đã về vị trí'
              : 'Đang dắt tướng về'
            : waiting
              ? 'Mở lượt sau ' + waiting + ' giây'
              : missed
                ? 'Tướng đã có người lấy · Chọn lại'
                : 'Đến lượt bạn'}
          {selected
            ? '　·　' + HERO_MAP[selected.heroId].name + '　+　' + shards[selected.shard]
            : missed
              ? ''
              : '　·　Hai nhà ít máu nhất đi trước'}
        </p>
      </header>
      <div
        ref={floor}
        className="lotus-floor"
        onPointerDown={(e) => {
          if (race.elapsed >= closing || me.chosen >= 0 || (e.target as Element).closest('button')) return;
          const rect = e.currentTarget.getBoundingClientRect();
          setMissed(false);
          me.target = -1;
          me.dest = { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height };
          redraw((n) => n + 1);
        }}
      >
        <div className="lotus-drum">
          <DongSon />
          <div>
            <b>{Math.max(0, Math.ceil(closing - race.elapsed))}</b>
            <small>GIÂY</small>
          </div>
        </div>
        <div className="lotus-models">
          <Canvas
            orthographic
            camera={{ position: [0, 15, 20], zoom: 48 }}
            dpr={1}
            gl={{ alpha: true, antialias: true }}
          >
            <Figures race={race} pet={pet} />
          </Canvas>
        </div>
        {race.slots.map(({ item, owner }, i) => {
          const hero = HERO_MAP[item.heroId],
            title =
              hero.name + ' · ' + hero.cost + ' vàng · ' + shards[item.shard] + ' ' + effects[item.shard];
          return (
            <button
              data-orbit
              key={i}
              disabled={owner >= 0}
              data-claimed={owner >= 0}
              data-arrived={race.slots[i].arrived}
              className="lotus-offer"
              onMouseEnter={() => inspect(i)}
              onMouseLeave={() => inspect(-1)}
              aria-pressed={me.target === i}
              aria-label={title}
              title={title}
              onPointerDown={(e) => {
                e.stopPropagation();
                steer(i);
              }}
              onClick={(e) => {
                if (!e.detail) steer(i);
              }}
            >
              <Item id={-1 - item.shard} size={32} />
              <span>
                {hero.name} <b>{hero.cost}g</b>
              </span>
            </button>
          );
        })}
        {race.runners.map((p, i) => (
          <div
            data-orbit
            key={p.player.id}
            className="lotus-pet"
            data-self={p === me}
            data-locked={race.elapsed < unlock(i)}
          >
            <span>
              {p === me ? 'Bạn' : p.player.name} · {p.player.hp} ♥
              {race.elapsed < unlock(i) ? ' · ' + Math.ceil(unlock(i) - race.elapsed) + 's' : ''}
            </span>
          </div>
        ))}
      </div>
      <footer>
        {me.chosen >= 0
          ? 'Tướng về hàng chờ · Mảnh đồ về kho'
          : 'Nhấp phải hoặc chạm để di chuyển · Chọn tướng để đuổi theo · Hết giờ tự nhặt'}
      </footer>
    </div>
  );
}

// Isolated practice lobby, never grants units to an active match.
export function MarketPreview() {
  const [lobby] = useState(() => {
    const pool = createInitialPool();
    const players = createInitialLobby(pool, []).map((p, i) => ({ ...p, hp: [48, 62, 29, 57, 39, 76][i] }));
    const roster: RosterUnit[] = [
      { uid: 'a', heroId: 'thach_sanh', star: 2, location: { kind: 'board', row: 4, col: 2 } },
      { uid: 'b', heroId: 'kim_quy', star: 2, location: { kind: 'board', row: 4, col: 4 } },
      { uid: 'c', heroId: 'tam', star: 1, location: { kind: 'board', row: 7, col: 1 } },
      { uid: 'd', heroId: 'mai_an_tiem', star: 2, location: { kind: 'board', row: 7, col: 5 } },
      { uid: 'e', heroId: 'au_co', star: 1, location: { kind: 'bench', slot: 0 } },
      { uid: 'f', heroId: 'tam', star: 1, location: { kind: 'bench', slot: 3 } },
    ];
    return {
      pool,
      players,
      roster,
      practice: true,
      gear: { stock: [2, 1, 0, 1, 0, 0, 1, 0], stored: [1], equipped: { a: [-1], d: [0] } },
    };
  });
  const [result, show] = useState<Offer | null>(null);
  useEffect(() => {
    window.addEventListener('pointerdown', unlockAudio);
    return () => window.removeEventListener('pointerdown', unlockAudio);
  }, []);
  if (!result)
    return <Market {...lobby} round={14} pet={savedPet()} pick={(rewards) => show(rewards.human)} />;
  const hero = HERO_MAP[result.heroId];
  return (
    <div className="lotus-market lotus-result">
      <ImperialGate />
      <section>
        <small>CHỢ PHIÊN · TẬP LUYỆN</small>
        <img src={hero.portrait} alt={hero.name} />
        <h2>{hero.name}</h2>
        <p>
          <Item id={-1 - result.shard} size={36} /> {shards[result.shard]} · {effects[result.shard]}
        </p>
        <button onClick={() => show(null)}>Thử lại</button>
        <a href="?san=hue">Vào trận</a>
      </section>
    </div>
  );
}
