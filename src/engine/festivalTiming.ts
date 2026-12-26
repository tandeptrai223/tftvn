import type { FestivalId } from '../data/heroes';

// Seconds from mana expenditure. Every impact fits the existing 300 ms cast lock.
// Release starts the forward stroke. Impact anchors the effect, hit and sound.
const timing = (release: number, impact: number) => ({ release, impact });
export const festivalTiming: Record<FestivalId, ReturnType<typeof timing>> = {
  ong_ba_bi: timing(0.162, 0.238),
  so_dua: timing(0.19, 0.275),
  chu_teu: timing(0.145, 0.219),
  banh_chung_banh_giay: timing(0.166, 0.226),
  chang_ngoc_may_man: timing(0.083, 0.142),
  thang_bom: timing(0.127, 0.212),
  co_tien_oc: timing(0.155, 0.231),
  cay_tre_tram_dot: timing(0.194, 0.272),
  coc_kien_troi: timing(0.169, 0.257),
  nghe_da: timing(0.182, 0.249),
  ngua_chin_hong_mao: timing(0.174, 0.243),
  ong_but: timing(0.141, 0.218),
  than_tai: timing(0.154, 0.241),
  chu_cuoi: timing(0.16, 0.284),
  ong_to_ba_nguyet: timing(0.148, 0.222),
  ca_chep_hoa_rong: timing(0.175, 0.269),
  chim_than_an_khe: timing(0.151, 0.252),
  ma_da: timing(0.193, 0.281),
  ga_chin_cua: timing(0.179, 0.268),
  chuc_nu: timing(0.164, 0.256),
  phap_van: timing(0.169, 0.276),
  phap_loi: timing(0.218, 0.291),
  ho_phap: timing(0.182, 0.263),
  trau_vang_ho_tay: timing(0.171, 0.242),
  hon_truong_ba: timing(0.196, 0.285),
  bach_ke_tinh: timing(0.158, 0.23),
  chim_lac: timing(0.191, 0.296),
  diem_vuong: timing(0.186, 0.257),
  ky_lan: timing(0.172, 0.266),
  than_tru_troi: timing(0.222, 0.299),
};
