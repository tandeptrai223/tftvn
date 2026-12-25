import * as T from 'three';
import type { PetId } from '../data/pets';

const { sin, cos, PI } = Math;
const smooth = T.MathUtils.smoothstep;
const loop = 2 * PI;
const colors: Record<PetId, string[]> = {
  ong: ['#42d7fa', '#fff2ad'],
  coc: ['#ffd72a', '#fff2ad'],
  hac: ['#fffbe1', '#fff2ad'],
  ke: ['#fff8ea', '#fff2ad'],
  trau: ['#e7ab25', '#fff2ad'],
  lan: ['#4aeead', '#fff2ad'],
  rua: ['#face33', '#fff2ad'],
  banh: ['#89d849', '#fff2ad'],
  dua: ['#a4532b', '#fff2ad'],
  vang: ['#ffba32', '#fff2ad'],
  nghe: ['#ffc42b', '#fffcc9'],
  ly: ['#ffae19', '#ffed74'],
  phuong: ['#ff451a', '#ffd636'],
  quy: ['#1affcb', '#fff49b'],
  lac: ['#91fffd', '#fff7e6'],
  cao: ['#c660ff', '#ffbaff'],
  ngua: ['#ff3c07', '#ff8b07', '#fff17f'],
  chep: ['#52caff', '#e2ffff'],
  ho: ['#589fff', '#e0fbff'],
};

// Each of the nine identically tessellated tails has its own delayed wave.
// Displacement grows from the root to the white tip.
function foxWaves(geometry: T.BufferGeometry) {
  const attr = geometry.getAttribute('position') as T.BufferAttribute;
  const rest = attr.array.slice(),
    weights = new Float32Array(attr.count);
  for (let i = 0; i < attr.count; i++)
    weights[i] = Math.min(1, Math.hypot(attr.getX(i), attr.getY(i) - 0.074, attr.getZ(i)) * 0.84);
  attr.setUsage(T.DynamicDrawUsage);
  return (t: number, win: number) => {
    for (let i = 0; i < attr.count; i++) {
      const j = Math.floor((i * 9) / attr.count) - 4,
        f = weights[i],
        w = f * f;
      const phase = 2.5 * t - j * 0.69 - f * 2.3;
      const bend = (0.17 + win * 0.12) * sin(phase) - win * j * 0.067;
      const x = rest[i * 3],
        y = rest[i * 3 + 1] - 0.074;
      attr.setXYZ(
        i,
        x + w * (bend * y + 0.067 * cos(phase)),
        y + 0.074 + w * (0.108 * cos(phase) - bend * x + 0.16 * win),
        rest[i * 3 + 2] + w * (0.165 * sin(phase + 0.7) - 0.134 * win),
      );
    }
    attr.needsUpdate = true;
    geometry.computeVertexNormals();
  };
}

