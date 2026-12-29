import { createContext, useContext, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import './court-upgrade.css';

export const CourtIdContext = createContext<number>(7);

export const courtGradeInfo = [
  {
    name: 'Sân gạch mộc',
    detail: 'Sân gạch giữa thảm cỏ, cây xanh, hàng rào tre và trời sáng mộc mạc quanh sàn.',
  },
  {
    name: 'Viền đồng · đèn son',
    detail: 'Giữ nguyên thảm cỏ cây xanh, thêm ao sen hai góc trước, cây đào nở hoa và đèn son quanh sàn.',
  },
  {
    name: 'Lan can ngọc',
    detail: 'Giữ nguyên ao sen cây đào, thêm đình làng mái ngói phía sau sàn, núi xanh hai bên và đèn đá quanh ao.',
  },
  {
    name: 'Trống đồng · cờ hội',
    detail: 'Giữ nguyên đình núi ao sen, thêm cờ hội lớn, dây đèn giăng trước đình, cây đa cổ, thác núi và trống đồng.',
  },
  {
    name: 'Điện ngọc rực sáng',
    detail: 'Giữ nguyên cảnh cũ, thêm hào quang mặt trời sau đình, sương ngọc chân núi, đèn hoa đăng trên ao và cầu vồng hội.',
  },
] as const;

/** Sky / fog / sun tint per court grade — the whole scenery around the court
 * changes with the upgrade, not just the rim. Used by the match scene
 * background+fog and by the lobby preview sky backdrop. */
export const courtSky = [
  { bg: '#7fb6c9', fog: '#a8c8c2', sun: '#fff3c4', bands: ['#6fa8c8', '#a5cdd6', '#e8e3bc'] },
  { bg: '#8d9db8', fog: '#c9a68e', sun: '#ffd9a0', bands: ['#7d8fb4', '#d9a58c', '#f6cf9e'] },
  { bg: '#5f8f96', fog: '#9db8a4', sun: '#ffe9b0', bands: ['#4f8296', '#93b8a8', '#e6dfae'] },
  { bg: '#7a6a96', fog: '#c98d6d', sun: '#ffc46b', bands: ['#66588e', '#c47a63', '#f4b96e'] },
  { bg: '#3d4a7d', fog: '#7d8fc0', sun: '#ffe08a', bands: ['#33406e', '#6d7fae', '#d9b98a'] },
] as const;

export const clampCourtGrade = (grade: number) => Math.min(5, Math.max(1, Math.round(grade || 1)));

const gradeAccent = ['#8a5a34', '#d99a35', '#37b8a2', '#f2bd4b', '#6ff2d2'];
const outline = '#241611';

function ToonBox({
  position,
  size,
  color,
  emissive,
  emissiveIntensity = 0,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshToonMaterial color={color} emissive={emissive ?? color} emissiveIntensity={emissiveIntensity} />
    </mesh>
  );
}

function Lantern({ position, grade }: { position: [number, number, number]; grade: number }) {
  const hot = grade >= 5;
  return (
    <group position={position}>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.075, 1.55, 8]} />
        <meshToonMaterial color={grade >= 3 ? '#5d2d22' : '#6c3a24'} />
      </mesh>
      <mesh position={[0, 1.52, 0]}>
        <boxGeometry args={[0.34, 0.07, 0.1]} />
        <meshToonMaterial color="#3d2117" />
      </mesh>
      <group position={[0, 1.18, 0]}>
        <mesh scale={[1, 0.82, 1]}>
          <sphereGeometry args={[0.24, 14, 10]} />
          <meshStandardMaterial
            color={hot ? '#ffb13d' : '#d93829'}
            emissive={hot ? '#ffcf5c' : '#ff5f38'}
            emissiveIntensity={hot ? 1.65 : 1.05}
            roughness={0.42}
            flatShading
          />
        </mesh>
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((a) => (
          <mesh key={a} rotation={[0, a, 0]}>
            <torusGeometry args={[0.235, 0.012, 5, 24]} />
            <meshBasicMaterial color="#7c1e1b" />
          </mesh>
        ))}
        <mesh position={[0, 0.23, 0]}>
          <cylinderGeometry args={[0.1, 0.13, 0.07, 10]} />
          <meshToonMaterial color="#d9a43d" />
        </mesh>
        <mesh position={[0, -0.31, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.07, 0.24, 8]} />
          <meshBasicMaterial color={hot ? '#ffe08a' : '#f2bd4b'} />
        </mesh>
      </group>
    </group>
  );
}

