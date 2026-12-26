import { sculpt } from './Sculpt';
import * as T from 'three';
import type { V } from '../Toon';
import { type Craft, brass, coral, cream, gilt, ink, lacquer, lagoon, silk, signs, tau } from './Craft';
import type { PersonId, Skeleton } from './Joints';

const wheat = '#edb459',
  straw = '#d59842',
  bark = '#794025',
  green = '#4c9934',
  jade = '#53f0be',
  white = '#f4eee2',
  silver = '#c3e5ef',
  iris = '#8972f2',
  rose = '#ff7f98',
  night = '#222343';
type Dress = [
  coat: string,
  sash: string,
  hair: string,
  skin: string,
  width: number,
  height: number,
  robe: number,
];
// Palette, silhouette at the shoulder, stature and hem length of each costume.
export const wardrobe: Record<PersonId, Dress> = {
  ong_ba_bi: ['#224768', '#c03621', '#dbdbd4', '#91afb7', 1.02, 0.91, 0.23],
  so_dua: ['#8fbd3b', wheat, ink, '#f5b075', 0.8, 0.92, 0.18],
  chu_teu: ['#cf281f', '#0b9488', ink, '#ed9359', 1.2, 0.9, 0.19],
  banh_chung_banh_giay: [green, wheat, ink, cream, 1, 0.9, 0],
  chang_ngoc_may_man: [cream, '#9f1d21', ink, '#edaa65', 0.81, 0.88, 0.18],
  thang_bom: ['#edd9a9', '#972e16', '#1c121a', '#cb7640', 0.89, 0.85, 0.15],
  co_tien_oc: ['#3ab6ac', '#ffe097', '#1d2738', '#ffc29e', 0.82, 0.99, 0.6],
  cay_tre_tram_dot: ['#82ad27', '#c2d737', '#24512d', '#a0bf29', 0.9, 1.05, 0.2],
  coc_kien_troi: ['#0e635f', '#b33224', '#674420', '#d29234', 1.23, 0.91, 0.41],
  ong_but: ['#268767', '#d5b755', white, '#de955b', 0.92, 1, 0.61],
  than_tai: ['#cd2220', '#f69c1d', '#251824', '#eca067', 1.18, 0.93, 0.42],
  chu_cuoi: ['#195444', straw, '#362426', '#c27941', 0.81, 0.95, 0.23],
  ong_to_ba_nguyet: ['#16686a', '#e32243', '#f6f1dc', '#eda779', 0.95, 0.77, 0.48],
  ma_da: ['#174e63', '#cbf9f2', '#10223a', '#84cddd', 0.77, 1.02, 0.58],
  chuc_nu: ['#116785', '#cc302a', '#21182d', '#f3b080', 0.84, 0.98, 0.57],
  phap_van: ['#e3f5f5', '#238ca8', '#162b3b', '#f7c7a5', 0.77, 1.05, 0.59],
  phap_loi: ['#322760', '#9476f6', '#201421', '#b26a48', 1.25, 1.05, 0.31],
  ho_phap: ['#b02119', '#fc961f', '#271625', '#a95c3c', 1.32, 1.04, 0.37],
  hon_truong_ba: ['#258586', '#7bffe6', '#c7faf1', '#81dfcf', 0.88, 1.02, 0.53],
  diem_vuong: ['#211e3b', '#ab2819', '#1b1321', '#ae6145', 1.13, 1.055, 0.56],
  than_tru_troi: ['#2b756b', '#bc361e', '#52342a', '#b56a45', 1.36, 1.09, 0.42],
};
const ladies = new Set<PersonId>(['co_tien_oc', 'chuc_nu', 'ma_da', 'phap_van']);
const armored = new Set<PersonId>(['phap_loi', 'ho_phap']);
const elders = new Set<PersonId>(['ong_ba_bi', 'ong_but', 'hon_truong_ba', 'ong_to_ba_nguyet']);
const boys = new Set<PersonId>(['so_dua', 'chu_teu', 'chang_ngoc_may_man', 'thang_bom', 'chu_cuoi']);

