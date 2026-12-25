import * as T from 'three';
type V = [number, number, number];
// The features belong to the character even when the costume changes.
const features = {
  tam: {
    chin: 6.1,
    taper: 0.49,
    fullness: 0.01,
    nose: 0.72,
    eye: 6.991,
    gap: 0.128,
    span: 0.393,
    tilt: -0.029,
    opening: 0.089,
    round: 0.82,
    iris: '#895024',
    radius: 0.089,
    lash: 0.035,
    brow: 0.238,
    rise: -0.047,
    bow: 0.054,
    weight: 0.019,
    mouth: 6.441,
    smile: 0.066,
    half: 0.238,
    fullnessLip: 0.85,
    lip: '#b94f49',
    blush: 0.32,
    nod: 0.054,
    lean: -0.078,
  },
  my_chau: {
    chin: 6.185,
    taper: 0.37,
    fullness: 0.071,
    nose: 0.58,
    eye: 6.968,
    gap: 0.134,
    span: 0.414,
    tilt: -0.007,
    opening: 0.135,
    round: 0.65,
    iris: '#914453',
    radius: 0.116,
    lash: 0.027,
    brow: 0.258,
    rise: -0.028,
    bow: 0.064,
    weight: 0.017,
    mouth: 6.484,
    smile: 0.012,
    half: 0.169,
    fullnessLip: 0.92,
    lip: '#d85167',
    blush: 0.42,
    nod: 0.007,
    lean: 0.081,
  },
  lieu_hanh: {
    chin: 6.014,
    taper: 0.63,
    fullness: -0.038,
    nose: 1.12,
    eye: 6.941,
    gap: 0.102,
    span: 0.448,
    tilt: 0.089,
    opening: 0.071,
    round: 0.91,
    iris: '#82438d',
    radius: 0.073,
    lash: 0.101,
    brow: 0.197,
    rise: 0.086,
    bow: 0.068,
    weight: 0.025,
    mouth: 6.395,
    smile: 0.024,
    half: 0.222,
    fullnessLip: 1.15,
    lip: '#a01642',
    blush: 0.18,
    nod: -0.069,
    lean: -0.023,
  },
  au_co: {
    chin: 6.075,
    taper: 0.425,
    fullness: 0.042,
    nose: 0.98,
    eye: 6.973,
    gap: 0.146,
    span: 0.345,
    tilt: 0.006,
    opening: 0.068,
    round: 0.79,
    iris: '#935525',
    radius: 0.071,
    lash: 0.034,
    brow: 0.19,
    rise: -0.014,
    bow: 0.069,
    weight: 0.027,
    mouth: 6.404,
    smile: 0.047,
    half: 0.264,
    fullnessLip: 1.07,
    lip: '#ac4b42',
    blush: 0.21,
    nod: 0.031,
    lean: 0.015,
  },
  tinh_ve: {
    chin: 6.14,
    taper: 0.57,
    fullness: -0.018,
    nose: 0.68,
    eye: 6.925,
    gap: 0.097,
    span: 0.422,
    tilt: 0.103,
    opening: 0.108,
    round: 0.86,
    iris: '#cb5716',
    radius: 0.088,
    lash: 0.064,
    brow: 0.16,
    rise: 0.131,
    bow: 0.003,
    weight: 0.031,
    mouth: 6.474,
    smile: 0.031,
    half: 0.192,
    fullnessLip: 0.76,
    lip: '#bd4126',
    blush: 0.18,
    nod: 0.068,
    lean: -0.045,
  },
  mau_thuong_ngan: {
    chin: 6.035,
    taper: 0.448,
    fullness: 0.021,
    nose: 1.08,
    eye: 6.976,
    gap: 0.109,
    span: 0.402,
    tilt: 0.041,
    opening: 0.091,
    round: 0.93,
    iris: '#277556',
    radius: 0.083,
    lash: 0.047,
    brow: 0.171,
    rise: 0.063,
    bow: 0.027,
    weight: 0.039,
    mouth: 6.426,
    smile: 0.035,
    half: 0.25,
    fullnessLip: 1.18,
    lip: '#984236',
    blush: 0.2,
    nod: -0.014,
    lean: 0.038,
  },
  mau_thoai: {
    chin: 6.025,
    taper: 0.545,
    fullness: -0.019,
    nose: 0.83,
    eye: 7.031,
    gap: 0.141,
    span: 0.388,
    tilt: -0.048,
    opening: 0.094,
    round: 0.85,
    iris: '#2984ae',
    radius: 0.091,
    lash: 0.065,
    brow: 0.207,
    rise: -0.069,
    bow: 0.045,
    weight: 0.017,
    mouth: 6.409,
    smile: -0.008,
    half: 0.198,
    fullnessLip: 0.84,
    lip: '#b65774',
    blush: 0.15,
    nod: 0.009,
    lean: -0.063,
  },
  tien_dung: {
    chin: 6.105,
    taper: 0.53,
    fullness: 0.038,
    nose: 0.8,
    eye: 6.944,
    gap: 0.116,
    span: 0.415,
    tilt: 0.034,
    opening: 0.113,
    round: 0.73,
    iris: '#5d3994',
    radius: 0.098,
    lash: 0.064,
    brow: 0.215,
    rise: 0.021,
    bow: 0.088,
    weight: 0.022,
    mouth: 6.446,
    smile: 0.072,
    half: 0.258,
    fullnessLip: 0.93,
    lip: '#c52d58',
    blush: 0.36,
    nod: -0.032,
    lean: 0.069,
  },
  mau_thuong_thien: {
    chin: 6.001,
    taper: 0.495,
    fullness: 0.055,
    nose: 1.21,
    eye: 6.975,
    gap: 0.157,
    span: 0.398,
    tilt: 0.047,
    opening: 0.066,
    round: 0.76,
    iris: '#a46213',
    radius: 0.066,
    lash: 0.083,
    brow: 0.224,
    rise: 0.042,
    bow: 0.095,
    weight: 0.032,
    mouth: 6.366,
    smile: 0.002,
    half: 0.236,
    fullnessLip: 1.25,
    lip: '#ab1624',
    blush: 0.17,
    nod: -0.089,
    lean: 0,
  },
};
export const faceFor = (id: string) =>
  Object.hasOwn(features, id) ? features[id as keyof typeof features] : undefined;
