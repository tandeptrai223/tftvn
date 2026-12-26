import * as T from 'three';
import { type Rig, type Studio, sides, gold, cream, ink, red, jade, pine, bronze, orange, sin, cos } from './Studio';

export function wealth(k: Studio, b: Rig) {
  const { at, set, ball, link, sweep, coin } = k;
  set(b.body);
  ball(bronze, [0, 0.584, -0.193], [0.615, 0.507, 0.769]);
  ball('#ffda70', [0, 0.508, 0.136], [0.603, 0.445, 0.67]);
  for (let i = 0; i < 5; i++) {
    const f = i - 2;
    k.band(i % 2 ? orange : gold, 1.061 + i * 0.073, 0.346, 0.372, 0.087, 1, f * 0.016, -0.391);
  }
  at(b.head, [0, 0.971, 0.346]);
  ball(gold, [0, 0, 0.044], [0.666, 0.421, 0.506]);
  ball(cream, [0, -0.164, 0.14], [0.615, 0.246, 0.453]);
  for (const s of sides) {
    ball(orange, [s * 0.351, 0.244, 0.18], [0.235, 0.254, 0.253]);
    ball(gold, [s * 0.35, 0.268, 0.22], [0.204, 0.218, 0.216]);
    k.path(bronze, 0.048, [s * 0.167, 0.344, 0.31], [s * 0.352, 0.464, 0.281], [s * 0.576, 0.384, 0.102]);
    for (let j = 0; j < 4; j++)
      ball(orange, [s * (0.614 - 0.038 * j), 0.06 + j * 0.021, -0.063 * j], [0.063, 0.062, 0.096]);
  }
  k.eye(0.346, 0.27, 0.373, 0.139, pine, 0.16);
  k.path(ink, 0.021, [-0.548, -0.09, 0.335], [0, -0.12, 0.606], [0.548, -0.09, 0.335]);
  coin([0, -0.195, 0.671], 0.224);
  k.point(red, [0, 0.415, 0.206], [0.114, 0.118, 0.13]);
  for (let i = 0; i < 4; i++) {
    const s = i % 2 ? 1 : -1;
    at(b.legs[i], [s * 0.457, 0.556, i < 2 ? 0.245 : -0.387]);
    if (i >= 2) {
      ball(orange, [s * 0.159, -0.016, -0.054], [0.311, 0.369, 0.563], 0, -0.45);
      sweep(
        gold,
        [
          [s * 0.197, 0.01, 0.289],
          [s * 0.34, -0.259, -0.302],
          [s * 0.301, -0.436, -0.41],
        ],
        [0.23, 0.146, 0.093],
      );
      for (let j = 0; j < 3; j++) ball(cream, [s * (0.306 + 0.086 * j), -0.43, -0.363], [0.076, 0.062, 0.219]);
    } else {
      sweep(
        gold,
        [
          [0, 0.092, 0],
          [s * 0.196, -0.165, -0.059],
          [s * 0.125, -0.412, 0.228],
        ],
        [0.137, 0.123, 0.089],
      );
      k.band(red, -0.354, 0.109, 0.116, 0.073, 1, s * 0.152, 0.189);
      for (let j = -1; j <= 1; j++) {
        link(gold, [s * 0.128, -0.405, 0.218], [s * 0.139 + j * 0.115, -0.468, 0.436], 0.052, 0.026);
        ball(orange, [s * 0.139 + j * 0.115, -0.468, 0.436], [0.067, 0.062, 0.081]);
      }
    }
  }
  at(b.charm, [0, 1.467, -0.434]);
  for (let j = 0; j < 7; j++) coin([0.926 * sin(j * 2.82), 0.34 * cos(j * 2.82), 0.841 * cos(j * 2.82)], 0.138);
}

