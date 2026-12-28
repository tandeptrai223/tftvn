import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { celVertexColorMaterial, inkMaterial } from './celToon';
import type { HeroModelProps } from './types';

/**
 * Thần Độc Cước (Sầm Sơn) — thiết kế 2 dạng nguyên vẹn oai phong, biến đổi theo đội hình hiện tại:
 * - Dạng Sơn (Trụ Bờ): giáp núi đá đỏ đồng, mão sừng đồng, vạt choàng đá, búa đá lớn.
 * - Dạng Thủy (Lướt Bè): y phục ngọc lam sóng nước, mão ngọc trai ốc biển, khăn mây bọt, mái chèo ngọc.
 * Cả hai dạng đều đầy đủ khuôn mặt/thân hình cân đối oai nghiêm (KHÔNG xẻ đôi mặt cắt).
 */

type V = [number, number, number];
type DocForm = 'son' | 'thuy';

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
  const ball = (c: string, p: V, s: V, r: V = [0, 0, 0]) =>
    add(new T.SphereGeometry(1, 20, 14), c, p, r, s);
  const cyl = (c: string, rt: number, rb: number, h: number, p: V, r: V = [0, 0, 0], seg = 16) =>
    add(new T.CylinderGeometry(rt, rb, h, seg), c, p, r);
  const cone = (c: string, rd: number, h: number, p: V, r: V = [0, 0, 0], s: V = [1, 1, 1], seg = 12) =>
    add(new T.ConeGeometry(rd, h, seg), c, p, r, s);
  const torus = (c: string, R: number, tr: number, p: V, r: V = [0, 0, 0], arc = Math.PI * 2, s: V = [1, 1, 1]) =>
    add(new T.TorusGeometry(R, tr, 10, 24, arc), c, p, r, s);
  const tube = (c: string, r: number, pts: V[], seg = 22) =>
    add(
      new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((pt) => new T.Vector3(...pt))), seg, r, 10),
      c,
      [0, 0, 0],
    );
  function finish() {
    const g = mergeGeometries(parts);
    parts.length = 0;
    return g;
  }
  return { add, ball, cyl, cone, torus, tube, finish };
}

