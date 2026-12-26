import { releasePoints } from './models3d/CastLight';
import { CAST_SECONDS, contact } from '../engine/actionTime';
import { Item } from './Inventory';
import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { isFestivalHero, HERO_MAP, type HeroId } from '../data/heroes';
import type { CombatUnit } from '../engine/types';
import { HeroModel3D, starSize } from './models3d/HeroModel3D';
import { type AnimState } from './models3d/types';

interface Unit3DProps {
  receiver?: string;
  equipment?: number[];
  heroId: HeroId;
  star: 1 | 2 | 3;
  team: 'player' | 'enemy';
  x: number;
  y?: number;
  z: number;
  selected?: boolean;
  combatUnit?: CombatUnit;
  film?: import('../engine/types').CombatState['finale'];
  onClick?: () => void;
  onHover?: (hovered: boolean) => void;
  showBars?: boolean;
  labelMini?: boolean;
}

const STAR_COLORS: Record<1 | 2 | 3, string> = {
  1: '#b88b5a', // Đồng
  2: '#d9e3e8', // Bạc
  3: '#ffd24c', // Vàng kim
};

export const Unit3D: React.FC<Unit3DProps> = ({
  receiver,
  equipment,
  heroId,
  star,
  team,
  x,
  y = 0,
  z,
  selected = false,
  combatUnit,
  film,
  onClick,
  onHover,
  showBars = true,
  labelMini = false,
}) => {
  const def = HERO_MAP[heroId];

  const groupRef = useRef<THREE.Group>(null);
  const modelRef = useRef<THREE.Group>(null);
  React.useLayoutEffect(() => {
    if (!combatUnit) return;
    const socket = modelRef.current?.getObjectByName('release');
    if (socket) releasePoints.set(combatUnit, socket);
    return () => {
      releasePoints.delete(combatUnit);
    };
  }, [combatUnit, heroId, star, combatUnit?.dodge]);
  const pebblesRef = useRef<THREE.Group>(null);
  const shieldRef = useRef<THREE.Mesh>(null);
  const canvas = useThree((state) => state.gl.domElement);
  const labelHost = useMemo(() => ({ current: canvas.parentElement! }), [canvas]);
  const phase = useMemo(() => Math.random() * Math.PI * 2, []);

  const scaleBase = starSize[star];
  const ringColor = STAR_COLORS[star];
  const baseTeamColor = team === 'player' ? '#1f6f68' : '#7f312b';

  // Derive real-time animation state from combat engine
  let animState: AnimState = 'idle';
  if (combatUnit) {
    if (!combatUnit.alive) animState = 'death';
    else if (combatUnit.castAnim > 0 || combatUnit.isDashing) animState = 'cast';
    else if (combatUnit.attackAnim > 0) animState = 'attack';
    else if (combatUnit.hitFlash > 0) animState = 'hit';
    else if (Math.hypot(combatUnit.targetX - combatUnit.x, combatUnit.targetZ - combatUnit.z) > 0.14) {
      animState = 'walk';
    }
  }

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (!groupRef.current) return;
    const other = film && combatUnit?.uid !== film.caster;
    const reveal = other
      ? 1 -
        THREE.MathUtils.smoothstep(film.age, 0.31, 0.69) +
        THREE.MathUtils.smoothstep(film.age, 2.12, 2.51)
      : 1;
    groupRef.current.visible = reveal > 0.01;
    if (!groupRef.current.visible) return;

    if (modelRef.current) {
      modelRef.current.visible = !(heroId !== 'co_tien_oc' && heroId !== 'chim_lac' && combatUnit?.hiddenUntil && combatUnit.dodge && Math.sin(t * 14) < -0.28);

      const push = combatUnit?.meleeRecoil;
      const recoil = push?.age ? 0.148 * Math.sin(Math.PI * Math.sqrt(push.age / 0.2)) : 0;
      modelRef.current.position.set((push?.x ?? 0) * recoil, 0.165, (push?.z ?? 0) * recoil);
      const desired = combatUnit?.yaw ?? (combatUnit && team === 'player' ? Math.PI : 0);
      if (combatUnit && isFestivalHero(heroId) && (combatUnit.castAnim > 0 || combatUnit.attackAnim > 0))
        modelRef.current.rotation.y = desired;
      const deltaYaw = desired - modelRef.current.rotation.y;
      modelRef.current.rotation.y +=
        Math.atan2(Math.sin(deltaYaw), Math.cos(deltaYaw)) * (1 - Math.exp(-18 * delta));
    }
    // Smoothly track combat position when alive
    const tx = combatUnit ? combatUnit.x : x;
    const ty = combatUnit ? combatUnit.y : y;
    const tz = combatUnit ? combatUnit.z : z;
    if (!groupRef.current.userData.dragging) groupRef.current.position.set(tx, ty, tz);

    if (combatUnit && !combatUnit.alive) {
      const k = Math.max(0.01, combatUnit.deathTimer / 0.45);
      groupRef.current.scale.setScalar(scaleBase * k);
      return;
    }

    const scalePulse = selected ? 1.06 + Math.sin(t * 6) * 0.025 : 1;
    groupRef.current.scale.setScalar(scaleBase * scalePulse * reveal);

    if (pebblesRef.current) {
      pebblesRef.current.rotation.y += delta * 1.9;
    }

    if (shieldRef.current && combatUnit && combatUnit.shield > 0) {
      shieldRef.current.rotation.y += delta * 0.7;
      const s = 1 + Math.sin(t * 5 + phase) * 0.04;
      shieldRef.current.scale.setScalar(s);
    }
  });

  const hpPct = combatUnit ? Math.max(0, Math.min(100, (combatUnit.hp / combatUnit.maxHp) * 100)) : 100;
  const shieldPct = combatUnit
    ? Math.max(0, Math.min(100, (combatUnit.shield / combatUnit.maxHp) * 100))
    : 0;
  const manaPct = combatUnit ? Math.max(0, Math.min(100, (combatUnit.mana / combatUnit.maxMana) * 100)) : 0;
  const visiblePebbles =
    combatUnit && heroId === 'tinh_ve' ? Math.min(12, Math.max(0, combatUnit.pebbles)) : 0;
  const isFlashing = !!(combatUnit && combatUnit.hitFlash > 0);
  const isBuffed = !!(combatUnit && (combatUnit.dmgBuffTimer > 0 || combatUnit.asBuffTimer > 0));
  const isStunned = !!(combatUnit && combatUnit.stunTimer > 0);

  return (
    <group ref={groupRef} position={[x, y, z]}>
      {onClick && (
        <mesh
          position={[0, 0.82, 0]}
          visible={false}
          userData={{ dragUid: receiver }}
          onClick={(e) => {
            if (!onClick) return;
            e.stopPropagation();
            onClick();
          }}
          onPointerOver={(e) => {
            if (!onHover) return;
            e.stopPropagation();
            onHover(true);
          }}
          onPointerOut={() => onHover?.(false)}
        >
          <cylinderGeometry args={[0.43, 0.5, 1.68, 8]} />
        </mesh>
      )}
      {/* Pedestal base */}
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.52, 0.58, 0.16, 16]} />
        <meshStandardMaterial
          color={selected ? '#f6c85f' : baseTeamColor}
          metalness={0.35}
          roughness={0.42}
        />
      </mesh>

      {/* Star tier rim */}
      <mesh position={[0, 0.165, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.45, 0.54, 24]} />
        <meshStandardMaterial
          color={ringColor}
          emissive={ringColor}
          emissiveIntensity={star === 3 ? 0.65 : star === 2 ? 0.3 : 0.1}
          roughness={0.3}
          metalness={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Selected bright pulsing halo */}
      {selected && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.58, 0.72, 32]} />
          <meshBasicMaterial color="#ffd54f" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Buff golden aura ring at feet */}
      {isBuffed && (
        <mesh position={[0, 0.19, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.55, 0.67, 28]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.75} side={THREE.DoubleSide} />
        </mesh>
      )}

      <group scale={0.81} position={[0, 0.165, 0]} ref={modelRef}>
        {combatUnit?.dodge && heroId === 'tam' && combatUnit.castAnim <= CAST_SECONDS - contact('tam') ? (
          <group position={[0, 1.12, 0]}>
            <mesh>
              <sphereGeometry args={[0.201, 20, 14]} />
              <meshStandardMaterial color="#ffbe1a" emissive="#864a08" />
            </mesh>
            <mesh position={[0, 0.153, 0.167]}>
              <sphereGeometry args={[0.129, 16, 12]} />
              <meshStandardMaterial color="#ffde48" />
            </mesh>
            <mesh position={[0, 0.138, 0.328]} rotation={[1.7, 0, 0]}>
              <coneGeometry args={[0.052, 0.136, 7]} />
              <meshBasicMaterial color="#e7822b" />
            </mesh>
            {[-1, 1].map((s) => (
              <group key={s}>
                <mesh position={[s * 0.078, 0.188, 0.253]}>
                  <sphereGeometry args={[0.021]} />
                  <meshBasicMaterial color="#18111f" />
                </mesh>
                <mesh
                  position={[s * 0.258, 0.117, 0]}
                  scale={[0.257, 0.058, 0.148]}
                  rotation={[0, 0, s * 0.61]}
                >
                  <sphereGeometry />
                  <meshStandardMaterial color="#ffdd5c" />
                </mesh>
              </group>
            ))}
          </group>
        ) : combatUnit?.tower ? (
          <group>
            <mesh position={[0, 0.6, 0]}>
              <cylinderGeometry args={[0.28, 0.55, 1.2, 6]} />
              <meshStandardMaterial color="#753c24" />
            </mesh>
            <mesh position={[0, 1.26, 0]}>
              <boxGeometry args={[1.49, 0.16, 0.23]} />
              <meshStandardMaterial color="#ffaa45" />
            </mesh>
            <mesh position={[0, 1.33, 0.22]}>
              <boxGeometry args={[0.13, 0.14, 1.33]} />
              <meshStandardMaterial color="#ffeaab" />
            </mesh>
          </group>
        ) : (
          <HeroModel3D
            heroId={heroId}
            animState={animState}
            live={combatUnit}
            team={team}
            star={star}
            isFlashing={isFlashing}
          />
        )}
      </group>

      {/* Tinh Vệ orbiting pebbles (visual stack count!) */}
      {visiblePebbles > 0 && (
        <group ref={pebblesRef} position={[0, 1.56, 0]}>
          {Array.from({ length: visiblePebbles }).map((_, i) => {
            const ang = (i / visiblePebbles) * Math.PI * 2;
            const r = 0.56;
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * r, Math.sin(ang * 2) * 0.08, Math.sin(ang) * r]}
                castShadow
              >
                <dodecahedronGeometry args={[0.075, 0]} />
                <meshStandardMaterial
                  color="#f6a05a"
                  emissive="#e26e32"
                  emissiveIntensity={0.45}
                  roughness={0.4}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Active Jade Wave Shield Dome */}
      {combatUnit && combatUnit.shield > 0 && (
        <mesh ref={shieldRef} position={[0, 0.78, 0]}>
          <sphereGeometry args={[0.76, 20, 16]} />
          <meshStandardMaterial
            color="#3de5d5"
            emissive="#14b8a6"
            emissiveIntensity={0.45}
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Overhead Diegetic Bars (Compact crisp TFT-style HP / Shield / Mana / Stars) */}
      {!film && showBars && (!combatUnit || combatUnit.alive) && (
        <Html
          portal={labelHost}
          position={[0, labelMini ? 1.78 : 1.89, 0]}
          center
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          <div
            data-receiver={team === 'player' ? receiver : undefined}
            className={`unit-hud ${team} ${labelMini ? 'mini' : ''} ${combatUnit ? 'in-combat' : 'prep'}`}
          >
            {equipment?.length ? (
              <div className="worn">
                {equipment.map((i, k) => (
                  <Item key={k} id={i} size={17} />
                ))}
              </div>
            ) : null}
            <div className="unit-hud-top">
              <span className="unit-stars" style={{ color: ringColor }}>
                {'★'.repeat(star)}
              </span>
              {combatUnit && heroId === 'tinh_ve' && (
                <span className="pebble-badge">●{combatUnit.pebbles}</span>
              )}
              {!!combatUnit?.charm && <span className="stun-badge">MÊ HOẶC</span>}
              {isStunned && <span className="stun-badge">CHOÁNG</span>}
              {!combatUnit && !labelMini && <span className="unit-name-tiny">{def.name}</span>}
            </div>
            {combatUnit && (
              <>
                <div className="bar hp-bar">
                  <div className="bar-fill hp" style={{ width: `${hpPct}%` }} />
                  {shieldPct > 0 && (
                    <div
                      className="bar-fill shield"
                      style={{
                        width: `${Math.min(100, shieldPct)}%`,
                        left: `${Math.max(0, Math.min(100 - shieldPct, hpPct))}%`,
                      }}
                    />
                  )}
                </div>
                <div className="bar mana-bar">
                  <div className="bar-fill mana" style={{ width: `${manaPct}%` }} />
                </div>
              </>
            )}
          </div>
        </Html>
      )}
    </group>
  );
};