function face(k: Craft, id: PersonId, j: Skeleton, second = false) {
  const { ball, path, band, link, cloth, leaf, detail } = k;
  const [, sash, hair, skin] = wardrobe[id];
  const lady = ladies.has(id) || second;
  const old = elders.has(id);
  const young = boys.has(id);
  const stern = armored.has(id) || ['diem_vuong', 'than_tru_troi', 'ma_da'].includes(id);
  const jovial = ['chu_teu', 'thang_bom', 'than_tai', 'so_dua', 'ong_but'].includes(id) || second;
  const w = lady ? 0.277 : young ? 0.311 : id === 'than_tai' ? 0.335 : 0.294;
  const shape = lady ? 'faceSilk' : old ? 'faceSage' : stern ? 'faceIron' : 'faceSun';
  const vertical = id === 'diem_vuong' ? 1.08 : id === 'chu_teu' ? 0.94 : id === 'ma_da' ? 1.045 : 1;
  sculpt(k, shape, skin, { scale: [w / 0.294, vertical, 1] });
  ball(hair, [0, 0.117, -0.075], [w * 1.047, 0.213, 0.26]);
  ball(hair, [0, 0.027, -0.125], [w * 0.96, 0.227, 0.175]);
  if (
    !['chu_teu', 'ong_ba_bi', 'chang_ngoc_may_man', 'than_tai', 'diem_vuong', 'ho_phap', 'phap_loi'].includes(
      id,
    )
  ) {
    // Side part and temple locks sit above the sculpted forehead.
    const part = id === 'chuc_nu' ? 0.107 : id === 'phap_van' ? -0.093 : id === 'ma_da' ? 0.022 : -0.032;
    ball(hair, [0, 0.201, -0.026], [w * 1.023, 0.157, 0.264]);
    for (const side of signs) {
      cloth(
        hair,
        [
          [part, 0.305, 0.083],
          [part + side * 0.055, 0.239, 0.191],
          [side * 0.149, 0.172, 0.201],
          [side * w * 0.856, 0.128, 0.142],
          [side * w * 0.94, 0.018, 0.096],
        ],
        [0.056, 0.083, 0.068, 0.049, 0.017],
        0.651,
        [0, 1, 0.24],
        lady ? '#3d3041' : hair,
      );
      if (detail)
        for (let i = 0; i < 3; i++) {
          const highlight = old ? '#ede5d2' : lady ? '#443354' : '#463235';
          path(
            highlight,
            0.004,
            [part + side * 0.019, 0.306 - i * 0.023, 0.159 + i * 0.023],
            [side * 0.131, 0.241 - i * 0.023, 0.214 + i * 0.009],
            [side * w * 0.852, 0.176 - i * 0.026, 0.157],
          );
        }
    }
  }
  if (id === 'chu_teu') {
    ball(skin, [0, 0.106, 0.025], [w * 0.989, 0.207, 0.213]);
    ball(hair, [0.061, 0.307, 0.068], [0.111, 0.08, 0.105], -0.26);
    band(coral, 0.301, 0.075, 0.082, 0.037, 1, 0.061, 0.068);
  } else if (id === 'thang_bom' || id === 'than_tru_troi') {
    for (let i = -3; i <= 3; i++) {
      const tip = id === 'thang_bom' ? 0.312 + 0.079 * Math.sin(i * 1.53) : 0.391 + 0.063 * Math.cos(i * 2);
      leaf(
        hair,
        [i * 0.055, 0.209, 0.021],
        [i * 0.101 - 0.067, tip, 0.103 - 0.023 * i],
        0.096,
        '#5c3324',
        0.025,
      );
    }
  } else {
    for (const s of signs) {
      cloth(
        hair,
        [
          [s * 0.042, 0.27, 0.037],
          [s * 0.125, 0.198, 0.16],
          [s * w * 0.78, 0.129, 0.137],
          [s * w * 0.9, -0.04, 0.07],
        ],
        [0.054, 0.091, 0.065, 0.025],
        0.68,
        [1, 0, 0.12],
        old ? '#dddbce' : hair,
      );
    }
    if (!stern && id !== 'than_tai' && id !== 'ong_but')
      cloth(
        hair,
        [
          [-0.11, 0.251, 0.111],
          [-0.049, 0.204, 0.204],
          [0.094, 0.147, 0.239],
          [0.18, 0.069, 0.192],
        ],
        [0.055, 0.06, 0.045, 0.002],
        0.61,
        [0, 1, 0],
      );
  }
  for (const s of signs) {
    ball(skin, [s * w, -0.031, 0.01], [0.06, 0.081, 0.046]);
    if (lady) {
      ball(gilt, [s * w, -0.097, 0.047], [0.025, 0.032, 0.025]);
      link(sash, [s * w, -0.1, 0.044], [s * w, -0.199, 0.053], 0.011, 0.023);
      cloth(
        hair,
        [
          [s * w * 0.86, 0.123, 0.063],
          [s * 0.253, -0.039, 0.107],
          [s * 0.267, -0.258, 0.09],
          [s * 0.232, -0.392, 0.146],
        ],
        [0.036, 0.049, 0.035, 0.004],
        0.72,
      );
    }
    if (old && detail) link(brass, [s * 0.157, -0.028, 0.217], [s * 0.202, -0.051, 0.182], 0.004, 0.001);
  }
  // The iris follows the curved eye plane. Keep brows separate during blinks.
  const spacing = w * (id === 'chu_teu' ? 0.405 : lady ? 0.382 : 0.364);
  const size = young ? 1.12 : old ? 0.881 : id === 'co_tien_oc' ? 1.084 : 1;
  const tilt =
    id === 'ma_da' ? 0.32 : stern ? 0.237 : id === 'chuc_nu' ? 0.178 : id === 'co_tien_oc' ? -0.115 : 0.042;
  const hue =
    id === 'ma_da'
      ? jade
      : id === 'chuc_nu'
        ? '#8d4265'
        : id === 'phap_van'
          ? '#235387'
          : id === 'co_tien_oc'
            ? '#117572'
            : irisColor(id);
  const brow = old ? '#7a615a' : hair;
  const smiling = id === 'ong_but' || id === 'chu_teu' || second;
  for (const side of signs) {
    const x = spacing * side;
    const raise = stern ? 0.032 : lady ? 0.012 : 0.002;
    cloth(
      brow,
      [
        [x - side * 0.068, 0.084 - raise, 0.252],
        [x, 0.098, 0.232],
        [x + side * 0.047, 0.099 + raise * 0.42, 0.199],
        [x + side * 0.105, 0.074 + raise, 0.149],
      ],
      [0.005, lady ? 0.011 : 0.019, stern ? 0.025 : 0.012, 0.002],
      0.64,
      [0, 1, 0],
    );
    k.set(second ? j.partnerEyes : j.eyes);
    if (smiling) {
      path(ink, 0.011, [x - side * 0.047, 0.002, 0.252], [x, 0.029, 0.247], [x + side * 0.052, 0.007, 0.222]);
    } else {
      const h = (stern ? 0.036 : lady ? 0.049 : 0.045) * size;
      ball(ink, [x, 0.016, 0.228], [0.066 * size, h + 0.012, 0.033], side * tilt);
      ball(silk, [x, 0.011, 0.239], [0.061 * size, h, 0.028], side * tilt);
      ball(hue, [x - side * 0.006, 0.012, 0.257], [0.037 * size, h * 0.965, 0.021], side * tilt);
      ball(ink, [x - side * 0.007, 0.017, 0.268], [0.025 * size, h * 0.748, 0.015]);
      ball(silk, [x - 0.014, 0.032, 0.282], [0.011, 0.012, 0.008]);
      if (detail) ball(cream, [x + 0.011, -0.006, 0.281], [0.005, 0.004, 0.003]);
      if (lady || stern)
        leaf(
          ink,
          [x + side * 0.035, 0.038, 0.252],
          [x + side * 0.093, 0.062 + tilt * 0.038, 0.202],
          0.012,
          ink,
          0.006,
          [0, 1, 0],
        );
    }
    k.set(second ? j.otherHead : j.head);
  }
  if (jovial || id === 'chang_ngoc_may_man') {
    ball('#6b1b25', [0, -0.118, 0.249], [0.093, 0.06, 0.022]);
    ball('#ff7a6b', [0, -0.139, 0.259], [0.051, 0.026, 0.015]);
    ball(silk, [0, -0.094, 0.268], [0.074, 0.014, 0.008]);
  } else
    path(
      '#993539',
      lady ? 0.007 : 0.009,
      [-0.062, -0.105, 0.258],
      [0, stern ? -0.102 : -0.121, 0.274],
      [0.062, -0.104, 0.258],
    );
  if (lady && !second) ball(id === 'ma_da' ? '#407286' : '#d65458', [0, -0.125, 0.256], [0.04, 0.012, 0.011]);
  if ((old && !second) || (stern && !lady) || id === 'than_tai') {
    const length = id === 'ong_but' ? 0.682 : id === 'diem_vuong' ? 0.523 : old ? 0.422 : 0.29;
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.071;
      const end = length * (1 - 0.117 * Math.abs(i));
      cloth(
        hair,
        [
          [x, -0.134, 0.177],
          [x * 0.93, -0.235, 0.218],
          [x * 0.917, -end * 0.53 - 0.118, 0.267],
          [x * 0.841 - 0.018, -end * 0.821 - 0.107, 0.298],
          [x * 0.547 - 0.061, -end - 0.112, 0.281 + 0.037 * Math.sin(i)],
        ],
        [0.063, 0.079, 0.061, 0.028, 0.001],
        0.63,
        [1, 0, 0],
        old ? '#fff8da' : '#583128',
      );
    }
    for (const s of signs)
      cloth(
        hair,
        [
          [0, -0.068, 0.272],
          [s * 0.081, -0.08, 0.29],
          [s * 0.188, -0.127, 0.239],
          [s * 0.237, -0.107, 0.19],
        ],
        [0.029, 0.033, 0.026, 0.004],
        0.63,
        [0, 1, 0],
      );
  }
}
function irisColor(id: PersonId) {
  return id === 'phap_loi' ? '#b597ff' : id === 'ong_ba_bi' ? '#ffae5a' : '#703323';
}
function headgear(k: Craft, id: PersonId, j: Skeleton) {
  const { head, crest, tail } = j;
  const { path, ball, band, link, ring, box, star, leaf, cloth, blossom, coin, tassel, detail, set, jewel } =
    k;
  const [coat, sash, hair] = wardrobe[id];
  set(head);
  if (
    ladies.has(id) ||
    id === 'ong_but' ||
    id === 'hon_truong_ba' ||
    id === 'ong_to_ba_nguyet' ||
    id === 'chu_cuoi'
  ) {
    if (id === 'chuc_nu') {
      for (const s of signs) {
        ball(hair, [s * 0.193, 0.237, -0.113], [0.141, 0.152, 0.156]);
        ring(sash, [s * 0.192, 0.247, -0.034], 0.113, 0.015);
        blossom([s * 0.204, 0.276, 0.062], 0.054, rose);
      }
    } else if (id === 'phap_van') {
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.37;
        leaf(
          silver,
          [0.16 * Math.sin(a), 0.205, 0.014],
          [0.405 * Math.sin(a), 0.225 + 0.302 * Math.cos(a), -0.102],
          0.085,
          gilt,
          0.019,
          [Math.cos(a), -Math.sin(a), 0],
        );
      }
      ball(hair, [0, 0.312, -0.117], [0.147, 0.157, 0.139]);
    } else if (id === 'ma_da') {
      for (let i = -2; i <= 2; i++) {
        const x = i * 0.077;
        cloth(
          hair,
          [
            [x, 0.22, 0.107],
            [x * 0.941, 0.153, 0.219],
            [x * 0.83 - 0.062, 0.079 - 0.041 * Math.cos(i * 2), 0.267],
          ],
          [0.035, 0.068, 0.001],
          0.45,
          [1, 0, 0],
          '#19405a',
        );
      }
    } else ball(hair, [0, 0.306, -0.079], [0.148, 0.143, 0.146]);
    band(sash, 0.262, 0.159, 0.119, 0.04, 1, 0, -0.061);
    link(gilt, [-0.231, 0.27, -0.042], [0.245, 0.344, -0.07], 0.011);
    if (ladies.has(id)) {
      if (id === 'co_tien_oc') {
        for (let i = -2; i <= 2; i++) {
          const a = i * 0.49;
          leaf(
            '#ffc4ae',
            [0.027 * i, 0.264, 0.061],
            [0.26 * Math.sin(a), 0.282 + 0.211 * Math.cos(a), 0.037],
            0.074,
            cream,
            0.012,
            [Math.cos(a), -Math.sin(a), 0],
          );
        }
        jewel([0, 0.282, 0.109], 0.062, jade);
      }
      if (id !== 'ma_da') {
        blossom([0.222, 0.26, 0.065], 0.074, id === 'phap_van' ? silver : rose);
        tassel([0.247, 0.266, 0.07], 0.24, sash);
        jewel([0, 0.153, 0.225], 0.047, jade);
      } else {
        for (const s of signs)
          leaf('#245471', [s * 0.212, 0.167, 0.057], [s * 0.368, 0.407, -0.012], 0.073, '#63e3d7');
      }
      set(tail);
      for (let i = -2; i <= 2; i++) {
        const x = i * 0.079;
        cloth(
          hair,
          [
            [0, 0.509, -0.019],
            [x, 0.296, -0.022],
            [x * 1.43, -0.081, -0.085],
            [x * 1.72 - 0.09, -0.377, -0.196],
            [x * 1.51 - 0.167, -0.541 + 0.05 * Math.cos(i * 3), -0.237],
          ],
          [0.082, 0.124, 0.088, 0.075, 0.008],
          0.51,
          [1, 0, 0],
          id === 'ma_da' ? '#398697' : '#483146',
        );
      }
    }
  }
  set(head);
  switch (id) {
    case 'ong_ba_bi':
    case 'chang_ngoc_may_man': {
      const t = id === 'ong_ba_bi' ? '#945128' : straw;
      band(t, 0.306, 0.018, 0.49, 0.278, 1, 0, -0.042);
      ring(wheat, [0, 0.17, -0.042], 0.47, 0.022, true);
      const count = detail ? 24 : 10;
      for (let i = 0; i < count; i++) {
        const a = (tau * i) / count;
        link(wheat, [0, 0.451, -0.042], [0.48 * Math.sin(a), 0.17, 0.48 * Math.cos(a) - 0.042], 0.009, 0.006);
      }
      path(
        sash,
        0.014,
        [-0.32, 0.16, 0.19],
        [-0.257, -0.19, 0.172],
        [0, -0.266, 0.186],
        [0.284, -0.176, 0.178],
        [0.32, 0.16, 0.19],
      );
      if (id === 'ong_ba_bi') {
        for (let i = -4; i <= 4; i++)
          link(
            bark,
            [i * 0.084, 0.176, 0.24],
            [i * 0.088, 0.106 + 0.036 * Math.sin(i * 3), 0.31],
            0.013,
            0.002,
          );
      }
      break;
    }
    case 'so_dua':
    case 'chu_cuoi':
      band('#be4727', 0.159, 0.294, 0.3, 0.053, 0.91);
      leaf(green, [0.177, 0.197, 0.06], [0.368, 0.33, 0.083], 0.072, '#acf287');
      break;
    case 'than_tai':
    case 'diem_vuong': {
      const king = id === 'diem_vuong';
      band(coat, 0.286, 0.255, 0.327, 0.237, 0.84);
      band(gilt, 0.19, 0.324, 0.33, 0.04, 0.87);
      band(gilt, 0.394, 0.257, 0.272, 0.037, 0.86);
      if (king) {
        box(lacquer, [0, 0.418, 0], [0.65, 0.066, 0.556]);
        box(gilt, [0, 0.454, 0], [0.63, 0.019, 0.54]);
        for (let i = -3; i <= 3; i++) {
          const x = 0.09 * i;
          link(gilt, [x, 0.44, 0.281], [x, 0.25, 0.281], 0.007);
          ball(i % 2 ? gilt : coral, [x, 0.238, 0.281], [0.017, 0.031, 0.017]);
        }
        for (const s of signs)
          leaf(brass, [s * 0.194, 0.355, -0.136], [s * 0.389, 0.593, -0.17], 0.102, gilt);
      } else {
        ball(coral, [0, 0.406, 0], [0.093, 0.081, 0.09]);
        for (const s of signs) {
          box(coat, [s * 0.371, 0.26, 0], [0.304, 0.099, 0.047], [0, 0, s * 0.165]);
          coin([s * 0.493, 0.29, 0.029], 0.077);
        }
      }
      jewel([0, 0.262, 0.248], 0.105, king ? coral : jade);
      break;
    }
    case 'phap_loi':
    case 'ho_phap': {
      const red = id === 'ho_phap';
      band(brass, 0.216, 0.203, 0.32, 0.144, 0.94);
      band(gilt, 0.171, 0.3, 0.317, 0.043, 0.94);
      for (const s of signs) {
        leaf(brass, [s * 0.192, 0.18, 0.091], [s * 0.392, 0.448, -0.02], 0.086, gilt);
        leaf(coat, [s * 0.102, 0.16, 0.158], [s * 0.292, 0.39, 0.095], 0.065, gilt);
      }
      jewel([0, 0.177, 0.255], 0.089, red ? coral : iris);
      if (!red)
        for (const s of signs) {
          path(
            iris,
            0.025,
            [s * 0.26, 0.158, 0.041],
            [s * 0.437, 0.253, 0.041],
            [s * 0.373, 0.309, 0.041],
            [s * 0.493, 0.426, 0.021],
          );
        }
      set(crest);
      cloth(
        red ? coral : '#7e4ed0',
        [
          [0, 0.006, 0],
          [0, 0.21, -0.092],
          [0, 0.225, -0.394],
          [0, 0.056, -0.598],
        ],
        [0.061, 0.101, 0.071, 0.008],
        0.77,
        [1, 0, 0],
        red ? gilt : '#dbc2ff',
      );
      break;
    }
    case 'than_tru_troi':
      band(brass, 0.161, 0.301, 0.305, 0.057, 0.91);
      star([0, 0.163, 0.28], 0.086, gilt, 8);
      break;
    case 'ong_but':
      set(tail);
      ring(gilt, [0, 0.437, -0.145], 0.489, 0.026);
      if (detail)
        for (let i = 0; i < 16; i++) {
          const a = (i * tau) / 16;
          link(
            wheat,
            [0.525 * Math.sin(a), 0.437 + 0.525 * Math.cos(a), -0.145],
            [0.624 * Math.sin(a), 0.437 + 0.624 * Math.cos(a), -0.145],
            0.018,
            0,
          );
        }
      break;
  }
}

