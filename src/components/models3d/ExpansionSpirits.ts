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
 * Uses the same Toon single-draw-call GPU shader and Wild.ts connected skin mesh as the original 7 spirits.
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
    face.position.set(0, 1.18, 0.34);
    face.scale.setScalar(0.96);
  } else if (horse) {
    face.position.set(0, 1.16, 0.66);
    face.scale.setScalar(0.72);
  } else if (qilin) {
    face.position.set(0, 1.24, 0.68);
    face.scale.setScalar(0.78);
  } else if (buffalo) {
    face.position.set(0, 1.12, 0.72);
    face.scale.setScalar(0.92);
  } else if (carp) {
    face.position.set(0, 0.98, 0.66);
    face.scale.setScalar(0.95);
  } else if (bird) {
    face.position.set(0, 1.2, 0.64);
    face.scale.setScalar(0.82);
  } else if (lac) {
    face.position.set(0, 1.36, 0.74);
    face.scale.setScalar(0.78);
  } else {
    face.position.set(0, whiteRooster ? 1.44 : 1.34, 0.34);
    face.scale.setScalar(0.76);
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

      if (cake) {
        // SQUARE GREEN BÁNH CHƯNG (left) + ROUND IVORY BÁNH GIẦY (right) dual mascots!
        set(torso);
        const greenLeaf = '#458e2f';
        const lightLeaf = '#63ad3c';
        const rope = '#e4c97d';
        add(new T.BoxGeometry(0.92, 0.92, 0.72), greenLeaf, [-0.34, 0.76, 0]);
        add(new T.BoxGeometry(0.96, 0.08, 0.76), lightLeaf, [-0.34, 1.22, 0]);
        // Crossed bamboo tie ribbons
        add(new T.BoxGeometry(0.98, 0.09, 0.78), rope, [-0.34, 0.78, 0]);
        add(new T.BoxGeometry(0.09, 0.98, 0.78), rope, [-0.34, 0.78, 0]);
        // Little smiling face on Bánh Chưng
        set(face);
        drawCuteEyes(0.18, 0.08, 0.02, 0.092);
        for (const s of sides) ball('#ee6b5b', [s * 0.28, -0.05, -0.02], [0.09, 0.05, 0.03]);
        ball('#5c1f24', [0, -0.07, 0.0], [0.11, 0.08, 0.04]);
        // Round Ivory Bánh Giầy mascot hopping beside it with clean spacing!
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
        // Little arms/legs for Bánh Chưng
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
        // GOLDEN STORM TOAD in teal-jade brocade robe holding a bronze temple bell!
        set(torso);
        // Teal-jade robe folds + crimson sash collar lowered cleanly below chin
        band('#125c54', 0.54, 0.58, 0.74, 0.62, 0.9);
        band('#c42d26', 0.82, 0.5, 0.58, 0.14, 0.92);
        path('#d93828', 0.065, [-0.36, 0.84, 0.38], [0, 0.52, 0.6], [0.36, 0.84, 0.38]);
        path(gold, 0.04, [-0.42, 0.82, 0.4], [0, 0.46, 0.63], [0.42, 0.82, 0.4]);
        // Golden toad throat pouch
        ball('#e0a630', [0, 0.82, 0.3], [0.34, 0.2, 0.24]);
        set(face);
        ball('#d69828', [0, 0.0, 0.14], [0.44, 0.28, 0.42]);
        ball('#f0c252', [0, 0.06, 0.22], [0.38, 0.2, 0.36]);
        for (const s of sides) {
          // Raised toad eye bumps
          ball('#b87c18', [s * 0.24, 0.22, 0.22], [0.16, 0.13, 0.15]);
          set(gaze);
          ball(dark, [s * 0.24, 0.22, 0.35], [0.09, 0.078, 0.045]);
          ball('#ffd452', [s * 0.24, 0.22, 0.37], [0.068, 0.056, 0.032]);
          ball(dark, [s * 0.24, 0.22, 0.39], [0.048, 0.022, 0.018]);
          ball('#fffce0', [s * 0.22, 0.25, 0.405], [0.018, 0.018, 0.01]);
          set(face);
          ball('#9c6314', [s * 0.08, 0.04, 0.52], [0.026, 0.018, 0.018]);
        }
        // Wide dignified toad smile
        path('#6e3f0d', 0.022, [-0.28, -0.04, 0.46], [0, -0.08, 0.56], [0.28, -0.04, 0.46]);
        // Bumpy golden crown dots
        for (let i = -2; i <= 2; i++) ball('#f7cf68', [i * 0.12, 0.26, 0.04 - Math.abs(i) * 0.04], [0.06, 0.05, 0.06]);
        // Robed arms — raised paw firmly grips bronze rain bell handle (no gap!)
        set(arms[0]);
        arms[0].position.set(-0.54, 0.8, 0.2);
        link('#145e54', [0, 0, 0], [-0.26, 0.24, 0.22], 0.16, 0.18);
        ball('#d69828', [-0.28, 0.28, 0.26], [0.15, 0.13, 0.15]);
        // Solid bronze-gold handle grip seated deep inside fist (zero gap)
        link('#8f6a32', [-0.28, 0.36, 0.26], [-0.28, 0.02, 0.26], 0.085, 0.095);
        ring(gold, [-0.28, 0.21, 0.26], 0.095, 0.026, true);
        ring(gold, [-0.28, 0.11, 0.26], 0.105, 0.024, true);
        band('#6b5230', -0.04, 0.125, 0.19, 0.24, 1, -0.28, 0.26);
        ring(gold, [-0.28, -0.16, 0.26], 0.185, 0.025, true);
        link(ruby, [-0.28, -0.17, 0.26], [-0.28, -0.36, 0.26], 0.042, 0.016);
        set(arms[1]);
        arms[1].position.set(0.54, 0.8, 0.2);
        link('#145e54', [0, 0, 0], [0.28, -0.18, 0.26], 0.17, 0.14);
        ball('#d69828', [0.3, -0.22, 0.3], [0.14, 0.1, 0.15]);
        // Seated webbed toad feet
        for (let i = 2; i < 4; i++) {
          const s = sides[i % 2];
          set(arms[i]);
          arms[i].position.set(s * 0.44, 0.26, 0.2);
          ball('#d69828', [0, -0.1, 0.14], [0.18, 0.09, 0.26]);
        }
        return;
      }

      if (nghe) {
        // MOSSY CARVED STONE NGHÊ LION-DOG guardian resting paw on a prominent carved stone orb!
        const stone = '#7d8572';
        const darkStone = '#515b4a';
        const moss = '#558732';
        set(torso);
        // Curly stone mane framing chest + prominent wrap-around bronze collar
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          ball(i % 2 ? stone : '#9aa38a', [Math.sin(a) * 0.46, 0.96 + Math.cos(a) * 0.26, 0.18], [0.18, 0.18, 0.17]);
        }
        ring('#c9942a', [0, 0.84, 0.12], 0.48, 0.062, true);
        jewel([0, 0.72, 0.64], 0.115, ruby);
        // Visible mossy green stone patches on front shoulders, chest & back
        ball(moss, [-0.36, 0.68, 0.32], [0.16, 0.11, 0.14]);
        ball(moss, [0.32, 0.62, 0.28], [0.15, 0.09, 0.13]);
        ball(moss, [-0.26, 0.72, -0.28], [0.22, 0.12, 0.2]);
        ball(moss, [0.28, 0.56, -0.34], [0.18, 0.1, 0.18]);
        // Sculpted lion-dog head with curly stone brows & jaw
        set(face);
        ball(stone, [0, 0.06, 0.12], [0.42, 0.36, 0.38]);
        ball('#99a087', [0, -0.06, 0.42], [0.34, 0.18, 0.22]);
        ball(darkStone, [0, 0.02, 0.58], [0.13, 0.08, 0.08]);
        // Curly mane crest on head
        for (let i = -2; i <= 2; i++) ball(i % 2 ? stone : '#a8b096', [i * 0.16, 0.38 - Math.abs(i) * 0.04, 0.08], [0.14, 0.14, 0.14]);
        for (const s of sides) {
          ball('#8a927a', [s * 0.42, 0.18, 0.06], [0.14, 0.18, 0.12]);
          set(gaze);
          ball(dark, [s * 0.19, 0.12, 0.44], [0.1, 0.085, 0.05]);
          ball('#ffd452', [s * 0.19, 0.12, 0.47], [0.065, 0.055, 0.03]);
          ball(dark, [s * 0.19, 0.12, 0.49], [0.032, 0.045, 0.02]);
          set(face);
          link(darkStone, [s * 0.08, 0.24, 0.46], [s * 0.34, 0.29, 0.36], 0.04, 0.03);
        }
        set(jaw);
        jaw.position.set(0, -0.18, 0.38);
        ball('#382924', [0, -0.02, 0.04], [0.24, 0.09, 0.1]);
        for (const s of sides) link(ivory, [s * 0.16, 0.04, 0.12], [s * 0.16, -0.06, 0.12], 0.035, 0);
        // 4 chunky stone paws — front-right paw rests cleanly atop a visible carved stone orb!
        arms.forEach((a, i) => {
          const s = sides[i % 2];
          set(a);
          a.position.set(s * 0.36, 0.56, i < 2 ? 0.3 : -0.34);
          link(stone, [0, 0, 0], [0, i === 1 ? -0.22 : -0.44, i === 1 ? 0.24 : 0.04], 0.17, 0.145);
          ball(darkStone, [0, i === 1 ? -0.24 : -0.48, i === 1 ? 0.34 : 0.12], [0.18, 0.1, 0.22]);
          ring(gold, [0, i === 1 ? -0.18 : -0.36, i === 1 ? 0.18 : 0.04], 0.145, 0.024, true);
          if (i === 0) ball(moss, [0, -0.28, 0.12], [0.13, 0.08, 0.11]);
          if (i === 1) {
            ball('#636b58', [0.0, -0.41, 0.36], [0.21, 0.21, 0.21]);
            ring('#a8b096', [0.0, -0.41, 0.36], 0.215, 0.024);
          }
        });
        // Curly flame-plume stone tail
        set(tails[0]);
        tails[0].position.set(0, 0.56, -0.58);
        for (let j = 0; j < 4; j++) ball(j % 2 ? stone : '#a8b096', [0, j * 0.22, -0.18 - j * 0.08], [0.22 - j * 0.02, 0.22, 0.22]);
        return;
      }

      if (horse || qilin) {
        // SOLO FIERY 9-MANE HORSE (horse) OR EMERALD-JADE & GOLD QILIN (qilin) — NO RIDER!
        const coat = qilin ? '#166e56' : '#851b1b';
        const belly = qilin ? '#3ba882' : '#b83226';
        const mane = qilin ? '#ffa826' : '#ff3d14';
        const crest = qilin ? '#ffe066' : '#ffcc38';
        set(torso);
        if (qilin) {
          // Ornate crimson-gold chest harness & tassels prominently visible from front!
          ring(gold, [0, 0.9, 0.32], 0.43, 0.056);
          ring('#b82424', [0, 0.88, 0.36], 0.38, 0.045);
          jewel([0, 0.72, 0.68], 0.095, ruby);
          band('#b82424', 0.96, 0.34, 0.36, 0.18, 1.35, 0, -0.05);
          for (const s of sides) {
            point(gold, [s * 0.38, 0.72, 0.18], [0.08, 0.18, 0.08]);
            ball(ruby, [s * 0.38, 0.86, 0.18], [0.06, 0.06, 0.05]);
          }
        } else {
          // Crimson & gold war saddle pad (solo horse, no rider!)
          ball('#9c201a', [0, 0.92, -0.08], [0.36, 0.14, 0.38]);
          ring(gold, [0, 0.96, -0.08], 0.32, 0.035, true);
        }
        // 9 blazing mane plumes tucked close along the arched neck ridge!
        for (let i = 0; i < 9; i++) {
          link(
            i % 2 ? mane : crest,
            [0, 1.42 - i * 0.075, 0.42 - i * 0.06],
            [0, 1.62 - i * 0.082, 0.14 - i * 0.062],
            0.115,
            0.015,
          );
        }
        // Head, sleek sculpted snout, ears & horns
        set(face);
        ball(coat, [0, 0.06, 0.12], [0.27, 0.27, 0.36]);
        // Sleeker tapered dragon-horse muzzle
        link(belly, [0, -0.02, 0.28], [0, -0.1, 0.68], 0.22, 0.125);
        ball(dark, [0, -0.08, 0.71], [0.11, 0.07, 0.065]);
        for (const s of sides) {
          link(coat, [s * 0.18, 0.26, -0.04], [s * 0.3, 0.62, -0.14], 0.1, 0.015);
          point(crest, [s * 0.22, 0.42, 0.04], [0.06, 0.18, 0.05]);
          set(gaze);
          ball(dark, [s * 0.2, 0.1, 0.38], [0.085, 0.065, 0.045]);
          ball('#ffd447', [s * 0.2, 0.1, 0.41], [0.058, 0.045, 0.03]);
          ball('#fffce0', [s * 0.18, 0.12, 0.43], [0.018, 0.018, 0.01]);
          set(face);
        }
        if (qilin) {
          // Single spiraling golden Qilin horn + small branching antlers + layered chin tufts!
          link(gold, [0, 0.28, 0.18], [0, 1.12, 0.42], 0.11, 0.01);
          for (let j = 0; j < 4; j++) ring('#ffe88a', [0, 0.42 + j * 0.16, 0.22 + j * 0.045], 0.095 - j * 0.016, 0.018, true);
          for (const s of sides) {
            link('#d99d2b', [s * 0.18, 0.28, 0.02], [s * 0.44, 0.64, -0.18], 0.045, 0.015);
            link('#ffd45c', [s * 0.32, 0.48, -0.08], [s * 0.42, 0.72, 0.04], 0.032, 0.01);
            path(crest, 0.022, [s * 0.12, -0.06, 0.56], [s * 0.34, -0.02, 0.62], [s * 0.44, -0.14, 0.52]);
          }
          // Layered golden chin mane tufts
          point(mane, [0, -0.26, 0.48], [0.1, 0.2, 0.09]);
          point(crest, [-0.07, -0.29, 0.42], [0.07, 0.18, 0.07]);
          point(crest, [0.07, -0.29, 0.42], [0.07, 0.18, 0.07]);
        }
        // 4 legs with golden ankle flames/hooves
        arms.forEach((a, i) => {
          const s = sides[i % 2];
          set(a);
          a.position.set(s * 0.23, 0.66, i < 2 ? 0.32 : -0.42);
          link(coat, [0, 0, 0], [0, -0.56, 0.04], 0.11, 0.07);
          ball(gold, [0, -0.46, 0.04], [0.095, 0.045, 0.095]);
          point(mane, [0, -0.38, -0.06], [0.08, 0.18, 0.12]);
          ball(dark, [0, -0.57, 0.09], [0.1, 0.09, 0.13]);
        });
        // Sweeping fiery/golden tail
        set(tails[0]);
        tails[0].position.set(0, 0.78, -0.68);
        for (let i = 0; i < 5; i++) {
          link(i % 2 ? mane : crest, [0, 0, 0], [(i - 2) * 0.08, -0.42 - (i % 2) * 0.14, -0.46], 0.12, 0.018);
        }
        return;
      }

      if (buffalo) {
        // MASSIVE GOLDEN WEST LAKE BUFFALO with tapered curved ribbed horns & lifted temple bell!
        const golden = '#d99a1e';
        const darkGold = '#9e6810';
        const bronze = '#52402a';
        const rib = '#856942';
        set(torso);
        // Braided crimson cord + lifted bronze temple bell clear of pedestal!
        ring('#b82424', [0, 0.84, 0.38], 0.42, 0.05);
        link('#b82424', [0, 0.72, 0.62], [0, 0.64, 0.64], 0.04, 0.04);
        band(bronze, 0.52, 0.11, 0.17, 0.25, 1, 0, 0.64);
        ring(gold, [0, 0.4, 0.64], 0.17, 0.02, true);
        for (const s of sides) point(ruby, [s * 0.22, 0.68, 0.58], [0.055, 0.14, 0.05]);
        // Broad sturdy buffalo head & tapered curved ribbed horns
        set(face);
        ball(golden, [0, 0.04, 0.12], [0.38, 0.32, 0.42]);
        ball('#c48418', [0, -0.1, 0.46], [0.32, 0.2, 0.26]);
        ball('#452c16', [0, -0.08, 0.68], [0.24, 0.13, 0.12]);
        for (const s of sides) {
          ball('#8a5810', [s * 0.12, -0.08, 0.77], [0.045, 0.036, 0.02]);
          // Tapered curved segmented ribbed horns ending in sharp points!
          const pts: Array<[number, number, number]> = [
            [s * 0.28, 0.22, 0.04],
            [s * 0.54, 0.24, -0.04],
            [s * 0.78, 0.38, -0.1],
            [s * 0.88, 0.64, -0.1],
            [s * 0.76, 0.86, -0.04],
            [s * 0.52, 0.96, 0.04],
          ];
          const rads = [0.115, 0.098, 0.082, 0.064, 0.044, 0.012];
          for (let h = 0; h < pts.length - 1; h++) {
            link(h % 2 ? rib : bronze, pts[h], pts[h + 1], rads[h], rads[h + 1]);
          }
          // Ears
          ball(darkGold, [s * 0.48, 0.1, -0.02], [0.2, 0.09, 0.11], -s * 0.25);
          set(gaze);
          ball(dark, [s * 0.24, 0.08, 0.4], [0.08, 0.068, 0.04]);
          ball('#ffe178', [s * 0.24, 0.08, 0.43], [0.052, 0.045, 0.025]);
          set(face);
        }
        // Sturdy golden hooves & legs
        arms.forEach((a, i) => {
          const s = sides[i % 2];
          set(a);
          a.position.set(s * 0.34, 0.64, i < 2 ? 0.34 : -0.44);
          link(golden, [0, 0, 0], [0, -0.52, 0.04], 0.17, 0.13);
          ball('#45301c', [0, -0.54, 0.08], [0.15, 0.11, 0.19]);
        });
        // Curled golden tail with crimson tassel tuft
        set(tails[0]);
        tails[0].position.set(0, 0.74, -0.78);
        path(darkGold, 0.06, [0, 0, 0], [0.08, -0.26, -0.22], [0, -0.52, -0.28]);
        point('#ffdf78', [0, -0.56, -0.28], [0.1, 0.18, 0.1]);
        return;
      }

      if (carp) {
        // GOLDEN KOI-TO-DRAGON ascending fish with dragon whiskers, antlers & fanning fins!
        const golden = '#f0a61c';
        const fin = '#ffe278';
        set(torso);
        // Tall dorsal dragon-fin crest
        for (let i = 0; i < 6; i++) {
          point(i % 2 ? fin : '#ff7b24', [0, 1.44 + (i % 2) * 0.08, 0.36 - i * 0.22], [0.08, 0.36, 0.16], 0);
        }
        // Side pectoral koi fins
        for (let i = 0; i < 2; i++) {
          const s = sides[i];
          set(arms[i]);
          arms[i].position.set(s * 0.44, 0.96, 0.18);
          ball(fin, [s * 0.28, -0.06, -0.14], [0.42, 0.08, 0.24], s * 0.25);
        }
        set(face);
        ball(golden, [0, 0.04, 0.12], [0.34, 0.28, 0.32]);
        // Cute open koi mouth + long curving dragon whiskers!
        ball('#c26812', [0, -0.12, 0.42], [0.22, 0.14, 0.18]);
        ball('#451218', [0, -0.12, 0.5], [0.16, 0.09, 0.08]);
        for (const s of sides) {
          path(fin, 0.025, [s * 0.18, -0.06, 0.4], [s * 0.48, -0.02, 0.52], [s * 0.64, -0.24, 0.4], [s * 0.52, -0.44, 0.24]);
          // Sprouting golden dragon antlers!
          link(gold, [s * 0.18, 0.26, -0.02], [s * 0.36, 0.66, -0.26], 0.055, 0.015);
          link(gold, [s * 0.28, 0.46, -0.14], [s * 0.44, 0.56, -0.04], 0.032, 0.01);
          set(gaze);
          ball(dark, [s * 0.28, 0.1, 0.26], [0.095, 0.095, 0.05]);
          ball('#14d8c4', [s * 0.28, 0.1, 0.29], [0.072, 0.072, 0.03]);
          ball(dark, [s * 0.28, 0.1, 0.31], [0.042, 0.042, 0.02]);
          ball('#fffce0', [s * 0.26, 0.13, 0.33], [0.02, 0.02, 0.012]);
          set(face);
        }
        // Broad fanning golden tail fin
        set(tails[0]);
        tails[0].position.set(0, 0.96, -0.96);
        for (const s of sides) ball(fin, [s * 0.18, 0.1, -0.26], [0.16, 0.42, 0.32], s * 0.38);
        return;
      }

      if (bird || lac) {
        // CHIM THẦN ĂN KHẾ (emerald-gold giant bird with 3-span gold pouch) OR CHIM LẠC (Dong Son bronze sun-bird!)
        const primary = lac ? '#9c6c22' : '#247555';
        const trim = lac ? '#ffcf48' : '#f2b838';
        const accent = lac ? '#ffeb8a' : '#40b882';
        set(torso);
        if (lac) {
          // Engraved Dong Son sun-drum medallion seated flush on breast!
          jewel([0, 1.12, 0.34], 0.145, '#ff7b24');
          ring(trim, [0, 1.12, 0.31], 0.17, 0.022);
          // Feathered shoulder blends smoothing wing roots
          for (const s of sides) ball(primary, [s * 0.28, 1.18, 0.06], [0.22, 0.16, 0.26]);
        } else {
          // Hanging embroidered golden "Túi Ba Gang" pouch under chest!
          link(trim, [-0.14, 0.96, 0.12], [0, 0.66, 0.18], 0.024, 0.024);
          link(trim, [0.14, 0.96, 0.12], [0, 0.66, 0.18], 0.024, 0.024);
          ball('#c98e20', [0, 0.56, 0.18], [0.22, 0.24, 0.18]);
          band(ruby, 0.72, 0.1, 0.12, 0.08, 1, 0, 0.18);
        }
        // Wide outstretched sculpted wings!
        for (let i = 0; i < 2; i++) {
          const s = sides[i];
          set(arms[i]);
          arms[i].position.set(s * 0.36, 1.18, 0.06);
          ball(primary, [s * 0.62, 0.14, -0.04], [0.68, 0.1, 0.32], s * 0.18);
          for (let j = 0; j < 5; j++) {
            point(
              j % 2 ? trim : accent,
              [s * (0.48 + j * 0.22), 0.1 + j * 0.08, -0.22 - j * 0.04],
              [0.16, 0.42, 0.08],
              s * (1.28 + j * 0.08),
            );
          }
        }
        // Bird head, curved golden beak & iconic Dong Son crest plumes!
        set(face);
        ball(primary, [0, 0.06, 0.08], [0.24, 0.22, 0.26]);
        link(trim, [0, 0.0, 0.28], [0, -0.06, lac ? 0.88 : 0.62], 0.09, 0.01);
        for (let j = 0; j < 3; j++) {
          path(
            j === 1 ? accent : trim,
            0.036,
            [0, 0.22, 0.06],
            [0, 0.52 + j * 0.08, -0.24 - j * 0.12],
            [0, 0.44 + j * 0.12, -0.68 - j * 0.18],
          );
        }
        for (const s of sides) {
          set(gaze);
          ball(dark, [s * 0.18, 0.08, 0.24], [0.065, 0.065, 0.035]);
          ball('#ffe168', [s * 0.18, 0.08, 0.265], [0.042, 0.042, 0.02]);
          set(face);
        }
        // Long streaming bronze-gold tail plumes
        set(tails[0]);
        tails[0].position.set(0, 1.16, -0.92);
        for (let j = -2; j <= 2; j++) {
          path(
            j % 2 ? trim : primary,
            0.042,
            [j * 0.08, 0, 0],
            [j * 0.22, -0.06 + Math.abs(j) * 0.06, -0.44],
            [j * 0.34, -0.22, -0.88],
          );
        }
        // Tucked talons
        for (let i = 2; i < 4; i++) {
          const s = sides[i % 2];
          set(arms[i]);
          arms[i].position.set(s * 0.18, 0.86, -0.14);
          link(trim, [0, 0, 0], [0, -0.34, -0.16], 0.045, 0.03);
        }
        return;
      }

      // GÀ CHÍN CỰA (colorful 9-spurred rooster) & BẠCH KÊ TINH (radiant white dawn rooster spirit)
      const white = whiteRooster;
      const bodyCol = white ? '#f2efe6' : '#1b6b64';
      const neckCol = white ? '#fffaf0' : '#d65624';
      const combCol = '#d92222';
      set(torso);
      // Folded iridescent wings
      for (let i = 0; i < 2; i++) {
        const s = sides[i];
        set(arms[i]);
        arms[i].position.set(s * 0.38, 0.86, 0.04);
        ball(white ? '#eae4d4' : '#c93022', [s * 0.08, -0.08, -0.08], [0.14, 0.26, 0.42], s * 0.2);
        for (let j = 0; j < 3; j++) {
          point(white ? '#f5cf6e' : j % 2 ? '#29a8a0' : gold, [s * 0.14, -0.14, -0.28 - j * 0.12], [0.09, 0.22, 0.06], -s * 0.6);
        }
      }
      // Tall proud rooster head, scalloped red comb & wattles!
      set(face);
      ball(neckCol, [0, 0.0, 0.04], [0.22, 0.22, 0.24]);
      link(gold, [0, 0.0, 0.24], [0, -0.05, 0.54], 0.08, 0.01);
      // Scalloped red comb
      for (let j = -2; j <= 2; j++) {
        ball(combCol, [0, 0.24 + (2 - Math.abs(j)) * 0.04, 0.16 - j * 0.1], [0.065, 0.12, 0.085]);
      }
      // Wattles under beak
      for (const s of sides) ball(combCol, [s * 0.06, -0.14, 0.26], [0.05, 0.12, 0.06]);
      for (const s of sides) {
        set(gaze);
        ball(dark, [s * 0.18, 0.06, 0.22], [0.06, 0.06, 0.032]);
        ball(white ? '#ff5c1c' : '#ffcf48', [s * 0.18, 0.06, 0.242], [0.038, 0.038, 0.02]);
        set(face);
      }
      // Long golden legs — Gà Chín Cựa proudly displays 9 visible ivory-gold spurs!
      for (let i = 2; i < 4; i++) {
        const s = sides[i % 2];
        set(arms[i]);
        arms[i].position.set(s * 0.2, 0.52, 0.02);
        link('#e6a924', [0, 0, 0], [0, -0.44, 0], 0.055, 0.045);
        for (let t = -1; t <= 1; t++) link('#e6a924', [0, -0.44, 0], [t * 0.1, -0.48, 0.2], 0.032, 0.01);
        if (rooster) {
          // 9 curved ivory-gold spurs (5 on left leg, 4 on right leg!)
          const spurs = i === 2 ? 5 : 4;
          for (let sp = 0; sp < spurs; sp++) {
            link(ivory, [0, -0.12 - sp * 0.068, -0.02], [s * 0.16, -0.09 - sp * 0.068, -0.16], 0.024, 0.006);
          }
        }
      }
      // Huge arching rooster tail fan!
      set(tails[0]);
      tails[0].position.set(0, 0.72, -0.34);
      const tailPalette = white ? ['#fffdf5', '#f5e1a4', '#e8d8ba'] : ['#147d78', '#e64c24', '#ffd048', '#2957a8', '#29a85c'];
      for (let j = -3; j <= 3; j++) {
        path(
          tailPalette[Math.abs(j + 3) % tailPalette.length],
          0.052,
          [j * 0.05, 0, 0],
          [j * 0.12, 0.62 + (3 - Math.abs(j)) * 0.08, -0.38],
          [j * 0.2, 0.36 + (3 - Math.abs(j)) * 0.06, -0.84],
          [j * 0.24, -0.18, -0.96],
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
        // Rhythmic wing flap!
        a.rotation.set(0, 0, s * (0.34 * Math.sin(t * (cast ? 14 : 7)) + (cast ? 0.42 * up : 0)));
      } else if (carp && front) {
        a.rotation.set(0, 0, s * (0.28 * Math.sin(t * 5) + 0.3 * stride));
      } else if (cake && i === 1) {
        // Bánh Giầy gently bounces opposite Bánh Chưng
        a.position.y = 0.62 + 0.08 * Math.sin(t * 4.2 + 1.5);
        a.rotation.set(0, cast ? 1.4 * Math.sin(f * Math.PI) : 0, 0.12 * Math.sin(t * 3));
      } else if (toad && i === 0) {
        // Toad rings the bronze bell during cast!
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
