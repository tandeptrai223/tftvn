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
  orange,
  night,
  sin,
  cos,
} from './Studio';

export type Bird = 'phuong' | 'lac' | 'vang' | 'hac' | 'ke';
const feathers = {
  phuong: [red, orange, gold, '#8b1230', 1.17, 1.99, 1.67],
  lac: [pine, jade, cream, night, 1.22, 1.94, 1.48],
  vang: [gold, '#df7215', '#ffef94', '#84331b', 1.26, 1.96, 1.52],
  hac: [white, ink, '#cedeeb', ink, 1.3, 2.39, 1.35],
  ke: [white, '#e8dfd2', gold, red, 0.85, 1.495, 0.78],
} as const;
export function bird(id: Bird, k: Studio, b: Rig) {
  const [coat, wing, edge, dark, h, y, span] = feathers[id];
  const fire = id === 'phuong',
    crane = id === 'hac',
    rooster = id === 'ke',
    sun = id === 'vang',
    long = crane || id === 'lac' || sun;
  const { set, at, ball, leaf, sweep, link, jewel, point } = k;
  const chest = rooster ? 0.437 : crane ? 0.264 : 0.329,
    z = crane ? 0.44 : 0.57;
  set(b.body);
  sweep(
    coat,
    [
      [0, h + 0.094, -0.801],
      [0, h, -0.337],
      [0, h + 0.031, 0.13],
      [0, h + 0.137, 0.416],
      [0, h + 0.202, z],
    ],
    [0.065, chest * 0.82, chest, chest * 0.86, 0.059],
    1.17,
    [1, 0, 0],
    edge,
  );
  sweep(
    crane ? ink : coat,
    [
      [0, h, 0.27],
      [0, h + 0.315, z * 0.894],
      [0, (h + y) / 2 + 0.06, crane ? 0.18 : z * 0.61],
      [0, y - 0.035, z - 0.141],
      [0, y, z],
    ],
    [chest * 0.82, crane ? 0.111 : chest * 0.672, crane ? 0.084 : 0.143, 0.144, 0.151],
  );
  if (crane)
    sweep(
      white,
      [
        [0, h + 0.211, 0.427],
        [0, h + 0.581, 0.274],
        [0, y - 0.231, 0.35],
        [0, y - 0.03, 0.487],
      ],
      [0.06, 0.059, 0.054, 0.067],
    );
  for (let j = -3; j <= 3; j++) {
    const x = j * 0.068;
    leaf(
      j % 2 ? edge : wing,
      [x, h + 0.318, z - 0.088],
      [x * 1.27, h + 0.014 + 0.029 * Math.abs(j), z + 0.037],
      0.068,
      gold,
      0,
    );
  }
  if (!crane) {
    for (const s of sides) {
      k.path(
        gold,
        0.027,
        [s * chest * 0.74, h + 0.311, z - 0.21],
        [s * 0.174, h + 0.247, z + 0.013],
        [0, h + 0.133, z + 0.09],
      );
      leaf(edge, [0, h + 0.114, z + 0.083], [s * 0.186, h - 0.072, z - 0.008], 0.062, gold);
    }
    jewel([0, h + 0.148, z + 0.104], 0.094, fire ? jade : red);
  }
  at(b.head, [0, y, z]);
  const r = rooster ? 0.273 : crane ? 0.179 : 0.221;
  ball(coat, [0, 0, 0], [r, r, r * 1.17]);
  if (crane) ball(red, [0, 0.141, 0.011], [r * 0.71, 0.081, 0.164]);
  if (rooster) {
    for (let i = 0; i < 5; i++)
      ball(red, [0, 0.337 - i * 0.015, 0.136 - i * 0.102], [0.079, 0.135 + 0.067 * sin(i * 0.76), 0.096], 0, -0.36);
    for (const s of sides) ball(red, [s * 0.065, -0.211, 0.204], [0.074, 0.136, 0.054]);
  }
  const l = crane ? 0.95 : long ? 0.837 : 0.434;
  sweep(
    rooster ? orange : gold,
    [
      [0, 0.039, 0.102],
      [0, 0.009, 0.257],
      [0, -0.016, l * 0.87],
      [0, long ? -0.023 : -0.126, l],
    ],
    [0.113, 0.102, long ? 0.033 : 0.069, 0.002],
    0.796,
    [1, 0, 0],
    cream,
  );
  at(b.jaw, [0, -0.049, 0.13]);
  link('#aa5118', [0, 0, 0], [0, -0.014, l - 0.167], 0.063, 0.004);
  set(b.head);
  k.eye(r * 0.721, 0.045, r * 0.72, crane ? 0.048 : 0.066, fire ? jade : '#ad5617', 0.32);
  for (const s of sides) {
    leaf(
      crane ? ink : dark,
      [s * r * 0.41, 0.091, r * 0.775],
      [s * r * 1.25, 0.167, -0.184],
      0.059,
      edge,
      0.043,
      [0, 1, 0],
    );
    if (!crane && !rooster)
      for (let i = 0; i < 3; i++)
        leaf(
          i === 1 ? edge : wing,
          [s * 0.121, -0.036 * i, 0],
          [s * (0.236 + i * 0.042), 0.226 - i * 0.133, -0.374],
          0.077,
          gold,
          0,
          [0, 1, 0],
        );
  }
  at(b.crest, [0, 0.135, -0.093]);
  if (!crane && !rooster)
    for (let j = -2; j <= 2; j++) {
      const x = j * 0.136;
      sweep(
        j % 2 ? edge : coat,
        [
          [0, 0, 0],
          [x * 0.43, 0.173, -0.13],
          [x, 0.308, -0.377],
          [x * 1.05, 0.594 - 0.106 * Math.abs(j), -0.514],
        ],
        [0.039, 0.073, 0.052, 0.001],
        0.57,
        [1, 0, 0],
        gold,
      );
    }
  if (sun) {
    at(b.charm, [0, 1.866, -0.704]);
    k.ring(gold, [0, 0, 0], 0.562, 0.032);
    k.ring(orange, [0, 0, 0], 0.49, 0.014);
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7;
      point(gold, [0.563 * sin(a), 0.563 * cos(a), 0], [0.048, i % 2 ? 0.173 : 0.112, 0.042], -a);
    }
  }
  for (let i = 0; i < 2; i++) {
    const s = sides[i];
    at(b.legs[i], [s * 0.189, h + 0.146, 0.143]);
    ball(coat, [s * 0.171, 0, -0.035], [0.312, 0.166, 0.299]);
    for (let j = 0; j < 9; j++) {
      const f = j / 8;
      const end: V = [s * (span * (0.62 + 0.385 * cos(f * 1.612))), 0.067 + 0.55 * (1 - f) ** 2, 0.18 - 1.316 * f];
      const start: V = [s * (0.204 - 0.093 * f), 0, 0.079 - f * 0.283];
      const mid: V = [(end[0] + start[0]) * 0.52, 0.219 - 0.113 * f, -0.396 * f];
      sweep(
        crane ? (j < 3 ? white : ink) : j % 2 ? wing : dark,
        [start, mid, end],
        [0.023, 0.173, 0.006],
        0.317,
        [0, 0, 1],
        crane ? '#8994a6' : edge,
      );
      leaf(
        j % 2 ? coat : edge,
        [s * 0.155, 0.097, 0.109 - f * 0.36],
        [end[0] * 0.73, end[1] * 0.721 + 0.13, end[2] * 0.61],
        0.109,
        crane ? white : gold,
        0.116,
        [0, 0, 1],
      );
    }
    at(b.legs[i + 2], [s * 0.138, h - 0.163, 0.004]);
    const length = (h - 0.202) * 0.5;
    link(crane ? ink : gold, [0, 0, 0], [0, -length, -0.126], 0.041, 0.033);
    ball(coat, [0, -0.076, -0.027], [0.127, 0.212, 0.144]);
    at(b.feet[i + 2], [0, -length, -0.126]);
    link(crane ? night : orange, [0, 0, 0], [0, -length, 0.126], 0.031, 0.026);
    if (rooster) link(cream, [0, -0.19, 0.081], [s * 0.052, -0.23, -0.106], 0.049, 0.002);
    for (let j = -1; j <= 1; j++)
      link(gold, [0, -length, 0.126], [0.106 * j, -length - 0.02, 0.327 - 0.033 * Math.abs(j)], 0.035, 0.004);
  }
  const rainbow = ['#9836cd', '#2779d5', '#0ca593', '#ffad12', '#d82328'];
  for (let j = -4; j <= 4; j++) {
    const u = j / 4,
      a = u * (rooster ? 0.88 : 1.19);
    at(b.tails[j + 4], [u * 0.105, h + 0.033, -0.481]);
    const width = crane ? 0.09 : fire ? 0.156 : 0.135;
    const radius = rooster ? 1.046 : fire ? 1.39 : crane ? 0.439 : 1.125;
    const tip: V = [
      radius * sin(a),
      radius * cos(a) * (rooster ? 1.13 : fire ? 1.04 : 0.76) - 0.12,
      -(crane ? 0.716 : 1.171) + 0.2 * u * u,
    ];
    const color = rooster ? rainbow[Math.abs(j)] : crane ? ink : j % 2 ? wing : coat;
    sweep(
      color,
      [
        [0, 0, 0],
        [tip[0] * 0.442, tip[1] * 0.26 + 0.217, -0.367],
        [tip[0] * 0.871, tip[1] * 0.847 + 0.11, -0.893 + u * u * 0.14],
        tip,
      ],
      [0.018, width * 0.64, width, 0.004],
      0.393,
      [cos(a), -sin(a), 0],
      edge,
    );
    if (fire) {
      sweep(
        j % 2 ? gold : orange,
        [
          [tip[0] * 0.81, tip[1] * 0.78 + 0.11, -0.884 + u * u * 0.14],
          tip,
          [tip[0] * 1.126, tip[1] * 1.17 + 0.11, tip[2] - 0.22],
          [tip[0] * 1.145, tip[1] * 1.231 + 0.21, tip[2] - 0.171],
        ],
        [0.036, 0.074, 0.044, 0.001],
        0.53,
        [cos(a), -sin(a), 0],
        cream,
      );
    }
    if (fire || sun || rooster) {
      const x = tip[0] * 0.871,
        yy = tip[1] * 0.847 + 0.11;
      ball(gold, [x, yy, -0.845 + u * u * 0.14], [0.089, 0.146, 0.041], -a);
      ball(fire ? jade : dark, [x, yy, -0.815 + u * u * 0.14], [0.054, 0.09, 0.031], -a);
    }
  }
}
