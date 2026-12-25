import { CarryFX } from './CarryFX';
import { FirstLight } from './FirstLight';
import { releasePoints } from './models3d/CastLight';
import { useFrame } from '@react-three/fiber';
import { Item } from './Inventory';
import { Signature } from './Signature';
import { Ridge, Tide } from './Elements';
import React, { useMemo } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { CombatState, GroundZone, MountainObstacle, VfxEvent } from '../engine/types';

interface VfxLayer3DProps {
  combat: CombatState | null;
}

const MountainMesh: React.FC<{ obs: MountainObstacle }> = ({ obs }) => {
  const grow = Math.min(1, (obs.maxLife - obs.life) / 0.28);
  const fade = obs.life < 0.6 ? Math.max(0.05, obs.life / 0.6) : 1;
  const heightScale = grow * fade;

  return (
    <group position={[obs.x, 0, obs.z]} scale={[1.05, heightScale * 1.32, 1.05]}>
      <Ridge />
    </group>
  );
};

const ZoneMesh: React.FC<{ zone: GroundZone }> = ({ zone }) => {
  const alpha = Math.min(1, zone.life / 0.6);

  if (zone.kind === 'flood_wave') {
    return (
      <group position={[0, 0, zone.z]}>
        <group rotation={[0, zone.dirZ === -1 ? Math.PI : 0, 0]}>
          <Tide alpha={alpha} />
        </group>
      </group>
    );
  }

  if (zone.kind === 'kim_quy_pool') {
    return (
      <group position={[zone.x, 0.04, zone.z]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[zone.radius, 28]} />
          <meshBasicMaterial color="#2da69b" transparent opacity={0.26 * alpha} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[zone.radius - 0.14, zone.radius, 28]} />
          <meshBasicMaterial color="#7ef0e4" transparent opacity={0.7 * alpha} />
        </mesh>
      </group>
    );
  }

  if (zone.kind === 'fire_trail') {
    return (
      <group position={[zone.x, 0.05, zone.z]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[zone.radius, 20]} />
          <meshBasicMaterial color="#f97316" transparent opacity={0.38 * alpha} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <coneGeometry args={[0.38, 0.65, 7]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.62 * alpha} />
        </mesh>
        <mesh position={[0.25, 0.18, -0.18]}>
          <coneGeometry args={[0.24, 0.45, 6]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.55 * alpha} />
        </mesh>
      </group>
    );
  }

  return null;
};

const TetherArc: React.FC<{
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  color: string;
  height: number;
  opacity: number;
  thickness?: number;
}> = ({ x1, z1, x2, z2, color, height, opacity, thickness = 0.09 }) => {
  const geo = useMemo(() => {
    const start = new THREE.Vector3(x1, 0.85, z1);
    const end = new THREE.Vector3(x2, 0.85, z2);
    const mid = new THREE.Vector3((x1 + x2) / 2, height, (z1 + z2) / 2);
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    return new THREE.TubeGeometry(curve, 20, thickness, 8, false);
  }, [x1, z1, x2, z2, height, thickness]);

  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color={color} transparent opacity={opacity} />
    </mesh>
  );
};

