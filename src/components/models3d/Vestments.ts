import * as THREE from 'three';
import type { HeroId } from '../../data/heroes';
import { regalia } from './regalia';
import { gold, ivory, jade, ruby, sides, type Kit } from './Toon';

// Shoulder span, head scale, tunic length, flare, sleeve opening, trim motif.
export const cut: Record<string, [number, number, number, number, number, string]> = {
  thuy_tinh: [2.19, 0.564, 4.21, 2.77, 0.92, 'tide'],
  thach_sanh: [2.13, 0.579, 2.43, 2.59, 0.72, 'bark'],
  da_trang: [1.69, 0.601, 2.13, 2.27, 0.79, 'shell'],
  tam: [1.48, 0.606, 6.48, 2.86, 1.02, 'lotus'],
  tao_quan: [2.04, 0.623, 5.68, 3.48, 1.36, 'ember'],
  tho_dia: [2.39, 0.657, 4.61, 3.04, 1.24, 'coin'],
  au_co: [1.68, 0.592, 7.09, 4.08, 1.58, 'wing'],
  lac_long_quan: [2.25, 0.561, 3.23, 3.12, 0.94, 'scale'],
  mai_an_tiem: [1.89, 0.583, 2.19, 2.36, 0.746, 'melon'],
  my_chau: [1.54, 0.645, 6.72, 3.28, 1.16, 'down'],
  trong_thuy: [1.92, 0.549, 3.64, 2.52, 0.83, 'blade'],
  chu_dong_tu: [1.792, 0.554, 3.41, 2.34, 0.69, 'reed'],
  tien_dung: [1.655, 0.61, 6.91, 3.85, 1.54, 'silk'],
  tinh_ve: [1.49, 0.676, 3.28, 3.12, 0.764, 'sunbird'],
  an_duong_vuong: [2.088, 0.585, 5.42, 3.53, 1.19, 'fort'],
  cao_lo: [2.216, 0.537, 3.94, 2.56, 0.92, 'iron'],
  ha_ba: [1.77, 0.606, 5.12, 2.89, 1.12, 'river'],
  mau_thoai: [1.595, 0.592, 7.2, 3.71, 1.47, 'mist'],
  thanh_giong: [2.037, 0.582, 1.71, 2.33, 0.939, 'fire'],
  mau_thuong_ngan: [1.714, 0.584, 4.13, 2.89, 0.73, 'forest'],
  long_vuong: [2.16, 0.553, 6.18, 3.84, 1.33, 'coral'],
  mau_thuong_thien: [1.739, 0.611, 7.17, 4.23, 1.591, 'sun'],
  lieu_hanh: [1.617, 0.608, 6.86, 3.66, 1.378, 'moon'],
  ong_ba_bi: [2.02, 0.642, 4.18, 2.94, 1.06, 'reed'],
  so_dua: [1.68, 0.675, 2.02, 2.48, 0.72, 'shell'],
  chu_teu: [2.36, 0.668, 2.65, 2.98, 1.08, 'coin'],
  chang_ngoc_may_man: [1.74, 0.618, 3.12, 2.46, 0.86, 'coin'],
  thang_bom: [1.84, 0.625, 2.74, 2.52, 0.82, 'bark'],
  co_tien_oc: [1.56, 0.614, 6.52, 3.44, 1.18, 'shell'],
  cay_tre_tram_dot: [1.96, 0.605, 3.38, 2.62, 0.88, 'forest'],
  ong_but: [2.04, 0.628, 6.24, 3.62, 1.32, 'lotus'],
  than_tai: [2.28, 0.648, 5.86, 3.74, 1.38, 'coin'],
  chu_cuoi: [1.76, 0.602, 2.54, 2.42, 0.78, 'forest'],
  ong_to_ba_nguyet: [1.98, 0.632, 5.92, 3.46, 1.24, 'silk'],
  chuc_nu: [1.58, 0.616, 6.94, 3.88, 1.48, 'silk'],
  ma_da: [1.56, 0.608, 7.12, 3.58, 1.42, 'mist'],
  phap_van: [2.02, 0.594, 6.42, 3.78, 1.44, 'tide'],
  phap_loi: [2.26, 0.576, 5.48, 3.56, 1.14, 'scale'],
  ho_phap: [2.38, 0.582, 4.38, 3.08, 1.06, 'fort'],
  hon_truong_ba: [1.78, 0.604, 5.64, 3.22, 1.28, 'mist'],
  diem_vuong: [2.22, 0.596, 6.68, 3.92, 1.38, 'ember'],
  than_tru_troi: [2.38, 0.558, 4.86, 3.62, 0.96, 'ember'],
};
export function trim(k: Kit, id: HeroId) {
  const [cloth, sash] = regalia[id],
    base = '#' + cloth,
    accent = '#' + sash;
  const [, , h, w, , motif] = cut[id],
    { point, ball, band, link, path, jewel } = k;
  const edge = 0.79 * w;
  // The motif sits on the outer hem and changes silhouette as the skirt turns.
  band(accent, -h + 0.47, w - 0.06, w, 0.26, 0.8);
  for (const s of sides) {
    const x = s * w * 0.459,
      z = edge * 0.928;
    switch (motif) {
      case 'fort':
      case 'iron':
      case 'blade':
      case 'scale':
      case 'fire':
        for (let j = 0; j < 3; j++) {
          const y = -h * (0.254 + j * 0.218);
          point(j === 1 ? accent : base, [x, y, z], [0.831, h * 0.246, 0.244], s * 0.17);
          point(
            motif === 'iron' ? '#b6c8d7' : gold,
            [x, y - 0.18, z + 0.224],
            [0.473, h * 0.126, 0.076],
            s * 0.21,
          );
        }
        if (motif === 'fire') point(ruby, [s * 2.21, 0, -1.29], [0.54, 3.46, 0.21], s * 0.88);
        if (motif === 'scale')
          path(gold, 0.078, [s * 1.3, 0.11, 1.36], [s * 2.13, -1, 1.53], [s * 2.58, -3.75, 0.612]);
        break;
      case 'tide':
      case 'mist':
      case 'river':
      case 'coral':
        for (let j = 0; j < 3; j++) {
          const y = -h + 0.59 + j * 0.48;
          path(
            j === 2 ? gold : accent,
            0.092,
            [0, y, edge],
            [x * 0.69, y + 0.25, z],
            [x * 1.27, y, z * 0.81],
            [x * 1.65, y + 0.36, z * 0.58],
          );
        }
        if (motif === 'coral' || motif === 'mist')
          for (let j = 0; j < 5; j++)
            ball(ivory, [x + 0.1 * s * j, -0.8 - 0.564 * j, z], [0.126, 0.143, 0.138]);
        break;
      case 'down':
      case 'wing':
      case 'forest':
      case 'sunbird':
        for (let j = 0; j < 6; j++) {
          const a = j * 0.227;
          point(
            j % 2 ? accent : motif === 'forest' ? '#78ae38' : ivory,
            [s * (0.27 + w * Math.sin(a)), -h * 0.714, edge * Math.cos(a)],
            [0.298, h * (0.249 - j * 0.015), 0.174],
            s * (0.13 + a * 0.48),
          );
        }
        break;
      case 'moon':
      case 'sun':
      case 'lotus':
      case 'silk':
        path(
          gold,
          0.061,
          [s * 0.359, -0.112, 1.526],
          [x, -h * 0.55, z * 0.932],
          [s * w * 0.88, -h + 0.27, edge * 0.53],
        );
        for (let j = 0; j < 5; j++)
          ball(
            j % 2 ? accent : ivory,
            [x + 0.34 * Math.sin(j * 1.257), -h + 1.49 + 0.36 * Math.cos(j * 1.257), z],
            [0.19, 0.279, 0.118],
            -j * 1.257,
          );
        jewel([x, -h + 1.49, z + 0.115], 0.143, motif === 'moon' ? jade : ruby);
        if (motif === 'silk' || motif === 'moon')
          point(accent, [s * 2.62, -2.447, -1.038], [0.419, 3.719, 0.253], s * 0.298);
        break;
      case 'bark':
      case 'melon':
      case 'reed':
      case 'shell':
        for (let j = 0; j < 4; j++)
          link(
            j % 2 ? accent : '#e3c284',
            [x + j * 0.246 * s, -h + 0.59, z - 0.137 * j],
            [x + j * 0.277 * s, -h - 0.123 - 0.126 * (j % 2), z - 0.091 * j],
            0.073,
            0.026,
          );
        if (motif === 'shell') ball(ivory, [x, -h + 0.691, z], [0.291, 0.329, 0.207]);
        break;
      case 'coin':
      case 'ember':
        for (let j = 0; j < 3; j++) {
          const y = -h + 0.876 + j * 0.946;
          if (motif === 'coin') k.ring(gold, [x, y, z], 0.352, 0.109);
          else point(j === 1 ? ruby : gold, [x, y, z], [0.289, 0.68, 0.091], s * 0.395);
        }
    }
  }
}
export function weaponTrim(k: Kit, weapon: string, accent: string) {
  const { link, path, band, point, ball, jewel } = k;
  for (const s of sides) {
    switch (weapon) {
      case 'sword':
      case 'sabre':
        link(gold, [0, 0.681, 0.105], [s * 0.972, 1.124, 0.012], 0.153, 0.042);
        link(accent, [0, 0.97, 0.156], [weapon === 'sabre' ? 0.544 : 0, 3.59, 0.16], 0.065, 0.034);
        jewel([0, 0.897, 0.244], 0.293, jade);
        break;
      case 'hammer':
        for (let j = 0; j < 3; j++)
          link(gold, [s * (0.83 + 0.194 * j), 2.56, 0], [s * (0.83 + 0.194 * j), 4.092, 0], 0.103);
        point(accent, [s * 0.553, 3.367, 0.773], [0.318, 0.513, 0.11]);
        break;
      case 'bamboo':
        for (let j = 0; j < 3; j++)
          point(
            j % 2 ? '#a9d640' : '#4e9828',
            [s * (0.371 + 0.194 * j), 3.65 + 0.739 * j, 0],
            [0.193, 0.924, 0.089],
            -s * (0.591 + j * 0.19),
          );
        break;
      case 'hook':
        if (s > 0) path(gold, 0.139, [0, 5, 0], [1.43, 6.358, 0], [1.923, 5.71, 0], [1.49, 5.276, 0]);
        break;
      case 'orb':
        path(gold, 0.096, [0, 4.529, 0], [s * 0.986, 5.494, 0], [s * 0.797, 6.659, 0]);
        break;
      case 'staff':
        k.ring(gold, [s * 0.446, 5.569, 0], 0.419, 0.082);
        break;
      case 'scroll':
        band(gold, 1 + s * 1.469, 0.54, 0.54, 0.24);
        break;
      case 'vase':
        band(ivory, 0.755, 1.064, 0.593, 0.996);
        band(gold, 0.237, 0.595, 0.595, 0.164);
        path(gold, 0.062, [s * 0.36, 1.953, 0], [s * 0.939, 1.76, 0], [s * 0.975, 1.09, 0]);
        break;
      case 'egg':
        point(gold, [s * 0.44, 0.815, 0.631], [0.158, 0.621, 0.143], -s * 0.411);
        break;
      case 'basket':
        for (let j = 0; j < 3; j++)
          ball(j % 2 ? gold : jade, [s * (0.15 + 0.321 * j), 0.086, 0.236], [0.27, 0.218, 0.308]);
        break;
      case 'crossbow':
        point(gold, [s * 0.796, 0.525, 2.91], [0.43, 0.172, 0.136]);
        break;
      case 'lute':
        for (let j = 0; j < 3; j++) ball(gold, [s * 0.329, 4 + j * 0.427, 0], [0.212, 0.09, 0.108]);
        break;
      case 'longbow':
        for (let j = 0; j < 3; j++)
          point(
            '#aada57',
            [-0.659 - 0.326 * j, s * (2.869 + j * 0.43), 0.111],
            [0.184, 0.599, 0.157],
            s * 0.609,
          );
        break;
      case 'silk':
      case 'plume':
      case 'fan':
        jewel([0, 0.4, 0.398], 0.25, ruby);
        break;
    }
  }
}

