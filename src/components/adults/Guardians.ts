import {
  type Rig,
  type Studio,
  type V,
  sides,
  gold,
  cream,
  white,
  ink,
  red,
  jade,
  pine,
  bronze,
  orange,
  blue,
  night,
  pink,
  sin,
  cos,
} from './Studio';
const lilac = '#9142c3',
  amethyst = '#56217d',
  steel = '#344461',
  copper = '#cd761c';
const beasts = {
  // coat, trim, blaze, spine height, breadth, half stride, head elevation and reach
  nghe: [cream, pine, jade, 0.85, 0.435, 0.447, 1.36, 0.61],
  ho: [white, night, blue, 0.84, 0.39, 0.58, 1.17, 0.88],
  cao: ['#f8eeff', amethyst, lilac, 0.71, 0.273, 0.43, 1.12, 0.58],
  ngua: [steel, red, orange, 1.04, 0.348, 0.586, 1.67, 0.77],
  lan: ['#1aab85', pine, jade, 1.016, 0.32, 0.5, 1.69, 0.72],
  trau: ['#e89521', '#74271e', gold, 0.94, 0.517, 0.53, 1.12, 0.88],
} as const;
export type Beast = keyof typeof beasts;
export function guardian(id: Beast, k: Studio, b: Rig) {
  const [fur, trim, accent, h, w, d, y, z] = beasts[id];
  const horse = id === 'ngua',
    buffalo = id === 'trau',
    deer = id === 'lan',
    fox = id === 'cao',
    tiger = id === 'ho',
    lion = id === 'nghe';
  const hoof = horse || buffalo || deer;
  const { set, at, sweep, ball, link, leaf, jewel, ring, path, point } = k;
  set(b.body);
  sweep(
    fur,
    [
      [0, h, -d - 0.32],
      [0, h, -d],
      [0, h - 0.045, -0.11],
      [0, h + 0.019, d * 0.72],
      [0, h + 0.115, d + 0.21],
      [0, h + 0.16, d + 0.35],
    ],
    [0.026, w * 0.94, w * 0.85, w * 1.08, w * 0.64, 0.03],
    buffalo ? 1.02 : 1.19,
  );
  sweep(
    fur,
    [
      [0, h, d * 0.55],
      [0, h + 0.18, d * 0.78],
      [0, y - 0.065, z - 0.15],
      [0, y, z],
    ],
    [w, w * 0.93, w * 0.64, w * 0.55],
    1.16,
  );
  if (buffalo) ball(copper, [0, 1.22, 0.23], [0.518, 0.357, 0.546]);
  if (tiger)
    for (let i = 0; i < 7; i++) {
      const u = i / 6,
        z = u * 1.084 - 0.571,
        r = 0.346 + 0.061 * cos(u * 6.28);
      const yy = 0.79 + 0.153 * u * u;
      for (const s of sides)
        sweep(
          night,
          [
            [0, yy + r * 1.1, z],
            [s * r * 0.76, yy + r * 0.818, z - 0.069],
            [s * r * 0.99, yy + 0.011, z + 0.02],
            [s * r * 0.87, yy - 0.183 + 0.129 * (i % 2), z + 0.084],
          ],
          [0.034, 0.063, 0.041, 0.003],
          0.62,
          [0, 0, 1],
          blue,
        );
    }
  if (horse || deer || lion) {
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const yy = y + 0.18 - u * (y - h + 0.18),
        zz = z - 0.19 - u * 0.53;
      sweep(
        i % 2 ? trim : accent,
        [
          [0, yy, zz],
          [0, yy + 0.175, zz - 0.245],
          [0.042 * sin(i), yy + 0.21, zz - 0.49],
          [0, yy + 0.34, zz - 0.69],
        ],
        [0.103, 0.132, 0.065, 0.001],
        1.2,
        [1, 0, 0],
        horse ? gold : jade,
      );
    }
  }
  for (const s of sides) {
    if (hoof || lion) {
      path(
        gold,
        0.033,
        [s * w * 0.7, h + 0.27, d - 0.18],
        [s * w * 0.95, h + 0.07, d + 0.21],
        [0, h - 0.085, d + 0.32],
      );
      ball(hoof ? red : pine, [s * w * 0.8, h + 0.107, d + 0.13], [0.119, 0.249, 0.253], s * 0.22);
      if (horse || deer || lion) {
        const x = s * w * 0.813;
        ball(gold, [x, h + 0.183, d + 0.231], [0.164, 0.231, 0.186], s * 0.27);
        ball(deer ? pine : lion ? jade : steel, [x, h + 0.183, d + 0.265], [0.167, 0.183, 0.17], s * 0.27);
        jewel([x, h + 0.19, d + 0.42], 0.084, deer ? jade : lion ? pine : red);
      }
      if (deer || horse)
        for (let i = 0; i < 6; i++) {
          const a = i * 0.26;
          leaf(
            deer ? jade : steel,
            [s * w * 0.7, h + 0.29, d + 0.15 - i * 0.11],
            [s * (w + 0.067), h - 0.095 + 0.071 * sin(a), d - 0.072 - i * 0.11],
            0.133,
            gold,
            0.05,
            [0, 0, 1],
          );
        }
    }
  }
  at(b.charm, [0, h - 0.044, d + 0.34]);
  if (buffalo || lion) {
    ring(gold, [0, -0.044, 0], 0.079, 0.022);
    ball(gold, [0, -0.16, 0.03], [0.114, 0.108, 0.11]);
    ball(ink, [0, -0.199, 0.127], [0.026, 0.029, 0.013]);
  } else if (!fox) jewel([0, -0.038, 0.022], 0.092, deer ? jade : red);
  for (let i = 0; i < 4; i++) {
    const s = i % 2 ? 1 : -1,
      front = i < 2;
    const x = s * w * 0.69,
      zz = (front ? 1 : -1) * d * 0.88;
    const r = w * (front ? 0.51 : 0.56);
    at(b.legs[i], [x, h, zz]);
    ball(fur, [0, -0.035, 0], [r, r * 1.73, r * 1.19]);
    if (tiger)
      for (let j = 0; j < 3; j++) {
        const p = 0.193 - j * 0.117;
        sweep(
          night,
          [
            [s * r * 0.41, p, -0.169],
            [s * r * 0.893, p - 0.064, -0.061],
            [s * r, p - 0.089, 0.034],
            [s * r * 0.56, p - 0.127, 0.167],
          ],
          [0.018, 0.045, 0.029, 0.001],
          0.64,
          [0, 1, 0],
        );
      }
    const knee: V = [0, -h * 0.49, front ? 0.003 : -0.093];
    sweep(fur, [[0, 0.05, 0], [0, -h * 0.25, front ? -0.027 : 0.055], knee], [r * 0.72, r * 0.79, r * 0.52], 1.09);
    at(b.feet[i], knee);
    const foot: V = [0, -h * 0.51 + 0.116, front ? 0.036 : 0.09];
    sweep(fur, [[0, 0.07, 0], [0, -h * 0.19, front ? 0 : -0.052], foot], [r * 0.565, r * 0.427, r * 0.497]);
    if (hoof) {
      k.band(gold, foot[1] + 0.111, r * 0.58, r * 0.63, 0.066, 1, 0, foot[2] - 0.015);
      k.band(buffalo ? bronze : night, foot[1] - 0.029, r * 0.56, r * 0.79, 0.169, 1.24, 0, foot[2]);
      k.band(horse ? orange : gold, foot[1] - 0.093, r * 0.79, r * 0.81, 0.032, 1.23, 0, foot[2]);
    } else {
      const size = fox ? 0.095 : 0.143;
      ball(fur, foot, [size, 0.109, size * 1.15]);
      for (let j = -1; j <= 1; j++) {
        const a = j * size * 0.61;
        ball(fox ? lilac : cream, [a, foot[1] - 0.041, foot[2] + size], [size * 0.467, 0.07, 0.093]);
        if (!fox) point(tiger ? night : gold, [a, foot[1] - 0.05, foot[2] + 0.213], [0.028, 0.023, 0.069]);
      }
      if (!fox) k.band(lion ? jade : night, foot[1] + 0.13, r * 0.65, r * 0.65, 0.055, 1, 0, foot[2] - 0.018);
    }
  }
  at(b.head, [0, y, z]);
  const width = fox ? 0.33 : buffalo ? 0.46 : deer ? 0.266 : horse ? 0.244 : tiger ? 0.37 : 0.419;
  const length = horse ? 0.73 : buffalo ? 0.517 : deer ? 0.488 : fox ? 0.375 : tiger ? 0.414 : 0.381;
  const face = width * 0.75;
  const muzzle = width * (fox ? 0.31 : horse ? 0.74 : buffalo ? 0.826 : 0.597);
  ball(fur, [0, 0, 0], [width, width * 0.94, width * 1.02]);
  sweep(
    fur,
    [
      [0, 0.12, 0],
      [0, 0.055, face * 0.72],
      [0, -0.055, length * 0.84],
      [0, -0.121, length],
    ],
    [width * 0.72, width * 0.72, muzzle * 0.94, muzzle * 0.8],
    horse ? 0.98 : 0.69,
  );
  ball(
    hoof && !deer ? (buffalo ? '#613024' : night) : cream,
    [0, -0.124, length],
    [muzzle, muzzle * 0.63, muzzle * 0.72],
  );
  if (!hoof || deer) ball(ink, [0, -0.066, length + muzzle * 0.57], [muzzle * 0.526, 0.058, 0.062]);
  for (const s of sides) {
    const ear = fox ? 0.55 : deer ? 0.373 : horse ? 0.39 : tiger ? 0.178 : 0.263;
    const tip: V = [s * width * (deer ? 2.09 : 1.28), width * 0.48 + ear, -0.091];
    sweep(
      fur,
      [[s * width * 0.54, 0.146, 0], [s * width * 0.9, width * 0.63, -0.026], tip],
      [0.098, fox ? 0.132 : 0.103, tiger ? 0.052 : 0.002],
      0.7,
      [1, 0, 0],
      trim,
    );
    leaf(
      fox ? pink : trim,
      [s * width * 0.67, width * 0.56, 0.069],
      [tip[0] * 0.95, tip[1] - 0.053, tip[2] + 0.029],
      0.07,
      accent,
      0,
    );
    if (buffalo || horse)
      ball(ink, [s * muzzle * 0.54, -0.084, length + muzzle * 0.58], [0.042, 0.035, 0.021], s * 0.49);
    if (buffalo) {
      sweep(
        '#592d25',
        [
          [s * 0.314, 0.15, 0],
          [s * 0.692, 0.18, -0.04],
          [s * 0.971, 0.381, -0.15],
          [s * 1.08, 0.682, -0.369],
        ],
        [0.169, 0.128, 0.072, 0.002],
        1,
        [0, 1, 0],
        gold,
      );
      link(gold, [s * 0.55, 0.166, -0.015], [s * 0.642, 0.17, -0.03], 0.155, 0.14);
    }
    if (deer) {
      sweep(
        gold,
        [
          [s * 0.156, 0.146, 0],
          [s * 0.221, 0.358, -0.027],
          [s * 0.356, 0.592, -0.27],
          [s * 0.408, 0.881, -0.34],
        ],
        [0.082, 0.075, 0.046, 0.002],
      );
      link(gold, [s * 0.296, 0.49, -0.18], [s * 0.609, 0.719, -0.19], 0.05, 0);
      link(cream, [s * 0.213, 0.34, -0.053], [s * 0.105, 0.588, 0.031], 0.046, 0);
    }
    if (tiger) {
      for (let j = 0; j < 3; j++) {
        leaf(
          night,
          [s * 0.349, 0.102 - j * 0.083, 0.033],
          [s * 0.226, 0.028 - j * 0.06, 0.285],
          0.054,
          night,
          0,
          [0, 1, 0],
        );
        leaf(
          white,
          [s * 0.31, -j * 0.081, 0.071],
          [s * (0.544 - j * 0.052), -0.029 - j * 0.131, -0.11],
          0.105,
          '#adcefa',
          0,
          [0, 1, 0],
        );
      }
      ball(cream, [s * 0.122, -0.129, 0.455], [0.149, 0.108, 0.139]);
      sweep(
        cream,
        [
          [s * 0.148, -0.165, 0.509],
          [s * 0.149, -0.316, 0.516],
          [s * 0.126, -0.427, 0.481],
        ],
        [0.056, 0.038, 0.001],
      );
      leaf(night, [s * 0.083, 0.084, 0.36], [s * 0.363, 0.191, 0.124], 0.058, blue, 0.038, [0, 1, 0]);
      for (let i = 0; i < 2; i++)
        path(
          night,
          0.019,
          [s * 0.311, 0.029 - i * 0.087, 0.206],
          [s * 0.32, -0.014 - i * 0.087, 0.187],
          [s * 0.386, -0.032 - i * 0.087, 0.081],
        );
    }
    if (fox || deer)
      for (let j = 0; j < 3; j++)
        leaf(
          white,
          [s * 0.19, -0.046 - j * 0.046, 0.107],
          [s * (width + 0.161 - j * 0.046), 0.054 - j * 0.14, -0.067],
          0.081,
          fox ? pink : jade,
          0,
          [0, 1, 0],
        );
    if (lion) {
      leaf(pine, [s * 0.059, 0.131, 0.423], [s * 0.481, 0.209, 0.093], 0.081, gold, 0.075, [0, 1, 0]);
      sweep(
        gold,
        [
          [s * 0.274, 0.185, -0.027],
          [s * 0.333, 0.43, -0.081],
          [s * 0.277, 0.625, -0.182],
        ],
        [0.083, 0.067, 0.004],
      );
      sweep(
        cream,
        [
          [s * 0.081, -0.19, 0.498],
          [s * 0.265, -0.236, 0.48],
          [s * 0.37, -0.144, 0.375],
        ],
        [0.032, 0.048, 0.002],
      );
    }
    if (lion)
      for (let i = 0; i < 7; i++) {
        const a = 0.19 + i * 0.442;
        const X = s * 0.416 * sin(a),
          Y = 0.437 * cos(a);
        ball(i % 2 ? pine : '#118486', [X, Y, -0.119], [0.177, 0.175, 0.222]);
        if (k.detail)
          path(
            jade,
            0.022,
            [X - s * 0.106, Y, 0.025],
            [X, Y + 0.095, 0.047],
            [X + s * 0.103, Y, 0.023],
            [X, Y - 0.05, 0.059],
            [X - 0.022, Y, 0.061],
          );
      }
  }
  if (buffalo) ring(gold, [0, -0.255, length + 0.228], 0.12, 0.025);
  if (tiger)
    for (let i = -1; i <= 1; i++)
      leaf(night, [i * 0.11, 0.351, 0.054], [i * 0.061, 0.189 + 0.048 * Math.abs(i), 0.307], 0.047, blue, 0.025);
  if (lion || deer || horse) {
    leaf(gold, [0, 0.32, 0.025], [0, 0.06, face + 0.13], 0.11, trim, 0.024);
    jewel([0, 0.193, face + 0.046], 0.079, lion ? red : jade);
  }
  if (fox) {
    for (const s of sides) {
      leaf(white, [0, -0.179, 0.214], [s * 0.314, -0.332, 0.158], 0.086, pink, 0.026, [0, 1, 0]);
      leaf(pink, [s * 0.161, 0.209, 0.169], [s * 0.351, 0.566, -0.012], 0.077, white, 0.015);
    }
    k.blossom([0, -0.292, 0.226], 0.106, pink);
    for (let i = -1; i < 2; i++)
      point(i ? pink : lilac, [i * 0.065, 0.158, face + 0.026], [0.028, i ? 0.036 : 0.087, 0.031], -i * 0.43);
    for (const s of sides)
      path(amethyst, 0.017, [s * 0.129, 0.07, 0.29], [s * 0.222, 0.124, 0.212], [s * 0.32, 0.154, 0.128]);
  }
  k.eye(
    width * 0.596,
    horse ? 0.063 : 0.047,
    face,
    fox ? 0.083 : lion ? 0.105 : horse ? 0.065 : 0.089,
    fox ? '#ec2882' : tiger ? '#21b7ff' : buffalo ? orange : jade,
    fox ? 0.38 : 0.29,
  );
  at(b.jaw, [0, -0.19, length * 0.55]);
  ball(hoof ? fur : cream, [0, -0.058, length * 0.371], [muzzle * 0.82, 0.066, muzzle * 0.8]);
  if (horse) {
    at(b.fx, [0, -0.11, length + 0.08]);
    for (let i = -2; i <= 2; i++)
      sweep(
        i % 2 ? orange : i ? red : gold,
        [
          [0, 0, 0],
          [i * 0.072, 0.043, 0.35],
          [i * 0.091, 0.143, 0.71],
          [i * 0.153, 0.18 + 0.087 * i, 1.47 - 0.27 * Math.abs(i)],
        ],
        [0.031, 0.136, 0.109, 0.001],
      );
  }
  if (fox) {
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.342;
      at(b.tails[i + 4], [0, 0.681, -0.43]);
      const x = 1.292 * sin(a),
        yy = 1.381 * cos(a) + 0.218;
      const side: V = [cos(a), -sin(a), 0];
      const curve: V = [x * 0.891, yy * 0.79, -0.632];
      const tip: V = [x * 1.061 - 0.114 * cos(a), yy * 1.14 + 0.029, -0.284];
      sweep(
        i % 2 ? lilac : amethyst,
        [[0, 0, 0], [x * 0.295, yy * 0.23, -0.319], [x * 0.618, yy * 0.47, -0.614], curve, [x, yy, -0.48]],
        [0.066, 0.122, 0.212, 0.193, 0.004],
        0.946,
        side,
        '#ce74f7',
      );
      sweep(
        white,
        [[x * 0.771, yy * 0.61, -0.601], curve, [x * 0.978, yy * 0.99, -0.525], tip],
        [0.042, 0.193, 0.104, 0.002],
        0.962,
        side,
        '#ffa8dc',
      );
      if (k.detail)
        for (const s of sides) {
          leaf(
            '#ffd4fb',
            [curve[0] + s * 0.116 * side[0], curve[1] + s * 0.116 * side[1], -0.609],
            [tip[0] + s * 0.148 * side[0], tip[1] + s * 0.149 * side[1] - 0.192, -0.435],
            0.081,
            white,
            0.053,
            side,
          );
        }
    }
  } else {
    at(b.tails[0], [0, h + 0.08, -d - 0.19]);
    if (tiger || buffalo) {
      sweep(
        fur,
        [
          [0, 0, 0],
          [0.263, -0.186, -0.33],
          [0.62, 0.087, -0.51],
          [0.72, 0.53, -0.718],
          [0.526, 0.702, -0.782],
        ],
        [0.063, 0.056, 0.049, 0.04, 0.046],
      );
      sweep(
        trim,
        [
          [0.708, 0.508, -0.694],
          [0.568, 0.704, -0.782],
          [0.376, 0.666, -0.84],
        ],
        [0.042, 0.079, 0.004],
      );
      if (tiger) {
        link(night, [0.263, -0.186, -0.33], [0.343, -0.164, -0.372], 0.06, 0.059);
        link(night, [0.62, 0.087, -0.51], [0.667, 0.184, -0.556], 0.053, 0.052);
      }
    } else
      for (let i = -2; i <= 2; i++) {
        const q = i * 0.104;
        sweep(
          i % 2 ? trim : accent,
          [
            [0, 0, 0],
            [q, 0.19, -0.311],
            [q * 1.72, 0.36, -0.549],
            [q * 2, 0.74 - 0.107 * Math.abs(i), -0.76],
          ],
          [0.065, 0.106, 0.096, 0.001],
          0.83,
          [1, 0, 0],
          gold,
        );
      }
  }
}
