import * as T from 'three';
import type { HeroId } from '../data/heroes';

type V = [number, number, number];
export interface ApparitionKit {
  board: boolean;
  add: (g: T.BufferGeometry, color: string) => void;
  oval: (color: string, p: V, x: number, y?: number, z?: number, roll?: number, turn?: number) => void;
  spike: (color: string, a: V, b: V, r: number, end?: number) => void;
  line: (color: string, r: number, ...ps: V[]) => void;
  hoop: (color: string, p: V, r: number, thick?: number, tilt?: number) => void;
  orbit: (n: number, fn: (a: number, k: number) => void) => void;
  polar: (a: number, r: number, y: number) => V;
  blade: (path: (t: number) => V, width: number, base: string, tip: string, steps?: number) => void;
  setDelay: (d: number) => void;
}

const pi = Math.PI;
const tau = 2 * pi;

/**
 * Returns true if the hero has a dedicated folklore apparition in buildExpansionApparition().
 */
const EXPANSION_SET = new Set<string>([
  'ong_ba_bi',
  'so_dua',
  'chu_teu',
  'banh_chung_banh_giay',
  'chang_ngoc_may_man',
  'thang_bom',
  'co_tien_oc',
  'cay_tre_tram_dot',
  'coc_kien_troi',
  'nghe_da',
  'ngua_chin_hong_mao',
  'ong_but',
  'than_tai',
  'chu_cuoi',
  'ong_to_ba_nguyet',
  'ca_chep_hoa_rong',
  'chim_than_an_khe',
  'ma_da',
  'ga_chin_cua',
  'chuc_nu',
  'phap_van',
  'phap_loi',
  'ho_phap',
  'trau_vang_ho_tay',
  'hon_truong_ba',
  'bach_ke_tinh',
  'chim_lac',
  'diem_vuong',
  'ky_lan',
  'than_tru_troi',
  'doc_cuoc',
]);

export function hasExpansionApparition(id: HeroId) {
  return EXPANSION_SET.has(id);
}

/**
 * Sculpted 3D folklore totems for all 30 expansion heroes so zero expansion casts borrow an original hero's apparition.
 * Follows MengTo/Skills rules: readable hero silhouette, saturated dual-tone contrast, staggered root-to-tip reveal delays.
 */
