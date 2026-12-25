import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import type { HeroModelProps } from './types';
import type { HeroId } from '../../data/heroes';
import { attackPhase, CAST_SECONDS, castPhase, PREVIEW_CAST } from '../../engine/actionTime';

// Angles in degrees. Rest = torso turn, incline, free elbow, weapon lift, wrist roll.
// Gait = cycles/s, half stride, knee lift, side sway, stance width.
// Stroke = wind-up turn, finish turn, bow, arm lift, sweep, wrist snap, free arm, sink.
type Rest = [number, number, number, number, number];
type Stroke = [number, number, number, number, number, number, number, number];
type Human = Exclude<
  HeroId, 'ong_ba_bi' | 'so_dua' | 'chu_teu' | 'banh_chung_banh_giay' | 'chang_ngoc_may_man' | 'thang_bom' | 'co_tien_oc' | 'cay_tre_tram_dot' | 'coc_kien_troi' | 'phap_van' | 'nghe_da' | 'ngua_chin_hong_mao' | 'ong_but' | 'than_tai' | 'chu_cuoi' | 'ong_to_ba_nguyet' | 'ca_chep_hoa_rong' | 'chim_than_an_khe' | 'ma_da' | 'ga_chin_cua' | 'chuc_nu' | 'phap_loi' | 'ho_phap' | 'trau_vang_ho_tay' | 'hon_truong_ba' | 'bach_ke_tinh' | 'chim_lac' | 'diem_vuong' | 'ky_lan' | 'than_tru_troi' | 
  'dai_bang' | 'ho_tinh' | 'chan_tinh' | 'ca_ong' | 'kim_quy' | 'ngu_tinh' | 'thuong_luong'
