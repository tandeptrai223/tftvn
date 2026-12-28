import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { celVertexColorMaterial, inkMaterial } from './celToon';
import type { HeroModelProps } from './types';

// Độc Cước — thần Sầm Sơn một thân một tay một chân, hai dạng theo đội hình:
// dạng Sơn (đất đá, búa đá) giữ bờ tuyến trước; dạng Thủy (sóng nước, mái
// chèo) theo bè hỗ trợ hàng sau. Đường xẻ dọc thân phát sáng vàng.
// Xem tướng: hai dạng đứng cạnh nhau. Trong trận: dạng theo live.half.

type V = [number, number, number];

function sculptor() {
  const parts: T.BufferGeometry[] = [];
  function add(g: T.BufferGeometry, c: string, p: V, r: V = [0, 0, 0], s: V = [1, 1, 1]) {
    const a = g.index ? g.toNonIndexed() : g;
    a.deleteAttribute('uv');
    a.scale(...s);
    a.rotateX(r[0]).rotateY(r[1]).rotateZ(r[2]).translate(...p);
    const col = new T.Color(c);
    const data = new Float32Array(a.attributes.position.count * 3);
    for (let i = 0; i < data.length; i += 3) col.toArray(data, i);
    a.setAttribute('color', new T.BufferAttribute(data, 3));
    parts.push(a);
  }
  function finish() {
    const g = mergeGeometries(parts);
    parts.length = 0;
    return g;
  }
  return { add, finish };
}

/** Nửa hình trụ: mặt phẳng cắt nằm ở x=0, thân vươn về phía side (-1 trái, +1 phải). */
function halfCyl(rTop: number, rBot: number, h: number, side: number) {
  // three: x = r*sin(theta) -> theta 0..PI cho nửa x>=0, PI..2PI cho nửa x<=0
  const start = side > 0 ? 0 : Math.PI;
  return new T.CylinderGeometry(rTop, rBot, h, 14, 1, false, start, Math.PI);
}

