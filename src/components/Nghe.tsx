import {Ascension} from './Ascension';
import {formOf,readSeason} from '../data/season';
import { petDance } from './PetDance';
import { dragonFlight } from './DragonFlight';
import type { PetId } from '../data/pets';
import { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Item, RemoverIcon } from './Inventory';
import type { CombatState } from '../engine/types';
import { celVertexColorMaterial, celColorMaterial, inkMaterial } from './models3d/celToon';

export interface Pickup {
  x: number;
  z: number;
  item?: number;
  remover?: boolean;
  taken?: boolean;
}
export interface Prize {
  battle: CombatState;
  start: number;
  duration: number;
  gold: number;
  before: number;
  path: Pickup[];
}
export function victoryPath(battle: CombatState, gold: number, before: number, remover = false): Prize {
  const path: Pickup[] = battle.units
    .filter((u) => !u.alive && !u.lootTaken && u.loot !== undefined)
    .map((u) => ({ x: u.x, z: u.z, item: u.loot }));
  if (remover) {
    const fallen = battle.units.filter((u) => u.team === 'enemy' && !u.alive && !u.tower);
    const at = fallen[Math.floor(Math.random() * fallen.length)];
    const x = at?.x ?? 0;
    path.push({ x: x + (x > 0 ? -0.85 : 0.85), z: at?.z ?? 0, remover: true });
  }
  path.push({ x: 2.65, z: 2.55 });
  return {
    battle,
    gold,
    before,
    path,
    start: performance.now(),
    duration: Math.min(7200, 3600 + path.length * 700),
  };
}
const jade = '#1cafac',
  deep = '#105969',
  cream = '#ffdf99',
  gold = '#ffae26',
  red = '#de3a25',
  ink = '#111328';