function Drum({ position, side }: { position: [number, number, number]; side: number }) {
  return (
    <group position={position} rotation={[0, side * 0.18, 0]}>
      <mesh position={[0, 0.28, 0]} castShadow>
        <boxGeometry args={[0.78, 0.18, 0.42]} />
        <meshToonMaterial color="#4a2a1c" />
      </mesh>
      <mesh position={[0, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.52, 0.52, 0.34, 28]} />
        <meshStandardMaterial color="#b98235" metalness={0.55} roughness={0.34} flatShading />
      </mesh>
      <mesh position={[0, 0.82, 0.19]}>
        <torusGeometry args={[0.42, 0.035, 6, 32]} />
        <meshBasicMaterial color="#ffe08a" />
      </mesh>
      <mesh position={[0, 0.82, 0.2]}>
        <torusGeometry args={[0.22, 0.025, 6, 24]} />
        <meshBasicMaterial color="#6c3a24" />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.31, 0.82 + Math.sin(a) * 0.31, 0.205]}
            rotation={[0, 0, a + Math.PI / 2]}
          >
            <coneGeometry args={[0.045, 0.17, 3]} />
            <meshBasicMaterial color="#5d2d22" />
          </mesh>
        );
      })}
      <mesh position={[0, 0.82, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.13, 0.1, 8]} />
        <meshBasicMaterial color="#fff0a1" />
      </mesh>
    </group>
  );
}

function FestivalFlag({ position, color, flip = 1 }: { position: [number, number, number]; color: string; flip?: number }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.05, 2.05, 7]} />
        <meshToonMaterial color="#4a2a1c" />
      </mesh>
      <mesh position={[flip * 0.34, 1.72, 0]} rotation={[0, 0, flip * -Math.PI / 2]} scale={[1, 1, 0.16]}>
        <coneGeometry args={[0.34, 0.78, 3]} />
        <meshToonMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[flip * 0.18, 1.72, 0.035]}>
        <circleGeometry args={[0.11, 20]} />
        <meshBasicMaterial color="#ffe08a" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Landscape around the court. Upgrading the court re-dresses the whole
 * scenery — grass, trees, lotus ponds, village hall, mountains, sky —
 * not only the rim. Everything sits outside the board (|x| > 6.4),
 * behind it (z < -6.6) or in the low front corners, so no hex tile or
 * bench slot is ever covered. Rendered by CourtWorld in both the match
 * and the lobby preview, which shows the real court from the game. */

function Tree({ position, scale = 1, canopy = '#4e7d46', trunk = '#5d3a24' }: {
  position: [number, number, number]; scale?: number; canopy?: string; trunk?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.22, 1.7, 7]} />
        <meshToonMaterial color={trunk} />
      </mesh>
      <mesh position={[0.32, 1.55, 0.1]} rotation={[0, 0, -0.7]} castShadow>
        <cylinderGeometry args={[0.06, 0.1, 0.95, 6]} />
        <meshToonMaterial color={trunk} />
      </mesh>
      {([[0, 2.35, 0, 1.05], [-0.72, 1.95, 0.25, 0.72], [0.75, 2.0, -0.2, 0.78], [0.1, 2.85, -0.35, 0.66]] as const).map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} scale={[1, 0.82, 1]} castShadow>
          <sphereGeometry args={[r, 12, 9]} />
          <meshToonMaterial color={canopy} />
        </mesh>
      ))}
    </group>
  );
}

