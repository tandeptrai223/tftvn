import {CourtEvolution,courtPalette} from './CourtEvolution';
import {openCourt,readSeason} from '../data/season';
import { Execution, ExecutionTitle } from './Execution';
import { CourtFrame } from './CourtFrame';
import type { PetId } from '../data/pets';
import { Companion, type Prize } from './Nghe';
import { FormationDrag, type DragProps } from './FormationDrag';
import { HueCourt } from './HueCourt';
import { courts, CourtDecor, HUE_COURT, MARSH } from './Courts';
import { RiverCourt, Water, engrave } from './RiverCourt';
import React, { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import {
  BENCH_SIZE,
  BOARD_COLS,
  BOARD_ROWS,
  HEX_RADIUS,
  PLAYER_ROW_START,
  benchSlotToWorld,
  oddRToWorld,
} from '../engine/hex';
import type { CombatState, GamePhase } from '../engine/types';
import type { WaveUnitPlacement } from '../data/waves';
import { Unit3D } from './Unit3D';
import { VfxLayer3D } from './VfxLayer3D';

interface ArenaSceneProps extends DragProps {
  pet: PetId;
  paused?: boolean;
  prize: Prize | null;
  onPickup: (index: number) => void;
  equipment: Record<string, number[]>;
  phase: GamePhase;
  waveEnemies: WaveUnitPlacement[];
  combat: CombatState | null;
  selectedUid: string | null;
  isScouting?: boolean;
  onInspectEnemy: (index: number) => void;
}

const BackdropPanorama: React.FC = () => {
  const tex = useTexture('/assets/arena_backdrop.jpg');
  tex.colorSpace = THREE.SRGBColorSpace;
  return (
    <mesh position={[0, 3.2, -16]} rotation={[-0.18, 0, 0]} receiveShadow={false}>
      <planeGeometry args={[44, 24.5]} />
      <meshBasicMaterial map={tex} toneMapped={false} fog={false} />
    </mesh>
  );
};

const AnimatedSeaAndLanterns = ({ id }: { id: number }) => {
  const seaRef = useRef<THREE.Mesh>(null);
  const lanternRefs = useRef<Array<THREE.Group | null>>([]);
  const cloudsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (seaRef.current) {
      seaRef.current.position.y = -0.32 + Math.sin(t * 0.9) * 0.04;
    }
    lanternRefs.current.forEach((g, i) => {
      if (!g) return;
      g.rotation.z = Math.sin(t * 1.4 + i * 1.2) * 0.08;
    });
    if (cloudsRef.current) {
      cloudsRef.current.position.x = Math.sin(t * 0.14) * 1.2;
    }
  });

  const lanternPositions: Array<[number, number, number]> = [
    [-6.55, 2.35, -5.2],
    [6.55, 2.35, -5.2],
    [-6.55, 2.15, 4.9],
    [6.55, 2.15, 4.9],
  ];

  return (
    <group>
      {/* Surrounding mythical sea plane */}
      <mesh ref={seaRef} position={[0, -0.32, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 48]} />
        {id === 1 || id === 3 ? (
          <meshStandardMaterial color={id === 1 ? '#355e47' : '#ae6642'} />
        ) : (
          <Water />
        )}
      </mesh>

      {id === 0 && (
        <>
          {' '}
          {/* Distant carved stone diorama peaks on left (Tản Viên) */}
          <group position={[-8.8, -0.2, -3.5]}>
            <mesh position={[0, 1.9, 0]} castShadow>
              <coneGeometry args={[2.1, 4.2, 6]} />
              <meshStandardMaterial color="#3c6654" flatShading roughness={0.85} />
            </mesh>
            <mesh position={[-1.4, 1.2, 2.2]} castShadow>
              <coneGeometry args={[1.6, 2.9, 6]} />
              <meshStandardMaterial color="#4e7861" flatShading roughness={0.88} />
            </mesh>
            <mesh position={[1.1, 0.9, 3.6]} castShadow>
              <coneGeometry args={[1.2, 2.1, 5]} />
              <meshStandardMaterial color="#588267" flatShading roughness={0.88} />
            </mesh>
          </group>
          {/* Stylized Dong Son wave reefs on right (Nghinh Ông) */}
          <group position={[8.6, -0.2, -2.5]}>
            <mesh position={[0, 0.55, 0]}>
              <dodecahedronGeometry args={[1.25, 0]} />
              <meshStandardMaterial color="#4b6c75" flatShading roughness={0.78} />
            </mesh>
            <mesh position={[1.4, 0.35, 2.1]}>
              <dodecahedronGeometry args={[0.9, 0]} />
              <meshStandardMaterial color="#3e5e68" flatShading roughness={0.78} />
            </mesh>
            {/* Subtle floating wooden fishing boat silhouette */}
            <group position={[-0.2, 0.02, 3.5]} rotation={[0, -0.5, 0]}>
              <mesh>
                <boxGeometry args={[1.7, 0.25, 0.55]} />
                <meshStandardMaterial color="#6e4228" roughness={0.8} />
              </mesh>
              <mesh position={[0.1, 0.85, 0]} rotation={[0, 0, -0.1]}>
                <coneGeometry args={[0.55, 1.3, 3]} />
                <meshStandardMaterial color="#c99f65" roughness={0.8} />
              </mesh>
            </group>
          </group>
        </>
      )}
      {(id === 0 || id === 1) && (
        <>
          {' '}
          {/* Drifting soft stylized mist clouds */}
          <group ref={cloudsRef} position={[0, 1.35, -8.5]}>
            {[-6.2, -2.1, 3.2, 7.0].map((cx, i) => (
              <group key={i} position={[cx, (i % 2) * 0.45, (i % 3) * -0.9]}>
                <mesh scale={[2.4, 0.42, 0.75]}>
                  <sphereGeometry args={[0.92, 14, 10]} />
                  <meshStandardMaterial color="#f4ead3" transparent opacity={0.38} roughness={1} />
                </mesh>
                <mesh position={[0.9, 0.22, 0]} scale={[1.5, 0.34, 0.65]}>
                  <sphereGeometry args={[0.75, 12, 10]} />
                  <meshStandardMaterial color="#fff8e8" transparent opacity={0.32} roughness={1} />
                </mesh>
              </group>
            ))}
          </group>
        </>
      )}
      {id !== 1 && id !== 3 && (
        <>
          {' '}
          {/* 4 Warm Red Vietnamese Silk Lantern Posts */}
          {lanternPositions.map(([lx, ly, lz], i) => (
            <group key={i} position={[lx, 0, lz]}>
              {/* Dark ironwood pole */}
              <mesh position={[0, ly / 2, 0]} castShadow>
                <cylinderGeometry args={[0.09, 0.12, ly, 8]} />
                <meshStandardMaterial color="#3c2618" roughness={0.7} />
              </mesh>
              {/* Crossbar */}
              <mesh position={[lx < 0 ? 0.28 : -0.28, ly - 0.05, 0]}>
                <boxGeometry args={[0.68, 0.07, 0.07]} />
                <meshStandardMaterial color="#4e301c" roughness={0.65} />
              </mesh>
              {/* Hanging swinging lantern */}
              <group
                ref={(el) => {
                  lanternRefs.current[i] = el;
                }}
                position={[lx < 0 ? 0.5 : -0.5, ly - 0.08, 0]}
              >
                <mesh position={[0, -0.34, 0]}>
                  <sphereGeometry args={[0.24, 14, 12]} />
                  <meshStandardMaterial
                    color="#d93829"
                    emissive="#ff5f38"
                    emissiveIntensity={1.25}
                    roughness={0.4}
                  />
                </mesh>
                <mesh position={[0, -0.1, 0]}>
                  <cylinderGeometry args={[0.09, 0.11, 0.06, 10]} />
                  <meshStandardMaterial color="#d9a43d" metalness={0.6} roughness={0.35} />
                </mesh>
                <mesh position={[0, -0.58, 0]}>
                  <cylinderGeometry args={[0.09, 0.07, 0.06, 10]} />
                  <meshStandardMaterial color="#d9a43d" metalness={0.6} roughness={0.35} />
                </mesh>
              </group>
            </group>
          ))}
        </>
      )}
    </group>
  );
};

