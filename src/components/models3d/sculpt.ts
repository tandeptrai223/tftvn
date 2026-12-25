import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { HeroId } from '../../data/heroes';
type V = [number, number, number];
const sides = [-1, 1],
  gold = '#efab40',
  pale = '#ffdf8c',
  dark = '#151122',
  red = '#ac1b1a',
  white = '#ffebcd',
  jade = '#087564',
  blue = '#145b97',
  ice = '#87f9ff';
export function sculpt(id: HeroId) {
  const parts: T.BufferGeometry[] = [];
  function add(g: T.BufferGeometry, c: string, p: V = [0, 0, 0], r: V = [0, 0, 0]) {
    const a = g;
    if (!a.index) a.setIndex(Array.from({ length: a.attributes.position.count }, (_, i) => i));
    a.deleteAttribute('uv');
    a.rotateX(r[0])
      .rotateY(r[1])
      .rotateZ(r[2])
      .translate(...p);
    const col = new T.Color(c),
      data = new Float32Array(a.attributes.position.count * 3);
    for (let i = 0; i < data.length; i += 3) col.toArray(data, i);
    a.setAttribute('color', new T.BufferAttribute(data, 3));
    parts.push(a);
  }
  function finish() {
    return parts.length ? mergeGeometries(parts.splice(0)) : new T.BufferGeometry();
  }
  function oval(c: string, p: V, size: V, z = 0, x = 0) {
    add(new T.SphereGeometry(1, 18, 12).scale(...size), c, p, [x, 0, z]);
  }
  function gem(c: string, p: V, size: V, z = 0) {
    add(new T.OctahedronGeometry().scale(...size), c, p, [0, 0, z]);
  }
  function band(c: string, y: number, a: number, b: number, h: number, d = 0.78, x = 0, z = 0) {
    add(new T.CylinderGeometry(a, b, h, 28).scale(1, 1, d), c, [x, y, z]);
  }
  function ring(c: string, p: V, r: number, w: number) {
    add(new T.TorusGeometry(r, w, 6, 36), c, p);
  }
  function strand(c: string, w: number, ...pts: V[]) {
    const curve = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
    const tube = new T.TubeGeometry(curve, 14, w, 8);
    const pos = tube.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const t = Math.floor(i / 9) / 14,
        v = curve.getPointAt(t);
      const q = new T.Vector3().fromBufferAttribute(pos, i).lerp(v, t * t);
      pos.setXYZ(i, ...q.toArray());
    }
    tube.computeVertexNormals();
    add(tube, c);
  }
  // Horizontal profiles with optional pleats and shifted centre
  function loft(c: string, rows: [number, number, number, number?][], pleats = 0) {
    const g = new T.PlaneGeometry(1, 1, 48, rows.length - 1),
      p = g.attributes.position;
    rows.reverse().forEach(([y, w, d, z = 0], j) => {
      for (let i = 0; i <= 48; i++) {
        const a = (i * Math.PI) / 24,
          k = 1 + pleats * Math.cos(a * 12);
        p.setXYZ(49 * j + i, w * Math.sin(a) * k, y, z + d * Math.cos(a) * k);
      }
    });
    g.computeVertexNormals();
    add(g, c);
  }
  const melon = id === 'mai_an_tiem',
    woods = id === 'thach_sanh',
    girl = id === 'tam',
    mountain = woods,
    sea = id === 'thuy_tinh',
    mother = id === 'au_co' || girl,
    king = id === 'lac_long_quan',
    iron = id === 'thanh_giong',
    spy = id === 'trong_thuy';
  const whale = id === 'ca_ong',
    sand = id === 'da_trang',
    bird = id === 'tinh_ve',
    turtle = id === 'kim_quy';
  const beast = whale || turtle;
  const skin = sand
    ? '#c17a4b'
    : mountain
      ? '#b9693f'
      : sea
        ? '#aad4ea'
        : mother
          ? '#ffbf96'
          : king
            ? '#d48455'
            : '#e79c68';
  const hair = sea ? '#e1f6fc' : king ? '#153943' : '#211725';
  const base = melon
    ? '#358c59'
    : girl
      ? '#db5465'
      : woods
        ? '#235d47'
        : sand
          ? '#97532a'
          : bird
            ? '#bf2d23'
            : mountain
              ? jade
              : sea
                ? '#26327b'
                : mother
                  ? '#ffdfba'
                  : king
                    ? '#0d6b79'
                    : iron
                      ? '#394355'
                      : '#45255d';
  const trim = sea ? '#b7edff' : iron ? '#c2c9d4' : gold;
  const W = mountain
    ? 0.335
    : sea
      ? 0.212
      : bird
        ? 0.167
        : sand
          ? 0.226
          : mother
            ? 0.184
            : king
              ? 0.287
              : iron
                ? 0.268
                : 0.226;
  const shoulder = mountain ? 1.255 : sea ? 1.38 : sand ? 1.164 : bird ? 1.213 : 1.3;
  const headY = shoulder + (mountain ? 0.315 : 0.286);
  const pivot: V = [0, headY, 0];
  const joints: V[] = [];
  if (!beast) {
    // neck, cuirass and layered garments
    band(skin, shoulder + 0.082, mountain ? 0.118 : 0.082, 0.127, 0.254, 1);
    loft(mountain ? skin : base, [
      [0.72, 0.21, 0.15],
      [0.92, W * 0.66, 0.144],
      [1.08, W * 0.74, 0.161],
      [shoulder - 0.08, W, 0.197],
      [shoulder, W, 0.156],
      [shoulder + 0.066, 0.105, 0.106],
    ]);
    if (mountain) {
      for (const s of sides) {
        oval(skin, [s * 0.147, 1.18, 0.155], [0.162, 0.101, 0.072], s * 0.06);
        for (let i = 0; i < 2; i++) oval(skin, [s * 0.073, 0.966 + i * 0.087, 0.138], [0.079, 0.056, 0.04]);
      }
      strand('#532e20', 0.053, [-0.322, 1.33, 0], [-0.21, 1.22, 0.231], [0.22, 0.87, 0.197]);
      for (let i = 0; i < 10; i++)
        oval(
          i % 2 ? gold : jade,
          [-0.196 + i * 0.042, 1.22 - i * 0.034, 0.278 - i * 0.009],
          [0.026, 0.026, 0.022],
        );
    } else {
      for (const s of sides) {
        strand(
          trim,
          0.025,
          [s * W, shoulder, 0.04],
          [s * 0.17, shoulder - 0.08, 0.17],
          [0, shoulder - 0.17, 0.21],
          [-s * 0.15, 0.99, 0.13],
        );
        for (let j = 0; j < (iron || king ? 5 : 2); j++) {
          const y = shoulder - 0.123 - j * 0.06;
          strand(
            j % 2 ? trim : base,
            0.021,
            [s * W * 0.84, y, 0.07],
            [s * 0.128, y - 0.035, 0.164],
            [0, y - 0.08, 0.178],
          );
        }
      }
      gem(trim, [0, shoulder - 0.166, 0.21], [0.079, 0.11, 0.029]);
      gem(sea ? ice : red, [0, shoulder - 0.166, 0.235], [0.041, 0.072, 0.02]);
    }
    const hem = sea || mother ? 0.16 : spy ? 0.65 : 0.49;
    const flare = mother ? 0.415 : sea ? 0.318 : mountain ? 0.346 : 0.31;
    loft(
      base,
      [
        [hem, flare, 0.255, -0.041],
        [hem + 0.09, flare * 0.94, 0.242, -0.033],
        [0.736, 0.245, 0.166],
        [0.87, 0.196, 0.15],
      ],
      0.055,
    );
    for (const dy of [0.012, 0.055])
      band(
        trim,
        hem + dy,
        flare * (1.063 - dy * 0.62),
        flare * (1.075 - dy * 0.62),
        0.018,
        0.255 / flare,
        0,
        -0.036,
      );
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.524;
      gem(
        trim,
        [flare * 0.97 * Math.sin(a), hem + 0.114, 0.251 * Math.cos(a) - 0.03],
        [0.024, i === 0 ? 0.082 : 0.046, 0.021],
      );
    }
    if (sea || mother || mountain) {
      gem(trim, [0, (hem + 0.82) / 2, 0.218], [0.103, (0.82 - hem) / 2, 0.023]);
      gem(mountain ? red : base, [0, (hem + 0.82) / 2, 0.236], [0.084, (0.78 - hem) / 2, 0.022]);
      gem(trim, [0, hem + 0.19, 0.258], [0.031, 0.074, 0.015]);
    }
    band(mother ? '#c72d45' : mountain ? red : dark, 0.841, W * 0.29 + 0.144, 0.248, 0.114);
    band(gold, 0.796, 0.25, 0.25, 0.016);
    ring(trim, [0, 0.84, 0.19], 0.074, 0.015);
    for (let i = 0; i < 12; i++)
      gem(
        pale,
        [Math.sin(i * 0.524) * 0.044, 0.84 + Math.cos(i * 0.524) * 0.044, 0.2],
        [0.012, 0.034, 0.012],
        -i * 0.524,
      );
    if (sand) {
      for (let i = 0; i < 4; i++) band(i % 2 ? jade : gold, 0.873 + i * 0.036, 0.224, 0.226, 0.033);
      strand(jade, 0.045, [-0.19, 1.21, 0], [-0.117, 1.127, 0.181], [0.174, 0.898, 0.171]);
      oval('#794329', [0, 0.94, -0.22], [0.277, 0.342, 0.166]);
      for (let j = 0; j < 6; j++) band(gold, 0.767 + j * 0.067, 0.272, 0.272, 0.014, 0.59, 0, -0.22);
    }
    if (bird) {
      for (let i = -2; i <= 2; i++)
        strand(
          i % 2 ? red : gold,
          0.074,
          [0, 0.799, -0.135],
          [i * 0.12, 0.546, -0.48],
          [i * 0.182, 0.132, -0.703],
        );
    }
    if (sea || king || mother || iron || spy) {
      for (const s of sides) {
        const spread = sea ? 0.72 : mother ? 0.54 : 0.41;
        for (let j = 0; j < 5; j++) {
          const x = s * (0.04 + j * 0.055);
          strand(
            iron || mother ? red : sea ? blue : base,
            0.092,
            [x, shoulder, -0.117],
            [x * 1.39, 1, -0.267],
            [s * (spread - j * 0.054), 0.56, -0.38],
            [s * (spread + 0.12 - j * 0.09), 0.14 + j * 0.044, -0.24],
          );
        }
        strand(
          trim,
          0.019,
          [s * 0.28, shoulder, -0.11],
          [s * 0.41, 0.97, -0.266],
          [s * spread, 0.55, -0.392],
          [s * (spread + 0.12), 0.14, -0.25],
        );
      }
    }
    if (king)
      for (const s of sides)
        for (let j = 0; j < 7; j++)
          gem(
            j % 2 ? gold : jade,
            [s * (0.174 + j * 0.013), 0.72 - j * 0.032, 0.13],
            [0.075, 0.13, 0.06],
            s * 0.57,
          );
    if (spy)
      strand(
        '#981e54',
        0.087,
        [0, 1.34, 0.076],
        [-0.37, 1.24, -0.235],
        [-0.656, 1.46, -0.18],
        [-0.94, 1.39, -0.02],
      );
  } else if (turtle) {
    oval('#367265', [0, 0.57, 0], [0.674, 0.47, 0.74]);
    oval(gold, [0, 0.68, 0], [0.755, 0.156, 0.821]);
    oval('#125447', [0, 0.701, 0], [0.708, 0.617, 0.767]);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      strand(
        gold,
        0.028,
        [0, 1.33, 0],
        [0.48 * Math.sin(a), 1.17, 0.52 * Math.cos(a)],
        [0.71 * Math.sin(a), 0.72, 0.776 * Math.cos(a)],
      );
    }
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      gem(i % 2 ? jade : pale, [0.684 * Math.sin(a), 0.87, 0.74 * Math.cos(a)], [0.066, 0.136, 0.064]);
      for (const r of [0.34, 0.52])
        strand(
          i % 2 ? gold : pale,
          0.012,
          ...[0, 0.12, 0.26].map(
            (b) =>
              [
                r * Math.sin(a + b),
                0.7 + 0.62 * Math.sqrt(1 - (r / 0.72) ** 2),
                1.09 * r * Math.cos(a + b),
              ] as V,
          ),
        );
    }
    band(gold, 1.31, 0.19, 0.305, 0.102, 1);
    gem('#74ffc7', [0, 1.4, 0], [0.156, 0.21, 0.156]);
    pivot.splice(0, 3, 0, 0.757, 0.736);
  } else if (whale) {
    oval('#154678', [0, 0.847, 0], [0.527, 0.455, 0.925]);
    oval('#e3e5cc', [0, 0.681, 0.081], [0.513, 0.314, 0.88]);
    for (const s of sides) {
      strand(blue, 0.236, [0, 0.89, -0.586], [0, 1.31, -0.891], [s * 0.532, 1.518, -0.82]);
      for (let i = 0; i < 3; i++)
        strand(
          gold,
          0.018,
          [s * 0.501, 0.856, 0.156 - i * 0.095],
          [s * 0.522, 0.915, 0.081 - i * 0.106],
          [s * 0.42, 1.116, 0.05 - i * 0.08],
        );
    }
    for (const s of sides)
      for (let j = 0; j < 12; j++) {
        const z = 0.35 - j * 0.072;
        strand(
          j % 3 ? ice : pale,
          0.009,
          [s * 0.49, 0.96, z],
          [s * 0.35, 1.18, z - 0.073],
          [s * 0.18, 1.264, z - 0.14],
        );
      }
    pivot.splice(0, 3, 0, 0.86, 0.42);
  }
  const body = finish();
  if (!beast) {
    // sculpted jaw, bridge, eyelids and hairline
    const jaw = mountain ? 0.164 : bird ? 0.1 : mother ? 0.109 : sea ? 0.117 : 0.136;
    loft(skin, [
      [-0.201, 0.036, 0.052, 0.068],
      [-0.181, jaw * 0.69, 0.108, 0.04],
      [-0.113, jaw, 0.139, 0.019],
      [-0.031, 0.161, 0.161, 0.004],
      [0.066, 0.163, 0.163],
      [0.149, 0.141, 0.142],
      [0.205, 0.069, 0.077],
    ]);
    oval(hair, [0, 0.035, -0.059], [0.181, 0.206, 0.16]);
    oval(hair, [0, 0.153, -0.01], [0.175, 0.097, 0.174]);
    oval(skin, [0, -0.04, 0.161], [0.023, 0.062, 0.032], 0, -0.23);
    oval(skin, [0, -0.082, 0.182], [0.03, 0.019, 0.023]);
    oval(mother ? '#bd3746' : '#803b33', [0, -0.127, 0.158], [0.049, 0.011, 0.01]);
    oval('#401927', [0, -0.128, 0.166], [0.046, 0.003, 0.006]);
    for (const s of sides) {
      oval(skin, [s * 0.161, -0.046, 0], [0.032, 0.063, 0.028]);
      oval('#462326', [s * 0.066, -0.012, 0.151], [0.048, 0.019, 0.012], s * 0.18);
      oval('#fff2d6', [s * 0.066, -0.016, 0.154], [0.04, 0.014, 0.013], s * 0.165);
      oval(sea ? '#0378a6' : dark, [s * 0.063, -0.015, 0.166], [0.014, 0.015, 0.008]);
      oval('#fffefa', [s * 0.059, -0.01, 0.174], [0.004, 0.004, 0.003]);
      strand(
        sea ? '#325176' : hair,
        mountain ? 0.019 : 0.011,
        [s * 0.024, 0.015, 0.164],
        [s * 0.088, 0.043, 0.147],
        [s * 0.142, 0.033, 0.091],
      );
      strand(hair, 0.039, [s * 0.043, 0.163, 0.115], [s * 0.136, 0.121, 0.09], [s * 0.149, -0.061, 0.065]);
      if (sea || mother || king || bird) {
        ring(trim, [s * 0.172, -0.112, 0.036], 0.032, 0.007);
        for (let i = 0; i < 6; i++)
          strand(
            i % 2 ? hair : sea ? '#accbe6' : dark,
            0.052,
            [s * (0.046 + i * 0.022), 0.127, -0.092],
            [s * (0.147 + i * 0.022), -0.148, -0.178],
            [s * (0.183 + i * 0.028), -0.52, -0.312],
            [s * (0.13 + i * 0.081), -0.81, -0.292],
          );
      }
      if (king) {
        strand(
          hair,
          0.026,
          [s * 0.009, -0.104, 0.169],
          [s * 0.069, -0.126, 0.157],
          [s * 0.123, -0.168, 0.102],
        );
        for (let i = 0; i < 6; i++)
          strand(
            hair,
            0.031,
            [s * (0.014 + i * 0.024), -0.164 + i * 0.01, 0.131 - i * 0.01],
            [s * (0.02 + i * 0.02), -0.21, 0.151 - i * 0.013],
            [s * i * 0.012, king ? -0.414 + i * 0.032 : -0.262 + i * 0.016, 0.184],
          );
      }
      if (sea || king)
        for (let j = 0; j < 3; j++)
          strand(
            j === 0 ? trim : sea ? ice : gold,
            0.032,
            [s * 0.135, 0.095 - j * 0.046, 0.051],
            [s * (0.23 + j * 0.02), 0.19 - j * 0.062, -0.028],
            [s * (0.25 + j * 0.055), 0.42 - j * 0.126, -0.16],
          );
      if (mother && !girl)
        for (let j = 0; j < 5; j++)
          oval(
            j % 2 ? gold : '#ec5571',
            [s * (0.056 + j * 0.038), 0.193 - j * 0.016, 0],
            [0.034, 0.163 - j * 0.008, 0.044],
            -s * (0.26 + j * 0.24),
          );
    }
    if (sand) {
      band('#eab760', 0.265, 0.012, 0.382, 0.248, 1);
      band('#714422', 0.142, 0.388, 0.388, 0.024, 1);
      for (let j = 1; j < 7; j++)
        band('#9e642f', 0.145 + 0.033 * j, 0.386 - 0.049 * j, 0.389 - 0.049 * j, 0.005, 1);
    }
    if (bird)
      for (let j = -2; j <= 2; j++)
        strand(
          gold,
          0.034,
          [0, 0.115, 0],
          [j * 0.065, 0.226, -0.098],
          [j * 0.105, 0.369 - 0.035 * Math.abs(j), -0.232],
        );
    if (melon) band(red, 0.117, 0.191, 0.19, 0.087, 1);
    if (girl) {
      band('#421f22', 0.207, 0.264, 0.279, 0.065, 1);
      band(gold, 0.232, 0.267, 0.268, 0.012, 1);
      for (const s of sides)
        for (let j = 0; j < 6; j++)
          oval(hair, [s * 0.212, -0.07 - j * 0.067, 0.066], [0.047, 0.066, 0.041]);
    }
    if (mountain || spy || mother) {
      oval(hair, [0, 0.269, -0.07], [0.101, 0.095, 0.109]);
      band(gold, 0.229, 0.097, 0.095, 0.029, 1, 0, -0.063);
    }
    if (iron) {
      oval(base, [0, 0.144, -0.029], [0.199, 0.147, 0.205]);
      strand(red, 0.072, [0, 0.239, 0], [0, 0.404, -0.11], [0, 0.28, -0.443], [0, -0.134, -0.492]);
    }
    band(iron ? trim : mountain ? red : gold, 0.106, 0.184, 0.179, mountain ? 0.065 : 0.03, 0.99);
    gem(trim, [0, 0.114, 0.18], [0.049, sea ? 0.174 : 0.066, 0.022]);
    gem(sea ? ice : mountain ? jade : red, [0, 0.114, 0.201], [0.023, 0.04, 0.012]);
  } else {
    if (turtle) {
      oval('#5d9766', [0, 0, 0], [0.267, 0.22, 0.326]);
      oval(pale, [0, -0.09, 0.12], [0.234, 0.105, 0.244]);
      gem(gold, [0, 0.19, 0.11], [0.122, 0.063, 0.175]);
    } else {
      ring(gold, [0, 0.504, -0.23], 0.278, 0.018);
      gem(ice, [0, 0.43, 0.054], [0.097, 0.188, 0.073]);
    }
    for (const s of sides) {
      const p: V = turtle ? [s * 0.158, 0.041, 0.228] : [s * 0.386, 0.043, 0.199];
      oval(gold, p, [0.058, 0.058, 0.052]);
      oval(dark, [p[0], p[1], p[2] + 0.022], [0.05, 0.05, 0.046]);
      oval(white, [p[0], p[1] + 0.02, p[2] + 0.06], [0.014, 0.014, 0.012]);
    }
  }
  const head = finish();
  const limbs = sides.map((s) => {
    if (beast || bird) {
      joints.push([s * (bird ? 0.147 : 0.392), bird ? 1.19 : 0.664, bird ? -0.12 : 0.119]);
      if (bird) {
        oval(red, [0, -0.14, 0.123], [0.062, 0.196, 0.073]);
        oval(skin, [0, -0.327, 0.162], [0.052, 0.132, 0.057]);
        for (let j = 0; j < 11; j++) {
          strand(
            j % 2 ? red : '#ed6529',
            0.067,
            [0, 0, 0],
            [s * 0.48, 0.19 - j * 0.029, -j * 0.034],
            [s * (1.02 - j * 0.061), 0.624 - j * 0.085, -j * 0.053],
          );
          strand(
            gold,
            0.027,
            [s * 0.42, 0.178 - j * 0.029, -j * 0.034],
            [s * 0.637, 0.23 - j * 0.039, -j * 0.044],
            [s * (1.02 - j * 0.061), 0.624 - j * 0.085, -j * 0.053],
          );
        }
      } else if (whale) {
        strand(blue, 0.128, [0, 0, 0], [s * 0.351, -0.104, -0.13], [s * 0.694, 0.195, -0.49]);
        strand(ice, 0.025, [0, 0, 0.125], [s * 0.351, -0.082, -0.035], [s * 0.694, 0.195, -0.49]);
      } else {
        oval('#326251', [s * 0.148, -0.266, 0.181], [0.15, 0.375, 0.173], s * 0.394);
        band(gold, -0.396, 0.164, 0.17, 0.066, 1, s * 0.197, 0.181);
        for (let j = -1; j <= 1; j++)
          gem(pale, [s * 0.236 + j * 0.07, -0.511, 0.313], [0.046, 0.061, 0.139]);
      }
    } else {
      joints.push([s * W, shoulder - 0.022, 0]);
      const radius = mountain ? 0.113 : mother ? 0.062 : 0.085;
      oval(mountain ? skin : base, [0, -0.119, 0], [radius, 0.201, radius]);
      oval(mountain ? skin : base, [0, -0.376, 0.038], [radius * 0.87, 0.159, radius * 0.86], 0, -0.27);
      if (mother || sea) {
        band(base, -0.259, 0.085, 0.155, 0.332, 1);
        band(trim, -0.416, 0.156, 0.158, 0.028, 1);
      }
      band(trim, -0.431, radius * 0.94, radius * 0.81, 0.088, 1, 0, 0.065);
      oval(skin, [0, -0.508, 0.088], [0.069, 0.083, 0.071]);
      for (let j = 0; j < 4; j++) oval(skin, [0, -0.471 - j * 0.024, 0.136], [0.063, 0.015, 0.032]);
      if (mountain ? s === -1 : !mother && !sand) {
        for (let i = 0; i < 3; i++) {
          band(i === 0 ? trim : base, -0.054 + i * 0.059, 0.126, 0.159, 0.066, 1, s * 0.013);
          band(trim, -0.087 + i * 0.059, 0.161, 0.16, 0.012, 1, s * 0.013);
        }
        if (!spy)
          for (let i = 0; i < 3; i++)
            strand(
              i === 1 ? base : trim,
              0.044,
              [s * 0.023, 0.055, i * 0.067 - 0.06],
              [s * 0.135, 0.099, i * 0.074 - 0.06],
              [s * (0.216 + i * 0.02), 0.24 - i * 0.044, i * 0.074 - 0.1],
            );
      }
      if (s === 1) {
        const start = parts.length;
        if (melon) {
          oval('#196635', [0, -0.385, 0.168], [0.152, 0.171, 0.145]);
          for (const x of [-0.086, 0, 0.086])
            oval('#70ad38', [x, -0.385, 0.288 - Math.abs(x) * 0.19], [0.014, 0.119, 0.032]);
        } else if (sand) {
          oval('#13c6aa', [0, -0.366, 0.141], [0.115, 0.115, 0.115]);
          ring(gold, [0, -0.37, 0.141], 0.129, 0.01);
        } else if (mother) {
          for (let i = 0; i < 8; i++)
            oval(
              i % 2 ? '#f58796' : '#fff3d3',
              [0.084 * Math.cos(i * 0.785), -0.376, 0.15 + 0.084 * Math.sin(i * 0.785)],
              [0.041, 0.109, 0.046],
              -0.63 * Math.cos(i * 0.785),
              0.63 * Math.sin(i * 0.785),
            );
          oval(pale, [0, -0.298, 0.142], [0.083, 0.115, 0.081]);
        } else {
          band(gold, -0.444, 0.023, 0.023, spy ? 0.443 : 1.62, 1, 0, 0.117);
          band(dark, -0.517, 0.031, 0.032, spy ? 0.244 : 1.329, 1, 0, 0.117);
          if (mountain) {
            for (const k of sides) {
              strand(gold, 0.081, [0, 0.317, 0.112], [k * 0.193, 0.36, 0.112], [k * 0.252, 0.549, 0.112]);
              const blade = new T.Shape();
              blade.moveTo(0, 0.038);
              blade.quadraticCurveTo(0.195, 0.06, 0.309, 0.201);
              blade.quadraticCurveTo(0.218, 0.023, 0.324, -0.189);
              blade.lineTo(0.124, -0.092);
              blade.lineTo(0, -0.049);
              blade.closePath();
              add(
                new T.ExtrudeGeometry(blade, {
                  depth: 0.042,
                  bevelSize: 0.013,
                  bevelThickness: 0.014,
                  bevelSegments: 2,
                }).scale(k, 1, 1),
                jade,
                [0, 0.333, 0.102],
              );
              strand(
                pale,
                0.022,
                [k * 0.327, 0.144, 0.122],
                [k * 0.267, 0.332, 0.122],
                [k * 0.309, 0.534, 0.122],
              );
            }
            gem(gold, [0, 0.384, 0.117], [0.064, 0.224, 0.064]);
          } else if (sea) {
            for (const k of sides)
              strand(trim, 0.036, [0, 0.274, 0.118], [k * 0.164, 0.385, 0.118], [k * 0.172, 0.717, 0.118]);
            gem(ice, [0, 0.532, 0.116], [0.065, 0.337, 0.047]);
          } else if (iron) {
            for (let j = 0; j < 7; j++)
              band(j % 2 ? '#5c8927' : gold, 0.147 + j * 0.102, 0.041, 0.043, 0.1, 1, 0, 0.117);
            for (let j = 0; j < 4; j++)
              strand(
                '#8faf33',
                0.033,
                [0, 0.512, 0.116],
                [0.063 * j, 0.633, 0.1],
                [0.155 * j, 0.709 - j * 0.073, 0.133],
              );
          } else {
            gem('#cde6e9', [0, spy ? 0.096 : 0.489, 0.116], [0.059, spy ? 0.41 : 0.34, 0.033]);
            gem(gold, [0, spy ? -0.287 : 0.217, 0.116], [0.168, 0.034, 0.044]);
          }
        }
        if (!mother)
          for (const piece of parts.slice(start))
            piece
              .translate(0, 0.5, 0)
              .rotateZ(spy ? -1.07 : -0.49)
              .translate(0, -0.5, 0);
      } else if (spy) gem('#bdd7ed', [0, -0.699, 0.131], [0.05, 0.219, 0.036]);
    }
    return finish();
  });
  const legs = beast
    ? []
    : sides.map((s) => {
        joints.push([s * (mountain ? 0.164 : 0.123), 0.721, 0]);
        oval(dark, [0, -0.194, 0], [0.116, 0.252, 0.117]);
        band(mountain ? '#452821' : base, -0.501, 0.106, 0.084, 0.332, 1);
        for (const y of [-0.356, -0.581]) band(trim, y, 0.109, 0.107, 0.034, 1);
        oval(dark, [0, -0.644, 0.041], [0.101, 0.078, 0.17]);
        return finish();
      });
  return {
    geos: [body, head, ...limbs, ...legs],
    anchors: [[0, 0, 0] as V, pivot, ...joints],
  };
}