function buildDeity(form: DocForm) {
  const son = form === 'son';
  const skin = son ? '#c88058' : '#7ec2c4';
  const skinShade = son ? '#a25f3c' : '#5399a3';
  const robe = son ? '#a62a21' : '#136076';
  const robeLight = son ? '#d14732' : '#228fa6';
  const accent = son ? '#f0ac3f' : '#7af2e4';
  const gold = '#ffc857';
  const hair = son ? '#24171c' : '#122938';
  const dark = '#19131c';
  const rock = '#786759';
  const rockHi = '#9c8671';
  const mist = '#c4fff8';
  const body = sculptor();

  // ---- BỆ NGUYÊN TỐ OAI NGHIÊM DƯỚI CHÂN ----
  if (son) {
    body.cyl('#5e4d41', 0.42, 0.52, 0.14, [0, 0.07, 0], [0, 0, 0], 10);
    body.torus(gold, 0.43, 0.03, [0, 0.13, 0], [Math.PI / 2, 0, 0]);
    body.add(new T.DodecahedronGeometry(0.15, 0), rock, [-0.36, 0.12, -0.1], [0.4, 0.6, 0.2], [1.1, 0.7, 1]);
    body.add(new T.DodecahedronGeometry(0.13, 0), rockHi, [0.34, 0.1, 0.14], [0.2, 0.8, 0.5], [1.2, 0.6, 0.9]);
  } else {
    body.cyl('#0f4e63', 0.42, 0.52, 0.12, [0, 0.06, 0], [0, 0, 0], 16);
    body.torus(accent, 0.44, 0.042, [0, 0.12, 0], [Math.PI / 2, 0, 0]);
    body.torus(mist, 0.34, 0.025, [0, 0.16, 0], [Math.PI / 2, 0, 0], Math.PI * 1.45);
    body.ball(mist, [0.36, 0.14, 0.22], [0.09, 0.06, 0.08]);
    body.ball(accent, [-0.38, 0.13, -0.16], [0.08, 0.06, 0.07]);
  }

  // ---- MỘT CHÂN TRỤ OAI VỆ (Thần Độc Cước chuẩn folklore, kín đáo và vững chãi) ----
  body.cyl(skin, 0.155, 0.125, 0.44, [0, 0.62, 0], [0, 0, 0.03]);
  body.cyl(skinShade, 0.125, 0.105, 0.42, [0.01, 0.29, 0.01]);
  // Xà cạp giáp cổ chân + đai vàng
  body.cyl(robeLight, 0.14, 0.125, 0.22, [0.01, 0.26, 0.01]);
  body.torus(gold, 0.135, 0.025, [0.01, 0.36, 0.01], [Math.PI / 2, 0, 0]);
  body.ball(robe, [0.01, 0.14, 0.08], [0.14, 0.085, 0.21]);
  body.ball(gold, [0.01, 0.14, 0.22], [0.09, 0.055, 0.06]);

  // ---- KHỐ & VẠT GIÁP LẠC VIỆT NGUYÊN VẸN ----
  body.cyl(robe, 0.32, 0.42, 0.44, [0, 0.86, 0], [0, 0, 0]);
  body.cyl(robeLight, 0.35, 0.32, 0.16, [0, 1.05, 0]);
  // Vạt khố trước/sau dài uy nghi che hông kín
  body.ball(robeLight, [0, 0.72, 0.26], [0.22, 0.28, 0.1], [0.12, 0, 0]);
  body.ball(gold, [0, 0.7, 0.33], [0.09, 0.22, 0.035], [0.12, 0, 0]);
  body.ball(robe, [0, 0.74, -0.25], [0.24, 0.28, 0.1], [-0.14, 0, 0]);
  // Đai lưng đồng lớn
  body.torus(gold, 0.33, 0.048, [0, 1.02, 0], [Math.PI / 2, 0, 0], Math.PI * 2, [1.06, 0.88, 1]);
  body.ball(son ? '#e63e2d' : '#26f0de', [0, 1.02, 0.32], [0.095, 0.095, 0.055]);

  // ---- THÂN TRÊN NGUYÊN VẸN VẠM VỠ (tuyệt đối không xẻ đôi) ----
  body.cyl(skin, 0.4, 0.3, 0.56, [0, 1.32, 0], [0, 0, 0]);
  body.ball(skin, [0, 1.44, 0.05], [0.39, 0.25, 0.27]);
  // Giáp ngực (Sơn) / Y phục vây sóng (Thủy)
  body.ball(robe, [0, 1.38, 0.16], [0.34, 0.22, 0.16]);
  body.tube(gold, 0.034, [[-0.28, 1.56, 0.2], [0, 1.24, 0.33], [0.28, 1.56, 0.2]]);
  body.ball(son ? '#ffbe4a' : '#7ef7eb', [0, 1.38, 0.32], [0.09, 0.09, 0.045]);

  // ---- VAI TRÁI: CHOÀNG ĐÁ / KHĂN SÓNG ÔM TRỌN THÂN (tạo nét một tay oai vệ, không hở mặt cắt) ----
  if (son) {
    // Cầu vai núi đá + áo choàng đỏ bay sau
    body.ball(rock, [-0.4, 1.54, 0], [0.23, 0.2, 0.25], [0, 0, 0.35]);
    body.torus(gold, 0.22, 0.032, [-0.39, 1.5, 0.01], [0.2, 0.3, 0.65]);
    body.cone(rockHi, 0.11, 0.34, [-0.48, 1.72, -0.02], [0, 0, 0.42]);
    body.cone('#b5422c', 0.08, 0.26, [-0.3, 1.76, -0.08], [0, 0, 0.22]);
    body.ball(robe, [-0.28, 1.24, -0.22], [0.28, 0.48, 0.12], [0.16, 0.24, 0.14]);
    body.ball(gold, [-0.3, 0.88, -0.28], [0.22, 0.05, 0.08], [0.16, 0.24, 0.14]);
  } else {
    // Cầu vai vỏ ốc ngọc + dải mây nước bay mềm quanh lưng
    body.ball(robeLight, [-0.38, 1.54, 0], [0.22, 0.18, 0.24], [0, 0, 0.32]);
    body.torus(mist, 0.22, 0.042, [-0.4, 1.56, 0.02], [0.2, 0.2, 0.5], Math.PI * 1.35);
    body.tube(accent, 0.068, [[-0.42, 1.54, 0.08], [-0.58, 1.9, -0.14], [-0.22, 2.24, -0.34], [0.28, 2.08, -0.32], [0.54, 1.74, -0.16]]);
    body.tube(mist, 0.036, [[-0.38, 1.5, 0.12], [-0.52, 1.84, -0.08], [-0.18, 2.16, -0.28], [0.24, 2.02, -0.26], [0.48, 1.7, -0.12]]);
    body.ball(robeLight, [-0.26, 1.24, -0.2], [0.26, 0.46, 0.11], [0.15, 0.22, 0.16]);
  }

  // ---- CẦU VAI PHẢI (bên tay cầm binh khí) ----
  if (son) {
    body.ball(rock, [0.42, 1.54, 0], [0.21, 0.17, 0.22], [0, 0, -0.32]);
    body.torus(gold, 0.19, 0.028, [0.41, 1.5, 0], [0.1, -0.2, -0.5]);
  } else {
    body.ball(robeLight, [0.4, 1.54, 0], [0.2, 0.16, 0.22], [0, 0, -0.32]);
    body.torus(accent, 0.19, 0.03, [0.4, 1.5, 0], [0.1, -0.2, -0.5]);
  }

  // ---- CỔ & ĐẦU NGUYÊN VẸN (đầy đủ 2 mắt, lông mày uy nghiêm, râu/vương miện đẹp) ----
  body.cyl(skinShade, 0.14, 0.17, 0.18, [0, 1.66, 0]);
  body.ball(skin, [0, 1.9, 0.02], [0.265, 0.285, 0.26]);
  // Tóc búi uy nghi phía sau + mão đồng / mão ngọc trai
  body.ball(hair, [0, 1.98, -0.06], [0.27, 0.22, 0.25]);
  body.ball(hair, [0, 2.24, -0.12], [0.125, 0.125, 0.12]);
  body.torus(gold, 0.26, 0.032, [0, 2.04, 0.02], [Math.PI / 2.2, 0, 0]);
  if (son) {
    // Mão chiến thần sừng đồng Sơn Tinh style
    for (const sd of [-1, 1]) {
      body.cone(gold, 0.055, 0.28, [sd * 0.22, 2.24, 0.06], [-0.15, 0, -sd * 0.38]);
    }
    body.cone('#e63e2d', 0.06, 0.22, [0, 2.28, 0.16], [0.2, 0, 0]);
    // Râu quai nón hào sảng
    body.cone(hair, 0.12, 0.22, [0, 1.64, 0.18], [0.25, 0, 0], [1.25, 1, 0.65]);
  } else {
    // Vương miện vỏ sò ngọc trai + hai dải tua biển
    body.ball(accent, [0, 2.18, 0.21], [0.095, 0.13, 0.05]);
    body.ball('#ffffff', [0, 2.14, 0.24], [0.048, 0.048, 0.04]);
    for (const sd of [-1, 1]) {
      body.cone(mist, 0.045, 0.24, [sd * 0.16, 2.18, 0.12], [-0.2, 0, -sd * 0.45]);
    }
  }
  // Tai cân hai bên + khuyên tai đồng/ngọc trai
  for (const sd of [-1, 1]) {
    body.ball(skin, [sd * 0.26, 1.88, 0], [0.055, 0.085, 0.05]);
    if (son) body.torus(gold, 0.048, 0.015, [sd * 0.275, 1.79, 0.02], [0, Math.PI / 2, 0]);
    else body.ball('#fff8ed', [sd * 0.275, 1.79, 0.02], [0.042, 0.052, 0.042]);
    // Mắt rõ có ánh sáng + chân mày uy phong
    body.ball(dark, [sd * 0.1, 1.91, 0.248], [0.044, 0.048, 0.025]);
    body.ball('#ffffff', [sd * 0.088, 1.928, 0.268], [0.016, 0.016, 0.01]);
    body.add(new T.BoxGeometry(0.11, 0.026, 0.026), hair, [sd * 0.11, 1.98, 0.25], [0, sd * 0.2, -sd * 0.22]);
    // Má ấm
    body.ball(son ? '#e07a5f' : '#4cc9c0', [sd * 0.16, 1.83, 0.22], [0.048, 0.026, 0.02]);
  }
  // Mũi và miệng oai nghiêm hiền hòa
  body.ball(skinShade, [0, 1.86, 0.275], [0.04, 0.052, 0.045]);
  body.tube(son ? '#5c281c' : '#145a6e', 0.015, [[-0.065, 1.77, 0.245], [0, 1.755, 0.26], [0.065, 1.77, 0.245]]);

  // ---- MỘT CÁNH TAY HÙNG MẠNH + BINH KHÍ (xoay theo animState ở pivot vai phải) ----
  const arm = sculptor();
  arm.cyl(skin, 0.125, 0.1, 0.42, [0.1, -0.18, 0.02], [0, 0, 0.3]);
  arm.cyl(skinShade, 0.095, 0.082, 0.38, [0.22, -0.48, 0.08], [0.28, 0, 0.16]);
  arm.cyl(gold, 0.11, 0.11, 0.11, [0.2, -0.39, 0.05], [0.24, 0, 0.18]);
  arm.ball(skin, [0.27, -0.66, 0.14], [0.1, 0.095, 0.1]);
  if (son) {
    // Búa đá Trụ Bờ nạm vòng đồng vàng
    arm.cyl('#6b4728', 0.046, 0.05, 0.96, [0.32, -0.78, 0.18], [0.34, 0, 0.18]);
    arm.add(new T.DodecahedronGeometry(0.24, 0), rock, [0.42, -1.16, 0.3], [0.3, 0.6, 0.2], [1.35, 0.95, 0.95]);
    arm.torus(gold, 0.13, 0.03, [0.42, -1.16, 0.3], [0.3, 0.6, 0.2]);
    arm.ball('#ffbe4a', [0.42, -1.16, 0.3], [0.09, 0.09, 0.27], [0.3, 0.6, 0.2]);
  } else {
    // Mái chèo ngọc Lướt Bè chạm hoa văn vàng
    arm.cyl('#167285', 0.04, 0.044, 1.18, [0.32, -0.82, 0.16], [0.22, 0, 0.16]);
    arm.torus(gold, 0.068, 0.02, [0.3, -0.68, 0.13], [0.22, 0, 0.16]);
    arm.ball(accent, [0.4, -1.36, 0.28], [0.15, 0.32, 0.045], [0.22, 0.15, 0.16]);
    arm.ball(mist, [0.4, -1.42, 0.3], [0.08, 0.18, 0.038], [0.22, 0.15, 0.16]);
  }

  return { body: body.finish(), arm: arm.finish() };
}