function CourtView({ night }: { night: boolean }) {
  const { camera, size, gl, invalidate } = useThree();
  React.useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera) || !size.height || !size.width) return;
    const shell = gl.domElement.closest('.game-shell');
    const shop = shell?.querySelector('.shop-bar');
    const hud = shell?.querySelector('.round-trail') ?? shell?.querySelector('.top-hud');
    // Project from the resting pose so combat shake never changes the layout.
    const fit = () => {
      const h = size.height;
      const base = night ? 44 : 38;
      let offset = night ? h * 0.036 : 0;
      camera.fov = base;
      if (shop) {
        const canvasTop = gl.domElement.getBoundingClientRect().top;
        const bottom = shop.getBoundingClientRect().top - canvasTop - 16;
        const top = (hud?.getBoundingClientRect().bottom ?? canvasTop) - canvasTop + 12;
        const view = new THREE.PerspectiveCamera(base, size.width / h, 0.5, 85);
        view.position.set(0, 9.6, 15.6);
        view.lookAt(0, 0, 0);
        view.updateMatrixWorld();
        const [x, z] = benchSlotToWorld(0);
        const near = new THREE.Vector3(x - 0.55, 0, z + 0.55).project(view);
        const far = new THREE.Vector3(0, 2.4, oddRToWorld(0, 0)[1]).project(view);
        // Leave the end slots clear of the inventory and court controls.
        const side = Math.min(200, size.width * 0.19);
        const scale = Math.max(
          1,
          (far.y - near.y) * h / (2 * Math.max(1, bottom - top)),
          -near.x / (1 - 2 * side / size.width),
        );
        camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(base / 2)) * scale));
        const lift = (1 - near.y / scale) * h / 2 - bottom;
        offset = Math.max(lift, Math.min(offset, (1 - far.y / scale) * h / 2 - top));
      }
      camera.setViewOffset(size.width, h, 0, offset, size.width, h);
      invalidate();
    };
    fit();
    const observer = new ResizeObserver(fit);
    if (shop) observer.observe(shop);
    if (hud) observer.observe(hud);
    return () => observer.disconnect();
  }, [night, camera, gl, invalidate, size.width, size.height]);
  return null;
}
const CameraRig: React.FC<{ combat: CombatState | null }> = ({ combat }) => {
  const { camera } = useThree();
  const basePos = useMemo(() => new THREE.Vector3(0, 9.6, 15.6), []);

  useFrame(() => {
    const shake = combat ? combat.screenShake : 0;
    if (shake > 0.005) {
      camera.position.x = basePos.x + (Math.random() - 0.5) * shake * 0.42;
      camera.position.y = basePos.y + (Math.random() - 0.5) * shake * 0.25;
      camera.position.z = basePos.z;
    } else {
      camera.position.lerp(basePos, 0.12);
    }
  });
  return null;
};