const bases:Partial<Record<PetId,PetId>>={ong:'chep',coc:'nghe',hac:'lac',ke:'phuong',trau:'ngua',lan:'nghe',banh:'nghe',dua:'nghe'};
function sculpt(pet: PetId,skin:PetId,grade:number) {
  const parts: T.BufferGeometry[] = [];
  function add(g: T.BufferGeometry, c: string, x: number, y: number, z: number) {
    if(grade>=2&&c===gold)c=grade===2?'#ffce64':grade===3?'#ffdf73':'#fff3ac';
    const a = g.index ? g.toNonIndexed() : g;
    a.translate(x, y, z);
    const data = new Float32Array(a.attributes.position.count * 3),
      color = new T.Color(c);
    for (let i = 0; i < data.length; i += 3) color.toArray(data, i);
    a.setAttribute('color', new T.BufferAttribute(data, 3));
    parts.push(a);
  }
  const ball = (c: string, x: number, y: number, z: number, w: number, h = w, d = w) =>
    add(new T.SphereGeometry(1, 10, 7).scale(w, h, d), c, x, y, z);
  const tip = (c: string, x: number, y: number, z: number, r: number, h: number, tilt: number) =>
    add(new T.ConeGeometry(r, h, 9).rotateZ(tilt), c, x, y, z);
  const finish = () => mergeGeometries(parts.splice(0));
  // Local axes face +Z. The head, tail and limbs have separate pivots.
  const tube = (c: string, r: number, ...line: [number, number, number][]) =>
    add(
      new T.TubeGeometry(new T.CatmullRomCurve3(line.map((p) => new T.Vector3(...p))), 16, r, 6),
      c,
      0,
      0,
      0,
    );
  const eye = (s: number, x: number, y: number, z: number, r: number) => {
    ball(ink, s * x, y, z, r, r * 1.21, r * 0.75);
    ball('#fffcee', s * x - r * 0.21, y + r * 0.39, z + r * 0.66, r * 0.3);
  };
  const ruby = '#ec3931',
    amber = '#ff7419',
    opal = '#40f1d5',
    pine = '#06594b';
  const snow = '#fff8ed',
    pink = '#ff80ad',
    violet = '#9043d2',
    blue = '#275c9a',
    steel = '#354467';
  const plume = (
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    l: number,
    tilt: number,
    sweep = 0,
  ) =>
    add(
      new T.SphereGeometry(1, 10, 7)
        .scale(w, l, w * 0.78)
        .rotateX(tilt)
        .rotateZ(sweep),
      color,
      x,
      y,
      z,
    );
  // Lông cánh thuôn nhọn đầu, gốc ôm vai: bản cũ là các phiến ellipsoid dày,
  // ít đoạn và đổi màu theo băng nên cánh Hạc/Phượng trông thô (anh sửa 27/12).
  const feather = (
    color: string,
    x: number,
    y: number,
    z: number,
    length: number,
    width: number,
    thickness: number,
    rotZ: number,
    rotY: number,
  ) => {
    const geo = new T.SphereGeometry(1, 20, 12);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = (pos.getX(i) + 1) / 2;
      const taper = Math.pow(Math.sin(Math.PI * (0.12 + 0.88 * u)), 0.65);
      pos.setY(i, pos.getY(i) * taper);
      pos.setZ(i, pos.getZ(i) * taper);
    }
    geo.computeVertexNormals();
    add(geo.scale(length, thickness, width).rotateZ(rotZ).rotateY(rotY), color, x, y, z);
  };
  const wing = (palette: string[], coverts: string[], accent: string) => {
    const grow = 0.84 + 0.16 * ((Math.min(5, Math.max(1, grade)) - 1) / 4);
    // Lông bay chính: 9 sợi chồng khít, quạt dần ra sau, màu chuyển từng sợi.
    for (let j = 0; j < 9; j++) {
      const f = j / 8;
      const length = (0.57 - 0.07 * f) * grow;
      const x = 0.36 - 0.15 * f, y = 0.23 - 0.2 * f, z = 0.15 - 0.66 * f;
      const rotZ = 0.5 - 0.36 * f, rotY = 0.12 + 0.76 * f;
      feather(palette[j], x, y, z, length, 0.078 - 0.018 * f, 0.026, rotZ, rotY);
      if (j % 2 === 0) {
        const dx = Math.cos(rotZ) * Math.cos(rotY), dy = Math.sin(rotZ), dz = -Math.cos(rotZ) * Math.sin(rotY);
        tube(accent, 0.007, [x - dx * length * 0.72, y - dy * length * 0.72 + 0.018, z - dz * length * 0.72], [x + dx * length * 0.82, y + dy * length * 0.82 + 0.018, z + dz * length * 0.82]);
      }
    }
    // Lớp lông phủ ngắn hơn nằm trên gốc lông bay, che khớp vai.
    for (let j = 0; j < 7; j++) {
      const f = j / 6;
      feather(coverts[j], 0.27 - 0.1 * f, 0.27 - 0.16 * f, 0.17 - 0.48 * f, (0.36 - 0.05 * f) * grow, 0.095 - 0.02 * f, 0.032, 0.46 - 0.3 * f, 0.1 + 0.55 * f);
    }
    feather(coverts[0], 0.13, 0.18, 0.08, 0.34 * grow, 0.17, 0.055, 0.34, 0.16);
    // Mép dẫn cong liền từ vai tới đầu cánh.
    tube(accent, 0.026, [-0.02, 0.1, 0.18], [0.24, 0.27, 0.12], [0.52, 0.43, -0.05], [0.72, 0.53, -0.28]);
  };
  if (skin === 'ong') {
    // Cá Ông theo ảnh thiết kế anh gửi 27/12, dựng lại lần 2 vì bản trước
    // thân bẹt như đĩa, mắt đen to lệch, miệng nhỏ (anh góp ý chưa giống):
    // thân tròn cao hơn bề ngang, trán vòm liền vào thân không tách đầu,
    // bụng kem chiếm nửa dưới phía trước, mắt tròn vừa có chấm sáng,
    // miệng cười hở lưỡi hồng, vây ngực giọt nước chúc xuống sau,
    // đuôi chẻ hai thùy ngang vỗ dọc, bong bóng trên lỗ thở.
    // 1★ con tròn ngắn, 3★ trung dài cân đối, 5★ trưởng thành thuôn dài
    // bụng trắng có rãnh, vân sóng hai sườn rõ dần.
    const g = Math.min(5, Math.max(1, grade));
    const t = (g - 1) / 4;
    const whale = ['#4db8f0', '#3fabe6', '#339ed9', '#2a8ec9', '#227eb8'][g - 1];
    const whaleDeep = ['#2f9ad8', '#278cc9', '#1f7db6', '#1a6ea2', '#155f8d'][g - 1];
    const belly = ['#f8e9c4', '#f7eed2', '#f3f1de', '#eef5f2', '#eaf5fb'][g - 1];
    const wave = '#a5ddf5';
    // Thân nhỏ dần rõ rệt từ sau đầu về đuôi (anh sửa 27/12: đầu to,
    // thân nhỏ dần) — khối sau hẹp và thấp hẳn, không còn tròn đều.
    ball(whale, 0, 0.64, -0.1 - 0.12 * t, 0.37 - 0.03 * t, 0.44 - 0.03 * t, 0.5 + 0.2 * t);
    ball(whale, 0, 0.7, 0.18 - 0.04 * t, 0.36 - 0.03 * t, 0.4 - 0.02 * t, 0.36 + 0.05 * t);
    ball(whaleDeep, 0, 0.84 + 0.02 * t, -0.16 - 0.12 * t, 0.3 - 0.03 * t, 0.26 - 0.02 * t, 0.42 + 0.18 * t);
    ball(whale, 0, 0.62, -0.54 - 0.2 * t, 0.17 - 0.03 * t, 0.21 - 0.03 * t, 0.26 + 0.08 * t);
    // Bụng kem nửa dưới, ôm lên phía trước như ảnh mẫu, thu hẹp về sau.
    ball(belly, 0, 0.46, 0.1 - 0.06 * t, 0.33 - 0.02 * t, 0.27 - 0.02 * t, 0.4 + 0.16 * t);
    ball(belly, 0, 0.5, 0.3 - 0.02 * t, 0.32 - 0.02 * t, 0.26, 0.3);
    if (g >= 3) {
      for (const sd of [-1, 1]) {
        tube(wave, 0.016, [sd * 0.37, 0.74, 0.16], [sd * 0.4, 0.64, -0.14], [sd * 0.36, 0.72, -0.42], [sd * 0.26, 0.64, -0.62 - 0.1 * t]);
        tube(wave, 0.012, [sd * 0.36, 0.58, 0.08], [sd * 0.38, 0.5, -0.2], [sd * 0.3, 0.56, -0.46]);
      }
    }
    const body = finish();
    // Đầu liền thân: trán vòm tròn, má phính, không cổ tách rời.
    ball(whale, 0, 0.06, -0.04, 0.45 - 0.03 * t, 0.47 - 0.02 * t, 0.43 + 0.05 * t);
    ball(whale, 0, 0.14, 0.16 + 0.04 * t, 0.39 - 0.03 * t, 0.39 - 0.02 * t, 0.35 + 0.05 * t);
    ball(belly, 0, -0.2, 0.12 + 0.04 * t, 0.36 - 0.02 * t, 0.23 - 0.01 * t, 0.38 + 0.07 * t);
    for (const sd of [-1, 1]) {
      // Mắt tròn vừa, lòng trắng ôm quanh, chấm sáng rõ như ảnh mẫu.
      ball('#ffffff', sd * (0.37 - 0.02 * t), 0.0, 0.31 + 0.03 * t, 0.085 - 0.02 * t, 0.1 - 0.02 * t, 0.07 - 0.015 * t);
      eye(sd, 0.39 - 0.02 * t, 0.0, 0.34 + 0.03 * t, 0.062 - 0.016 * t);
      ball('#f6a8a0', sd * 0.38, -0.16, 0.33 + 0.03 * t, 0.05, 0.032, 0.03);
    }
    // Miệng cười rộng hở lưỡi hồng, viền miệng cong liền hai má.
    ball('#7c2d3e', 0, -0.24, 0.42 + 0.05 * t, 0.15 + 0.03 * t, 0.055 + 0.015 * t, 0.06);
    ball('#f28b82', 0, -0.265, 0.45 + 0.05 * t, 0.105 + 0.02 * t, 0.035, 0.045);
    tube('#155f8d', 0.016, [-0.32 - 0.02 * t, -0.15, 0.3 + 0.04 * t], [-0.18, -0.23, 0.44 + 0.05 * t], [0, -0.26, 0.49 + 0.06 * t], [0.18, -0.23, 0.44 + 0.05 * t], [0.32 + 0.02 * t, -0.15, 0.3 + 0.04 * t]);
    // Rãnh bụng chỉ ở mốc trưởng thành, mảnh và ôm bụng trắng.
    if (g >= 4)
      for (let i = 0; i < g - 2; i++)
        tube('#a8c8d4', 0.008, [-0.24, -0.3 - i * 0.045, 0.24 - i * 0.04], [0, -0.36 - i * 0.045, 0.38 - i * 0.04], [0.24, -0.3 - i * 0.045, 0.24 - i * 0.04]);
    // Lỗ thở nhỏ trên trán + bong bóng đơn giản.
    ball(whaleDeep, 0, 0.46 - 0.02 * t, 0.14, 0.05, 0.016, 0.038);
    const bubbles = [[-0.09, 0.62, 0.08, 0.034], [0.03, 0.76 + 0.03 * t, 0.05, 0.05], [0.16, 0.92 + 0.04 * t, 0.02, 0.066]];
    for (const [x, y, z, r] of bubbles) {
      ball('#dff6ff', x, y, z, r);
      ball('#ffffff', x - r * 0.35, y + r * 0.35, z + r * 0.75, r * 0.28);
    }
    const head = finish();
    // Đuôi cá voi: cuống thuôn + hai thùy ngang giọt nước, khía giữa.
    ball(whale, 0, 0.02, -0.2 - 0.14 * t, 0.11 - 0.02 * t, 0.12, 0.2 + 0.08 * t);
    for (const sd of [-1, 1]) {
      feather(whaleDeep, sd * (0.2 + 0.1 * t), 0.06 + 0.03 * t, -0.42 - 0.2 * t, 0.24 + 0.14 * t, 0.16 + 0.05 * t, 0.045, sd * (0.32 + 0.1 * t), -sd * 0.42);
      feather(whale, sd * (0.18 + 0.09 * t), 0.1 + 0.03 * t, -0.4 - 0.2 * t, 0.2 + 0.12 * t, 0.13 + 0.04 * t, 0.04, sd * (0.32 + 0.1 * t), -sd * 0.42);
    }
    const tail = finish();
    // Vây ngực giọt nước chúc xuống-quét sau, mặt dưới nhạt màu.
    feather(whaleDeep, 0.13 + 0.08 * t, -0.09 - 0.03 * t, -0.04, 0.26 + 0.15 * t, 0.17 + 0.04 * t, 0.055, -0.58 - 0.14 * t, 0.3);
    feather(belly, 0.12 + 0.08 * t, -0.13 - 0.03 * t, -0.03, 0.22 + 0.13 * t, 0.14 + 0.03 * t, 0.045, -0.58 - 0.14 * t, 0.3);
    if (g >= 3) tube(wave, 0.011, [0.0, -0.02, 0.02], [0.16 + 0.1 * t, -0.14 - 0.04 * t, -0.04], [0.3 + 0.2 * t, -0.26 - 0.1 * t, -0.1]);
    return { body, head, tail, foot: finish() };
  }
  // Lô linh thú mở sau làm lại 27/12: mỗi con một silhouette riêng, không còn
  // lấy thân con cũ đổi màu. Rùa Kim Quy Con + Chim Lạc Vàng trùng Kim Quy /
  // Chim Lạc nên đã bỏ khỏi roster.
  if (skin === 'coc') {
    // Cóc Vàng: thân bẹt bè ngang, mắt lồi trên đỉnh đầu, đồng tiền đeo trước cổ,
    // chân sau gập hai bên hông, đốm vàng trên lưng.
    ball('#d9a51f', 0, 0.42, -0.05, 0.52, 0.34, 0.48);
    ball('#f3c94e', 0, 0.52, 0.08, 0.46, 0.3, 0.42);
    ball('#fff0bd', 0, 0.34, 0.22, 0.38, 0.24, 0.3);
    // Đồng tiền đeo trước cổ bằng dây đỏ (anh sửa 27/12), không ngậm che
    // miệng. Dạng con non đầu to che ngực nên tiền đưa ra trước xa hơn,
    // lên mốc cuối thu dần về sát ngực.
    const ct = (Math.min(5, Math.max(1, grade)) - 1) / 4;
    // Anh sửa 27/12: tiền treo sát vào người, dây ngắn ôm cổ.
    const cz = 0.53 - 0.04 * ct, cy = 0.27 + 0.03 * ct;
    tube(ruby, 0.028, [-0.3, 0.58, 0.4], [-0.17, cy + 0.2, cz - 0.03], [0, cy + 0.19, cz], [0.17, cy + 0.2, cz - 0.03], [0.3, 0.58, 0.4]);
    add(new T.CylinderGeometry(0.185 - 0.015 * ct, 0.185 - 0.015 * ct, 0.05, 24).rotateX(Math.PI / 2), gold, 0, cy, cz);
    add(new T.BoxGeometry(0.09, 0.09, 0.06), '#8a5a10', 0, cy, cz);
    ball(ruby, 0, cy + 0.2, cz, 0.045);
    for (const s of [-1, 1]) {
      ball('#c98f16', s * 0.48, 0.34, -0.18, 0.2, 0.26, 0.34);
      ball('#8a5a10', s * 0.3, 0.68, -0.28, 0.09, 0.05, 0.09);
      ball('#8a5a10', s * 0.16, 0.74, -0.05, 0.07, 0.04, 0.07);
    }
    const body = finish();
    ball('#eab52c', 0, -0.05, 0.05, 0.46, 0.3, 0.34);
    ball('#fff0bd', 0, -0.2, 0.18, 0.36, 0.18, 0.26);
    for (const s of [-1, 1]) {
      ball('#d9a51f', s * 0.24, 0.24, 0.12, 0.15);
      ball(snow, s * 0.24, 0.27, 0.2, 0.11);
      eye(s, 0.24, 0.28, 0.27, 0.075);
      ball(pink, s * 0.38, -0.12, 0.3, 0.055, 0.035, 0.03);
    }
    // Miệng cười nhỏ gọn giữa mõm, không kéo dài hai má (anh sửa 27/12).
    tube('#8a5a10', 0.013, [-0.17, -0.16, 0.39], [-0.08, -0.21, 0.43], [0, -0.22, 0.44], [0.08, -0.21, 0.43], [0.17, -0.16, 0.39]);
    ball('#f28b82', 0, -0.24, 0.42, 0.05, 0.025, 0.03);
    const head = finish();
    add(new T.CylinderGeometry(0.2, 0.2, 0.06, 20), gold, 0, -0.28, -0.05);
    add(new T.CylinderGeometry(0.16, 0.16, 0.06, 20), '#f3c94e', 0, -0.2, -0.05);
    const tail = finish();
    ball('#d9a51f', 0, -0.18, 0.05, 0.13, 0.2, 0.16);
    for (const a of [-0.5, 0, 0.5]) ball('#f3c94e', Math.sin(a) * 0.14, -0.34, 0.18 + Math.cos(a) * 0.05, 0.045, 0.035, 0.09);
    return { body, head, tail, foot: finish() };
  }
  if (skin === 'trau') {
    // Trâu Vàng: thân bè, u vai, sừng lưỡi liềm xoè ngang, mõm rộng,
    // vòng mũi + chuông đồng, móng guốc. Anh góp ý 27/12: khá ổn, làm
    // các phần liền lạc lại — khối vai/cổ/mông chồng lấp cùng tông màu,
    // chân có đùi ôm vào thân, sừng mọc từ ụ sừng, tai ôm sát má.
    ball('#d29a35', 0, 0.56, -0.1, 0.44, 0.4, 0.62);
    ball('#dda63f', 0, 0.7, 0.14, 0.39, 0.35, 0.42);
    ball('#d29a35', 0, 0.62, -0.48, 0.4, 0.37, 0.36);
    ball('#f3d894', 0, 0.42, 0.06, 0.35, 0.27, 0.5);
    ball('#dda63f', 0, 0.64, 0.4, 0.37, 0.35, 0.36);
    for (const s of [-1, 1]) {
      ball('#d29a35', s * 0.34, 0.5, 0.26, 0.2, 0.3, 0.3);
      ball('#d29a35', s * 0.35, 0.52, -0.42, 0.21, 0.32, 0.3);
    }
    const body = finish();
    tube('#dda63f', 0.26, [0, 0.02, -0.04], [0, -0.26, -0.2], [0, -0.5, -0.38]);
    ball('#dda63f', 0, 0.14, 0.04, 0.36, 0.34, 0.34);
    ball('#e8ba5e', 0, 0.0, 0.3, 0.3, 0.2, 0.24);
    ball('#dda63f', 0, -0.16, 0.12, 0.27, 0.21, 0.25);
    for (const s of [-1, 1]) {
      ball('#c98f2e', s * 0.29, 0.24, -0.02, 0.13, 0.11, 0.12);
      tube(cream, 0.06, [s * 0.29, 0.24, -0.02], [s * 0.52, 0.28, -0.06], [s * 0.7, 0.42, -0.1], [s * 0.78, 0.62, -0.12]);
      ball('#c98f2e', s * 0.4, 0.04, 0.04, 0.17, 0.09, 0.13);
      ball('#e8ba5e', s * 0.41, 0.03, 0.08, 0.12, 0.06, 0.09);
      eye(s, 0.25, 0.22, 0.34, 0.068);
      ball(ink, s * 0.12, -0.03, 0.52, 0.045, 0.035, 0.03);
    }
    ball('#a8741f', 0, 0.49, 0.1, 0.21, 0.12, 0.2);
    add(new T.TorusGeometry(0.11, 0.022, 7, 20), gold, 0, -0.15, 0.48);
    tube('#8a5a10', 0.025, [0, -0.24, 0.38], [0, -0.32, 0.35]);
    ball(gold, 0, -0.4, 0.34, 0.09, 0.11, 0.09);
    const head = finish();
    head.translate(0, 0.12, 0.15); // đầu nhô khỏi thân, không lún (anh sửa 27/12)
    tube('#b57e24', 0.045, [0, 0.12, 0.02], [0.06, -0.16, -0.16], [0.05, -0.44, -0.23]);
    plume('#8a5a10', 0.05, -0.56, -0.24, 0.09, 0.18, 0.2);
    const tail = finish();
    // Chân: đùi trên to ôm thân, ống chân thon dần, móng guốc liền cổ chân.
    ball('#d29a35', 0, 0.02, 0, 0.17, 0.24, 0.18);
    ball('#dda63f', 0, -0.2, 0.01, 0.13, 0.2, 0.14);
    ball('#8a5a10', 0, -0.36, 0.02, 0.12, 0.07, 0.15);
    ball('#5d3d12', 0, -0.42, 0.04, 0.13, 0.06, 0.17);
    return { body, head, tail, foot: finish() };
  }
  if (skin === 'lan') {
    // Kỳ Lân: dáng hươu thon, đầu rồng một sừng, bờm lửa ngọc, vảy hai sườn,
    // râu cằm, đuôi lửa — khác hẳn Nghê sư tử. Anh góp ý 27/12 chân/thân
    // hơi thô: thân thuôn ngực-mông liền khối, bụng ôm sát không mảng trắng
    // rời, vảy dẹt nhỏ, chân thon có khớp gối và móng nhỏ.
    ball('#3fae8a', 0, 0.62, -0.1, 0.32, 0.34, 0.6);
    ball('#45b48e', 0, 0.66, 0.3, 0.28, 0.31, 0.34);
    ball('#3fae8a', 0, 0.64, -0.46, 0.3, 0.32, 0.32);
    ball('#d8f5e6', 0, 0.52, 0.18, 0.19, 0.18, 0.34); // bụng kem ôm sát ngực, không phình mảng rời (anh sửa 27/12)
    for (const s of [-1, 1]) {
      ball('#45b48e', s * 0.24, 0.56, 0.3, 0.15, 0.24, 0.24);
      ball('#3fae8a', s * 0.25, 0.58, -0.42, 0.16, 0.26, 0.24);
      for (let j = 0; j < 4; j++)
        ball(j % 2 ? '#2f9e7e' : '#57c79c', s * 0.31, 0.68 - j * 0.04, 0.18 - j * 0.19, 0.045, 0.085, 0.08);
    }
    for (let j = 0; j < 5; j++) plume(j % 2 ? '#ff9d5c' : jade, 0, 0.92 - j * 0.045, 0.3 - j * 0.19, 0.075, 0.18, -0.7);
    const body = finish();
    tube('#45b48e', 0.22, [0, -0.08, -0.04], [0, -0.32, -0.18], [0, -0.54, -0.32]);
    ball('#45b48e', 0, 0, 0.02, 0.33, 0.33, 0.35);
    ball('#d8f5e6', 0, -0.15, 0.25, 0.24, 0.17, 0.23);
    add(new T.ConeGeometry(0.065, 0.44, 9).rotateX(-0.35), gold, 0, 0.48, 0.12);
    ball(gold, 0, 0.3, 0.18, 0.09, 0.07, 0.09);
    for (const s of [-1, 1]) {
      plume('#ff9d5c', s * 0.29, 0.16, -0.12, 0.08, 0.24, -0.8, -s * 0.5);
      eye(s, 0.22, 0.08, 0.31, 0.072);
      tube(cream, 0.016, [s * 0.17, -0.23, 0.33], [s * 0.3, -0.35, 0.27], [s * 0.32, -0.45, 0.15]);
      ball(pink, s * 0.09, -0.13, 0.45, 0.038, 0.028, 0.028);
    }
    ball(ruby, 0, 0.25, 0.33, 0.065);
    const head = finish();
    // Đuôi cong rủ xuống sau mông rồi chùm ngọn lửa, không còn phiến dẹt
    // ngang như mái chèo (anh sửa 27/12).
    tube('#3fae8a', 0.065, [0, 0.22, 0.06], [0, 0.08, -0.18], [0, -0.06, -0.3]);
    for (let k = -1; k <= 1; k++) plume(k ? jade : '#ff9d5c', k * 0.07, -0.16, -0.36, 0.085, 0.2, 0.3, -k * 0.35);
    const tail = finish();
    // Chân hươu thon: đùi ôm thân, gối nhỏ, ống chân mảnh, móng vàng gọn.
    ball('#3fae8a', 0, 0.04, 0, 0.11, 0.2, 0.12);
    ball('#45b48e', 0, -0.14, 0.015, 0.085, 0.13, 0.09);
    tube('#45b48e', 0.055, [0, -0.2, 0.01], [0, -0.34, 0.02], [0, -0.42, 0.03]);
    ball(gold, 0, -0.46, 0.05, 0.085, 0.05, 0.13);
    return { body, head, tail, foot: finish() };
  }
  if (skin === 'banh') {
    // Bánh Chưng Mascot: khối vuông lá dong, dây lạt vàng chéo, mặt cute,
    // tay chân tí hon, chồi lá trên đầu.
    add(new T.BoxGeometry(0.82, 0.78, 0.72), '#3e8e4f', 0, 0.56, 0);
    add(new T.BoxGeometry(0.86, 0.14, 0.76), '#57a862', 0, 0.56, 0);
    add(new T.BoxGeometry(0.14, 0.82, 0.76), '#57a862', 0, 0.56, 0);
    add(new T.BoxGeometry(0.86, 0.82, 0.12), '#2f7340', 0, 0.56, -0.32);
    // 2 tay vươn rõ hai bên thân, tách hẳn khỏi 2 chân (anh sửa 27/12).
    for (const s of [-1, 1]) { tube('#57a862', 0.07, [s * 0.38, 0.68, 0.06], [s * 0.56, 0.56, 0.14], [s * 0.6, 0.42, 0.22]); ball('#7cc47f', s * 0.61, 0.38, 0.24, 0.09); }
    // Mặt cute vẽ thẳng trên thân bánh, không đầu trắng riêng (anh sửa 27/12).
    for (const s of [-1, 1]) {
      eye(s, 0.16, 0.66, 0.37, 0.07);
      ball(pink, s * 0.27, 0.52, 0.37, 0.06, 0.045, 0.03);
    }
    tube(ink, 0.018, [-0.11, 0.52, 0.38], [0, 0.45, 0.4], [0.11, 0.52, 0.38]);
    const body = finish();
    plume('#57a862', -0.08, 0.16, -0.02, 0.08, 0.2, -0.5, 0.5);
    plume('#7cc47f', 0.08, 0.18, -0.02, 0.08, 0.22, -0.5, -0.5);
    const head = finish();
    plume('#57a862', -0.14, 0.02, -0.1, 0.09, 0.24, -1.2, 0.6);
    plume('#7cc47f', 0.14, 0.02, -0.1, 0.09, 0.24, -1.2, -0.6);
    const tail = finish();
    ball('#2f7340', 0, -0.1, 0.02, 0.105, 0.14, 0.12);
    ball(gold, 0, -0.25, 0.1, 0.12, 0.055, 0.18);
    return { body, head, tail, foot: finish() };
  }
  if (skin === 'dua') {
    // Sọ Dừa Lăn: quả dừa tròn nâu, chỏm lá, mặt hiền, thổi sáo trúc.
    ball('#8a5a33', 0, 0.54, 0, 0.46, 0.44, 0.46);
    ball('#a06a3d', 0, 0.62, 0.14, 0.4, 0.36, 0.38);
    // 2 tay vươn rõ hai bên quả dừa, tách hẳn khỏi 2 chân (anh sửa 27/12).
    for (const s of [-1, 1]) { tube('#8a5a33', 0.07, [s * 0.38, 0.64, 0.06], [s * 0.56, 0.52, 0.14], [s * 0.6, 0.38, 0.22]); ball('#c98d54', s * 0.61, 0.34, 0.24, 0.09); }
    // Biểu cảm thẳng trên quả dừa, không đầu trắng riêng (anh sửa 27/12).
    // Mắt đặt cân hai bên mặt, chấm sáng đối xứng vào trong — hết lệch
    // (anh sửa 27/12); 3 lỗ dừa dồn lên đỉnh, không còn như lông mày lệch.
    for (const s of [-1, 1]) {
      ball(ink, s * 0.15, 0.64, 0.43, 0.065, 0.08, 0.045); ball('#fffcee', s * 0.15 - s * 0.018, 0.675, 0.465, 0.02);
      ball(pink, s * 0.27, 0.47, 0.38, 0.06, 0.045, 0.03);
      ball('#5d3d12', s * 0.09, 0.94, 0.14, 0.04);
    }
    ball('#5d3d12', 0, 0.98, 0.05, 0.04);
    tube(ink, 0.018, [-0.1, 0.46, 0.45], [0, 0.4, 0.47], [0.1, 0.46, 0.45]);
    const body = finish();
    plume('#57a862', -0.1, 0.28, -0.04, 0.09, 0.26, -0.6, 0.6);
    plume('#7cc47f', 0.02, 0.34, -0.06, 0.09, 0.3, -0.7, 0);
    plume('#57a862', 0.14, 0.28, -0.04, 0.09, 0.26, -0.6, -0.6);
    const head = finish();
    plume('#57a862', 0, 0.04, -0.12, 0.1, 0.3, -1.25);
    const tail = finish();
    ball('#8a5a33', 0, -0.1, 0.02, 0.105, 0.14, 0.12);
    ball('#5d3d12', 0, -0.25, 0.1, 0.12, 0.055, 0.18);
    return { body, head, tail, foot: finish() };
  }
  if (skin === 'hac') {
    // Hạc Tiên: thân giọt nước, cổ cong S liền mạch dày đều từ ngực lên đầu
    // (bản cũ cổ mảnh gãy khúc + vòng vàng ở cổ), đầu thuôn, mào đỏ phẳng,
    // mỏ dài thẳng, cánh trắng đầu lông đen, đuôi đen, chân dài.
    ball(snow, 0, 0.52, -0.12, 0.35, 0.34, 0.66);
    ball('#f3ead8', 0, 0.44, 0.06, 0.3, 0.27, 0.48);
    ball(snow, 0, 0.52, 0.32, 0.26, 0.28, 0.3);
    // Cổ S dày đều một ống liền từ ngực tới đầu, không đoạn mảnh gãy khúc.
    tube(snow, 0.145, [0, 0.48, 0.3], [0, 0.64, 0.4], [0, 0.82, 0.4], [0, 0.98, 0.34], [0, 1.08, 0.31]);
    for (const sd of [-1, 1]) {
      tube(ink, 0.035, [sd * 0.12, 0.34, -0.2], [sd * 0.14, 0.22, -0.62], [sd * 0.15, 0.18, -0.95]);
      for (const a of [-0.4, 0, 0.4]) tube(ink, 0.018, [sd * 0.15, 0.18, -0.95], [sd * 0.15 + Math.sin(a) * 0.12, 0.16, -1.12]);
    }
    const body = finish();
    // Đầu thuôn dài, mào đỏ nhỏ lùi sau đỉnh, chỏm lông trắng bay sau —
    // bỏ mảng mào phẳng to đè đầu (anh sửa 27/12: hạc lỗi đầu).
    ball(snow, 0, 0.05, 0.03, 0.16, 0.17, 0.25);
    ball('#f3ead8', 0, -0.03, 0.14, 0.13, 0.12, 0.16);
    ball(ruby, 0, 0.2, -0.03, 0.095, 0.045, 0.13);
    plume(snow, 0, 0.16, -0.18, 0.06, 0.2, -0.9);
    tube(snow, 0.145, [0, -0.02, -0.02], [0, -0.26, -0.07], [0, -0.48, -0.11]);
    for (const s of [-1, 1]) {
      // Bỏ mảng đen quanh mắt (nhìn như mắt khổng lồ gãy cổ trong ảnh anh
      // chụp), chỉ giữ mắt tròn nhỏ có chấm sáng.
      eye(s, 0.14, 0.1, 0.16, 0.052);
    }
    add(new T.ConeGeometry(0.048, 0.44, 10).rotateX(1.74), '#e8b84b', 0, -0.01, 0.4);
    add(new T.ConeGeometry(0.035, 0.36, 10).rotateX(1.82), '#d99a35', 0, -0.06, 0.36);
    const head = finish();
    for (let i = -2; i <= 2; i++)
      plume(ink, i * 0.09, 0.02, -0.32, 0.085, 0.5 - 0.07 * Math.abs(i), -1.35, -i * 0.4);
    const tail = finish();
    wing(
      ['#fff8ed', '#f7f0e2', '#efe6d4', '#e3dac6', '#cbbfa8', '#8d8272', '#4a4438', '#2b2822', '#17150f'],
      ['#fff8ed', '#faf3e6', '#f3ead8', '#ece1cc', '#e0d3ba', '#cfc0a4', '#b8a888'],
      '#e8b84b',
    );
    return { body, head, tail, foot: finish() };
  }
  if (skin === 'ke') {
    // Bạch Kê là GÀ, không phải phượng: thân tròn trắng, mào đỏ ba thùy,
    // tích đỏ, mỏ ngắn cam, đuôi cong dựng, cánh gập ôm thân, chân vàng.
    ball(snow, 0, 0.5, -0.06, 0.36, 0.36, 0.46);
    ball('#f3ead8', 0, 0.42, 0.14, 0.3, 0.28, 0.34);
    // Ngực phồng ôm gốc cổ: gà cổ ngắn dày, đầu không rời thân nữa.
    ball(snow, 0, 0.58, 0.22, 0.28, 0.3, 0.3);
    for (const sd of [-1, 1]) {
      tube('#f59e0b', 0.04, [sd * 0.16, 0.28, 0.02], [sd * 0.17, 0.08, 0.04]);
      for (const a of [-0.55, 0, 0.55]) tube('#f59e0b', 0.022, [sd * 0.17, 0.08, 0.04], [sd * 0.17 + Math.sin(a) * 0.13, 0.05, 0.04 + Math.cos(a) * 0.16]);
    }
    const body = finish();
    tube(snow, 0.205, [0, -0.02, 0.02], [0, -0.26, -0.03], [0, -0.46, -0.08]);
    ball('#f3ead8', 0, -0.36, -0.02, 0.23, 0.27, 0.23);
    ball(snow, 0, 0.02, 0.04, 0.27, 0.27, 0.27);
    for (const [x, y, r] of [[-0.11, 0.3, 0.1], [0, 0.38, 0.13], [0.11, 0.3, 0.1]] as const)
      ball(ruby, x, y, 0.08, r, r * 1.25, r * 0.7);
    for (const s of [-1, 1]) {
      eye(s, 0.19, 0.08, 0.22, 0.065);
      ball(ruby, s * 0.09, -0.26, 0.22, 0.07, 0.12, 0.06);
      ball(pink, s * 0.24, -0.06, 0.2, 0.05, 0.04, 0.03);
    }
    add(new T.ConeGeometry(0.09, 0.26, 10).rotateX(1.7), '#f59e0b', 0, -0.04, 0.36);
    const head = finish();
    for (let i = -2; i <= 2; i++)
      plume(i % 2 ? '#3a3f4a' : snow, i * 0.1, 0.22, -0.3, 0.09, 0.52 - 0.06 * Math.abs(i), -0.75, -i * 0.42);
    const tail = finish();
    // Cánh gập ôm thân: lông ngắn xếp lớp, không xoè như phượng.
    for (let j = 0; j < 6; j++) {
      const f = j / 5;
      feather(j % 2 ? '#f3ead8' : snow, 0.3 - 0.06 * f, 0.08 - 0.14 * f, 0.12 - 0.34 * f, 0.34 - 0.05 * f, 0.09, 0.035, -0.25 - 0.2 * f, 0.25 + 0.5 * f);
    }
    feather(snow, 0.16, 0.14, 0.1, 0.3, 0.14, 0.05, -0.1, 0.2);
    return { body, head, tail, foot: finish() };
  }
  if (pet === 'lac') {
    ball(snow, 0, 0.54, 0, 0.28, 0.28, 0.55);
    ball(snow, 0, 0.52, 0.3, 0.24, 0.26, 0.3);
    // Cổ cong S dày đều liền từ ngực lên đầu, bỏ vòng vàng ở cổ gây cảm
    // giác gãy khúc (anh góp ý chim gãy cổ 27/12).
    tube(snow, 0.145, [0, 0.46, 0.26], [0, 0.62, 0.36], [0, 0.8, 0.34], [0, 0.96, 0.29], [0, 1.08, 0.28]);
    const body = finish();
    tube(snow, 0.145, [0, -0.02, -0.02], [0, -0.26, -0.07], [0, -0.48, -0.12]);
    ball(snow, 0, 0.09, 0.03, 0.23, 0.238, 0.261);
    ball(ruby, 0, 0.29, 0.001, 0.155, 0.077, 0.155);
    for (const s of [-1, 1]) {
      eye(s, 0.147, 0.112, 0.187, 0.061);
      // Mào sau đầu ngắn, ôm sát vương miện đỏ và quét lên — bản dài quét sau
      // đâm xuyên cánh khi vỗ (anh sửa 27/12).
      plume(deep, s * 0.1, 0.33, -0.15, 0.035, 0.13, -0.85, -s * 0.2);
    }
    add(new T.ConeGeometry(0.089, 0.64, 10).rotateX(1.61), gold, 0, 0.044, 0.512);
    const head = finish();
    for (let i = -2; i <= 2; i++)
      plume(
        i % 2 ? jade : deep,
        i * 0.093,
        0.055,
        -0.35,
        0.095,
        0.55 - 0.09 * Math.abs(i),
        -1.39,
        -i * 0.57,
      );
    const tail = finish();
    wing(
      ['#fff8ed', '#fff3d6', '#ffe9b8', '#cdeee2', '#8fd8c7', '#4fb8a8', '#1cafac', '#0f7f8c', '#105969'],
      ['#fff8ed', '#fff6e3', '#ffefc4', '#dff3e8', '#b9e6d8', '#7fcbbd', '#3aa99b'],
      gold,
    );
    return { body, head, tail, foot: finish() };
  }
  if (pet === 'chep') {
    ball(amber, 0, 0.62, 0, 0.385, 0.426, 0.723);
    ball(cream, 0, 0.478, 0.038, 0.368, 0.313, 0.614);
    for (let j = 0; j < 6; j++)
      plume(j % 2 ? gold : ruby, 0, 1.016 - j * 0.041, 0.09 - j * 0.096, 0.075, 0.212, -0.69);
    for (const s of [-1, 1])
      for (let j = 0; j < 4; j++)
        ball(
          j % 2 ? gold : amber,
          s * (0.35 - 0.017 * j * j),
          0.693,
          0.089 - j * 0.151,
          0.054,
          0.149,
          0.112,
        );
    const body = finish();
    ball(amber, 0, 0, 0, 0.393, 0.371, 0.378);
    ball(cream, 0, -0.122, 0.024, 0.377, 0.244, 0.358);
    ball(ruby, 0, 0.235, 0.17, 0.149, 0.111, 0.119);
    for (const s of [-1, 1]) {
      eye(s, 0.244, 0.053, 0.268, 0.088);
      tube(gold, 0.039, [s * 0.15, 0.273, 0], [s * 0.235, 0.48, -0.093], [s * 0.23, 0.567, -0.196]);
      ball(gold, s * 0.23, 0.567, -0.196, 0.045);
      tube(
        gold,
        0.02,
        [s * 0.105, -0.105, 0.34],
        [s * 0.437, -0.133, 0.29],
        [s * 0.52, 0.045, 0.134],
        [s * 0.477, 0.099, 0.14],
      );
    }
    add(new T.TorusGeometry(0.083, 0.034, 7, 16).scale(1, 0.8, 1), red, 0, -0.076, 0.373);
    const head = finish();
    for (let k = -2; k <= 2; k++)
      plume(
        k % 2 ? amber : ruby,
        0,
        k * 0.103,
        -0.277,
        0.125,
        0.338,
        k > 0 ? -0.88 : k < 0 ? -2.25 : -1.57,
      );
    const tail = finish();
    for (let i = 0; i < 4; i++)
      plume(
        i % 2 ? amber : gold,
        0.235,
        -0.082 + i * 0.049,
        -0.165,
        0.069,
        0.285,
        -1.09 + i * 0.224,
        -1.15,
      );
    return { body, head, tail, foot: finish() };
  }
  if (pet === 'ngua') {
    ball(steel, 0, 0.544, 0, 0.364, 0.348, 0.612);
    plume(steel, 0, 0.761, 0.321, 0.294, 0.422, 0.32);
    ball(ruby, 0, 0.788, -0.09, 0.374, 0.145, 0.32);
    ball(gold, 0, 0.8, -0.09, 0.388, 0.094, 0.337);
    for (let i = 0; i < 5; i++)
      plume(i % 2 ? amber : ruby, 0, 0.895 + i * 0.079, 0.052, 0.101, 0.25, -1.03);
    const body = finish();
    ball(steel, 0, 0.117, 0, 0.313, 0.348, 0.348);
    ball('#899ab4', 0, -0.061, 0.233, 0.259, 0.207, 0.285);
    ball(gold, 0, 0.003, 0.244, 0.277, 0.071, 0.248);
    for (const s of [-1, 1]) {
      plume(steel, s * 0.184, 0.403, -0.056, 0.084, 0.196, -0.27, -s * 0.25);
      ball(ink, s * 0.104, -0.044, 0.494, 0.035, 0.029, 0.027);
      eye(s, 0.216, 0.159, 0.237, 0.078);
      tube(gold, 0.031, [s * 0.01, 0.197, 0.293], [s * 0.19, 0.294, 0.195], [s * 0.313, 0.21, -0.019]);
    }
    add(new T.OctahedronGeometry(0.118).scale(0.77, 1.45, 0.64), ruby, 0, 0.263, 0.299);
    plume(amber, 0, 0.463, -0.08, 0.098, 0.261, -0.89);
    const head = finish();
    for (let k = -1; k <= 1; k++) {
      tube(
        k ? ruby : amber,
        0.079,
        [0, 0.111, -0.012],
        [k * 0.111, 0.269, -0.243],
        [k * 0.103, 0.201, -0.481],
        [k * 0.125, 0.342, -0.687],
      );
      plume(k ? amber : gold, k * 0.125, 0.385, -0.711, 0.074, 0.175, -0.611);
    }
    const tail = finish();
    ball(steel, 0, 0.004, 0, 0.115, 0.217, 0.116);
    ball(gold, 0, -0.131, 0, 0.126, 0.058, 0.127);
    ball(ink, 0, -0.204, 0.026, 0.126, 0.109, 0.156);
    return { body, head, tail, foot: finish() };
  }
  if (pet === 'ho' || pet === 'cao') {
    const fox = pet === 'cao',
      fur = fox ? '#f6c8fc' : snow,
      accent = fox ? violet : blue;
    ball(fur, 0, 0.495, 0, 0.367, 0.352, 0.551);
    ball(snow, 0, 0.526, 0.252, 0.341, 0.357, 0.318);
    if (!fox) for (const z of [-0.31, -0.13, 0.04]) ball(steel, 0, 0.598, z, 0.352, 0.273, 0.051);
    ball(fox ? violet : ruby, 0, 0.673, 0.337, 0.401, 0.098, 0.359);
    ball(gold, 0, 0.582, 0.665, 0.087);
    const body = finish();
    ball(fur, 0, 0, 0, 0.473, 0.413, 0.411);
    for (const s of [-1, 1]) {
      if (fox) {
        tip(violet, s * 0.319, 0.402, -0.04, 0.183, 0.477, -s * 0.328);
        tip(pink, s * 0.323, 0.402, 0.026, 0.128, 0.358, -s * 0.328);
        for (let j = 0; j < 3; j++)
          tip(snow, s * 0.382, -0.117 + j * 0.062, 0.056, 0.095, 0.345, -s * 1.29);
      } else {
        ball(steel, s * 0.344, 0.297, -0.061, 0.162);
        ball(pink, s * 0.344, 0.299, 0.021, 0.108);
        for (let j = 0; j < 2; j++)
          add(
            new T.ConeGeometry(0.061, 0.192, 8).rotateZ(s * 1.34).rotateY(s * 0.72),
            steel,
            s * 0.374,
            0.028 + j * 0.105,
            0.211,
          );
      }
      ball(snow, s * 0.128, -0.113, 0.31, 0.187, 0.142, 0.142);
      eye(s, 0.211, 0.039, 0.354, 0.084);
      ball(pink, s * 0.311, -0.053, 0.296, 0.053, 0.024, 0.029);
    }
    ball(ink, 0, -0.065, 0.452, 0.076, 0.05, 0.051);
    if (fox) {
      add(new T.OctahedronGeometry(0.101).scale(0.76, 1.32, 0.64), violet, 0, 0.218, 0.349);
      ball(pink, 0, 0.212, 0.414, 0.034);
    } else {
      for (const k of [-1, 0, 1]) plume(steel, k * 0.106, 0.285, 0.259, 0.046, 0.156, -0.758, k * 0.269);
    }
    const head = finish();
    if (fox) {
      for (let j = -4; j <= 4; j++) {
        const a = j * 0.354,
          x = 0.764 * Math.sin(a),
          y = 0.861 * Math.cos(a) + 0.14,
          z = -0.55 + 0.039 * Math.abs(j);
        const root = new T.Vector3(0, 0.074, 0),
          end = new T.Vector3(x, y, z),
          axis = end.clone().sub(root);
        add(
          new T.SphereGeometry(1, 12, 10)
            .scale(0.155, axis.length() * 0.57, 0.156)
            .applyQuaternion(
              new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize()),
            ),
          j % 2 ? violet : '#bb69ed',
          x * 0.5,
          y * 0.5 + 0.037,
          z * 0.5,
        );
        plume(snow, x * 1.04, y + 0.063, z, 0.117, 0.192, 0.23, -a);
      }
    } else {
      for (let j = 0; j < 17; j++)
        ball(
          j % 4 < 2 ? steel : snow,
          0.22 * Math.sin(j * 0.25),
          j * 0.038,
          -0.5 * Math.sin(j * 0.133),
          0.087,
        );
    }
    const tail = finish();
    ball(fur, 0, -0.061, 0, 0.123, 0.183, 0.119);
    ball(accent, 0, -0.159, 0, 0.129, 0.052, 0.12);
    ball(snow, 0, -0.237, 0.034, 0.14, 0.098, 0.164);
    return { body, head, tail, foot: finish() };
  }
  if (pet === 'quy') {
    ball(cream, 0, 0.31, 0, 0.64, 0.22, 0.69);
    ball(pine, 0, 0.43, 0, 0.68, 0.43, 0.72);
    add(new T.TorusGeometry(0.65, 0.056, 7, 28).rotateX(Math.PI / 2).scale(1, 1, 1.07), gold, 0, 0.37, 0);
    for (let k = 0; k < 7; k++) {
      const a = (k * Math.PI) / 3,
        ring = k === 6 ? 0 : 1;
      for (const layer of [0, 1]) {
        const r = (ring ? 0.235 : 0.265) - layer * 0.035;
        add(
          new T.CylinderGeometry(r, r, 0.045, 6).rotateX(0.49 * ring).rotateY(a),
          layer ? (ring ? '#229276' : opal) : gold,
          Math.sin(a) * 0.405 * ring,
          0.866 - 0.102 * ring + 0.024 * layer,
          Math.cos(a) * 0.405 * ring,
        );
      }
    }
    add(new T.OctahedronGeometry(0.126).scale(1, 0.7, 1), gold, 0, 0.935, 0);
    const body = finish();
    ball('#72bc78', 0, 0, 0, 0.36, 0.326, 0.31);
    ball(cream, 0, -0.113, 0.166, 0.327, 0.17, 0.215);
    ball('#704427', 0, -0.125, 0.37, 0.12, 0.014, 0.015);
    for (const s of [-1, 1]) {
      eye(s, 0.176, 0.04, 0.263, 0.08);
      ball(gold, s * 0.147, 0.168, 0.217, 0.121, 0.04, 0.061);
      tip(gold, 0.204 * s, 0.311, -0.01, 0.078, 0.204, -s * 0.34);
    }
    tip(gold, 0, 0.362, 0.017, 0.12, 0.315, 0);
    ball(gold, 0, 0.226, 0.016, 0.318, 0.074, 0.274);
    ball(ruby, 0, 0.239, 0.287, 0.065);
    const head = finish();
    add(new T.ConeGeometry(0.112, 0.44, 8).rotateX(-Math.PI / 2), pine, 0, 0, -0.21);
    const tail = finish();
    ball('#59a86d', 0, -0.115, 0, 0.165, 0.14, 0.241);
    for (let j = -1; j <= 1; j++) ball(gold, j * 0.079, -0.166, 0.184, 0.046, 0.053, 0.083);
    return { body, head, tail, foot: finish() };
  }
  if (pet === 'phuong') {
    ball('#cc192b', 0, 0.485, 0, 0.296, 0.39, 0.48);
    ball(gold, 0, 0.51, 0.196, 0.22, 0.31, 0.278);
    ball(ruby, 0, 0.56, 0.24, 0.24, 0.3, 0.3);
    // Cổ cong liền mạch dày đều, ống cổ đầu cắm sâu vào ngực để không
    // gãy khúc ở khớp nối khi lên mốc cuối (anh góp ý 27/12).
    tube(ruby, 0.16, [0, 0.5, 0.2], [0, 0.68, 0.3], [0, 0.86, 0.3], [0, 1.02, 0.26]);
    const body = finish();
    tube(ruby, 0.165, [0, -0.04, -0.03], [0, -0.28, -0.09], [0, -0.5, -0.14]);
    ball(ruby, 0, 0, 0, 0.298, 0.308, 0.302);
    ball(amber, 0, -0.08, 0.098, 0.279, 0.194, 0.225);
    for (const s of [-1, 1]) {
      eye(s, 0.145, 0.043, 0.248, 0.071);
      tube(gold, 0.028, [s * 0.071, 0.127, 0.282], [s * 0.213, 0.161, 0.153], [s * 0.31, 0.24, 0.05]);
    }
    add(new T.ConeGeometry(0.111, 0.332, 8).rotateX(1.74), gold, 0, -0.066, 0.416);
    // Mào ba sợi dựng đứng trên đỉnh đầu, không quét dài ra sau nữa — bản cũ
    // chĩa qua cánh khi vỗ (anh sửa 27/12).
    for (let k = -1; k <= 1; k++) {
      const x = k * 0.142,
        y = 0.48 - 0.08 * Math.abs(k);
      tube(gold, 0.021, [0, 0.22, 0], [x, 0.36, -0.07], [x * 1.35, y, -0.16]);
      ball(k === 0 ? gold : amber, x * 1.35, y, -0.16, 0.045, 0.08, 0.072);
    }
    const head = finish();
    for (let k = -3; k <= 3; k++) {
      const x = k * 0.217,
        h = 0.58 - Math.abs(k) * 0.112,
        z = -1.22 + Math.abs(k) * 0.193;
      tube(k % 2 ? amber : ruby, 0.071, [0, 0, 0], [x * 0.45, -0.126, z * 0.53], [x, h, z]);
      ball(gold, x, h, z, 0.112, 0.15, 0.082);
      ball(pine, x, h + 0.026, z + 0.04, 0.076, 0.107, 0.068);
      ball(opal, x, h + 0.031, z + 0.085, 0.034);
    }
    const tail = finish();
    wing(
      ['#ffdf73', '#ffca42', '#ffae26', '#ff8a1e', '#ff7419', '#f6531f', '#ec3931', '#c81f3d', '#a61438'],
      ['#ec3931', '#f6531f', '#ff7419', '#ff8a1e', '#ffae26', '#ffca42', '#ffdf73'],
      gold,
    );
    return { body, head, tail, foot: finish() };
  }
  if (pet === 'ly') {
    // Rồng thời Lý theo 3 ảnh mẫu anh gửi 27/12 (dạng 1/3/5, nội suy 2/4):
    // đầu vàng mắt to, sừng cong vàng-viền đỏ, bờm lửa đỏ-cam bay sau đầu,
    // râu kem dài, ngậm ngọc xanh phát sáng, chân vuốt đạp mây (3★+).
    // Chỉ chi tiết gắn cơ thể, không cánh/khối thừa (anh nhắc lại 27/12).
    const bronze = '#ba5816',
      sun = '#ffca42',
      pearl = '#2fd8e8';
    const g = Math.min(5, Math.max(1, grade));
    const t = (g - 1) / 4; // 0 con non -> 1 vương giả
    const { body, fly } = dragonFlight(g);
    // Đầu: hộp sọ + mõm dài dần theo cấp, hàm dưới ôm ngọc
    ball(gold, 0, 0.025, 0, 0.335, 0.319, 0.31 + t * 0.05);
    ball(sun, 0, -0.05, 0.3 + t * 0.06, 0.24, 0.16, 0.3 + t * 0.08);
    ball(cream, 0, -0.2, 0.3 + t * 0.05, 0.21, 0.075, 0.27 + t * 0.06);
    ball(bronze, 0, -0.005, 0.55 + t * 0.09, 0.165, 0.085, 0.09);
    for (const s of [-1, 1]) {
      ball(ink, 0.08 * s, 0.035, 0.62 + t * 0.09, 0.037, 0.026, 0.026);
      // Mắt to tròn như ảnh, con non to nhất
      eye(s, 0.19, 0.1, 0.24, 0.105 - t * 0.018);
      // Mày lửa đỏ trên mắt
      plume(ruby, s * 0.17, 0.24, 0.22, 0.04, 0.12 + t * 0.03, -0.85, -s * 0.55);
      // Sừng cong vàng viền đỏ: hai ống ôm nhau, dài và quét sau dần theo cấp
      const hornLen = 0.34 + t * 0.62;
      tube(sun, 0.062 - t * 0.008, [s * 0.13, 0.26, 0.08], [s * 0.17, 0.26 + hornLen * 0.55, -0.02], [s * 0.2, 0.3 + hornLen, -0.16 - t * 0.14]);
      tube(ruby, 0.034, [s * 0.13, 0.28, 0.03], [s * 0.175, 0.28 + hornLen * 0.55, -0.07], [s * 0.205, 0.32 + hornLen, -0.21 - t * 0.14]);
      // Tai nhỏ vàng sau sừng
      tip(sun, s * 0.3, 0.18, -0.05, 0.06, 0.16 + t * 0.04, -s * 0.7);
      // Râu kem dài cong như ảnh, dài dần theo cấp
      tube(
        cream,
        0.021,
        [s * 0.14, -0.06, 0.52 + t * 0.07],
        [s * (0.4 + t * 0.1), -0.17, 0.4],
        [s * (0.56 + t * 0.16), 0.1 + t * 0.06, 0.2],
        [s * (0.44 + t * 0.12), 0.06, 0.16],
      );
      // Nanh trắng cạnh ngọc khi trưởng thành
      if (g >= 2) add(new T.ConeGeometry(0.032, 0.13 + t * 0.06, 7).rotateX(Math.PI), snow, s * 0.11, -0.17, 0.5 + t * 0.07);
      // Bờm lửa hai bên đầu: ít sợi, thưa, ngắn và quét sau để đầu thoáng
      // (anh sửa 27/12: phần đầu rậm rạp quá).
      const maneCount = 2 + Math.round(t);
      for (let k = 0; k < maneCount; k++)
        plume(
          k % 2 ? amber : ruby,
          s * (0.32 + k * 0.055),
          0.28 - k * 0.17,
          -0.16 - k * 0.04,
          0.05,
          (0.2 + t * 0.16) * (1 - k * 0.1),
          -1.12 - k * 0.1,
          -s * (0.5 + k * 0.08),
        );
    }
    // Bờm lửa đỉnh đầu bay sau, thưa sợi như bờm hai bên
    const crestCount = 2 + Math.round(t);
    for (let k = 0; k < crestCount; k++)
      plume(
        k % 2 ? amber : ruby,
        (k - (crestCount - 1) / 2) * 0.12,
        0.38 + t * 0.08 - Math.abs(k - (crestCount - 1) / 2) * 0.06,
        -0.16,
        0.05,
        0.24 + t * 0.2,
        -1.15,
        (k - (crestCount - 1) / 2) * 0.24,
      );
    // Râu cằm lửa dưới hàm khi trưởng thành
    if (g >= 3) plume(amber, 0, -0.32, 0.34, 0.05, 0.18 + t * 0.1, 0.75);
    // Ngọc xanh ngậm miệng, lớn và sáng dần theo cấp
    ball(pearl, 0, -0.22, 0.56 + t * 0.08, 0.105 + t * 0.035);
    ball('#eaffff', -0.035, -0.16, 0.64 + t * 0.08, 0.032);
    const head = finish();
    head.scale(0.86, 0.84, 0.9);
    // Đuôi lửa: chùm lông dẹt đỏ-cam ở chót đuôi, dài dần theo cấp
    for (let k = -1; k <= 1; k++)
      plume(
        k % 2 ? amber : ruby,
        k * 0.055,
        0.05 + (2 - Math.abs(k)) * 0.035,
        -0.16 - t * 0.08,
        0.045,
        (0.18 + t * 0.2) * (1 - Math.abs(k) * 0.14),
        -1.35,
        -k * 0.3,
      );
    const tail = finish();
    // Chân: đùi vàng + vuốt kem; 3★+ đạp mây kem cuộn như ảnh mẫu
    ball(bronze, 0, -0.1, 0, 0.085, 0.17, 0.075);
    ball(gold, 0, -0.2, 0.02, 0.075, 0.07, 0.09);
    for (let j = -1; j <= 1; j++)
      add(new T.ConeGeometry(0.026, 0.11 + t * 0.04, 6).rotateX(1.9), cream, 0.055 * j, -0.26, 0.1);
    // Đám mây đạp chân cuộn to rõ dưới vuốt (anh sửa 27/12: mây hơi nhỏ).
    if (g >= 3) {
      ball(cream, 0, -0.38, 0.02, 0.35, 0.13, 0.25);
      ball(snow, -0.24, -0.35, -0.05, 0.2, 0.105, 0.17);
      ball(snow, 0.25, -0.36, 0.08, 0.19, 0.1, 0.16);
      ball(snow, 0, -0.32, 0.16, 0.17, 0.085, 0.14);
      ball(snow, -0.05, -0.34, -0.16, 0.16, 0.08, 0.13);
    } else if (g === 2) {
      ball(cream, 0, -0.37, 0.02, 0.24, 0.095, 0.18);
      ball(snow, -0.16, -0.35, -0.03, 0.14, 0.075, 0.12);
      ball(snow, 0.15, -0.34, 0.08, 0.12, 0.065, 0.1);
    }
    return { fly, body, head, tail, foot: finish() };
  }
  ball(jade, 0, 0.42, 0, 0.37, 0.34, 0.56);
  ball(cream, 0, 0.34, 0.1, 0.32, 0.23, 0.46);
  ball(red, 0, 0.54, 0.34, 0.43, 0.22, 0.34);
  ball(gold, 0, 0.41, 0.66, 0.14);
  ball(ink, 0, 0.39, 0.785, 0.04);
  ball(deep, 0, 0.63, -0.27, 0.31, 0.14, 0.32);
  ball(gold, 0, 0.75, -0.28, 0.21, 0.05, 0.22);
  const body = finish();
  ball(cream, 0, 0, 0.04, 0.48, 0.43, 0.43);
  for (let j = 0; j < 12; j++) {
    const t = (Math.PI * j) / 6;
    ball(j % 2 ? jade : deep, 0.44 * Math.cos(t), 0.38 * Math.sin(t), -0.08, 0.19, 0.18, 0.23);
  }
  for (const s of [-1, 1]) {
    tip(gold, s * 0.26, 0.46, -0.05, 0.107, 0.43, s * 0.44);
    tip(deep, s * 0.48, 0.25, 0, 0.165, 0.42, -s * 0.85);
    tip('#fc8b66', s * 0.49, 0.26, 0.092, 0.085, 0.26, -s * 0.85);
    ball(ink, s * 0.205, 0.043, 0.413, 0.107, 0.142, 0.061);
    ball('#fffef0', s * 0.18, 0.1, 0.469, 0.038);
    ball('#fe9361', s * 0.29, -0.077, 0.357, 0.08, 0.036, 0.035);
    ball(jade, s * 0.18, 0.238, 0.31, 0.22, 0.095, 0.117);
    ball('#fff5cd', s * 0.09, -0.106, 0.459, 0.148, 0.105, 0.074);
  }
  ball(jade, 0, 0.31, 0.29, 0.136, 0.161, 0.145);
  add(new T.OctahedronGeometry(0.102).scale(0.8, 1.25, 1), red, 0, 0.303, 0.434);
  ball(ink, 0, -0.038, 0.523, 0.091, 0.063, 0.046);
  ball('#ad3436', 0, -0.184, 0.433, 0.084, 0.06, 0.042);
  const head = finish();
  for (let j = 0; j < 10; j++)
    ball(j < 5 ? deep : jade, 0, 0.1 + j * 0.069, -0.28 * Math.sin(j * 0.45) - 0.09, 0.076 + j * 0.008);
  ball(gold, 0, 0.79, 0.139, 0.083);
  const tail = finish();
  ball(deep, 0, -0.12, 0, 0.116, 0.18, 0.118);
  ball(cream, 0, -0.246, 0.04, 0.129, 0.087, 0.15);
  ball(gold, 0, -0.178, 0, 0.125, 0.049, 0.134);
  return { body, head, tail, foot: finish() };
}
const home = { x: -4.9, z: 3.54 };
// Maturation by grade: real body parts, not just aura.
// 1 non -> 2 moc sung -> 3 giap vai + canh -> 4 gai lung + sung lon -> 5 vuong mien + ngoc nguc + canh dai
// Part tiến hóa theo cel-toon-3d như mẫu Đại Bàng: cel 3 dải + viền mực hull.
// Part nhọn (sừng/vuốt/vương miện) viền mỏng 0.008 để không phình mảng đen.
function EvoMesh({ color, inkWidth = 0.008, children, ...props }: any) {
  const mat = useMemo(() => celColorMaterial(color), [color]);
  const ink = useMemo(() => inkMaterial(inkWidth), [inkWidth]);
  return (
    <group {...props}>
      <mesh material={mat}>{children}</mesh>
      <mesh material={ink}>{children}</mesh>
    </group>
  );
}
// Giai đoạn trưởng thành như anh chốt: 1★ con non (đầu to, thân ngắn, mầm sừng/cánh),
// 2★ thiếu niên (thân dài, cổ vươn, sừng/cánh rõ), 3★ trưởng thành uy nghi dũng mãnh
// (ngực nở cơ bắp, bờm/giáp, cánh lớn, dáng ưỡn ngực), 4★ đại uy, 5★ vương giả.
// Tỉ lệ đầu/thân/cổ/đuôi/chân đổi thật theo cấp, không chỉ scale + phụ kiện.
export const MATURITY = [
  { name: 'Con non', overall: 0.74, body: [0.94, 0.8, 0.76], head: 1.38, headY: 0.82, headZ: 0.82, tail: 0.52, legs: [0.85, 0.68, 0.85], pitch: 0.07, lift: 0 },
  { name: 'Thiếu niên', overall: 0.96, body: [0.86, 0.94, 1.14], head: 1.1, headY: 1.1, headZ: 1.12, tail: 1.02, legs: [0.9, 1.18, 0.9], pitch: -0.02, lift: 0.03 },
  { name: 'Trưởng thành', overall: 1.2, body: [1.14, 1.1, 1.06], head: 0.94, headY: 1.22, headZ: 1.08, tail: 1.28, legs: [1.22, 1.08, 1.22], pitch: -0.1, lift: 0.07 },
  { name: 'Đại uy', overall: 1.32, body: [1.22, 1.14, 1.1], head: 0.92, headY: 1.28, headZ: 1.1, tail: 1.42, legs: [1.32, 1.12, 1.32], pitch: -0.13, lift: 0.09 },
  { name: 'Vương giả', overall: 1.44, body: [1.3, 1.18, 1.14], head: 0.9, headY: 1.34, headZ: 1.12, tail: 1.56, legs: [1.42, 1.16, 1.42], pitch: -0.16, lift: 0.11 },
] as const;
export const maturityOf = (grade: number) => MATURITY[Math.min(5, Math.max(1, grade)) - 1];