// Crossover collars, pleated hems and a separate trailing panel survive the
// overhead view. Shoulder width affects both the surface and the grip anchors.
function costume(k: Craft, id: PersonId, j: Skeleton) {
  const { set, ball, link, band, point, cloth, box, path, leaf, detail, eyes, jewel, tassel } = k;
  const [coat, sash, , skin, w, , length] = wardrobe[id];
  const lady = ladies.has(id),
    armor = armored.has(id),
    belly = id === 'than_tai' || id === 'chu_teu' || id === 'coc_kien_troi';
  const giant = id === 'than_tru_troi',
    puppet = id === 'chu_teu',
    peasant = boys.has(id) && !puppet;
  const trim = peasant ? '#976342' : id === 'ma_da' || id === 'hon_truong_ba' ? jade : gilt;
  const shirt = puppet || giant ? skin : coat;
  const trouser = peasant || puppet ? '#126863' : coat;
  const wide = belly ? 0.3 : lady ? 0.18 : 0.227;
  set(j.body);
  sculpt(k, giant ? 'titan' : belly ? 'belly' : lady ? 'jacket' : 'coat', shirt, {
    scale: [giant ? 1.145 : w, 1, 1],
  });
  if (giant) {
    path(brass, 0.029, [-0.25, 0.46, 0.12], [-0.02, 0.252, 0.259], [0.248, 0.46, 0.137]);
    jewel([0, 0.258, 0.274], 0.077, jade);
  } else if (puppet) {
    for (const s of signs) {
      cloth(
        coat,
        [
          [s * 0.157, 0.482, 0.048],
          [s * 0.236, 0.372, 0.105],
          [s * 0.282, 0.207, 0.169],
          [s * 0.329, 0.078, 0.21],
        ],
        [0.081, 0.098, 0.098, 0.079],
        0.63,
        [1, 0, 0],
        gilt,
      );
    }
    ball(bark, [0, 0.084, 0.283], [0.019, 0.015, 0.012]);
  } else {
    for (const s of signs) {
      // A flattened, continuous lapel follows the chest all the way into the belt.
      const depth = belly ? 0.302 : lady ? 0.161 : 0.222;
      const over = s > 0 ? 0.018 : 0;
      const guide: V[] = [
        [s * 0.081, 0.528, 0.048],
        [s * 0.128, 0.456, 0.115],
        [s * 0.119, 0.375, depth * 0.883 + over],
        [s * 0.042, 0.281, depth + over],
        [-s * 0.071, 0.177, depth * 0.985 + over],
        [-s * wide * w * 0.71, 0.051, depth * 0.61 + over],
        [-s * wide * w * 0.76, 0.019, depth * 0.51],
      ];
      cloth(
        s < 0 ? trim : sash,
        guide,
        [0.023, 0.041, 0.044, 0.042, 0.044, 0.041, 0.013],
        0.35,
        [1, 0, 0],
        trim,
      );
      if (detail && !peasant) {
        const braid: V[] = guide.map(([x, y, z]) => [x + s * 0.029, y, z + 0.008]);
        path(trim, 0.006, ...braid);
      }
    }
  }
  const bottom = wide * w * 0.95;
  set(j.hem);
  sculpt(k, 'gown', coat, { scale: [bottom + 0.121, length, bottom + 0.121] });
  band(trim, -length + 0.018, bottom + 0.114, bottom + 0.128, 0.041, 0.796, 0, -0.022);
  if (lady || elders.has(id)) {
    const motif = id === 'chuc_nu' ? rose : id === 'ma_da' ? jade : cream;
    for (const s of signs) {
      const a = s * (bottom + 0.121);
      cloth(
        sash,
        [
          [s * 0.023, 0.018, bottom * 0.854],
          [a * 0.208, -length * 0.3, bottom * 0.883 + 0.024],
          [a * 0.372, -length * 0.64, (bottom + 0.097) * 0.724],
          [a * 0.535, -length * 0.968, (bottom + 0.122) * 0.682],
        ],
        [0.019, 0.021, 0.015, 0.009],
        0.46,
        [1, 0, 0],
        trim,
      );
      if (detail) {
        for (let r = 0; r < 3; r++) {
          const y = -length * (0.6 + r * 0.111);
          const angle = 0.62 + 0.24 * r;
          const radius = bottom + 0.08 + 0.018 * r;
          const x = s * radius * Math.sin(angle),
            z = radius * 0.788 * Math.cos(angle) - 0.014;
          leaf(motif, [x, y, z], [x + s * 0.049, y + 0.061, z - 0.025], 0.022, trim, 0.012, [1, 0, -s]);
        }
      }
    }
  }
  if (detail && !peasant && !armor) {
    for (const s of signs) {
      const x = s * (bottom + 0.12);
      for (let i = 0; i < 3; i++) {
        const a = 0.27 + i * 0.327;
        leaf(
          i === 1 ? sash : trim,
          [x * Math.sin(a), -length + 0.033, Math.cos(a) * (bottom + 0.12) * 0.79 - 0.018],
          [
            x * 0.81 * Math.sin(a),
            -length * (i === 1 ? 0.49 : 0.73),
            Math.cos(a) * (bottom + 0.12) * 0.686 - 0.01,
          ],
          0.022,
          trim,
          0.011,
          [Math.cos(a), 0, -s * Math.sin(a)],
        );
      }
    }
  }
  set(j.body);
  band(sash, 0.013, bottom + 0.008, bottom + 0.031, 0.111, 0.94);
  band(trim, -0.041, bottom + 0.035, bottom + 0.043, 0.021, 0.94);
  if (!peasant) jewel([0, 0.003, bottom * 0.93], 0.068, armor ? sash : lagoon);
  else {
    ball(sash, [-0.099, 0.017, 0.201], [0.071, 0.061, 0.045]);
    for (const s of signs)
      leaf(sash, [-0.103, 0.042, 0.198], [s * 0.083 - 0.135, -0.225, 0.257], 0.056, coral, 0.021);
  }
  if (armor || id === 'diem_vuong') {
    for (const s of signs)
      for (let row = 0; row < 3; row++) {
        const x = s * (0.13 + row * 0.021);
        box(
          row % 2 ? brass : coat,
          [x, -0.089 - row * 0.106, 0.173],
          [0.21, 0.138, 0.083],
          [0.11, 0, s * 0.139],
        );
        box(trim, [x, -0.142 - row * 0.106, 0.227], [0.204, 0.028, 0.027], [0, 0, s * 0.139]);
      }
    for (let row = 0; row < 3; row++) {
      band(row % 2 ? brass : coat, 0.138 + row * 0.104, 0.288, 0.311, 0.087, 0.79);
      band(trim, 0.098 + row * 0.104, 0.313, 0.32, 0.02, 0.79);
    }
    jewel([0, 0.321, 0.255], 0.117, sash);
    set(j.tail);
    cloth(
      id === 'diem_vuong' ? lacquer : coat,
      [
        [0, 0.162, 0],
        [0, -0.006, -0.064],
        [0, -0.39, -0.146],
        [0, -0.784, -0.284],
      ],
      [0.273, 0.379, 0.455, 0.502],
      0.17,
      [1, 0, 0],
      brass,
    );
  }
  for (const { s, shoulder, elbow, hand, ribbon } of j.arms) {
    const broad = lady || elders.has(id) || id === 'diem_vuong';
    const thick = giant || armor ? 0.123 : 0.089;
    shoulder.position.x = s * 0.28 * w;
    set(shoulder);
    const armWidth = broad ? 1 : thick / 0.098;
    sculpt(k, broad ? 'sleeve' : 'arm', giant ? skin : coat, {
      scale: [armWidth, 1, armWidth],
      bend: elbow,
      endColor: broad ? coat : skin,
    });
    if (armor) {
      for (let i = 0; i < 3; i++) {
        band(
          i % 2 ? brass : coat,
          0.031 - i * 0.074,
          0.101 + i * 0.027,
          0.155 + i * 0.016,
          0.074,
          1,
          s * i * 0.035,
        );
        band(trim, -0.008 - i * 0.074, 0.159 + i * 0.016, 0.164 + i * 0.016, 0.022, 1, s * i * 0.035);
      }
      leaf(brass, [s * 0.092, 0.076, 0], [s * 0.296, 0.268, -0.093], 0.081, trim);
    }
    set(elbow);
    if (!broad && !giant) band(coat, 0.024, thick * 1.143, thick * 1.118, 0.094);
    if (armor || giant) {
      link(brass, [0, -0.066, 0], [0, -0.206, 0], 0.112, 0.083);
      band(trim, -0.061, 0.116, 0.119, 0.045);
    }
    band(trim, -0.204, broad ? 0.148 : 0.084, broad ? 0.149 : 0.08, 0.043);
    if (broad) band(sash, -0.18, 0.139, 0.143, 0.047);
    set(hand);
    sculpt(k, 'grasp', skin, { mirror: s < 0 });
    if (lady || giant || id === 'ong_but' || id === 'hon_truong_ba') {
      set(ribbon);
      cloth(
        sash,
        [
          [0, 0.071, 0],
          [s * 0.11, -0.06, -0.1],
          [s * 0.17, -0.31, -0.158],
          [s * 0.273, -0.497, -0.246],
          [s * 0.38, -0.403, -0.352],
        ],
        [0.036, 0.058, 0.077, 0.071, 0.015],
        0.25,
        [1, 0, 0],
        trim,
      );
    } else if (belly && !puppet) {
      set(ribbon);
      tassel([0, 0.065, 0], 0.396, sash);
    }
  }
  for (const { s, thigh, shin, foot } of j.legs) {
    thigh.position.x = s * (giant ? 0.177 : 0.14);
    set(thigh);
    sculpt(k, 'leg', trouser, { scale: [1, 1.06, 1], bend: shin, endColor: peasant ? skin : trouser });
    set(shin);
    if (peasant) band(trouser, -0.012, 0.116, 0.117, 0.117, 1.055);
    band(peasant ? trouser : trim, -0.07, 0.107, 0.109, 0.043);
    set(foot);
    ball(peasant ? skin : ink, [0, -0.012, 0.055], [0.108, 0.081, 0.151]);
    if (!peasant) {
      ball(trim, [0, -0.019, 0.154], [0.087, 0.05, 0.066]);
      link(ink, [0, 0.001, 0.113], [0, 0.061, 0.213], 0.055, 0.016);
    }
  }
  set(j.head);
  if (id === 'coc_kien_troi') {
    sculpt(k, 'toad', skin);
    ball(wheat, [0, -0.1, 0.105], [0.382, 0.177, 0.267]);
    for (const s of signs) {
      for (let i = 0; i < 4; i++)
        ball(brass, [s * (0.28 + 0.018 * i), 0.14 - i * 0.065, 0.16], [0.036, 0.035, 0.047]);
    }
    eyes([0, 0.192, 0.273], 0.174, 1.33, brass, false, true, '#008366');
    path(lacquer, 0.016, [-0.308, -0.038, 0.227], [0, -0.111, 0.377], [0.312, -0.028, 0.225]);
    band(brass, 0.29, 0.105, 0.122, 0.064);
    point(coral, [0, 0.361, 0], [0.066, 0.09, 0.062]);
  } else {
    face(k, id, j);
    headgear(k, id, j);
  }
}