function Missile({ v, combat }: { v: VfxEvent; combat: CombatState }) {
  const mesh = React.useRef<THREE.Mesh>(null!);
  const shooter = combat.units.find((u) => u.uid === v.shooter);
  const arrow = ['mai_an_tiem', 'mau_thuong_ngan', 'an_duong_vuong'].includes(shooter?.heroId ?? '');
  const origin = React.useRef<THREE.Vector3 | null>(null);
  const dest = useMemo(() => new THREE.Vector3(v.x2 ?? v.x, 0.94, v.z2 ?? v.z), [v]);
  useFrame(() => {
    if (!origin.current) {
      const socket = shooter && releasePoints.get(shooter);
      const start = new THREE.Vector3(v.x, 0.95, v.z);
      socket?.getWorldPosition(start);
      origin.current = start;
      mesh.current.position.copy(start);
      mesh.current.lookAt(dest);
    }
    const t = Math.min(1, v.age / v.duration);
    mesh.current.position.lerpVectors(origin.current, dest, t);
    mesh.current.position.y += Math.sin(Math.PI * t) * (arrow ? 0.084 : 0.302);
  });
  return (
    <mesh
      ref={mesh}
      scale={
        shooter?.heroId === 'an_duong_vuong'
          ? [0.066, 0.066, 0.43]
          : arrow
            ? [0.042, 0.042, 0.386]
            : [0.113, 0.113, 0.179]
      }
    >
      {shooter?.heroId === 'an_duong_vuong' && (
        <mesh position={[0, 0, -0.97]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.31, 0.03, 2.15, 6]} />
          <meshBasicMaterial
            color="#ffae28"
            transparent
            opacity={0.88}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
      <octahedronGeometry args={[1, arrow ? 0 : 1]} />
      <meshBasicMaterial color={arrow ? '#ffdf8a' : v.color} />
    </mesh>
  );
}
function HitBloom({ v }: { v: VfxEvent }) {
  const phase = useMemo(() => ({ value: 0.31 }), []);
  useFrame(() => {
    phase.value = 0.31 + 0.69 * Math.min(1, v.age / v.duration);
  });
  return (
    <group position={[v.x, 0.53, v.z]} scale={0.38}>
      <FirstLight id={v.hero!} phase={phase} />
    </group>
  );
}
const VfxItem: React.FC<{ v: VfxEvent; combat: CombatState; crowded: boolean }> = ({
  v,
  combat,
  crowded,
}) => {
  if (v.age < 0) return null;
  const t = Math.min(1, v.age / v.duration);
  const inv = 1 - t;

  switch (v.kind) {
    case 'carry': return <CarryFX id={v.hero!} event={v} />;
    case 'signature':
      return (
        <group position={[v.x, 0, v.z]}>
          <Signature
            id={v.hero!}
            event={v}
            star={v.star}
            source={combat.units.find((u) => u.uid === v.shooter)}
            crowded={crowded}
          />
        </group>
      );
    case 'projectile':
      return <Missile v={v} combat={combat} />;
    case 'shield_dome': {
      const r = (v.radius ?? 0.85) * (0.65 + t * 0.6);
      return (
        <mesh position={[v.x, 0.72, v.z]}>
          <sphereGeometry args={[r, 18, 14]} />
          <meshBasicMaterial color={v.color} transparent opacity={inv * 0.48} wireframe />
        </mesh>
      );
    }

    case 'shield_shatter': {
      // Unmistakable dramatic crimson-amber break ring + flying shards!
      const r = (v.radius ?? 1.3) * (0.4 + t * 1.15);
      return (
        <group position={[v.x, 0.9, v.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r * 0.72, r, 16]} />
            <meshBasicMaterial color="#ff5c42" transparent opacity={inv * 0.92} side={THREE.DoubleSide} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const ang = (i / 6) * Math.PI * 2 + 0.3;
            const d = t * 1.35;
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * d, Math.sin(t * Math.PI) * 0.8, Math.sin(ang) * d]}
                rotation={[t * 6, i, t * 4]}
              >
                <octahedronGeometry args={[0.15 * inv + 0.04, 0]} />
                <meshBasicMaterial color={i % 2 === 0 ? '#3de5d5' : '#ff6b4a'} />
              </mesh>
            );
          })}
        </group>
      );
    }

    case 'wave_tether':
      return (
        <TetherArc
          x1={v.x}
          z1={v.z}
          x2={v.x2 ?? v.x}
          z2={v.z2 ?? v.z}
          color="#2dd4bf"
          height={2.1}
          opacity={inv * 0.95}
          thickness={0.13}
        />
      );

    case 'sword_pass':
      return (
        <TetherArc
          x1={v.x}
          z1={v.z}
          x2={v.x2 ?? v.x}
          z2={v.z2 ?? v.z}
          color="#ffd166"
          height={2.7}
          opacity={inv * 0.95}
          thickness={0.12}
        />
      );

    case 'fire_dash':
      return (
        <group>
          <TetherArc
            x1={v.x}
            z1={v.z}
            x2={v.x2 ?? v.x}
            z2={v.z2 ?? v.z}
            color="#f97316"
            height={3.1}
            opacity={inv * 0.9}
            thickness={0.18}
          />
          <mesh position={[v.x2 ?? v.x, 0.08, v.z2 ?? v.z]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.2 + t * 1.4, 0.55 + t * 1.5, 24]} />
            <meshBasicMaterial color="#fbbf24" transparent opacity={inv * 0.85} side={THREE.DoubleSide} />
          </mesh>
        </group>
      );

    case 'boulder_telegraph': {
      // Crystal clear shadow circle + shrinking lock-on ring before impact!
      const rad = v.radius ?? 2.0;
      const innerR = Math.max(0.1, rad * (1 - t));
      return (
        <group position={[v.x, 0.06, v.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[rad, 28]} />
            <meshBasicMaterial color="#1a120b" transparent opacity={0.42 * (0.5 + t * 0.5)} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
            <ringGeometry args={[rad - 0.14, rad, 28]} />
            <meshBasicMaterial color={v.color} transparent opacity={0.95} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <ringGeometry args={[Math.max(0, innerR - 0.1), innerR, 28]} />
            <meshBasicMaterial color="#ffe4b5" transparent opacity={0.85} side={THREE.DoubleSide} />
          </mesh>
        </group>
      );
    }

    case 'boulder_rain': {
      const count = Math.min(10, Math.max(4, Math.floor((v.power ?? 4) / 2) + 3));
      const rad = v.radius ?? 2.0;
      return (
        <group position={[v.x, 0, v.z]}>
          <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[t * rad * 0.8, t * rad * 1.15 + 0.25, 28]} />
            <meshBasicMaterial color="#f59e0b" transparent opacity={inv * 0.9} side={THREE.DoubleSide} />
          </mesh>
          {Array.from({ length: count }).map((_, i) => {
            const ang = (i / count) * Math.PI * 2;
            const d = ((i * 0.43) % 1) * (rad * 0.72);
            const dropY = Math.max(0.18, (1 - Math.min(1, t * 1.65)) * 5.2 + (i % 3) * 0.7);
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * d, dropY, Math.sin(ang) * d]}
                rotation={[t * 4 + i, i * 1.2, t * 3]}
                castShadow
              >
                <dodecahedronGeometry args={[0.3 + (i % 2) * 0.1, 0]} />
                <meshStandardMaterial
                  color="#9e6d4b"
                  emissive="#f97316"
                  emissiveIntensity={inv * 0.7}
                  flatShading
                />
              </mesh>
            );
          })}
        </group>
      );
    }

    case 'mountain_slam':
    case 'lotus_pulse':
    case 'stun_ring':
    case 'sand_burst': {
      const rad = (v.radius ?? 2.0) * (0.25 + t * 0.95);
      return (
        <mesh position={[v.x, 0.09, v.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[rad * 0.72, rad, 28]} />
          <meshBasicMaterial color={v.color} transparent opacity={inv * 0.92} side={THREE.DoubleSide} />
        </mesh>
      );
    }

    case 'surf_splash': {
      return (
        <group>
          <TetherArc
            x1={v.x}
            z1={v.z}
            x2={v.x2 ?? v.x}
            z2={v.z2 ?? v.z}
            color="#2dd4bf"
            height={1.6}
            opacity={inv * 0.85}
            thickness={0.14}
          />
          <mesh position={[v.x2 ?? v.x, 0.08, v.z2 ?? v.z]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[t * 1.5, t * 2.1 + 0.2, 24]} />
            <meshBasicMaterial color="#7ef0e4" transparent opacity={inv * 0.9} side={THREE.DoubleSide} />
          </mesh>
        </group>
      );
    }

    case 'flood_sweep':
      return null;
    case 'hit_spark':
      if (v.hero && !v.star && !crowded) return <HitBloom v={v} />;
      if (v.star === 3 && v.hero && t < 1) {
        const stone = v.hero === 'son_tinh';
        const flood = v.hero === 'thuy_tinh';
        return (
          <group position={[v.x, 0, v.z]} scale={[0.55 + 1.13 * t, 1 - t * t, 0.55 + 1.13 * t]}>
            <mesh position={[0, 1.84, 0]}>
              <cylinderGeometry
                args={[stone ? 0.03 : flood ? 0.71 : 0.188, stone ? 0.76 : 0.053, 3.68, 8]}
              />
              <meshBasicMaterial
                color={v.color}
                transparent
                depthWrite={false}
                opacity={inv * 0.94}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            <mesh position={[0, 0.14 + 1.55 * t, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.57, 0.67, 24]} />
              <meshBasicMaterial
                color="#ffedb9"
                side={THREE.DoubleSide}
                transparent
                opacity={inv}
                depthWrite={false}
              />
            </mesh>
          </group>
        );
      }
      return (
        <mesh position={[v.x, 0.9, v.z]}>
          <octahedronGeometry args={[(v.radius ?? 0.5) * (0.4 + t * 0.6), 0]} />
          <meshBasicMaterial color={v.color} transparent opacity={inv * 0.9} />
        </mesh>
      );
  }
};