// Mẫu Bạch Hổ anh duyệt trước khi nhân loạt (27/12): trưởng thành không gắn
// hai hàng cánh/bờm rời hai bên thân. Chỉ đổi tỉ lệ thật như rồng thời Lý:
// đầu nhỏ dần tương đối, thân dài và cao dần, chân dài thon dần, đuôi dài dần.
const HO_MATURITY = [
  MATURITY[0],
  { name: 'Thiếu niên', overall: 0.94, body: [0.92, 0.98, 1.12], head: 1.02, headY: 1.04, headZ: 1.08, tail: 0.9, legs: [0.88, 1.14, 0.88], pitch: -0.01, lift: 0.02 },
  { name: 'Trưởng thành', overall: 1.08, body: [1, 1.12, 1.2], head: 0.8, headY: 1.16, headZ: 1.14, tail: 1.16, legs: [0.94, 1.3, 0.94], pitch: -0.05, lift: 0.04 },
  { name: 'Đại uy', overall: 1.16, body: [1.05, 1.16, 1.26], head: 0.76, headY: 1.2, headZ: 1.16, tail: 1.28, legs: [0.98, 1.36, 0.98], pitch: -0.07, lift: 0.05 },
  { name: 'Vương giả', overall: 1.24, body: [1.1, 1.2, 1.32], head: 0.72, headY: 1.24, headZ: 1.18, tail: 1.4, legs: [1.02, 1.42, 1.02], pitch: -0.09, lift: 0.06 },
] as const;
// Cá Ông theo mốc 1/3/5 anh gửi: con non tròn đầu to, trung thân dài cân đối,
// trưởng thành lớn uy nghi nhưng không phình ngang như tỉ lệ chung.
const ONG_MATURITY = [
  { name: 'Con non', overall: 0.78, body: [0.96, 0.86, 0.78], head: 1.28, headY: 0.9, headZ: 0.88, tail: 0.62, legs: [0.82, 0.8, 0.82], pitch: 0.03, lift: 0.02 },
  { name: 'Thiếu niên', overall: 0.94, body: [0.94, 0.96, 1.02], head: 1.05, headY: 0.98, headZ: 1, tail: 0.9, legs: [0.9, 0.95, 0.9], pitch: 0, lift: 0.03 },
  { name: 'Trưởng thành', overall: 1.08, body: [0.98, 1.04, 1.14], head: 0.88, headY: 1.03, headZ: 1.08, tail: 1.12, legs: [1, 1.02, 1], pitch: -0.03, lift: 0.04 },
  { name: 'Đại uy', overall: 1.16, body: [1.02, 1.08, 1.12], head: 0.88, headY: 1.06, headZ: 1.12, tail: 1.28, legs: [1.08, 1.06, 1.08], pitch: -0.05, lift: 0.05 },
  { name: 'Vương giả', overall: 1.24, body: [1.06, 1.12, 1.16], head: 0.84, headY: 1.09, headZ: 1.16, tail: 1.44, legs: [1.16, 1.1, 1.16], pitch: -0.07, lift: 0.06 },
] as const;
// Chim (Hạc/Phượng/Chim Lạc/Gà): tỉ lệ chung kéo đầu lên 1.34 ở 5★ làm cổ
// bị gãy khúc ở khớp nối thân-đầu (anh góp ý 27/12). Chim giữ đầu thấp hơn,
// cổ cong liền mạch; gà cổ ngắn nhất, đầu ôm sát thân.
const BIRD_MATURITY = [
  { name: 'Con non', overall: 0.76, body: [0.94, 0.82, 0.78], head: 1.32, headY: 0.84, headZ: 0.84, tail: 0.55, legs: [0.85, 0.7, 0.85], pitch: 0.06, lift: 0 },
  { name: 'Thiếu niên', overall: 0.95, body: [0.88, 0.94, 1.1], head: 1.08, headY: 0.96, headZ: 1.02, tail: 1, legs: [0.9, 1.1, 0.9], pitch: -0.01, lift: 0.03 },
  { name: 'Trưởng thành', overall: 1.14, body: [1.08, 1.06, 1.06], head: 0.94, headY: 1.02, headZ: 1.04, tail: 1.24, legs: [1.15, 1.04, 1.15], pitch: -0.07, lift: 0.06 },
  { name: 'Đại uy', overall: 1.24, body: [1.14, 1.1, 1.1], head: 0.92, headY: 1.05, headZ: 1.06, tail: 1.38, legs: [1.24, 1.08, 1.24], pitch: -0.1, lift: 0.08 },
  { name: 'Vương giả', overall: 1.34, body: [1.2, 1.14, 1.14], head: 0.9, headY: 1.08, headZ: 1.08, tail: 1.5, legs: [1.32, 1.12, 1.32], pitch: -0.12, lift: 0.1 },
] as const;
const KE_MATURITY = [
  { name: 'Con non', overall: 0.76, body: [0.96, 0.84, 0.8], head: 1.3, headY: 0.78, headZ: 0.86, tail: 0.55, legs: [0.85, 0.7, 0.85], pitch: 0.05, lift: 0 },
  { name: 'Thiếu niên', overall: 0.94, body: [0.92, 0.94, 1.04], head: 1.06, headY: 0.86, headZ: 0.98, tail: 0.95, legs: [0.9, 1.05, 0.9], pitch: 0, lift: 0.02 },
  { name: 'Trưởng thành', overall: 1.1, body: [1.1, 1.04, 1.04], head: 0.94, headY: 0.9, headZ: 1, tail: 1.18, legs: [1.12, 1, 1.12], pitch: -0.05, lift: 0.05 },
  { name: 'Đại uy', overall: 1.19, body: [1.16, 1.08, 1.08], head: 0.92, headY: 0.92, headZ: 1.02, tail: 1.3, legs: [1.2, 1.04, 1.2], pitch: -0.07, lift: 0.07 },
  { name: 'Vương giả', overall: 1.28, body: [1.22, 1.12, 1.12], head: 0.9, headY: 0.94, headZ: 1.04, tail: 1.42, legs: [1.28, 1.08, 1.28], pitch: -0.09, lift: 0.08 },
] as const;
export const maturityFor = (pet: PetId, grade: number, skin?: PetId) =>
  pet === 'ho'
    ? HO_MATURITY[Math.min(5, Math.max(1, grade)) - 1]
    : pet === 'ong' || skin === 'ong'
      ? ONG_MATURITY[Math.min(5, Math.max(1, grade)) - 1]
      : skin === 'ke'
        ? KE_MATURITY[Math.min(5, Math.max(1, grade)) - 1]
        : pet === 'lac' || pet === 'phuong'
          ? BIRD_MATURITY[Math.min(5, Math.max(1, grade)) - 1]
          : maturityOf(grade);