const bell = (x: number) => Math.exp(-x * x);
const pi = Math.PI;
export function sculptFace(id: string, tone: string, detail: boolean, star: number) {
  const f = faceFor(id)!;
  const { tilt, opening: open, smile, lip, iris, chin, nose } = f;
  const noseY = f.mouth + 0.252;
  const skin = new T.Color(tone).lerp(new T.Color('#ffceb0'), 0.13);
  const pieces: T.BufferGeometry[] = [];
  function surface(
    nx: number,
    ny: number,
    base: string | T.Color,
    point: (u: number, v: number, c: T.Color) => V,
  ) {
    const g = new T.PlaneGeometry(1, 1, nx, ny),
      p = g.attributes.position,
      uv = g.attributes.uv;
    const rgb = new Float32Array(3 * p.count),
      color = new T.Color(base);
    for (let i = 0; i < p.count; i++) {
      const c = color.clone();
      p.setXYZ(i, ...point(uv.getX(i), uv.getY(i), c));
      if (star === 3) c.lerp(new T.Color('#ffb433').multiplyScalar(0.26 + c.r * 0.69), 0.79);
      c.toArray(rgb, i * 3);
    }
    g.deleteAttribute('uv');
    g.setAttribute('color', new T.BufferAttribute(rgb, 3));
    g.computeVertexNormals();
    pieces.push(g);
  }

  function width(y: number) {
    const t = Math.max(0, (y - chin) / (7.04 - chin));
    return (
      0.755 *
      Math.pow(Math.max(0.00001, 1 - (t - 1) ** 2), f.taper) *
      (1 + f.fullness * bell((y - 6.62) / 0.37) - 0.108 * bell((y - chin - 0.22) / 0.238))
    );
  }
  function depth(x: number, y: number) {
    const a = Math.abs(x),
      r = Math.min(0.999, a / width(y));
    const curve = Math.sqrt(1 - r * r);
    const shape = 1.36 - 0.104 * bell((y - chin) / 0.117) - 0.05 * bell((y - 6.23) / 0.21);
    const bridge = (0.019 + 0.088 * nose) * bell(x / 0.099) * bell((y - 6.866) / 0.266);
    const tip = (0.032 + 0.065 * nose) * bell(x / 0.105) * bell((y - noseY) / 0.115);
    const wing = 0.035 * bell((a - 0.112) / 0.058) * bell((y - noseY + 0.042) / 0.061);
    const lips = 0.034 * bell(x / 0.25) * bell((y - f.mouth) / 0.138);
    const cheeks = 0.062 * bell((a - 0.381) / 0.222) * bell((y - 6.76) / 0.194);
    const socket = 0.061 * bell((a - 0.3) / 0.206) * bell((y - 7) / 0.126);
    return 0.4 + curve * (shape - 0.4 + 0.25 * r * r + bridge + tip + wing + lips + cheeks - socket);
  }
  const blush = new T.Color('#ec6571'),
    shadow = new T.Color('#7e3636');
  surface(detail ? 108 : 56, detail ? 88 : 46, skin, (u, v, c) => {
    const y = chin + v * (7.91 - chin),
      x = (2 * u - 1) * width(y),
      a = Math.abs(x);
    c.lerp(blush, f.blush * bell((a - 0.43) / 0.177) * bell((y - 6.774) / 0.113));
    c.lerp(shadow, 0.34 * bell((a - 0.325) / 0.213) * bell((y - f.eye - 0.102) / 0.08));
    c.lerp(blush, 0.13 * bell(x / 0.14) * bell((y - 6.655) / 0.06));
    return [x, y, depth(x, y)];
  });
  function strip(col: string, loc: (t: number) => [number, number, number], offset = 0.01, bulge = 0) {
    surface(detail ? 38 : 20, bulge ? 8 : 2, col, (u, v) => {
      const [x, center, radius] = loc(u),
        y = center + (2 * v - 1) * radius;
      return [x, y, depth(x, y) + offset + bulge * Math.sin(pi * v) * Math.sin(pi * u)];
    });
  }
  const ink = id === 'mau_thoai' ? '#24314c' : id === 'tinh_ve' ? '#501818' : '#281523';
  const browInk =
    id === 'mau_thoai' ? '#5d6480' : id === 'tam' ? '#643c31' : id === 'tinh_ve' ? '#74301b' : '#391e22';
  function dot(x: number, y: number, r: number, col: string) {
    strip(col, (u) => [x + (u * 2 - 1) * r, y, r * Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2))], 0.012);
  }
  for (const s of [-1, 1]) {
    const eyeX = (u: number) => s * (f.gap + f.span * u);
    const curve = (u: number) => Math.max(0, Math.sin(pi * u)) ** f.round;
    const outer = (u: number) => f.eye + tilt * u + 0.014 * Math.sin(pi * u);
    const top = (u: number) => outer(u) + open * curve(u) * (1 + 0.24 * (u - 0.5));
    const bottom = (u: number) =>
      outer(u) - open * curve(u) * (id === 'tam' ? 0.56 : id === 'my_chau' ? 0.96 : 0.76);
    const irisColor = new T.Color(iris),
      pupil = new T.Color('#180e1c'),
      glint = new T.Color('#fffef2');
    surface(detail ? 66 : 30, detail ? 32 : 16, '#fff5f0', (u, v, c) => {
      const x = eyeX(u),
        y = T.MathUtils.lerp(bottom(u), top(u), v);
      const dx = (x - eyeX(0.473)) / f.radius,
        dy = (y - outer(0.47) - 0.012) / f.radius,
        r = Math.hypot(dx, dy);
      if (r < 1) {
        const size = id === 'my_chau' ? 0.57 : id === 'lieu_hanh' ? 0.36 : 0.45;
        c.copy(irisColor).multiplyScalar(0.88 - 0.79 * dy + 0.11 * Math.cos(Math.atan2(dy, dx) * 23));
        c.lerp(
          pupil,
          T.MathUtils.smoothstep(r, 0.81, 0.99) + 1 - T.MathUtils.smoothstep(r, size - 0.06, size + 0.03),
        );
        c.lerp(glint, 1 - T.MathUtils.smoothstep(Math.hypot(dx + 0.31, dy - 0.28), 0.105, 0.219));
        c.lerp(glint, 0.8 * (1 - T.MathUtils.smoothstep(Math.hypot(dx - 0.37, dy + 0.41), 0.035, 0.124)));
      } else c.multiplyScalar((0.74 + 0.26 * curve(u)) * (1 - 0.31 * v * v));
      return [x, y, depth(x, y) + 0.014 + 0.032 * curve(u) * Math.sin(v * pi)];
    });
    strip(ink, (u) => [eyeX(u), top(u), 0.003 + 0.014 * curve(u) + u * 0.01], 0.022);
    strip(
      ink,
      (u) => [
        eyeX(0.93) + s * u * (f.lash + 0.028),
        top(0.93) + u * (0.019 + f.lash * 0.55),
        0.017 * (1 - u * u),
      ],
      0.024,
    );
    for (let k = 0; k < (f.lash > 0.055 ? 3 : 1); k++) {
      const t = 0.91 - k * 0.059;
      strip(
        ink,
        (u) => [eyeX(t) + s * u * 0.042, top(t) + u * (0.028 + 0.23 * f.lash), 0.007 * (1 - u)],
        0.023,
      );
    }
    strip('#844843', (u) => [eyeX(u), bottom(u), 0.005 * curve(u)], 0.018);
    strip(
      id === 'lieu_hanh' ? '#ad4357' : '#b76c60',
      (u) => [eyeX(u), top(u) + 0.041, 0.005 * curve(u)],
      0.012,
    );
    strip(browInk, (u) => {
      const bend = id === 'lieu_hanh' || id === 'mau_thuong_thien' ? u ** 1.46 : u;
      return [
        s * (f.gap - 0.014 + (f.span + 0.079) * u),
        f.eye + f.brow + f.rise * u + f.bow * Math.sin(pi * bend),
        f.weight * (0.47 * (1 - u) + curve(u) * (1 - 0.47 * u)),
      ];
    });
    strip(
      '#8d5043',
      (u) => [
        s * (0.041 + (0.042 + 0.042 * nose) * u),
        noseY - 0.071 + 0.012 * Math.sin(pi * u),
        0.007 * curve(u),
      ],
      0.005,
    );
    if (id === 'mau_thuong_ngan' || id === 'tinh_ve')
      for (let k = 0; k < 7; k++) {
        dot(
          s * (0.223 + 0.042 * k),
          6.775 + 0.042 * Math.cos(8 * k + s),
          0.009 + 0.004 * (k % 2),
          '#a15b3d',
        );
      }
    if (id === 'tinh_ve')
      for (let k = 0; k < 2; k++)
        strip(
          '#b13623',
          (u) => [s * (0.39 + u * (0.212 - 0.05 * k)), 6.798 + 0.089 * u - 0.061 * k, 0.018 * (1 - u)],
          0.017,
        );
  }
  if (id === 'lieu_hanh') {
    dot(-0.441, 6.824, 0.015, '#50222e');
    strip('#b11e45', (u) => [(u - 0.5) * 0.087, 7.271, 0.065 * (1 - Math.abs(u * 2 - 1))]);
    dot(0, 7.283, 0.015, '#ffd873');
  }
  if (id === 'mau_thuong_thien')
    for (const t of [-1, 0, 1])
      strip('#d08a20', (u) => [
        t * 0.063 + 0.048 * (u - 0.5),
        7.284 - 0.042 * Math.abs(t) + 0.024 * t * (u - 0.5),
        0.053 * Math.sin(pi * u),
      ]);
  if (id === 'mau_thoai') dot(0.425, 6.805, 0.021, '#69c8e1');
  if (id === 'tien_dung') dot(0.3, 6.418, 0.015, '#73373d');
  const mouth = (t: number) =>
    f.mouth +
    smile * t * t +
    0.004 * Math.cos(2 * pi * t) +
    (id === 'lieu_hanh' ? 0.021 : id === 'tinh_ve' ? -0.017 : 0) * t;
  const half = f.half;
  const parted = id === 'my_chau' ? 0.014 : id === 'tien_dung' ? 0.019 : 0;
  strip(
    id === 'tien_dung' ? '#fff0dd' : '#762f3f',
    (u) => [half * (u * 2 - 1), mouth(u * 2 - 1), (0.006 + parted) * Math.sin(pi * u)],
    0.015,
  );
  for (const upper of [true, false]) {
    strip(
      upper ? lip : new T.Color(lip).lerp(new T.Color('#fb8a88'), 0.29).getStyle(),
      (u) => {
        const t = 2 * u - 1,
          h =
            f.fullnessLip *
            (upper ? 0.018 + 0.014 * bell((Math.abs(t) - 0.32) / 0.23) : 0.032) *
            (1 - t * t);
        return [half * t, mouth(t) + (upper ? 1 : -1) * (h + parted * Math.sin(pi * u)), h];
      },
      0.009,
      upper ? 0.012 : 0.018,
    );
  }
  strip(
    '#ffa7a0',
    (u) => [(u - 0.5) * 0.125, f.mouth - 0.032 * f.fullnessLip - parted, 0.004 * Math.sin(pi * u)],
    0.029,
  );
  return pieces;
}