export function buildExpansionApparition(id: HeroId, k: ApparitionKit) {
  const { add, oval, spike, line, hoop, orbit, polar, blade, setDelay, board } = k;
  const gold = '#ffc238';
  const amber = '#ff8b1f';
  const red = '#e62e2d';
  const white = '#fff6d8';
  const jade = '#22d99a';
  const bamboo = '#4ba82e';
  const aqua = '#28e3e0';
  const violet = '#9a4dff';
  const pink = '#ff5aa6';
  const dark = '#241826';
  const bronze = '#a67628';
  const stone = '#7d8572';

  const box = (color: string, p: V, w: number, h: number, d: number, rx = 0, ry = 0, rz = 0) => {
    const g = new T.BoxGeometry(w, h, d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(...p);
    add(g, color);
  };

  switch (id) {
    case 'ong_ba_bi': {
      // Billowing burlap sack opening with curling rope tendrils + swinging amber lantern
      oval('#785e3c', [-0.28, 1.18, -0.45], 0.72, 0.88, 0.62, 0.14);
      oval('#4a341c', [-0.28, 1.98, -0.45], 0.36, 0.24, 0.34);
      hoop(red, [-0.28, 1.76, -0.45], 0.38, 0.055, pi / 2);
      setDelay(0.08);
      // Swirling dark-amber grab ropes
      orbit(4, (a, i) => {
        blade(
          (t) => [
            0.95 * Math.sin(a + t * 2.4) * (1 - 0.35 * t),
            0.35 + t * 1.5 + 0.2 * Math.sin(t * pi),
            0.95 * Math.cos(a + t * 2.4) * (1 - 0.35 * t),
          ],
          0.085,
          i % 2 ? '#c94a1f' : '#3a2a24',
          amber,
        );
      });
      // Warm hanging lantern orb
      oval('#ff6d14', [0.85, 1.48, 0.4], 0.26, 0.32, 0.26);
      hoop(gold, [0.85, 1.48, 0.4], 0.32, 0.025);
      break;
    }

    case 'so_dua': {
      // Split coconut shell revealing glowing jade leaf core + curved spinning slash ribbons
      for (const s of [-1, 1]) {
        setDelay(s > 0 ? 0.06 : 0);
        oval('#5c3318', [s * 0.56, 1.02, -0.18], 0.46, 0.52, 0.34, s * 0.38);
        oval('#f2e6cf', [s * 0.48, 1.02, -0.14], 0.34, 0.4, 0.24, s * 0.38);
      }
      setDelay(0.1);
      // Rolling impact rings + jade flute & leaves
      hoop('#76c442', [0, 0.92, 0], 1.18, 0.045, 0.45);
      hoop(gold, [0, 0.92, 0], 1.38, 0.028, -0.52);
      spike('#e8c85c', [-0.75, 1.56, 0.35], [0.75, 1.88, 0.35], 0.055, 0.055);
      orbit(6, (a) => {
        const p = polar(a, 1.15, 0.6 + 0.3 * Math.sin(a * 3));
        blade((t) => [p[0] + t * 0.35 * Math.cos(a), p[1] + t * 0.45, p[2] + t * 0.35 * Math.sin(a)], 0.09, bamboo, '#b9f55c');
      });
      break;
    }

    case 'chu_teu': {
      // Water-puppet splash crown + crimson-gold festival fan ring
      orbit(8, (a, i) => {
        const h = 0.85 + 0.45 * (i % 2);
        blade(
          (t) => polar(a + t * 0.5, 0.65 + t * 0.95, 0.12 + Math.sin(t * pi) * h),
          0.14,
          '#0e9aa8',
          '#a6fff6',
        );
      });
      setDelay(0.08);
      hoop(red, [0, 0.62, 0], 1.32, 0.05, pi / 2);
      orbit(6, (a, i) => oval(i % 2 ? red : gold, polar(a, 1.28, 1.15 + 0.22 * Math.sin(a * 2)), 0.16, 0.18, 0.16));
      break;
    }

    case 'banh_chung_banh_giay': {
      // Square green Bánh Chưng + round ivory Bánh Giầy orbiting symmetrically in golden harmony!
      setDelay(0);
      box('#3a8528', [-0.92, 1.18, 0.12], 0.72, 0.72, 0.54, 0.12, 0.28, -0.08);
      box(gold, [-0.92, 1.18, 0.12], 0.76, 0.08, 0.58, 0.12, 0.28, -0.08);
      box(gold, [-0.92, 1.18, 0.12], 0.08, 0.76, 0.58, 0.12, 0.28, -0.08);
      setDelay(0.06);
      oval('#f5eedc', [0.92, 1.18, 0.12], 0.44, 0.36, 0.38);
      oval('#fffaf0', [0.92, 1.24, 0.16], 0.36, 0.26, 0.32);
      setDelay(0.1);
      hoop(gold, [0, 0.38, 0], 1.48, 0.042, pi / 2);
      hoop('#7be054', [0, 1.18, -0.1], 1.26, 0.025, 0.32);
      orbit(8, (a, i) => oval(i % 2 ? gold : '#7be054', polar(a, 1.46, 0.85 + 0.35 * Math.sin(a * 2)), 0.09, 0.09, 0.09));
      break;
    }

    case 'chang_ngoc_may_man': {
      // Lucky square-holed gold coins + emerald 4-leaf clover emblem!
      orbit(6, (a, i) => {
        const p = polar(a, 1.22, 0.72 + 0.48 * Math.sin(a * 2));
        hoop(gold, p, 0.22, 0.052, i * 0.2);
        box(dark, p, 0.11, 0.11, 0.05);
      });
      setDelay(0.08);
      for (let j = 0; j < 4; j++) {
        const a = j * (pi / 2) + pi / 4;
        oval('#52cf46', [Math.cos(a) * 0.38, 2.02 + Math.sin(a) * 0.38, -0.35], 0.28, 0.22, 0.1, a);
      }
      oval(gold, [0, 2.02, -0.28], 0.12, 0.12, 0.08);
      hoop(gold, [0, 0.35, 0], 1.35, 0.032, pi / 2);
      break;
    }

    case 'thang_bom': {
      // Giant sculpted green palm-leaf quạt mo fan + swirling emerald wind blades & gold coins
      setDelay(0);
      oval('#4a7f24', [0, 1.62, -0.58], 1.12, 1.28, 0.14);
      oval('#78bf3f', [0, 1.68, -0.5], 0.9, 1.04, 0.12);
      for (let i = -3; i <= 3; i++) {
        spike('#2e5216', [0, 0.56, -0.45], [i * 0.32, 2.48 - Math.abs(i) * 0.2, -0.42], 0.032, 0.014);
      }
      setDelay(0.08);
      orbit(4, (a, i) => {
        blade(
          (t) => polar(a + t * 2.1, 0.85 + t * 0.85, 0.55 + t * 1.1),
          0.11,
          i % 2 ? '#66c93a' : '#ffcf48',
          white,
        );
      });
      break;
    }

    case 'co_tien_oc': {
      // Golden spiral snail shell floating gracefully + pearl bubbles & healing aqua ring
      for (let j = 0; j < 7; j++) {
        setDelay(j * 0.025);
        const a = j * 0.68;
        const r = 0.68 - j * 0.075;
        oval(
          j % 2 ? '#c47b2c' : '#f5c352',
          [Math.cos(a) * (0.28 - j * 0.035), 1.36 + Math.sin(a) * 0.28, -0.45 - j * 0.06],
          r,
          r * 1.04,
          r * 0.72,
        );
      }
      hoop(gold, [0, 1.36, -0.45], 0.76, 0.04);
      orbit(8, (a, i) => oval(i % 2 ? '#fff4d8' : '#7ef0e4', polar(a, 1.15, 0.45 + 0.2 * i), 0.11, 0.11, 0.11));
      hoop(jade, [0, 0.25, 0], 1.24, 0.03, pi / 2);
      break;
    }

    case 'cay_tre_tram_dot': {
      // Tight ring of segmented green-gold bamboo shoots erupting skyward + fluttering leaves + warm lantern glow!
      orbit(8, (a, i) => {
        const h = 1.65 + (i % 3) * 0.48;
        const base = polar(a, 1.18 + (i % 2) * 0.18, 0.05);
        const top = polar(a + 0.06, 1.18 + (i % 2) * 0.18, h);
        spike(bamboo, base, top, 0.11, 0.085);
        for (let seg = 1; seg <= 3; seg++) {
          const y = (h * seg) / 3.6;
          hoop(gold, [base[0], y, base[2]], 0.125, 0.024, pi / 2);
        }
        blade(
          (t) => [top[0] + t * 0.48 * Math.sin(a + 0.8), top[1] - 0.12 + 0.24 * Math.sin(t * pi), top[2] + t * 0.48 * Math.cos(a + 0.8)],
          0.085,
          '#2d7822',
          '#a6eb46',
        );
      });
      setDelay(0.1);
      hoop('#e6b83a', [0, 0.2, 0], 1.38, 0.042, pi / 2);
      break;
    }

    case 'coc_kien_troi': {
      // Bronze temple bell hovering inside azure storm-cloud rings + angled falling rain + forked bolt
      hoop('#52422a', [0, 1.72, -0.2], 0.44, 0.08, pi / 2);
      oval('#6e5734', [0, 1.88, -0.2], 0.36, 0.4, 0.36);
      hoop(gold, [0, 1.54, -0.2], 0.48, 0.036, pi / 2);
      setDelay(0.06);
      for (const [r, y, c] of [[1.28, 2.38, '#2d72d9'], [1.05, 2.58, '#8ecfff']] as Array<[number, number, string]>) {
        hoop(c, [0, y, -0.15], r, 0.065, pi / 2);
      }
      orbit(10, (a, i) => {
        const p = polar(a, 0.95 + (i % 2) * 0.32, 0.2);
        spike('#52b8ff', [p[0], 2.28, p[2]], [p[0] - 0.18, 0.32, p[2]], 0.034, 0.012);
      });
      break;
    }

    case 'nghe_da': {
      // 4 carved stone temple ward pillars + central spinning golden seal orb + jade barrier ring
      orbit(4, (a) => {
        const p = polar(a + pi / 4, 1.35, 0.05);
        box(stone, [p[0], 0.95, p[2]], 0.34, 1.85, 0.34);
        box(gold, [p[0], 1.88, p[2]], 0.42, 0.14, 0.42);
        box('#558732', [p[0], 0.25, p[2]], 0.42, 0.22, 0.42);
      });
      setDelay(0.08);
      hoop(jade, [0, 0.24, 0], 1.62, 0.055, pi / 2);
      hoop(gold, [0, 1.12, 0], 1.48, 0.038, pi / 2);
      oval('#636b58', [0, 2.24, -0.35], 0.34, 0.34, 0.34);
      hoop(gold, [0, 2.24, -0.35], 0.44, 0.036);
      break;
    }

    case 'ngua_chin_hong_mao': {
      // 9 sweeping low crimson-orange-gold flame manes curving around a fiery gallop ring (NO tall vertical rods!)
      orbit(9, (a, i) => {
        const c1 = i % 3 === 0 ? '#b81614' : i % 3 === 1 ? '#ff4d14' : '#ff9914';
        blade(
          (t) => polar(a + t * 1.45, 0.88 + t * 0.68, 0.18 + Math.sin(t * pi) * (0.68 + (i % 3) * 0.22) + t * 0.25),
          0.16,
          c1,
          gold,
          board ? 7 : 12,
        );
      });
      setDelay(0.08);
      hoop('#ff3d14', [0, 0.2, 0], 1.38, 0.06, pi / 2);
      hoop(gold, [0, 0.34, 0], 1.16, 0.032, pi / 2);
      break;
    }

    case 'ong_but': {
      // Radiant golden lotus halo behind caster + floating blessing jade rings & sparkles
      hoop(gold, [0, 1.88, -0.68], 1.12, 0.058);
      hoop('#d4fff5', [0, 1.88, -0.68], 0.94, 0.032);
      orbit(12, (a, i) => {
        setDelay((i % 3) * 0.03);
        const r = 1.05;
        const p: V = [Math.sin(a) * r, 1.88 + Math.cos(a) * r, -0.66];
        oval(i % 2 ? '#e6fff7' : gold, p, 0.14, 0.36, 0.06, -a);
      });
      setDelay(0.08);
      hoop(jade, [0, 0.26, 0], 1.36, 0.036, pi / 2);
      hoop(gold, [0, 0.68, 0], 1.08, 0.025, pi / 2);
      break;
    }

    case 'than_tai': {
      // Orbiting golden yuanbao ingots + raining square-holed coins + crimson lucky lantern hoops
      orbit(6, (a, i) => {
        const p = polar(a, 1.28, 0.78 + 0.34 * Math.sin(a * 2));
        box(gold, p, 0.44, 0.2, 0.26, 0, -a, 0);
        oval('#fff07c', [p[0], p[1] + 0.14, p[2]], 0.2, 0.13, 0.14);
        if (i % 2 === 0) hoop(red, [p[0], p[1] - 0.36, p[2]], 0.18, 0.032);
      });
      setDelay(0.08);
      hoop(gold, [0, 0.25, 0], 1.44, 0.048, pi / 2);
      hoop(red, [0, 1.85, -0.4], 0.96, 0.042);
      break;
    }

    case 'chu_cuoi': {
      // Iconic banyan tree (Cây Đa) silhouette + glowing crescent golden moon! (ZERO watermelons!)
      setDelay(0);
      spike('#6e482b', [0.3, 0.12, -0.65], [0.65, 1.38, -0.68], 0.2, 0.13);
      spike('#6e482b', [0.58, 1.15, -0.66], [-0.15, 1.72, -0.58], 0.11, 0.06);
      spike('#6e482b', [0.62, 1.22, -0.68], [1.18, 1.76, -0.62], 0.1, 0.05);
      setDelay(0.06);
      for (const [cx, cy, cz, r, c] of [
        [0.45, 2.02, -0.62, 0.54, '#2d7d3a'],
        [-0.18, 1.88, -0.56, 0.46, '#3ea84d'],
        [1.12, 1.88, -0.58, 0.44, '#3ea84d'],
        [0.42, 2.38, -0.54, 0.38, '#7de084'],
      ] as Array<[number, number, number, number, string]>) {
        oval(c, [cx, cy, cz], r * 1.15, r * 0.78, r * 0.85);
      }
      // Glowing golden moon behind canopy
      setDelay(0.1);
      hoop('#ffe073', [-0.72, 2.34, -0.95], 0.48, 0.085);
      oval('#fff4b8', [-0.72, 2.34, -0.98], 0.38, 0.38, 0.12);
      hoop('#8fffb8', [0, 0.22, 0], 1.5, 0.036, pi / 2);
      break;
    }

    case 'ong_to_ba_nguyet': {
      // Twin slender intertwined crimson silk threads rising to a seamless parametric heart knot!
      for (const s of [-1, 1]) {
        blade(
          (t) => [
            s * (1.28 * Math.sin(t * pi) + 0.16 * Math.sin(t * 3 * pi)),
            0.3 + t * 1.98,
            Math.cos(t * tau) * 0.72,
          ],
          0.072,
          '#c71f46',
          '#ff9ec2',
          board ? 16 : 30,
        );
      }
      setDelay(0.08);
      // Seamless parametric heart ring + inner luminous rose core (no flat circle seam)
      const heartPts = (scale: number, z: number) =>
        Array.from({ length: 29 }, (_, i) => {
          const a = (i / 28) * tau;
          const hx = 16 * Math.pow(Math.sin(a), 3);
          const hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
          return [hx * scale, 2.34 + hy * scale, z] as V;
        });
      line('#ff2e63', 0.055, ...heartPts(0.032, -0.35));
      line('#ffc2d6', 0.024, ...heartPts(0.022, -0.33));
      hoop(gold, [0, 2.34, -0.4], 0.62, 0.024);
      hoop(pink, [0, 0.28, 0], 1.38, 0.032, pi / 2);
      break;
    }

    case 'ca_chep_hoa_rong': {
      // Ornate carved jade-gold Dragon Gate (Vũ Môn) + leaping golden koi arc!
      setDelay(0);
      for (const s of [-1, 1]) {
        box('#1c6b64', [s * 0.96, 1.05, -0.58], 0.28, 2.05, 0.28);
        box(gold, [s * 0.96, 2.08, -0.58], 0.4, 0.14, 0.4);
      }
      box('#a82424', [0, 2.24, -0.58], 2.52, 0.26, 0.36);
      box(gold, [0, 2.44, -0.58], 2.74, 0.12, 0.42);
      // Leaping golden-cyan dragon-carp arc through the gate
      setDelay(0.08);
      blade(
        (t) => [
          -1.08 + t * 2.16,
          0.45 + Math.sin(t * pi) * 1.65,
          0.35 - Math.sin(t * pi) * 0.72,
        ],
        0.19,
        '#f09412',
        '#45fff2',
        board ? 16 : 24,
      );
      hoop(aqua, [0, 0.24, 0], 1.46, 0.044, pi / 2);
      break;
    }

    case 'chim_than_an_khe': {
      // Emerald-gold sweeping wings hovering above a giant embroidered golden Túi Ba Gang pouch!
      for (const s of [-1, 1]) {
        for (let j = 0; j < 6; j++) {
          setDelay(j * 0.02);
          const tip: V = [s * (1.72 - j * 0.12), 2.58 - j * 0.16, -0.56];
          spike(j % 2 ? gold : '#1c9c6b', [s * 0.18, 1.92 - j * 0.03, -0.45], tip, 0.095, 0.02);
        }
      }
      setDelay(0.08);
      // Golden Túi Ba Gang pouch
      oval('#d9981e', [0, 1.05, 0.25], 0.42, 0.44, 0.34);
      hoop(red, [0, 1.38, 0.25], 0.22, 0.042, pi / 2);
      orbit(6, (a) => oval(gold, polar(a, 1.36, 0.65 + 0.25 * Math.sin(a * 3)), 0.12, 0.12, 0.08));
      break;
    }

    case 'ma_da': {
      // Swirling spectral dark-teal river vortex + grasping ribbon tendrils + glowing cyan lotus wisps
      orbit(6, (a, i) => {
        blade(
          (t) => polar(a + t * 3.1, 1.45 - t * 0.72, 0.12 + t * 1.95),
          0.14,
          i % 2 ? '#0e5266' : '#1b8a99',
          '#8cfcf4',
          board ? 10 : 18,
        );
      });
      setDelay(0.08);
      hoop('#45e6f5', [0, 0.2, 0], 1.54, 0.055, pi / 2);
      orbit(5, (a) => oval('#9efcf5', polar(a, 1.18, 1.25 + 0.28 * Math.sin(a * 2)), 0.11, 0.16, 0.11));
      break;
    }

    case 'ga_chin_cua': {
      // 9 radiating curved ivory-gold spurs spinning in a fierce crimson slash ring!
      orbit(9, (a, i) => {
        const inner = polar(a, 0.68, 0.92 + 0.06 * Math.sin(i * 3));
        const tip = polar(a + 0.36, 1.66, 1.18 + 0.12 * Math.cos(i * 2));
        spike(i % 2 ? '#fff4d4' : gold, inner, tip, 0.095, 0.01);
      });
      setDelay(0.08);
      hoop(red, [0, 0.95, 0], 1.48, 0.058, pi / 2);
      hoop('#22d9c9', [0, 0.42, 0], 1.24, 0.036, pi / 2);
      break;
    }

    case 'chuc_nu': {
      // Arching starlit Cầu Ô Thước (Magpie Bridge) spanning two rose clouds + flanking stars!
      blade(
        (t) => [-1.65 + t * 3.3, 0.72 + Math.sin(t * pi) * 1.42, -0.45],
        0.26,
        '#f25cb4',
        '#9ee8ff',
        board ? 16 : 28,
      );
      setDelay(0.06);
      line(gold, 0.035, ...Array.from({ length: 11 }, (_, i) => {
        const t = i / 10;
        return [-1.65 + t * 3.3, 0.72 + Math.sin(t * pi) * 1.42, -0.35] as V;
      }));
      for (const s of [-1, 1]) {
        oval('#c7d9ff', [s * 1.58, 0.72, -0.46], 0.34, 0.2, 0.24);
        oval('#ffe0f2', [s * 1.38, 0.88, -0.36], 0.22, 0.16, 0.18);
        oval('#9be2ff', [s * 1.76, 0.82, -0.38], 0.2, 0.14, 0.16);
      }
      orbit(7, (a, i) => {
        const p = polar(a, 1.25, 2.0 + 0.3 * Math.sin(i * 2));
        oval('#fff28a', p, 0.09, 0.15, 0.09);
      });
      break;
    }

    case 'phap_van': {
      // Layered azure-ivory monsoon cloud bank + slanted curtain of falling azure rain + jade mist
      for (const [cx, cy, cz, rx, c] of [
        [0, 2.38, -0.42, 0.92, '#2d7ad9'],
        [-0.78, 2.22, -0.34, 0.64, '#5fb8ff'],
        [0.78, 2.22, -0.34, 0.64, '#5fb8ff'],
        [0, 2.66, -0.3, 0.56, '#d9f8ff'],
      ] as Array<[number, number, number, number, string]>) {
        oval(c, [cx, cy, cz], rx, rx * 0.52, rx * 0.62);
      }
      setDelay(0.06);
      orbit(12, (a) => {
        const p = polar(a, 1.25, 0.1);
        spike('#52c4ff', [p[0], 2.15, p[2]], [p[0] - 0.24, 0.18, p[2]], 0.028, 0.012);
      });
      hoop(aqua, [0, 0.22, 0], 1.72, 0.048, pi / 2);
      break;
    }

    case 'phap_loi': {
      // Celestial arch of 5 sculpted thunder barrel drums (trống sấm) + crisp jagged forked violet-white lightning!
      hoop(gold, [0, 1.82, -0.68], 1.32, 0.048);
      for (let j = 0; j < 5; j++) {
        setDelay(j * 0.022);
        const a = (j / 4) * pi;
        const dx = Math.cos(a) * 1.32;
        const dy = 1.82 + Math.sin(a) * 0.98;
        // Barrel shell + twin gold rim hoops + luminous drumskin sigil
        spike('#5c1f8a', [dx, dy, -0.84], [dx, dy, -0.52], 0.27, 0.27);
        oval('#f0e0ff', [dx, dy, -0.51], 0.22, 0.22, 0.04);
        hoop(gold, [dx, dy, -0.51], 0.27, 0.03);
        hoop('#a855ff', [dx, dy, -0.49], 0.14, 0.018);
      }
      setDelay(0.07);
      // Crashing 7-segment jagged stepped lightning bolts with secondary side forks (MengTo rule)
      for (const s of [-1, 1]) {
        const bolt: V[] = [
          [s * 1.18, 2.66, -0.32],
          [s * 0.86, 2.26, -0.1],
          [s * 1.14, 1.96, 0.06],
          [s * 0.72, 1.48, -0.08],
          [s * 1.02, 1.14, 0.12],
          [s * 0.64, 0.66, 0.02],
          [s * 0.82, 0.22, 0.18],
        ];
        const fork: V[] = [
          [s * 1.14, 1.96, 0.06],
          [s * 1.48, 1.66, 0.18],
          [s * 1.36, 1.24, 0.24],
        ];
        // Outer saturated violet halo + thin white-hot core + side fork
        for (let i = 0; i < bolt.length - 1; i++) {
          spike('#9a4dff', bolt[i], bolt[i + 1], 0.056, 0.038);
          spike('#ffffff', bolt[i], bolt[i + 1], 0.018, 0.012);
        }
        for (let i = 0; i < fork.length - 1; i++) {
          spike('#b57aff', fork[i], fork[i + 1], 0.032, 0.012);
          spike('#ffffff', fork[i], fork[i + 1], 0.011, 0.005);
        }
      }
      hoop('#b266ff', [0, 0.22, 0], 1.65, 0.048, pi / 2);
      break;
    }

    case 'ho_phap': {
      // Ornate crimson-gold temple guardian gate arch (cổng chùa) + heavy bronze shield seals
      for (const s of [-1, 1]) {
        box('#a81f24', [s * 1.12, 1.12, -0.58], 0.3, 2.18, 0.3);
        box(gold, [s * 1.12, 0.22, -0.58], 0.44, 0.24, 0.44);
        hoop(gold, [s * 1.24, 1.18, 0.48], 0.48, 0.055, 0.25);
      }
      box('#b82424', [0, 2.26, -0.58], 2.86, 0.32, 0.44);
      box(gold, [0, 2.52, -0.58], 3.12, 0.16, 0.5);
      box(gold, [0, 2.02, -0.34], 0.92, 0.42, 0.12);
      setDelay(0.08);
      hoop(red, [0, 0.24, 0], 1.68, 0.056, pi / 2);
      hoop(gold, [0, 0.58, 0], 1.48, 0.032, pi / 2);
      break;
    }

    case 'trau_vang_ho_tay': {
      // Twin massive curved golden-bronze horns framing surging West Lake waves & bronze temple bell!
      for (const s of [-1, 1]) {
        const pts: V[] = [
          [s * 0.42, 1.56, -0.45],
          [s * 1.05, 1.72, -0.48],
          [s * 1.54, 2.18, -0.38],
          [s * 1.38, 2.74, -0.22],
          [s * 0.92, 2.94, -0.14],
        ];
        const rs = [0.16, 0.135, 0.11, 0.075, 0.018];
        for (let i = 0; i < pts.length - 1; i++) {
          spike(i % 2 ? '#8f6c36' : '#523e22', pts[i], pts[i + 1], rs[i], rs[i + 1]);
        }
      }
      setDelay(0.06);
      // Golden surging lake wave bands around feet
      orbit(6, (a, i) => {
        blade(
          (t) => polar(a + t * 1.55, 0.96 + t * 0.72, 0.14 + Math.sin(t * pi) * 0.88),
          0.18,
          i % 2 ? '#0e8ea8' : '#e6a81c',
          '#fff094',
        );
      });
      hoop(gold, [0, 0.24, 0], 1.58, 0.05, pi / 2);
      break;
    }

    case 'hon_truong_ba': {
      // Intertwined violet & cyan spirit yin-yang halo + orbiting floating soul/chess tablets!
      hoop(violet, [0, 1.56, -0.48], 1.18, 0.055);
      hoop(aqua, [0, 1.56, -0.48], 0.86, 0.038, 0.55);
      orbit(6, (a, i) => {
        setDelay(i * 0.03);
        const p = polar(a, 1.36, 0.92 + 0.45 * Math.sin(a * 2));
        box(i % 2 ? '#3a2264' : '#186b70', p, 0.28, 0.44, 0.08, 0, -a, 0);
        hoop(i % 2 ? '#8cfcf2' : '#d2a8ff', p, 0.22, 0.024);
      });
      break;
    }

    case 'bach_ke_tinh': {
      // Radiant golden dawn sunburst rays + arching white rooster tail plumes + sonic shock rings!
      orbit(12, (a, i) => {
        setDelay((i % 3) * 0.025);
        const p1 = polar(a, 0.78, 1.52);
        const p2 = polar(a, 1.78 + (i % 2) * 0.36, 1.52);
        spike(i % 2 ? gold : '#ff9922', [p1[0], p1[1], -0.68], [p2[0], p2[1], -0.68], 0.085, 0.01);
      });
      setDelay(0.08);
      for (const s of [-1, 1]) {
        blade(
          (t) => [s * (0.4 + t * 1.15), 0.75 + Math.sin(t * pi) * 1.65, -0.45],
          0.14,
          '#f2ebd9',
          gold,
        );
      }
      hoop('#ffe073', [0, 0.32, 0], 1.52, 0.048, pi / 2);
      hoop(white, [0, 0.85, 0], 1.32, 0.03, pi / 2);
      break;
    }

    case 'chim_lac': {
      // Majestic colossal Dong Son bronze drum sun-star ring + soaring bronze-gold Lac bird silhouette!
      hoop(bronze, [0, 1.98, -0.82], 1.36, 0.09);
      hoop(gold, [0, 1.98, -0.82], 1.2, 0.04);
      hoop(gold, [0, 1.98, -0.82], 0.42, 0.05);
      orbit(14, (a) => {
        spike(
          '#ffe066',
          [Math.cos(a) * 0.42, 1.98 + Math.sin(a) * 0.42, -0.82],
          [Math.cos(a) * 1.05, 1.98 + Math.sin(a) * 1.05, -0.82],
          0.068,
          0.012,
        );
      });
      // Sweeping stylized Lac bird wings flanking the sun disc
      setDelay(0.08);
      for (const s of [-1, 1]) {
        blade(
          (t) => [s * (0.35 + t * 1.92), 1.82 + Math.sin(t * pi) * 0.56, -0.52],
          0.22,
          '#a66a1c',
          '#ffeb78',
          board ? 10 : 18,
        );
      }
      hoop(gold, [0, 0.25, 0], 1.72, 0.045, pi / 2);
      break;
    }

    case 'diem_vuong': {
      // Colossal upright Sổ Sinh Tử (Book of Life & Death) + obsidian-crimson judgment seal rings! (ZERO sea dragon!)
      setDelay(0);
      // Giant floating imperial judgment ledger behind & above Diêm Vương
      box('#2b1512', [0, 1.92, -0.78], 1.56, 1.98, 0.24);
      box(gold, [0, 1.92, -0.72], 1.36, 1.74, 0.26);
      box('#1c1016', [0, 1.92, -0.66], 1.16, 1.52, 0.28);
      // Crimson judgment seal ring glowing on the book cover
      hoop('#e62e3d', [0, 1.92, -0.48], 0.42, 0.055);
      oval(gold, [0, 1.92, -0.47], 0.16, 0.16, 0.08);
      setDelay(0.08);
      // Stepped imperial seal rings & obsidian judgment blades orbiting base
      hoop('#d92b3a', [0, 0.24, 0], 1.74, 0.058, pi / 2);
      hoop(gold, [0, 0.46, 0], 1.52, 0.036, pi / 2);
      orbit(6, (a, i) => {
        const p = polar(a, 1.48, 0.35);
        spike(i % 2 ? '#e62e3d' : gold, p, [p[0] * 0.92, 1.45 + (i % 2) * 0.35, p[2] * 0.92], 0.09, 0.014);
      });
      break;
    }

    case 'ky_lan': {
      // Emerald-jade auspicious cloud crown integrated with a golden spire crest + layered volumetric clouds!
      hoop(jade, [0, 1.56, -0.62], 1.12, 0.056);
      hoop(gold, [0, 1.56, -0.62], 1.26, 0.03);
      // Integrated golden royal crest seated flush onto the top of the halo ring (zero gap)
      oval(gold, [0, 2.66, -0.62], 0.24, 0.14, 0.14);
      spike(gold, [0, 2.64, -0.62], [0, 3.04, -0.56], 0.12, 0.015);
      for (const s of [-1, 1]) {
        spike('#52f5be', [s * 0.16, 2.64, -0.62], [s * 0.42, 2.86, -0.58], 0.08, 0.012);
      }
      setDelay(0.06);
      // Graceful jade-gold auspicious cloud wisps curling around the pedestal
      orbit(2, (a) => {
        blade(
          (t) => polar(a + t * 2.1, 1.32 + 0.14 * Math.sin(t * pi), 0.34 + t * 1.45),
          0.11,
          '#0fa878',
          '#ffe073',
          board ? 12 : 20,
        );
      });
      // Sculpted volumetric 3-puff cloud clusters (not flat discs!)
      for (const s of [-1, 1]) {
        oval('#24d69c', [s * 1.24, 0.86, -0.45], 0.28, 0.22, 0.24);
        oval('#6effcf', [s * 1.48, 0.78, -0.38], 0.2, 0.17, 0.18);
        oval('#ffe27d', [s * 1.06, 0.74, -0.36], 0.18, 0.15, 0.16);
      }
      hoop('#22d99a', [0, 0.24, 0], 1.62, 0.048, pi / 2);
      break;
    }

    case 'than_tru_troi': {
      // Carved stone Sky Pillar (Cột Chống Trời) proportioned cleanly inside viewport + bronze cloud rings!
      setDelay(0);
      spike('#7e7a68', [0, 0.12, -0.82], [0, 2.38, -0.82], 0.38, 0.31);
      box('#5e5a4b', [0, 2.48, -0.82], 1.02, 0.24, 0.88);
      box(gold, [0, 2.62, -0.82], 0.82, 0.08, 0.68);
      box('#5e5a4b', [0, 0.22, -0.82], 1.08, 0.26, 0.94);
      for (const y of [0.76, 1.32, 1.88, 2.28]) {
        hoop(gold, [0, y, -0.82], 0.38, 0.044, pi / 2);
      }
      setDelay(0.06);
      // Swirling sky-support bronze cloud rings & radial jade shock ring
      hoop('#7ed9b2', [0, 0.25, 0], 1.78, 0.058, pi / 2);
      hoop(gold, [0, 2.36, -0.82], 1.18, 0.046, pi / 2);
      hoop('#d4ffe8', [0, 1.38, -0.82], 1.08, 0.034, pi / 2);
      orbit(8, (a, i) => {
        const p = polar(a, 1.48, 0.2);
        spike(i % 2 ? '#8a8572' : '#58c99a', p, [p[0] * 1.06, 0.86 + (i % 3) * 0.2, p[2] * 1.06], 0.13, 0.018);
      });
      break;
    }

    case 'doc_cuoc': {
      // Nhất Thể Song Thân: split totem echoing Độc Cước's left/right halves!
      // Glowing vertical golden seam dividing Sơn (left) and Thủy (right)
      setDelay(0);
      spike(gold, [0, 0.14, -0.58], [0, 2.52, -0.58], 0.055, 0.025);
      line('#fff6cc', 0.022, [0, 0.16, -0.52], [0, 1.32, -0.5], [0, 2.48, -0.52]);

      // LEFT HALF — SƠN (Trụ Bờ): terraced crimson-stone peaks + floating stone hammer silhouette + warm amber ring
      setDelay(0.03);
      spike('#7a523e', [-0.72, 0.12, -0.78], [-0.42, 2.28, -0.78], 0.42, 0.045);
      spike('#b5422c', [-1.24, 0.12, -0.72], [-0.94, 1.68, -0.72], 0.34, 0.038);
      spike('#d9843b', [-0.36, 0.12, -0.68], [-0.18, 1.44, -0.68], 0.24, 0.028);
      // Floating earth-hammer crest on mountain side
      setDelay(0.07);
      spike('#8a5a32', [-1.05, 1.48, -0.45], [-0.52, 2.15, -0.42], 0.045, 0.045);
      box('#7a6a5c', [-0.48, 2.18, -0.42], 0.42, 0.28, 0.24, 0, 0, 0.52);
      hoop(gold, [-0.48, 2.18, -0.42], 0.22, 0.028, 0.52);
      // Ground arc left (terracotta gold)
      blade(
        (t) => [-Math.sin(t * pi) * 1.56, 0.24 + Math.sin(t * pi) * 0.18, Math.cos(t * pi) * 1.56],
        0.13,
        '#c0392b',
        '#ffc252',
        board ? 12 : 20,
      );

      // RIGHT HALF — THỦY (Lướt Bè): curling turquoise-jade wave blades + bamboo-raft oar + cyan foam arc
      setDelay(0.03);
      blade(
        (t) => [
          0.22 + t * 1.28,
          0.26 + Math.sin(t * pi * 0.85) * 1.92,
          -0.68 + Math.sin(t * pi) * 0.28,
        ],
        0.24,
        '#146b82',
        '#7ef7eb',
        board ? 14 : 24,
      );
      blade(
        (t) => [
          0.42 + t * 1.05,
          0.18 + Math.sin(t * pi * 0.9) * 1.28,
          -0.5 + Math.sin(t * pi) * 0.24,
        ],
        0.18,
        '#1d9db8',
        '#d9fffc',
        board ? 12 : 20,
      );
      // Floating carved oar silhouette on wave side
      setDelay(0.07);
      spike('#8f683c', [1.14, 1.02, -0.42], [0.46, 2.26, -0.38], 0.038, 0.038);
      box('#2fbfae', [1.2, 0.88, -0.42], 0.22, 0.52, 0.055, 0, 0.2, 0.5);
      // Ground arc right (jade aqua)
      blade(
        (t) => [Math.sin(t * pi) * 1.56, 0.24 + Math.sin(t * pi) * 0.18, Math.cos(t * pi) * 1.56],
        0.13,
        '#147a94',
        '#7ef7eb',
        board ? 12 : 20,
      );
      // Shared golden seal halo linking both halves at top
      hoop(gold, [0, 1.56, -0.68], 1.18, 0.034);
      break;
    }

    default:
      break;
  }
}
