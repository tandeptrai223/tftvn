import { type Craft, brass, coral, cream, gilt, ink, lacquer, lagoon, silk, signs } from './Craft';
import type { AnimalId, Skeleton } from './Joints';

const bronze = '#bf6828',
  paleGold = '#ffdf89',
  stone = '#7b8272',
  moss = '#516547',
  jade = '#25c9a2',
  red = '#df1f19',
  rust = '#952a10',
  plum = '#593359',
  green = '#126a4b',
  peach = '#ff8867',
  ivory = '#fff1da',
  charcoal = '#303249';

const herd = ['nghe_da', 'ngua_chin_hong_mao', 'trau_vang_ho_tay', 'ky_lan'] as const;
export type Quadruped = (typeof herd)[number];
export function isQuadruped(id: AnimalId): id is Quadruped {
  return (herd as readonly string[]).includes(id);
}

function quadruped(k: Craft, id: Quadruped, j: Skeleton) {
  const { set, ball, path, link, ring, leaf, cloth, jewel, tassel, point, detail } = k;
  const lion = id === 'nghe_da',
    horse = id === 'ngua_chin_hong_mao',
    buffalo = id === 'trau_vang_ho_tay',
    qilin = id === 'ky_lan';
  const hide = horse ? ivory : lion ? stone : buffalo ? '#df8723' : lagoon;
  const trim = horse ? coral : lion ? moss : buffalo ? brass : gilt;
  const mane = horse ? peach : lion ? moss : buffalo ? bronze : '#ed8223';
  const w = buffalo ? 0.363 : lion ? 0.326 : 0.26;
  const dz = lion ? 0.267 : 0.35;
  j.hips.position.y = lion ? 0.615 : buffalo ? 0.678 : 0.741;
  set(j.body);
  cloth(
    hide,
    [
      [0, 0, -dz - 0.253],
      [0, 0, -dz],
      [0, 0.004, 0.008],
      [0, 0.065, dz],
      [0, 0.134, dz + 0.202],
    ],
    [0.09, w, w * 0.9, w, 0.153],
    1.063,
  );
  ball(hide, [0, 0.063, dz], [w, w * 1.14, w * 1.13]);
  ball(hide, [0, 0.006, -dz], [w, w * 1.024, w]);
  if (horse || qilin) {
    // Curved neck, travelling saddle cloth and nine separate locks of pink mane.
    cloth(
      hide,
      [
        [0, 0, 0.229],
        [0, 0.183, 0.33],
        [0, 0.373, 0.379],
        [0, 0.551, 0.441],
        [0, 0.635, 0.487],
      ],
      [0.267, 0.218, 0.153, 0.165, 0.146],
      1.2,
    );
    for (let i = 0; i < 9; i++) {
      const x = i % 2 ? 0.053 : -0.053,
        y = 0.713 - i * 0.066,
        z = 0.401 - i * 0.042;
      cloth(
        i % 2 ? mane : trim,
        [
          [x, y, z],
          [x * 1.27, y + 0.081, z - 0.121],
          [x * 2.1, y + 0.027, z - 0.304],
          [x * 2.32, y + 0.037, z - 0.467],
          [x * 2.69, y + 0.107, z - 0.554],
        ],
        [0.033, 0.082, 0.063, 0.042, 0.003],
        0.63,
        [0, 1, 0],
        horse ? '#ffa5a3' : gilt,
      );
    }
    if (horse) {
      for (const s of signs) {
        cloth(
          '#9e1d27',
          [
            [0, 0.267, -0.067],
            [s * 0.217, 0.211, -0.054],
            [s * 0.269, 0, -0.062],
            [s * 0.274, -0.175, -0.069],
          ],
          [0.241, 0.234, 0.217, 0.174],
          0.124,
          [0, 0, 1],
          gilt,
        );
        tassel([s * 0.27, -0.123, 0.011], 0.211);
        link(gilt, [s * 0.277, -0.13, -0.204], [s * 0.277, -0.13, 0.112], 0.017);
        path(brass, 0.018, [s * 0.219, 0.182, 0.137], [s * 0.237, -0.006, 0.471], [0, 0.005, 0.61]);
      }
    } else {
      for (const s of signs)
        for (let r = 0; r < 3; r++)
          for (let i = 0; i < (detail ? 6 : 4); i++) {
            const z = -0.366 + i * (detail ? 0.132 : 0.198);
            ball(
              r % 2 ? jade : '#168372',
              [s * (0.254 - 0.028 * Math.abs(1 - r)), 0.129 - r * 0.089, z],
              [0.031, 0.089, 0.112],
              s * 0.11,
              -0.491,
            );
          }
      for (const s of signs)
        for (let i = 0; i < 3; i++)
          leaf(
            gilt,
            [s * 0.197, 0.159, 0.345],
            [s * (0.261 + 0.054 * i), 0.481 - i * 0.093, 0.192 - i * 0.052],
            0.055,
            cream,
            0.041,
          );
    }
  } else if (buffalo) {
    for (const s of signs) {
      link(brass, [s * 0.277, 0.229, 0.335], [s * 0.127, -0.155, 0.67], 0.036);
      for (let i = 0; i < 4; i++)
        ball(gilt, [s * (0.243 - i * 0.036), 0.156 - i * 0.081, 0.424 + 0.075 * i], [0.045, 0.046, 0.057]);
    }
    set(j.charm);
    j.charm.position.set(0, -0.072, 0.681);
    link(brass, [0, 0, 0], [0, -0.203, 0], 0.067, 0.139);
    ring(gilt, [0, -0.189, 0], 0.136, 0.022, true);
    ball(lacquer, [0, -0.201, 0], [0.041, 0.048, 0.041]);
  } else {
    ring(brass, [0, 0.064, 0.333], 0.362, 0.037);
    for (let i = -2; i <= 2; i++)
      ball(gilt, [i * 0.089, -0.146 + 0.019 * i * i, 0.552 - i * i * 0.019], [0.052, 0.074, 0.071]);
  }
  set(j.head);
  j.head.position.set(0, lion ? 0.402 : buffalo ? 0.284 : 0.624, lion ? 0.362 : buffalo ? 0.475 : 0.497);
  const headRadius = lion ? 0.337 : buffalo ? 0.291 : 0.218;
  ball(hide, [0, 0, 0], [headRadius, headRadius, headRadius * 1.12]);
  const snout = horse ? '#e7af87' : lion ? '#a09b7f' : buffalo ? '#b05b22' : '#72cfa9';
  if (horse || qilin) {
    cloth(
      hide,
      [
        [0, 0.127, 0.072],
        [0, 0.033, 0.148],
        [0, -0.085, 0.209],
        [0, -0.163, 0.287],
      ],
      [0.147, 0.161, 0.129, 0.133],
      0.976,
    );
    ball(snout, [0, -0.163, 0.293], [0.147, 0.119, 0.147]);
    path(brass, 0.017, [-0.138, -0.159, 0.341], [0, -0.093, 0.395], [0.131, -0.159, 0.349]);
    for (const s of signs) {
      path(brass, 0.014, [s * 0.158, 0.113, 0.096], [s * 0.159, 0.009, 0.155], [s * 0.14, -0.145, 0.315]);
      ball(ink, [s * 0.066, -0.146, 0.406], [0.029, 0.021, 0.021]);
      leaf(hide, [s * 0.098, 0.115, 0.012], [s * 0.192, 0.362, -0.041], 0.058, trim, 0.022);
    }
    if (qilin) {
      link(gilt, [0, 0.119, 0.092], [0, 0.538, 0.25], 0.079, 0.002);
      for (let i = 0; i < 4; i++)
        link(
          cream,
          [-0.039 + i * 0.009, 0.204 + i * 0.072, 0.151 + i * 0.025],
          [0.039 - i * 0.009, 0.233 + i * 0.071, 0.17 + i * 0.026],
          0.012,
        );
      for (const s of signs) {
        leaf(cream, [s * 0.142, 0.091, 0.036], [s * 0.37, 0.244, -0.077], 0.066, gilt);
        path(gilt, 0.012, [s * 0.071, -0.175, 0.396], [s * 0.261, -0.198, 0.354], [s * 0.339, -0.111, 0.199]);
      }
      jewel([0, 0.118, 0.194], 0.064, jade);
    } else {
      leaf(peach, [0, 0.18, 0.068], [0.068, 0.031, 0.23], 0.08, cream, 0.042);
      jewel([0, 0.115, 0.193], 0.047, red);
    }
  } else {
    ball(snout, [0, -0.101, 0.228], [0.254, 0.155, 0.176]);
    for (const s of signs) {
      ball(lion ? charcoal : lacquer, [s * 0.077, -0.089, 0.373], [0.047, 0.04, 0.026]);
      leaf(hide, [s * 0.195, 0.039, 0], [s * 0.528, 0.019, -0.081], 0.132, trim, 0.053, [0, 1, 0]);
      if (buffalo) {
        cloth(
          brass,
          [
            [s * 0.178, 0.125, 0],
            [s * 0.382, 0.145, 0.004],
            [s * 0.558, 0.237, 0.026],
            [s * 0.627, 0.382, 0.082],
            [s * 0.539, 0.541, 0.179],
            [s * 0.433, 0.582, 0.201],
          ],
          [0.122, 0.1, 0.074, 0.045, 0.027, 0.001],
          0.92,
          [0, 1, 0],
          gilt,
        );
      } else {
        link(cream, [s * 0.158, -0.144, 0.351], [s * 0.112, -0.238, 0.377], 0.045, 0.001);
        path(brass, 0.022, [s * 0.038, 0.105, 0.332], [s * 0.127, 0.194, 0.287], [s * 0.23, 0.166, 0.214]);
      }
    }
    if (buffalo) ring(gilt, [0, -0.182, 0.414], 0.091, 0.019);
    if (lion) {
      ball(lacquer, [0, -0.184, 0.293], [0.162, 0.062, 0.104]);
      ball(coral, [0, -0.196, 0.371], [0.085, 0.033, 0.039]);
      for (let i = -5; i <= 5; i++) {
        const a = i * 0.457;
        const x = 0.341 * Math.sin(a),
          y = 0.332 * Math.cos(a);
        ball(i % 2 ? stone : moss, [x, y, -0.026], [0.137, 0.152, 0.149], -a);
        ring('#b7aa76', [x, y, 0.09], 0.076, 0.018);
        ball('#76734f', [x, y, 0.11], [0.049, 0.055, 0.036]);
      }
      jewel([0, 0.228, 0.216], 0.082, coral);
      set(j.crest);
      point(brass, [0, 0.202, 0], [0.089, 0.159, 0.089]);
    }
  }
  set(j.head);
  for (const s of signs) {
    const x = s * (lion ? 0.149 : buffalo ? 0.129 : 0.124),
      y = lion ? 0.047 : buffalo ? 0.043 : 0.03,
      z = lion ? 0.297 : buffalo ? 0.251 : 0.178;
    ball(lion ? gilt : cream, [x, y, z], [0.067, 0.057, 0.023], s * 0.26);
    ball(ink, [x, y, z + 0.019], [0.047, 0.053, 0.033]);
    ball(silk, [x - 0.009, y + 0.021, z + 0.05], [0.014, 0.016, 0.012]);
    ball(trim, [x, y + 0.063, z - 0.005], [0.081, 0.023, 0.042], s * 0.311);
  }
  set(j.tail);
  j.tail.position.set(0, 0.09, -dz - 0.18);
  if (lion) {
    path(moss, 0.092, [0, 0, 0], [0.062, 0.23, -0.193], [0.015, 0.424, -0.096], [-0.076, 0.346, 0.008]);
    ring(brass, [0.05, 0.326, -0.16], 0.137, 0.022);
  } else {
    for (let i = horse || qilin ? -2 : 0; i <= (horse || qilin ? 2 : 0); i++) {
      const x = 0.048 * i;
      cloth(
        i % 2 ? trim : mane,
        [
          [0, 0, 0],
          [x, 0.095, -0.126],
          [x * 2, 0.035, -0.253],
          [x * 2.2, -0.221, -0.382],
          [x * 2.84, -0.287 + 0.039 * i, -0.548],
          [x * 2.9, -0.231 + 0.061 * i, -0.678],
        ],
        buffalo ? [0.04, 0.029, 0.03, 0.026, 0.065, 0.001] : [0.07, 0.101, 0.088, 0.102, 0.068, 0.003],
        0.87,
        [0, 1, 0],
        horse ? cream : gilt,
      );
    }
  }
  for (const s of [0, 1])
    for (const front of [false, true]) {
      const { shoulder, elbow, hand } = j.arms[s],
        { thigh, shin, foot } = j.legs[s];
      const a = front ? shoulder : thigh,
        b = front ? elbow : shin,
        c = front ? hand : foot;
      const l = (j.hips.position.y - 0.128) / 2;
      const r = lion ? 0.137 : buffalo ? 0.119 : 0.087;
      const x = (s * 2 - 1) * w * 0.68;
      a.position.set(x, -0.019, front ? dz : -dz);
      b.position.set(0, -l, front ? -0.023 : 0.064);
      c.position.set(0, -l, front ? 0.027 : -0.035);
      set(a);
      ball(hide, [0, -0.039, 0], [r * 1.219, r * 1.63, r * 1.45]);
      link(hide, [0, 0, 0], [0, -l, front ? -0.023 : 0.064], r * 1.15, r * 0.88);
      set(b);
      ball(hide, [0, 0, 0], [r * 0.96, r * 1.1, r]);
      link(hide, [0, 0, 0], [0, -l, front ? 0.027 : -0.035], r * 0.88, r * 0.71);
      link(lion ? moss : gilt, [0, -l + 0.098, 0], [0, -l + 0.032, 0], r * 0.944, r);
      if (qilin) leaf(mane, [0, -0.091, -0.041], [0, 0.091, -0.25], 0.076, cream);
      set(c);
      ball(lion ? stone : buffalo ? brass : charcoal, [0, -0.028, 0.043], [r * 1.177, 0.085, r * 1.414]);
      if (lion)
        for (let toe = -1; toe <= 1; toe++)
          ball('#bbb188', [toe * 0.068, -0.044, 0.166], [0.04, 0.055, 0.064]);
    }
}

