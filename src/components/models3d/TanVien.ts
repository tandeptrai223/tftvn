import * as T from 'three';
import { type Kit, type V } from './Toon';
const brown = '#87422d',
  hair = '#191422',
  strand = '#392636',
  gold = '#e9a342',
  rim = '#ffe094',
  armor = '#25493f',
  jade = '#2ac8a1',
  red = '#be3323',
  wine = '#60161f',
  leather = '#35202a';
const sides = [-1, 1];
type Node = T.Object3D;
type Limb = { bone: Node; elbow: Node; hand: Node };
type Leg = { thigh: Node; shin: Node; boot: Node };
export function sculpt(
  k: Kit,
  body: Node,
  head: Node,
  skirt: Node,
  arms: Limb[],
  legs: Leg[],
  axe: Node,
  [eyes, left, right, jaw, tail]: Node[],
) {
  const { ball, band, link, path, point, set, add, detail } = k;
  function disc(x: number, y: number, z: number, r: number) {
    const geo = new T.SphereGeometry(1, detail ? 40 : 16, detail ? 16 : 8);
    const uv = [];
    for (let i = 0; i < geo.attributes.position.count; i++)
      uv.push(geo.attributes.position.getX(i), geo.attributes.position.getY(i));
    geo.setAttribute('emblem', new T.Float32BufferAttribute(uv, 2));
    add(geo.scale(r, r, r * 0.258), '#b37a39', [x, y, z]);
    k.ring(gold, [x, y, z], r, 0.042 * r);
  }
  function robe() {
    const pos: number[] = [],
      ix: number[] = [],
      n = detail ? 80 : 32;
    for (let j = 0; j <= 8; j++) {
      const t = j / 8;
      for (let i = 0; i < n; i++) {
        const a = (2 * Math.PI * i) / n;
        const fold = t * (0.087 * Math.sin(a * 10) + 0.043 * Math.sin(a * 16));
        pos.push(
          (1.705 + 0.749 * t + fold) * Math.sin(a),
          0.283 - 2.563 * t + t * t * (0.326 * Math.sin(a * 3 + 0.2) + 0.156 * Math.cos(a * 4)),
          (1.251 + 0.412 * t + fold) * Math.cos(a),
        );
        const l = j * n + i,
          h = j * n + ((i + 1) % n);
        if (j) ix.push(l, l - n, h, l - n, h - n, h);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    add(g, '#11463a');
  }
  set(head);
  ball(hair, [0, 1.67, -0.34], [1.096, 1.11, 1.02]);
  // Tied hair and swept locks
  ball(hair, [0, 2.84, -0.55], [0.63, 0.58, 0.62]);
  band(gold, 2.58, 0.54, 0.54, 0.22, 1, 0, -0.49);
  for (const s of sides) {
    ball(brown, [s * 1.084, 1, 0.139], [0.107, 0.208, 0.05], -s * 0.27);
    k.ring(gold, [s * 1.085, 0.61, 0.108], 0.145, 0.038);
    ball(hair, [s * 0.95, 1.46, 0.21], [0.162, 0.63, 0.37], -s * 0.1);
    for (let i = 0; i < (detail ? 6 : 2); i++) {
      const x = 0.12 + i * 0.148;
      path(
        i % 2 ? hair : strand,
        0.106,
        [s * x, 2.05, 1 - x * x * 0.45],
        [s * x * 1.05, 2.43, 0.7 - x * x * 0.5],
        [s * x * 0.64, 2.68, -0.14],
        [s * x * 0.36, 2.67, -0.66],
      );
    }
    path(
      hair,
      0.064,
      [s * 0.974, 0.968, 0.321],
      [s * 0.874, 0.587, 0.574],
      [s * 0.621, 0.241, 0.823],
      [s * 0.34, 0.122, 0.978],
      [0, 0.09, 1.012],
    );
    path(
      hair,
      0.063,
      [s * 0.002, 0.603, 0.987],
      [s * 0.261, 0.587, 0.987],
      [s * 0.497, 0.544, 0.904],
      [s * 0.639, 0.433, 0.792],
    );
    if (detail)
      for (let j = 0; j < 10; j++) {
        const x = j * 0.063;
        link(
          j % 2 ? hair : strand,
          [s * x, 0.222 + 0.341 * x * x, 1.03 - 0.43 * x * x],
          [s * x * 0.877, -0.058 + 0.537 * x * x, 1.018 - 0.327 * x * x],
          0.084,
          0.032,
        );
      }
    ball(brown, [s * 0.123, 0.804, 1.101], [0.054, 0.024, 0.038]);
  }
  band(gold, 1.983, 1.136, 1.11, 0.35, 0.976);
  band('#88341e', 1.99, 1.151, 1.126, 0.214, 0.976);
  for (const s of sides) {
    path(
      rim,
      0.047,
      [0, 1.865, 1.137],
      [s * 0.56, 2.02, 0.987],
      [s * 0.915, 2.14, 0.68],
      [s * 1.1, 2.325, 0.32],
    );
    point(gold, [s * 0.903, 2.24, 0.69], [0.14, 0.456, 0.118], -s * 0.59);
    if (detail)
      for (let i = 1; i < 5; i++)
        point(
          gold,
          [s * Math.sin(i * 0.227) * 1.16, 1.992, Math.cos(i * 0.227) * 1.118],
          [0.058, 0.091, 0.061],
        );
  }
  point(gold, [0, 2.071, 1.12], [0.358, 0.534, 0.136]);
  point(jade, [0, 2.072, 1.232], [0.192, 0.303, 0.083]);
  point('#fffcd8', [-0.043, 2.155, 1.299], [0.047, 0.086, 0.027]);
  for (const s of sides) {
    set(eyes);
    const x = s * 0.453;
    ball(hair, [x, 0.032, 0.885], [0.317, 0.138, 0.103], s * 0.188);
    ball('#ffeeda', [x, 0, 0.899], [0.298, 0.121, 0.109], s * 0.188);
    ball('#632815', [x - s * 0.043, 0, 1.005], [0.124, 0.126, 0.045]);
    ball('#1b1119', [x - s * 0.043, 0.018, 1.036], [0.085, 0.097, 0.029]);
    ball('#fffadd', [x - s * 0.043 - 0.043, 0.071, 1.061], [0.037, 0.037, 0.018]);
    set(s < 0 ? left : right);
    path(
      hair,
      0.067,
      [-s * 0.311, -0.029, 0.996],
      [-s * 0.071, 0.023, 0.982],
      [s * 0.157, 0.065, 0.897],
      [s * 0.365, 0.052, 0.738],
    );
    point(hair, [-s * 0.305, -0.03, 1], [0.091, 0.08, 0.071], s * 0.18);
  }
  set(jaw);
  ball('#491e22', [0, 0, 1.001], [0.336, 0.118, 0.064]);
  ball('#ffe2be', [0, 0.051, 1.027], [0.322, 0.061, 0.053]);
  ball(hair, [0, -0.31, 0.794], [0.496, 0.222, 0.271]);

  set(tail);
  path(hair, 0.268, [0, 0, 0], [0, -0.37, -0.47], [0.23, -1.58, -0.81], [0.38, -2.55, -0.91]);
  point(hair, [0.41, -2.58, -0.93], [0.309, 0.93, 0.31], 0.23);
  set(body);
  // Crimson shoulder sash and chased chest clasp.
  const sash = new T.CatmullRomCurve3([
    new T.Vector3(-1.86, 5.25, 0.34),
    new T.Vector3(-1.46, 4.74, 1.378),
    new T.Vector3(-0.98, 4.12, 1.773),
    new T.Vector3(-0.57, 3.71, 1.752),
    new T.Vector3(-0.224, 3.315, 1.49),
    new T.Vector3(0.571, 2.397, 1.338),
    new T.Vector3(1.204, 1.083, 0.855),
  ]);
  const count = detail ? 42 : 18;
  const seams = [-0.244, -0.21, -0.152, 0.152, 0.21, 0.244];
  for (let j = 0; j < 5; j++) {
    const pos: number[] = [],
      ix: number[] = [];
    for (let i = 0; i <= count; i++) {
      const p = sash.getPoint(i / count);
      for (const u of [seams[j], seams[j + 1]]) {
        pos.push(p.x + u, p.y + u, p.z + 0.035 - 0.51 * u * u - 0.33 * p.x * u);
      }
      const a = 2 * i;
      if (i) ix.push(a - 2, a, a + 1, a - 2, a + 1, a - 1);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    add(g, j === 0 || j === 4 ? gold : j === 2 ? '#92212a' : wine);
  }
  disc(-0.992, 4.116, 1.856, 0.463);
  band(red, 0.94, 1.623, 1.68, 0.718, 0.823);
  band(leather, 0.536, 1.731, 1.867, 0.708, 0.806);
  for (const y of [0.198, 0.842]) band(gold, y, 1.875, 1.897, 0.098, 0.802);
  disc(0, 0.51, 1.566, 0.58);
  k.ring(rim, [0, 0.51, 1.59], 0.601, 0.06);
  set(skirt);
  robe();
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const x = s * (1.429 + j * 0.169);
      band(armor, -0.397 - j * 0.579, 0.641, 0.803, 0.696, 1.57, x);
      band(gold, -0.692 - j * 0.579, 0.801, 0.812, 0.079, 1.57, x);
    }
    path(
      red,
      0.168,
      [s * 1.61, 0, -0.696],
      [s * 2.42, -1.014, -1.67],
      [s * 2.64, -2.97, -2.85],
      [s * 3.286, -3.69, -3.192],
    );
  }
  point(wine, [0, -1.299, 1.528], [1.09, 2.013, 0.37]);
  point(gold, [0, -1.443, 1.88], [0.434, 0.817, 0.099]);
  point(red, [0, -1.318, 1.967], [0.293, 0.562, 0.063]);
  for (const [i, { bone, elbow }] of arms.entries()) {
    set(bone);
    if (!i) {
      ball(armor, [-0.28, 0.119, 0], [1.286, 1.132, 1.303]);
      for (let j = 0; j < 3; j++) {
        band(armor, -0.21 - 0.394 * j, 1.109, 1.236, 0.42, 1, -0.399 - 0.277 * j);
        band(gold, -0.392 - 0.394 * j, 1.244, 1.24, 0.086, 1, -0.399 - 0.277 * j);
      }
      disc(-0.31, 0.053, 1.164, 0.855);
      for (let j = 0; j < 5; j++) {
        const a = (j - 2) * 0.55;
        ball(rim, [-0.31 + Math.sin(a) * 0.96, 0.053 + Math.cos(a) * 0.96, 0.91], [0.071, 0.071, 0.069]);
      }
    } else {
      const a: V = [1.135, -1.29, 0],
        b: V = [1.336, -1.544, 0];
      link(red, a, b, 0.84, 0.74);
      link(gold, b, [1.369, -1.596, 0], 0.758, 0.741);
    }
    set(elbow);

    band(armor, -1.511, 0.779, 0.554, 1.432);
    for (const [y, r] of [
      [-0.803, 0.82],
      [-1.04, 0.782],
      [-2.148, 0.616],
    ])
      band(gold, y, r, r, 0.116);
    disc(0, -1.51, 0.654, 0.374);
    const { shin, boot } = legs[i];
    set(shin);
    band(leather, -2.032, 0.882, 0.624, 4.153);
    for (let j = 0; j < 3; j++) band(armor, -1.43 - j * 0.612, 0.882 - j * 0.057, 0.805 - j * 0.057, 0.584);
    for (const [y, r] of [
      [-0.48, 0.96],
      [-0.79, 0.93],
      [-3.571, 0.749],
    ])
      band(gold, y, r, r, 0.152);
    point(armor, [0, -0.53, 0.784], [0.891, 1.443, 0.482]);
    disc(0, -0.531, 1.139, 0.459);
    set(boot);
    ball(leather, [0, -0.048, 0.369], [0.821, 0.644, 1.362]);
    band('#15111c', -0.477, 0.842, 0.852, 0.325, 1.652, 0, 0.394);
    point(gold, [0, 0.014, 1.496], [0.393, 0.314, 0.502]);
  }
  set(axe);
  band(leather, 1.316, 0.169, 0.185, 7.106);
  for (let j = -6; j <= 9; j++) band(j % 3 ? wine : gold, j * 0.326, 0.202, 0.202, 0.094);
  point(gold, [0, -2.216, 0], [0.302, 0.672, 0.305]);
  band(gold, 4.203, 0.344, 0.237, 2.168);
  for (const s of sides) {
    const shape = new T.Shape();
    shape.moveTo(0, 0.476);
    shape.quadraticCurveTo(1.31, 0.572, 1.955, 1.644);
    shape.bezierCurveTo(2.753, 0.779, 2.58, -0.844, 1.407, -1.882);
    shape.quadraticCurveTo(1.532, -0.563, 0, -0.422);
    shape.closePath();
    for (const [size, c, z] of [
      [1, '#a4ffe5', 0.081],
      [0.916, armor, 0.14],
      [0.744, gold, 0.195],
      [0.638, '#13323e', 0.231],
    ] as const) {
      const geo = new T.ExtrudeGeometry(shape, {
        depth: z * 2,
        bevelSize: 0.038,
        bevelThickness: 0.032,
        bevelSegments: 1,
        curveSegments: detail ? 12 : 5,
      });
      geo.translate(0, 0, -z).scale(s * size, size, 1);
      add(geo, c, [0, 4.317, 0]);
    }
    for (const j of sides) point(jade, [s * 0.944, 4.321, j * 0.26], [0.457, 0.183, 0.069], s * 0.148);
  }
  disc(0, 4.32, 0.319, 0.568);
  disc(0, 4.32, -0.319, 0.568);
  point(rim, [0, 5.181, 0], [0.342, 0.722, 0.247]);
}
