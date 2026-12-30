import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { celVertexColorMaterial, inkMaterial } from "./celToon";
import type { HeroModelProps } from "./types";

type V = [number, number, number];
const sides = [-1, 1];
const gold = "#ffba49",
  light = "#ffe59b",
  ink = "#101125";

// ---------------- Original Sơn Tinh sculptor (preserved) ----------------
function sculpt(water: boolean) {
  const jade = water ? "#2578df" : "#128577",
    deep = water ? "#262060" : "#0b3836",
    glow = water ? "#78ffff" : "#befc56",
    silk = water ? "#7744cc" : "#cc3021";
  let parts: T.BufferGeometry[] = [];
  function add(g: T.BufferGeometry, c: string, p: V, r: V = [0, 0, 0]) {
    const a = g.index ? g.toNonIndexed() : g;
    a.deleteAttribute("uv");
    a.rotateX(r[0])
      .rotateY(r[1])
      .rotateZ(r[2])
      .translate(...p);
    const col = new T.Color(c);
    const data = new Float32Array(a.attributes.position.count * 3);
    for (let i = 0; i < data.length; i += 3) col.toArray(data, i);
    a.setAttribute("color", new T.BufferAttribute(data, 3));
    parts.push(a);
  }
  function finish() {
    const g = mergeGeometries(parts);
    parts = [];
    return g;
  }
  function gem(c: string, p: V, size: V, z = 0) {
    add(new T.OctahedronGeometry().scale(...size), c, p, [0, 0, z]);
  }
  function band(
    c: string,
    y: number,
    a: number,
    b: number,
    h: number,
    d = 0.78,
    x = 0,
    z = 0,
  ) {
    add(new T.CylinderGeometry(a, b, h, 12).scale(1, 1, d), c, [x, y, z]);
  }
  function ring(c: string, p: V, r: number, w: number) {
    add(new T.TorusGeometry(r, w, 6, 48), c, p);
  }
  function plume(c: string, a: V, b: V, e: V, w: number, d = 0.45) {
    const path = new T.QuadraticBezierCurve3(
      ...[a, b, e].map((v) => new T.Vector3(...v)),
    );
    const g = new T.TubeGeometry(path, 10, 1, 6, false);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const t = Math.floor(i / 7) / 10,
        center = path.getPointAt(t);
      const v = new T.Vector3()
        .fromBufferAttribute(pos, i)
        .sub(center)
        .multiplyScalar(w * (1 - t * t));
      v.z *= d;
      pos.setXYZ(i, ...v.add(center).toArray());
    }
    g.computeVertexNormals();
    add(g, c, [0, 0, 0]);
  }
  const width = water ? 0.29 : 0.36;
  band(deep, 0.45, 0.19, water ? 0.41 : 0.35, 0.72);
  band(gold, 0.12, 0.39, 0.4, 0.035);
  band(ink, 0.91, width, 0.2, 0.45);
  for (let i = 0; i < 3; i++) {
    band(
      i === 2 ? jade : deep,
      0.83 + i * 0.115,
      width + i * 0.02,
      0.21 + i * 0.03,
      0.15,
    );
    band(gold, 0.78 + i * 0.115, 0.25 + i * 0.03, 0.22 + i * 0.03, 0.035);
  }
  band(silk, 0.704, 0.245, 0.26, 0.1);
  gem(gold, [0, 0.48, 0.26], [0.17, 0.34, 0.045]);
  gem(deep, [0, 0.48, 0.28], [0.14, 0.31, 0.045]);
  gem(glow, [0, 0.61, 0.326], [0.045, 0.08, 0.02]);
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const x = s * (0.2 + j * 0.042);
      plume(
        j === 1 ? gold : jade,
        [x, 0.71, 0],
        [x * 1.5, 0.4, 0.04],
        [x * 1.8, 0.12 + j * 0.06, -0.08],
        0.078,
      );
    }
    gem(gold, [s * 0.18, 1.095, 0.218], [0.22, 0.05, 0.065], s * 0.36);
  }
  ring(gold, [0, 1, 0.29], 0.113, 0.02);
  for (let i = 0; i < 12; i++)
    gem(
      light,
      [0.09 * Math.sin(i * 0.524), 1 + 0.09 * Math.cos(i * 0.524), 0.315],
      [0.02, 0.057, 0.015],
      -i * 0.524,
    );
  gem(glow, [0, 1, 0.33], [0.061, 0.076, 0.04]);
  ring(gold, [0, 1.38, -0.34], 0.55, 0.018);
  ring(jade, [0, 1.38, -0.34], 0.51, 0.009);
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    gem(
      i % 4 ? gold : glow,
      [0.55 * Math.sin(a), 1.38 + 0.55 * Math.cos(a), -0.34],
      [0.018, i % 4 ? 0.031 : 0.09, 0.024],
      -a,
    );
  }
  const body = finish();
  add(
    new T.DodecahedronGeometry(1, 1).scale(0.256, 0.28, 0.23),
    ink,
    [0, 0, 0],
  );
  band(deep, 0.108, 0.273, 0.259, 0.145, 0.95);
  band(gold, 0.059, 0.27, 0.272, 0.032, 0.96);
  gem(gold, [0, -0.14, 0.203], [0.09, 0.14, 0.053]);
  gem(deep, [0, -0.146, 0.225], [0.065, 0.126, 0.051]);
  for (const s of sides) {
    gem(glow, [s * 0.101, -0.025, 0.218], [0.08, 0.026, 0.023], s * 0.29);
    gem(gold, [s * 0.12, 0.019, 0.22], [0.133, 0.028, 0.031], s * 0.33);
    gem(jade, [s * 0.177, -0.109, 0.16], [0.072, 0.156, 0.068], -s * 0.35);
    gem(gold, [s * 0.236, -0.128, 0.072], [0.033, 0.135, 0.035]);
    for (let i = 0; i < 3; i++) {
      const x = s * (0.14 + 0.045 * i);
      plume(
        i === 1 ? jade : gold,
        [x, 0.092, 0.072],
        [s * (0.37 + i * 0.08), 0.22 - i * 0.06, -0.09],
        [s * (0.29 + i * 0.105), 0.49 - i * 0.118, -0.2],
        0.068,
      );
    }
    if (water)
      plume(
        "#a8faff",
        [s * 0.18, 0.11, -0.08],
        [s * 0.6, -0.27, -0.42],
        [s * 0.38, -0.82, -0.45],
        0.16,
      );
  }
  gem(gold, [0, 0.187, 0.234], [0.118, 0.215, 0.064]);
  gem(glow, [0, 0.179, 0.291], [0.061, 0.13, 0.038]);
  if (!water)
    for (let i = -2; i <= 2; i++)
      gem(
        i % 2 ? gold : jade,
        [i * 0.068, 0.284, -0.02],
        [0.086, 0.27 - Math.abs(i) * 0.064, 0.09],
        -i * 0.21,
      );
  else
    plume("#ceffff", [0, 0.15, 0], [0, 0.68, -0.34], [0, 0.34, -0.64], 0.168);
  const head = finish();
  const arms = sides.map((s) => {
    band(ink, -0.24, 0.122, 0.09, 0.5, 1);
    for (let i = 0; i < 3; i++) {
      const y = 0.084 - i * 0.093;
      band(gold, y - 0.036, 0.171, 0.209, 0.05, 1, s * 0.036);
      band(i === 0 ? jade : deep, y, 0.121, 0.206, 0.102, 1, s * 0.036);
    }
    plume(
      water ? glow : gold,
      [0, 0.03, 0],
      [s * 0.21, 0.035, 0],
      [s * 0.32, 0.27, -0.13],
      0.089,
    );
    band(jade, -0.34, 0.126, 0.145, 0.197, 1);
    band(gold, -0.44, 0.15, 0.14, 0.044, 1);
    gem(ink, [0, -0.5, 0], [0.13, 0.136, 0.14]);
    if (s === 1) {
      const start = parts.length;
      band(gold, -0.47, 0.027, 0.027, 1.65, 1, 0, 0.104);
      band(deep, -0.51, 0.034, 0.034, 1.31, 1, 0, 0.104);
      for (const y of [-1.18, 0.15, 0.27])
        band(gold, y, 0.057, 0.057, 0.056, 1, 0, 0.104);
      if (water) {
        for (const k of sides)
          plume(
            light,
            [0, 0.3, 0.1],
            [k * 0.25, 0.28, 0.1],
            [k * 0.158, 0.74, 0.1],
            0.044,
          );
        gem(glow, [0, 0.604, 0.1], [0.072, 0.36, 0.061]);
      } else {
        for (const k of sides) {
          gem(gold, [k * 0.135, 0.476, 0.105], [0.193, 0.236, 0.077], k * 0.43);
          gem(jade, [k * 0.135, 0.476, 0.105], [0.162, 0.205, 0.085], k * 0.43);
        }
        gem(light, [0, 0.547, 0.105], [0.09, 0.31, 0.094]);
      }
      for (const piece of parts.slice(start))
        piece.translate(0, 0.5, 0).rotateZ(-0.53).translate(0, -0.5, 0);
    }
    return finish();
  });
  for (const s of sides) {
    plume(
      silk,
      [0, 1.22, -0.21],
      [s * 0.82, 0.76, -0.77],
      [s * 0.65, 0.13, -0.49],
      0.177,
    );
    plume(
      gold,
      [0, 1.22, -0.29],
      [s * 0.93, 0.76, -0.77],
      [s * 0.65, 0.13, -0.49],
      0.023,
    );
  }
  return { body, head, arms, cloth: finish() };
}