const ArenaBoard: React.FC<Pick<ArenaSceneProps,'equipment'|'phase'|'roster'|'waveEnemies'|'combat'|'selectedUid'|'isScouting'|'onSelectUnit'|'onInspectEnemy'> & { id: number; grade:number }> = ({
  grade,
  id,
  equipment,
  phase,
  roster,
  waveEnemies,
  combat,
  selectedUid,
  isScouting = false,
  onSelectUnit,
  onInspectEnemy,
}) => {
  const [hoveredTile, setHoveredTile] = useState<number | null>(null);
  const [hoveredBench, setHoveredBench] = useState<number | null>(null);

  const tiles = useMemo(() => {
    const list: Array<{ row: number; col: number; x: number; z: number; isPlayer: boolean }> = [];
    for (let r = 0; r < BOARD_ROWS; r++) {
      for (let c = 0; c < BOARD_COLS; c++) {
        const [x, z] = oddRToWorld(r, c);
        list.push({ row: r, col: c, x, z, isPlayer: r >= PLAYER_ROW_START });
      }
    }
    return list;
  }, []);

  const benchSlots = useMemo(
    () =>
      Array.from({ length: BENCH_SIZE }).map((_, slot) => {
        const [x, z] = benchSlotToWorld(slot);
        return { slot, x, z };
      }),
    [],
  );

  const inCombat = !isScouting && (phase === 'combat' || phase === 'round_end');

  const bodies = useRef<THREE.InstancedMesh>(null!),
    rims = useRef<THREE.InstancedMesh>(null!);
  const palette = useMemo(()=>courtPalette(id,grade),[id,grade]);
  React.useLayoutEffect(() => {
    const mat = new THREE.Matrix4(),
      color = new THREE.Color();
    tiles.forEach(({ x, z, isPlayer, row, col }, i) => {
      const lit = !isScouting && i === hoveredTile && isPlayer;
      bodies.current.setMatrixAt(i, mat.makeTranslation(x, 0.02, z));
      rims.current.setMatrixAt(
        i,
        mat.makeRotationFromEuler(new THREE.Euler(-Math.PI / 2, 0, Math.PI / 6)).setPosition(x, 0.055, z),
      );
      const fill = isScouting
        ? isPlayer
          ? '#a2c1c7'
          : '#7f97a3'
        : palette[(isPlayer ? 0 : 2) + ((row + col) % 2)];
      bodies.current.setColorAt(i, color.set(lit ? '#f4c862' : fill));
      rims.current.setColorAt(i, color.set(lit ? '#ffe07d' : isScouting ? '#2f5866' : palette[4]));
    });
    for (const mesh of [bodies.current, rims.current]) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor!.needsUpdate = true;
    }
  }, [tiles, isScouting, hoveredTile, palette]);
  return (
    <group>
      {/* Heavy carved lacquerboard foundation (shifts to cool slate-bronze when scouting) */}
      <mesh position={[0, -0.22, 0.35]} receiveShadow castShadow>
        <boxGeometry args={[11.4, 0.44, 11.4]} />
        <meshStandardMaterial
          color={isScouting ? '#23323b' : '#102032'}
          roughness={0.62}
          metalness={0.18}
        />
      </mesh>
      {/* Inner gilded brass trim plate */}
      <mesh position={[0, -0.02, 0.12]} receiveShadow>
        <boxGeometry args={[10.7, 0.08, 10.1]} />
        <meshStandardMaterial
          color={isScouting ? '#3c5d69' : palette[5]}
          roughness={0.48}
          metalness={0.35}
        />
      </mesh>
      {/* Center line dividing enemy / player sides */}
      <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10.3, 0.1]} />
        <meshBasicMaterial color={isScouting ? '#5eead4' : '#d9a441'} transparent opacity={0.85} />
      </mesh>

      <instancedMesh
        ref={bodies}
        args={[undefined, undefined, tiles.length]}
        onPointerMove={(e) => {
          if (phase === 'prep') {
            e.stopPropagation();
            setHoveredTile(e.instanceId ?? null);
          }
        }}
        onPointerOut={() => setHoveredTile(null)}
      >
        <cylinderGeometry args={[HEX_RADIUS * 0.94, HEX_RADIUS * 0.96, 0.06, 6]} />
        <meshStandardMaterial onBeforeCompile={engrave} roughness={0.58} metalness={0.08} />
      </instancedMesh>
      <instancedMesh ref={rims} args={[undefined, undefined, tiles.length]}>
        <ringGeometry args={[HEX_RADIUS * 0.91, HEX_RADIUS * 0.949, 6]} />
        <meshBasicMaterial side={THREE.DoubleSide} />
      </instancedMesh>
      {/* 9-Slot Bench Pedestal Row */}
      <mesh position={[0, -0.06, benchSlots[0].z]} receiveShadow castShadow>
        <boxGeometry args={[11.2, 0.16, 1.48]} />
        <meshStandardMaterial color={id === HUE_COURT ? '#861e1a' : '#162933'} roughness={0.62} />
      </mesh>
      {id === HUE_COURT &&
        [-1, 1].map((s) => (
          <mesh key={s} position={[0, 0.033, benchSlots[0].z + s * 0.659]}>
            <boxGeometry args={[11.21, 0.031, 0.037]} />
            <meshBasicMaterial color="#e8ad54" />
          </mesh>
        ))}
      {benchSlots.map((b) => {
        const isHov = hoveredBench === b.slot;
        return (
          <group
            key={b.slot}
            position={[b.x, 0.03, b.z]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredBench(b.slot);
            }}
            onPointerOut={() => setHoveredBench((p) => (p === b.slot ? null : p))}
          >
            <mesh receiveShadow>
              {id === HUE_COURT ? (
                <cylinderGeometry args={[0.54, 0.545, 0.07, 36]} />
              ) : (
                <boxGeometry args={[1.04, 0.07, 1.08]} />
              )}
              <meshStandardMaterial
                color={
                  !isScouting && isHov
                    ? '#e5b856'
                    : isScouting
                      ? '#34525e'
                      : id === HUE_COURT
                        ? '#54141d'
                        : '#735333'
                }
                roughness={0.5}
                metalness={0.18}
              />
            </mesh>
            {id === HUE_COURT && (
              <mesh position={[0, 0.043, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.48, 0.532, 40]} />
                <meshBasicMaterial color="#f1b958" />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Keep rigs mounted as the same unit moves between planning and combat. */}
      {roster.map((u) => {
        const loc = u.location,
          bench = loc.kind === 'bench';
        const [x, z] = loc.kind === 'board' ? oddRToWorld(loc.row, loc.col) : benchSlotToWorld(loc.slot);
        const cu = inCombat ? combat?.units.find((c) => c.uid === u.uid) : undefined;
        if (inCombat && !bench && !cu) return null;
        return (
          <Unit3D
            key={u.uid}
            receiver={u.uid}
            heroId={u.heroId}
            team={isScouting ? 'enemy' : 'player'}
            star={u.star}
            x={x}
            z={z}
            labelMini={bench}
            selected={!inCombat && !isScouting && selectedUid === u.uid}
            equipment={isScouting ? undefined : equipment[u.uid]}
            film={phase === 'combat' ? combat?.finale : undefined}
            combatUnit={cu}
            onClick={() => onSelectUnit(u.uid)}
          />
        );
      })}
      {inCombat && combat
        ? combat.units
            .filter((c) => !roster.some((u) => u.uid === c.uid))
            .map((cu, i) => (
              <Unit3D
                key={'foe' + i + cu.heroId}
                heroId={cu.heroId}
                team={cu.team}
                star={cu.star}
                x={cu.x}
                z={cu.z}
                film={phase === 'combat' ? combat?.finale : undefined}
                combatUnit={cu}
                equipment={cu.botItems}
                onClick={() => onSelectUnit(cu.uid)}
              />
            ))
        : !isScouting &&
          waveEnemies.map((e, i) => {
            const [x, z] = oddRToWorld(e.row, e.col);
            return (
              <Unit3D
                key={'foe' + i + e.heroId}
                heroId={e.heroId}
                team="enemy"
                star={e.star}
                x={x}
                z={z}
                onClick={() => onInspectEnemy(i)}
              />
            );
          })}
      {/* 3D VFX Layer */}
      {!isScouting && !combat?.finale && <VfxLayer3D combat={combat} />}
    </group>
  );
};

export const ArenaScene: React.FC<ArenaSceneProps> = (props) => {
  const dragHud = useRef<HTMLDivElement>(null);
  const [id, setId] = useState(() => {
    if (new URLSearchParams(location.search).get('san') === 'hue' && !localStorage.getItem('court')) return HUE_COURT;
    const n = Number(localStorage.getItem('court') ?? 7);
    return courts[n]&&openCourt(readSeason(),n) ? n : 7;
  });
  const night = id === HUE_COURT || id===MARSH||id===10;
  const season=useMemo(readSeason,[]);
  const grade=season.courts[id]??1;
  const film = props.phase === 'combat' ? props.combat?.finale : undefined;
  const caster = film ? props.combat?.units.find((u) => u.uid === film.caster) : undefined;
  const [lite, setLite] = useState(() => localStorage.getItem('lite') !== 'off');
  return (
    <div className="arena-canvas-wrap" onContextMenu={(e) => e.preventDefault()}>
      {film && caster ? <ExecutionTitle id={caster.heroId} clock={film} /> : <CourtFrame />}
      <div className="courtOptions">
        <select
          aria-label="Chọn sàn đấu"
          value={id}
          onChange={(e) => {
            setId(+e.target.value);
            localStorage.setItem('court', e.target.value);
            const url = new URL(location.href);
            url.searchParams.delete('san');
            if (url.href !== location.href) history.replaceState(history.state, '', url);
          }}
        >
          {courts.map((c, i) => (
            <option key={i} value={i} disabled={!openCourt(season,i)}>
              {c.name} · {season.courts[i]??1}★
            </option>
          ))}
        </select>
        <button
          aria-pressed={lite}
          onClick={() => {
            localStorage.setItem('lite', lite ? 'off' : 'on');
            setLite(!lite);
          }}
        >
          {lite ? '✓ Đồ họa nhẹ' : 'Đồ họa đẹp'}
        </button>
      </div>
      <div ref={dragHud} hidden className="unit-drag">
        <strong />
        <output />
      </div>
      <Canvas
        frameloop={props.paused ? 'demand' : 'always'}
        shadows={!lite}
        dpr={lite ? 0.85 : [1, 1.5]}
        camera={{ position: [0, 9.6, 15.6], fov: 38, near: 0.5, far: 85 }}
        gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
      >
        <color attach="background" args={[night ? '#0b142a' : '#1d3a42']} />
        <fog attach="fog" args={[night ? '#10172e' : '#243f45', 26, 52]} />

        {/* Warm golden-hour Vietnamese lighting */}
        <ambientLight intensity={night ? 0.54 : 0.68} color={night ? '#efe7ff' : '#fff2d8'} />
        <hemisphereLight args={night ? ['#b0d6ff', '#633844', 0.78] : ['#ffe8bd', '#224a52', 0.78]} />
        <directionalLight
          position={[8, 16, 9]}
          intensity={night ? 1.24 : 1.5}
          color="#fff0cf"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
        />
        <directionalLight position={[-10, 6, -8]} intensity={1.7} color="#9edbff" />

        <Suspense fallback={null}>
          {id === HUE_COURT ? (
            <HueCourt lite={lite} />
          ) : (
            <>
              {!night && <BackdropPanorama />}
              <AnimatedSeaAndLanterns id={id} />
              {id === 0 ? <RiverCourt /> : <CourtDecor id={id} />}
            </>
          )}
          {grade>=2&&<CourtEvolution id={id} grade={grade}/>}
          {!film && !props.isScouting && (
            <Companion
              won={props.phase === 'round_end' && props.combat?.winner === 'player'}
              pet={props.pet}
              prize={props.prize}
              onPickup={props.onPickup}
              battle={props.phase === 'combat' ? props.combat : null}
            />
          )}
          <ArenaBoard id={id} grade={grade} {...props} />
          {!film &&
            (props.phase === 'prep' || props.phase === 'combat') &&
            !props.paused &&
            !props.isScouting && (
              <FormationDrag benchOnly={props.phase === 'combat'} hud={dragHud} {...props} />
            )}
        </Suspense>

        <CourtView night={night} />
        {film && caster ? (
          <Execution film={film} caster={caster} />
        ) : (
          <>
            <CameraRig combat={props.combat} />
            <OrbitControls
              enablePan={false}
              enableZoom={true}
              minDistance={10}
              maxDistance={23}
              minPolarAngle={0.52}
              maxPolarAngle={1.2}
              minAzimuthAngle={-0.45}
              maxAzimuthAngle={0.45}
              target={[0, 0.25, 0.45]}
            />
          </>
        )}
      </Canvas>
    </div>
  );
};


// Reuse the live board and scenery inside the lobby diorama.
export function CourtStudy({id,grade}:{id:number;grade:number}){
  return <>
    <hemisphereLight args={['#fff8e8','#9280b1',1.85]}/>
    <directionalLight position={[3,5,4]} intensity={2.1}/>
    <group position={[0,-.12,0]} scale={.137} rotation={[.42,-.22,0]}>
      {id===HUE_COURT?<HueCourt lite/>:id===0?<RiverCourt/>:<CourtDecor id={id}/>}
      {grade>=2&&<CourtEvolution id={id} grade={grade}/>}
      <ArenaBoard id={id} grade={grade} equipment={{}} phase="prep" roster={[]} waveEnemies={[]} combat={null}
        selectedUid={null} onSelectUnit={()=>{}} onInspectEnemy={()=>{}}/>
    </group>
    <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={.98} maxPolarAngle={1.42}
      minAzimuthAngle={-.65} maxAzimuthAngle={.65}/>
  </>;
}