function buildHalf(side: -1 | 1) {
  const son = side < 0;
  const skin = son ? '#b56844' : '#3d9db5';
  const skinDark = son ? '#8f4f30' : '#2b7d94';
  const cloth = son ? '#94261d' : '#14586e';
  const clothLight = son ? '#c0392b' : '#1d7f96';
  const accent = son ? '#e8a33d' : '#7fe7dc';
  const hair = son ? '#20171a' : '#12262e';
  const rock = '#7a6a5c';
  const rockDark = '#5b4d40';
  const wave = '#1d9db8';
  const waveLight = '#8ff2e4';
  const gold = '#ffc051';
  const s = side;

  const body = sculptor();
  // Chân duy nhất (đùi + ống chân + bàn chân)
  body.add(new T.CylinderGeometry(0.115, 0.095, 0.42, 10), skin, [s * 0.15, 0.62, 0], [0, 0, s * 0.06]);
  body.add(new T.CylinderGeometry(0.09, 0.075, 0.4, 10), skinDark, [s * 0.17, 0.24, 0.01], [0.05, 0, s * -0.04]);
  body.add(new T.BoxGeometry(0.15, 0.07, 0.3), skinDark, [s * 0.17, 0.035, 0.07]);
  // Vòng chân / xà cạp
  body.add(new T.CylinderGeometry(0.105, 0.105, 0.09, 10), clothLight, [s * 0.165, 0.13, 0.01]);
  // Khố / váy nửa thân + thắt lưng
  body.add(halfCyl(0.24, 0.34, 0.42, s), cloth, [0, 0.86, 0], [0, 0, 0], [1, 1, 0.8]);
  body.add(halfCyl(0.255, 0.255, 0.1, s), son ? '#5b3418' : '#0e3d4d', [0, 1.06, 0], [0, 0, 0], [1, 1, 0.8]);
  body.add(new T.OctahedronGeometry(0.07), gold, [s * 0.13, 1.06, 0.19], [0, 0, 0], [1, 1.25, 0.5]);
  // Thân nửa trụ + ngực
  body.add(halfCyl(0.3, 0.235, 0.58, s), skin, [0, 1.34, 0], [0, 0, 0], [1, 1, 0.78]);
  body.add(new T.SphereGeometry(0.21, 14, 10), skin, [s * 0.13, 1.46, 0.05], [0, 0, 0], [0.95, 0.8, 0.72]);
  // Dải chéo qua ngực
  body.add(new T.BoxGeometry(0.34, 0.11, 0.05), clothLight, [s * 0.14, 1.38, 0.2], [0, s * -0.15, s * 0.7]);
  body.add(new T.BoxGeometry(0.34, 0.035, 0.055), gold, [s * 0.14, 1.31, 0.2], [0, s * -0.15, s * 0.7]);
  // Vai: Sơn = chỏm núi đá, Thủy = đầu sóng cuộn
  if (son) {
    body.add(new T.DodecahedronGeometry(0.24, 0), rock, [s * 0.3, 1.56, -0.02], [0.3, 0.5, s * 0.4], [1, 1.35, 1]);
    body.add(new T.DodecahedronGeometry(0.15, 0), rockDark, [s * 0.38, 1.38, 0.1], [0.8, 0.2, 0.3], [1, 1.2, 1]);
    body.add(new T.ConeGeometry(0.09, 0.3, 7), rockDark, [s * 0.24, 1.86, -0.06], [0, 0, s * 0.25]);
  } else {
    body.add(new T.TorusGeometry(0.19, 0.085, 10, 18, Math.PI * 1.25), wave, [s * 0.3, 1.58, 0], [0.2, 0.3, s * -0.7]);
    body.add(new T.ConeGeometry(0.1, 0.34, 9), waveLight, [s * 0.42, 1.72, 0.02], [0, 0, s * -0.55]);
    body.add(new T.SphereGeometry(0.09, 10, 8), waveLight, [s * 0.2, 1.74, 0.08]);
  }
  // Đầu nửa mặt (một mắt), tóc búi lệch về phía ngoài
  body.add(new T.SphereGeometry(0.235, 18, 14), skin, [s * 0.09, 1.82, 0.01], [0, 0, 0], [0.72, 1.02, 0.92]);
  body.add(new T.SphereGeometry(0.24, 18, 12), hair, [s * 0.1, 1.9, -0.05], [0, 0, 0], [0.74, 0.82, 0.95]);
  body.add(new T.SphereGeometry(0.11, 12, 10), hair, [s * 0.14, 2.12, -0.04]);
  body.add(new T.TorusGeometry(0.075, 0.028, 8, 16), clothLight, [s * 0.14, 2.05, -0.04], [Math.PI / 2.4, 0, 0]);
  // Mày + mắt duy nhất + miệng nửa
  body.add(new T.BoxGeometry(0.11, 0.03, 0.03), hair, [s * 0.12, 1.9, 0.21], [0, s * 0.2, s * -0.18]);
  body.add(new T.SphereGeometry(0.032, 10, 8), '#181014', [s * 0.12, 1.845, 0.215], [0, 0, 0], [1, 0.85, 0.6]);
  body.add(new T.BoxGeometry(0.07, 0.022, 0.025), son ? '#6e3524' : '#1c5a6e', [s * 0.07, 1.68, 0.2], [0, s * 0.15, 0]);
  // Râu nửa hàm (Sơn) / vảy má (Thủy)
  if (son) {
    body.add(new T.ConeGeometry(0.1, 0.3, 9), hair, [s * 0.09, 1.58, 0.1], [0.25, 0, s * 0.1], [0.8, 1, 0.8]);
  } else {
    body.add(new T.ConeGeometry(0.07, 0.22, 8), wave, [s * 0.2, 1.74, -0.06], [0, 0, s * -0.9], [0.5, 1, 1]);
  }
  // Khuyên tai: vòng vàng (Sơn) / vỏ ốc (Thủy)
  if (son) {
    body.add(new T.TorusGeometry(0.055, 0.016, 8, 18), gold, [s * 0.26, 1.76, 0.02], [0, Math.PI / 2.6, 0]);
  } else {
    body.add(new T.ConeGeometry(0.055, 0.13, 9), '#f3e2c7', [s * 0.26, 1.74, 0.02], [0, 0, s * 0.5]);
  }
  // Đế nguyên tố dưới chân: đá vụn / sóng cuộn
  if (son) {
    body.add(new T.DodecahedronGeometry(0.16, 0), rock, [s * 0.3, 0.06, -0.14], [0.4, 0.7, 0.2], [1.2, 0.65, 1]);
    body.add(new T.DodecahedronGeometry(0.1, 0), rockDark, [s * 0.05, 0.04, 0.2], [0.9, 0.1, 0.5], [1.1, 0.6, 1]);
  } else {
    body.add(new T.TorusGeometry(0.2, 0.07, 9, 18, Math.PI * 1.3), wave, [s * 0.18, 0.07, 0.02], [Math.PI / 2, 0, s * 0.6]);
    body.add(new T.SphereGeometry(0.07, 10, 8), waveLight, [s * 0.36, 0.1, 0.14]);
    body.add(new T.SphereGeometry(0.05, 10, 8), waveLight, [s * 0.02, 0.08, -0.16]);
  }

  // Tay duy nhất + vũ khí (nhóm riêng để vung khi đánh/tung chiêu), gốc ở vai
  const arm = sculptor();
  arm.add(new T.CylinderGeometry(0.105, 0.085, 0.4, 10), skin, [s * 0.1, -0.18, 0], [0, 0, s * 0.35]);
  arm.add(new T.CylinderGeometry(0.08, 0.07, 0.36, 10), skinDark, [s * 0.22, -0.48, 0.05], [0.25, 0, s * 0.18]);
  arm.add(new T.CylinderGeometry(0.095, 0.095, 0.1, 10), accent, [s * 0.2, -0.4, 0.03], [0.2, 0, s * 0.2]);
  arm.add(new T.SphereGeometry(0.085, 12, 10), skin, [s * 0.27, -0.66, 0.1]);
  if (son) {
    // Búa đá
    arm.add(new T.CylinderGeometry(0.04, 0.045, 0.72, 9), '#6b4a2c', [s * 0.3, -0.72, 0.12], [0.35, 0, s * 0.22]);
    arm.add(new T.DodecahedronGeometry(0.21, 0), rock, [s * 0.38, -1.02, 0.24], [0.4, 0.6, 0.3], [1.25, 0.95, 0.95]);
    arm.add(new T.TorusGeometry(0.09, 0.025, 8, 16), gold, [s * 0.3, -0.86, 0.17], [0.35, 0, s * 0.22]);
  } else {
    // Mái chèo giữ bè
    arm.add(new T.CylinderGeometry(0.035, 0.04, 1.05, 9), '#7a5636', [s * 0.3, -0.78, 0.1], [0.18, 0, s * 0.16]);
    arm.add(new T.BoxGeometry(0.16, 0.42, 0.04), '#8a6238', [s * 0.38, -1.28, 0.19], [0.18, s * 0.2, s * 0.16]);
    arm.add(new T.TorusGeometry(0.07, 0.022, 8, 16), waveLight, [s * 0.28, -0.5, 0.06], [0.18, 0, s * 0.16]);
  }

  return { body: body.finish(), arm: arm.finish() };
}