// ---------------- Rebuilt Thủy Tinh (Sea God — cel-toon + smooth lofts/lathes/sweeps) ----------------
// Applies threejs-procedural-geometry (continuous lathe/sweep silhouettes, clean outward winding,
// paired datum joins) + pro-3d-animator (bold stylized proportions, cel/anime harmony).
function sculptWaterGod() {
  const navy = "#122959",
    sapphire = "#1d5fa8",
    azure = "#2e96dc",
    aqua = "#7cf6ff",
    foam = "#dff9ff",
    violet = "#5a3bb8",
    skin = "#cbe8f5",
    skinShade = "#9dc4db",
    sovereign = "#f0be52",
    champagne = "#ffebb0",
    bronze = "#9e6b21";

  let parts: T.BufferGeometry[] = [];
  function add(g: T.BufferGeometry, c: string, p: V = [0, 0, 0], r: V = [0, 0, 0], s: V = [1, 1, 1]) {
    const a = g.index ? g.toNonIndexed() : g;
    a.deleteAttribute("uv");
    a.scale(...s);
    a.rotateX(r[0]).rotateY(r[1]).rotateZ(r[2]).translate(...p);
    const col = new T.Color(c);
    const data = new Float32Array(a.attributes.position.count * 3);
    for (let i = 0; i < data.length; i += 3) col.toArray(data, i);
    a.setAttribute("color", new T.BufferAttribute(data, 3));
    parts.push(a);
  }
  const finish = () => {
    const g = mergeGeometries(parts);
    parts = [];
    return g;
  };
  const ball = (c: string, p: V, s: V, r: V = [0, 0, 0], seg = 20) =>
    add(new T.SphereGeometry(1, seg, Math.max(10, Math.round(seg * 0.7))), c, p, r, s);
  const lathe = (c: string, pts: [number, number][], seg = 28, p: V = [0, 0, 0], s: V = [1, 1, 1]) =>
    add(
      new T.LatheGeometry(
        pts.map(([rx, y]) => new T.Vector2(Math.max(0.002, rx), y)),
        seg,
      ),
      c,
      p,
      [0, 0, 0],
      s,
    );
  const ring = (c: string, p: V, R: number, tr: number, r: V = [0, 0, 0], arc = Math.PI * 2, s: V = [1, 1, 1]) =>
    add(new T.TorusGeometry(R, tr, 10, 32, arc), c, p, r, s);

  // Outward-CCW tapered curve loft (verified N × B = T => (a, b, d) outward) with closed end-caps
  function sweep(c: string, r0: number, r1: number, pts: V[], segs = 16, sidesN = 12, squashZ = 1, squashX = 1) {
    const curve = new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v)));
    const frames = curve.computeFrenetFrames(segs, false);
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const pt = curve.getPointAt(t);
      const r = r0 + (r1 - r0) * t;
      for (let j = 0; j < sidesN; j++) {
        const a = (j / sidesN) * Math.PI * 2;
        const cs = Math.cos(a) * r * squashX;
        const sn = Math.sin(a) * r * squashZ;
        pos.push(
          pt.x + cs * frames.normals[i].x + sn * frames.binormals[i].x,
          pt.y + cs * frames.normals[i].y + sn * frames.binormals[i].y,
          pt.z + cs * frames.normals[i].z + sn * frames.binormals[i].z,
        );
      }
    }
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < sidesN; j++) {
        const a = i * sidesN + j;
        const b = i * sidesN + ((j + 1) % sidesN);
        const d = (i + 1) * sidesN + j;
        const e = (i + 1) * sidesN + ((j + 1) % sidesN);
        idx.push(a, b, d, b, e, d);
      }
    }
    const c0 = pos.length / 3;
    const p0 = curve.getPointAt(0);
    pos.push(p0.x, p0.y, p0.z);
    for (let j = 0; j < sidesN; j++) idx.push(c0, (j + 1) % sidesN, j);
    const c1 = pos.length / 3;
    const p1 = curve.getPointAt(1);
    const last = segs * sidesN;
    pos.push(p1.x, p1.y, p1.z);
    for (let j = 0; j < sidesN; j++) idx.push(c1, last + j, last + ((j + 1) % sidesN));
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    add(g, c);
  }

  // ---- BODY: Flowing imperial sea-god robe + sculpted sapphire-gold cuirass ----
  // Outer continuous lathe lower robe flaring gracefully like a swirling wave
  lathe(
    navy,
    [
      [0.44, 0.04],
      [0.41, 0.14],
      [0.34, 0.34],
      [0.25, 0.56],
      [0.21, 0.72],
    ],
    28,
    [0, 0, 0],
    [1.04, 1, 0.84],
  );
  // Gold embroidered lower hem wave band + aqua lining ring
  ring(sovereign, [0, 0.11, 0], 0.41, 0.022, [Math.PI / 2, 0, 0], Math.PI * 2, [1.04, 0.84, 1]);
  ring(aqua, [0, 0.06, 0], 0.435, 0.015, [Math.PI / 2, 0, 0], Math.PI * 2, [1.04, 0.84, 1]);
  // Inner swirling water-silk front apron panel (paired bevel relief, not floating oct)
  sweep(sapphire, 0.12, 0.18, [[0, 0.7, 0.19], [0, 0.45, 0.255], [0, 0.16, 0.335]], 12, 10, 0.28, 1);
  sweep(sovereign, 0.018, 0.022, [[-0.1, 0.7, 0.205], [-0.13, 0.44, 0.26], [-0.16, 0.14, 0.335]], 10, 8);
  sweep(sovereign, 0.018, 0.022, [[0.1, 0.7, 0.205], [0.13, 0.44, 0.26], [0.16, 0.14, 0.335]], 10, 8);
  ball(aqua, [0, 0.48, 0.29], [0.042, 0.072, 0.024]);

  // Layered waist sash & imperial dragon-belt medallion
  lathe(
    violet,
    [
      [0.24, 0.67],
      [0.255, 0.74],
      [0.24, 0.82],
    ],
    24,
    [0, 0, 0],
    [1.04, 1, 0.82],
  );
  ring(sovereign, [0, 0.74, 0], 0.252, 0.018, [Math.PI / 2, 0, 0], Math.PI * 2, [1.04, 0.82, 1]);
  ring(sovereign, [0, 0.74, 0.215], 0.075, 0.018);
  ball(aqua, [0, 0.74, 0.228], [0.046, 0.046, 0.026]);

  // Sculpted athletic sea-god torso cuirass (continuous lathe taper waist -> broad chest -> proud collar)
  lathe(
    sapphire,
    [
      [0.22, 0.79],
      [0.25, 0.94],
      [0.315, 1.12],
      [0.305, 1.25],
      [0.21, 1.33],
      [0.125, 1.39],
    ],
    28,
    [0, 0, 0],
    [1.04, 1, 0.78],
  );
  // Sculpted azure pectoral armor plates & high mandarin collar
  for (const s of sides) {
    ball(azure, [s * 0.12, 1.12, 0.185], [0.145, 0.115, 0.085], [0.08, s * 0.22, -s * 0.12]);
    // Swept gold collar trim curving cleanly down to chest core
    sweep(sovereign, 0.022, 0.016, [
      [s * 0.29, 1.22, 0.06],
      [s * 0.22, 1.16, 0.21],
      [s * 0.08, 1.03, 0.265],
      [0, 0.96, 0.26],
    ], 12, 8);
    // Flanking hip wave-tassets (`giáp hông sóng nước`)
    sweep(azure, 0.085, 0.018, [
      [s * 0.22, 0.7, 0.04],
      [s * 0.34, 0.44, 0.06],
      [s * 0.43, 0.17, -0.05],
    ], 12, 10, 0.4, 1.1);
    sweep(sovereign, 0.016, 0.008, [
      [s * 0.24, 0.7, 0.07],
      [s * 0.37, 0.45, 0.08],
      [s * 0.45, 0.2, -0.02],
    ], 10, 8);
  }
  // High sculpted neck collar + neck cylinder seamlessly anchored into head
  lathe(navy, [[0.145, 1.3], [0.165, 1.36], [0.14, 1.43]], 24, [0, 0, 0], [1, 1, 0.9]);
  ring(sovereign, [0, 1.425, 0], 0.142, 0.014, [Math.PI / 2, 0, 0], Math.PI * 2, [1, 0.9, 1]);
  lathe(skin, [[0.095, 1.34], [0.088, 1.54]], 18);

  // Chest Tidal Sunburst Medallion & glowing aqua core
  ring(sovereign, [0, 1.07, 0.258], 0.098, 0.019);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ball(champagne, [Math.sin(a) * 0.098, 1.07 + Math.cos(a) * 0.098, 0.264], [0.018, 0.04, 0.014], [0, 0, -a]);
  }
  ball(aqua, [0, 1.07, 0.275], [0.054, 0.068, 0.03]);

  // Imperial Tidal Wave Halo behind shoulders (`vòng hào quang hải vân`)
  ring(sovereign, [0, 1.38, -0.31], 0.56, 0.02);
  ring(aqua, [0, 1.38, -0.31], 0.515, 0.011);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const major = i % 2 === 0;
    ball(
      major ? aqua : champagne,
      [Math.sin(a) * 0.56, 1.38 + Math.cos(a) * 0.56, -0.31],
      [major ? 0.024 : 0.016, major ? 0.07 : 0.038, 0.02],
      [0, 0, -a],
    );
  }
  const body = finish();

  // ---- HEAD: Noble sea-god face, flowing pearl-aqua hair, dragon-horn crown ----
  // Smooth sculpted head (NO faceted dodecahedron!)
  ball(skin, [0, 0.03, 0.01], [0.205, 0.235, 0.215], [0, 0, 0], 28);
  ball(skin, [0, -0.09, 0.055], [0.155, 0.135, 0.16], [0, 0, 0], 20);
  // Subtle sculpted nose bridge & stern confident thin lips
  sweep(skinShade, 0.018, 0.011, [[0, 0.025, 0.214], [0, -0.04, 0.232]], 6, 8);
  sweep(navy, 0.0045, 0.0045, [[-0.042, -0.106, 0.205], [0, -0.098, 0.215], [0.042, -0.106, 0.205]], 8, 6);
  // Sharp luminous sea-god eyes + swept sovereign brows + forehead tidal jewel
  for (const s of sides) {
    ball(navy, [s * 0.088, 0.015, 0.192], [0.046, 0.025, 0.022], [0, s * 0.25, s * 0.16]);
    ball(aqua, [s * 0.09, 0.015, 0.206], [0.032, 0.016, 0.012], [0, s * 0.25, s * 0.16]);
    sweep(navy, 0.016, 0.007, [[s * 0.04, 0.068, 0.205], [s * 0.1, 0.09, 0.195], [s * 0.16, 0.072, 0.155]], 8, 6);
    // Pointed graceful sea-elf/dragon ears
    sweep(skin, 0.042, 0.008, [[s * 0.19, 0.01, -0.02], [s * 0.28, 0.05, -0.09], [s * 0.34, 0.11, -0.15]], 8, 8);
  }
  ball(aqua, [0, 0.125, 0.21], [0.024, 0.042, 0.016]);
  ball(sovereign, [0, 0.125, 0.202], [0.034, 0.054, 0.012]);

  // Sweeping flowing pearl-aqua hair volume & cascading rear mane locks
  ball(foam, [0, 0.1, -0.035], [0.225, 0.21, 0.235], [0, 0, 0], 24);
  sweep(foam, 0.135, 0.035, [[0, 0.16, -0.08], [0, 0.06, -0.26], [0, -0.34, -0.34], [0, -0.74, -0.3]], 14, 10, 0.55, 1.35);
  for (const s of sides) {
    // Graceful front-swept cheek locks framing the face
    sweep("#b9f2ff", 0.056, 0.012, [
      [s * 0.15, 0.14, 0.1],
      [s * 0.21, -0.02, 0.12],
      [s * 0.18, -0.24, 0.08],
      [s * 0.15, -0.4, 0.02],
    ], 12, 8);
    // Billowing back-side hair ribbons
    sweep("#9be8fa", 0.085, 0.018, [
      [s * 0.14, 0.12, -0.08],
      [s * 0.32, -0.1, -0.28],
      [s * 0.28, -0.48, -0.36],
      [s * 0.2, -0.78, -0.32],
    ], 14, 10, 0.55, 1);
  }

  // Ornate Sea-Dragon Crown (`Mão Long Hải`) with swept twin golden-aqua dragon horns
  ring(sovereign, [0, 0.185, 0], 0.218, 0.026, [Math.PI / 2 - 0.14, 0, 0]);
  sweep(sovereign, 0.044, 0.01, [[0, 0.2, 0.19], [0, 0.37, 0.16], [0, 0.49, 0.06]], 10, 8, 0.55, 1.15);
  ball(aqua, [0, 0.27, 0.205], [0.036, 0.055, 0.024]);
  for (const s of sides) {
    // Twin sweeping curved dragon horns rising cleanly from brow crown
    sweep(champagne, 0.046, 0.008, [
      [s * 0.12, 0.2, 0.09],
      [s * 0.26, 0.32, -0.02],
      [s * 0.36, 0.48, -0.14],
      [s * 0.31, 0.62, -0.22],
    ], 14, 10);
    // Secondary aqua coral crest fin hugging horn base
    sweep(azure, 0.04, 0.01, [
      [s * 0.18, 0.17, 0.01],
      [s * 0.34, 0.24, -0.12],
      [s * 0.4, 0.36, -0.24],
    ], 10, 8, 0.4, 1);
  }
  const head = finish();

  // ---- ARMS: Layered dragon-scale pauldrons, smooth sleeves, bracers & Masterwork Đinh Ba ----
  const arms = sides.map((s) => {
    // Rounded shoulder cap + 2 curved gold-sapphire layered dragon pauldrons
    ball(azure, [0, 0.02, 0], [0.145, 0.13, 0.145], [0, 0, 0], 18);
    sweep(sovereign, 0.095, 0.035, [
      [-s * 0.04, 0.09, 0],
      [s * 0.14, 0.07, 0],
      [s * 0.24, -0.04, -0.02],
    ], 10, 10, 0.72, 1);
    sweep(sapphire, 0.078, 0.022, [
      [s * 0.02, 0.03, 0],
      [s * 0.18, -0.01, 0],
      [s * 0.28, -0.13, -0.02],
    ], 10, 8, 0.65, 1);
    // Swept shoulder fin curl
    sweep(aqua, 0.036, 0.006, [
      [s * 0.08, 0.09, -0.02],
      [s * 0.22, 0.19, -0.1],
      [s * 0.3, 0.3, -0.16],
    ], 10, 8, 0.4, 1);

    // Tapered sleeve -> forearm -> sculpted sovereign gold bracer -> rounded hand
    sweep(navy, 0.115, 0.09, [[0, 0.0, 0], [0, -0.24, 0.02], [0, -0.44, 0.05]], 12, 12);
    ring(sovereign, [0, -0.29, 0.028], 0.102, 0.016, [Math.PI / 2, 0, 0]);
    lathe(sovereign, [[0.095, -0.32], [0.092, -0.45]], 18, [0, 0, 0.0], [1, 1, 1]);
    ball(skin, [0, -0.495, 0.058], [0.082, 0.088, 0.088], [0, 0, 0], 14);
    return finish();
  });

  // ---- TRIDENT: Separate grip-pivoted mesh so wrist aims prongs forward on thrust & skyward on cast ----
  let trident: T.BufferGeometry | undefined;
  {
    const shaftZ = 0.05;
    sweep(sovereign, 0.028, 0.028, [[0, -0.745, shaftZ], [0, 0.835, shaftZ]], 10, 12);
    lathe(navy, [[0.036, -0.185], [0.036, 0.175]], 14, [0, 0, shaftZ]);
    for (const ry of [-0.705, -0.205, 0.195, 0.615, 0.735]) {
      ring(bronze, [0, ry, shaftZ], 0.04, 0.013, [Math.PI / 2, 0, 0]);
    }
    sweep(champagne, 0.038, 0.004, [[0, -0.725, shaftZ], [0, -0.925, shaftZ]], 6, 8);
    ball(aqua, [0, 0.815, shaftZ], [0.058, 0.068, 0.048]);
    ring(sovereign, [0, 0.815, shaftZ], 0.082, 0.017);
    sweep(aqua, 0.056, 0.005, [[0, 0.835, shaftZ], [0, 1.375, shaftZ]], 12, 10, 0.42, 1);
    sweep(champagne, 0.024, 0.004, [[0, 0.835, shaftZ], [0, 1.275, shaftZ]], 8, 8, 0.6, 0.7);
    for (const k of sides) {
      sweep(sovereign, 0.036, 0.024, [
        [0, 0.775, shaftZ],
        [k * 0.21, 0.795, shaftZ],
        [k * 0.24, 0.975, shaftZ],
      ], 10, 10, 0.65, 1);
      sweep(aqua, 0.032, 0.004, [
        [k * 0.24, 0.955, shaftZ],
        [k * 0.2, 1.175, shaftZ],
        [k * 0.14, 1.275, shaftZ],
      ], 10, 8, 0.45, 1);
    }
    trident = finish();
  }

  // ---- CLOTH: Sweeping royal violet-and-aqua billowing tidal silk ribbons ----
  for (const s of sides) {
    sweep(
      violet,
      0.06,
      0.02,
      [
        [s * 0.12, 1.32, -0.18],
        [s * 0.62, 1.56, -0.34],
        [s * 0.96, 1.04, -0.58],
        [s * 0.78, 0.34, -0.48],
        [s * 0.64, 0.12, -0.32],
      ],
      20,
      10,
      0.26,
      1.65,
    );
    sweep(
      sovereign,
      0.015,
      0.008,
      [
        [s * 0.14, 1.32, -0.17],
        [s * 0.66, 1.59, -0.33],
        [s * 1.0, 1.05, -0.57],
        [s * 0.82, 0.36, -0.47],
      ],
      18,
      8,
    );
  }
  const cloth = finish();
  return { body, head, arms, cloth, trident };
}

