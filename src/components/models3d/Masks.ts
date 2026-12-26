import * as T from 'three';
import { regalia } from './regalia';
import { gold, ivory, ruby, jade, sides, type Kit } from './Toon';
import type { HeroId } from '../../data/heroes';
// Eye tilt, eye aperture, smile, iris, cheek taper, eyebrow inclination and eye spacing.
export const looks: Record<string, [number, number, number, string, number, number, number]> = {
  tam: [-0.08, 0.94, 0.48, '984421', 0.32, 0.04, 0.95],
  my_chau: [0.02, 1.11, 0.15, '9c4058', 0.18, 0.09, 0.98],
  lieu_hanh: [0.28, 0.78, 0.27, '893cba', 0.42, -0.18, 0.93],
  tien_dung: [0.14, 0.92, 0.5, '454493', 0.32, -0.06, 1],
  tinh_ve: [0.2, 1.03, 0.06, 'e24a13', 0.2, -0.29, 0.93],
  mau_thoai: [-0.01, 0.87, 0.18, '269abb', 0.31, 0.12, 1],
  mau_thuong_thien: [0.23, 0.73, -0.07, 'b55a20', 0.35, -0.22, 1],
  mau_thuong_ngan: [0.18, 0.86, 0.12, '228259', 0.31, -0.34, 0.94],
  au_co: [0.04, 0.82, 0.39, 'aa6047', 0.26, 0.12, 1.02],
  son_tinh: [0.18, 0.79, 0.22, 'a8581a', 0.09, -0.42, 0.96],
  thuy_tinh: [0.28, 0.73, -0.3, '087bda', 0.32, -0.5, 0.9],
  an_duong_vuong: [0.11, 0.68, -0.17, '90611c', 0.08, -0.25, 1],
  lac_long_quan: [0.18, 0.76, 0.09, '078676', 0.11, -0.37, 1],
  thach_sanh: [0.07, 0.92, 0.67, '804220', 0.16, -0.21, 0.98],
  tho_dia: [0, 0.45, 1, '8d351d', -0.05, 0.2, 1.04],
  tao_quan: [0.03, 0.57, 1, '9f491c', 0.05, 0.07, 1],
  da_trang: [-0.13, 0.63, -0.26, '644932', 0.23, 0.17, 0.99],
  cao_lo: [0.22, 0.61, -0.1, '8e4c1f', 0.01, -0.37, 0.95],
  ha_ba: [-0.09, 0.77, 0.56, '1c8387', 0.14, 0.1, 1.04],
  long_vuong: [0.16, 0.7, -0.18, '4b74ef', 0.17, -0.32, 1],
  chu_dong_tu: [-0.08, 0.94, 0.91, 'ad5120', 0.22, 0.04, 1],
  mai_an_tiem: [0.11, 0.84, 0.31, '75311e', 0.14, -0.27, 0.97],
  trong_thuy: [0.19, 0.82, -0.16, '384d88', 0.3, 0.02, 0.94],
  thanh_giong: [0.15, 0.9, 0.23, 'b34411', 0.18, -0.39, 0.95],
  ong_ba_bi: [-0.08, 1.12, 0.62, '402a1d', 0.08, 0.24, 1.05],
  so_dua: [0.02, 0.98, 0.92, '5b2e16', -0.02, 0.16, 1.04],
  chu_teu: [0.01, 0.48, 1.05, '6b2919', -0.08, 0.28, 1.06],
  chang_ngoc_may_man: [-0.05, 0.96, 0.84, '6b3d1e', 0.12, 0.14, 1.02],
  thang_bom: [-0.04, 0.88, 0.94, '6e391b', 0.08, 0.22, 1.04],
  co_tien_oc: [0.04, 0.94, 0.46, '8a4e26', 0.26, 0.08, 0.96],
  cay_tre_tram_dot: [0.02, 1.06, 0.88, '4c3818', 0.06, 0.12, 1.03],
  ong_but: [-0.06, 0.56, 0.78, '5d7b8c', 0.14, 0.22, 1.02],
  than_tai: [0.02, 0.58, 1.02, '8f4318', -0.04, 0.18, 1.04],
  chu_cuoi: [0.06, 0.92, 0.64, '6e3a1f', 0.14, -0.1, 0.98],
  ong_to_ba_nguyet: [-0.04, 0.54, 0.86, '7b4628', 0.08, 0.2, 1.02],
  chuc_nu: [0.08, 0.98, 0.42, '7b3878', 0.3, 0.02, 0.95],
  ma_da: [0.16, 0.96, -0.22, 'e8ffff', 0.34, -0.16, 0.98],
  phap_van: [0.05, 0.78, 0.08, '1a86c7', 0.2, -0.18, 0.98],
  phap_loi: [0.24, 0.76, -0.26, 'c478ff', 0.1, -0.48, 0.94],
  ho_phap: [0.22, 0.74, -0.18, 'b8421a', 0.04, -0.46, 0.96],
  hon_truong_ba: [-0.06, 0.88, 0.16, '8cf2e6', 0.24, 0.06, 0.99],
  diem_vuong: [0.18, 0.68, -0.28, 'e69d2c', 0.08, -0.42, 0.98],
  than_tru_troi: [0.14, 0.82, 0.34, '8a521b', 0.06, -0.34, 0.98],
};
export const lady = (id: string) =>
  ['tam', 'my_chau', 'tien_dung', 'tinh_ve', 'au_co', 'lieu_hanh', 'co_tien_oc', 'chuc_nu', 'ma_da'].includes(id) ||
  id.startsWith('mau_');