export const VfxLayer3D: React.FC<VfxLayer3DProps> = ({ combat }) => {
  if (!combat) return null;
  let activeCasts = 0;
  for (const v of combat.vfx) if (v.kind === 'signature' && v.age >= 0 && ++activeCasts >= 4) break;
  const crowded = activeCasts >= 4;

  return (
    <group>
      {combat.units.map((u, i) =>
        !combat.finished && !u.alive && !u.lootTaken && u.loot !== undefined ? (
          <Html
            key={u.uid}
            center
            position={[u.x, 0.42, u.z]}
            zIndexRange={[9, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div className="fallen" data-pickup={i}>
              <Item id={-1 - u.loot} size={28} />
            </div>
          </Html>
        ) : null,
      )}
      {combat.obstacles.map((obs) => (
        <MountainMesh key={obs.id} obs={obs} />
      ))}
      {combat.fields.map((f, i) => (
        <mesh key={i} position={[f.x, 0.092, f.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.14, 2.42, 48]} />
          <meshBasicMaterial
            transparent
            depthWrite={false}
            opacity={Math.min(0.52, f.life)}
            color={
              {
                tide: '#48afff',
                forest: '#bbff43',
                marsh: '#37e9ac',
                spirit: '#facd69',
                hearth: '#ff6700',
              }[f.style]
            }
          />
        </mesh>
      ))}
      {combat.zones.map((zone) => (
        <ZoneMesh key={zone.id} zone={zone} />
      ))}
      {combat.vfx.map((v) => (
        <VfxItem crowded={crowded} key={v.id} v={v} combat={combat} />
      ))}
      {combat.floats.map((f) => {
        const opacity = Math.max(0, 1 - Math.pow(f.age / f.duration, 1.6));
        return (
          <Html
            key={f.id}
            position={[f.x, f.y, f.z]}
            center
            zIndexRange={[30, 20]}
            style={{ pointerEvents: 'none', userSelect: 'none' }}
          >
            <div
              className="floating-dmg"
              style={{
                color: f.color,
                opacity,
                transform: `scale(${f.scale ?? 1})`,
              }}
            >
              {f.text}
            </div>
          </Html>
        );
      })}
    </group>
  );
};