export function Guardian({
  water,
  animState,
  isFlashing,
}: HeroModelProps & { water: boolean }) {
  const model = useMemo(() => (water ? sculptWaterGod() : { ...sculpt(false), trident: undefined }), [water]);
  const celMat = useMemo(() => (water ? celVertexColorMaterial() : null), [water]);
  const inkMat = useMemo(() => (water ? inkMaterial(0.011) : null), [water]);
  useEffect(
    () => () => {
      celMat?.dispose();
      inkMat?.dispose();
      model.body.dispose();
      model.head.dispose();
      model.cloth.dispose();
      model.trident?.dispose();
      model.arms.forEach((a) => a.dispose());
    },
    [model, celMat, inkMat],
  );
  const root = useRef<T.Group>(null!);
  const tridentRef = useRef<T.Group>(null!);
  const timer = useRef(0);
  const lastMode = useRef<string | undefined>(undefined);
  useFrame(({ clock }, dt) => {
    const g = root.current,
      t = clock.elapsedTime;
    const cast = animState === "cast",
      attack = animState === "attack",
      walk = animState === "walk",
      hit = animState === "hit",
      stun = animState === "stun",
      dead = animState === "death";
    if (lastMode.current !== animState) {
      timer.current = 0;
      lastMode.current = animState;
    } else if (cast || attack) {
      timer.current += dt;
    }
    const ease = 1 - Math.exp(-16 * dt);
    const easeOut = (v: number) => 1 - Math.pow(1 - v, 3);
    const smooth = (a: number, b: number, x: number) => T.MathUtils.smoothstep(x, a, b);

    if (celMat) {
      celMat.uniforms.tint.value.set(isFlashing ? "#fff4dc" : "#ffffff");
    }

    const breath = Math.sin(t * 2.1);
    const walkWave = walk ? Math.sin(t * 9.5) : 0;

    // 3-phase Attack (0.72s cycle): Coil Back -> Explosive Lunge Thrust -> Recoil Settle
    let aCoil = 0, aThrust = 0;
    if (attack) {
      const f = (timer.current % 0.72) / 0.72;
      aCoil = smooth(0, 0.28, f) - smooth(0.28, 0.44, f);
      aThrust = smooth(0.24, 0.44, f) * (1 - easeOut(Math.max(0, (f - 0.58) / 0.42)));
    }
    // 3-phase Cast (1.65s cycle): Ascend & Raise Skyward -> Tidal Slam -> Wave Hold & Settle
    let cCharge = 0, cSlam = 0;
    if (cast) {
      const f = (timer.current % 1.65) / 1.65;
      cCharge = smooth(0, 0.36, f) - smooth(0.36, 0.52, f);
      cSlam = smooth(0.38, 0.58, f) * (1 - easeOut(Math.max(0, (f - 0.76) / 0.24)));
    }

    // Root translation & lunge
    const targetY =
      0.14 +
      (water ? 0.1 : 0.025) +
      breath * (water ? 0.036 : 0.024) +
      (walk ? Math.abs(walkWave) * 0.065 : 0) +
      (water && cast ? cCharge * 0.3 - cSlam * 0.06 : cast ? (cCharge + cSlam) * 0.15 : 0) +
      (water && attack ? aThrust * 0.05 - aCoil * 0.03 : 0);
    const targetZ = water
      ? attack
        ? aThrust * 0.34 - aCoil * 0.12
        : cast
          ? cSlam * 0.22 - cCharge * 0.08
          : 0
      : 0;
    g.position.y = T.MathUtils.lerp(g.position.y, targetY, ease);
    g.position.z = T.MathUtils.lerp(g.position.z, targetZ, ease);

    // Torso twist (yaw), lean (pitch), sway (roll)
    const targetPitch = dead
      ? -1.35
      : hit
        ? -0.26
        : walk
          ? water ? 0.16 : 0.08
          : attack
            ? water ? -0.14 * aCoil + 0.22 * aThrust : aThrust * 0.22
            : cast && water
              ? -0.18 * cCharge + 0.26 * cSlam
              : 0;
    const targetYaw = water
      ? attack
        ? -0.44 * aCoil + 0.46 * aThrust
        : cast
          ? -0.18 * cCharge + 0.3 * cSlam
          : Math.sin(t * 1.1) * 0.05
      : 0;
    const targetRoll = stun
      ? Math.sin(t * 22) * 0.08
      : walk
        ? walkWave * 0.055
        : attack && water
          ? -0.07 * aCoil + 0.06 * aThrust
          : 0;
    g.rotation.x = T.MathUtils.lerp(g.rotation.x, targetPitch, ease);
    g.rotation.y = T.MathUtils.lerp(g.rotation.y, targetYaw, ease);
    g.rotation.z = T.MathUtils.lerp(g.rotation.z, targetRoll, ease);

    // Head counter-rotates to stay locked fiercely on the target
    const headMesh = g.children[1];
    headMesh.rotation.y = T.MathUtils.lerp(
      headMesh.rotation.y,
      water ? -targetYaw * 0.72 + Math.sin(t * 1.5) * 0.05 : Math.sin(t * 1.6) * 0.12,
      ease,
    );
    headMesh.rotation.x = T.MathUtils.lerp(
      headMesh.rotation.x,
      water ? (cast ? -0.2 * cCharge + 0.16 * cSlam : attack ? -0.1 * aThrust : 0) : 0,
      ease,
    );

    // Flowing cape reacts sharply to movement, strike & cast wave burst
    const cloth = g.children[2];
    cloth.rotation.x = T.MathUtils.lerp(
      cloth.rotation.x,
      water ? (walk ? 0.2 : cast ? 0.28 * cSlam - 0.14 * cCharge : attack ? 0.2 * aThrust : 0.04 * breath) : 0,
      ease,
    );
    cloth.rotation.z = Math.sin(t * (cast ? 7.2 : 2.6)) * (water ? (cast ? 0.16 : 0.075) : 0.12);

    // Arms + wrist-pivoted Trident aiming (world X angle: 0 = skyward, +PI/2 = dead forward)
    let tridentWorldX = 0.08 + 0.03 * breath;
    let tridentRz = -0.34;
    let rightArmRx = -0.18;
    sides.forEach((s, i) => {
      const arm = g.children[3 + i];
      const right = i === 1;
      let rx: number, ry = 0, rz: number;
      if (water) {
        if (attack) {
          rx = right
            ? -0.18 + 0.62 * aCoil - 1.18 * aThrust
            : -0.26 + 0.56 * aCoil - 0.92 * aThrust;
          ry = right ? -0.3 * aCoil + 0.16 * aThrust : 0.26 * aThrust;
          rz = right ? 0.2 + 0.18 * aCoil - 0.1 * aThrust : -0.24 - 0.28 * aThrust;
          if (right) {
            rightArmRx = rx;
            const aim = T.MathUtils.clamp(aCoil + aThrust, 0, 1);
            tridentWorldX = T.MathUtils.lerp(0.08, 1.54, aim);
            tridentRz = T.MathUtils.lerp(-0.34, -0.05, aim);
          }
        } else if (cast) {
          rx = right
            ? -0.18 - 2.0 * cCharge - 0.72 * cSlam
            : -0.24 - 1.48 * cCharge - 0.78 * cSlam;
          ry = s * (0.16 * cCharge - 0.26 * cSlam);
          rz = s * (0.18 + 0.3 * cCharge + 0.16 * cSlam);
          if (right) {
            rightArmRx = rx;
            tridentWorldX = 0.08 - 0.2 * cCharge + 1.94 * cSlam;
            tridentRz = T.MathUtils.lerp(-0.34, -0.08, T.MathUtils.clamp(cCharge + cSlam, 0, 1));
          }
        } else if (walk) {
          rx = -0.18 + walkWave * 0.28 * s;
          rz = s * (0.18 + 0.04 * Math.sin(t * 4));
          if (right) {
            rightArmRx = rx;
            tridentWorldX = 0.32 + 0.06 * walkWave;
            tridentRz = -0.38;
          }
        } else {
          rx = right ? -0.18 + 0.04 * breath : -0.28 - 0.05 * breath;
          rz = s * (0.15 + 0.03 * Math.sin(2.5 * t + i));
          if (right) rightArmRx = rx;
        }
      } else {
        rx =
          -0.22 +
          walkWave * 0.31 * s -
          (cast ? (cCharge + cSlam) * (right ? 0.88 : 1.76) : attack && right ? aThrust * 1.39 : 0);
        rz = s * (0.22 + 0.035 * Math.sin(3 * t) + (cast ? (cCharge + cSlam) * 0.44 : 0));
      }
      arm.rotation.x = T.MathUtils.lerp(arm.rotation.x, rx, ease);
      arm.rotation.y = T.MathUtils.lerp(arm.rotation.y, ry, ease);
      arm.rotation.z = T.MathUtils.lerp(arm.rotation.z, rz, ease);
    });

    if (water && tridentRef.current) {
      const targetTridentRx = tridentWorldX - (targetPitch + rightArmRx);
      tridentRef.current.rotation.x = T.MathUtils.lerp(tridentRef.current.rotation.x, targetTridentRx, ease);
      tridentRef.current.rotation.z = T.MathUtils.lerp(tridentRef.current.rotation.z, tridentRz, ease);
    }
  });
  return (
    <group ref={root} scale={water ? 0.96 : 0.94}>
      {[model.body, model.head, model.cloth, ...model.arms].map(
        (geometry, i) => {
          const pos: V =
            i === 1
              ? [0, water ? 1.56 : 1.496, 0]
              : i >= 3
                ? [sides[i - 3] * (water ? 0.335 : 0.408), water ? 1.2 : 1.116, 0]
                : [0, 0, 0];
          if (water && celMat && inkMat) {
            return (
              <group key={i} position={pos}>
                <mesh geometry={geometry} material={celMat} castShadow />
                <mesh geometry={geometry} material={inkMat} />
                {i === 4 && model.trident && (
                  <group ref={tridentRef} position={[0, -0.495, 0.058]}>
                    <mesh geometry={model.trident} material={celMat} castShadow />
                    <mesh geometry={model.trident} material={inkMat} />
                  </group>
                )}
              </group>
            );
          }
          return (
            <mesh key={i} geometry={geometry} castShadow position={pos}>
              <meshStandardMaterial
                vertexColors
                flatShading
                roughness={0.44}
                metalness={0.22}
                emissive={isFlashing ? "#ffe4cc" : "#080611"}
              />
            </mesh>
          );
        },
      )}
    </group>
  );
}