export function petDance(pet: PetId, tailGeometry: T.BufferGeometry) {
  const waves = pet === 'cao' ? foxWaves(tailGeometry) : null;
  const palette = colors[pet].map((c) => new T.Color(c));
  const particle = new T.Object3D();
  const count = pet === 'ngua' ? 72 : 24;
  function animate(
    t: number,
    elapsed: number,
    moving: boolean,
    body: T.Group,
    head: T.Mesh,
    tail: T.Mesh,
    legs: T.Group,
    fx: T.InstancedMesh,
  ) {
    const p = T.MathUtils.clamp(elapsed / 2.6, 0, 1),
      win = smooth(p, 0, 0.19) * (1 - smooth(p, 0.73, 1));
    const idle = moving ? 0 : 1 - win;
    const lift = sin(PI * p) ** 2;
    const turn = loop * smooth(p, 0.1, 0.91);
    const paws = legs.children;
    const tilt = (pitch: number, roll = 0) => {
      body.rotation.x = pitch;
      body.rotation.z = roll;
    };
    switch (pet) {
      case 'cao':
        waves!(t, win);
        head.rotation.z = 0.17 * sin(t * 1.56);
        head.rotation.y = 0.26 * sin(t * 1.24);
        body.position.y += 0.42 * lift;
        body.rotation.y += 0.52 * win * sin(loop * p * 2);
        tail.rotation.x += 0.19 * win;
        break;
      case 'ngua': {
        const paw = idle * Math.max(0, sin(t * 2.45)) ** 4;
        head.rotation.x += 0.23 * paw + 0.47 * win;
        head.rotation.y = 0.13 * idle * sin(t * 1.8);
        const rear = 0.99 * win;
        tilt(-rear);
        // Rotate around the rear hooves, keeping them planted.
        body.position.y += 0.88 * (0.3 * sin(rear) + 0.34 * (1 - cos(rear)));
        const offset = 0.88 * (0.3 * (cos(rear) - 1) - 0.34 * sin(rear));
        body.position.x += offset * sin(body.rotation.y);
        body.position.z += offset * cos(body.rotation.y);
        paws.forEach((leg, i) => {
          leg.rotation.x +=
            i < 2 ? -(0.87 + 0.28 * sin(14 * t + i * PI)) * win - (i === 0 ? 0.84 * paw : 0) : rear;
        });
        tail.rotation.x += 0.65 * win;
        break;
      }
      case 'nghe':
        head.rotation.z = 0.26 * sin(t * 2.05) * idle + 0.23 * sin(19 * t) * win;
        head.rotation.x = 0.12 * sin(3 * t) + 0.24 * win * cos(6 * PI * p);
        tail.rotation.y += 0.39 * sin(t * 7);
        body.position.y += 0.64 * win * Math.abs(sin(3 * PI * p));
        paws.forEach((leg, i) => (leg.rotation.x += win * (i < 2 ? -0.94 : 0.54)));
        break;
      case 'quy':
        head.position.z = 0.692 - 0.164 * idle * (0.5 + 0.5 * sin(1.72 * t)) + 0.088 * win;
        head.rotation.x = 0.17 * sin(1.72 * t) - 0.34 * win;
        paws.forEach(
          (leg, i) => (leg.rotation.z = (i % 2 ? 1 : -1) * (0.12 * sin(2 * t + i) + 0.93 * win)),
        );
        body.position.y += 0.42 * lift;
        body.rotation.y += turn;
        break;
      case 'lac':
        head.rotation.x = 0.56 * idle * Math.max(0, sin(1.7 * t)) ** 4 - 0.35 * win;
        head.rotation.y = 0.28 * sin(1.7 * t);
        body.position.y += 0.8 * lift;
        body.rotation.y += turn;
        tilt(0, 0.46 * win);
        paws.forEach((wing, i) => (wing.rotation.z += (i ? 1 : -1) * win * (0.43 + 0.25 * sin(9 * t))));
        break;
      case 'phuong':
        tail.rotation.x = 0.21 * sin(2.34 * t) + 0.59 * win;
        tail.scale.x = 1 + 0.15 * sin(t * 2.34) + 0.56 * win;
        head.rotation.x = 0.14 * cos(t * 2.34) - 0.41 * win;
        body.position.y += 0.89 * lift;
        paws.forEach((wing, i) => (wing.rotation.z += (i ? 1 : -1) * win * (0.67 + 0.25 * sin(15 * t))));
        break;
      case 'chep':
        tilt(0.16 * sin(3.2 * t) - 0.92 * win * sin(loop * p), 0.11 * cos(3 * t) + turn);
        body.position.y += 0.139 * sin(3.2 * t) + 1.06 * lift;
        tail.rotation.y += 0.24 * win * sin(17 * t);
        break;
      case 'ho': {
        const stretch = idle * Math.max(0, sin(1.6 * t)) ** 3;
        tilt(0.29 * stretch - 0.27 * win);
        head.rotation.x = -0.17 * stretch - 0.34 * win;
        tail.rotation.x = 0.41 * sin(t * 2.5);
        body.position.y += 0.23 * win;
        paws[0].rotation.x -= 0.74 * stretch + win * (1.25 + 0.84 * sin(13 * t));
        paws[1].rotation.x -= 0.74 * stretch + win * (1.25 - 0.84 * sin(13 * t));
        break;
      }
      case 'ly':
        body.position.y += 0.65 * lift;
        body.rotation.y += 0.91 * win * sin(loop * p);
        tilt(-0.43 * win, 0.22 * sin(t * 2) * win);
        break;
    }
    fx.visible = win > 0.001;
    if (!fx.visible) return;
    for (let i = 0; i < count; i++) {
      const f = (i / count + t * 0.89) % 1,
        a = i * 2.4 + elapsed * 3;
      const r = 0.072 * win * (1 - f * 0.78);
      if (pet === 'ngua') {
        const u = (Math.floor(i / 3) / 18 + t * 2.1) % 1,
          layer = i % 3;
        const width = (0.051 + 0.134 * u) * (1 - layer * 0.13) * win * (1 - 0.88 * u ** 5);
        const drift = 0.123 * u * sin(a) * win;
        const dist = u * (1.77 - 0.38 * layer) * win;
        particle.position.set(
          drift - layer * 0.028 * win,
          -0.144 + 0.084 * u * cos(a) + 0.21 * u * u,
          0.49 + dist,
        );
        particle.scale.set(width, width, width * 1.87);
        particle.rotation.set(-0.27 * u, 0.13 * sin(a), a);
        if (i >= 54) {
          particle.position.set(
            0.28 * sin(a) * u,
            -0.14 + (0.38 + 0.39 * cos(a)) * u,
            0.53 + (1.22 + 0.79 * u) * win,
          );
          const spark = 0.044 * win * (1 - u);
          particle.scale.set(spark, spark, spark * 3);
        }
      } else {
        const ring = pet === 'quy' || pet === 'ly';
        const radius = ring ? 1.02 : 0.55 + 0.64 * f;
        particle.position.set(
          radius * cos(a),
          ring ? 0.31 + 0.22 * sin(a * 3) + f : 0.31 + 1.63 * f,
          radius * sin(a),
        );
        particle.scale.set(r, r * (pet === 'phuong' || pet === 'lac' ? 3.8 : 1.4), r);
        particle.rotation.set(0.26, a, 0.5 * sin(a));
      }
      particle.updateMatrix();
      fx.setMatrixAt(i, particle.matrix);
      fx.setColorAt(i, palette[i % palette.length]);
    }
    fx.instanceMatrix.needsUpdate = true;
    if (fx.instanceColor) fx.instanceColor.needsUpdate = true;
  }
  return { count, animate };
}