function EvolutionParts({ grade, pet, skin }: { grade: number; pet: PetId; skin: PetId }) {
  if (pet === 'ly') return null; // rồng theo ảnh mẫu: chi tiết gắn cơ thể trong sculpt/DragonFlight, không khối thừa
  if (pet === 'ho' && grade > 1) return null; // mẫu Bạch Hổ: tai/vằn/má trong sculpt + tỉ lệ trưởng thành, không hai hàng cánh/bờm rời
  if (skin === 'ong') return null; // Cá Ông đơn giản: vây ngực/đuôi cá voi trong sculpt, không sừng/cánh/vây chép
  // Anh chốt 27/12: dạng đầu (con non) giữ nguyên như anh thích; các dạng sau
  // tập trung tiến hóa hình thể thật, KHÔNG thêm hình khối vô nghĩa (cánh tam
  // giác khổng lồ, khối cầu/chóp gai rời, phụ kiện chồng chất). Chi tiết mọc
  // theo loài và gắn sát cơ thể: sừng cong ôm đầu, vây lưng ôm sống. Hạc/Phượng
  // đã có cánh gốc trong foot nên không gắn thêm cánh tiến hóa chồng lên, tránh
  // phần sau đầu đâm xuyên cánh. Không bờm/cánh rời xếp hai hàng hai bên thân.
  // Lô pet mới có chi tiết nhận diện riêng trong sculpt: không gắn mầm sừng/
  // cánh tam giác chung (hạc/cóc/gà/bánh chưng/sọ dừa mọc sừng là sai loài).
  if (skin !== pet) return null;
  if (grade === 1) {
    const horn = 0.1, wing = 0.16;
    return (
      <group>
        {[-1, 1].map((sd) => (
          <group key={sd}>
            <EvoMesh color="#ffdf99" position={[sd * 0.24, 1.12 + horn / 2, 0.34]} rotation={[-0.35, 0, -sd * 0.25]}>
              <coneGeometry args={[0.075, horn, 8]} />
            </EvoMesh>
            {pet !== 'phuong' && pet !== 'lac' && (
              <EvoMesh color="#7fd8c9" position={[sd * (0.34 + wing / 2), 0.72, -0.2]} rotation={[0.25, sd * 0.5, sd * 1.25]} scale={[1, 1, 0.3]}>
                <coneGeometry args={[0.175, wing * 1.15, 7]} />
              </EvoMesh>
            )}
          </group>
        ))}
      </group>
    );
  }
  const adult = grade >= 3;
  const t = (grade - 2) / 3; // 0 thiếu niên -> 1 vương giả
  const horned = pet === 'nghe'; // Trâu/Kỳ Lân đã có sừng riêng trong sculpt
  const finned = pet === 'chep';
  return (
    <group>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          {/* sừng cong hai đốt ôm sát đầu, dài dần theo cấp */}
          {horned && (
            <>
              <EvoMesh color="#ffdf99" position={[sd * 0.26, 1.34 + t * 0.1, 0.3]} rotation={[-0.55, 0, -sd * 0.38]}>
                <coneGeometry args={[0.065, 0.34 + t * 0.3, 8]} />
              </EvoMesh>
              {adult && (
                <EvoMesh color={grade >= 5 ? '#ffae26' : '#ffdf99'} position={[sd * 0.36, 1.5 + t * 0.16, 0.18]} rotation={[-0.95, 0, -sd * 0.55]}>
                  <coneGeometry args={[0.04, 0.26 + t * 0.18, 7]} />
                </EvoMesh>
              )}
            </>
          )}
        </group>
      ))}
      {/* vây lưng dẹt ôm sống lưng (rồng/cá chép) */}
      {finned &&
        [0, 1, 2].map((i) => (
          <EvoMesh key={'fin' + i} color="#105969" inkWidth={0.006} position={[0, 1.08 - i * 0.05, -0.05 - i * 0.26]} rotation={[-0.5 - i * 0.15, 0, 0]} scale={[0.035, 0.22 + t * 0.14 - i * 0.04, 0.13]}>
            <sphereGeometry args={[1, 10, 7]} />
          </EvoMesh>
        ))}
    </group>
  );
}
export function Companion({
  level,
  pet:skin,
  prize,
  onPickup,
  battle,
  portrait = false,
  won = false,
  demo,
}: {
  pet: PetId;
  prize: Prize | null;
  onPickup?: (index: number) => void;
  battle?: CombatState | null;
  portrait?: boolean;
  level?: number;
  won?: boolean;
  demo?: { time: number; step: number };
}) {
  const pet=bases[skin]??skin;
  const biped = skin === 'banh' || skin === 'dua',
    bird = pet === 'phuong' || pet === 'lac',
    fish = pet === 'chep',
    paired = bird || fish || biped,
    dragon = pet === 'ly',
    turtle = pet === 'quy';

  const grade = useMemo(()=>level ?? formOf(readSeason(),skin),[level,skin]);
  const mat3 = maturityFor(pet, grade, skin);
  // Trong trận linh thú mốc cuối hơi lớn che sân (anh sửa 27/12): thu dần
  // 3★/4★/5★, sảnh (portrait) giữ nguyên kích thước để ngắm tiến hoá.
  const arenaScale = portrait ? 1 : [1, 0.96, 0.9, 0.84, 0.78][grade - 1];
  const geo = useMemo(() => sculpt(pet,skin,grade), [pet,skin,grade]);
  const dance = useMemo(() => petDance(skin, geo.tail), [geo, skin]); // dance/màu theo loài thật: Trâu không thừa hưởng lửa Ngựa Sắt
  const fx = useRef<T.InstancedMesh>(null!);
  const victory = useRef<number | null>(null);
  const sparks = (
    <instancedMesh
      key={pet + 'fx'}
      ref={fx}
      args={[undefined, undefined, dance.count]}
      frustumCulled={false}
      visible={false}
    >
      <octahedronGeometry args={[1, pet === 'ngua' ? 1 : 0]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
  // Cel-toon-3d như mẫu Đại Bàng anh khen đẹp: 3 dải cứng, bóng sơn tím lạnh,
  // rim bước cứng; viền mực hull mỏng 0.015 (mỏ/sừng/tai nhọn không phình đen).
  const mat = useMemo(() => celVertexColorMaterial(), []);
  const inkMat = useMemo(() => inkMaterial(0.015), []);
  const body = useRef<T.Group>(null!),
    head = useRef<T.Mesh>(null!),
    tail = useRef<T.Mesh>(null!),
    legs = useRef<T.Group>(null!),
    shadow = useRef<T.Mesh>(null!);
  const pickups = useRef<(T.Group | null)[]>([]);
  const { gl, camera } = useThree();
  const marker = useRef<T.Mesh>(null!);
  const motion = useRef({
    ...home,
    tx: home.x,
    tz: home.z,
    yaw: 0.45,
    manualUntil: 0,
    route: null as Prize | null,
  });
  useEffect(() => {
    if (portrait) return;
    const canvas = gl.domElement;
    const plane = new T.Plane(new T.Vector3(0, 1, 0), -0.1);
    const ray = new T.Raycaster(),
      point = new T.Vector3();
    function direct(e: PointerEvent) {
      // Spirit roams freely following mouse / touch over the arena.
      if (document.body.classList.contains('moving-unit')) return;
      const node = (e.target as Element)?.closest<HTMLElement>('[data-pickup]');
      if (!node && e.target !== canvas) return;
      if (e.type === 'pointerdown' && e.button === 2) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
      const m = motion.current;
      const index = Number(node?.dataset.pickup);
      const target = prize?.path[index] ?? battle?.units[index];
      if (target) {
        m.tx = target.x;
        m.tz = target.z;
        m.manualUntil = performance.now() + 2500;
        return;
      }
      const rect = canvas.getBoundingClientRect();
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - rect.left) * 2) / rect.width - 1,
          1 - ((e.clientY - rect.top) * 2) / rect.height,
        ),
        camera,
      );
      if (!ray.ray.intersectPlane(plane, point) || Math.abs(point.x) > 5.7 || Math.abs(point.z) > 5.2)
        return;
      m.manualUntil = performance.now() + 2500;
      m.tx = T.MathUtils.clamp(point.x, -5, 5);
      m.tz = T.MathUtils.clamp(point.z, -4.32, 4.38);
    }
    window.addEventListener('pointerdown', direct, true);
    window.addEventListener('pointermove', direct, true);
    return () => {
      window.removeEventListener('pointerdown', direct, true);
      window.removeEventListener('pointermove', direct, true);
    };
  }, [gl, camera, prize, portrait, battle]);
  useFrame(({ clock }, delta) => {
    const t = demo?.time ?? (portrait ? 0 : clock.elapsedTime),
      m = motion.current;
    let x = m.x,
      z = m.z,
      yaw = m.yaw,
      hop = 0,
      moving = false;
    marker.current.visible = false;
    if (!portrait) {
      const now = performance.now();
      if (prize && now > prize.start + 3000 && now > m.manualUntil) {
        let best = Infinity;
        for (const drop of prize.path) {
          if (drop.taken) continue;
          const dist = Math.hypot(drop.x - x, drop.z - z);
          if (dist < best) {
            best = dist;
            m.tx = drop.x;
            m.tz = drop.z;
          }
        }
      }
      if (!prize && m.route && now > m.manualUntil) {
        m.tx = home.x;
        m.tz = home.z;
      }
      m.route = prize;
      const dx = m.tx - x,
        dz = m.tz - z,
        d = Math.hypot(dx, dz);
      if (d > 0.01) {
        const f = Math.min(1, (delta * (prize ? 10 : 5.6)) / d);
        x += dx * f;
        z += dz * f;
        yaw = Math.atan2(dx, dz);
        moving = true;
        hop = Math.abs(Math.sin(t * 12));
        marker.current.position.set(m.tx, 0.15, m.tz);
        marker.current.scale.setScalar(0.88 + 0.14 * Math.sin(t * 10));
        marker.current.visible = true;
      } else {
        x = m.tx;
        z = m.tz;
        yaw = dragon ? m.yaw : 0.45;
      }
    }
    // Sweep the segment so a slow frame cannot skip a pickup.
    function reached(px: number, pz: number) {
      const dx = x - m.x,
        dz = z - m.z;
      const f = T.MathUtils.clamp(((px - m.x) * dx + (pz - m.z) * dz) / (dx * dx + dz * dz || 1), 0, 1);
      return Math.hypot(px - m.x - f * dx, pz - m.z - f * dz) < 0.62;
    }
    if (prize) {
      prize.path.forEach((drop, i) => {
        if (drop.taken) return;
        const g = pickups.current[i];
        if (g) g.position.y = 0.67 + Math.sin(t * 4 + i) * 0.1;
        if (reached(drop.x, drop.z)) onPickup?.(i);
      });
    } else if (battle) {
      battle.units.forEach((u, i) => {
        if (!u.alive && !u.lootTaken && u.loot !== undefined && reached(u.x, u.z)) onPickup?.(i);
      });
    }
    if (prize && !moving) {
      yaw = pet === 'ngua' ? 1.18 : dragon ? 1.03 : 0.45;
      hop = 0;
    }
    const angle = yaw - m.yaw;
    m.yaw += Math.atan2(Math.sin(angle), Math.cos(angle)) * (1 - Math.exp(-16 * delta));
    m.x = x;
    m.z = z;
    shadow.current.position.set(portrait ? 0 : x, 0.13, portrait ? 0 : z);
    body.current.position.set(
      portrait ? 0 : x,
      (paired ? 0.38 + 0.084 * Math.sin(t * 3) : 0.14 + 0.024 * Math.sin(t * 3)) +
        hop * (turtle ? 0.039 : dragon || paired ? 0 : pet === 'ngua' ? 0.136 : 0.19),
      portrait ? 0 : z,
    );
    body.current.rotation.set(0, portrait ? 0 : m.yaw, 0, 'YXZ');
    if (!won) victory.current = null;
    else if (prize) victory.current = prize.start + prize.duration;
    else victory.current ??= performance.now();
    const elapsed = demo
      ? t - 2
      : victory.current === null
        ? 0
        : (performance.now() - victory.current) / 1000;
    const pose = () =>
      dance.animate(t, elapsed, moving, body.current, head.current, tail.current, legs.current, fx.current);
    if (geo.fly) {
      geo.fly(
        demo?.step ?? (portrait ? 0 : Math.min(delta, 0.1)),
        body.current.rotation.y,
        moving,
        head.current,
        tail.current,
        legs.current,
      );
      pose();
      return;
    }
    head.current.rotation.z = 0.075 * Math.cos(t * 2);
    // Cá Ông vỗ đuôi dọc như cá voi thật, không quẫy ngang như cá.
    tail.current.rotation.y =
      skin === 'ong'
        ? 0
        : (fish ? 0.66 : pet === 'cao' ? 0.135 : 0.22) * Math.sin(t * (fish ? (moving ? 10 : 5) : 4));
    tail.current.rotation.x =
      skin === 'ong'
        ? 0.38 * Math.sin(t * (moving ? 7 : 3.5))
        : pet === 'cao'
          ? 0.102 * Math.sin(t * 2)
          : pet === 'ngua'
            ? 0.25 * Math.sin(t * 6)
            : 0;
    head.current.rotation.x = pet === 'ngua' ? 0.118 * Math.sin(t * (moving ? 12 : 3)) : 0;
    head.current.rotation.y = fish ? -0.14 * Math.sin(t * 5) : pet === 'ho' ? 0.17 * Math.sin(t * 2) : 0;
    legs.current.children.forEach((leg, i) => {
      leg.rotation.set(0, 0, 0);
      if (fish) leg.rotation.y = (i ? 1 : -1) * 0.43 * Math.sin(t * 8);
      else if (pet === 'ngua') leg.rotation.x = moving ? 0.71 * Math.sin(t * 13 + i * 0.91) : 0;
      else if (bird)
        leg.rotation.z = (i ? 1 : -1) * (0.22 + 0.45 * Math.sin(t * (pet === 'lac' ? 4.5 : 7)));
      else leg.rotation.x = moving ? Math.sin(t * 15) * (i === 0 || i === 3 ? 0.65 : -0.65) : 0;
    });
    pose();
  });
  return (
    <>
      <mesh ref={marker} visible={false} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.27, 0.34, 24]} />
        <meshBasicMaterial color="#78ffce" transparent opacity={0.95} />
      </mesh>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.51 * mat3.overall * arenaScale, 18]} />
        <meshBasicMaterial transparent opacity={0.33} color="#172134" depthWrite={false} />
      </mesh>
      <group ref={body} scale={(dragon ? [0.88, 0.98, 1.04, 1.08, 1.12][grade - 1] : mat3.overall) * arenaScale}>
       <group rotation={[mat3.pitch, 0, 0]} position={[0, mat3.lift, 0]}>
        <EvolutionParts grade={grade} pet={pet} skin={skin} />
        {grade>1 && <Ascension level={grade}/>}
        <mesh geometry={geo.body} material={mat} scale={(dragon ? [1, 1, 1] : mat3.body) as unknown as [number, number, number]} />
        <mesh geometry={geo.body} material={inkMat} scale={(dragon ? [1, 1, 1] : mat3.body) as unknown as [number, number, number]} />
        <mesh
          key={pet}
          geometry={geo.head}
          ref={head}
          scale={mat3.head}
          position={(() => { const b = fish ? [0, 0.62, 0.388] : turtle ? [0, 0.412, 0.692] : dragon ? [0, 1.08, 0.413] : bird ? [0, 1, 0.28] : [0, 0.88, 0.38]; return [b[0], b[1] * mat3.headY, b[2] * mat3.headZ] as [number, number, number]; })()}
          material={mat}
        >
          {skin === 'ngua' && sparks}
          <mesh geometry={geo.head} material={inkMat} />
        </mesh>
        {skin !== 'ngua' && sparks}
        <mesh
          key={pet + 'tail'}
          geometry={geo.tail}
          ref={tail}
          scale={mat3.tail}
          position={(() => { const b = fish ? [0, 0.62, -0.534] : dragon ? [0, 0.36, -0.922] : bird ? [0, 0.45, -0.32] : [0, 0.41, -0.44]; return [b[0], b[1], b[2] * (0.7 + mat3.tail * 0.3)] as [number, number, number]; })()}
          material={mat}
        >
          <mesh geometry={geo.tail} material={inkMat} />
        </mesh>
        <group key={pet + 'legs'} ref={legs} scale={(dragon ? [1, 1, 1] : mat3.legs) as unknown as [number, number, number]}>
          {(paired ? [0, 1] : [0, 1, 2, 3]).map((i) => (
            <mesh
              key={i}
              material={mat}
              geometry={geo.foot}
              scale={[paired && !i ? -1 : 1, 1, 1]}
              position={
                fish
                  ? [i ? 0.292 : -0.292, 0.562, 0.082]
                  : biped
                    ? [i ? 0.22 : -0.22, 0.34, 0.08]
                    : bird
                    ? [i ? 0.26 : -0.26, 0.47, -0.1]
                    : turtle
                      ? [i % 2 ? 0.46 : -0.46, 0.286, i < 2 ? 0.357 : -0.357]
                      : dragon
                        ? [0, 0, 0]
                        : [i % 2 ? 0.23 : -0.23, 0.34, i < 2 ? 0.3 : -0.3]
              }
            >
              <mesh geometry={geo.foot} material={inkMat} />
            </mesh>
          ))}
        </group>
       </group>
      </group>
      {prize?.path.map(({ x, z, item, remover }, i) =>
        prize.path[i].taken ? null : (
          <group
            key={i}
            ref={(v) => {
              pickups.current[i] = v;
            }}
            position={[x, 0.67, z]}
          >
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.32, 0.39, 20]} />
              <meshBasicMaterial color="#ffe591" transparent opacity={0.85} />
            </mesh>
            <Html center zIndexRange={[18, 12]} style={{ pointerEvents: 'none' }}>
              <div data-pickup={i}>
                {remover ? (
                  <RemoverIcon />
                ) : item !== undefined ? (
                  <Item id={-1 - item} size={34} />
                ) : (
                  <b className="nghe-gold">+{prize.gold} vàng</b>
                )}
              </div>
            </Html>
          </group>
        ),
      )}
    </>
  );
}