export function mask(k: Kit, id: HeroId, head: T.Object3D, features: T.Object3D[]) {
  const { ball, point, ring, link, band, jewel, path, detail } = k;
  const [cloth, trim, locks, tone, hat] = regalia[id],
    hair = '#' + locks,
    f = lady(id),
    a = '#' + cloth,
    b = '#' + trim;
  const skin = '#' + new T.Color('#' + tone).lerp(new T.Color('#ffe0b5'), f ? 0.22 : 0.09).getHexString();
  const [tilt, aperture, smile, iris, , brow, gap] = looks[id];
  const [eyes, l, r, mouth] = features;
  const w = (f ? 2.07 : 2.13) * regalia[id][8];

  const ink = f ? '#301522' : '#251b26',
    shade = '#' + new T.Color(skin).multiplyScalar(0.49).getHexString();
  const eyeX = gap * w * 0.434,
    eyeH = (f ? 0.391 : 0.34) * aperture;
  eyes.position.y = 1.426;
  for (const s of sides) {
    const x = s * eyeX,
      ang = tilt * s;
    k.set(eyes);
    ball(ink, [x, 0.046, 1.862], [0.682, eyeH + 0.055, 0.162], ang);
    ball('#fff3e3', [x, -0.008, 1.9], [0.621, eyeH, 0.167], ang);
    const cx = x - s * 0.043;
    ball('#' + iris, [cx, 0.008, 2.042], [eyeH * 0.947, eyeH * 0.99, 0.081]);
    ball('#170f1b', [cx, 0.043, 2.099], [eyeH * 0.611, eyeH * 0.79, 0.054]);
    ball('#fff9d9', [cx - 0.071, 0.116, 2.149], [0.074, 0.071, 0.023]);
    if (detail) ball('#fff9c6', [cx + 0.065, -0.102, 2.131], [0.031, 0.031, 0.021]);
    if (f)
      link(
        ink,
        [x + s * 0.44, eyeH * 0.72 + tilt * 0.46, 1.927],
        [x + s * 0.84, eyeH * 0.96 + tilt * 0.55, 1.677],
        0.084,
        0.006,
      );
    const arch = s < 0 ? l : r;
    k.set(arch);
    arch.position.set(x, 1.813 + eyeH * 0.633, 0);
    const thick = f ? 0.073 : 0.14;
    const color =
      hat === 'coral' || (hat === 'reed' && id === 'da_trang') || hat === 'emperor' ? hair : ink;
    path(
      color,
      thick,
      [-s * 0.565, brow * 0.51, 2.027],
      [-s * 0.09, 0.063, 1.976],
      [s * 0.26, 0.112 - brow * 0.54, 1.911],
    );
    link(
      color,
      [s * 0.26, 0.112 - brow * 0.54, 1.911],
      [s * 0.711, -0.047 - brow * 0.49, 1.623],
      thick,
      0.013,
    );
    k.set(head);
    if (detail && ['smith', 'emperor', 'reed', 'coral', 'wings', 'fin', 'horn'].includes(hat)) {
      path(shade, 0.031, [x - s * 0.34, 0.972, 1.919], [x, 0.953, 1.897], [x + s * 0.43, 1.04, 1.767]);
    }
    if (f && detail) {
      const blush = '#' + new T.Color(skin).lerp(new T.Color('#e04a49'), 0.28).getHexString();
      ball(blush, [x + s * 0.234, 0.917, 1.768], [0.218, 0.048, 0.029], s * 0.16);
    }
  }
  if (hat === 'moon') ball('#6b2138', [-0.999, 0.867, 1.833], [0.056, 0.056, 0.042]);
  if (['veil', 'sun', 'diadem', 'feather', 'leaf', 'moon', 'pearl', 'flame'].includes(hat))
    point(hat === 'veil' ? jade : ruby, [0, 2.47, 1.991], [0.093, 0.222, 0.071]);
  k.set(mouth);
  mouth.position.set(0, 0.261, 0.024);
  const lip = f ? '#a12246' : '#58202a',
    span = 0.444 + 0.181 * smile;
  ball(lip, [0, 0, 1.841], [span, 0.182, 0.082]);
  ball('#43141d', [0, 0.027, 1.887], [span * 0.88, 0.138, 0.068]);
  ball('#fff5dc', [0, 0.083, 1.941], [span * 0.765, 0.062, 0.032]);
  for (const s of sides)
    link(lip, [s * span * 0.62, 0.021, 1.885], [s * span * 1.27, smile * 0.28, 1.786], 0.083, 0.012);
  k.set(head);
  ball(hair, [0, 2.01, -0.47], [w * 1.075, 2.36, 1.94]);
  const bun = ['lotus', 'straw', 'reed'].includes(hat),
    old =
      ['cap', 'reed', 'coral', 'emperor', 'smith', 'wings', 'fin'].includes(hat) && id !== 'chu_dong_tu';
  if (!bun && !['helm', 'plume', 'wings', 'cap', 'emperor'].includes(hat)) {
    ball(hair, [-0.72, 3.13, 1.05], [1.69, 0.68, 0.74], 0.39);
    ball(hair, [1.11, 3.07, 1.05], [1.31, 0.62, 0.71], -0.64);
    for (let j = 0; j < 4; j++)
      point(hair, [-1.88 + j * 0.46, 2.87 + j * 0.14, 1.18], [0.39, 0.89, 0.34], -0.64);
  }
  if (f || ['horn', 'dragon', 'coral', 'fin'].includes(hat))
    ball(hair, [0, -0.04, -1.44], [2.35, 3.57, 1.24]);
  for (const s of sides) {
    ball(skin, [s * w * 0.92, 1.19, 0.14], [0.45, 0.64, 0.41]);
    ball(hair, [s * w * 0.94, 2.14, 0.67], [0.39, 1.16, 0.59], s * 0.15);
    if (f) {
      ball(hair, [s * 2.04, 0.21, -0.14], [0.43, 2.04, 0.52], s * 0.08);
      link(gold, [s * 2.12, 1, 0.69], [s * 2.12, 0.24, 0.88], 0.046);
      point(b, [s * 2.12, 0.04, 0.87], [0.18, 0.37, 0.19]);
    }
    if (detail) {
      const sheen = '#' + new T.Color(hair).lerp(new T.Color('#bd8b92'), 0.13).getHexString();
      for (let j = 0; j < 3; j++)
        path(
          sheen,
          0.021,
          [s * (1.85 + j * 0.12), 2.61, 1.11],
          [s * (2 + j * 0.105), 2, 1.23],
          [s * (2.11 + j * 0.064), 1.37, 1.02],
        );
      if (f) path(gold, 0.045, [s * 2.17, 1.03, 0.64], [s * 2.37, 0.75, 0.84], [s * 2.14, 0.45, 0.84]);
    }
    if (old || ['dragon', 'knot'].includes(hat)) {
      const beard = hat === 'smith' ? '#533533' : hair;
      const thin = hat === 'knot' || hat === 'dragon';
      const length = hat === 'cap' ? 1.61 : thin ? 1.04 : 1.38;
      const end = hat === 'cap' ? 0.69 : thin ? 0.094 : -0.12;
      link(beard, [s * 0.06, 0.35, 1.914], [s * 0.61, 0.342, 1.841], 0.062, thin ? 0.128 : 0.213);
      link(beard, [s * 0.61, 0.342, 1.841], [s * length, end, 1.589], thin ? 0.13 : 0.214, 0.019);
      if (hat !== 'cap') {
        link(beard, [s * 1.86, 1.16, 0.89], [s * 1.03, -0.082, 1.31], 0.139, 0.35);
        link(beard, [s * 1.06, -0.038, 1.31], [s * 0.15, -0.486, 1.368], 0.364, 0.419);
      }
    }
  }
  if (old || hat === 'dragon' || hat === 'knot') {
    const len = ['emperor', 'coral', 'fin', 'reed'].includes(hat)
      ? 2.63
      : hat === 'knot'
        ? 0.49
        : hat === 'cap'
          ? 0.29
          : 1.01;
    for (let j = -2; j <= 2; j++) {
      const x = j * 0.32;
      link(hair, [x, -0.249, 1.404], [x * 0.72, -0.48 - len * (1 - 0.129 * j * j), 1.64], 0.327, 0.017);
    }
  }
  if (bun || hat === 'pearl' || hat === 'moon' || hat === 'leaf') {
    for (const s of sides)
      for (let j = 0; j < 2; j++) {
        const x = 1.31 + j * 0.29;
        link(hair, [s * x, 2.99, 1.29], [s * (x + 0.32), 2.22 - j * 0.58, 1.52 - j * 0.28], 0.253, 0.012);
      }
  }
  function flower(x: number, y: number, z: number, col: string, r = 0.44) {
    for (let j = 0; j < 5; j++) {
      const a = j * 1.257;
      ball(
        col,
        [x + r * 0.66 * Math.sin(a), y + r * 0.66 * Math.cos(a), z],
        [r * 0.44, r * 0.72, r * 0.31],
        -a,
      );
    }
    ball(gold, [x, y, z + 0.14], [r * 0.42, r * 0.42, 0.21]);
  }
  if (bun) {
    ball(hair, [0, 2.989, 0.882], [1.921, 0.488, 1.077], 0.095);
    if (detail)
      for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI) / 16;
        link(
          '#ba8037',
          [0.23 * Math.sin(a), 4.729, 0.23 * Math.cos(a)],
          [3.56 * Math.sin(a), 3.167, 3.56 * Math.cos(a)],
          0.014,
        );
      }
    const straw = hat === 'straw' ? '#c18739' : hat === 'reed' ? '#d9a660' : '#ffe19c';
    band(straw, 3.95, 0.14, 3.58, 1.61);
    band(gold, 3.12, 3.59, 3.59, 0.13);
    for (let j = 0; j < 3; j++) ring('#996026', [0, 3.37 + j * 0.38, 0], 3.12 - j * 0.83, 0.04, true);
    if (hat === 'lotus') {
      flower(-2.06, 2.7, 1.12, '#fc719f', 0.59);
      for (let j = 0; j < 6; j++)
        ball(hair, [-2.07 + 0.13 * Math.sin(j * 3), 0.72 - j * 0.61, 1.08], [0.47, 0.52, 0.5]);
      ball(b, [-2.07, -2.8, 1.07], [0.56, 0.35, 0.52]);
    }
    if (hat === 'straw') point(ruby, [1.84, 3.81, 1.9], [0.39, 1, 0.23], -0.84);
  } else if (hat === 'cap') {
    ball('#ef7218', [0, 3, 0], [2.47, 1.47, 2]);
    band(gold, 2.81, 2.43, 2.47, 0.2, 0.86);
    jewel([0, 2.96, 2.05], 0.54, ruby);
  } else if (hat === 'wings' || hat === 'emperor' || hat === 'helm' || hat === 'plume') {
    band(a, 3.66, hat === 'emperor' ? 2.5 : 1.53, 2.46, 1.72, 0.88);
    band(gold, 2.87, 2.49, 2.49, 0.21, 0.87);
    band(gold, 4.54, hat === 'emperor' ? 2.57 : 1.67, hat === 'emperor' ? 2.57 : 1.67, 0.24, 0.88);
    for (const s of sides) {
      if (hat === 'wings') {
        ball(gold, [s * 3.1, 3.23, -0.3], [1.69, 0.58, 0.26], s * 0.22);
        ball(a, [s * 3.1, 3.23, -0.04], [1.52, 0.48, 0.19], s * 0.22);
      } else if (hat === 'emperor') {
        point(gold, [s * 1.46, 4.08, 1.78], [0.55, 1.25, 0.35]);
        link(gold, [s * 2.2, 3, 1], [s * 2.2, 1.4, 1], 0.09);
      } else point(b, [s * 2.02, 2.34, 1.09], [0.63, 1.52, 0.39], s * 0.26);
    }
    jewel([0, 3.19, 2.02], 0.59, hat === 'helm' ? '#76cdff' : ruby);
    if (hat === 'plume')
      for (let n = 0; n < 3; n++)
        ball(ruby, [0.23 * n, 5.06, -n * 0.79], [0.54, 1.19, 0.8], 0, -0.5 - n * 0.39);
  } else if (['knot', 'scarf', 'smith'].includes(hat)) {
    ball(hair, [0, 4, -0.44], [1.19, 1.29, 1.23]);
    band(hat === 'scarf' ? a : gold, 3.07, 2.44, 2.61, 0.56, 0.94);
    if (hat === 'smith') for (const s of sides) jewel([s * 0.86, 3.34, 1.84], 0.71, '#4b2c25');
    else if (hat === 'knot') jewel([0, 3.1, 2.43], 0.49);
    else for (const s of sides) point(a, [-2.3, 3 + s * 0.45, -0.36], [1.94, 0.42, 0.21], s * -0.62);
  } else {
    const halo = hat === 'sun' || hat === 'moon' || hat === 'feather';
    if (halo) {
      ring(gold, [0, 2, -1.66], 3.23, 0.14);
      ring(b, [0, 2, -1.66], 3.48, 0.048);
    }
    for (const s of sides) {
      if (['dragon', 'horn', 'coral'].includes(hat)) {
        const col = hat === 'horn' ? '#3464a1' : hat === 'coral' ? '#ff7059' : gold;
        link(col, [s * 1.53, 3, 0.45], [s * 2.87, 4.01, 0], 0.54, 0.34);
        link(col, [s * 2.87, 4, 0], [s * 3.08, 5.28, -0.35], 0.36, 0.02);
        if (hat !== 'horn') link(col, [s * 2.36, 3.69, 0.14], [s * 1.99, 5, 0.05], 0.28, 0.05);
      } else if (hat === 'pearl') {
        for (let j = 0; j < 5; j++)
          ball(ivory, [s * (0.28 + j * 0.43), 3.38 - j * 0.106, 1.86 - j * j * 0.056], [0.23, 0.23, 0.23]);
        if (s === 1) flower(1.97, 2.9, 1.11, '#fff4fd', 0.72);
      } else if (hat === 'diadem') {
        flower(1.72, 2.98, 1.36, gold, 0.72);
        flower(2.12, 2.13, 1.17, '#ffcc30', 0.4);
        ball(hair, [0, 4, -0.45], [1.29, 1.18, 1]);
      } else if (hat === 'moon') {
        ball(hair, [s * 1.29, 3.72, -0.47], [1.16, 1.37, 1.27]);
        flower(s * 2.15, 2.91, 1.09, b, 0.51);
        path(gold, 0.11, [-0.85, 4.57, 1.07], [0, 3.44, 1.92], [0.85, 4.57, 1.07]);
      } else
        for (let j = 0; j < 5; j++) {
          const angle = (0.14 + j * 0.27) * s,
            rad = hat === 'sun' ? 3.72 : 2.61;
          const col =
            hat === 'fin'
              ? jade
              : hat === 'leaf'
                ? j % 2
                  ? '#94d94c'
                  : '#298148'
                : hat === 'feather'
                  ? ivory
                  : hat === 'veil'
                    ? '#b2faff'
                    : hat === 'flame'
                      ? j % 2
                        ? gold
                        : '#fc5116'
                      : gold;
          point(
            col,
            [Math.sin(angle) * rad, 2 + Math.cos(angle) * rad, hat === 'sun' ? -1.67 : 1.06],
            [hat === 'sun' ? 0.24 : 0.49, hat === 'feather' ? 1.72 : 1.16, 0.29],
            -angle,
          );
        }
      if (hat === 'leaf') flower(s * 1.55, 2.97, 1.3, ivory, 0.39);
    }
    if (hat !== 'pearl') jewel([0, 3.28, 1.92], 0.51, hat === 'moon' ? '#c454ff' : b);
  }
}