function LotusPond({ position, grade }: { position: [number, number, number]; grade: number }) {
  const pads: Array<[number, number, number]> = [[-0.9, 0.4, 0.42], [0.2, -0.7, 0.5], [1.0, 0.55, 0.36], [-0.3, 0.95, 0.3], [0.85, -0.35, 0.28]];
  return (
    <group position={position}>
      <mesh position={[0, -0.16, 0]} receiveShadow>
        <cylinderGeometry args={[2.05, 2.2, 0.22, 24]} />
        <meshToonMaterial color="#8a6a4d" />
      </mesh>
      <mesh position={[0, -0.03, 0]}>
        <cylinderGeometry args={[1.88, 1.88, 0.08, 24]} />
        <meshStandardMaterial color="#3d8b96" emissive="#1d5a63" emissiveIntensity={0.15} roughness={0.35} flatShading />
      </mesh>
      {pads.map(([x, z, r], i) => (
        <mesh key={i} position={[x, 0.03, z]} rotation={[-Math.PI / 2, 0, i * 1.3]}>
          <circleGeometry args={[r, 10, 0.5, 5.3]} />
          <meshToonMaterial color={i % 2 ? '#4e9455' : '#5da864'} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {[[-0.55, -0.25], [0.55, 0.75], [1.15, -0.75]].map(([x, z], i) => (
        <group key={`lotus-${i}`} position={[x, 0.16, z]}>
          {[0, 1, 2, 3, 4].map((p) => (
            <mesh key={p} position={[Math.cos(p * 1.257) * 0.11, 0.05, Math.sin(p * 1.257) * 0.11]} rotation={[Math.sin(p * 1.257) * 0.65, 0, -Math.cos(p * 1.257) * 0.65]} scale={[0.55, 1, 0.28]}>
              <coneGeometry args={[0.11, 0.3, 6]} />
              <meshToonMaterial color={i === 1 ? '#f6e3b4' : '#f2a7c3'} />
            </mesh>
          ))}
          <mesh position={[0, 0.1, 0]}>
            <sphereGeometry args={[0.07, 8, 6]} />
            <meshBasicMaterial color="#ffd94d" />
          </mesh>
        </group>
      ))}
      {grade >= 5 && [[-1.2, 0.9], [0.4, 0.15], [1.25, 0.35]].map(([x, z], i) => (
        <group key={`float-${i}`} position={[x, 0.1, z]}>
          <mesh scale={[1, 0.62, 1]}>
            <sphereGeometry args={[0.17, 10, 8]} />
            <meshStandardMaterial color="#ffb13d" emissive="#ffcf5c" emissiveIntensity={1.7} flatShading />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.2, 0.14, 0.05, 10]} />
            <meshToonMaterial color="#c93b32" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function VillageHall({ grade }: { grade: number }) {
  const roof = '#7a4a3a';
  const pillar = '#8c3a2c';
  return (
    <group position={[0, 0, -9.6]}>
      <ToonBox position={[0, 0.12, 0.6]} size={[7.6, 0.24, 3.4]} color="#9a8a72" />
      <ToonBox position={[0, 0.3, 1.9]} size={[3.4, 0.14, 0.9]} color="#b3a284" />
      <ToonBox position={[0, 1.45, -0.9]} size={[6.6, 2.3, 0.28]} color="#d9c49a" />
      {[-3.1, -1.55, 0, 1.55, 3.1].map((x) => (
        <mesh key={x} position={[x, 1.45, 0.85]} castShadow>
          <cylinderGeometry args={[0.15, 0.17, 2.5, 9]} />
          <meshToonMaterial color={pillar} />
        </mesh>
      ))}
      <ToonBox position={[0, 2.72, 0.85]} size={[7.0, 0.24, 0.3]} color={pillar} />
      {[-2.3, 0, 2.3].map((x) => (
        <mesh key={`door-${x}`} position={[x, 1.35, -0.72]}>
          <planeGeometry args={[1.15, 1.9]} />
          <meshBasicMaterial color="#5d3a24" />
        </mesh>
      ))}
      {/* Two-slope tiled roof with upturned eaves (đầu đao). */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 3.32, s * 0.78]} rotation={[s * 0.52, 0, 0]} castShadow>
          <boxGeometry args={[8.2, 0.16, 2.15]} />
          <meshToonMaterial color={roof} />
        </mesh>
      ))}
      <ToonBox position={[0, 3.88, 0]} size={[7.4, 0.2, 0.34]} color="#5d3a24" />
      {[-1, 1].map((s) => (
        <mesh key={`eave-${s}`} position={[s * 4.05, 3.15, 1.55]} rotation={[0.5, 0, s * -0.85]} castShadow>
          <coneGeometry args={[0.17, 0.95, 5]} />
          <meshToonMaterial color={roof} />
        </mesh>
      ))}
      {grade >= 4 && [-2.6, 2.6].map((x) => (
        <group key={`hall-lantern-${x}`} position={[x, 2.35, 1.05]}>
          <mesh scale={[1, 0.82, 1]}>
            <sphereGeometry args={[0.21, 12, 9]} />
            <meshStandardMaterial color="#d93829" emissive="#ff5f38" emissiveIntensity={1.4} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Mountain({ position, height, grade, flip = 1, misty = false }: {
  position: [number, number, number]; height: number; grade: number; flip?: number; misty?: boolean;
}) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2 - 0.25, 0]} castShadow>
        <coneGeometry args={[height * 0.62, height, 7]} />
        <meshToonMaterial color={misty ? '#3e6e58' : '#4e7d66'} emissive="#22463a" emissiveIntensity={0.08} />
      </mesh>
      <mesh position={[flip * height * 0.42, height * 0.3, 0.7]} castShadow>
        <coneGeometry args={[height * 0.4, height * 0.62, 7]} />
        <meshToonMaterial color={misty ? '#4d8264' : '#5c8a6d'} emissive="#2c5040" emissiveIntensity={0.06} />
      </mesh>
      <mesh position={[0, height - 0.42, 0]}>
        <coneGeometry args={[height * 0.17, height * 0.3, 7]} />
        <meshToonMaterial
          color={misty ? '#7eb09a' : '#eef3e4'}
          emissive={misty ? '#4e8a74' : '#dfe8d2'}
          emissiveIntensity={0.14}
        />
      </mesh>
      {grade >= 4 && (
        <mesh position={[flip * height * 0.2, height * 0.42, height * 0.34]} rotation={[0.32, flip * 0.35, 0]}>
          <planeGeometry args={[0.42, height * 0.72]} />
          <meshBasicMaterial color="#cfeef2" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

export function CourtLandscape({ grade: rawGrade }: { grade: number }) {
  const grade = clampCourtGrade(rawGrade);
  const courtId = useContext(CourtIdContext);
  const sonThuy = courtId === 8;
  const hue = courtId === 5;
  const clouds = useRef<THREE.Group>(null);
  const mist = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (clouds.current) clouds.current.position.x = Math.sin(t * 0.11) * 0.9;
    if (mist.current) mist.current.position.x = Math.sin(t * 0.16 + 1.4) * 0.55;
  });
  const grass = sonThuy ? '#558752' : '#6d9a52';

  // Đại Nội Huế: giữ trọn mặt hồ nước & đầm sen hoàng thành lung linh từ HueCourt —
  // KHÔNG phủ thảm cỏ, cây xanh, hàng rào tre hay đình làng chồng lên Ngọ Môn.
  if (hue) {
    return (
      <group>
        {/* Cầu đá Kim Thủy viền lan can son thếp vàng bắc qua hồ sen phía trước */}
        <group position={[0, -0.18, 8.2]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[2.9, 0.16, 3.2]} />
            <meshToonMaterial color="#c4b29e" />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 1.42, 0.24, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.14, 0.42, 3.2]} />
                <meshToonMaterial color="#962822" />
              </mesh>
              <mesh position={[0, 0.24, 0]}>
                <boxGeometry args={[0.18, 0.08, 3.24]} />
                <meshStandardMaterial color="#f0bc52" metalness={0.5} roughness={0.35} />
              </mesh>
              {[-1.35, 0, 1.35].map((pz) => (
                <mesh key={pz} position={[0, 0.34, pz]}>
                  <sphereGeometry args={[0.11, 10, 8]} />
                  <meshStandardMaterial color="#ffd16b" emissive="#ff9f38" emissiveIntensity={0.45} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
        {/* Hoa đăng sen thả nổi quanh hồ hoàng thành */}
        {grade >= 2 &&
          ([
            [-7.2, 7.2],
            [7.2, 7.2],
            [-9.6, 3.8],
            [9.6, 3.8],
            [-8.4, -1.2],
            [8.4, -1.2],
            [-4.1, 7.8],
            [4.1, 7.8],
          ] as const).map(([lx, lz], i) => (
            <group key={`hue-lamp-${i}`} position={[lx, -0.17, lz]}>
              <mesh scale={[1, 0.65, 1]}>
                <sphereGeometry args={[0.17, 10, 8]} />
                <meshStandardMaterial
                  color={i % 2 ? '#ffb84d' : '#ff6f96'}
                  emissive={i % 2 ? '#ffae2e' : '#ff5588'}
                  emissiveIntensity={1.65}
                  flatShading
                />
              </mesh>
              <mesh position={[0, -0.09, 0]}>
                <cylinderGeometry args={[0.24, 0.16, 0.045, 10]} />
                <meshToonMaterial color="#1f7a68" />
              </mesh>
            </group>
          ))}
      </group>
    );
  }

  return (
    <group>
      {/* Ground apron: full lawn for village courts; left mountain terrace only for Sơn Thủy so the right half opens directly to the sea! */}
      {sonThuy ? (
        <>
          <mesh position={[-6.8, -0.31, 0.1]} receiveShadow>
            <boxGeometry args={[13.6, 0.18, 22]} />
            <meshToonMaterial color={grass} />
          </mesh>
          {/* Mossy rocky shoreline dividing Mountain (left) from Sea (right) */}
          {([-8.2, -6.2, 7.15, 8.7] as const).map((rz, idx) => (
            <mesh key={`shore-${idx}`} position={[-0.25 + (idx % 2) * -0.45, -0.26, rz]} scale={[1.3, 0.36, 1.05]} receiveShadow>
              <dodecahedronGeometry args={[0.72, 0]} />
              <meshToonMaterial color={idx % 2 ? '#5a6e5c' : '#6d8267'} />
            </mesh>
          ))}
          {/* Curved golden sandbar & coastal reef tucked behind the right bay */}
          <mesh position={[6.9, -0.3, -7.2]} scale={[3.4, 0.12, 2.2]} receiveShadow>
            <cylinderGeometry args={[1, 1.15, 0.4, 16]} />
            <meshToonMaterial color="#d9c293" />
          </mesh>
          <mesh position={[3.2, -0.28, -8.2]} scale={[2.6, 0.12, 1.5]} receiveShadow>
            <cylinderGeometry args={[1, 1.15, 0.36, 14]} />
            <meshToonMaterial color="#7d8f72" />
          </mesh>
          {/* Warm sandy footpath on the mountain side */}
          <mesh position={[-2.2, -0.2, 7.9]} receiveShadow>
            <boxGeometry args={[4.4, 0.06, 2.6]} />
            <meshToonMaterial color="#c9b088" />
          </mesh>
          {/* Carved wooden sea-pier deck on the right shoreline */}
          <group position={[3.6, -0.17, 7.8]}>
            <mesh receiveShadow castShadow>
              <boxGeometry args={[4.8, 0.12, 2.2]} />
              <meshToonMaterial color="#7a5131" />
            </mesh>
            {[-2.0, -0.7, 0.7, 2.0].map((px) => (
              <mesh key={px} position={[px, -0.12, 0.95]} castShadow>
                <cylinderGeometry args={[0.1, 0.11, 0.85, 8]} />
                <meshToonMaterial color="#593a22" />
              </mesh>
            ))}
          </group>
        </>
      ) : (
        <>
          {/* Grass apron the court sits on — wider and greener as grade rises. */}
          <mesh position={[0, -0.31, 0.1]} receiveShadow>
            <boxGeometry args={[27, 0.18, 22]} />
            <meshToonMaterial color={grass} />
          </mesh>
          <mesh position={[0, -0.2, 7.9]} receiveShadow>
            <boxGeometry args={[2.6, 0.06, 2.6]} />
            <meshToonMaterial color="#c9b088" />
          </mesh>
        </>
      )}

      {/* Grade 1: mountain trees & bamboo fence (both sides on village courts, LEFT mountain only on Sơn Thủy). */}
      <Tree position={[-8.3, -0.2, -4.6]} scale={1.15} />
      <Tree position={[-8.6, -0.2, 2.2]} scale={0.95} canopy="#639152" />
      {!sonThuy && (
        <>
          <Tree position={[8.3, -0.2, -4.6]} scale={1.05} canopy="#57854c" />
          <Tree position={[8.6, -0.2, 2.2]} scale={1.0} />
        </>
      )}
      {(sonThuy ? [-1] : [-1, 1]).map((side) => (
        <group key={`fence-${side}`}>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} position={[side * 7.15, 0.12, -4.6 + i * 1.15]} castShadow>
              <cylinderGeometry args={[0.045, 0.05, 0.72, 6]} />
              <meshToonMaterial color="#a8895a" />
            </mesh>
          ))}
          {[0.34, 0.02].map((y) => (
            <mesh key={y} position={[side * 7.15, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.035, 0.035, 9.4, 6]} />
              <meshToonMaterial color="#97794e" />
            </mesh>
          ))}
          {[[-6.9, -6.1], [6.9, -6.1], [-6.9, 4.9], [6.9, 4.9]].map(([x, z], i) => (
            <mesh key={`bush-${i}`} position={[side > 0 ? Math.abs(x) : -Math.abs(x), 0.02, z]} scale={[1, 0.66, 1]} castShadow>
              <sphereGeometry args={[0.52, 10, 8]} />
              <meshToonMaterial color="#55804a" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Grade 2: lotus ponds + peach blossoms (right sea gets glowing floating hoa đăng lanterns on Sơn Thủy!). */}
      {grade >= 2 && (
        <>
          <LotusPond position={[-8.7, -0.12, 5.9]} grade={grade} />
          <Tree position={[-8.5, -0.2, -1.4]} scale={0.92} canopy="#e8a7bd" trunk="#4a2f22" />
          {sonThuy ? (
            <>
              {([[7.6, 6.2], [9.4, 4.2], [8.8, -0.8], [6.9, -4.6], [10.4, 0.8]] as const).map(([lx, lz], i) => (
                <group key={`hoa-dang-${i}`} position={[lx, -0.14, lz]}>
                  <mesh scale={[1, 0.62, 1]}>
                    <sphereGeometry args={[0.18, 12, 8]} />
                    <meshStandardMaterial color={i % 2 ? '#ffae38' : '#ff6f5e'} emissive={i % 2 ? '#ffd266' : '#ff5544'} emissiveIntensity={1.6} flatShading />
                  </mesh>
                  <mesh position={[0, -0.09, 0]}>
                    <cylinderGeometry args={[0.24, 0.16, 0.05, 8]} />
                    <meshToonMaterial color="#f5d796" />
                  </mesh>
                </group>
              ))}
            </>
          ) : (
            <>
              <LotusPond position={[8.7, -0.12, 5.9]} grade={grade} />
              <Tree position={[8.5, -0.2, -1.4]} scale={0.92} canopy="#edaec4" trunk="#4a2f22" />
            </>
          )}
        </>
      )}

      {/* Grade 3: village hall behind the court, mountains (LEFT ONLY on Sơn Thủy!), stone lanterns. */}
      {grade >= 3 && (
        <>
          <VillageHall grade={grade} />
          <Mountain position={[-10.2, -0.2, -10.5]} height={5.2} grade={grade} flip={1} misty={sonThuy} />
          {!sonThuy && <Mountain position={[10.2, -0.2, -10.5]} height={4.6} grade={grade} flip={-1} />}
          {(sonThuy ? [-1] : [-1, 1]).map((side) => (
            <group key={`stone-lantern-${side}`} position={[side * 6.7, -0.1, 7.6]}>
              <mesh position={[0, 0.32, 0]} castShadow>
                <cylinderGeometry args={[0.11, 0.15, 0.66, 7]} />
                <meshToonMaterial color="#8a968c" />
              </mesh>
              <mesh position={[0, 0.78, 0]}>
                <boxGeometry args={[0.34, 0.3, 0.34]} />
                <meshStandardMaterial color="#ffe9b0" emissive="#ffb13d" emissiveIntensity={0.85} flatShading />
              </mesh>
              <mesh position={[0, 1.04, 0]} castShadow>
                <coneGeometry args={[0.34, 0.26, 4]} />
                <meshToonMaterial color="#6d7a6e" />
              </mesh>
            </group>
          ))}
        </>
      )}

      {/* Grade 4: festival flags, lantern strings to the hall, ancient banyan (left mountain only on Sơn Thủy). */}
      {grade >= 4 && (
        <>
          <FestivalFlag position={[-6.9, -0.15, -7.4]} color="#c93b32" flip={1} />
          <FestivalFlag position={[6.9, -0.15, -7.4]} color="#1f7a6d" flip={-1} />
          {[-1, 1].map((side) =>
            Array.from({ length: 6 }, (_, i) => {
              const k = i / 5;
              const x = side * (6.9 - k * 3.4);
              const z = -7.4 - k * 1.1;
              const y = 2.5 - Math.sin(k * Math.PI) * 0.42 + k * 0.35;
              return (
                <mesh key={`${side}-${i}`} position={[x, y, z]} scale={[1, 0.82, 1]}>
                  <sphereGeometry args={[0.17, 10, 8]} />
                  <meshStandardMaterial color={i % 2 ? '#ffb13d' : '#d93829'} emissive={i % 2 ? '#ffcf5c' : '#ff5f38'} emissiveIntensity={1.25} flatShading />
                </mesh>
              );
            }),
          )}
          <group position={[-9.4, -0.2, -7.6]}>
            <mesh position={[0, 1.15, 0]} castShadow>
              <cylinderGeometry args={[0.34, 0.55, 2.3, 8]} />
              <meshToonMaterial color="#5d3a24" />
            </mesh>
            {[-0.8, 0.7].map((x) => (
              <mesh key={x} position={[x, 0.45, 0.35]} rotation={[0.25, 0, x > 0 ? -0.55 : 0.55]} castShadow>
                <cylinderGeometry args={[0.09, 0.16, 1.3, 6]} />
                <meshToonMaterial color="#6c452c" />
              </mesh>
            ))}
            {([[0, 3.1, 0, 1.65], [-1.25, 2.6, 0.4, 1.1], [1.3, 2.7, -0.3, 1.15], [0.2, 3.8, -0.5, 1.0]] as const).map(([x, y, z, r], i) => (
              <mesh key={i} position={[x, y, z]} scale={[1, 0.78, 1]} castShadow>
                <sphereGeometry args={[r, 12, 9]} />
                <meshToonMaterial color={i % 2 ? '#4a7a44' : '#55854c'} />
              </mesh>
            ))}
          </group>
          <Mountain position={[-13.5, -0.2, -13]} height={7.2} grade={grade} flip={1} misty={sonThuy} />
          {!sonThuy && <Mountain position={[13.5, -0.2, -13]} height={6.4} grade={grade} flip={-1} />}
        </>
      )}

      {/* Grade 5: jade mist at the mountain feet, rainbow arc, drifting clouds. */}
      {grade >= 5 && (
        <>
          <group ref={mist} position={[0, 0.55, -9.2]}>
            {[-8.5, -4.5, 4.5, 8.5].map((x, i) => (
              <mesh key={i} position={[x, (i % 2) * 0.35, (i % 3) * -0.8]} scale={[2.6, 0.4, 0.9]}>
                <sphereGeometry args={[0.95, 12, 9]} />
                <meshStandardMaterial color="#c9f2e4" transparent opacity={0.42} roughness={1} />
              </mesh>
            ))}
          </group>
          {['#e86a5e', '#f2bd4b', '#6ff2d2'].map((c, i) => (
            <mesh key={c} position={[0, 0.4, -13.6]} rotation={[0, 0, 0]}>
              <torusGeometry args={[9.6 - i * 0.42, 0.13, 6, 48, Math.PI]} />
              <meshBasicMaterial color={c} transparent opacity={0.55} fog={false} />
            </mesh>
          ))}
        </>
      )}
      <group ref={clouds} position={[0, 5.6, -13.5]}>
        {[-7.5, -2.5, 3, 7.8].map((cx, i) => (
          <group key={i} position={[cx, (i % 2) * 0.5, (i % 3) * -1.1]}>
            <mesh scale={[2.3, 0.42, 0.8]}>
              <sphereGeometry args={[0.9, 12, 9]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={0.62} roughness={1} />
            </mesh>
            <mesh position={[0.85, 0.2, 0]} scale={[1.4, 0.34, 0.65]}>
              <sphereGeometry args={[0.72, 11, 8]} />
              <meshStandardMaterial color="#fff8e8" transparent opacity={0.5} roughness={1} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * Cosmetic court-grade dressing only. Every prop sits outside the 7x8 hex
 * board and outside the nine bench slots, so upgrades never change PvP rules
 * or hide a unit/bench position.
 */
export function CourtGradeDecor({ grade: rawGrade }: { grade: number }) {
  const grade = clampCourtGrade(rawGrade);
  const sonThuy = useContext(CourtIdContext) === 8;
  const accent = gradeAccent[grade - 1];
  const halo = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!halo.current) return;
    const t = clock.elapsedTime;
    halo.current.rotation.z = Math.sin(t * 0.45) * 0.035;
    const pulse = 1 + Math.sin(t * 1.8) * 0.025;
    halo.current.scale.set(pulse, pulse, 1);
  });

  return (
    <group>
      {/* Cel-toon foundation rim: dark outline first, then the grade material (split Sơn/Thủy on id===8). */}
      {[-1, 1].map((side) => {
        const sideAccent = sonThuy ? (side < 0 ? '#d9a441' : '#35c4d6') : grade === 1 ? '#7a4a2c' : accent;
        return (
          <group key={`rim-${side}`}>
            <ToonBox position={[side * 5.86, -0.03, 0.35]} size={[0.34, 0.2, 11.35]} color={outline} />
            <ToonBox
              position={[side * 5.86, 0.09, 0.35]}
              size={[0.24, 0.13, 11.2]}
              color={sideAccent}
              emissive={sideAccent}
              emissiveIntensity={grade >= 5 ? 0.55 : grade >= 3 ? 0.16 : 0.04}
            />
            {grade >= 2 && (
              <ToonBox
                position={[side * 5.68, 0.17, 0.35]}
                size={[0.07, 0.055, 10.85]}
                color={sonThuy ? (side < 0 ? '#ffe08a' : '#8cf5ff') : grade >= 5 ? '#b8fff0' : '#f2bd4b'}
                emissive={sonThuy ? (side < 0 ? '#d99a35' : '#35c4d6') : grade >= 5 ? '#6ff2d2' : '#d99a35'}
                emissiveIntensity={grade >= 5 ? 0.9 : 0.28}
              />
            )}
          </group>
        );
      })}
      <ToonBox position={[0, -0.03, -5.62]} size={[11.9, 0.2, 0.34]} color={outline} />
      <ToonBox
        position={[0, 0.09, -5.62]}
        size={[11.7, 0.13, 0.24]}
        color={grade === 1 ? '#7a4a2c' : accent}
        emissive={accent}
        emissiveIntensity={grade >= 5 ? 0.55 : grade >= 3 ? 0.16 : 0.04}
      />

      {/* Grade 1 corner stones make even the base court read as a built sân đình. */}
      {[-1, 1].flatMap((sx) =>
        [-5.35, 5.85].map((z) => (
          <group key={`${sx}-${z}`} position={[sx * 5.86, 0.16, z]}>
            <mesh castShadow>
              <dodecahedronGeometry args={[0.24, 0]} />
              <meshToonMaterial color={sonThuy ? (sx < 0 ? '#6e7c64' : '#3a7a8f') : grade >= 3 ? '#7d8b82' : '#8a6a4d'} />
            </mesh>
            {grade >= 5 && (
              <mesh position={[0, 0.38, 0]}>
                <octahedronGeometry args={[0.17, 0]} />
                <meshStandardMaterial color={sonThuy && sx < 0 ? '#ffcf5c' : '#6ff2d2'} emissive={sonThuy && sx < 0 ? '#ff9e38' : '#37f2c8'} emissiveIntensity={1.5} flatShading />
              </mesh>
            )}
          </group>
        )),
      )}

      {grade >= 2 &&
        [-1, 1].flatMap((side) =>
          [-4.15, 0.1, 4.15].map((z) => (
            <Lantern key={`${side}-${z}`} position={[side * 6.08, 0, z]} grade={grade} />
          )),
        )}

      {grade >= 3 && (
        <>
          {[-1, 1].map((side) => (
            <group key={`rail-${side}`}>
              <ToonBox
                position={[side * 6.08, 0.58, 0.15]}
                size={[0.1, 0.09, 9.4]}
                color={sonThuy ? (side < 0 ? '#4d825d' : '#268ea8') : '#2f8f7d'}
                emissive={sonThuy ? (side < 0 ? '#699e63' : '#38c9d6') : '#37b8a2'}
                emissiveIntensity={grade >= 5 ? 0.55 : 0.18}
              />
              <ToonBox
                position={[side * 6.08, 0.24, 0.15]}
                size={[0.08, 0.07, 9.4]}
                color={sonThuy ? (side < 0 ? '#386145' : '#1b6478') : '#276f63'}
              />
              {Array.from({ length: 13 }, (_, i) => (
                <mesh key={i} position={[side * 6.08, 0.4, -4.35 + i * 0.75]} castShadow>
                  <cylinderGeometry args={[0.045, 0.055, 0.42, 7]} />
                  <meshToonMaterial color={i % 3 === 0 ? '#d9c49a' : sonThuy ? (side < 0 ? '#5c946b' : '#32a6bf') : '#3aa58d'} />
                </mesh>
              ))}
              {[-4.65, 4.95].map((z) => (
                <group key={z} position={[side * 6.08, 0, z]}>
                  <mesh position={[0, 0.48, 0]} castShadow>
                    <cylinderGeometry args={[0.14, 0.18, 1.05, 8]} />
                    <meshToonMaterial color={sonThuy && side > 0 ? '#4e6f7d' : '#7d8b82'} />
                  </mesh>
                  <mesh position={[0, 1.08, 0]}>
                    <coneGeometry args={[0.25, 0.28, 4]} />
                    <meshToonMaterial color={sonThuy ? (side < 0 ? '#b64036' : '#268ea8') : grade >= 4 ? '#b64036' : '#2f8f7d'} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}
          <ToonBox position={[0, 0.58, -5.82]} size={[11.5, 0.09, 0.1]} color="#2f8f7d" emissive="#37b8a2" emissiveIntensity={grade >= 5 ? 0.55 : 0.18} />
        </>
      )}

      {grade >= 4 && (
        <>
          <Drum position={[-5.05, 0, -6.05]} side={-1} />
          <Drum position={[5.05, 0, -6.05]} side={1} />
          <FestivalFlag position={[-3.65, 0, -6.12]} color="#c93b32" flip={1} />
          <FestivalFlag position={[3.65, 0, -6.12]} color="#1f7a6d" flip={-1} />
          {Array.from({ length: 13 }, (_, i) => {
            const x = -3.3 + i * 0.55;
            const y = 2.28 - Math.cos((x / 3.3) * Math.PI * 0.5) * 0.22;
            return (
              <mesh key={i} position={[x, y, -6.18]} rotation={[Math.PI, 0, 0]} scale={[1, 1, 0.14]}>
                <coneGeometry args={[0.17, 0.42, 3]} />
                <meshToonMaterial color={['#c93b32', '#f2bd4b', '#2f8f7d', '#f6e3b4'][i % 4]} side={THREE.DoubleSide} />
              </mesh>
            );
          })}
        </>
      )}

      {grade >= 5 && (
        <>
          <group ref={halo} position={[0, 2.72, -6.38]}>
            <mesh>
              <torusGeometry args={[0.92, 0.055, 8, 48]} />
              <meshBasicMaterial color="#ffe08a" />
            </mesh>
            <mesh>
              <torusGeometry args={[0.68, 0.03, 8, 40]} />
              <meshBasicMaterial color="#6ff2d2" />
            </mesh>
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i * Math.PI) / 6;
              return (
                <mesh key={i} position={[Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0]} rotation={[0, 0, a - Math.PI / 2]}>
                  <coneGeometry args={[0.075, 0.34, 4]} />
                  <meshBasicMaterial color={i % 2 ? '#6ff2d2' : '#ffe08a'} />
                </mesh>
              );
            })}
          </group>
          <pointLight position={[-5.8, 2.2, -3.8]} color="#ffb13d" intensity={12} distance={8} decay={2} />
          <pointLight position={[5.8, 2.2, -3.8]} color="#6ff2d2" intensity={10} distance={8} decay={2} />
        </>
      )}
      {grade >= 2 && grade < 5 && (
        <>
          <pointLight position={[-5.8, 1.9, -3.8]} color="#ff8a4d" intensity={5 + grade} distance={7} decay={2} />
          <pointLight position={[5.8, 1.9, -3.8]} color="#ffd08a" intensity={5 + grade} distance={7} decay={2} />
        </>
      )}
    </group>
  );
}

export function CourtGradePreview({
  colors,
  grade: rawGrade,
  preview: controlled,
  onPreview,
  hideStage,
}: {
  colors: string[];
  grade: number;
  preview?: number;
  onPreview?: (grade: number) => void;
  hideStage?: boolean;
}) {
  const grade = clampCourtGrade(rawGrade);
  const [own, setOwn] = useState(grade);
  const preview = clampCourtGrade(controlled ?? own);
  const setPreview = (n: number) => { setOwn(n); onPreview?.(n); };
  const info = courtGradeInfo[preview - 1];

  return (
    <section className="court-grade" aria-label="Xem trước nâng cấp sàn đấu">
      {!hideStage && <div
        className={`court-grade-stage grade-${preview}`}
        style={
          {
            '--court-a': colors[0],
            '--court-b': colors[3],
            '--court-rim': colors[4],
            '--court-accent': gradeAccent[preview - 1],
          } as React.CSSProperties
        }
        aria-hidden="true"
      >
        <div className="court-grade-back">
          {preview >= 4 && <i className="court-grade-halo" />}
          {preview >= 4 && <i className="court-grade-flags" />}
        </div>
        <div className="court-grade-board">
          {Array.from({ length: 28 }, (_, i) => (
            <i key={i} className={i % 2 ? 'alt' : ''} />
          ))}
        </div>
        {preview >= 2 && <div className="court-grade-lanterns"><i /><i /><i /><i /><i /><i /></div>}
        {preview >= 3 && <div className="court-grade-rails" />}
        {preview >= 4 && <div className="court-grade-drums"><i /><i /></div>}
        <div className="court-grade-bench">
          {Array.from({ length: 9 }, (_, i) => <i key={i} />)}
        </div>
      </div>}
      <div className="court-grade-copy">
        <div className="court-grade-buttons" role="group" aria-label="Chọn cấp sàn để xem trước">
          {courtGradeInfo.map((item, i) => {
            const n = i + 1;
            return (
              <button
                key={item.name}
                type="button"
                aria-pressed={preview === n}
                aria-label={`Xem trước sàn cấp ${n}: ${item.name}`}
                onClick={() => setPreview(n)}
              >
                {n}
              </button>
            );
          })}
        </div>
        <strong>
          Cấp {preview} · {info.name}
          {preview === grade ? ' · đang dùng' : preview === grade + 1 ? ' · cấp tiếp theo' : ' · xem trước'}
        </strong>
        <p>{info.detail} Chỉ thay ngoại hình, không đổi sức mạnh PvP; hàng chờ 9 ô vẫn trống rõ ở mép trước.</p>
      </div>
    </section>
  );
}