export function DocCuocModel(props: HeroModelProps & { preview?: boolean }) {
  const form: DocForm = props.live?.half ?? props.docForm ?? 'son';
  const son = form === 'son';
  const root = useRef<T.Group>(null!);
  const armRef = useRef<T.Group>(null!);
  const auraRef = useRef<T.Mesh>(null!);
  const geo = useMemo(() => buildDeity(form), [form]);
  const mat = useMemo(() => celVertexColorMaterial(), []);
  const ink = useMemo(() => inkMaterial(0.012), []);
  const auraMat = useMemo(
    () =>
      new T.MeshBasicMaterial({
        color: son ? '#e8a33d' : '#2fbfae',
        transparent: true,
        opacity: 0.62,
        side: T.DoubleSide,
      }),
    [son],
  );
  useEffect(
    () => () => {
      geo.body.dispose();
      geo.arm.dispose();
      mat.dispose();
      ink.dispose();
      auraMat.dispose();
    },
    [geo, mat, ink, auraMat],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + (props.phaseOffset ?? 0) * 6.28;
    const g = root.current;
    if (!g) return;
    const animState = props.animState;
    const hopSpeed = animState === 'walk' ? 7.2 : 2.5;
    const hopAmp = animState === 'walk' ? 0.14 : animState === 'idle' ? 0.04 : 0.015;
    g.position.y = Math.abs(Math.sin(t * hopSpeed)) * hopAmp;
    g.rotation.z = Math.sin(t * hopSpeed) * (animState === 'walk' ? 0.06 : 0.025);
    g.rotation.y = Math.sin(t * 1.2) * 0.04;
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
        arm.rotation.x = -2.45 + Math.sin(t * 6) * 0.16;
      } else {
        arm.rotation.x = Math.sin(t * hopSpeed) * (animState === 'walk' ? 0.48 : 0.14);
      }
      arm.rotation.z = 0.1;
    }
    if (auraRef.current) {
      auraRef.current.rotation.z = t * (son ? 0.6 : -0.9);
      const pulse = animState === 'cast' ? 1.25 : 1 + Math.sin(t * 3) * 0.06;
      auraRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group ref={root} scale={0.96}>
      <mesh geometry={geo.body} material={mat} castShadow />
      <mesh geometry={geo.body} material={ink} />
      <group ref={armRef} position={[0.38, 1.5, 0.02]}>
        <mesh geometry={geo.arm} material={mat} castShadow />
        <mesh geometry={geo.arm} material={ink} />
      </group>
      {/* Vòng hào quang nguyên tố dưới chân theo dạng (Sơn cam đất / Thủy ngọc lam) */}
      <mesh ref={auraRef} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={auraMat}>
        <ringGeometry args={[0.48, 0.57, 32]} />
      </mesh>
    </group>
  );
}
