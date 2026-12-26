import * as T from 'three';
import type { Kit, V } from '../Toon';

export const lacquer = '#4a1d29',
  ink = '#211627',
  brass = '#ab5b25',
  gilt = '#ffc854',
  cream = '#fff0c6',
  coral = '#e44331',
  lagoon = '#107a76',
  silk = '#fff8ed';
export const signs = [-1, 1];
export const tau = Math.PI * 2;

/** Closed, low-poly profiles for draped fabric, feathers and tapered limbs.
 * Points run along a centreline. A transported side vector prevents twisting
 * when the tangent is vertical. A centre ridge catches the toon rim light. */
export function craft(kit: Kit, flowing = false) {
  const { add, detail, link, ball, path, ring } = kit;
  function box(c: string, p: V, whd: V, r: V = [0, 0, 0]) {
    add(new T.BoxGeometry(...whd), c, p, r);
  }
  function cloth(c: string, ps: V[], widths: number[], depth = 0.3, side: V = [1, 0, 0], edge?: string) {
    // Curved guides for flowing hair, feather vanes and the tips of horns.
    if (flowing && detail && ps.length >= 4 && widths[0] > 0.01) {
      const spline = new T.CatmullRomCurve3(ps.map((p) => new T.Vector3(...p)));
      const steps = (ps.length - 1) * 2;
      ps = spline.getPoints(steps).map((p) => p.toArray());
      widths = ps.map((_, i) => (widths[i >> 1] + widths[(i + 1) >> 1]) * 0.5);
    }
    const coords: number[] = [],
      colors: number[] = [],
      index: number[] = [];
    const sideDir = new T.Vector3(...side);
    const points = ps.map((p) => new T.Vector3(...p));
    const tint = new T.Color(c),
      hem = new T.Color(edge || c);
    const n = detail ? 10 : 6;
    for (let i = 0; i < points.length; i++) {
      const tangent = points[Math.min(points.length - 1, i + 1)]
        .clone()
        .sub(points[Math.max(0, i - 1)])
        .normalize();
      if (Math.abs(sideDir.dot(tangent)) > 0.995) sideDir.set(0, 0, 1);
      if (Math.abs(sideDir.dot(tangent)) > 0.995) sideDir.set(1, 0, 0);
      const normal = new T.Vector3().crossVectors(tangent, sideDir).normalize();
      sideDir.crossVectors(normal, tangent).normalize();
      for (let k = 0; k < n; k++) {
        const angle = (k * tau) / n;
        const p = points[i]
          .clone()
          .addScaledVector(sideDir, widths[i] * Math.cos(angle))
          .addScaledVector(normal, widths[i] * Math.sin(angle) * depth);
        coords.push(p.x, p.y, p.z);
        const color = i === points.length - 1 || k === 0 || k === n / 2 ? hem : tint;
        colors.push(color.r, color.g, color.b);
        if (i) {
          const a = (i - 1) * n + k,
            b = (i - 1) * n + ((k + 1) % n);
          index.push(a, b, a + n, b, b + n, a + n);
        }
      }
    }
    const end = (points.length - 1) * n;
    for (let k = 1; k < n - 1; k++) index.push(0, k + 1, k, end, end + k, end + k + 1);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
    g.setAttribute('dye', new T.Float32BufferAttribute(colors, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    add(g, c);
  }
  function leaf(c: string, a: V, b: V, w: number, edge = cream, bend = 0.06, side: V = [1, 0, 0]) {
    cloth(
      c,
      [
        a,
        [(a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3 + bend, (a[2] * 2 + b[2]) / 3],
        [(b[0] * 2 + a[0]) / 3, (b[1] * 2 + a[1]) / 3 + bend * 0.8, (b[2] * 2 + a[2]) / 3],
        b,
      ],
      [0.009, w, w * 0.73, 0.002],
      0.3,
      side,
      edge,
    );
  }
  function blossom(p: V, r: number, c: string, n = 6) {
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n;
      ball(
        c,
        [p[0] + r * 0.67 * Math.sin(a), p[1] + r * 0.67 * Math.cos(a), p[2]],
        [r * 0.38, r * 0.69, r * 0.28],
        -a,
      );
    }
    ball(gilt, [p[0], p[1], p[2] + r * 0.22], [r * 0.48, r * 0.48, r * 0.31]);
  }
  function coin(p: V, r: number) {
    const [x, y, z] = p;
    link(brass, [x, y, z - 0.028], [x, y, z + 0.016], r);
    ring(gilt, [x, y, z + 0.02], r * 0.83, r * 0.155);
    box(gilt, [x, y, z + 0.019], [r * 0.87, r * 0.87, 0.013]);
    box(lacquer, [x, y, z + 0.03], [r * 0.56, r * 0.56, 0.013]);
  }
  function eyes(
    p: V,
    spacing: number,
    scale: number,
    brow = ink,
    smile = false,
    stern = false,
    iris = '#51251d',
  ) {
    const [x, y, z] = p;
    for (const s of signs) {
      const a = x + s * spacing;
      if (smile)
        path(
          ink,
          0.013 * scale,
          [a - 0.041 * scale, y, z],
          [a, y + 0.027 * scale, z + 0.008],
          [a + 0.041 * scale, y, z],
        );
      else {
        ball(silk, [a, y, z], [0.051 * scale, 0.061 * scale, 0.028 * scale], s * (stern ? 0.32 : -0.13));
        ball(ink, [a, y, z + 0.015 * scale], [0.042 * scale, 0.058 * scale, 0.027 * scale]);
        ball(iris, [a, y - 0.011 * scale, z + 0.025 * scale], [0.031 * scale, 0.037 * scale, 0.021 * scale]);
        ball(ink, [a, y + 0.003 * scale, z + 0.041 * scale], [0.024 * scale, 0.032 * scale, 0.015 * scale]);
        ball(
          '#ffffff',
          [a - 0.012 * scale, y + 0.023 * scale, z + 0.052 * scale],
          [0.014 * scale, 0.017 * scale, 0.009 * scale],
        );
      }
      ball(
        brow,
        [a, y + 0.085 * scale, z - 0.008],
        [0.061 * scale, 0.014 * scale, 0.023 * scale],
        s * (stern ? 0.39 : -0.14),
      );
    }
  }
  function tassel(p: V, size: number, c = coral) {
    const [x, y, z] = p;
    link(gilt, p, [x, y - size * 0.4, z], 0.01);
    ball(gilt, [x, y - size * 0.42, z], [0.031, 0.029, 0.032]);
    link(c, [x, y - size * 0.5, z], [x, y - size, z], 0.019, 0.05);
  }
  function star(p: V, r: number, c = gilt, n = 5) {
    const [x, y, z] = p;
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n;
      link(c, p, [x + Math.sin(a) * r, y + Math.cos(a) * r, z], r * 0.427, 0);
    }
  }
  return { ...kit, box, cloth, leaf, blossom, coin, eyes, tassel, star };
}
export type Craft = ReturnType<typeof craft>;
