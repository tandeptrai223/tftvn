import * as T from 'three';

// Rồng thời Lý theo ảnh mẫu anh chốt 27/12 (dạng 1/3/5, nội suy 2/4):
// thân vàng dài uốn sóng như rắn, bụng kem, bờm lửa đỏ-cam dọc sống lưng,
// không cánh, không khối thừa — mọi chi tiết gắn cơ thể.
// 1★ con non: thân ngắn mập, sóng thấp, đầu to (head scale ở Nghe).
// 3★ trưởng thành: thân dài uốn lượn, lưng cong cao, bờm lửa rõ.
// 5★ vương giả: dài nhất, sóng cao uy nghi, bờm lửa lớn bay dọc lưng/đuôi.
const STAGES = [
  { seg: 0.034, radius: 0.205, headY: 0.8, pitch: 0.24, heading: 0.52, crest: 0.55, taper: 1.25 },
  { seg: 0.045, radius: 0.19, headY: 0.93, pitch: 0.37, heading: 0.7, crest: 0.8, taper: 1.4 },
  { seg: 0.055, radius: 0.178, headY: 1.04, pitch: 0.49, heading: 0.88, crest: 1.05, taper: 1.55 },
  { seg: 0.061, radius: 0.182, headY: 1.11, pitch: 0.57, heading: 0.95, crest: 1.22, taper: 1.6 },
  { seg: 0.067, radius: 0.188, headY: 1.18, pitch: 0.65, heading: 1.02, crest: 1.42, taper: 1.65 },
] as const;

// Fixed-length spine. Carry changes in heading down the spine in world space.
export function dragonFlight(grade = 3) {
  const st = STAGES[Math.min(5, Math.max(1, grade)) - 1];
  const n = 48,
    sides = 12, // lowpoly như ảnh mẫu
    body = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array((n + 1) * sides * 3), 3).setUsage(T.DynamicDrawUsage);
  const colors = [],
    indices = [];
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j < sides; j++) {
      const k = i * sides + j,
        next = i * sides + ((j + 1) % sides);
      if (i < n) indices.push(k, next, k + sides, next, next + sides, k + sides);
      // j=0 sống lưng (bờm lửa đỏ/cam xen kẽ), j=5..7 bụng kem, còn lại thân vàng có vảy
      const c =
        j === 0
          ? i % 2
            ? '#e83a1e'
            : '#ff7a1a'
          : j === 1 || j === 11
            ? '#ff9a1f'
            : j >= 5 && j <= 7
              ? '#fff3d6'
              : i % 4 === 0
                ? '#eda11f'
                : '#f7b733';
      colors.push(...new T.Color(c).toArray());
    }
  }
  body.setIndex(indices);
  body.setAttribute('position', pos);
  body.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  body.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 4.5);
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
      y = st.headY + 0.086 * Math.sin(phase + 0.8),
      z = 0.64,
      heading = 0,
      pitch = 0;
    head.position.set(x, y, z);
    head.rotation.set(0.07 * Math.cos(phase), 0.17 * Math.sin(phase), -0.13 * Math.sin(phase), 'YXZ');
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        wave = 10 * u - phase;
      heading = angles[i] - yaw + (st.heading - 0.21 * speed) * Math.sin(wave + 0.35);
      pitch = 0.17 + st.pitch * Math.sin(8 * u - phase + 0.52) - 0.87 * u ** 5;
      const s = Math.sin(heading),
        c = Math.cos(heading),
        v = Math.sin(pitch),
        h = Math.cos(pitch);
      if (i) {
        x -= st.seg * s * h;
        y -= st.seg * v;
        z -= st.seg * c * h;
      }
      const r = st.radius * (1 - 0.78 * u ** st.taper) + 0.012;
      for (let j = 0; j < sides; j++) {
        const a = (j * Math.PI * 2) / sides,
          side = r * Math.sin(a),
          // Bờm lửa: đỉnh sống lưng nhô lên thành chóp lửa, cao dần theo cấp,
          // xen kẽ cao/thấp như lưỡi lửa dọc lưng trong ảnh mẫu.
          up = r * Math.cos(a) + (j === 0 ? r * st.crest * (i % 2 ? 0.95 : 0.35) : 0);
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