export function village(cake: boolean, k: Studio, b: Rig) {
  const { set, at, ball, leaf, link, sweep, band, ring } = k;
  const bark = '#763526',
    leafGreen = '#85c237',
    green = '#256945';
  set(b.body);
  if (cake) {
    // Rounded square cross-sections, tied in both directions.
    const path = new T.Shape();
    path.moveTo(-0.48, -0.59);
    path.lineTo(0.48, -0.59);
    path.quadraticCurveTo(0.59, -0.59, 0.59, -0.48);
    path.lineTo(0.59, 0.48);
    path.quadraticCurveTo(0.59, 0.59, 0.48, 0.59);
    path.lineTo(-0.48, 0.59);
    path.quadraticCurveTo(-0.59, 0.59, -0.59, 0.48);
    path.lineTo(-0.59, -0.48);
    path.quadraticCurveTo(-0.59, -0.59, -0.48, -0.59);
    k.add(
      new T.ExtrudeGeometry(path, {
        depth: 0.66,
        bevelSize: 0.058,
        bevelThickness: 0.067,
        bevelSegments: 2,
        curveSegments: 4,
      }),
      green,
      [0, 1.151, -0.33],
    );
    for (const s of sides) {
      k.box(cream, [s * 0.394, 1.151, 0], [0.078, 1.314, 0.807]);
      k.box(gold, [0, 1.151 + s * 0.391, 0], [1.316, 0.084, 0.809]);
      k.box(leafGreen, [s * 0.51, 1.139, 0.398], [0.11, 0.978, 0.021]);
    }
    band(red, 0.673, 0.672, 0.698, 0.145, 0.682);
    k.jewel([0, 0.686, 0.453], 0.136, gold);
    k.eye(0.191, 1.311, 0.414, 0.099, bronze, 0.418);
    k.path(ink, 0.023, [-0.12, 1.074, 0.416], [0, 1.059, 0.43], [0.138, 1.094, 0.41]);
    at(b.head, [0, 1.729, 0.017]);
    for (let j = -3; j <= 3; j++)
      leaf(j % 2 ? pine : leafGreen, [0, 0.01, 0], [j * 0.234, 0.673 - 0.129 * Math.abs(j), -0.124], 0.14, gold);
    k.blossom([0, 0.14, 0.119], 0.179, red);
    set(b.body);
    for (const s of sides)
      for (let j = 0; j < 3; j++)
        leaf(
          pine,
          [s * 0.486, 1.591, -0.114],
          [s * (1.073 - 0.138 * j), 1.749 - j * 0.159, -0.208],
          0.14,
          leafGreen,
          0.052,
          [0, 1, 0],
        );
  } else {
    ball(bark, [0, 0.984, 0], [0.683, 0.69, 0.668]);
    for (let j = -4; j <= 4; j++) {
      const a = j * 0.613;
      k.path(
        bronze,
        0.023,
        [0, 1.624, 0],
        [sin(a) * 0.514, 1.413, cos(a) * 0.512],
        [sin(a) * 0.687, 0.962, cos(a) * 0.67],
        [sin(a) * 0.468, 0.526, cos(a) * 0.467],
      );
    }
    band(red, 0.593, 0.593, 0.517, 0.15, 1.064);
    at(b.head, [0, 1.166, 0.421]);
    ball('#ffda96', [0, 0, 0], [0.503, 0.448, 0.334]);
    for (const s of sides) {
      k.path(bark, 0.033, [s * 0.049, 0.231, 0.273], [s * 0.226, 0.262, 0.235], [s * 0.43, 0.168, 0.167]);
      ball('#dd6c49', [s * 0.343, -0.068, 0.232], [0.092, 0.054, 0.021]);
    }
    k.eye(0.195, 0.05, 0.288, 0.081, pine, -0.12);
    ball(ink, [0, -0.147, 0.329], [0.055, 0.044, 0.022]);
    band(pine, 0.353, 0.439, 0.527, 0.116, 1.176, 0, -0.227);
    k.jewel([0, 0.36, 0.36], 0.081, jade);
    at(b.crest, [0, 0.359, -0.344]);
    for (let i = 0; i < 9; i++) {
      const a = i * 0.6981;
      leaf(
        i % 2 ? green : leafGreen,
        [0, 0, 0],
        [0.89 * sin(a), 0.143 + 0.259 * sin(i * 3.26), 0.873 * cos(a)],
        0.158,
        gold,
        0.419,
        [cos(a), 0, -sin(a)],
      );
    }
    ball(bark, [0, 0.146, 0], [0.184, 0.251, 0.204]);
    ring(gold, [0, 0.207, 0], 0.174, 0.029, true);
    at(b.charm, [0, 1.012, 0.813]);
    link('#f0b850', [-0.614, 0, 0], [0.931, 0, 0], 0.051);
    for (let j = -3; j <= 3; j++) ball(ink, [j * 0.118, 0.015, 0.047], [0.024, 0.024, 0.013]);
    k.tassel([0.805, 0, 0], 0.424, red);
    at(b.train, [0, 1.027, 0.792]);
    for (let i = 0; i < 4; i++) {
      const x = i * 0.324;
      ball(i % 2 ? cream : gold, [x, 0.17 * sin(i), 0], [0.056, 0.043, 0.024], 0.51);
      link(gold, [x + 0.046, 0.17 * sin(i), 0], [x + 0.046, 0.17 * sin(i) + 0.165, 0], 0.012);
      leaf(
        gold,
        [x + 0.046, 0.17 * sin(i) + 0.16, 0],
        [x + 0.126, 0.17 * sin(i) + 0.103, 0],
        0.022,
        cream,
        0,
        [0, 1, 0],
      );
    }
  }
  for (const s of sides) {
    const i = s === 1 ? 1 : 0;
    at(b.legs[i], [s * 0.545, 1.301, 0]);
    const elbow: [number, number, number] = [s * 0.239, -0.266, 0.291];
    sweep(cake ? pine : bark, [[0, 0, 0], [s * 0.242, -0.1, 0.098], elbow], [0.162, 0.17, 0.099]);
    at(b.feet[i], elbow);
    const grip: [number, number, number] = cake ? [0, 0.025, 0.379] : [-s * 0.452, -0.067, 0.479];
    link(cake ? leafGreen : green, [0, 0, 0], grip, 0.116, cake ? 0.204 : 0.112);
    ball(cake ? cream : '#ffca86', grip, cake ? [0.206, 0.195, 0.179] : [0.119, 0.103, 0.099]);
    if (cake) for (let n = -1; n <= 1; n++) ball(gold, [n * 0.097, 0.026, 0.521], [0.059, 0.116, 0.055]);
    at(b.legs[i + 2], [s * 0.294, 0.581, 0]);
    link(cake ? green : bark, [0, 0, 0], [0, -0.383, 0.019], 0.186, 0.116);
    band(gold, -0.316, 0.144, 0.164, 0.092);
    ball(cake ? pine : bark, [0, -0.444, 0.068], [0.199, 0.135, 0.254]);
  }
}