// Bias cut and pleat spacing follow the individual hem patterns.
export function drape(k: Kit, id: string) {
  const [bulk, , length, width, , motif] = cut[id];
  const [fabric, accent] = regalia[id];
  const petals = ['lotus', 'wing', 'moon', 'mist', 'silk', 'down', 'sun'].includes(motif);
  const waves = ['tide', 'river', 'coral', 'mist'].includes(motif);
  const folds = waves ? 6 : petals ? 10 : 8;
  const cols = k.detail ? folds * 8 : folds * 3,
    rows = k.detail ? 9 : 3;
  const xyz: number[] = [],
    idx: number[] = [],
    colors: number[] = [];
  const base = new THREE.Color('#' + fabric),
    trim = new THREE.Color('#' + accent);
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i < cols; i++) {
      const u = j / rows,
        a = (2 * Math.PI * i) / cols;
      const ripple = a * folds + u * (waves ? 1.46 : 0.42);
      const fold = Math.cos(ripple) * 0.058 + 0.021 * Math.cos(2 * ripple);
      const r = THREE.MathUtils.lerp(bulk * 0.98, width, u) * (1 + fold * u);
      const y = -length * u + Math.sin(a * (petals ? 5 : 3)) * 0.15 * u * u;
      xyz.push(r * Math.sin(a), y, r * 0.79 * Math.cos(a));
      const stripe = petals ? Math.pow(Math.max(0, Math.cos(ripple)), 7) * 0.31 * u : 0.02;
      const col = base
        .clone()
        .lerp(trim, stripe)
        .multiplyScalar(0.83 + fold * 3 + 0.14 * u);
      colors.push(col.r, col.g, col.b);
      const v = j * cols + i,
        w = j * cols + ((i + 1) % cols);
      if (j) idx.push(v, v - cols, w, w - cols, w, v - cols);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  g.setAttribute('dye', new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  k.add(g, '#' + fabric);
}