function equipment(k: Craft, id: PersonId, j: Skeleton) {
  const { set, ball, link, band, ring, box, path, leaf, cloth, coin, point, tassel, detail, jewel, blossom } =
    k;
  const main = j.arms[1].tool,
    off = j.arms[0].tool;
  set(main);
  switch (id) {
    case 'ong_ba_bi': {
      // The lamp tilts on its handle, the sack sways behind the opposite shoulder.
      path(brass, 0.021, [0, 0, 0], [0, 0.248, 0.127], [0, 0.218, 0.25]);
      ball('#ff9726', [0, 0.022, 0.25], [0.146, 0.168, 0.144]);
      for (let i = -1; i <= 1; i++)
        band(
          i === 0 ? cream : coral,
          i * 0.128 + 0.023,
          i === 0 ? 0.144 : 0.104,
          i === 0 ? 0.144 : 0.105,
          0.04,
          1,
          0,
          0.25,
        );
      tassel([0, -0.118, 0.25], 0.204);
      set(j.tail);
      ball('#a77c52', [-0.258, -0.101, -0.141], [0.346, 0.441, 0.345], -0.45);
      link('#cba06b', [-0.316, 0.125, -0.099], [-0.193, 0.257, 0.116], 0.12, 0.071);
      band(bark, 0.18, 0.084, 0.094, 0.067, 1, -0.263);
      path(cream, 0.018, [-0.556, 0.007, -0.079], [-0.512, -0.202, 0.034], [-0.293, -0.498, -0.061]);
      set(off);
      link(bark, [0, -0.181, 0], [0, 0.24, -0.236], 0.037);
      break;
    }
    case 'chu_teu': {
      for (const arm of j.arms) {
        set(arm.tool);
        ball('#32bdeb', [0, 0.104, 0.055], [0.109, 0.119, 0.091]);
        ring(silver, [0, 0.045, 0.032], 0.129, 0.019, true);
        for (let i = 0; i < 3; i++)
          leaf(
            '#56dbff',
            [0, 0.104, 0.05],
            [0.145 * (i - 1), 0.216 + 0.092 * (i % 2), 0.126],
            0.043,
            silk,
            0.03,
          );
      }
      set(j.tail);
      link(bark, [0, 0.124, 0], [0, -0.754, -0.38], 0.025);
      break;
    }
    case 'chang_ngoc_may_man':
      coin([0, 0.174, 0], 0.141);
      set(off);
      band(bark, 0.106, 0.115, 0.196, 0.263);
      band(wheat, 0.236, 0.145, 0.157, 0.046);
      for (let i = -1; i <= 1; i++) coin([0.075 * i, 0.26, 0.035 * i], 0.072);
      break;
    case 'thang_bom':
      link(bark, [0, -0.09, 0], [0, 0.232, 0], 0.025);
      for (let i = -5; i <= 5; i++) {
        const a = 0.165 * i;
        const x = Math.sin(a),
          y = Math.cos(a);
        cloth(
          i % 2 ? straw : wheat,
          [
            [0, 0.071, 0],
            [x * 0.226, 0.122 + y * 0.227, 0.017],
            [x * 0.442, 0.144 + y * 0.42, 0.004],
            [x * 0.467, 0.139 + y * 0.451, 0],
          ],
          [0.012, 0.036, 0.058, 0.037],
          0.35,
          [y, -x, 0],
          cream,
        );
        link(brass, [0, 0.099, 0.031], [x * 0.409, 0.153 + y * 0.401, 0.031], 0.01, 0.004);
      }
      band(coral, 0.097, 0.064, 0.041, 0.058);
      break;
    case 'co_tien_oc': {
      link(brass, [0, 0, 0], [0, 0.243, 0], 0.023);
      ball(cream, [0, 0.267, 0], [0.11, 0.106, 0.123]);
      for (const s of signs) leaf(rose, [0, 0.153, 0.017], [s * 0.159, 0.329, 0.019], 0.075, cream);
      set(j.charm);
      j.charm.position.set(-0.31, -0.067, -0.135);
      ball('#ae5a19', [0, 0, 0], [0.395, 0.414, 0.28]);
      const spiral: V[] = [];
      for (let i = 0; i <= 24; i++) {
        const a = (tau * i) / 11,
          r = 0.022 + 0.015 * i;
        spiral.push([Math.sin(a) * r, Math.cos(a) * r, 0.282 - 0.13 * r]);
      }
      path(gilt, 0.035, ...spiral);
      ring(wheat, [0, 0, 0.095], 0.374, 0.036);
      set(off);
      ball(cream, [0, 0.089, 0], [0.096, 0.111, 0.096]);
      break;
    }
    case 'coc_kien_troi':
      link(brass, [0, -0.089, 0], [0, 0.133, 0], 0.026);
      band(gilt, 0.196, 0.064, 0.167, 0.214);
      band(brass, 0.092, 0.166, 0.175, 0.04);
      ball(coral, [0, 0.048, 0], [0.043, 0.049, 0.043]);
      ring(gilt, [0, 0.33, 0], 0.073, 0.021);
      tassel([0.064, 0.34, 0.014], 0.266);
      set(off);
      coin([0, 0.068, 0.046], 0.104);
      break;
    case 'ong_but':
      link(bark, [0, -0.58, 0], [0, 0.705, 0], 0.036, 0.028);
      ring(gilt, [0, 0.782, 0], 0.143, 0.031);
      jewel([0, 0.805, 0], 0.076, jade);
      for (const s of signs) tassel([s * 0.119, 0.721, 0], 0.192, lagoon);
      set(off);
      blossom([0, 0.133, 0.069], 0.105, rose);
      break;
    case 'than_tai':
      ball(gilt, [0, 0.086, 0], [0.202, 0.087, 0.14]);
      ball(wheat, [0, 0.144, 0], [0.097, 0.07, 0.084]);
      for (const s of signs) link(gilt, [s * 0.116, 0.076, 0], [s * 0.207, 0.205, 0], 0.093, 0.026);
      set(off);
      coin([0, 0.117, 0.005], 0.159);
      set(j.tail);
      ball(coral, [0.135, -0.231, -0.168], [0.248, 0.279, 0.239]);
      band(gilt, 0.007, 0.091, 0.082, 0.09, 1, 0.16, -0.164);
      break;
    case 'chu_cuoi':
      path(bark, 0.036, [0, -0.375, 0], [0, 0.155, -0.04], [0.056, 0.455, 0.009], [0, 0.746, 0]);
      for (const s of signs) {
        link(bark, [0.031, 0.44, 0], [s * 0.207, 0.61, 0], 0.032, 0.009);
        leaf(green, [0.04, 0.559, 0], [s * 0.212, 0.766, 0.099], 0.094, '#bed858');
        leaf('#197247', [s * 0.179, 0.567, 0.014], [s * 0.313, 0.471, 0.09], 0.084, '#a2c531', 0.019);
      }
      set(j.tail);
      ring(cream, [0, 0.397, -0.124], 0.469, 0.036);
      set(off);
      // White moon rabbit.
      ball(white, [0, 0.113, 0.024], [0.121, 0.143, 0.121]);
      for (const s of signs) {
        ball(white, [s * 0.052, 0.254, 0.03], [0.04, 0.136, 0.042], -s * 0.18);
        ball(rose, [s * 0.052, 0.27, 0.066], [0.022, 0.085, 0.016], -s * 0.18);
        ball(lacquer, [s * 0.049, 0.151, 0.13], [0.018, 0.024, 0.015]);
      }
      break;
    case 'ma_da':
      for (const { tool, s } of j.arms) {
        set(tool);
        for (let i = -2; i <= 2; i++)
          cloth(
            '#247f99',
            [
              [0, 0, 0.018],
              [i * 0.067, 0.137, 0.048],
              [i * 0.09, 0.236, 0.106],
              [i * 0.067, 0.301, 0.185],
            ],
            [0.033, 0.034, 0.018, 0.003],
            0.61,
            [1, 0, 0],
            jade,
          );
        path('#0c4562', 0.022, [0, 0.043, 0], [s * 0.123, -0.177, 0.091], [s * 0.105, -0.363, 0.061]);
      }
      break;
    case 'chuc_nu':
      cloth(
        brass,
        [
          [0, -0.149, 0],
          [0, 0.022, 0],
          [0, 0.18, 0],
          [0, 0.329, 0],
        ],
        [0.008, 0.089, 0.067, 0.002],
        0.68,
        [1, 0, 0],
        gilt,
      );
      band(rose, 0.117, 0.093, 0.088, 0.117, 0.72);
      set(j.charm);
      j.charm.position.set(-0.116, 0.116, 0.307);
      for (const s of signs) {
        box(bark, [s * 0.299, 0, 0.006], [0.048, 0.057, 0.452]);
        link(gilt, [s * 0.299, 0, -0.176], [s * 0.299, 0.152, -0.202], 0.026);
        link(bark, [-0.323, 0.073 - s * 0.071, s * 0.181], [0.327, 0.073 - s * 0.071, s * 0.181], 0.027);
      }
      for (let i = -4; i <= 4; i++)
        link([gilt, rose, lagoon][(i + 6) % 3], [i * 0.061, 0.127, -0.164], [i * 0.061, 0.021, 0.18], 0.013);
      break;
    case 'phap_van':
      for (const { tool } of j.arms) {
        set(tool);
        for (let i = -1; i <= 1; i++)
          ball(i ? silver : silk, [i * 0.121, 0.164 - 0.053 * Math.abs(i), 0], [0.113, 0.101, 0.085]);
        point('#54d4ee', [0, 0.241, 0.057], [0.065, 0.118, 0.054]);
      }
      set(j.spirit);
      j.spirit.position.y = -0.54;
      for (let i = 0; i < 7; i++)
        ball(
          i % 2 ? silk : silver,
          [0.285 * Math.sin(i * 0.897), 0.025 * Math.cos(i * 3), 0.224 * Math.cos(i * 0.897)],
          [0.197, 0.124, 0.179],
        );
      break;
    case 'phap_loi': {
      link(lacquer, [0, -0.201, 0], [0, 0.608, 0], 0.04);
      for (let i = 0; i < 4; i++) band(gilt, i * 0.18 - 0.153, 0.047, 0.047, 0.024);
      link(iris, [-0.296, 0.576, 0], [0.296, 0.576, 0], 0.146);
      box(night, [0, 0.576, 0], [0.412, 0.306, 0.286]);
      for (const s of signs) {
        link(brass, [s * 0.187, 0.576, 0], [s * 0.32, 0.576, 0], 0.201, 0.189);
        link('#b6aaff', [s * 0.306, 0.576, 0], [s * 0.339, 0.576, 0], 0.192);
      }
      path(
        '#d4c1ff',
        0.022,
        [-0.023, 0.718, 0.155],
        [0.032, 0.59, 0.155],
        [-0.048, 0.59, 0.155],
        [0.037, 0.434, 0.155],
      );
      set(off);
      point(iris, [0, 0.142, 0], [0.098, 0.151, 0.105]);
      break;
    }
    case 'ho_phap':
      link(lacquer, [0, -0.536, 0], [0, 0.93, 0], 0.033);
      for (const y of [-0.497, 0.146, 0.577, 0.674]) band(gilt, y, 0.051, 0.05, 0.062);
      point(gilt, [0, 0.914, 0], [0.102, 0.275, 0.078]);
      for (const s of signs) {
        path(gilt, 0.04, [0, 0.692, 0], [s * 0.169, 0.777, 0], [s * 0.156, 0.934, 0], [s * 0.079, 1.008, 0]);
        tassel([s * 0.142, 0.779, 0], 0.242, coral);
      }
      jewel([0, 0.805, 0.052], 0.082, coral);
      set(off);
      band(brass, 0.079, 0.205, 0.205, 0.145);
      point(gilt, [0, 0.091, 0.153], [0.206, 0.233, 0.071]);
      jewel([0, 0.091, 0.218], 0.081, coral);
      break;
    case 'hon_truong_ba': {
      set(off);
      box(bark, [0, 0.106, 0], [0.565, 0.074, 0.403]);
      box('#dfb874', [0, 0.147, 0], [0.538, 0.014, 0.379]);
      for (let i = -3; i <= 3; i++) {
        link(lacquer, [i * 0.082, 0.163, -0.174], [i * 0.082, 0.163, 0.174], 0.005);
        link(lacquer, [-0.251, 0.163, i * 0.056], [0.251, 0.163, i * 0.056], 0.005);
      }
      for (let i = -2; i <= 2; i++)
        band(i % 2 ? coral : night, 0.179, 0.034, 0.037, 0.035, 1, i * 0.081, (i % 3) * 0.056);
      set(main);
      band(cream, 0.122, 0.083, 0.083, 0.053);
      band(coral, 0.151, 0.051, 0.051, 0.012);
      break;
    }
    case 'diem_vuong':
      link(brass, [0, -0.185, 0], [0, 0.349, 0], 0.021, 0.036);
      band(gilt, 0.326, 0.049, 0.048, 0.071);
      link(cream, [0, 0.358, 0], [0, 0.545, 0], 0.056, 0.003);
      link(ink, [0, 0.472, 0], [0, 0.563, 0], 0.027, 0.001);
      set(off);
      for (const s of signs) {
        box(lacquer, [s * 0.166, 0.14, 0], [0.338, 0.418, 0.059], [0, -s * 0.14, 0]);
        box(cream, [s * 0.155, 0.14, -0.012], [0.298, 0.371, 0.065], [0, -s * 0.14, 0]);
        box(gilt, [s * 0.156, 0.14, 0.054], [0.268, 0.326, 0.027], [0, -s * 0.14, 0]);
        box(lacquer, [s * 0.156, 0.14, 0.074], [0.248, 0.301, 0.024], [0, -s * 0.14, 0]);
        for (let i = 0; i < 4; i++)
          box(
            i === 0 ? coral : gilt,
            [s * 0.145, 0.225 - i * 0.052, 0.117],
            [i === 0 ? 0.091 : 0.172, 0.015, 0.01],
          );
      }
      break;
    case 'than_tru_troi':
      // A fluted stone shaft capped by two bronze drums.
      band('#687f83', 0.234, 0.126, 0.142, 1.48);
      for (const y of [-0.475, -0.362, 0.694, 0.853, 0.969])
        band(y === 0.853 ? lagoon : gilt, y, 0.178, 0.18, 0.086);
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8,
          x = 0.134 * Math.sin(a),
          z = 0.134 * Math.cos(a);
        link(brass, [x, -0.3, z], [x, 0.671, z], 0.014);
      }
      set(off);
      point('#eac183', [0, 0.133, 0], [0.157, 0.179, 0.155]);
      break;
    case 'so_dua':
      link(straw, [0, -0.28, 0], [0, 0.443, 0], 0.034);
      for (let i = 0; i < 5; i++) ball(ink, [0, 0.04 + i * 0.071, 0.034], [0.012, 0.014, 0.009]);
      tassel([0, 0.393, 0], 0.249);
      break;
  }
  if (detail && armored.has(id)) {
    set(j.body);
    for (const s of signs)
      for (let i = 0; i < 5; i++)
        ball(gilt, [s * (0.06 + 0.043 * i), 0.139, 0.24 - 0.014 * i], [0.015, 0.017, 0.024]);
  }
}