>;
export const style: Record<Human, [Rest, Rest, Stroke, Stroke]> = {
  son_tinh: [
    [-19, 5, 16, 11, -13],
    [1.38, 1.68, 0.84, 0.22, 2.12],
    [-36, 12, 13, 82, 38, 66, 38, 1.06],
    [-25, 35, 39, 132, 19, 118, 71, 1.85],
  ],
  thuy_tinh: [
    [-26, -4, 4, 15, -3],
    [1.19, 1.44, 0.32, 0.11, 1.79],
    [-26, 30, 14, 16, -9, 0, 8, 0.43],
    [36, -41, -18, 87, 31, 0, 69, 0.83],
  ],
  thach_sanh: [
    [-28, 9, 33, 21, 6],
    [1.78, 1.88, 0.98, 0.24, 2.03],
    [-49, 57, 8, 32, 62, 41, 17, 0.87],
    [38, -66, 24, 98, -36, 96, 56, 1.03],
  ],
  da_trang: [
    [16, 17, 9, -9, 17],
    [1.96, 0.84, 0.39, 0.17, 1.33],
    [19, -30, 23, 6, 23, 45, 27, 0.8],
    [-17, 39, -12, 28, 4, -42, 32, 1.21],
  ],
  tam: [
    [14, 3, 23, 7, -7],
    [1.73, 1.03, 0.58, 0.18, 1.25],
    [-14, 19, 7, 24, -9, -16, 57, 0.24],
    [31, -37, -15, 16, 58, -21, 103, 0.73],
  ],
  tao_quan: [
    [-6, -5, 48, 18, 15],
    [1.5, 1.19, 0.57, 0.33, 1.86],
    [-16, 25, 11, 25, 15, 34, 43, 0.38],
    [-30, 26, 24, 104, 44, 79, 84, 1.17],
  ],
  tho_dia: [
    [21, -8, 35, 6, -18],
    [1.86, 0.94, 0.51, 0.4, 2.15],
    [29, -36, 7, 11, 45, 28, 19, 0.59],
    [48, -51, 17, 43, 72, 54, 45, 1.42],
  ],
  au_co: [
    [0, -6, 13, 12, 4],
    [1.03, 1.27, 0.29, 0.1, 1.4],
    [-19, 18, 6, 12, 18, -11, 53, 0.14],
    [3, -8, -21, 74, 57, -27, 88, 0.38],
  ],
  lac_long_quan: [
    [-25, 1, 21, 28, -16],
    [1.31, 1.96, 0.72, 0.18, 2.18],
    [-34, 46, 9, 36, 57, 48, 32, 0.54],
    [-63, 76, 29, 99, 76, 83, 64, 1.26],
  ],
  mai_an_tiem: [
    [-17, 7, 12, 11, 3],
    [1.86, 1.63, 0.88, 0.21, 1.69],
    [-13, 16, 6, 21, 12, 8, 18, 0.41],
    [41, -48, 31, 86, 25, 57, 102, 1.12],
  ],
  my_chau: [
    [22, 5, 37, 17, -9],
    [1.72, 0.89, 0.46, 0.14, 1.09],
    [18, -21, 6, 29, 29, 4, 14, 0.19],
    [39, -42, -8, 76, 49, -47, 64, 0.42],
  ],
  trong_thuy: [
    [-35, 6, 24, 21, -25],
    [1.61, 1.69, 0.73, 0.12, 1.64],
    [-26, 34, 16, 12, -23, 67, 6, 0.57],
    [57, -72, 17, 69, -46, 115, 35, 1.18],
  ],
  chu_dong_tu: [
    [9, 8, 11, 12, 13],
    [1.55, 1.73, 0.9, 0.28, 1.71],
    [-20, 28, 16, 33, 17, 67, 30, 0.64],
    [26, -38, 26, 94, 7, 98, 71, 1.49],
  ],
  tien_dung: [
    [24, -3, 25, 19, -4],
    [1.25, 1.26, 0.43, 0.19, 1.38],
    [21, -29, 8, 18, 49, 12, 17, 0.28],
    [58, -76, -11, 57, 85, -36, 83, 0.58],
  ],
  tinh_ve: [
    [-14, 12, 31, 37, 4],
    [2.1, 1.34, 1.14, 0.23, 1.47],
    [-31, 43, 22, 67, 21, 43, 45, 0.61],
    [-54, 66, 34, 124, 37, 87, 79, 1.16],
  ],
  an_duong_vuong: [
    [-33, -2, 31, 29, -12],
    [1.14, 1.4, 0.5, 0.13, 1.97],
    [-8, 14, -6, 22, 4, 11, 39, 0.34],
    [-22, 19, -13, 51, 9, 22, 62, 1.06],
  ],
  cao_lo: [
    [-17, 11, 26, 3, 9],
    [1.46, 1.51, 0.8, 0.31, 2.32],
    [-25, 29, 19, 66, 14, 76, 38, 0.81],
    [19, -26, 37, 127, -8, 121, 31, 1.66],
  ],
  ha_ba: [
    [27, 14, 6, 14, -23],
    [1.59, 1.32, 0.36, 0.32, 1.58],
    [38, -29, 13, 24, -36, 42, 24, 0.62],
    [-35, 58, 32, 36, 64, 68, 72, 1.58],
  ],
  mau_thoai: [
    [-11, -7, 18, 11, 7],
    [1.09, 1.3, 0.34, 0.2, 1.21],
    [19, -14, 11, 21, -14, 36, 39, 0.31],
    [41, -31, 16, 46, 26, 94, 70, 0.63],
  ],
  thanh_giong: [
    [-9, 13, 23, 21, 1],
    [1.81, 1.86, 0.81, 0.13, 2],
    [-19, 37, 21, 32, 7, 81, 9, 0.4],
    [-43, 49, 32, 119, 49, 123, 34, 0.7],
  ],
  mau_thuong_ngan: [
    [-31, 8, 11, 5, 0],
    [1.92, 1.79, 0.92, 0.16, 1.87],
    [-29, 16, 11, 17, 22, 13, 23, 0.71],
    [-51, 29, -16, 37, 46, 7, 29, 1.32],
  ],
  long_vuong: [
    [12, -9, 12, 17, 15],
    [1.08, 1.49, 0.38, 0.15, 1.93],
    [17, -31, 9, 29, 15, 41, 36, 0.49],
    [-24, 31, -24, 91, 33, -28, 109, 0.81],
  ],
  mau_thuong_thien: [
    [-15, -8, 34, 25, 11],
    [1.16, 1.25, 0.41, 0.09, 1.51],
    [-30, 34, 11, 34, 48, 31, 24, 0.33],
    [51, -68, 15, 117, 73, 66, 95, 0.93],
  ],
  lieu_hanh: [
    [28, -5, 46, 9, -24],
    [1.22, 1.1, 0.47, 0.23, 1.19],
    [14, -21, 5, 9, -14, -9, 49, 0.2],
    [36, -32, -14, 37, -29, -38, 81, 0.5],
  ],
};
export type Motion = { move: number; cycle: number; hit: number; fall: number };
export function useMotion(
  props: HeroModelProps & { preview?: boolean; scrub?: number; heroId: HeroId },
  pose: (time: number, mode: string, p: number, flash: boolean, draw?: number, m?: Motion) => void,
) {
  const m = useMemo(
    () => ({
      move: 0,
      cycle: 0,
      hit: 0,
      fall: 0,
      age: 0,
      state: '',
      time: props.preview || props.heroId === 'thanh_giong' ? 0 : Math.random() * 4,
    }),
    [props.heroId, props.preview],
  );
  useFrame((_, delta) => {
    const dt = Math.min(0.08, Math.max(0, delta)),
      u = props.live;
    let state = props.animState,
      phase = props.phaseOffset;
    if (u) {
      state = !u.alive
        ? 'death'
        : u.stunTimer > 0
          ? 'stun'
          : u.castAnim > 0 || u.isDashing
            ? 'cast'
            : u.attackAnim > 0
              ? 'attack'
              : Math.abs(u.x - u.targetX) + Math.abs(u.z - u.targetZ) > 0.09
                ? 'walk'
                : u.hitFlash > 0
                  ? 'hit'
                  : 'idle';
      phase =
        state === 'cast'
          ? u.castAnim > 0
            ? 1 - u.castAnim / CAST_SECONDS
            : 1
          : state === 'attack'
            ? attackPhase(u.attackAnim)
            : undefined;
    }
    if (m.state !== state) {
      m.state = state;
      m.age = 0;
    }
    const locked = props.scrub ?? props.castClock?.time;
    m.age = locked ?? m.age + dt;
    m.time = locked ?? m.time + dt;
    const a = locked !== undefined ? 1 : 1 - Math.exp(-dt * 18);
    m.move += ((state === 'walk' ? 1 : 0) - m.move) * a;
    m.hit += ((state === 'hit' ? 1 : 0) - m.hit) * a;
    m.fall += ((state === 'death' ? 1 : 0) - m.fall) * (locked !== undefined ? 1 : 1 - Math.exp(-dt * 8));
    m.cycle = locked ?? m.cycle + dt * (0.58 + 0.42 * m.move) * (props.strideRate ?? 1);
    const period = state === 'attack' ? 0.94 : 2.4;
    const p =
      state === 'cast'
        ? castPhase(props.heroId, (phase ?? (m.age % period) / PREVIEW_CAST) * CAST_SECONDS)
        : (phase ?? Math.min(1, (m.age % period) / 0.69));
    pose(m.time, state, p, !!props.isFlashing, props.castClock?.draw, m);
  });
}
