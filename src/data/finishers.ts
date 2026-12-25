export const arts = [
  'thanh_giong',
  'lac_long_quan',
  'son_tinh',
  'thuy_tinh',
  'thach_sanh',
  'an_duong_vuong',
] as const;
export type Art = (typeof arts)[number];
export type Selection = Art | 'cycle';
export const labels: Record<Art, string> = {
  thanh_giong: 'Thánh Gióng · Tre ngà phá trận',
  lac_long_quan: 'Lạc Long Quân · Hóa rồng phun lửa',
  son_tinh: 'Sơn Tinh · Vạn sơn xuyên địa',
  thuy_tinh: 'Thủy Tinh · Đại hồng thủy',
  thach_sanh: 'Thạch Sanh · Thần tiễn xuyên mây',
  an_duong_vuong: 'An Dương Vương · Vạn tiễn nỏ thần',
};
let current: Selection = 'cycle';
export function savedArt(): Selection {
  try {
    const raw = localStorage.getItem('ket-lieu');
    current = arts.find((id) => id === raw) ?? 'cycle';
  } catch {
    /* Storage can be disabled for local files. */
  }
  return current;
}
export function equipArt(id: Selection) {
  current = id;
  try {
    localStorage.setItem('ket-lieu', id);
  } catch {
    /* retain for this session */
  }
}
