// First half anticipates the existing damage tick. Second half is recovery.
export const ATTACK_WINDUP = 0.25;
export const ATTACK_RECOVERY = 0.32;
export function attackPhase(remaining: number) {
  return remaining > ATTACK_RECOVERY
    ? 0.5 * (1 - (remaining - ATTACK_RECOVERY) / ATTACK_WINDUP)
    : 1 - (0.5 * remaining) / ATTACK_RECOVERY;
}
export const CAST_SECONDS = 0.55;

// Time of the visual accent in simulation seconds, including existing delayed impacts.
export const PREVIEW_CAST = 2.2224;
export function contact(id: string) {
  switch (id) {
    case 'son_tinh':
      return 0.35;
    case 'tinh_ve':
      return 0.45;
    case 'thanh_giong':
      return 0.42;
    case 'ngu_tinh':
      return 0.24;
    case 'thuy_tinh':
      return 0.2;
    case 'lieu_hanh':
    case 'long_vuong':
      return 0.31;
    case 'an_duong_vuong':
    case 'mau_thuong_ngan':
      return 0.235;
    // Expansion cast timings calibrated to each skill's anticipation & impact weight
    case 'chang_ngoc_may_man':
      return 0.19;
    case 'so_dua':
      return 0.21;
    case 'ong_ba_bi':
    case 'ca_chep_hoa_rong':
      return 0.22;
    case 'ga_chin_cua':
    case 'chim_than_an_khe':
      return 0.23;
    case 'thang_bom':
    case 'trau_vang_ho_tay':
      return 0.24;
    case 'chu_teu':
    case 'ngua_chin_hong_mao':
      return 0.25;
    case 'banh_chung_banh_giay':
    case 'than_tai':
    case 'ho_phap':
      return 0.27;
    case 'co_tien_oc':
    case 'nghe_da':
      return 0.28;
    case 'ong_but':
    case 'hon_truong_ba':
      return 0.29;
    case 'chu_cuoi':
    case 'ma_da':
      return 0.3;
    case 'cay_tre_tram_dot':
    case 'chuc_nu':
    case 'bach_ke_tinh':
      return 0.31;
    case 'ong_to_ba_nguyet':
    case 'ky_lan':
      return 0.32;
    case 'coc_kien_troi':
      return 0.33;
    case 'phap_loi':
      return 0.34;
    case 'phap_van':
      return 0.35;
    case 'chim_lac':
      return 0.38;
    case 'than_tru_troi':
    case 'doc_cuoc':
      return 0.31;
    case 'diem_vuong':
      return 0.33;
    default:
      return 0.265;
  }
}
export function castPhase(id: string, elapsed: number) {
  const at = contact(id);
  return elapsed < at
    ? (0.5 * elapsed) / at
    : Math.min(1, 0.5 + (0.5 * (elapsed - at)) / (CAST_SECONDS - at));
}
export function signaturePhase(id: string, elapsed: number, duration: number) {
  const at = contact(id);
  return elapsed < at
    ? (0.34 * (elapsed / at - 0.64)) / 0.36
    : 0.34 + (0.66 * (elapsed - at)) / (duration - at);
}

// Real seconds. A short hold at the apex leaves time for the camera to clear the caster.
export const EXECUTION_HIT = 2.95;
export const EXECUTION_END = 4.85;
export function executionTime(id: string, age: number) {
  const at = contact(id);
  if (age < EXECUTION_HIT) {
    const f = Math.max(0, age / EXECUTION_HIT);
    return at * (0.56 * (1 - (1 - f) ** 3) + 0.44 * f ** 6);
  }
  return at + (1.14 - at) * Math.min(1, (age - EXECUTION_HIT) / (EXECUTION_END - EXECUTION_HIT));
}
