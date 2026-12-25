import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { HeroModelProps } from "./types";

type V = [number, number, number];
const sides = [-1, 1];
const gold = "#ffba49",
  light = "#ffe59b",
  ink = "#101125";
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
  // Tapered curved crests, blades and streamers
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
  // Backplate with radial sun or pearl moon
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
  // Lacquer mask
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
export function Guardian({
  water,
  animState,
  isFlashing,
}: HeroModelProps & { water: boolean }) {
  const model = useMemo(() => sculpt(water), [water]);
  const root = useRef<T.Group>(null!);
  const timer = useRef(0);
  useFrame(({ clock }, dt) => {
    const g = root.current,
      t = clock.elapsedTime;
    const cast = animState === "cast",
      attack = animState === "attack";
    timer.current = cast || attack ? timer.current + dt : 0;
    const swing = Math.sin(
      Math.min(
        1,
        (timer.current % (cast ? 2.4 : 0.75)) / (cast ? 0.85 : 0.52),
      ) * Math.PI,
    );
    const walk = animState === "walk" ? Math.sin(t * 9) : 0;
    const ease = 1 - Math.exp(-14 * dt);
    g.position.y =
      0.14 +
      (water ? 0.105 : 0.025) +
      Math.sin(t * 2) * 0.024 +
      Math.abs(walk) * 0.06 +
      (cast ? swing * 0.15 : 0);
    g.rotation.x = T.MathUtils.lerp(
      g.rotation.x,
      animState === "death"
        ? -1.35
        : animState === "hit"
          ? -0.23
          : attack
            ? swing * 0.21
            : 0,
      ease,
    );
    g.rotation.z =
      animState === "stun" ? Math.sin(t * 22) * 0.07 : walk * 0.052;
    g.children[1].rotation.y = Math.sin(t * 1.6) * 0.12;
    g.children[2].rotation.z = Math.sin(t * 2.4) * 0.12;
    sides.forEach((s, i) => {
      const arm = g.children[3 + i];
      arm.rotation.x = T.MathUtils.lerp(
        arm.rotation.x,
        -0.22 +
          walk * 0.31 * s -
          (cast ? swing * (i ? 0.88 : 1.76) : attack && i ? swing * 1.39 : 0),
        ease,
      );
      arm.rotation.z =
        s * (0.22 + 0.035 * Math.sin(3 * t) + (cast ? swing * 0.44 : 0));
    });
  });
  return (
    <group ref={root} scale={water ? 0.925 : 0.94}>
      {[model.body, model.head, model.cloth, ...model.arms].map(
        (geometry, i) => (
          <mesh
            key={i}
            geometry={geometry}
            castShadow
            position={
              i === 1
                ? [0, 1.496, 0]
                : i >= 3
                  ? [sides[i - 3] * (water ? 0.337 : 0.408), 1.116, 0]
                  : [0, 0, 0]
            }
          >
            <meshStandardMaterial
              vertexColors
              flatShading
              roughness={0.44}
              metalness={0.22}
              emissive={isFlashing ? "#ffe4cc" : "#080611"}
            />
          </mesh>
        ),
      )}
    </group>
  );
}
