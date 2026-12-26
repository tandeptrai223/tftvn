import * as T from 'three';
// Cross sections ordered from rump to crown (or tail to snout for aquatic creatures).
// Axial coordinate, centre, half-width, half-depth, lateral sweep.
type Section = [number, number, number, number, number?];
const profiles: Record<string, Section[]> = {
  ho_tinh: [
    [0.32, -0.2, 0, 0],
    [0.45, -0.21, 0.25, 0.51],
    [0.63, -0.08, 0.352, 0.72],
    [0.77, -0.04, 0.36, 0.68],
    [0.87, 0.14, 0.32, 0.49],
    [0.965, 0.335, 0.365, 0.443],
    [1.08, 0.39, 0.435, 0.404],
    [1.21, 0.373, 0.413, 0.376],
    [1.38, 0.322, 0.31, 0.29],
    [1.465, 0.29, 0, 0],
  ],
  chan_tinh: [
    [0.18, 0, 0, 0],
    [0.28, 0, 0.36, 0.295],
    [0.55, 0, 0.51, 0.41],
    [0.82, 0, 0.558, 0.424],
    [1.013, 0.013, 0.641, 0.397],
    [1.13, 0.068, 0.46, 0.33],
    [1.226, 0.139, 0.389, 0.379],
    [1.38, 0.13, 0.44, 0.401],
    [1.565, 0.08, 0.39, 0.313],
    [1.714, 0.03, 0, 0],
  ],
  thanh_giong: [
    [0.28, -0.136, 0, 0],
    [0.42, -0.132, 0.287, 0.569],
    [0.647, -0.1, 0.351, 0.744],
    [0.813, -0.074, 0.351, 0.712],
    [0.895, 0.152, 0.29, 0.546],
    [0.954, 0.507, 0.239, 0.428],
    [1.076, 0.657, 0.311, 0.354],
    [1.246, 0.664, 0.249, 0.242],
    [1.342, 0.657, 0, 0],
  ],
  thuong_luong: [
    [0.016, 0.279, 0, 0],
    [0.218, 0.27, 0.278, 0.29],
    [0.456, -0.146, 0.277, 0.33, 0.215],
    [0.67, -0.278, 0.247, 0.263, 0.021],
    [0.85, -0.235, 0.238, 0.29, -0.241],
    [1.04, -0.08, 0.249, 0.309, -0.177],
    [1.2, 0.246, 0.36, 0.386, -0.037],
    [1.352, 0.31, 0.441, 0.406],
    [1.51, 0.26, 0.426, 0.34],
    [1.695, 0.199, 0, 0],
  ],
  kim_quy: [
    [-0.863, 0.58, 0, 0],
    [-0.535, 0.543, 0.526, 0.29],
    [0, 0.517, 0.586, 0.262],
    [0.27, 0.591, 0.39, 0.252],
    [0.426, 0.718, 0.323, 0.286],
    [0.632, 0.843, 0.456, 0.379],
    [0.865, 0.85, 0.361, 0.305],
    [1.024, 0.796, 0.21, 0.171],
    [1.075, 0.776, 0, 0],
  ],
  ca_ong: [
    [-1.09, 1.061, 0, 0],
    [-0.924, 1.048, 0.12, 0.104],
    [-0.69, 0.99, 0.253, 0.217],
    [-0.303, 0.964, 0.461, 0.424],
    [0.072, 0.959, 0.564, 0.497],
    [0.339, 0.918, 0.612, 0.531],
    [0.621, 0.92, 0.548, 0.421],
    [0.813, 0.889, 0.39, 0.304],
    [0.921, 0.86, 0, 0],
  ],
  ngu_tinh: [
    [-1.112, 1.014, 0, 0],
    [-0.928, 1.023, 0.126, 0.117],
    [-0.706, 0.977, 0.261, 0.298],
    [-0.363, 0.976, 0.481, 0.475],
    [0.038, 1.015, 0.566, 0.574],
    [0.306, 1.046, 0.591, 0.532],
    [0.614, 1.024, 0.521, 0.456],
    [0.838, 0.985, 0.294, 0.279],
    [0.91, 0.966, 0, 0],
  ],
  banh_chung_banh_giay: [
    [0.42, 0, 0, 0, -0.34],
    [0.54, 0, 0.34, 0.28, -0.34],
    [0.76, 0, 0.38, 0.31, -0.34],
    [0.98, 0, 0.36, 0.29, -0.34],
    [1.1, 0, 0, 0, -0.34],
  ],
  ngua_chin_hong_mao: [
    [0.28, -0.14, 0, 0],
    [0.44, -0.12, 0.29, 0.58],
    [0.66, -0.09, 0.36, 0.76],
    [0.84, -0.04, 0.35, 0.71],
    [0.93, 0.22, 0.28, 0.52],
    [1.01, 0.54, 0.24, 0.41],
    [1.14, 0.66, 0.29, 0.34],
    [1.3, 0.66, 0.23, 0.22],
    [1.38, 0.65, 0, 0],
  ],
  coc_kien_troi: [
    [0.14, 0, 0, 0],
    [0.28, -0.04, 0.54, 0.48],
    [0.54, -0.02, 0.64, 0.56],
    [0.82, 0.04, 0.58, 0.52],
    [1.02, 0.14, 0.48, 0.44],
    [1.18, 0.2, 0.36, 0.32],
    [1.26, 0.22, 0, 0],
  ],
  nghe_da: [
    [0.24, -0.1, 0, 0],
    [0.42, -0.08, 0.38, 0.56],
    [0.66, -0.02, 0.45, 0.66],
    [0.88, 0.1, 0.46, 0.58],
    [1.04, 0.26, 0.44, 0.46],
    [1.22, 0.34, 0.38, 0.38],
    [1.38, 0.32, 0, 0],
  ],
  ca_chep_hoa_rong: [
    [-1.08, 0.94, 0, 0],
    [-0.86, 0.96, 0.18, 0.2],
    [-0.58, 0.98, 0.36, 0.42],
    [-0.22, 1.0, 0.5, 0.54],
    [0.14, 1.02, 0.52, 0.5],
    [0.48, 1.0, 0.44, 0.42],
    [0.76, 0.96, 0.28, 0.26],
    [0.92, 0.94, 0, 0],
  ],
  chim_than_an_khe: [
    [-0.98, 1.06, 0, 0],
    [-0.72, 1.08, 0.22, 0.18],
    [-0.36, 1.06, 0.42, 0.34],
    [0.02, 1.08, 0.48, 0.38],
    [0.36, 1.12, 0.38, 0.32],
    [0.64, 1.18, 0.26, 0.24],
    [0.86, 1.2, 0, 0],
  ],
  ga_chin_cua: [
    [0.36, -0.06, 0, 0],
    [0.52, -0.08, 0.34, 0.42],
    [0.74, -0.02, 0.42, 0.52],
    [0.96, 0.08, 0.38, 0.46],
    [1.18, 0.24, 0.26, 0.3],
    [1.36, 0.32, 0.2, 0.22],
    [1.46, 0.34, 0, 0],
  ],
  trau_vang_ho_tay: [
    [0.24, -0.14, 0, 0],
    [0.42, -0.1, 0.46, 0.68],
    [0.68, -0.04, 0.56, 0.86],
    [0.92, 0.06, 0.58, 0.82],
    [1.08, 0.26, 0.52, 0.66],
    [1.18, 0.52, 0.4, 0.48],
    [1.28, 0.72, 0.3, 0.32],
    [1.38, 0.74, 0, 0],
  ],
  bach_ke_tinh: [
    [0.4, -0.06, 0, 0],
    [0.58, -0.06, 0.32, 0.4],
    [0.82, 0.0, 0.39, 0.49],
    [1.06, 0.12, 0.34, 0.42],
    [1.28, 0.26, 0.24, 0.28],
    [1.48, 0.34, 0.19, 0.21],
    [1.6, 0.36, 0, 0],
  ],
  chim_lac: [
    [-1.08, 1.18, 0, 0],
    [-0.78, 1.18, 0.18, 0.14],
    [-0.38, 1.16, 0.34, 0.28],
    [0.02, 1.16, 0.38, 0.32],
    [0.4, 1.22, 0.28, 0.24],
    [0.72, 1.32, 0.2, 0.18],
    [0.96, 1.36, 0, 0],
  ],
  ky_lan: [
    [0.28, -0.14, 0, 0],
    [0.46, -0.1, 0.31, 0.6],
    [0.69, -0.06, 0.38, 0.76],
    [0.88, 0.0, 0.37, 0.72],
    [0.98, 0.24, 0.31, 0.52],
    [1.08, 0.56, 0.26, 0.4],
    [1.22, 0.68, 0.3, 0.34],
    [1.38, 0.68, 0.24, 0.22],
    [1.48, 0.66, 0, 0],
  ],
};
const hides: Record<string, string[]> = {
  ho_tinh: ['752552', 'fff6de'],
  chan_tinh: ['254333', 'a39a5b'],
  thanh_giong: ['24354c', '728199'],
  thuong_luong: ['073e50', '55f9d8'],
  kim_quy: ['905426', 'ffcb51'],
  ca_ong: ['102e59', 'd4fbff'],
  ngu_tinh: ['191633', '754483'],
  banh_chung_banh_giay: ['2e6d24', '73b848'],
  ngua_chin_hong_mao: ['6e1616', 'f06a2c'],
  coc_kien_troi: ['125b52', 'e8b33c'],
  nghe_da: ['4d5846', '9da88e'],
  ca_chep_hoa_rong: ['b86e14', 'ffe370'],
  chim_than_an_khe: ['1a5942', 'f5c44c'],
  ga_chin_cua: ['184f5c', 'd94726'],
  trau_vang_ho_tay: ['9e6612', 'ffda5c'],
  bach_ke_tinh: ['d4cfc2', 'fffdf5'],
  chim_lac: ['6d4718', 'f5c447'],
  ky_lan: ['125948', 'f5b93b'],
};
export function wildBody(g: T.BufferGeometry, id: string, detail: boolean, head: T.Object3D) {
  const rows = profiles[id],
    aquatic = ['kim_quy', 'ngu_tinh', 'ca_ong', 'ca_chep_hoa_rong', 'chim_than_an_khe', 'chim_lac'].includes(id);
  const n = detail ? 36 : 16,
    m = (rows.length - 1) * (detail ? 5 : 2);
  const cols = hides[id].map((c) => new T.Color('#' + c));
  const data: number[] = [],
    colors: number[] = [],
    index: number[] = [],
    first = g.attributes.position.count;
  const second: number[] = [],
    blend: number[] = [];
  const c = new T.Color(),
    p = new T.Vector3();
  const curves = [1, 2, 3, 4].map(
    (k) =>
      new T.CatmullRomCurve3(
        rows.map((r, i) => new T.Vector3(i, r[k] ?? 0, 0)),
        false,
        'catmullrom',
        0.41,
      ),
  );
  for (let j = 0; j <= m; j++) {
    const t = j / m,
      u = t * (rows.length - 1),
      lo = Math.min(Math.floor(u), rows.length - 2);
    const a = T.MathUtils.lerp(rows[lo][0], rows[lo + 1][0], u - lo);
    const [center, w, d, side] = curves.map((b) => b.getPoint(t).y);
    const base = data.length / 3;
    for (let i = 0; i < (j === 0 || j === m ? 1 : n); i++) {
      const angle = (2 * Math.PI * i) / n,
        h = Math.cos(angle),
        x = w * Math.sin(angle) + side,
        b = center + d * h;
      p.set(x, aquatic ? b : a, aquatic ? a : b);
      data.push(p.x, p.y, p.z);
      const weight = T.MathUtils.smoothstep(t, 0.46, 0.78);
      const ventral = aquatic ? -h : h;
      const pattern = 0.075 * Math.sin(39 * t + 6 * Math.abs(x)) * (1 - weight);
      c.copy(cols[0]).lerp(cols[1], T.MathUtils.smoothstep(ventral + pattern, 0.32, 0.99) * 0.82);
      if (id === 'ho_tinh') c.lerp(cols[1], 0.64 * weight);
      colors.push(c.r, c.g, c.b);
      p.sub(head.position).divide(head.scale);
      second.push(p.x, p.y, p.z, 1);
      blend.push(weight, 0);
    }
    if (j)
      for (let i = 0; i < n; i++) {
        const next = (i + 1) % n;
        if (j === 1) {
          if (id !== 'thuong_luong') index.push(0, base + next, base + i);
        } else if (j === m) index.push(base - n + i, base - n + next, base);
        else index.push(base - n + i, base - n + next, base + i, base + i, base - n + next, base + next);
      }
  }
  const joints: number[] = new Array(data.length / 3).fill(0);
  if (id === 'thuong_luong') {
    // Extrude the open base into a single coil and bind it between the seven tail joints.
    const steps = detail ? 42 : 18;
    let prior = 1;
    for (let j = 0; j <= steps; j++) {
      const base = data.length / 3,
        u = j / steps,
        v = 6 * u,
        lo = Math.min(5, Math.floor(v)),
        a = v * 0.698;
      const radius = 0.238 - 0.128 * u ** 2,
        turn = T.MathUtils.smoothstep(u, 0, 0.17);
      for (let i = 0; i < n; i++) {
        const r = (i * 2 * Math.PI) / n,
          vertical = radius * Math.sin(r),
          radial = radius * Math.cos(r);
        const x = (0.615 + radial) * Math.sin(a) + vertical * (1 - turn);
        const y = 0.238 + turn * vertical;
        const z = (0.63 + radial) * Math.cos(a) - 0.365;
        data.push(x, y, z);
        colors.push(0.009, 0.131 + 0.044 * Math.sin(r), 0.151);
        joints.push(7 + lo);
        second.push(
          x - 0.615 * Math.sin((lo + 1) * 0.698),
          y - 0.235,
          z + 0.365 - 0.63 * Math.cos((lo + 1) * 0.698),
          8 + lo,
        );
        blend.push(v - lo, 0);
        const k = (i + 1) % n;
        index.push(base + i, base + k, prior + i, prior + i, base + k, prior + k);
      }
      prior = base;
    }
    const end = 6 * 0.698;
    data[0] = 0.615 * Math.sin(end + 0.37);
    data[1] = 0.234;
    data[2] = 0.63 * Math.cos(end + 0.37) - 0.365;
    joints[0] = 13;
    blend[0] = 0;
    for (let i = 0; i < n; i++) index.push(0, prior + ((i + 1) % n), prior + i);
  }
  if (aquatic) index.reverse();
  const core = new T.BufferGeometry();
  core.setAttribute('position', new T.Float32BufferAttribute(data, 3));
  core.setIndex(index);
  core.computeVertexNormals();
  for (let i = 0; i < joints.length; i++)
    if (joints[i]) {
      const a = (joints[i] - 7) * 0.698;
      data[i * 3] -= 0.615 * Math.sin(a);
      data[i * 3 + 1] -= 0.235;
      data[i * 3 + 2] -= 0.63 * Math.cos(a) - 0.365;
    }
  for (const [name, values] of Object.entries({
    position: data,
    color: colors,
    normal: core.attributes.normal.array,
    joint: joints,
    secondary: second,
    blend,
  })) {
    const width = name === 'joint' ? 1 : name === 'secondary' ? 4 : name === 'blend' ? 2 : 3;
    const attr =
      name === 'joint'
        ? new Uint8Array(first + values.length)
        : new Float32Array(first * width + values.length);
    if (g.attributes[name]) attr.set(g.attributes[name].array);
    attr.set(values, first * width);
    g.setAttribute(name, new T.BufferAttribute(attr, width));
  }
  g.setIndex([...g.index!.array, ...index.map((i) => first + i)]);
  g.userData.skinStart = first;
}
