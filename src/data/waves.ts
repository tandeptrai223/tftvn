import type { HeroId } from './heroes';

export interface WaveUnitPlacement {
  heroId: HeroId;
  star: 1 | 2 | 3;
  row: number; // Enemy side: 0 (back) .. 3 (front)
  col: number; // 0 .. 6
}

export interface WaveDef {
  round: number;
  title: string;
  subtitle: string;
  rewardGold: number;
  enemies: WaveUnitPlacement[];
}

export const WAVES: WaveDef[] = [
  {
    round: 1,
    title: 'Vòng 1 · Sóng Nhẹ Cửa Biển',
    subtitle: 'Làm quen kéo thả & chiêu Kim Quy – Dã Tràng',
    rewardGold: 4,
    enemies: [
      { heroId: 'da_trang', star: 1, row: 3, col: 2 },
      { heroId: 'kim_quy', star: 1, row: 3, col: 4 },
    ],
  },
  {
    round: 2,
    title: 'Vòng 2 · Bờ Cát Khởi Nguồn',
    subtitle: 'Lạc Long Quân lướt vào hàng giữa',
    rewardGold: 5,
    enemies: [
      { heroId: 'kim_quy', star: 1, row: 3, col: 3 },
      { heroId: 'lac_long_quan', star: 1, row: 2, col: 4 },
      { heroId: 'da_trang', star: 1, row: 3, col: 1 },
    ],
  },
  {
    round: 3,
    title: 'Vòng 3 · Trọng Thủy Phá Khiên',
    subtitle: 'Thử đối phó đòn chẻ khiên của Cổ Loa',
    rewardGold: 6,
    enemies: [
      { heroId: 'trong_thuy', star: 2, row: 3, col: 2 },
      { heroId: 'kim_quy', star: 1, row: 3, col: 4 },
      { heroId: 'au_co', star: 1, row: 0, col: 3 },
    ],
  },
  {
    round: 4,
    title: 'Vòng 4 · Đá Rơi Lấp Biển',
    subtitle: 'Tinh Vệ tích đá sau hàng chắn',
    rewardGold: 7,
    enemies: [
      { heroId: 'kim_quy', star: 2, row: 3, col: 2 },
      { heroId: 'da_trang', star: 2, row: 3, col: 4 },
      { heroId: 'tinh_ve', star: 1, row: 0, col: 5 },
      { heroId: 'au_co', star: 1, row: 0, col: 1 },
    ],
  },
  {
    round: 5,
    title: 'Vòng 5 · Lễ Nghinh Ông',
    subtitle: 'Cá Ông lướt cứu đồng minh thấp máu',
    rewardGold: 8,
    enemies: [
      { heroId: 'ca_ong', star: 1, row: 3, col: 3 },
      { heroId: 'lac_long_quan', star: 2, row: 2, col: 1 },
      { heroId: 'trong_thuy', star: 2, row: 3, col: 5 },
      { heroId: 'tinh_ve', star: 2, row: 0, col: 3 },
      { heroId: 'au_co', star: 1, row: 0, col: 1 },
    ],
  },
  {
    round: 6,
    title: 'Vòng 6 · Ngựa Sắt Phun Lửa',
    subtitle: 'Thánh Gióng lao xuyên hàng sau',
    rewardGold: 9,
    enemies: [
      { heroId: 'thanh_giong', star: 1, row: 2, col: 1 },
      { heroId: 'kim_quy', star: 2, row: 3, col: 3 },
      { heroId: 'ca_ong', star: 1, row: 3, col: 5 },
      { heroId: 'tinh_ve', star: 2, row: 0, col: 4 },
      { heroId: 'lac_long_quan', star: 2, row: 2, col: 4 },
    ],
  },
  {
    round: 7,
    title: 'Vòng 7 · Dựng Núi Tản Viên',
    subtitle: 'Sơn Tinh dựng dãy núi thật chia cắt sân đấu!',
    rewardGold: 10,
    enemies: [
      { heroId: 'son_tinh', star: 1, row: 3, col: 3 },
      { heroId: 'ca_ong', star: 2, row: 3, col: 1 },
      { heroId: 'trong_thuy', star: 2, row: 3, col: 5 },
      { heroId: 'tinh_ve', star: 2, row: 0, col: 2 },
      { heroId: 'au_co', star: 2, row: 0, col: 4 },
      { heroId: 'lac_long_quan', star: 2, row: 2, col: 5 },
    ],
  },
  {
    round: 8,
    title: 'Vòng 8 · Đại Chiến Sơn Thủy',
    subtitle: 'Đỉnh cao: Sơn Tinh, Thủy Tinh, Thánh Gióng & Cá Ông cùng xuất trận!',
    rewardGold: 12,
    enemies: [
      { heroId: 'son_tinh', star: 2, row: 3, col: 3 },
      { heroId: 'ca_ong', star: 2, row: 3, col: 1 },
      { heroId: 'thanh_giong', star: 2, row: 2, col: 5 },
      { heroId: 'trong_thuy', star: 2, row: 3, col: 5 },
      { heroId: 'thuy_tinh', star: 2, row: 0, col: 3 },
      { heroId: 'tinh_ve', star: 2, row: 0, col: 1 },
      { heroId: 'au_co', star: 2, row: 0, col: 5 },
    ],
  },
];

// Instant Showcase Preset for "Thử Chiêu" (Sandbox mode)
export const SANDBOX_PLAYER_PRESET: Array<{ heroId: HeroId; star: 1 | 2 | 3; row: number; col: number }> = [
  { heroId: 'son_tinh', star: 2, row: 4, col: 3 },
  { heroId: 'kim_quy', star: 2, row: 4, col: 1 },
  { heroId: 'ca_ong', star: 2, row: 4, col: 5 },
  { heroId: 'thanh_giong', star: 2, row: 5, col: 1 },
  { heroId: 'lac_long_quan', star: 2, row: 5, col: 5 },
  { heroId: 'tinh_ve', star: 2, row: 7, col: 2 },
  { heroId: 'au_co', star: 2, row: 7, col: 4 },
];

export const SANDBOX_ENEMY_PRESET: WaveUnitPlacement[] = [
  { heroId: 'da_trang', star: 2, row: 3, col: 2 },
  { heroId: 'trong_thuy', star: 2, row: 3, col: 4 },
  { heroId: 'ca_ong', star: 2, row: 3, col: 0 },
  { heroId: 'thanh_giong', star: 2, row: 2, col: 5 },
  { heroId: 'thuy_tinh', star: 2, row: 0, col: 3 },
  { heroId: 'tinh_ve', star: 2, row: 0, col: 1 },
  { heroId: 'au_co', star: 2, row: 0, col: 5 },
];