function pair(k: Craft, j: Skeleton) {
  const { set, box, ball, link, path, eyes, band } = k;
  // A leaf-wrapped square and a rice cake have independent pivots and steps.
  set(j.body);
  j.body.position.set(-0.31, 0.066, 0);
  sculpt(k, 'cake', '#448438');
  for (const s of signs) {
    box('#275727', [s * 0.288, 0, 0], [0.064, 0.655, 0.517]);
    box('#518b2e', [0, s * 0.291, 0], [0.601, 0.054, 0.521]);
    box(wheat, [s * 0.217, 0, 0], [0.029, 0.678, 0.545]);
    box(wheat, [0, s * 0.217, 0], [0.676, 0.029, 0.544]);
    ball('#327234', [s * 0.363, -0.051, 0], [0.113, 0.098, 0.064], s * 0.156);
  }
  eyes([0, 0.013, 0.264], 0.115, 1.22, '#18401c');
  ball(lacquer, [0, -0.107, 0.272], [0.079, 0.053, 0.027]);
  ball(rose, [0, -0.13, 0.294], [0.049, 0.016, 0.009]);
  ball(silk, [0, -0.084, 0.295], [0.061, 0.016, 0.009]);
  set(j.spirit);
  j.spirit.position.set(0.672, -0.071, 0.035);
  ball(silk, [0, 0, 0], [0.337, 0.319, 0.282]);
  eyes([0, 0.03, 0.257], 0.118, 1.06, '#926346');
  for (const s of signs) {
    ball(rose, [s * 0.175, -0.033, 0.248], [0.058, 0.026, 0.022]);
    ball(cream, [s * 0.302, 0.069, 0.063], [0.082, 0.138, 0.084], -s * 0.502);
    ball(cream, [s * 0.127, -0.313, 0.039], [0.093, 0.078, 0.116]);
  }
  path(lacquer, 0.014, [-0.064, -0.052, 0.279], [0, -0.093, 0.28], [0.069, -0.052, 0.279]);
  for (const leg of j.legs) {
    set(leg.thigh);
    leg.thigh.position.set(-0.31 + leg.s * 0.146, -0.194, 0);
    link(green, [0, 0.024, 0], [0, -0.129, 0], 0.072);
    band('#234524', -0.171, 0.096, 0.111, 0.137, 1.25, 0, 0.038);
  }
}
function bamboo(k: Craft, j: Skeleton) {
  const { set, link, ring, band, eyes, path, leaf, tassel, ball } = k;
  const segment = (y: number, length: number, r: number) => {
    sculpt(k, 'reed', '#548627', { scale: [r, length, r * 0.97], offset: [0, y, 0] });
    band('#a5c62c', y + length * 0.39, r * 1.12, r * 1.04, length * 0.16);
    band('#dfb23d', y + length * 0.26, r * 1.024, r * 1.039, 0.023);
    link('#dced78', [-0.39 * r, y - 0.08, r * 0.91], [-0.39 * r, y + 0.062, r * 0.91], 0.013);
  };
  set(j.body);
  for (let i = -1; i <= 2; i++) segment(i * 0.229, 0.23, 0.178);
  set(j.head);
  j.head.position.set(0, 0.59, 0);
  segment(0.094, 0.39, 0.212);
  eyes([0, 0.112, 0.196], 0.086, 1, '#244f22');
  path(ink, 0.012, [-0.066, 0.026, 0.206], [0, -0.014, 0.216], [0.07, 0.026, 0.206]);
  set(j.crest);
  for (const s of signs) {
    link(green, [s * 0.096, 0, 0], [s * 0.266, 0.342, -0.036], 0.087, 0.068);
    ring(gilt, [s * 0.192, 0.164, 0], 0.082, 0.019, true);
    for (let i = 0; i < 3; i++)
      leaf(
        green,
        [s * 0.232, 0.296, 0],
        [s * (0.275 + 0.134 * i), 0.572 - 0.19 * i, -0.04],
        0.077,
        '#a2ce46',
      );
  }
  tassel([0.295, 0.293, 0.062], 0.32);
  for (const { s, shoulder, elbow, hand, tool } of j.arms) {
    shoulder.position.x = s * 0.193;
    set(shoulder);
    segment(-0.13, 0.266, 0.071);
    set(elbow);
    segment(-0.116, 0.249, 0.081);
    set(hand);
    ball('#a89726', [0, 0, 0], [0.082, 0.097, 0.092]);
    set(tool);
    if (s > 0) {
      for (let i = 0; i < 3; i++) segment(0.093 + i * 0.177, 0.18, 0.055);
      leaf(green, [0, 0.446, 0], [0.22, 0.61, 0], 0.061);
    } else for (let i = -1; i <= 1; i++) link(green, [0, 0, 0.015], [i * 0.07, -0.141, 0.111], 0.034, 0.011);
  }
  for (const { s, thigh, shin, foot } of j.legs) {
    set(thigh);
    segment(-0.124, 0.259, 0.117);
    set(shin);
    segment(-0.147, 0.302, 0.097);
    set(foot);
    for (let i = -1; i <= 1; i++)
      path('#80612d', 0.04, [0, 0.05, 0], [i * 0.065, -0.023, 0.104], [i * 0.143 + s * 0.036, -0.038, 0.215]);
  }
}
export function villager(k: Craft, id: PersonId, j: Skeleton) {
  if (id === 'banh_chung_banh_giay') return pair(k, j);
  if (id === 'cay_tre_tram_dot') return bamboo(k, j);
  costume(k, id, j);
  equipment(k, id, j);
  const { set, cloth, band, ball, path, link, blossom, ring, detail } = k;
  if (id === 'ong_to_ba_nguyet') {
    j.body.position.x = -0.42;
    j.companion.position.x = 0.42;
    set(j.companion);
    cloth(
      coral,
      [
        [0, -0.49, 0],
        [0, -0.213, 0.005],
        [0, 0.092, 0],
        [0, 0.36, 0],
        [0, 0.452, 0],
      ],
      [0.31, 0.272, 0.201, 0.26, 0.14],
      0.89,
      [1, 0, 0],
      gilt,
    );
    band(gilt, -0.444, 0.322, 0.333, 0.053, 0.88);
    band('#a81931', 0.111, 0.245, 0.238, 0.081, 0.942);
    for (const s of signs) {
      link('#db4225', [s * 0.214, 0.349, 0.008], [s * 0.253, 0.056, 0.184], 0.106, 0.135);
      ball('#edaa7c', [s * 0.237, 0.025, 0.231], [0.087, 0.099, 0.088]);
      ball(ink, [s * 0.161, -0.517, 0.087], [0.093, 0.084, 0.115]);
    }
    set(j.otherHead);
    face(k, id, j, true);
    ball(silk, [0.054, 0.278, -0.048], [0.158, 0.139, 0.148]);
    blossom([0.209, 0.225, 0.139], 0.079, coral);
    set(j.charm);
    j.charm.position.set(0.435, 0.091, 0.287);
    // One continuous loop connects the two elders at the centre of the pair.
    for (const s of signs) {
      path(
        '#ff2941',
        0.024,
        [s * 0.315, 0.026, 0],
        [s * 0.169, -0.013, 0.051],
        [0, 0.05, 0.044],
        [-s * 0.082, 0.122, 0.067],
        [-s * 0.066, 0.184, 0.065],
        [0, 0.152, 0.034],
      );
    }
    ball('#e61b35', [0, 0, 0], [0.084, 0.09, 0.081]);
    for (const leg of j.legs) leg.thigh.position.x -= 0.42;
  }
  if (id === 'so_dua') {
    set(j.charm);
    j.charm.position.set(0, 0.047, 0.017);
    // The child sits in the open coconut. Its hollow rim rolls independently.
    const half = new T.SphereGeometry(0.527, detail ? 32 : 14, detail ? 18 : 8, 0, tau, 0, 2.14);
    half.rotateX(-Math.PI / 2);
    k.add(half, '#814427');
    ring('#ffe2aa', [0, 0, 0.275], 0.448, 0.049);
    ring('#ac612a', [0, 0, 0.231], 0.476, 0.034);
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12;
      path(
        i % 2 ? '#b27738' : '#512d25',
        0.014,
        [0, 0, -0.532],
        [0.316 * Math.cos(a), 0.316 * Math.sin(a), -0.431],
        [0.534 * Math.cos(a), 0.534 * Math.sin(a), 0],
        [0.479 * Math.cos(a), 0.479 * Math.sin(a), 0.225],
      );
    }
    for (const s of signs) ball(cream, [s * 0.167, -0.193, 0.293], [0.082, 0.095, 0.091]);
  }
}
