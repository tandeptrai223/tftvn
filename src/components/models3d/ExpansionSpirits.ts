import * as T from 'three';
import type { HeroId } from '../../data/heroes';
import { castLight } from './CastLight';
import type { Motion } from './Motion';
import { dark, dress, gold, ivory, ruby, sides } from './Toon';

const EXPANSION_SPIRIT_IDS = new Set<string>([
  'banh_chung_banh_giay',
  'ngua_chin_hong_mao',
  'coc_kien_troi',
  'nghe_da',
  'ca_chep_hoa_rong',
  'chim_than_an_khe',
  'ga_chin_cua',
  'trau_vang_ho_tay',
  'bach_ke_tinh',
  'chim_lac',
  'ky_lan',
]);

export function isExpansionSpirit(id: HeroId) {
  return EXPANSION_SPIRIT_IDS.has(id);
}

/**
 * Bespoke multi-part 3D creatures, dual mascots & sacred beasts for the 11 non-humanoid expansion heroes.
 * Refined with continuous curved sweeps/paths, muscular joint caps, layered wings & manes,
 * and expressive cel-toon silhouettes while keeping Toon single-draw-call GPU skinning + Wild.ts bodies.
 */
export function buildExpansionSpirit(id: HeroId, detail: boolean, star: number) {
  const cake = id === 'banh_chung_banh_giay';
  const horse = id === 'ngua_chin_hong_mao';
  const toad = id === 'coc_kien_troi';
  const nghe = id === 'nghe_da';
  const carp = id === 'ca_chep_hoa_rong';
  const bird = id === 'chim_than_an_khe';
  const rooster = id === 'ga_chin_cua';
  const buffalo = id === 'trau_vang_ho_tay';
  const whiteRooster = id === 'bach_ke_tinh';
  const lac = id === 'chim_lac';
  const qilin = id === 'ky_lan';

  const root = new T.Group();
  const torso = new T.Group();
  const face = new T.Group();
  const jaw = new T.Group();
  const gaze = new T.Group();
  root.add(torso);
  torso.add(face);
  face.add(jaw, gaze);

  const arms = Array.from({ length: 4 }, () => new T.Group());
  const tails = Array.from({ length: horse || qilin ? 2 : 1 }, () => new T.Group());
  torso.add(...arms, ...tails);

  if (cake) {
    face.position.set(-0.34, 0.78, 0.44);
    face.scale.setScalar(0.86);
  } else if (toad) {
    face.position.set(0, 1.06, 0.24);
    face.scale.setScalar(0.95);
  } else if (nghe) {
    face.position.set(0, 1.2, 0.34);
    face.scale.setScalar(0.98);
  } else if (horse) {
    face.position.set(0, 1.18, 0.66);
    face.scale.setScalar(0.76);
  } else if (qilin) {
    face.position.set(0, 1.26, 0.68);
    face.scale.setScalar(0.82);
  } else if (buffalo) {
    face.position.set(0, 1.12, 0.72);
    face.scale.setScalar(0.92);
  } else if (carp) {
    face.position.set(0, 0.98, 0.66);
    face.scale.setScalar(0.96);
  } else if (bird) {
    face.position.set(0, 1.2, 0.64);
    face.scale.setScalar(0.84);
  } else if (lac) {
    face.position.set(0, 1.38, 0.74);
    face.scale.setScalar(0.8);
  } else {
    face.position.set(0, whiteRooster ? 1.44 : 1.34, 0.34);
    face.scale.setScalar(0.78);
  }

  const suit = dress(
    id + 'spirit',
    root,
    [torso, face, jaw, ...arms, ...tails, gaze],
    star,
    detail,
    (k) => {
      const { ball, link, point, ring, path, jewel, band, add, set } = k;

      const drawCuteEyes = (dx: number, dy: number, dz: number, r: number, pupil = dark) => {
        for (const s of sides) {
          set(gaze);
          ball(pupil, [s * dx, dy, dz], [r, r * 1.1, r * 0.45]);
          ball('#ffffff', [s * dx - r * 0.28, dy + r * 0.32, dz + r * 0.4], [r * 0.34, r * 0.34, r * 0.16]);
          ball('#fff6c7', [s * dx + r * 0.22, dy - r * 0.25, dz + r * 0.38], [r * 0.16, r * 0.16, r * 0.1]);
        }
      };

      const drawFierceEye = (dx: number, dy: number, dz: number, rx: number, ry: number, iris: string) => {
        for (const s of sides) {
          set(gaze);
          ball(dark, [s * dx, dy, dz], [rx, ry, rx * 0.48]);
          ball(iris, [s * dx, dy, dz + rx * 0.28], [rx * 0.7, ry * 0.72, rx * 0.3]);
          ball(dark, [s * dx, dy, dz + rx * 0.44], [rx * 0.34, ry * 0.46, rx * 0.18]);
          ball('#fffde8', [s * dx - rx * 0.24, dy + ry * 0.28, dz + rx * 0.56], [rx * 0.2, rx * 0.2, rx * 0.1]);
        }
      };

      // Smooth tapered & outward-capped Catmull-Rom curve loft (replaces blunt flat-cut TubeGeometry!)
      const taper = (
        c: string,
        r0: number,
        r1: number,
        ps: [number, number, number][],
        flat = 1,
        segs = detail ? 14 : 7,
        radial = detail ? 8 : 5,
      ) => {
        const curve = new T.CatmullRomCurve3(ps.map((p) => new T.Vector3(...p)));
        const frames = curve.computeFrenetFrames(segs, false);
        const verts: number[] = [];
        const indices: number[] = [];
        const pt = new T.Vector3();
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          curve.getPointAt(u, pt);
          const r = Math.max(0.002, r0 + (r1 - r0) * u);
          const N = frames.normals[i];
          const B = frames.binormals[i];
          for (let j = 0; j < radial; j++) {
            const ang = (j / radial) * Math.PI * 2;
            const cn = Math.cos(ang) * r;
            const sn = Math.sin(ang) * r * flat;
            verts.push(
              pt.x + cn * N.x + sn * B.x,
              pt.y + cn * N.y + sn * B.y,
              pt.z + cn * N.z + sn * B.z,
            );
          }
        }
        for (let i = 0; i < segs; i++) {
          for (let j = 0; j < radial; j++) {
            const jn = (j + 1) % radial;
            const a = i * radial + j;
            const b = i * radial + jn;
            const cIdx = (i + 1) * radial + j;
            const d = (i + 1) * radial + jn;
            indices.push(a, b, cIdx, b, d, cIdx);
          }
        }
        // Outward-wound start & end caps
        const sCenter = verts.length / 3;
        const pStart = curve.getPointAt(0);
        verts.push(pStart.x, pStart.y, pStart.z);
        for (let j = 0; j < radial; j++) {
          indices.push(sCenter, (j + 1) % radial, j);
        }
        const eCenter = verts.length / 3;
        const eBase = segs * radial;
        const pEnd = curve.getPointAt(1);
        verts.push(pEnd.x, pEnd.y, pEnd.z);
        for (let j = 0; j < radial; j++) {
          indices.push(eCenter, eBase + j, eBase + ((j + 1) % radial));
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
        g.setIndex(indices);
        g.computeVertexNormals();
        add(g, c);
      };

      // Explicitly oriented solid flat feather/fin/mane ribbon (NEVER flips thin sideways like Frenet tubes!)
      // upRef = [0,1,0] -> flat HORIZONTAL wing feather/tail blade (broad from TOP view)
      // upRef = [1,0,0] -> flat VERTICAL mane lock/dorsal fin/tail plume (broad from SIDE view)
      const ribbon = (
        c: string,
        ps: [number, number, number][],
        w0: number,
        w1: number,
        t0: number,
        t1: number,
        upRef: [number, number, number] = [0, 1, 0],
        segs = detail ? 12 : 6,
        radial = detail ? 8 : 6,
      ) => {
        const curve = new T.CatmullRomCurve3(ps.map((p) => new T.Vector3(...p)));
        const ref = new T.Vector3(...upRef).normalize();
        const fallback = new T.Vector3(0, 0, 1);
        const verts: number[] = [];
        const indices: number[] = [];
        const pt = new T.Vector3();
        const tan = new T.Vector3();
        const side = new T.Vector3();
        const thick = new T.Vector3();
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          curve.getPointAt(u, pt);
          curve.getTangentAt(u, tan).normalize();
          const baseRef = Math.abs(tan.dot(ref)) > 0.92 ? fallback : ref;
          side.crossVectors(baseRef, tan).normalize();
          thick.crossVectors(tan, side).normalize();
          // Graceful leaf/feather bulge in middle (sin-blended taper)
          const belly = 1 + 0.14 * Math.sin(u * Math.PI);
          const w = Math.max(0.003, (w0 + (w1 - w0) * u) * belly);
          const th = Math.max(0.002, t0 + (t1 - t0) * u);
          for (let j = 0; j < radial; j++) {
            const ang = (j / radial) * Math.PI * 2;
            const cs = Math.cos(ang) * w;
            const sn = Math.sin(ang) * th;
            verts.push(
              pt.x + cs * side.x + sn * thick.x,
              pt.y + cs * side.y + sn * thick.y,
              pt.z + cs * side.z + sn * thick.z,
            );
          }
        }
        for (let i = 0; i < segs; i++) {
          for (let j = 0; j < radial; j++) {
            const jn = (j + 1) % radial;
            const a = i * radial + j;
            const b = i * radial + jn;
            const cIdx = (i + 1) * radial + j;
            const d = (i + 1) * radial + jn;
            indices.push(a, b, cIdx, b, d, cIdx);
          }
        }
        const sCenter = verts.length / 3;
        const pStart = curve.getPointAt(0);
        verts.push(pStart.x, pStart.y, pStart.z);
        for (let j = 0; j < radial; j++) indices.push(sCenter, (j + 1) % radial, j);
        const eCenter = verts.length / 3;
        const eBase = segs * radial;
        const pEnd = curve.getPointAt(1);
        verts.push(pEnd.x, pEnd.y, pEnd.z);
        for (let j = 0; j < radial; j++) indices.push(eCenter, eBase + j, eBase + ((j + 1) % radial));
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
        g.setIndex(indices);
        g.computeVertexNormals();
        add(g, c);
      };

      // True closed curved-arch saddle blanket hugging quadruped backs along Z (NEVER a vertical blade!)
      const saddleCloth = (
        c: string,
        trim: string,
        zCenter: number,
        halfZ: number,
        rx: number,
        ry: number,
        yCenter: number,
        spread = 1.25,
        thick = 0.036,
      ) => {
        const makeBand = (col: string, z0: number, z1: number, radOff: number, t: number) => {
          const segA = detail ? 14 : 8;
          const verts: number[] = [];
          const indices: number[] = [];
          const pushRing = (z: number, off: number) => {
            for (let i = 0; i <= segA; i++) {
              const a = -spread + (2 * spread * i) / segA;
              verts.push(Math.sin(a) * (rx + off), yCenter + Math.cos(a) * (ry + off), z);
            }
          };
          const stride = segA + 1;
          pushRing(z0, radOff + t); // 0: outer back
          pushRing(z1, radOff + t); // 1: outer front
          pushRing(z0, radOff);     // 2: inner back
          pushRing(z1, radOff);     // 3: inner front
          for (let i = 0; i < segA; i++) {
            // Outer face (normal UP/OUTWARD)
            const ob = i, of = stride + i;
            indices.push(ob, of, ob + 1, ob + 1, of, of + 1);
            // Inner face (normal DOWN/INWARD)
            const ib = 2 * stride + i, if_ = 3 * stride + i;
            indices.push(ib, ib + 1, if_, ib + 1, if_ + 1, if_);
            // Back rim (-Z)
            indices.push(ob, ob + 1, ib, ob + 1, ib + 1, ib);
            // Front rim (+Z)
            indices.push(of, if_, of + 1, of + 1, if_, if_ + 1);
          }
          // Left & right side drop caps
          indices.push(0, 2 * stride, stride, stride, 2 * stride, 3 * stride);
          const e = segA;
          indices.push(e, stride + e, 2 * stride + e, stride + e, 3 * stride + e, 2 * stride + e);
          const g = new T.BufferGeometry();
          g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
          g.setIndex(indices);
          g.computeVertexNormals();
          add(g, col);
        };
        makeBand(c, zCenter - halfZ, zCenter + halfZ, 0, thick);
        makeBand(trim, zCenter - halfZ - 0.015, zCenter - halfZ + 0.04, 0.008, thick + 0.006);
        makeBand(trim, zCenter + halfZ - 0.04, zCenter + halfZ + 0.015, 0.008, thick + 0.006);
      };

      if (cake) {
        // BÁNH CHƯNG (left) + BÁNH GIẦY (right) — polished dual folk mascots with beveled rounded cushions
        set(torso);
        const greenLeaf = '#3f8f30';
        const lightLeaf = '#65b842';
        const rope = '#ebd284';
        add(new T.BoxGeometry(0.92, 0.92, 0.72), greenLeaf, [-0.34, 0.76, 0]);
        add(new T.BoxGeometry(0.96, 0.08, 0.76), lightLeaf, [-0.34, 1.22, 0]);
        add(new T.BoxGeometry(0.98, 0.09, 0.78), rope, [-0.34, 0.78, 0]);
        add(new T.BoxGeometry(0.09, 0.98, 0.78), rope, [-0.34, 0.78, 0]);
        // Little bamboo tie bow on top
        for (const s of sides) ball(rope, [-0.34 + s * 0.11, 1.28, 0.05], [0.1, 0.055, 0.055], s * 0.45);
        set(face);
        drawCuteEyes(0.18, 0.08, 0.02, 0.092);
        for (const s of sides) ball('#ee6b5b', [s * 0.28, -0.05, -0.02], [0.09, 0.05, 0.03]);
        ball('#5c1f24', [0, -0.07, 0.0], [0.11, 0.08, 0.04]);
        // Round Ivory Bánh Giầy mascot
        set(arms[1]);
        arms[1].position.set(0.58, 0.62, 0.08);
        ball('#f5eedc', [0, 0, 0], [0.42, 0.36, 0.36]);
        ball('#fffaf0', [0, 0.08, 0.04], [0.34, 0.26, 0.31]);
        for (const s of sides) {
          ball(dark, [s * 0.14, 0.06, 0.32], [0.055, 0.062, 0.035]);
          ball('#ffffff', [s * 0.13, 0.08, 0.35], [0.02, 0.02, 0.015]);
          ball('#f28172', [s * 0.22, -0.03, 0.28], [0.065, 0.038, 0.025]);
          ball('#f5eedc', [s * 0.38, 0.02, 0.05], [0.1, 0.085, 0.085], s * 0.3);
          ball('#e8dfca', [s * 0.18, -0.34, 0.08], [0.11, 0.08, 0.14]);
        }
        ball('#5c1f24', [0, -0.05, 0.33], [0.075, 0.055, 0.03]);
        set(arms[0]);
        arms[0].position.set(-0.82, 0.72, 0);
        ball(lightLeaf, [-0.08, 0.05, 0], [0.16, 0.1, 0.1], 0.4);
        set(arms[2]);
        arms[2].position.set(-0.56, 0.32, 0);
        ball('#2d6b1e', [0, -0.1, 0.06], [0.12, 0.14, 0.17]);
        set(arms[3]);
        arms[3].position.set(-0.12, 0.32, 0);
        ball('#2d6b1e', [0, -0.1, 0.06], [0.12, 0.14, 0.17]);
        return;
      }

      if (toad) {
        // CÓC KIỆN TRỜI — Noble golden-jade Celestial Storm Toad Sage in embroidered brocade robe
        set(torso);
        band('#126258', 0.54, 0.58, 0.75, 0.62, 0.9);
        // Layered gold-embroidered collar & crimson sash ribbon
        ring(gold, [0, 0.84, 0.04], 0.53, 0.04, true);
        path('#d43628', 0.062, [-0.42, 0.86, 0.34], [0, 0.56, 0.62], [0.42, 0.86, 0.34]);
        path(gold, 0.034, [-0.46, 0.83, 0.38], [0, 0.5, 0.65], [0.46, 0.83, 0.38]);
        jewel([0, 0.54, 0.64], 0.085, '#3ef0d6');
        ball('#e6ac32', [0, 0.82, 0.3], [0.35, 0.21, 0.25]);
        // Noble golden head with brow ridges & imperial bead crown
        set(face);
        ball('#dc9f28', [0, 0.02, 0.14], [0.45, 0.29, 0.42]);
        ball('#f5ca5a', [0, 0.07, 0.22], [0.39, 0.21, 0.36]);
        ball('#ffe8a0', [0, -0.1, 0.28], [0.34, 0.13, 0.24]);
        for (const s of sides) {
          ball('#bd7f18', [s * 0.24, 0.23, 0.21], [0.165, 0.135, 0.155]);
          path('#8a5610', 0.028, [s * 0.12, 0.33, 0.25], [s * 0.24, 0.37, 0.22], [s * 0.36, 0.3, 0.15]);
          ball('#9c6314', [s * 0.08, 0.05, 0.53], [0.026, 0.018, 0.018]);
        }
        drawFierceEye(0.24, 0.22, 0.34, 0.092, 0.08, '#ffd954');
        set(face);
        path('#6e3f0d', 0.022, [-0.28, -0.03, 0.46], [0, -0.075, 0.56], [0.28, -0.03, 0.46]);
        // Jade-and-gold celestial diadem crest
        jewel([0, 0.29, 0.18], 0.075, ruby);
        for (let i = -2; i <= 2; i++) {
          if (i !== 0) ball('#f9d46e', [i * 0.13, 0.26 - Math.abs(i) * 0.02, 0.04 - Math.abs(i) * 0.04], [0.055, 0.048, 0.055]);
        }
        // Robed arms — raised left paw grips ornate bronze storm bell firmly
        set(arms[0]);
        arms[0].position.set(-0.54, 0.8, 0.2);
        ball('#15665c', [0, 0, 0], [0.19, 0.18, 0.18]);
        link('#15665c', [0, 0, 0], [-0.26, 0.24, 0.22], 0.16, 0.18);
        ring(gold, [-0.22, 0.2, 0.2], 0.145, 0.022, true);
        ball('#dc9f28', [-0.28, 0.28, 0.26], [0.145, 0.125, 0.145]);
        link('#8f6a32', [-0.28, 0.36, 0.26], [-0.28, 0.02, 0.26], 0.078, 0.088);
        ring(gold, [-0.28, 0.2, 0.26], 0.092, 0.024, true);
        band('#6b5230', -0.04, 0.12, 0.19, 0.24, 1, -0.28, 0.26);
        ring(gold, [-0.28, -0.16, 0.26], 0.188, 0.026, true);
        link('#6b5230', [-0.28, -0.13, 0.26], [-0.28, -0.22, 0.26], 0.024, 0.018);
        ball('#3ef0d6', [-0.28, -0.23, 0.26], [0.048, 0.052, 0.048]);
        set(arms[1]);
        arms[1].position.set(0.54, 0.8, 0.2);
        ball('#15665c', [0, 0, 0], [0.19, 0.18, 0.18]);
        link('#15665c', [0, 0, 0], [0.28, -0.18, 0.26], 0.17, 0.14);
        ring(gold, [0.24, -0.14, 0.24], 0.135, 0.022, true);
        ball('#dc9f28', [0.3, -0.22, 0.3], [0.14, 0.1, 0.15]);
        for (let i = 2; i < 4; i++) {
          const s = sides[i % 2];
          set(arms[i]);
          arms[i].position.set(s * 0.44, 0.26, 0.2);
          ball('#dc9f28', [0, -0.1, 0.12], [0.18, 0.09, 0.25]);
          for (const a of [-0.4, 0, 0.4]) ball('#f5ca5a', [Math.sin(a) * 0.12, -0.12, 0.34 + Math.cos(a) * 0.04], [0.055, 0.04, 0.075]);
        }
        return;
      }

      if (nghe) {
        // NGHÊ ĐÁ: Sư tử–chó đá rêu phong uy nghi, bờm mây chạm khắc ôm khít cổ–lưng,
        // dải sống lưng rồng đá, vòng cổ đồng đỏ + ngọc báu, cầu đá & đuôi lửa S bản rộng!
        const stone = '#7d8a78';
        const litStone = '#9eab95';
        const deepStone = '#4c5749';
        const moss = '#4f8c30';
        const mossLit = '#72b846';
        set(torso);
        for (const s of sides) {
          taper(litStone, 0.135, 0.052, [
            [s * 0.16, 1.24, 0.3],
            [s * 0.44, 1.04, 0.32],
            [s * 0.48, 0.78, 0.18],
            [s * 0.32, 0.62, 0.08],
          ]);
          taper(stone, 0.105, 0.04, [
            [s * 0.1, 1.18, 0.36],
            [s * 0.32, 0.96, 0.4],
            [s * 0.24, 0.72, 0.3],
          ]);
        }
        // Carved stone back spine curls bridging mane to tail
        for (let i = 0; i < 4; i++) {
          const z = 0.08 - i * 0.22;
          ribbon(i % 2 ? litStone : stone, [[0, 0.94 - i * 0.06, z], [0, 1.04 - i * 0.06, z - 0.12], [0, 0.9 - i * 0.06, z - 0.2]], 0.075, 0.025, 0.04, 0.02, [1, 0, 0]);
        }
        path('#b82424', 0.058, [-0.36, 0.98, 0.14], [-0.32, 0.86, 0.42], [0, 0.76, 0.56], [0.32, 0.86, 0.42], [0.36, 0.98, 0.14]);
        path(gold, 0.032, [-0.38, 0.95, 0.16], [-0.32, 0.83, 0.45], [0, 0.73, 0.59], [0.32, 0.83, 0.45], [0.38, 0.95, 0.16]);
        ring(gold, [0, 0.7, 0.62], 0.115, 0.025);
        jewel([0, 0.7, 0.65], 0.092, ruby);
        ball(moss, [-0.32, 0.72, 0.28], [0.16, 0.1, 0.14]);
        ball(mossLit, [-0.28, 0.76, 0.32], [0.09, 0.06, 0.08]);
        ball(moss, [0.3, 0.68, -0.26], [0.22, 0.11, 0.18]);
        ball(mossLit, [0.24, 0.73, -0.22], [0.11, 0.06, 0.1]);
        set(face);
        ball(stone, [0, 0.06, 0.12], [0.4, 0.35, 0.37]);
        ball(litStone, [0, -0.05, 0.41], [0.31, 0.17, 0.21]);
        ball(deepStone, [0, 0.03, 0.56], [0.12, 0.075, 0.075]);
        taper(litStone, 0.115, 0.032, [[0, 0.34, 0.14], [0, 0.42, -0.1], [0, 0.24, -0.28]]);
        for (const s of sides) {
          taper(stone, 0.1, 0.03, [[s * 0.18, 0.32, 0.12], [s * 0.4, 0.22, -0.08], [s * 0.42, -0.02, -0.18]]);
          taper(litStone, 0.075, 0.024, [[s * 0.28, 0.22, 0.08], [s * 0.46, 0.1, -0.08], [s * 0.4, -0.16, -0.12]]);
          point(deepStone, [s * 0.36, 0.28, 0.02], [0.1, 0.19, 0.09], -s * 0.45);
          taper(gold, 0.03, 0.012, [[s * 0.07, 0.22, 0.45], [s * 0.22, 0.29, 0.41], [s * 0.34, 0.24, 0.3]]);
        }
        drawFierceEye(0.18, 0.12, 0.42, 0.085, 0.072, '#ffd452');
        set(jaw);
        jaw.position.set(0, -0.18, 0.36);
        ball('#382924', [0, -0.02, 0.04], [0.23, 0.085, 0.1]);
        for (const s of sides) link(ivory, [s * 0.15, 0.04, 0.12], [s * 0.15, -0.06, 0.12], 0.032, 0);
        arms.forEach((a, i) => {
          const s = sides[i % 2];
          const front = i < 2;
          set(a);
          a.position.set(s * 0.34, 0.62, front ? 0.3 : -0.34);
          ball(stone, [0, 0.02, 0], [0.2, 0.22, 0.2]);
          link(stone, [0, 0, 0], [0, i === 1 ? -0.22 : -0.48, i === 1 ? 0.24 : 0.04], 0.165, 0.13);
          ring(gold, [0, i === 1 ? -0.18 : -0.38, i === 1 ? 0.2 : 0.04], 0.138, 0.024, true);
          ball(deepStone, [0, i === 1 ? -0.25 : -0.52, i === 1 ? 0.34 : 0.12], [0.17, 0.095, 0.21]);
          for (const t of [-0.08, 0, 0.08]) ball(litStone, [t, i === 1 ? -0.26 : -0.53, i === 1 ? 0.52 : 0.3], [0.042, 0.042, 0.065]);
          if (i === 0) ball(moss, [0, -0.3, 0.12], [0.12, 0.075, 0.1]);
          if (i === 1) {
            ball('#5c6c5b', [0, -0.44, 0.36], [0.22, 0.22, 0.22]);
            ring(gold, [0, -0.44, 0.36], 0.226, 0.022);
            ring('#72b846', [0, -0.44, 0.36], 0.224, 0.014, true);
          }
        });
        set(tails[0]);
        tails[0].position.set(0, 0.58, -0.52);
        ribbon(stone, [[0, 0, 0], [0, 0.28, -0.24], [0, 0.66, -0.18], [0, 0.94, -0.4]], 0.115, 0.032, 0.055, 0.018, [1, 0, 0]);
        for (const s of sides) {
          ribbon(litStone, [[0, 0.64, -0.2], [s * 0.16, 0.82, -0.32], [s * 0.12, 1.02, -0.48]], 0.072, 0.018, 0.024, 0.008, [1, 0, 0]);
        }
        ribbon(mossLit, [[0, 0.58, -0.2], [0, 0.82, -0.24], [0, 1.06, -0.46]], 0.062, 0.016, 0.02, 0.008, [1, 0, 0]);
        return;
      }

      if (horse || qilin) {
        // NGỰA CHÍN HỒNG MAO & KỲ LÂN (bám khít lưng cổ Wild.ts — HẾT hoàn toàn bờm lơ lửng & đĩa yên rời!):
        // 9 dải bờm lửa bản rộng gắn sâu dọc sống cổ, yên thêu phủ cong ôm hai bên sườn + đai bụng,
        // chân 2 khớp có bắp/khớp cổ chân/móng, đuôi lửa xòe tầng liền gốc mông!
        const coat = qilin ? '#167a60' : '#8f1b1b';
        const coatLit = qilin ? '#39ba92' : '#c73a2b';
        const mane = qilin ? '#ff9626' : '#ff3d14';
        const crest = qilin ? '#ffe36e' : '#ffd242';
        const yOff = qilin ? 0.08 : 0.0;
        set(torso);
        if (qilin) {
          // True curved-arch crimson-gold royal saddle blanket hugging flanks snugly along Z
          saddleCloth('#b82424', gold, -0.14, 0.24, 0.39, 0.26, 0.66, 1.32, 0.032);
          // Continuous jade dragon scale ridge down spine
          for (let i = 0; i < 6; i++) {
            const z = 0.04 - i * 0.14;
            ball(i % 2 ? '#4fd6ac' : '#e0a224', [0, 0.94 - i * 0.02, z], [0.065, 0.065, 0.085]);
          }
          // Breast harness + hanging jewel
          path('#b82424', 0.056, [-0.28, 1.0, 0.22], [-0.3, 0.86, 0.5], [0, 0.78, 0.66], [0.3, 0.86, 0.5], [0.28, 1.0, 0.22]);
          path(gold, 0.032, [-0.3, 0.98, 0.24], [-0.32, 0.84, 0.52], [0, 0.76, 0.69], [0.32, 0.84, 0.52], [0.3, 0.98, 0.24]);
          jewel([0, 0.75, 0.72], 0.085, ruby);
          for (const s of sides) {
            for (let j = 0; j < 4; j++) {
              ball(j % 2 ? '#125c49' : '#4fd6ac', [s * 0.34, 0.74 - j * 0.02, 0.14 - j * 0.16], [0.03, 0.068, 0.065]);
            }
          }
        } else {
          // True curved-arch crimson-gold war saddle blanket hugging flanks snugly along Z + pommel/cantle!
          saddleCloth('#9c1b1b', gold, -0.12, 0.22, 0.375, 0.275, 0.64, 1.32, 0.032);
          // Raised leather & gold saddle pommel & cantle arcs
          saddleCloth('#4f2318', gold, 0.06, 0.042, 0.29, 0.285, 0.66, 0.72, 0.036);
          saddleCloth(gold, '#ffe36e', -0.3, 0.036, 0.27, 0.285, 0.65, 0.68, 0.034);
          // Breast harness & golden boss medallion
          path(gold, 0.036, [-0.28, 0.88, 0.24], [0, 0.72, 0.64], [0.28, 0.88, 0.24]);
          jewel([0, 0.72, 0.68], 0.078, '#ffda5c');
        }
        // 9-WAVE BLAZING FLAME MANE — rooted DEEP inside exact Wild.ts neck ridge (ZERO air gap!)
        const neckPts: [number, number, number][] = [
          [0, 1.24 + yOff, 0.44],
          [0, 1.18 + yOff, 0.4],
          [0, 1.11 + yOff, 0.35],
          [0, 1.04 + yOff, 0.28],
          [0, 0.97 + yOff, 0.2],
          [0, 0.91 + yOff, 0.12],
          [0, 0.86 + yOff, 0.04],
          [0, 0.83 + yOff, -0.05],
          [0, 0.82 + yOff, -0.14],
        ];
        neckPts.forEach(([x0, y0, z0], i) => {
          const wave = i % 2 === 0 ? 0.028 : -0.028;
          ribbon(
            i % 3 === 0 ? crest : i % 3 === 1 ? mane : coatLit,
            [
              [x0, y0 - 0.06, z0 + 0.06],
              [wave, y0 + 0.11, z0 - 0.06],
              [wave * 1.9, y0 + 0.14 - i * 0.008, z0 - 0.24],
            ],
            0.095 - i * 0.004,
            0.016,
            0.026,
            0.008,
            [1, 0, 0],
          );
        });
        // Noble sculpted dragon-horse / qilin head
        set(face);
        ball(coat, [0, 0.08, 0.12], [0.26, 0.24, 0.33]);
        link(coatLit, [0, 0.01, 0.24], [0, -0.08, 0.64], 0.19, 0.112);
        ball(coatLit, [0, -0.08, 0.65], [0.115, 0.092, 0.09]);
        ball(dark, [0, -0.06, 0.72], [0.082, 0.048, 0.042]);
        for (const s of sides) {
          link(coat, [s * 0.15, 0.24, -0.02], [s * 0.26, 0.56, -0.14], 0.082, 0.012);
          link(crest, [s * 0.17, 0.25, 0.02], [s * 0.25, 0.5, -0.08], 0.036, 0.008);
          ribbon(crest, [[s * 0.06, 0.19, 0.38], [s * 0.2, 0.24, 0.33], [s * 0.3, 0.19, 0.2]], 0.028, 0.01, 0.018, 0.006, [0, 1, 0]);
        }
        drawFierceEye(0.185, 0.1, 0.38, 0.06, 0.046, qilin ? '#5cf2d6' : '#ffd447');
        set(face);
        if (qilin) {
          taper(gold, 0.072, 0.006, [[0, 0.24, 0.12], [0, 0.54, 0.05], [0, 0.84, 0.14], [0, 1.12, -0.02]]);
          taper(crest, 0.032, 0.005, [[0, 0.3, 0.14], [0, 0.62, 0.1], [0, 1.04, 0.02]]);
          jewel([0, 0.27, 0.27], 0.054, ruby);
          for (const s of sides) {
            taper('#e3a730', 0.044, 0.005, [[s * 0.15, 0.25, 0.02], [s * 0.36, 0.48, -0.14], [s * 0.48, 0.74, -0.24]]);
            taper(crest, 0.028, 0.005, [[s * 0.29, 0.43, -0.09], [s * 0.44, 0.64, 0.06]]);
            taper(crest, 0.022, 0.004, [[s * 0.13, -0.05, 0.54], [s * 0.36, -0.02, 0.6], [s * 0.48, -0.14, 0.46], [s * 0.54, -0.04, 0.28]]);
            ribbon(mane, [[s * 0.22, 0.06, -0.04], [s * 0.4, -0.08, -0.14], [s * 0.3, -0.3, -0.28]], 0.065, 0.012, 0.022, 0.006, [1, 0, 0]);
          }
          ribbon(crest, [[0, -0.14, 0.5], [0, -0.32, 0.42], [0, -0.46, 0.28]], 0.058, 0.012, 0.022, 0.006, [1, 0, 0]);
        } else {
          ribbon(crest, [[0, 0.22, 0.2], [0, 0.48, 0.08], [0, 0.64, -0.12]], 0.082, 0.014, 0.024, 0.006, [1, 0, 0]);
          ribbon(mane, [[0, 0.2, 0.12], [0, 0.38, -0.04], [0, 0.48, -0.26]], 0.064, 0.012, 0.02, 0.005, [1, 0, 0]);
        }
        // 2-segment articulated muscular legs with knees, fetlocks, flame tufts & sculpted hooves
        arms.forEach((a, i) => {
          const s = sides[i % 2];
          const front = i < 2;
          set(a);
          a.position.set(s * 0.23, 0.68, front ? 0.32 : -0.38);
          ball(coat, [0, 0.02, 0], [0.145, 0.185, 0.165]);
          link(coat, [0, 0.02, 0], [0, -0.26, front ? 0.04 : -0.06], 0.118, 0.082);
          ball(coatLit, [0, -0.26, front ? 0.04 : -0.06], [0.082, 0.078, 0.084]);
          link(coat, [0, -0.26, front ? 0.04 : -0.06], [0, -0.52, 0.05], 0.074, 0.058);
          ring(gold, [0, -0.45, 0.05], 0.076, 0.02, true);
          ribbon(mane, [[0, -0.34, -0.02], [0, -0.45, -0.12], [0, -0.54, -0.24]], 0.052, 0.01, 0.018, 0.005, [1, 0, 0]);
          ball(qilin ? gold : '#2d242c', [0, -0.57, 0.085], [0.088, 0.068, 0.115]);
        });
        // Lush billowing multi-layer flame tail fan anchored DEEP in rump
        set(tails[0]);
        tails[0].position.set(0, 0.72, -0.62);
        for (let i = -2; i <= 2; i++) {
          ribbon(
            i === 0 ? crest : Math.abs(i) === 1 ? mane : coatLit,
            [
              [i * 0.03, 0, 0.08],
              [i * 0.13, 0.24 + (2 - Math.abs(i)) * 0.06, -0.22],
              [i * 0.22, -0.18 - (2 - Math.abs(i)) * 0.08, -0.56],
            ],
            0.095 - Math.abs(i) * 0.01,
            0.016,
            0.026,
            0.006,
            [1, 0, 0],
          );
        }
        return;
      }

      if (buffalo) {
        // TRÂU VÀNG HỒ TÂY: sừng cong lưỡi liềm vót nhọn, u vai cơ bắp,
        // áo choàng lụa đỏ-vàng ôm sát lưng sườn + vòng cổ & chuông đồng Hồ Tây!
        const golden = '#e0a224';
        const darkGold = '#a86e14';
        const ivoryHorn = '#f5e2b0';
        const bronze = '#52402a';
        set(torso);
        // Sculpted golden shoulder hump + true curved crimson-gold back blanket hugging flanks along Z
        ball(golden, [0, 1.04, 0.16], [0.42, 0.22, 0.34]);
        saddleCloth('#b82424', gold, -0.12, 0.24, 0.61, 0.35, 0.72, 1.24, 0.036);
        // High visible crimson-gold silk collar + ornate bronze West Lake bell
        path('#b82424', 0.062, [-0.42, 1.06, 0.26], [-0.36, 0.92, 0.56], [0, 0.84, 0.7], [0.36, 0.92, 0.56], [0.42, 1.06, 0.26]);
        path(gold, 0.03, [-0.44, 1.03, 0.28], [-0.37, 0.89, 0.58], [0, 0.81, 0.72], [0.37, 0.89, 0.58], [0.44, 1.03, 0.28]);
        link('#b82424', [0, 0.82, 0.69], [0, 0.7, 0.7], 0.042, 0.04);
        band(bronze, 0.58, 0.115, 0.175, 0.24, 1, 0, 0.7);
        ring(gold, [0, 0.46, 0.7], 0.175, 0.022, true);
        ball(gold, [0, 0.48, 0.7], [0.055, 0.055, 0.055]);
        set(face);
        ball(golden, [0, 0.05, 0.12], [0.39, 0.33, 0.42]);
        ball('#c98718', [0, -0.09, 0.46], [0.32, 0.2, 0.26]);
        ball('#52351a', [0, -0.08, 0.69], [0.23, 0.125, 0.11]);
        for (const [cx, cy, cz, cr] of [[0, 0.34, 0.16, 0.1], [-0.11, 0.32, 0.13, 0.08], [0.11, 0.32, 0.13, 0.08]] as const) {
          ball(darkGold, [cx, cy, cz], [cr, cr * 0.9, cr]);
        }
        for (const s of sides) {
          ball('#8a5810', [s * 0.12, -0.08, 0.77], [0.045, 0.036, 0.02]);
          ball('#6b5230', [s * 0.26, 0.22, 0.04], [0.11, 0.095, 0.1]);
          taper(ivoryHorn, 0.095, 0.01, [
            [s * 0.26, 0.22, 0.04],
            [s * 0.56, 0.2, -0.04],
            [s * 0.78, 0.4, -0.1],
            [s * 0.68, 0.64, -0.06],
            [s * 0.46, 0.72, 0.04],
          ]);
          taper(bronze, 0.062, 0.024, [
            [s * 0.28, 0.22, 0.04],
            [s * 0.54, 0.21, -0.03],
          ]);
          ball(darkGold, [s * 0.48, 0.08, -0.02], [0.21, 0.095, 0.115], -s * 0.25);
          ball('#f2c0a4', [s * 0.48, 0.07, 0.035], [0.13, 0.055, 0.065], -s * 0.25);
          ribbon(darkGold, [[s * 0.14, 0.19, 0.4], [s * 0.26, 0.23, 0.36], [s * 0.36, 0.17, 0.28]], 0.034, 0.012, 0.02, 0.008, [0, 1, 0]);
        }
        drawFierceEye(0.24, 0.08, 0.4, 0.076, 0.062, '#ffe178');
        set(face);
        ring(gold, [0, -0.16, 0.75], 0.09, 0.02);
        arms.forEach((a, i) => {
          const s = sides[i % 2];
          set(a);
          a.position.set(s * 0.34, 0.66, i < 2 ? 0.34 : -0.44);
          ball(golden, [0, 0.04, 0], [0.2, 0.22, 0.21]);
          link(golden, [0, 0.04, 0], [0, -0.52, 0.04], 0.17, 0.125);
          ball('#45301c', [0, -0.56, 0.08], [0.15, 0.1, 0.19]);
        });
        set(tails[0]);
        tails[0].position.set(0, 0.74, -0.78);
        taper(darkGold, 0.06, 0.024, [[0, 0, 0], [0.1, -0.22, -0.24], [0.06, -0.48, -0.34]]);
        ribbon('#ffe278', [[0.06, -0.46, -0.33], [0.04, -0.6, -0.38], [0.02, -0.74, -0.42]], 0.078, 0.016, 0.035, 0.008, [1, 0, 0]);
        return;
      }

      if (carp) {
        // CÁ CHÉP HÓA RỒNG — broad silk ribbon fins (lush from TOP, SIDE & FRONT), golden flank scales & tapered antlers
        const golden = '#f2a81d';
        const coral = '#ff6b24';
        const fin = '#ffe582';
        set(torso);
        // Sculpted golden back scale ridge running solidly along spine
        for (let i = 0; i < 6; i++) {
          const z = 0.42 - i * 0.19;
          const y = 1.4 - Math.abs(i - 1.8) * 0.03;
          ball(i % 2 ? '#e08b14' : '#ffcb47', [0, y - 0.05, z], [0.22 - i * 0.02, 0.08, 0.12]);
        }
        // Broad vertical ribbon dorsal fin crest (NEVER thin from side!)
        ribbon(coral, [[0, 1.38, 0.44], [0, 1.54, 0.08], [0, 1.48, -0.36], [0, 1.18, -0.78]], 0.13, 0.04, 0.022, 0.008, [1, 0, 0]);
        for (let i = 0; i < 5; i++) {
          const z = 0.36 - i * 0.22;
          ribbon(i % 2 ? fin : coral, [[0, 1.34, z], [0, 1.62 + (i % 2) * 0.04, z - 0.12], [0, 1.66, z - 0.28]], 0.085, 0.015, 0.014, 0.005, [1, 0, 0]);
        }
        // Lush horizontal silk overlapping pectoral fins (broad from TOP view!)
        for (let i = 0; i < 2; i++) {
          const s = sides[i];
          set(arms[i]);
          arms[i].position.set(s * 0.38, 0.94, 0.18);
          for (let j = 0; j < 4; j++) {
            ribbon(
              j % 2 ? fin : coral,
              [
                [0, 0, -j * 0.05],
                [s * (0.32 + j * 0.06), -0.02 - j * 0.03, -0.08 - j * 0.11],
                [s * (0.62 + j * 0.04), -0.08 - j * 0.05, -0.3 - j * 0.14],
              ],
              0.125 - j * 0.01,
              0.025,
              0.018,
              0.006,
              [0, 1, 0],
            );
          }
        }
        // Golden shimmering flank scale arcs
        set(torso);
        for (const s of sides) {
          for (let j = 0; j < 4; j++) {
            ball(j % 2 ? '#ffe178' : '#f2951d', [s * (0.44 - j * 0.035), 0.98 - (j % 2) * 0.08, 0.18 - j * 0.22], [0.055, 0.11, 0.1]);
          }
        }
        set(face);
        ball(golden, [0, 0.04, 0.12], [0.35, 0.29, 0.34]);
        ball('#ffd66b', [0, -0.08, 0.24], [0.27, 0.17, 0.24]);
        link('#c26812', [0, -0.1, 0.28], [0, -0.13, 0.48], 0.2, 0.12);
        ball('#451218', [0, -0.13, 0.51], [0.14, 0.072, 0.06]);
        for (const s of sides) {
          taper(fin, 0.028, 0.004, [[s * 0.17, -0.07, 0.4], [s * 0.5, 0.02, 0.54], [s * 0.66, -0.24, 0.42], [s * 0.52, -0.5, 0.2]]);
          taper(gold, 0.052, 0.005, [[s * 0.16, 0.26, -0.02], [s * 0.34, 0.54, -0.2], [s * 0.46, 0.82, -0.34]]);
          taper(fin, 0.03, 0.004, [[s * 0.28, 0.46, -0.12], [s * 0.48, 0.66, 0.02]]);
        }
        drawFierceEye(0.27, 0.1, 0.26, 0.086, 0.082, '#14e0cc');
        set(face);
        // Full billowing vertical-fan veil tail (broad from side & angled views!)
        set(tails[0]);
        tails[0].position.set(0, 0.96, -0.92);
        for (let j = -2; j <= 2; j++) {
          ribbon(
            j === 0 ? coral : fin,
            [[0, 0, 0.06], [0, j * 0.18, -0.34], [j * 0.14, j * 0.32, -0.82]],
            0.14 - Math.abs(j) * 0.015,
            0.03,
            0.02,
            0.006,
            [1, 0, 0],
          );
        }
        return;
      }

      if (bird || lac) {
        // CHIM LẠC (Đông Sơn) & CHIM THẦN ĂN KHẾ (phượng lục túi ba gang):
        // Cánh lông vũ NGANG LIỀN MẢNG xếp chồng kín khít (HẾT sạch răng lược khi nhìn từ trên!),
        // áo giáp họa tiết trống đồng trên lưng, đầu cổ liền mạch, đuôi lụa bản rộng, móng vuốt 3 ngón!
        const primary = lac ? '#9c681c' : '#1b6f50';
        const lit = lac ? '#c98e2b' : '#2d9e74';
        const trim = lac ? '#ffd248' : '#f5be38';
        const accent = lac ? '#fff099' : '#58dba2';
        const darkTip = lac ? '#40280c' : '#0f3829';
        set(torso);
        if (lac) {
          // Iconic Dong Son bronze sunburst breast medallion + golden chevron back mantle
          jewel([0, 1.12, 0.34], 0.145, '#ff7b24');
          ring(trim, [0, 1.12, 0.31], 0.175, 0.024);
          // Ornate back mantle so top view reads as ancient Dong Son sacred bird!
          ball(lit, [0, 1.38, -0.14], [0.3, 0.1, 0.56]);
          for (let k = 0; k < 4; k++) {
            const kz = 0.24 - k * 0.22;
            ribbon(k % 2 ? trim : accent, [[-0.26 + k * 0.03, 1.44 - k * 0.03, kz], [0, 1.48 - k * 0.03, kz - 0.12], [0.26 - k * 0.03, 1.44 - k * 0.03, kz]], 0.055, 0.055, 0.018, 0.018, [0, 1, 0]);
          }
          // Glowing bronze sun medallion on center back
          ball(trim, [0, 1.49, 0.02], [0.13, 0.025, 0.13]);
          ball('#ff7b24', [0, 1.505, 0.02], [0.068, 0.02, 0.068]);
          // Sculpted neck collar feathers
          for (const s of sides) ball(primary, [s * 0.24, 1.2, 0.1], [0.22, 0.18, 0.26]);
        } else {
          // Emerald-gold phoenix layered back mantle + cinched "túi ba gang" treasure pouch
          ball(lit, [0, 1.32, -0.1], [0.36, 0.11, 0.52]);
          for (let k = 0; k < 3; k++) {
            const kz = 0.22 - k * 0.24;
            ribbon(k % 2 ? trim : accent, [[-0.28 + k * 0.04, 1.38 - k * 0.03, kz], [0, 1.42 - k * 0.03, kz - 0.14], [0.28 - k * 0.04, 1.38 - k * 0.03, kz]], 0.065, 0.065, 0.02, 0.02, [0, 1, 0]);
          }
          link(trim, [-0.14, 0.96, 0.12], [0, 0.72, 0.18], 0.022, 0.022);
          link(trim, [0.14, 0.96, 0.12], [0, 0.72, 0.18], 0.022, 0.022);
          band('#e6a924', 0.66, 0.08, 0.14, 0.09, 1, 0, 0.18);
          ring(ruby, [0, 0.66, 0.18], 0.095, 0.022, true);
          ball('#d49420', [0, 0.52, 0.18], [0.23, 0.19, 0.18]);
          ball('#ffe178', [0, 0.52, 0.34], [0.068, 0.068, 0.02]);
          ball('#8a5810', [0, 0.52, 0.36], [0.022, 0.022, 0.015]);
        }
        // SOLID OVERLAPPING FEATHERED WINGS (ZERO rake-teeth gaps from ANY angle including TOP view!)
        for (let i = 0; i < 2; i++) {
          const s = sides[i];
          set(arms[i]);
          arms[i].position.set(s * 0.28, 1.24, 0.12);
          // 1. Broad continuous sculpted inner-to-mid wing deck spanning full chord
          ribbon(
            primary,
            [[0, 0, -0.14], [s * 0.44, 0.11, -0.16], [s * 0.9, 0.19, -0.22], [s * 1.32, 0.21, -0.34]],
            0.44,
            0.2,
            0.056,
            0.022,
            [0, 1, 0],
          );
          // 2. Smooth golden covert wing-bar sweeping gracefully over upper surface (replaces spaced triangles!)
          ribbon(
            trim,
            [[s * 0.02, 0.06, 0.04], [s * 0.48, 0.17, 0.0], [s * 0.94, 0.24, -0.12], [s * 1.26, 0.24, -0.28]],
            0.14,
            0.048,
            0.03,
            0.012,
            [0, 1, 0],
          );
          // 3. Decorative leading wing bone arch
          ribbon(accent, [[-s * 0.04, 0.04, 0.18], [s * 0.5, 0.18, 0.14], [s * 1.04, 0.26, 0.0], [s * 1.4, 0.24, -0.24]], 0.062, 0.016, 0.028, 0.01, [0, 1, 0]);
          // 4. 11 TIGHTLY PACKED BROAD OVERLAPPING horizontal flight feathers forming ONE solid scalloped wing fan!
          for (let j = 0; j < 11; j++) {
            const f = j / 10;
            const rootX = s * (0.08 + f * 1.04);
            const rootY = 0.03 + f * 0.18;
            const rootZ = 0.0 - f * 0.18;
            const sweepOut = 0.05 + f * 0.26;
            ribbon(
              j >= 8 ? darkTip : j % 2 === 0 ? lit : accent,
              [
                [rootX, rootY, rootZ],
                [rootX + s * sweepOut * 0.65, rootY - 0.01, rootZ - 0.36 - f * 0.08],
                [rootX + s * sweepOut, rootY - 0.04, rootZ - 0.68 - f * 0.12],
              ],
              0.155 - f * 0.012,
              0.046,
              0.022,
              0.008,
              [0, 1, 0],
            );
          }
        }
        set(face);
        ball(primary, [0, 0.06, 0.08], [0.24, 0.22, 0.27]);
        // Distinct beak & broad ribbon crown crests
        if (lac) {
          taper(trim, 0.07, 0.008, [[0, 0.01, 0.22], [0, -0.02, 0.62], [0, -0.06, 1.0]]);
          for (let j = 0; j < 3; j++) {
            ribbon(j === 1 ? accent : trim, [
              [0, 0.2, 0.04],
              [0, 0.5 + j * 0.06, -0.24 - j * 0.12],
              [0, 0.4 + j * 0.12, -0.78 - j * 0.16],
            ], 0.068 - j * 0.008, 0.012, 0.018, 0.005, [1, 0, 0]);
          }
        } else {
          taper(trim, 0.082, 0.01, [[0, 0.02, 0.22], [0, -0.01, 0.42], [0, -0.14, 0.56]]);
          for (const s of sides) {
            ribbon(accent, [[s * 0.07, 0.2, 0.08], [s * 0.18, 0.44, -0.16], [s * 0.26, 0.48, -0.46]], 0.062, 0.012, 0.016, 0.005, [0, 1, 0]);
            ribbon(trim, [[s * 0.06, 0.22, 0.12], [s * 0.15, 0.38, -0.04], [s * 0.22, 0.32, -0.28]], 0.046, 0.01, 0.014, 0.004, [0, 1, 0]);
          }
        }
        drawFierceEye(0.18, 0.08, 0.24, 0.062, 0.056, '#ffe568');
        set(face);
        // Broad horizontal streaming bronze-gold / emerald tail fan (lush from TOP & SIDE!)
        set(tails[0]);
        tails[0].position.set(0, 1.18, -0.82);
        for (let j = -2; j <= 2; j++) {
          ribbon(
            j === 0 ? accent : Math.abs(j) === 1 ? trim : lit,
            [
              [j * 0.05, 0, 0.06],
              [j * 0.22, 0.06 + (2 - Math.abs(j)) * 0.05, -0.44],
              [j * 0.42, -0.12, -1.04],
            ],
            0.12 - Math.abs(j) * 0.01,
            0.022,
            0.02,
            0.006,
            [0, 1, 0],
          );
        }
        for (let i = 2; i < 4; i++) {
          const s = sides[i % 2];
          set(arms[i]);
          arms[i].position.set(s * 0.18, 0.86, -0.14);
          link(trim, [0, 0, 0], [0, -0.34, -0.14], 0.042, 0.028);
          for (const toe of [-0.065, 0, 0.065]) {
            taper(darkTip, 0.02, 0.004, [[0, -0.34, -0.14], [toe, -0.38, -0.02], [toe * 1.15, -0.44, 0.06]]);
          }
          taper(darkTip, 0.018, 0.004, [[0, -0.34, -0.14], [0, -0.38, -0.26]]);
        }
        return;
      }

      // GÀ CHÍN CỰA & BẠCH KÊ TINH (broad lush ribbon plumage & curved ivory spurs!):
      const white = whiteRooster;
      const neckCol = white ? '#fffaf0' : '#de5b26';
      const combCol = '#d92222';
      set(torso);
      // Lush overlapping collar hackle feathers draping proud chest
      for (let i = -3; i <= 3; i++) {
        ribbon(white ? '#fff6de' : i % 2 ? '#e67c2c' : '#ffcf48', [
          [i * 0.075, 1.22, 0.14],
          [i * 0.12, 0.94, 0.36 - Math.abs(i) * 0.05],
        ], 0.078, 0.022, 0.02, 0.006, [0, 0, 1]);
      }
      // Sculpted layered folded wings with broad overlapping feather blades
      for (let i = 0; i < 2; i++) {
        const s = sides[i];
        set(arms[i]);
        arms[i].position.set(s * 0.32, 0.88, 0.04);
        ball(white ? '#eae4d4' : '#c93022', [s * 0.06, -0.04, -0.05], [0.13, 0.22, 0.34], s * 0.18);
        for (let j = 0; j < 5; j++) {
          ribbon(white ? '#f5cf6e' : j % 2 ? '#29a8a0' : gold, [
            [s * 0.1, 0.0 - j * 0.045, -0.04 - j * 0.05],
            [s * 0.16, -0.08 - j * 0.055, -0.26 - j * 0.08],
            [s * 0.19, -0.18 - j * 0.06, -0.5 - j * 0.09],
          ], 0.088 - j * 0.006, 0.018, 0.018, 0.006, [1, 0, 0]);
        }
      }
      set(face);
      ball(neckCol, [0, 0.02, 0.04], [0.22, 0.22, 0.24]);
      taper(gold, 0.072, 0.008, [[0, 0.01, 0.22], [0, -0.02, 0.42], [0, -0.08, 0.56]]);
      // Continuous scalloped 5-lobe royal crimson comb
      ribbon(combCol, [[0, 0.2, 0.22], [0, 0.32, 0.1], [0, 0.34, -0.06], [0, 0.24, -0.2]], 0.078, 0.04, 0.032, 0.02, [1, 0, 0]);
      for (let j = -2; j <= 2; j++) {
        ball(combCol, [0, 0.31 + (2 - Math.abs(j)) * 0.032, 0.16 - j * 0.09], [0.052, 0.1, 0.068]);
      }
      for (const s of sides) ball(combCol, [s * 0.058, -0.14, 0.26], [0.048, 0.115, 0.058]);
      drawFierceEye(0.18, 0.07, 0.22, 0.06, 0.056, white ? '#ff5c1c' : '#ffcf48');
      set(face);
      // Sturdy golden legs + 9 gracefully curved tapered ivory-gold spurs on Gà Chín Cựa!
      for (let i = 2; i < 4; i++) {
        const s = sides[i % 2];
        set(arms[i]);
        arms[i].position.set(s * 0.2, 0.52, 0.02);
        link('#e6a924', [0, 0, 0], [0, -0.44, 0], 0.054, 0.044);
        for (let t = -1; t <= 1; t++) link('#e6a924', [0, -0.44, 0], [t * 0.1, -0.48, 0.2], 0.03, 0.01);
        if (rooster) {
          const spurs = i === 2 ? 5 : 4;
          for (let sp = 0; sp < spurs; sp++) {
            const sy = -0.09 - sp * 0.068;
            taper(ivory, 0.028, 0.004, [
              [0, sy, -0.02],
              [s * 0.09, sy + 0.02, -0.11],
              [s * 0.15, sy + 0.09, -0.2],
            ]);
          }
        }
      }
      // Voluminous arching multi-tiered ribbon sickle tail fan (lush from SIDE & TOP!)
      set(tails[0]);
      tails[0].position.set(0, 0.72, -0.34);
      const tailPalette = white ? ['#fffdf5', '#f5e1a4', '#e8d8ba'] : ['#147d78', '#e64c24', '#ffd048', '#2957a8', '#29a85c'];
      for (let j = -3; j <= 3; j++) {
        ribbon(
          tailPalette[Math.abs(j + 3) % tailPalette.length],
          [
            [j * 0.032, 0, 0.06],
            [j * 0.08, 0.68 + (3 - Math.abs(j)) * 0.09, -0.34],
            [j * 0.13, 0.44 + (3 - Math.abs(j)) * 0.07, -0.84],
            [j * 0.16, -0.18, -1.02],
          ],
          0.125 - Math.abs(j) * 0.006,
          0.042,
          0.022,
          0.006,
          [1, 0, 0],
        );
      }
    },
  );

  const glow = castLight(id, face, undefined, [0, 0.12, 0.56]);
  const pace = horse || qilin ? 1.85 : carp ? 1.65 : bird || lac ? 1.5 : cake ? 2.1 : buffalo ? 1.1 : 1.55;

  function pose(t: number, mode: string, p: number, flash: boolean, _draw?: number, m?: Motion) {
    const move = m?.move ?? +(mode === 'walk');
    const q = (m?.cycle ?? t) * pace * 2 * Math.PI;
    const stride = move * Math.sin(q);
    const breath = Math.sin(t * pace * 1.6);
    const cast = mode === 'cast';
    const f = cast || mode === 'attack' ? Math.min(1, p) : 0;
    const up = T.MathUtils.smoothstep(f, 0, 0.28) - T.MathUtils.smoothstep(f, 0.28, 0.5);
    const down = T.MathUtils.smoothstep(f, 0.28, 0.5) - T.MathUtils.smoothstep(f, 0.53, 1);
    const roll = up + down;
    const bite = down - 0.45 * up;
    const bob = move * Math.cos(q * 2);

    let lift = 0.025 * breath + 0.055 * bob;
    let lean = 0.05 * stride;
    let twist = 0;
    let side = 0;
    if (bird || lac) {
      lift = 0.14 + 0.09 * breath + (cast ? 0.48 * roll : 0.06 * bob);
      lean = cast ? -0.26 * up + 0.22 * down : 0.08 * breath;
    } else if (carp) {
      lift = 0.08 + 0.08 * breath + (cast ? 0.34 * roll : 0.05 * bob);
      twist = 0.18 * breath + 0.28 * stride + (cast ? 0.42 * bite : 0);
    } else if (horse || qilin || buffalo) {
      lean += cast ? -0.28 * up + 0.18 * bite : 0.12 * bite;
      lift += cast ? 0.18 * up : 0;
    } else if (cake) {
      lift += 0.08 * Math.abs(Math.sin(t * 3.1)) + (cast ? 0.22 * roll : 0);
      side = 0.08 * Math.sin(t * 2.7);
    } else if (rooster || whiteRooster) {
      lift += cast ? 0.24 * up : 0;
      twist = cast ? 0.65 * Math.sin(f * Math.PI * 2) : 0.08 * breath;
    } else {
      lift += cast ? 0.12 * roll : 0;
      lean += cast ? 0.16 * bite : 0;
    }

    torso.position.set(0, lift, cast ? 0.2 * bite : 0.1 * bite);
    torso.rotation.set(
      lean - 1.2 * (m?.fall ?? +(mode === 'death')) - 0.12 * (m?.hit ?? +(mode === 'hit')),
      twist,
      side,
    );
    face.rotation.set(
      0.04 * breath + (cast ? -0.18 * up + 0.16 * down : 0),
      -twist * 0.5 + 0.08 * Math.sin(t * pace),
      -side * 0.4,
    );
    jaw.rotation.x = roll * 0.28;
    gaze.scale.y = 1 - 0.9 * (1 - T.MathUtils.smoothstep(Math.abs(((t + pace) % 4.1) - 3.0), 0.015, 0.09));

    arms.forEach((a, i) => {
      const s = sides[i % 2];
      const front = i < 2;
      if ((bird || lac) && front) {
        a.rotation.set(0, 0, s * (0.34 * Math.sin(t * (cast ? 14 : 7)) + (cast ? 0.42 * up : 0)));
      } else if (carp && front) {
        a.rotation.set(0, 0, s * (0.28 * Math.sin(t * 5) + 0.3 * stride));
      } else if (cake && i === 1) {
        a.position.y = 0.62 + 0.08 * Math.sin(t * 4.2 + 1.5);
        a.rotation.set(0, cast ? 1.4 * Math.sin(f * Math.PI) : 0, 0.12 * Math.sin(t * 3));
      } else if (toad && i === 0) {
        a.rotation.set(cast ? -0.5 * Math.sin(f * Math.PI * 3) : 0.06 * breath, 0, 0);
      } else {
        const ph = q + (front ? 0 : Math.PI) + (s < 0 ? Math.PI : 0);
        a.rotation.set(Math.sin(ph) * move * 0.52, 0, 0);
      }
    });

    tails.forEach((tl, i) => {
      tl.rotation.set(
        0.12 * breath + (cast ? 0.24 * up : 0),
        carp ? 0.35 * Math.sin(t * 6 + i) : 0.14 * Math.sin(t * 3.2 + i),
        0.12 * Math.sin(t * 2.5 + i),
      );
    });

    glow(cast || mode === 'attack', cast ? f : Math.max(0, 0.5 + (f - 0.5) * 2.4));
    suit.sync(flash);
  }

  return { root, torso, pose, dispose: suit.dispose };
}
