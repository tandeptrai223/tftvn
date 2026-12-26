import * as T from 'three';
import { regalia } from './regalia';
import { cut } from './Vestments';
import { lady, looks } from './Masks';

// Cheek fullness, nose projection, waist, upper arm, posture, gaze lead, cloth follow-through.
export const character: Record<string, number[]> = {
  thuy_tinh: [0.91, 1.09, 0.88, 1.01, -0.07, 0.23, 0.14],
  thach_sanh: [1.04, 0.92, 0.96, 1.12, 0.04, -0.16, 0.17],
  da_trang: [0.88, 1.18, 0.94, 0.77, 0.18, 0.19, 0.08],
  tam: [1.05, 0.68, 0.82, 0.77, 0.05, -0.12, 0.21],
  tao_quan: [1.08, 0.98, 1.22, 0.98, 0.06, 0.15, 0.13],
  tho_dia: [1.16, 0.93, 1.54, 1.07, -0.13, -0.14, 0.18],
  au_co: [1, 0.8, 0.9, 0.82, -0.03, 0.06, 0.16],
  lac_long_quan: [1.02, 1.12, 1.07, 1.13, -0.06, -0.2, 0.13],
  mai_an_tiem: [0.97, 0.97, 0.91, 0.9, 0.07, 0.16, 0.09],
  my_chau: [1.12, 0.61, 0.86, 0.74, 0.08, 0.11, 0.24],
  trong_thuy: [0.9, 1.03, 0.95, 0.94, 0.025, -0.15, 0.12],
  chu_dong_tu: [0.96, 0.89, 0.86, 0.84, 0.02, 0.1, 0.15],
  tien_dung: [1, 0.78, 0.83, 0.8, -0.04, -0.18, 0.28],
  tinh_ve: [1.09, 0.67, 0.8, 0.71, 0.105, 0.2, 0.25],
  an_duong_vuong: [0.98, 1.21, 1.15, 1.04, -0.05, 0.12, 0.08],
  cao_lo: [1.06, 1.24, 1.17, 1.19, 0.16, -0.24, 0.1],
  ha_ba: [0.95, 1.26, 0.98, 0.86, 0.13, 0.26, 0.22],
  mau_thoai: [0.97, 0.74, 0.85, 0.79, -0.02, -0.09, 0.31],
  thanh_giong: [1.01, 0.91, 0.99, 1.11, 0.08, -0.17, 0.085],
  mau_thuong_ngan: [0.99, 0.88, 0.9, 0.89, 0.036, 0.21, 0.19],
  long_vuong: [0.96, 1.16, 1.12, 1, -0.1, -0.12, 0.16],
  mau_thuong_thien: [0.94, 0.87, 0.94, 0.86, -0.08, 0.14, 0.2],
  lieu_hanh: [0.89, 0.83, 0.81, 0.76, -0.09, -0.22, 0.26],
  ong_ba_bi: [1.04, 1.18, 1.18, 0.92, 0.12, 0.22, 0.18],
  so_dua: [1.18, 0.74, 1.06, 0.84, 0.04, 0.12, 0.1],
  chu_teu: [1.24, 0.82, 1.56, 1.06, -0.08, 0.18, 0.14],
  chang_ngoc_may_man: [1.04, 0.9, 0.94, 0.84, 0.08, 0.18, 0.12],
  thang_bom: [1.08, 0.94, 0.98, 0.86, 0.06, 0.2, 0.13],
  co_tien_oc: [1.04, 0.72, 0.84, 0.78, 0.02, -0.1, 0.22],
  cay_tre_tram_dot: [1.02, 0.84, 0.94, 0.92, 0.02, 0.12, 0.08],
  ong_but: [1.02, 1.06, 1.16, 0.9, -0.06, 0.1, 0.24],
  than_tai: [1.16, 0.96, 1.38, 1.02, -0.04, 0.16, 0.16],
  chu_cuoi: [1.02, 0.88, 0.92, 0.86, 0.06, 0.14, 0.12],
  ong_to_ba_nguyet: [1.06, 1.04, 1.12, 0.88, 0.02, 0.1, 0.2],
  chuc_nu: [1.0, 0.72, 0.82, 0.76, -0.04, -0.14, 0.29],
  ma_da: [0.94, 0.76, 0.8, 0.75, 0.06, 0.18, 0.3],
  phap_van: [0.96, 0.98, 1.06, 0.96, -0.06, -0.08, 0.22],
  phap_loi: [1.02, 1.14, 1.16, 1.18, -0.04, -0.22, 0.16],
  ho_phap: [1.06, 1.16, 1.24, 1.22, 0.02, -0.2, 0.14],
  hon_truong_ba: [0.9, 1.08, 0.9, 0.82, 0.04, 0.14, 0.26],
  diem_vuong: [1.02, 1.12, 1.2, 1.06, -0.08, -0.1, 0.18],
  than_tru_troi: [1.04, 1.06, 1.12, 1.24, -0.02, -0.14, 0.18],
};
const smooth = T.MathUtils.smoothstep;
export function tailor(id: string, points: Float32Array, colors: Float32Array) {
  const [cheek, nose, waist, arm] = character[id],
    [fabric, accent, , tone, hat, , width, , jaw] = regalia[id];
  const [span, factor, hem, , cuff] = cut[id],
    f = lady(id),
    bare = ['thach_sanh', 'chu_dong_tu', 'chu_teu', 'than_tru_troi', 'so_dua'].includes(id);
  const skin = new T.Color('#' + tone).lerp(new T.Color('#ffe0b5'), f ? 0.175 : 0.075);
  const tunic = new T.Color('#' + fabric),
    trim = new T.Color('#' + accent),
    trouser = new T.Color('#242039'),
    leather = new T.Color('#50212a');
  const sx = factor * Math.pow(1 / width, f ? 0.71 : 0.47),
    sy = factor * (f ? 1.06 : 1.13);
  const taper = looks[id][4],
    jawWidth = (f ? 2.07 : 2.13) * jaw;
  for (let i = 0; i < points.length; i += 3) {
    const X = points[i],
      x = Math.abs(X),
      y = points[i + 1],
      z = points[i + 2],
      s = Math.sign(X);
    let u = X,
      v = y,
      w = z,
      c = tunic,
      light = 1;
    const face = smooth(y, 5.37, 5.94) * (1 - smooth(x, 1.24, 1.65));
    const limb = smooth(x, 1.69 + 0.72 * (1 - smooth(y, 2.6, 4.5)), 2.99);
    if (y > 5.23 || (bare && y > 0)) c = skin;
    if (y < 0 && x < 2.45) c = y < -4.3 ? leather : trouser;
    if (hem >= 5.4 && y < 0 && x < 2.45) {
      const under = smooth(-y, 0, 1.3) * (1 - smooth(-y, hem - 0.7, hem + 0.24));
      u *= 1 - 0.21 * under;
      w *= 1 - 0.44 * under;
      if (under > 0.2) c = tunic;
    }
    if (y > 0 && y < 5.58) {
      const mid = 1 - smooth(y, 1.4, 4.57);
      const size = T.MathUtils.lerp(span / 2.18, waist, mid);
      const core = 1 - smooth(y, 4.84, 5.57);
      u *= 1 + (size - 1) * core;
      w *= 1 + ((bare ? 1 : f ? 0.886 : 0.945) - 1 + (waist - 1) * mid) * core;
      if (hat === 'cap') w += 0.33 * mid * core;
      if (bare) c = skin;
      if (!bare && z > 0) w += 0.058 * Math.sin(5.4 * y + 2.4 * X) * core * mid;
    }
    if (limb > 0 && y > -0.4) {
      const radius = y < 1.27 ? 1.02 : T.MathUtils.lerp(cuff / 0.72, arm, smooth(y, 1.23, 2.84));
      const center = 3.705 - 1.567 * smooth(y, 2.81, 4.73);
      u = T.MathUtils.lerp(u, s * (center - 0.378 + (x - center) * radius), limb);
      w = T.MathUtils.lerp(w, z * radius, limb);
      if (y < 0.89) c = bare || f ? skin : leather;
      else if (!bare && y < 2.85) {
        c = tunic;
        light = 0.8 + 0.19 * Math.cos(10 * Math.atan2(z, x - center) + y);
        if (y < 1.2) c = trim;
      }
    }
    if (face > 0) {
      const a = y - 5.53,
        h = a * 1.69 - 0.695;
      const lower = 1 - smooth(h, -0.41, 1.5);
      const cheekPlane = Math.exp(-((h - 0.86) ** 2) / 0.29);
      const bridge = Math.exp((-x * x) / 0.051 - (h - 0.944) ** 2 / 0.36);
      const depth =
        (z - 0.28) * 2.056 +
        (0.36 * (nose - 1) * bridge - 0.076 * cheekPlane - 0.171 * lower) * smooth(z, 0.71, 1.02);
      u = T.MathUtils.lerp(
        u,
        X *
          jawWidth *
          (hat === 'cap' ? 0.92 : 1) *
          sx *
          (1 - 0.79 * taper * lower + 0.59 * (cheek - 1) * cheekPlane),
        face,
      );
      v = T.MathUtils.lerp(v, 5.881 + h * sy, face);
      w = T.MathUtils.lerp(w, 0.28 + depth * factor, face);
      const blush = cheekPlane * Math.exp(-((x - 0.59) ** 2) / 0.048) * smooth(z, 0.82, 1.08);
      light = 1 - 0.035 * bridge - 0.16 * Math.exp(-((h - 1.46) ** 2) / 0.048) * smooth(z, 0.84, 1);
      colors[i] = skin.r * light + 0.055 * blush;
      colors[i + 1] = skin.g * light - 0.031 * blush;
      colors[i + 2] = skin.b * light;
    } else {
      colors[i] = c.r * light;
      colors[i + 1] = c.g * light;
      colors[i + 2] = c.b * light;
    }
    points[i] = u;
    points[i + 1] = v;
    points[i + 2] = w;
  }
  return [sx, sy, factor];
}