function Half({
  side,
  offsetX,
  faceIn,
  animState,
  phaseOffset = 0,
  team,
}: {
  side: -1 | 1;
  offsetX: number;
  faceIn: number;
  animState: HeroModelProps['animState'];
  phaseOffset?: number;
  team: 'player' | 'enemy';
}) {
  const root = useRef<T.Group>(null!);
  const armRef = useRef<T.Group>(null!);
  const seamRef = useRef<T.Mesh>(null!);
  const geo = useMemo(() => buildHalf(side), [side]);
  const mat = useMemo(() => celVertexColorMaterial(), []);
  const ink = useMemo(() => inkMaterial(0.013), []);
  const seamMat = useMemo(
    () =>
      new T.MeshBasicMaterial({
        color: '#ffd76a',
        transparent: true,
        opacity: 0.85,
        side: T.DoubleSide,
      }),
    [],
  );
  useEffect(
    () => () => {
      geo.body.dispose();
      geo.arm.dispose();
      mat.dispose();
      ink.dispose();
      seamMat.dispose();
    },
    [geo, mat, ink, seamMat],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phaseOffset * 6.28;
    const g = root.current;
    if (!g) return;
    // Một chân nên nhảy lò cò: nhún người + nghiêng về phía chân trụ
    const hopSpeed = animState === 'walk' ? 7.5 : 2.6;
    const hopAmp = animState === 'walk' ? 0.13 : animState === 'idle' ? 0.035 : 0.015;
    g.position.y = Math.abs(Math.sin(t * hopSpeed)) * hopAmp;
    g.rotation.z = side * (0.045 + Math.sin(t * hopSpeed) * 0.035);
    g.rotation.y = faceIn + Math.sin(t * 1.4) * 0.05;
    if (animState === 'death') {
      g.rotation.x = -1.25;
      g.position.y = 0.12;
    } else if (animState === 'hit') {
      g.rotation.x = Math.sin(t * 34) * 0.06;
    } else if (animState === 'stun') {
      g.rotation.z += Math.sin(t * 5) * 0.09;
      g.rotation.x = 0.08;
    } else {
      g.rotation.x = animState === 'walk' ? 0.1 : 0;
    }
    const arm = armRef.current;
    if (arm) {
      if (animState === 'attack') {
        const p = (t * 2.2) % 1;
        arm.rotation.x = -Math.sin(p * Math.PI) * 1.9 + 0.35;
      } else if (animState === 'cast') {
        arm.rotation.x = -2.5 + Math.sin(t * 6) * 0.18;
      } else {
        arm.rotation.x = Math.sin(t * hopSpeed) * (animState === 'walk' ? 0.5 : 0.14);
      }
      arm.rotation.z = side * 0.12;
    }
    if (seamRef.current) {
      const glow = animState === 'cast' ? 1.5 : 1 + Math.sin(t * 3.2) * 0.14;
      seamRef.current.scale.set(1, glow, 1);
      seamMat.opacity = animState === 'cast' ? 1 : 0.78;
    }
  });

  return (
    <group position={[offsetX, 0, 0]}>
      <group ref={root}>
        <mesh geometry={geo.body} material={mat} castShadow />
        <mesh geometry={geo.body} material={ink} />
        <group ref={armRef} position={[side * 0.3, 1.5, 0]}>
          <mesh geometry={geo.arm} material={mat} castShadow />
          <mesh geometry={geo.arm} material={ink} />
        </group>
        {/* Mặt cắt phát sáng dọc thân */}
        <mesh ref={seamRef} position={[side * 0.012, 1.18, 0]} material={seamMat}>
          <boxGeometry args={[0.024, 1.72, 0.4]} />
        </mesh>
        {/* Vòng nguyên tố dưới chân theo đội */}
        <mesh position={[side * 0.16, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.37, 28]} />
          <meshBasicMaterial
            color={team === 'player' ? (side < 0 ? '#e8a33d' : '#2fbfae') : '#e05252'}
            transparent
            opacity={0.55}
            side={T.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}

export function DocCuocModel(props: HeroModelProps & { preview?: boolean }) {
  const half = props.live?.half ?? (props.preview ? undefined : 'son');
  if (half) {
    // Trong trận mỗi unit là một nửa thân, căn giữa ô của mình
    const side = half === 'son' ? -1 : 1;
    return (
      <Half
        side={side as -1 | 1}
        offsetX={-side * 0.14}
        faceIn={0}
        animState={props.animState}
        phaseOffset={props.phaseOffset}
        team={props.team}
      />
    );
  }
  // Xem tướng / sảnh: hai nửa đứng cạnh nhau, đường xẻ sáng ở giữa
  return (
    <group scale={0.92}>
      <Half side={-1} offsetX={-0.17} faceIn={0.14} animState={props.animState} phaseOffset={props.phaseOffset} team={props.team} />
      <Half side={1} offsetX={0.17} faceIn={-0.14} animState={props.animState} phaseOffset={(props.phaseOffset ?? 0) + 0.5} team={props.team} />
    </group>
  );
}
