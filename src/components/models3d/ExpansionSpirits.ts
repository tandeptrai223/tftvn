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
        // NGHÊ ĐÁ (bản làm lại đẹp hơn): Sư tử–chó đá rêu phong uy nghi,
        // bờm mây chạm khắc liền mạch ôm má-ngực (bỏ 10 quả cầu rời!),
        // vòng cổ đồng đỏ + ngọc báu, 4 chân cơ bắp chắc khỏe, cầu đá chạm vân & đuôi lửa S!
        const stone = '#7d8a78';
        const litStone = '#9eab95';
        const deepStone = '#4c5749';
        const moss = '#4f8c30';
        const mossLit = '#72b846';
        set(torso);
        // Sculpted tapered curved cloud-scroll chest ruff (replaces loose spheres & blunt pipes)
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
        // Ornate braided bronze-gold temple collar + crimson bell jewel
        path('#b82424', 0.058, [-0.36, 0.98, 0.14], [-0.32, 0.86, 0.42], [0, 0.76, 0.56], [0.32, 0.86, 0.42], [0.36, 0.98, 0.14]);
        path(gold, 0.032, [-0.38, 0.95, 0.16], [-0.32, 0.83, 0.45], [0, 0.73, 0.59], [0.32, 0.83, 0.45], [0.38, 0.95, 0.16]);
        ring(gold, [0, 0.7, 0.62], 0.115, 0.025);
        jewel([0, 0.7, 0.65], 0.092, ruby);
        // Organic mossy temple patina patches
        ball(moss, [-0.32, 0.72, 0.28], [0.16, 0.1, 0.14]);
        ball(mossLit, [-0.28, 0.76, 0.32], [0.09, 0.06, 0.08]);
        ball(moss, [0.3, 0.68, -0.26], [0.22, 0.11, 0.18]);
        ball(mossLit, [0.24, 0.73, -0.22], [0.11, 0.06, 0.1]);
        // Noble carved stone lion-dog head with swept tapered scroll mane & fierce eyebrows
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
        // 4 muscular grounded guardian paws + carved jade-gold spirit orb beneath right paw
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
        // Sweeping tapered S-curved carved stone flame tail
        set(tails[0]);
        tails[0].position.set(0, 0.58, -0.56);
        taper(stone, 0.118, 0.026, [[0, 0, 0], [0, 0.28, -0.26], [0, 0.68, -0.18], [0, 0.96, -0.42]]);
        for (const s of sides) {
          taper(litStone, 0.065, 0.012, [[0, 0.66, -0.22], [s * 0.18, 0.84, -0.32], [s * 0.14, 1.04, -0.5]], 0.5);
        }
        taper(mossLit, 0.048, 0.01, [[0, 0.6, -0.2], [0, 0.82, -0.24], [0, 1.06, -0.46]], 0.5);
        return;
      }

      if (horse || qilin) {
        // NGỰA CHÍN HỒNG MAO & KỲ LÂN (tapered organic sculpt):
        // Sừng Kỳ Lân cong chữ S vuốt nhọn tinh xảo, gạc & bờm lửa vót nhọn mềm mại,
        // mắt sắc uy nghi (bỏ mắt tròn lồi!), đuôi lửa nhiều dải uốn lượn vuốt nhọn!
        const coat = qilin ? '#167a60' : '#8f1b1b';
        const coatLit = qilin ? '#39ba92' : '#c73a2b';
        const mane = qilin ? '#ff9626' : '#ff3d14';
        const crest = qilin ? '#ffe36e' : '#ffd242';
        set(torso);
        if (qilin) {
          path('#b82424', 0.056, [-0.28, 1.06, 0.16], [-0.3, 0.9, 0.48], [0, 0.78, 0.64], [0.3, 0.9, 0.48], [0.28, 1.06, 0.16]);
          path(gold, 0.032, [-0.3, 1.04, 0.18], [-0.32, 0.87, 0.5], [0, 0.75, 0.67], [0.32, 0.87, 0.5], [0.3, 1.04, 0.18]);
          ring(gold, [0, 0.74, 0.69], 0.1, 0.022);
          jewel([0, 0.74, 0.71], 0.085, ruby);
          for (const s of sides) {
            for (let j = 0; j < 4; j++) {
              ball(j % 2 ? '#125c49' : '#4fd6ac', [s * 0.34, 0.86 - j * 0.03, 0.18 - j * 0.18], [0.024, 0.064, 0.056]);
            }
            point(gold, [s * 0.38, 0.72, 0.18], [0.072, 0.16, 0.072]);
            ball(ruby, [s * 0.38, 0.85, 0.18], [0.056, 0.056, 0.048]);
          }
        } else {
          ball('#a81f1a', [0, 0.92, -0.06], [0.36, 0.15, 0.4]);
          ring(gold, [0, 0.96, -0.06], 0.33, 0.034, true);
          path(gold, 0.034, [-0.28, 0.98, 0.18], [0, 0.76, 0.62], [0.28, 0.98, 0.18]);
          jewel([0, 0.76, 0.66], 0.078, '#ffda5c');
        }
        // Flowing 9-wave blazing tapered flame-ribbon mane
        for (let i = 0; i < 9; i++) {
          const z0 = 0.42 - i * 0.072;
          const y0 = 1.44 - i * 0.068;
          const sideOff = i % 2 === 0 ? 0.045 : -0.045;
          taper(
            i % 3 === 0 ? crest : mane,
            0.078 - i * 0.004,
            0.008,
            [
              [0, y0, z0],
              [sideOff * 1.4, y0 + 0.18, z0 - 0.16],
              [sideOff * 2.4, y0 + 0.06, z0 - 0.42],
            ],
            0.38,
          );
        }
        // Noble sculpted dragon-horse / qilin head
        set(face);
        ball(coat, [0, 0.08, 0.12], [0.27, 0.25, 0.34]);
        // Sleek tapered muzzle + sculpted nostrils
        link(coatLit, [0, 0.01, 0.24], [0, -0.08, 0.68], 0.2, 0.11);
        ball(coatLit, [0, -0.08, 0.69], [0.115, 0.095, 0.095]);
        ball(dark, [0, -0.06, 0.76], [0.085, 0.052, 0.045]);
        for (const s of sides) {
          link(coat, [s * 0.16, 0.25, -0.02], [s * 0.28, 0.58, -0.14], 0.088, 0.012);
          link(crest, [s * 0.18, 0.26, 0.03], [s * 0.27, 0.52, -0.08], 0.038, 0.008);
          // Bold angled heroic brows framing smaller regal eyes
          taper(crest, 0.034, 0.01, [[s * 0.06, 0.19, 0.39], [s * 0.2, 0.24, 0.34], [s * 0.31, 0.19, 0.2]], 0.55);
        }
        drawFierceEye(0.19, 0.1, 0.39, 0.064, 0.048, qilin ? '#5cf2d6' : '#ffd447');
        set(face);
        if (qilin) {
          // Graceful tapered S-curve golden Qilin horn ending in sharp celestial tip
          taper(gold, 0.072, 0.006, [
            [0, 0.26, 0.14],
            [0, 0.56, 0.06],
            [0, 0.86, 0.15],
            [0, 1.14, -0.02],
          ]);
          taper(crest, 0.032, 0.005, [
            [0, 0.32, 0.16],
            [0, 0.64, 0.12],
            [0, 1.06, 0.02],
          ]);
          jewel([0, 0.28, 0.28], 0.056, ruby);
          // Tapered branching dragon antlers, silky S-whiskers & swept cheek flame mane
          for (const s of sides) {
            taper('#e3a730', 0.044, 0.005, [[s * 0.15, 0.26, 0.02], [s * 0.36, 0.5, -0.14], [s * 0.48, 0.76, -0.24]]);
            taper(crest, 0.028, 0.005, [[s * 0.29, 0.44, -0.09], [s * 0.44, 0.66, 0.06]]);
            taper(crest, 0.022, 0.004, [[s * 0.13, -0.05, 0.56], [s * 0.36, -0.02, 0.62], [s * 0.48, -0.14, 0.48], [s * 0.54, -0.04, 0.28]]);
            taper(mane, 0.068, 0.008, [[s * 0.22, 0.08, -0.04], [s * 0.4, -0.06, -0.14], [s * 0.32, -0.28, -0.28]], 0.4);
          }
          taper(crest, 0.058, 0.008, [[0, -0.15, 0.52], [0, -0.34, 0.44], [0, -0.48, 0.3]], 0.45);
        } else {
          taper(crest, 0.068, 0.006, [[0, 0.24, 0.2], [0, 0.48, 0.12], [0, 0.68, -0.08]], 0.4);
          taper(mane, 0.05, 0.006, [[0, 0.22, 0.14], [0, 0.42, -0.02], [0, 0.54, -0.24]], 0.4);
        }
        // 4 muscular legs with rounded shoulder/thigh blends, tapered cloud ankle flames & sculpted hooves
        arms.forEach((a, i) => {
          const s = sides[i % 2];
          const front = i < 2;
          set(a);
          a.position.set(s * 0.24, 0.68, front ? 0.34 : -0.4);
          ball(coat, [0, 0.02, 0], [0.145, 0.18, 0.155]);
          link(coat, [0, 0.02, 0], [0, -0.54, 0.04], 0.115, 0.068);
          ring(gold, [0, -0.44, 0.04], 0.082, 0.022, true);
          taper(mane, 0.052, 0.006, [[0, -0.3, -0.03], [0, -0.44, -0.14], [0, -0.52, -0.26]], 0.42);
          ball(qilin ? gold : dark, [0, -0.58, 0.085], [0.095, 0.075, 0.125]);
        });
        // Billowing multi-layered tapered flame tail fan
        set(tails[0]);
        tails[0].position.set(0, 0.82, -0.66);
        for (let i = -2; i <= 2; i++) {
          taper(
            i === 0 ? crest : Math.abs(i) === 1 ? mane : coatLit,
            0.088 - Math.abs(i) * 0.01,
            0.008,
            [
              [i * 0.035, 0, 0],
              [i * 0.16, 0.22 + (2 - Math.abs(i)) * 0.06, -0.28],
              [i * 0.26, -0.14 - (2 - Math.abs(i)) * 0.08, -0.62],
            ],
            0.36,
          );
        }
        return;
      }

      if (buffalo) {
        // TRÂU VÀNG HỒ TÂY (tapered crescent horns!):
        // Sừng cong lưỡi liềm vuốt nhọn mượt mà (bỏ ống chữ U cụt đầu!),
        // vòng cổ lụa đỏ-vàng rõ nét ôm ngực + chuông đồng uy nghi!
        const golden = '#e0a224';
        const darkGold = '#a86e14';
        const ivoryHorn = '#f5e2b0';
        const bronze = '#52402a';
        set(torso);
        // High visible crimson-gold silk collar + ornate bronze West Lake bell
        path('#b82424', 0.062, [-0.42, 1.06, 0.26], [-0.36, 0.92, 0.56], [0, 0.84, 0.7], [0.36, 0.92, 0.56], [0.42, 1.06, 0.26]);
        path(gold, 0.03, [-0.44, 1.03, 0.28], [-0.37, 0.89, 0.58], [0, 0.81, 0.72], [0.37, 0.89, 0.58], [0.44, 1.03, 0.28]);
        link('#b82424', [0, 0.82, 0.69], [0, 0.7, 0.7], 0.042, 0.04);
        band(bronze, 0.58, 0.115, 0.175, 0.24, 1, 0, 0.7);
        ring(gold, [0, 0.46, 0.7], 0.175, 0.022, true);
        ball(gold, [0, 0.48, 0.7], [0.055, 0.055, 0.055]);
        // Broad heroic golden buffalo head & graceful tapered crescent horns
        set(face);
        ball(golden, [0, 0.05, 0.12], [0.39, 0.33, 0.42]);
        ball('#c98718', [0, -0.09, 0.46], [0.32, 0.2, 0.26]);
        ball('#52351a', [0, -0.08, 0.69], [0.23, 0.125, 0.11]);
        for (const [cx, cy, cz, cr] of [[0, 0.34, 0.16, 0.1], [-0.11, 0.32, 0.13, 0.08], [0.11, 0.32, 0.13, 0.08]] as const) {
          ball(darkGold, [cx, cy, cz], [cr, cr * 0.9, cr]);
        }
        for (const s of sides) {
          ball('#8a5810', [s * 0.12, -0.08, 0.77], [0.045, 0.036, 0.02]);
          // Smooth tapered crescent horn — thick bronze collar base curving gracefully to sharp ivory tip!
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
          taper(darkGold, 0.034, 0.01, [[s * 0.14, 0.19, 0.4], [s * 0.26, 0.23, 0.36], [s * 0.36, 0.17, 0.28]], 0.6);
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
        taper('#ffe278', 0.075, 0.01, [[0.06, -0.46, -0.33], [0.03, -0.68, -0.4]], 0.6);
        return;
      }

      if (carp) {
        // CÁ CHÉP HÓA RỒNG — graceful ascending golden dragon-carp with tapered silk fins & antlers
        const golden = '#f2a81d';
        const coral = '#ff6b24';
        const fin = '#ffe582';
        set(torso);
        // Flowing ribbon dorsal crest fin with tapered dragon spines
        taper(coral, 0.068, 0.016, [[0, 1.38, 0.42], [0, 1.62, 0.08], [0, 1.56, -0.36], [0, 1.24, -0.74]], 0.34);
        for (let i = 0; i < 6; i++) {
          taper(i % 2 ? fin : coral, 0.048, 0.006, [
            [0, 1.32, 0.36 - i * 0.19],
            [0, 1.62 + (i % 2) * 0.06, 0.22 - i * 0.2],
            [0, 1.7 + (i % 2) * 0.06, 0.08 - i * 0.21],
          ], 0.36);
        }
        // Broad sweeping multi-ray tapered silk pectoral fins
        for (let i = 0; i < 2; i++) {
          const s = sides[i];
          set(arms[i]);
          arms[i].position.set(s * 0.42, 0.96, 0.18);
          for (let j = 0; j < 4; j++) {
            taper(j % 2 ? fin : coral, 0.062 - j * 0.006, 0.006, [
              [0, 0, 0],
              [s * (0.34 + j * 0.08), -0.04 - j * 0.05, -0.06 - j * 0.12],
              [s * (0.68 + j * 0.06), -0.14 - j * 0.08, -0.28 - j * 0.16],
            ], 0.34);
          }
        }
        set(face);
        ball(golden, [0, 0.04, 0.12], [0.35, 0.29, 0.34]);
        ball('#ffd66b', [0, -0.08, 0.24], [0.27, 0.17, 0.24]);
        link('#c26812', [0, -0.1, 0.28], [0, -0.13, 0.48], 0.2, 0.12);
        ball('#451218', [0, -0.13, 0.51], [0.14, 0.072, 0.06]);
        for (const s of sides) {
          // Silky tapered S-curved dragon whiskers
          taper(fin, 0.03, 0.004, [[s * 0.17, -0.07, 0.4], [s * 0.5, 0.02, 0.54], [s * 0.66, -0.24, 0.42], [s * 0.52, -0.52, 0.2]]);
          // Graceful tapered branching golden dragon antlers
          taper(gold, 0.052, 0.005, [[s * 0.16, 0.26, -0.02], [s * 0.34, 0.54, -0.2], [s * 0.46, 0.82, -0.34]]);
          taper(fin, 0.03, 0.004, [[s * 0.28, 0.46, -0.12], [s * 0.48, 0.66, 0.02]]);
        }
        drawFierceEye(0.27, 0.1, 0.26, 0.086, 0.082, '#14e0cc');
        set(face);
        // Grand billowing multi-lobe tapered veil tail fin
        set(tails[0]);
        tails[0].position.set(0, 0.96, -0.94);
        for (let j = -2; j <= 2; j++) {
          taper(j === 0 ? coral : fin, 0.076 - Math.abs(j) * 0.008, 0.008, [
            [0, 0, 0],
            [j * 0.12, j * 0.16, -0.34],
            [j * 0.26, j * 0.3, -0.84],
          ], 0.3);
        }
        return;
      }

      if (bird || lac) {
        // CHIM LẠC (Đông Sơn) & CHIM THẦN ĂN KHẾ (phượng lục túi ba gang) — tạo hình riêng biệt!
        // Chân có móng vuốt 3 ngón rõ nét, cánh lông vũ vót nhọn nhiều tầng,
        // Chim Thần có túi ba gang thắt cổ dây đỏ + đồng tiền vàng + mào đôi phượng hoàng!
        const primary = lac ? '#a87220' : '#1f7a58';
        const trim = lac ? '#ffd248' : '#f5be38';
        const accent = lac ? '#fff099' : '#42c98e';
        const darkTip = lac ? '#4a3010' : '#0f3b2c';
        set(torso);
        if (lac) {
          jewel([0, 1.12, 0.34], 0.145, '#ff7b24');
          ring(trim, [0, 1.12, 0.31], 0.175, 0.024);
          for (const s of sides) ball(primary, [s * 0.28, 1.18, 0.06], [0.23, 0.17, 0.26]);
        } else {
          // Cinched drawstring "túi ba gang" treasure pouch (flared neck + crimson tie + bulging base + gold coin!)
          link(trim, [-0.14, 0.96, 0.12], [0, 0.72, 0.18], 0.022, 0.022);
          link(trim, [0.14, 0.96, 0.12], [0, 0.72, 0.18], 0.022, 0.022);
          band('#e6a924', 0.66, 0.08, 0.14, 0.09, 1, 0, 0.18);
          ring(ruby, [0, 0.66, 0.18], 0.095, 0.022, true);
          ball('#d49420', [0, 0.52, 0.18], [0.23, 0.19, 0.18]);
          ball('#ffe178', [0, 0.52, 0.34], [0.068, 0.068, 0.02]);
          ball('#8a5810', [0, 0.52, 0.36], [0.022, 0.022, 0.015]);
        }
        // Multi-layered arched feathered wings with sharp tapered feather tips
        for (let i = 0; i < 2; i++) {
          const s = sides[i];
          set(arms[i]);
          arms[i].position.set(s * 0.34, 1.2, 0.06);
          taper(trim, 0.056, 0.018, [[0, 0.04, 0.08], [s * 0.58, 0.26, 0.04], [s * 1.22, 0.34, -0.16]]);
          for (let j = 0; j < 7; j++) {
            const f = j / 6;
            taper(
              j >= 5 ? darkTip : j % 2 === 0 ? primary : accent,
              0.09 - f * 0.02,
              0.008,
              [
                [s * (0.16 + f * 0.92), 0.08 + f * 0.22, 0.02 - f * 0.14],
                [s * (0.28 + f * 0.98), 0.06 + f * 0.2, -0.28 - f * 0.16],
                [s * (0.36 + f * 1.04), -0.02 + f * 0.14, -0.68 - f * 0.18],
              ],
              0.3,
            );
          }
          for (let j = 0; j < 4; j++) {
            taper(j % 2 ? trim : primary, 0.078, 0.014, [
              [s * (0.1 + j * 0.2), 0.12 + j * 0.05, 0.06],
              [s * (0.16 + j * 0.24), 0.11 + j * 0.04, -0.26],
            ], 0.32);
          }
        }
        set(face);
        ball(primary, [0, 0.06, 0.08], [0.24, 0.22, 0.27]);
        // Distinct beak & crown crest silhouettes for Chim Lạc vs Chim Thần Ăn Khế
        if (lac) {
          // Long graceful Dong Son bronze-gold crane beak + sweeping layered crest plumes
          taper(trim, 0.072, 0.008, [[0, 0.01, 0.22], [0, -0.02, 0.62], [0, -0.06, 1.0]]);
          for (let j = 0; j < 3; j++) {
            taper(j === 1 ? accent : trim, 0.044 - j * 0.006, 0.006, [
              [0, 0.2, 0.04],
              [0, 0.52 + j * 0.06, -0.24 - j * 0.12],
              [0, 0.44 + j * 0.12, -0.78 - j * 0.16],
            ], 0.36);
          }
        } else {
          // Shorter hooked phoenix/raptor beak + twin swept golden-jade crown tufts
          taper(trim, 0.082, 0.01, [[0, 0.02, 0.22], [0, -0.01, 0.42], [0, -0.14, 0.56]]);
          for (const s of sides) {
            taper(accent, 0.046, 0.006, [[s * 0.07, 0.2, 0.08], [s * 0.18, 0.46, -0.16], [s * 0.24, 0.52, -0.46]], 0.36);
            taper(trim, 0.032, 0.005, [[s * 0.06, 0.22, 0.12], [s * 0.15, 0.4, -0.04], [s * 0.2, 0.36, -0.28]], 0.36);
          }
        }
        drawFierceEye(0.18, 0.08, 0.24, 0.064, 0.06, '#ffe568');
        set(face);
        // Dramatic arched streaming tapered tail plumes
        set(tails[0]);
        tails[0].position.set(0, 1.16, -0.9);
        for (let j = -2; j <= 2; j++) {
          taper(
            j === 0 ? accent : Math.abs(j) === 1 ? trim : primary,
            0.064 - Math.abs(j) * 0.006,
            0.006,
            [
              [j * 0.06, 0, 0],
              [j * 0.22, 0.1 + (2 - Math.abs(j)) * 0.07, -0.44],
              [j * 0.38, -0.24, -1.02],
            ],
            0.32,
          );
        }
        // Sculpted legs with 3-toed bronze/gold talons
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

      // GÀ CHÍN CỰA & BẠCH KÊ TINH (tapered plumage & curved claw spurs!):
      // Ngực vươn kiêu hãnh, cánh xếp lớp lông vuốt nhọn, mào 5 thùy liền mạch,
      // 9 cựa cong ngà-vàng sắc bén (`ga_chin_cua`), đuôi lưỡi liềm rực rỡ nhiều tầng!
      const white = whiteRooster;
      const bodyCol = white ? '#f2efe6' : '#1b6b64';
      const neckCol = white ? '#fffaf0' : '#de5b26';
      const combCol = '#d92222';
      set(torso);
      for (let i = -3; i <= 3; i++) {
        taper(white ? '#fff6de' : i % 2 ? '#e67c2c' : '#ffcf48', 0.062, 0.008, [
          [i * 0.08, 1.18, 0.18],
          [i * 0.13, 0.96, 0.34 - Math.abs(i) * 0.04],
        ], 0.36);
      }
      // Sculpted layered folded wings with tapered overlapping feathers
      for (let i = 0; i < 2; i++) {
        const s = sides[i];
        set(arms[i]);
        arms[i].position.set(s * 0.34, 0.88, 0.04);
        ball(white ? '#eae4d4' : '#c93022', [s * 0.08, -0.05, -0.05], [0.125, 0.22, 0.36], s * 0.18);
        for (let j = 0; j < 5; j++) {
          taper(white ? '#f5cf6e' : j % 2 ? '#29a8a0' : gold, 0.068 - j * 0.006, 0.008, [
            [s * 0.1, -0.02 - j * 0.045, -0.06 - j * 0.06],
            [s * 0.16, -0.09 - j * 0.055, -0.26 - j * 0.08],
            [s * 0.19, -0.18 - j * 0.06, -0.48 - j * 0.1],
          ], 0.32);
        }
      }
      set(face);
      ball(neckCol, [0, 0.02, 0.04], [0.22, 0.22, 0.24]);
      taper(gold, 0.072, 0.008, [[0, 0.01, 0.22], [0, -0.02, 0.42], [0, -0.08, 0.56]]);
      // Continuous scalloped 5-lobe royal crimson comb
      taper(combCol, 0.068, 0.036, [[0, 0.2, 0.22], [0, 0.32, 0.1], [0, 0.34, -0.06], [0, 0.24, -0.2]], 0.45);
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
            taper(ivory, 0.03, 0.004, [
              [0, sy, -0.02],
              [s * 0.09, sy + 0.02, -0.11],
              [s * 0.15, sy + 0.09, -0.2],
            ]);
          }
        }
      }
      // Voluminous arching multi-tiered tapered sickle tail fan
      set(tails[0]);
      tails[0].position.set(0, 0.72, -0.34);
      const tailPalette = white ? ['#fffdf5', '#f5e1a4', '#e8d8ba'] : ['#147d78', '#e64c24', '#ffd048', '#2957a8', '#29a85c'];
      for (let j = -3; j <= 3; j++) {
        taper(
          tailPalette[Math.abs(j + 3) % tailPalette.length],
          0.072 - Math.abs(j) * 0.004,
          0.006,
          [
            [j * 0.045, 0, 0],
            [j * 0.12, 0.7 + (3 - Math.abs(j)) * 0.09, -0.36],
            [j * 0.2, 0.44 + (3 - Math.abs(j)) * 0.07, -0.86],
            [j * 0.24, -0.2, -1.04],
          ],
          0.28,
        );
      }
      void bodyCol;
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