function bird(k: Craft, id: Exclude<AnimalId, Quadruped | 'ca_chep_hoa_rong'>, j: Skeleton) {
  const { set, ball, cloth, link, leaf, star, ring, detail, path } = k;
  const white = id === 'bach_ke_tinh',
    rooster = white || id === 'ga_chin_cua',
    lac = id === 'chim_lac';
  const body = white ? silk : rooster ? rust : lac ? '#754123' : green;
  const vane = white ? '#efe3cc' : rooster ? '#20585a' : lac ? bronze : '#1f9475';
  const edge = white ? paleGold : rooster ? peach : gilt;
  const neck = white ? ivory : rooster ? coral : lac ? brass : lagoon;
  const l = rooster ? 0.645 : 0.72;
  j.hips.position.y = l;
  set(j.body);
  ball(body, [0, 0, 0], [0.28, 0.341, 0.403], 0, 0.288);
  ball(neck, [0, 0.14, 0.158], [0.241, 0.274, 0.223]);
  cloth(
    neck,
    [
      [0, 0.095, 0.156],
      [0, 0.289, 0.221],
      [0, 0.441, 0.247],
      [0, 0.594, 0.29],
    ],
    [0.208, 0.178, 0.127, 0.135],
    0.966,
  );
  for (const s of signs)
    for (let i = 0; i < 4; i++) {
      leaf(
        i % 2 ? neck : edge,
        [s * 0.073, 0.419, 0.314],
        [s * (0.116 + 0.058 * i), 0.092 + 0.04 * i, 0.407 - 0.075 * i],
        0.083,
        body,
        0.033,
      );
    }
  if (lac) {
    ring(gilt, [0, 0.048, 0.381], 0.135, 0.02);
    star([0, 0.051, 0.387], 0.122, gilt, 10);
    for (let i = 0; i < 3; i++) ring(bronze, [0, 0.117 + i * 0.059, 0.175], 0.258 - i * 0.025, 0.017, true);
  }
  set(j.head);
  j.head.position.set(0, 0.565, 0.277);
  ball(body, [0, 0, 0], [0.205, 0.214, 0.222]);
  for (const s of signs) {
    ball(edge, [s * 0.112, 0.037, 0.166], [0.069, 0.062, 0.039], s * 0.251);
    ball(ink, [s * 0.107, 0.034, 0.189], [0.045, 0.05, 0.034]);
    ball(silk, [s * 0.097, 0.051, 0.222], [0.012, 0.016, 0.009]);
    ball(rooster ? red : body, [s * 0.126, 0.107, 0.148], [0.076, 0.022, 0.04], s * 0.351);
    if (rooster) ball(red, [s * 0.067, -0.169, 0.149], [0.059, 0.127, 0.069], s * 0.141);
  }
  const reach = lac ? 0.504 : rooster ? 0.309 : 0.369;
  link(gilt, [0, -0.022, 0.139], [0, -0.056, reach], 0.094, 0.012);
  link(bronze, [0, -0.079, 0.164], [0, -0.079, reach - 0.021], 0.062, 0.002);
  if (!rooster && !lac) {
    path(brass, 0.012, [0, -0.056, reach], [0, -0.178, reach + 0.029], [0, -0.218, reach]);
    star([0, -0.214, reach], 0.121, gilt);
    set(j.charm);
    j.charm.position.set(-0.245, -0.181, 0.156);
    path(gilt, 0.014, [0.063, 0.254, -0.023], [-0.035, 0.182, 0.043], [0, 0.049, 0.032]);
    ball(brass, [0, 0, 0], [0.143, 0.127, 0.11]);
    ring(gilt, [0, 0.085, 0], 0.092, 0.014, true);
    star([0, 0, 0.111], 0.067, paleGold);
  }
  set(j.crest);
  if (rooster) {
    for (let i = 0; i < 5; i++)
      ball(
        i % 2 ? red : coral,
        [0, 0.052 + 0.061 * Math.sin(i * 0.802), 0.209 - i * 0.083],
        [0.051, 0.113, 0.073],
        0,
        -0.247 * i,
      );
  } else {
    for (let i = 0; i < 3; i++) {
      const y = 0.281 - i * 0.088;
      leaf(
        i === 1 ? edge : body,
        [0, -0.064, 0.071],
        [0, y, lac ? -0.54 : -0.38],
        0.073,
        edge,
        0.104,
        [0, 1, 0],
      );
    }
  }
  for (const { s, shoulder, elbow } of j.arms) {
    shoulder.position.set(s * 0.189, 0.126, 0.064);
    elbow.position.set(s * 0.366, 0.043, -0.018);
    set(shoulder);
    ball(vane, [s * 0.193, 0, 0], [0.271, 0.096, 0.218], s * 0.103);
    for (let i = 0; i < 4; i++)
      leaf(
        i % 2 ? body : vane,
        [s * 0.092, 0.052, 0.065 - i * 0.049],
        [s * (0.429 - 0.045 * i), 0.062, -0.296 - 0.05 * i],
        0.105,
        edge,
        0.017,
        [0, 0, 1],
      );
    set(elbow);
    const count = detail ? 10 : 7;
    for (let i = 0; i < count; i++) {
      const a = i / (count - 1);
      const reach = (lac ? 0.723 : rooster ? 0.448 : 0.59) * (1 - 0.357 * a);
      const dz = 0.128 - 0.642 * a;
      cloth(
        i % 2 ? body : vane,
        [
          [0, 0.026, 0.117 - 0.241 * a],
          [s * 0.214, 0.083, dz * 0.483],
          [s * reach * 0.812, 0.158 - 0.145 * a, dz * 0.882],
          [s * reach, 0.208 - 0.229 * a, dz],
        ],
        [0.053, 0.097, 0.069, 0.003],
        0.36,
        [0, 0, 1],
        edge,
      );
      if (lac && i % 2 === 0)
        link(
          gilt,
          [s * 0.225, 0.131 - 0.052 * a, dz * 0.493],
          [s * reach * 0.842, 0.18 - 0.15 * a, dz * 0.885],
          0.016,
          0.004,
        );
    }
  }
  set(j.tail);
  j.tail.position.set(0, 0.059, -0.272);
  if (rooster) {
    const colors = [lagoon, plum, coral, green, gilt];
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.085,
        y = 0.743 - 0.087 * Math.abs(i);
      cloth(
        white ? (i % 2 ? silk : ivory) : colors[Math.abs(i)],
        [
          [0, 0, 0],
          [x * 0.38, y * 0.714, -0.184],
          [x * 0.79, y, -0.411],
          [x, y * 0.847, -0.627],
          [x * 1.124, y * 0.341, -0.759],
          [x * 1.149, 0.02, -0.836],
        ],
        [0.031, 0.086, 0.084, 0.062, 0.04, 0.002],
        0.39,
        [1, 0, 0],
        edge,
      );
    }
  } else {
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.109;
      cloth(
        i % 2 ? body : vane,
        [
          [0, 0, 0],
          [x * 0.512, -0.112, -0.283],
          [x, -0.262, -0.583],
          [x * 1.61, -0.295, -0.831],
          [x * 1.89, -0.14, -0.987 + 0.095 * Math.abs(i)],
        ],
        [0.029, 0.095, 0.083, 0.055, 0.001],
        0.42,
        [1, 0, 0],
        edge,
      );
    }
  }
  for (const { s, thigh, shin, foot } of j.legs) {
    thigh.position.set(s * 0.119, -0.166, 0);
    shin.position.set(0, -0.197, -0.076);
    foot.position.set(0, -l + 0.422, 0.073);
    set(thigh);
    ball(body, [0, -0.099, 0.013], [0.102, 0.158, 0.116], 0, 0.232);
    set(shin);
    link(gilt, [0, 0, 0], [0, -l + 0.422, 0.073], 0.037, 0.031);
    set(foot);
    for (let i = -1; i <= 1; i++) link(bronze, [0, 0, 0], [i * 0.085, -0.04, 0.195], 0.031, 0.013);
    if (rooster && !white) {
      // Four and five visible blades, swept in opposite fans.
      const count = s === 1 ? 5 : 4;
      for (let i = 0; i < count; i++) {
        const a = i / (count - 1);
        link(
          i % 2 ? paleGold : gilt,
          [0, 0.051 + a * 0.078, 0.014],
          [s * 0.235 * a, 0.052 + 0.115 * a, 0.349 - 0.47 * a],
          0.044,
          0.002,
        );
      }
    }
  }
}
function carp(k: Craft, j: Skeleton) {
  const { set, ball, ring, cloth, leaf, link, path, detail } = k;
  set(j.body);
  j.hips.position.y = 0.829;
  cloth(
    '#ff9a2b',
    [
      [0, 0, -0.579],
      [0, 0, -0.312],
      [0, 0, 0.019],
      [0, 0, 0.335],
      [0, 0.029, 0.452],
    ],
    [0.059, 0.192, 0.271, 0.221, 0.141],
    1.266,
    [1, 0, 0],
    paleGold,
  );
  for (const s of signs)
    for (let i = 0; i < (detail ? 6 : 4); i++)
      for (let r = 0; r < 3; r++) {
        const z = 0.203 - (detail ? 0.114 : 0.166) * i;
        const x = 0.252 - 0.289 * z * z - 0.027 * Math.abs(r - 1);
        ball(
          (r + i) % 2 ? gilt : bronze,
          [s * x, 0.134 * (r - 1), z + r * 0.026],
          [0.047, 0.096, 0.126],
          0,
          0.273,
        );
      }
  for (let i = 0; i < 5; i++)
    leaf(
      i % 2 ? red : peach,
      [0, 0.244, 0.186 - 0.103 * i],
      [0, 0.548 - 0.061 * i, -0.071 - 0.103 * i],
      0.083,
      paleGold,
      0.02,
      [0, 0, 1],
    );
  set(j.head);
  j.head.position.set(0, 0.019, 0.346);
  ball('#ffad2a', [0, 0, 0], [0.266, 0.28, 0.296]);
  ring(bronze, [0, -0.024, 0.296], 0.076, 0.021);
  for (const s of signs) {
    ball(cream, [s * 0.179, 0.067, 0.183], [0.077, 0.084, 0.085]);
    ball(ink, [s * 0.19, 0.066, 0.226], [0.053, 0.064, 0.051]);
    ball(silk, [s * 0.189, 0.092, 0.269], [0.019, 0.018, 0.017]);
    path(gilt, 0.016, [s * 0.052, -0.021, 0.297], [s * 0.247, -0.148, 0.345], [s * 0.372, -0.211, 0.202]);
  }
  set(j.crest);
  for (const s of signs) {
    link(gilt, [s * 0.126, -0.008, 0], [s * 0.201, 0.296, -0.165], 0.049, 0.018);
    link(paleGold, [s * 0.179, 0.169, -0.075], [s * 0.324, 0.241, -0.089], 0.036, 0.005);
    leaf(coral, [s * 0.137, -0.118, 0.103], [s * 0.377, 0.167, -0.331], 0.091, gilt);
  }
  set(j.tail);
  j.tail.position.set(0, 0, -0.489);
  for (const s of signs) {
    cloth(
      coral,
      [
        [0, 0, 0],
        [0, s * 0.112, -0.164],
        [0.049, s * 0.246, -0.281],
        [0.068, s * 0.366, -0.446],
      ],
      [0.054, 0.122, 0.078, 0.004],
      0.298,
      [0, 1, 0],
      paleGold,
    );
  }
  for (const { s, shoulder } of j.arms) {
    shoulder.position.set(s * 0.226, -0.027, 0.146);
    set(shoulder);
    for (let i = 0; i < 3; i++)
      leaf(
        i % 2 ? peach : coral,
        [0, 0, 0],
        [s * (0.346 - i * 0.048), -0.068 - i * 0.058, -0.221 - 0.125 * i],
        0.093,
        paleGold,
        0.031,
        [0, 1, 0],
      );
  }
  // Long scaled abdomen is unfurled when the second scale is earned.
  set(j.spirit);
  j.spirit.position.set(0, 0, -0.311);
  cloth(
    gilt,
    [
      [0, 0, 0],
      [0.179, -0.119, -0.324],
      [0.375, -0.334, -0.462],
      [0.227, -0.528, -0.57],
      [-0.216, -0.592, -0.576],
      [-0.441, -0.487, -0.504],
    ],
    [0.169, 0.157, 0.132, 0.104, 0.076, 0.006],
    0.96,
    [0, 1, 0],
    bronze,
  );
  for (let i = 0; i < 5; i++)
    leaf(
      coral,
      [0.087 + i * 0.042, -0.114 * i, -0.124 * i],
      [0.149 + i * 0.051, 0.142 - 0.131 * i, -0.133 * i],
      0.062,
      cream,
    );
}
export function animal(k: Craft, id: AnimalId, j: Skeleton) {
  if (isQuadruped(id)) quadruped(k, id, j);
  else if (id === 'ca_chep_hoa_rong') carp(k, j);
  else bird(k, id, j);
}
