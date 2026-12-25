import * as T from 'three';

// Fixed-length spine. Carry changes in heading down the spine in world space.
export function dragonFlight() {
  const n = 48,
    sides = 16,
    body = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array((n + 1) * sides * 3), 3).setUsage(T.DynamicDrawUsage);
  const colors = [],
    indices = [];
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j < sides; j++) {
      const k = i * sides + j,
        next = i * sides + ((j + 1) % sides);
      if (i < n) indices.push(k, next, k + sides, next, next + sides, k + sides);
      const c =
        j === 0
          ? '#eb4320'
          : j === 1 || j === 15
            ? '#ff871e'
            : j >= 6 && j <= 10
              ? '#fff1af'
              : i % 4 === 0
                ? '#ed9820'
                : '#ffca37';
      colors.push(...new T.Color(c).toArray());
    }
  }
  body.setIndex(indices);
  body.setAttribute('position', pos);
  body.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  body.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 4);
  const angles = new Float64Array(n + 1);
  let phase = 0,
    speed = 0,
    initialized = false;
  function fly(dt: number, yaw: number, moving: boolean, head: T.Mesh, tail: T.Mesh, legs: T.Group) {
    if (!initialized) {
      angles.fill(yaw);
      initialized = true;
    }
    speed += (Number(moving) - speed) * (1 - Math.exp(-6 * dt));
    phase += dt * (2.1 + speed * 2.65);
    const delay = Math.min(n, dt * 100);
    for (let i = n; i > 0; i--) {
      const p = Math.max(0, i - delay),
        a = Math.floor(p);
      angles[i] = T.MathUtils.lerp(angles[a], angles[Math.min(n, a + 1)], p - a);
    }
    angles[0] = yaw;
    let x = 0.065 * Math.sin(phase),
      y = 1.03 + 0.086 * Math.sin(phase + 0.8),
      z = 0.64,
      heading = 0,
      pitch = 0;
    head.position.set(x, y, z);
    head.rotation.set(0.07 * Math.cos(phase), 0.17 * Math.sin(phase), -0.13 * Math.sin(phase), 'YXZ');
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        wave = 10 * u - phase;
      heading = angles[i] - yaw + (0.88 - 0.21 * speed) * Math.sin(wave + 0.35);
      pitch = 0.17 + 0.48 * Math.sin(8 * u - phase + 0.52) - 0.87 * u ** 5;
      const s = Math.sin(heading),
        c = Math.cos(heading),
        v = Math.sin(pitch),
        h = Math.cos(pitch);
      if (i) {
        x -= 0.061 * s * h;
        y -= 0.061 * v;
        z -= 0.061 * c * h;
      }
      const r = 0.172 - 0.135 * u ** 1.55;
      for (let j = 0; j < sides; j++) {
        const a = (j * Math.PI * 2) / sides,
          side = r * Math.sin(a),
          up = r * Math.cos(a) + (j === 0 ? r * (i % 4 === 1 ? 0.91 : 0.23) : 0);
        pos.setXYZ(i * sides + j, x + c * side - s * v * up, y + h * up, z - s * side - c * v * up);
      }
      if (i === 9 || i === 30) {
        for (let l = 0; l < 2; l++) {
          const leg = legs.children[(i === 9 ? 0 : 2) + l],
            sign = l ? 1 : -1;
          leg.position.set(x + sign * c * r * 0.8, y - 0.035, z - sign * s * r * 0.8);
          leg.rotation.set(0.65 + 0.21 * Math.sin(wave + sign), heading, sign * 0.47, 'YXZ');
        }
      }
    }
    tail.position.set(x, y, z);
    tail.rotation.set(-pitch, heading, 0.28 * Math.sin(phase), 'YXZ');
    pos.needsUpdate = true;
    body.computeVertexNormals();
  }
  return { body, fly };
}
