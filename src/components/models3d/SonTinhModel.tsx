import { character } from './Anatomy';
import { hands, shafts, facing } from './Gestures';
import { cut, drape, trim as hemTrim, weaponTrim } from './Vestments';
import { hasTrail, axeTrail } from './AxeTrail';
import { sculpt } from './TanVien';
import { buildExpansionProps } from './ExpansionProps';
import { castLight } from './CastLight';
import { dress, gold, dark, ivory, jade, ruby } from './Toon';
import { mask, lady } from './Masks';
import { useMemo, useEffect } from 'react';
import { style, useMotion, type Motion } from './Motion';
import * as T from 'three';
import type { HeroModelProps } from './types';
import { regalia } from './regalia';
import type { HeroId } from '../../data/heroes';
const signs = [-1, 1],
  pi = Math.PI;
export function createHeroRig(star: number, id: HeroId, detail: boolean) {
  const [cloth, trim, , , hat, weapon, width, height] = regalia[id],
    green = '#' + cloth,
    silk = '#' + trim;
  const woman = lady(id),
    mountain = id === 'son_tinh',
    horse = id === 'thanh_giong',
    smooth = T.MathUtils.smoothstep;
  const expression =
    hat === 'moon'
      ? { nod: -0.078, lean: -0.09 }
      : hat === 'pearl'
        ? { nod: 0.02, lean: 0.098 }
        : undefined;
  const cuff = cut[id]?.[4] ?? 0.83;
  const brass = gold,
    hide = '#50212a',
    ink = dark,
    rim = ivory;
  const root = new T.Group(),
    body = new T.Group(),
    head = new T.Bone(),
    spine = new T.Bone();
  root.add(body);
  body.add(spine);
  spine.add(head);
  head.position.set(0, 5.53, 0.28);
  const arms = signs.map((s) => {
    const bone = new T.Bone(),
      elbow = new T.Group(),
      hand = new T.Group();
    spine.add(bone);
    bone.position.set(s * 1.76, 4.664, 0.1);
    bone.add(elbow);
    elbow.position.set(s * 1.567, -1.791, -0.021);
    elbow.add(hand);
    hand.position.set(0, -2.54, 0);
    return { bone, elbow, hand };
  });
  const axe = new T.Group();
  axe.name = 'weapon';
  arms[0].hand.name = 'support';
  const bow = weapon === 'bow' || weapon === 'longbow';
  const span = weapon === 'longbow' ? 4.8 : 3.6;
  const string = new T.Group();
  string.name = 'bowstring';
  const arrow = new T.Group();
  arms[1].hand.add(axe);

  const skirt = new T.Group();
  root.add(skirt);
  axe.add(string, arrow);
  string.position.x = -2;
  const legs = signs.map((s) => {
    const thigh = new T.Group(),
      shin = new T.Group(),
      boot = new T.Group();
    root.add(thigh, shin, boot);
    boot.position.set(s * 1.88, -7.49, -s * 1.16);
    boot.rotation.y = s * 0.22;
    return { thigh, shin, boot };
  });
  const features = Array.from({ length: mountain ? 5 : 4 }, () => new T.Bone());
  head.add(...features);
  if (mountain) {
    features[0].position.y = 1.272;
    features[1].position.set(-0.46, 1.546, 0);
    features[2].position.set(0.46, 1.546, 0);
    features[3].position.y = 0.426;
    features[4].position.set(0, 2.66, -0.82);
    arms.forEach(({ bone }, i) => (bone.position.x = signs[i] * 2.138));
  }
  const pathGroup = hasTrail(weapon) ? new T.Group() : null;
  if (pathGroup) root.add(pathGroup);
  let spellTrail: ReturnType<typeof axeTrail> | undefined;
  let trail: ReturnType<typeof axeTrail> | undefined;
  const suit = dress(
    id,
    root,
    [
      body,
      spine,
      head,
      skirt,
      ...arms.flatMap((a) => [a.bone, a.elbow, a.hand]),
      axe,
      string,
      arrow,
      ...legs.flatMap((l) => [l.thigh, l.shin, l.boot]),
      ...features,
    ],
    star,
    detail,
    (k) => {
      const { ball: oval, set, link, point: gem, path: line, add, band, jewel: sun } = k;
      if (mountain) return sculpt(k, body, head, skirt, arms, legs, axe, features);
      set(head);
      mask(k, id, head, features);
      set(body);
      const bare = ['thach_sanh', 'chu_dong_tu', 'chu_teu', 'than_tru_troi', 'so_dua'].includes(id),
        robes = woman || ['coral', 'cap', 'wings', 'emperor', 'fin'].includes(hat);
      const [bulk, , hem, flare] = cut[id];
      band(silk, 5.234, 1.01, 1.31, 0.393, 0.91);
      band(gold, 5.43, 1.021, 1.024, 0.089, 0.921);
      for (const s of signs) {
        if (woman) {
          line(
            silk,
            0.144,
            [s * 1.1, 5.166, 0.594],
            [s * 0.821, 4.913, 1.169],
            [s * 0.473, 4.35, 1.477],
            [0, 3.898, 1.49],
          );
          line(
            brass,
            0.05,
            [s * 1.07, 5.26, 0.616],
            [s * 0.769, 4.939, 1.305],
            [s * 0.45, 4.47, 1.585],
            [0, 4.036, 1.57],
          );
        }
      }
      for (const s of signs) {
        if (
          (!bare || s < 0) &&
          ![
            'cap',
            'horn',
            'diadem',
            'sun',
            'emperor',
            'helm',
            'plume',
            'smith',
            'feather',
            'veil',
            'pearl',
          ].includes(hat)
        ) {
          link(s < 0 ? silk : ivory, [s * 1.46, 4.93, 1], [s * -0.79, 1.47, 1.51], 0.41, 0.29);
          link(gold, [s * 1.27, 4.89, 1.4], [s * -0.93, 1.48, 1.75], 0.08);
        }
        if (!robes)
          for (let i = 0; i < 3; i++) gem(gold, [s * 1.57, 2.84 - i * 0.59, 0.94], [0.23, 0.32, 0.22]);
      }
      band(silk, 0.61, bulk + 0.1, bulk + 0.18, 0.98, 0.94);
      band(gold, 0.24, bulk + 0.2, bulk + 0.2, 0.15, 0.94);
      sun([0, 0.62, bulk * 0.97], 0.57, hat === 'straw' ? ruby : jade);
      if (hat === 'cap') {
        for (const side of signs) {
          line(
            '#743017',
            0.134,
            [side * 1.36, 5.07, 0.83],
            [side * 1.03, 4.35, 1.69],
            [side * 0.61, 3.79, 1.835],
            [0, 3.26, 1.88],
          );
          for (let j = 0; j < 5; j++)
            oval(
              j % 2 ? gold : '#952820',
              [side * (1.241 - 0.226 * j), 4.681 - 0.32 * j, 1.557 + 0.092 * j],
              [0.168, 0.186, 0.169],
            );
        }
        k.ring(gold, [0, 2.857, 1.951], 0.503, 0.149);
        gem(ruby, [0, 2.86, 1.97], [0.237, 0.31, 0.176]);
      }
      if (hat === 'straw') {
        oval('#22875b', [-2, 1.5, 0.34], [1.19, 1.28, 1.02]);
        for (let j = -1; j < 2; j++)
          line(
            '#92c845',
            0.076,
            [-2, 2.78, 0.37],
            [-2 + j * 0.64, 1.5, 1.38 - j * j * 0.15],
            [-2, 0.25, 0.37],
          );
      }
      if (['plume', 'horn', 'knot', 'dragon', 'scarf', 'helm', 'straw'].includes(hat)) {
        line(
          silk,
          0.178,
          [-1.98, 4.75, 0.38],
          [-1.34, 4.69, 1.31],
          [0, 4.35, 1.651],
          [1.34, 4.69, 1.31],
          [1.98, 4.75, 0.38],
        );
        sun([0, 4.353, 1.71], 0.325, hat === 'horn' ? jade : ruby);
        if (hat === 'scarf') {
          oval(silk, [0, 5.06, -1.06], [0.52, 0.4, 0.39]);
          for (const s of signs) {
            const end = s < 0 ? 2.37 : 3.01;
            line(
              silk,
              0.22,
              [0, 5.06, -1.06],
              [s * 0.47, 4.48, -1.45],
              [s * 0.69, 3.7, -1.57],
              [s * 0.85, end, -1.69],
            );
            oval(brass, [s * 0.85, end, -1.69], [0.24, 0.084, 0.24]);
          }
        } else for (const s of signs) gem(silk, [s * 1.47, 1.14, -1.7], [1.76, 5.13, 0.45], s * 0.27);
      }

      const royal = ['sun', 'emperor', 'diadem', 'wings', 'coral', 'moon'].includes(hat);
      const plate = ['dragon', 'plume', 'helm', 'horn', 'smith'].includes(hat);
      if (royal) {
        for (const s of signs)
          for (let j = 0; j < 4; j++)
            gem(
              gold,
              [s * (0.29 + j * 0.361), 2.83 + 0.156 * j, 1.52 - 0.064 * j],
              [0.18, 0.72, 0.14],
              -s * 0.66,
            );
        sun([0, 2.71, 1.69], 0.76, hat === 'moon' ? silk : ruby);
        for (const s of signs) {
          gem(green, [s * 2.42, 0.28, -1.53], [1.94, 6.13, 0.53], s * 0.37);
          gem(gold, [s * 3.02, 0.33, -1.39], [0.37, 5.71, 0.32], s * 0.37);
        }
      }
      if (plate) {
        for (let j = 0; j < 3; j++) {
          band(j === 1 ? green : ink, 1.53 + j * 0.83, 2.22, 2.05, 0.87, 0.823);
          band(gold, 1.15 + j * 0.83, 2.16, 2.14, 0.13, 0.85);
        }
        sun([0, 3.26, 1.79], 0.84, silk);
      }
      if (hat === 'pearl' || hat === 'veil' || hat === 'feather') {
        for (const s of signs)
          for (let j = 0; j < 5; j++) {
            const d = hat === 'feather' ? 1.92 : hat === 'veil' ? 1.42 : 0.97;
            gem(
              hat === 'pearl' ? ivory : silk,
              [s * (1.55 + j * 0.39), 2.56 + j * 0.55, -1.38],
              [0.64, d * 1.5, 0.38],
              s * 1.1,
            );
            oval(ivory, [s * (0.21 + j * 0.34), 2.97 + j * j * 0.07, 1.48 - j * 0.074], [0.22, 0.22, 0.22]);
          }
        sun([0, 2.66, 1.5], 0.47, silk);
      }
      if (hat === 'lotus' || hat === 'leaf' || hat === 'flame')
        for (const s of signs)
          for (let j = 0; j < 4; j++) {
            gem(
              j % 2 ? green : silk,
              [s * (2 + 0.46 * j), 0.46 + j * 0.34, -1.24],
              [0.72, hat === 'lotus' ? 3.4 : 2.1, 0.28],
              s * (0.39 + j * 0.11),
            );
          }
      if (hat === 'reed' || hat === 'straw')
        for (let j = 0; j < 6; j++)
          link(
            hat === 'straw' ? hide : '#d4974a',
            [-1.82 + j * 0.32, 1, -1.18],
            [-3.83 + j * 0.27, 5.36, -1.47],
            0.123,
          );
      if (hat === 'scarf')
        for (let j = 0; j < 4; j++)
          gem('#76ba5d', [-1.65 - j * 0.22, 4.57 + j * 0.04, -0.56], [0.32, 0.67, 0.18], 0.72 + j * 0.16);
      if (hat === 'knot') {
        sun([-1.78, 3.86, 1.2], 1.04);
        for (let j = 0; j < 3; j++)
          gem(gold, [-2.2 - j * 0.47, 4.76 + j * 0.26, -0.71], [0.52, 1.43, 0.42], 0.72);
      }
      set(skirt);
      hemTrim(k, id);
      drape(k, id);
      for (const s of signs) {
        if (royal || plate || bare) {
          gem(silk, [s * 0.9, -hem * 0.46, flare * 0.65], [0.92, hem * 0.56, 0.27], s * 0.18);
          gem(green, [s * 0.9, -hem * 0.42, flare * 0.65 + 0.16], [0.71, hem * 0.45, 0.22], s * 0.18);
          for (let j = 1; j <= 3; j++)
            gem(
              gold,
              [s * (0.35 + 0.31 * j), -hem * (0.42 + 0.13 * j), flare * 0.67 + 0.33],
              [0.15, 0.35, 0.09],
              s * 0.32,
            );
        } else
          for (let j = 0; j < 3; j++)
            gem(
              j === 1 ? silk : ivory,
              [s * (0.6 + j * 0.84), -hem * 0.711, flare * 0.69 - j * j * 0.26],
              [0.34, j === 1 ? 1.44 : 0.78, 0.24],
              s * 0.19,
            );
      }
      band(gold, -hem + 0.17, flare, flare + 0.05, 0.25, 0.81);
      for (const [i, { bone, elbow }] of arms.entries()) {
        const s = signs[i];
        set(bone);
        if (bare || hat === 'smith' || hat === 'plume') {
          link(silk, [s * 1.025, -1.18, 0], [s * 1.28, -1.463, 0], 0.834, 0.774);
        }
        if (woman && !royal) {
          for (let j = 0; j < 3; j++)
            gem(
              j % 2 ? gold : silk,
              [s * (0.58 + 0.289 * j), -0.177 - j * 0.395, 0.604],
              [0.211, 0.692, 0.179],
              s * 0.812,
            );
        }
        if (plate || royal) {
          oval(green, [s * 0.44, -0.21, 0], [1.22, 1.02, 1.2], s * 0.23);
          band(gold, -0.59, 1.21, 1.24, 0.24, 1, s * 0.5);
          for (let j = 0; j < 3; j++) {
            gem(
              gold,
              [s * (0.34 + j * 0.411), 0.412 - j * 0.179, 0.91],
              [0.14, 0.39, 0.135],
              s * (0.54 + j * 0.14),
            );
          }
          if (detail)
            for (const y of [-0.79, -1.13]) {
              band(green, y, 1.13, 1.09, 0.36, 1, s * 0.68);
              band(gold, y - 0.128, 1.144, 1.12, 0.067, 1, s * 0.68);
            }
          sun([s * 0.56, -0.31, 1.08], 0.44, silk);
        }
        set(elbow);
        band(silk, -1.84, cuff + 0.02, cuff + 0.04, 0.58);
        band(gold, -2.14, cuff + 0.06, cuff + 0.06, 0.16);
        const { shin, boot } = legs[i];
        if (hem >= 5.4) {
          set(boot);
          band(green, 0.739, 0.669, 0.647, 1.989, 0.894);
          band(gold, 0.383, 0.682, 0.692, 0.13);
        } else {
          set(shin);

          band(gold, -0.58, 0.97, 0.97, 0.25);
          gem(green, [0, -1.63, 0.69], [0.86, 1.94, 0.4]);
          gem(gold, [0, -1.14, 1.04], [0.27, 0.61, 0.09]);
        }
        set(boot);
        oval(dark, [0, -0.04, 0.46], [0.84, 0.68, 1.48]);
        band(hide, -0.51, 0.86, 0.84, 0.32, 1.69, 0, 0.47);
        gem(gold, [0, 0.08, 1.61], [0.44, 0.34, 0.52]);
      }
      set(axe);
      const customWeapon = id === 'diem_vuong' || id === 'thang_bom' || id === 'than_tru_troi';
      if (!customWeapon) {
        weaponTrim(k, weapon, silk);
      }
      if (customWeapon) {
        band(hide, 0, 0.14, 0.16, 1.8);
      } else if (weapon === 'cleaver') {
        band(hide, 1.92, 0.174, 0.18, 6.72);
        band(brass, -1.4, 0.23, 0.21, 0.21);
        for (let j = 0; j < 18; j++) band(j % 3 ? hide : brass, -1.23 + j * 0.241, 0.188, 0.19, 0.072);
        band(brass, 4.377, 0.218, 0.192, 1.9);
        for (const s of signs) {
          const shape = new T.Shape();
          shape.moveTo(0, 0.42);
          shape.quadraticCurveTo(0.97, 0.445, 1.58, 1.176);
          shape.quadraticCurveTo(2.56, 0, 1.78, -1.51);
          shape.quadraticCurveTo(0.757, -0.315, 0, -0.403);
          shape.closePath();
          for (const k of [1, 0.852, 0.74]) {
            const a = new T.ExtrudeGeometry(shape, {
              depth: 0.153,
              bevelThickness: 0.047,
              bevelSize: 0.052,
              bevelSegments: 1,
              curveSegments: 4,
            });
            a.scale(s * k, k, 1 + (1 - k) * 3.8);
            if (s < 0) a.computeVertexNormals();
            add(a, k === 1 ? rim : k === 0.852 ? ink : green, [0, 4.444, -0.09 - (1 - k) * 0.29]);
          }
          for (let j = 0; j < 4; j++)
            gem(brass, [s * (0.46 + j * 0.191), 4.444, 0.215], [0.072, 0.196, 0.047]);
        }
        sun([0, 4.45, 0.229], 0.458);
        gem(brass, [0, 5.292, 0], [0.298, 0.683, 0.241]);
      } else {
        const wood = '#6d311b';
        if (weapon !== 'basket' && weapon !== 'stone' && weapon !== 'egg' && weapon !== 'vase')
          band(hide, 0, 0.14, 0.16, 1.8);
        switch (weapon) {
          case 'shovel':
            band('#643618', 1, 0.14, 0.14, 7);
            gem('#c5ae73', [0, 4.48, 0], [1, 1.68, 0.24]);
            oval('#6cf3ea', [0, 4.36, 0.21], [0.26, 0.26, 0.26]);
            break;
          case 'trident':
          case 'hook':
          case 'staff':
          case 'bamboo':
          case 'orb':
            band(weapon === 'bamboo' ? '#609231' : green, 1, 0.25, 0.25, 10);
            for (let j = -3; j <= 5; j++) band(brass, j, 0.29, 0.29, 0.16);
            if (weapon === 'trident' || weapon === 'hook')
              for (const s of signs) {
                line(rim, 0.135, [0, 4, 0.01], [s * 0.9, 4.48, 0.01], [s * 1.04, 5.6, 0.01]);
                gem(silk, [s, 5.78, 0], [0.24, 0.81, 0.17], s * 0.18);
              }
            if (weapon === 'orb') oval(silk, [0, 6, 0], [0.81, 0.81, 0.81]);
            else if (weapon !== 'bamboo') gem(rim, [0, 6.1, 0], [0.28, 1.25, 0.21]);
            break;
          case 'crossbow': {
            // Rear trigger is the wrist pivot. The rail goes forward on local +Z.
            add(new T.BoxGeometry(0.46, 0.42, 4.12), wood, [0, 0.51, 0.98]);
            link(wood, [0, 0.48, -0.62], [0, 0.12, -1.49], 0.244, 0.401);
            link(brass, [0, 0.28, -1.49], [0, -0.17, -1.49], 0.37, 0.354);
            link(hide, [0, -0.56, -0.14], [0, 0.51, 0], 0.193, 0.22);
            link(wood, [0, 0.45, 1.15], [0, 0.45, 2.13], 0.323, 0.31);
            for (const s of signs) {
              line(
                wood,
                0.181,
                [0, 0.55, 2.76],
                [s * 1.02, 0.55, 2.69],
                [s * 2.19, 0.55, 2.1],
                [s * 3.16, 0.55, 1.69],
              );
              line(
                brass,
                0.079,
                [0, 0.68, 2.82],
                [s * 1.02, 0.68, 2.75],
                [s * 2.19, 0.68, 2.17],
                [s * 3.16, 0.68, 1.73],
              );
              link(brass, [s * 3.11, 0.55, 1.68], [s * 3.45, 0.71, 1.81], 0.181, 0.024);
              link(brass, [s * 0.212, 0.72, -0.61], [s * 0.212, 0.72, 2.96], 0.047);
              sun([s * 1.414, 0.542, 2.731], 0.241, jade);
            }
            sun([0, 0.517, 3.061], 0.392, jade);
            set(string);
            for (const s of signs) link(rim, [0, 0, -1], [s * 3.14, 0, 0], 0.031);
            set(arrow);
            link(rim, [0, 0, -0.26], [0, 0, 3.34], 0.062);
            link(brass, [0, 0, 3.16], [0, 0, 3.82], 0.186, 0);
            break;
          }
          case 'bow':
          case 'longbow': {
            const w = weapon === 'longbow' ? 4.8 : 3.6;
            line(
              brass,
              0.15,
              [-2, -w, 0],
              [-0.5, -w * 0.74, 0],
              [0, 0, 0],
              [-0.5, w * 0.74, 0],
              [-2, w, 0],
            );
            {
              for (const side of signs) {
                line(rim, 0.067, [-2, side * w, 0], [-0.48, side * w * 0.66, 0.12], [0, 0, 0.12]);
                gem(silk, [-2, side * w, 0], [0.18, 0.33, 0.18]);
              }
              for (let j = -3; j <= 3; j++) band(hide, j * 0.14, 0.18, 0.18, 0.118);
            }

            break;
          }
          case 'sword':
          case 'sabre':
            add(new T.BoxGeometry(1.91, 0.19, 0.33), brass, [0, 0.7, 0]);
            gem(
              '#e6ece8',
              [weapon === 'sabre' ? 0.64 : 0, 3.75, 0],
              [0.39, 3.32, 0.144],
              weapon === 'sabre' ? -0.21 : 0,
            );
            break;
          case 'hammer':
            band(wood, 1, 0.19, 0.19, 5);
            add(new T.BoxGeometry(2.7, 1.44, 1.46), ink, [0, 3.33, 0]);
            band(brass, 3.35, 0.55, 0.55, 1.65);
            break;
          case 'fan':
          case 'plume':
            for (let k = -8; k <= 8; k++) {
              const a = k * (weapon === 'fan' ? 0.14 : 0.036);
              oval(
                k % 2 ? silk : rim,
                [2 * Math.sin(a), 2 * Math.cos(a), k * 0.033],
                [0.27, 1.74, 0.068],
                -a,
              );
            }
            break;
          case 'lute':
            oval(wood, [0, -0.2, 0], [1.38, 1.38, 0.42]);
            sun([0, -0.2, 0.4], 1.12, silk);
            band(wood, 2, 0.19, 0.24, 6);
            for (const x of [-0.1, 0.1]) line(rim, 0.02, [x, -0.7, 0.82], [x, 2, 0.35], [x, 5, 0.26]);
            break;
          case 'scroll':
            band('#fff0ac', 1, 0.46, 0.46, 3);
            band(silk, 1.3, 0.49, 0.49, 0.48);
            break;
          case 'basket':
            band('#b27036', -0.7, 1.42, 0.64, 1.3);
            line(brass, 0.08, [-1.39, 0, 0], [0, 1.5, 0], [1.39, 0, 0]);
            break;
          case 'silk':
            for (const s of signs) line(silk, 0.25, [0, 0, 0], [1, 2, s], [2, 0.5, s * 2], [2, -3, s]);
            break;
          default:
            oval(
              weapon === 'stone' ? ink : silk,
              [0, 1.17, 0],
              [0.86, weapon === 'egg' ? 1.25 : 0.94, 0.86],
            );
            if (weapon === 'vase') band(rim, 2.4, 0.5, 0.23, 1);
        }
      }

      if (bow) {
        set(string);
        for (const side of signs)
          add(
            new T.CylinderGeometry(0.033, 0.033, Math.hypot(1, span), 6),
            rim,
            [-0.5, (side * span) / 2, 0],
            [0, 0, -side * Math.atan(1 / span)],
          );

        set(arrow);
        add(new T.CylinderGeometry(0.05, 0.05, 5.36, 7), rim, [2.68, 0, 0], [0, 0, pi / 2]);
        gem(rim, [5.35, 0, 0], [0.54, 0.18, 0.12]);
      }
      buildExpansionProps(k, id, body, head, arms, legs, axe);
    },
  );
  const down = new T.Vector3(0, -1, 0);
  // Joint targets live in spine coordinates. The wrist cancels the animated
  // shoulder and elbow rotations, keeping the grip fixed through the release.
  const gesture = hands[id];
  const glow = castLight(id, axe, weapon);
  const [rest, gait, attack, spell] = style[id as keyof typeof style];
  const rad = pi / 180,
    handPoint = new T.Vector3(),
    axis = new T.Vector3(),
    v = new T.Vector3(),
    pole = new T.Vector3(),
    diff = new T.Vector3();
  const ray = new T.Vector3(),
    elbowPole = new T.Vector3(),
    upper = new T.Vector3(),
    unitDir = new T.Vector3(),
    inv = new T.Quaternion();
  const reach = (i: number, end: T.Vector3) => {
    const { bone, elbow, hand } = arms[i];
    ray.subVectors(end, bone.position);
    const d = ray.length();
    elbowPole.set(signs[i], -0.84, -0.56);
    elbowPole.addScaledVector(ray, -elbowPole.dot(ray) / ray.lengthSq()).normalize();
    const len = elbow.position.length(),
      along = (len * len - hand.position.lengthSq() + d * d) / (2 * d);
    upper
      .copy(ray)
      .multiplyScalar(along / d)
      .addScaledVector(elbowPole, Math.sqrt(Math.max(0, len * len - along * along)));
    bone.quaternion.setFromUnitVectors(
      unitDir.copy(elbow.position).normalize(),
      diff.copy(upper).normalize(),
    );
    elbow.quaternion.setFromUnitVectors(
      down,
      ray.sub(upper).applyQuaternion(inv.copy(bone.quaternion).invert()).normalize(),
    );
    hand.quaternion.copy(bone.quaternion).multiply(elbow.quaternion).invert();
  };
  const shaft = shafts[weapon],
    aimAngles = facing[weapon];
  // Solve the two grips as a rigid pair. Project the rear grip into the
  // intersection of both arms' reach before solving either elbow.
  function brace(x: number, y: number, z: number) {
    axis.set(x, y, z).applyQuaternion(axe.quaternion);
    v.subVectors(arms[0].bone.position, axis);
    const shoulder = arms[1].bone.position;
    for (let i = 0; i < 4; i++) {
      if (handPoint.distanceToSquared(shoulder) <= 23.62 && handPoint.distanceToSquared(v) <= 23.62) break;
      handPoint.sub(shoulder).clampLength(0, 4.85).add(shoulder);
      handPoint.sub(v).clampLength(0, 4.85).add(v);
    }
    reach(1, handPoint);
    reach(0, handPoint.add(axis));
  }
  function pose(t: number, state: string, phase: number, flash: boolean, draw?: number, m?: Motion) {
    const cast = state === 'cast',
      active = cast || state === 'attack',
      p = active ? Math.min(phase, 1) : 0;
    const [wind, turn, pitch, raise, sweep, snap, free, sink] = cast ? spell : attack;
    const advance =
      !mountain && !woman && !horse && !bow && weapon !== 'trident' && gesture
        ? Math.min(1.09, 0.38 + raise * 0.006)
        : 0;
    const chop = mountain && state === 'attack';
    const load = smooth(p, 0, chop ? 0.314 : 0.295),
      strike = smooth(p, chop ? 0.299 : 0.26, 0.5),
      reset = smooth(p, chop ? 0.65 : 0.55, 1);
    const lift = load - strike,
      impact = strike - reset,
      recoil = smooth(p, 0.5, 0.64) - smooth(p, 0.64, 0.95),
      wave = load - reset;
    const move = m?.move ?? +(state === 'walk'),
      stride = (m?.cycle ?? t) * gait[0] * 2 * pi;
    const step = Math.sin(stride) * move,
      bob = Math.cos(stride * 2) * move;
    const tempo = t * (1.27 + gait[0] * 0.62),
      breath = Math.sin(tempo),
      drift = Math.sin(tempo * 0.53);
    const pluck = hat === 'moon' ? Math.sin(p * pi * 6) * wave : 0;
    const fly = cast
      ? hat === 'flame'
        ? 2.25
        : hat === 'feather'
          ? 1.16
          : hat === 'veil'
            ? 0.64
            : hat === 'lotus'
              ? 0.94
              : 0
      : 0;
    const through = chop ? smooth(p, 0.568, 0.715) - smooth(p, 0.715, 0.964) : 0;
    const drive = chop || advance ? smooth(p, 0.255, 0.478) - smooth(p, 0.627, 0.99) : 0;
    const yaw =
      -0.208 * through +
      rad * (rest[0] + wind * lift + turn * impact + recoil * turn * 0.14 + drift * 3) +
      step * 0.19;
    const tilt =
      rad * (rest[1] - raise * 0.078 * lift + pitch * impact - 6 * recoil) +
      0.114 * move -
      0.16 * (m?.hit ?? +(state === 'hit'));
    const weight =
      (chop ? 0.46 * lift - 0.42 * drive : 0) +
      gait[3] * (drift * 0.38 - step) +
      0.18 * lift -
      0.27 * impact;
    body.position.set(
      weight,
      -sink * (lift * 0.54 + impact) + 0.084 * breath + 0.119 * bob - 0.12 * move,
      -0.28 * lift + 0.34 * impact + (chop ? 1.13 * drive - 0.31 * lift : advance * (drive - 0.313 * lift)),
    );
    const turnAtContact = aimAngles
      ? yaw + (rad * aimAngles[cast ? 1 : 0] - yaw) * impact
      : gesture && !cast
        ? yaw * (1 - 0.81 * impact)
        : yaw;
    const incline =
      shaft || weapon === 'egg' || weapon === 'sabre' || weapon === 'sword'
        ? tilt * (1 - 0.49 * impact)
        : tilt;
    body.rotation.set(
      incline,
      turnAtContact,
      state === 'stun' ? 0.1 * Math.sin(19 * t) : -0.19 * weight + rad * sweep * 0.12 * wave,
      'YXZ',
    );
    body.scale.set(1.084, 1 + 0.009 * breath, 1 + 0.017 * breath);
    head.rotation.set(
      (expression?.nod ?? 0) - tilt * 0.57 + 0.044 * Math.sin(tempo - 0.52) + 0.031 * bob,
      -turnAtContact * 0.81 + 0.13 * Math.sin(tempo * 0.63 + 0.5),
      (expression?.lean ?? 0) + 0.055 * drift + weight * 0.14,
    );
    skirt.position.copy(body.position);
    skirt.rotation.set(
      -0.11 * impact + 0.06 * move,
      turnAtContact * 0.44 - 0.13 * step,
      0.035 * Math.sin(tempo - 0.62) + 0.09 * weight,
    );
    root.position.y = height * fly * wave;
    root.rotation.x = -1.245 * (m?.fall ?? +(state === 'death'));
    const follow = Math.sin(tempo - 0.66);
    if (!gesture && !mountain && !bow && weapon !== 'trident') {
      for (let i = 0; i < 2; i++) {
        const { bone, elbow } = arms[i],
          s = signs[i];
        const up = i ? rest[3] + raise * lift + (woman ? raise * 0.52 : 8) * impact : free * wave;
        const side = i ? sweep * (impact - 0.48 * lift) : woman ? -free * 0.52 * wave : 14 * wave;
        bone.rotation.set(
          -0.21 - rad * up + 0.048 * follow + step * s * (i ? 0.29 : 0.49) + (i ? -0.12 : 0.12) * recoil,
          i ? -0.18 * impact : 0.27 * lift,
          s * (i ? -0.31 : -0.36) + rad * side + drift * 0.045,
        );
        elbow.rotation.set(
          -0.44 - (i ? 0.22 * lift : rad * rest[2]) - 0.19 * wave + step * 0.121 + (i ? 0 : pluck * 0.58),
          i ? 0 : pluck * 0.46,
          s * 0.69,
          'ZXY',
        );
      }
      axe.rotation.set(
        0.56 + 0.49 * lift + rad * snap * (impact + 0.13 * recoil) + 0.07 * follow,
        0.24 * lift,
        rad * rest[4] - 0.071 + rad * sweep * 0.33 * wave + 0.055 * step,
      );
    }
    // Point the front arm at the grip, pull the other hand to the cheek.
    axe.visible = draw === undefined;
    if (draw !== undefined) {
      body.position.set(0, 0, 0);
      body.rotation.set(0, -0.065 * draw, 0);
      head.rotation.set(-0.04, 0.08, 0);
      skirt.position.copy(body.position);
      skirt.rotation.set(0, 0, 0);
      for (let i = 0; i < 2; i++) {
        const { bone, elbow } = arms[i];
        const end = i
          ? handPoint.set(1.27, 4.38, 2.52 - 1.67 * draw)
          : handPoint.set(-0.87, 4.42, 4.73 - 0.76 * draw);
        const v = end.sub(bone.position),
          d = v.length();
        pole.set(i ? 1 : -0.4, i ? -0.76 : -1, i ? -1 : 0);
        pole.addScaledVector(v, -pole.dot(v) / v.lengthSq()).normalize();
        const len = elbow.position.length(),
          along = (len * len - 2.54 ** 2 + d * d) / (2 * d);
        upper
          .copy(v)
          .multiplyScalar(along / d)
          .addScaledVector(pole, Math.sqrt(Math.max(0, len * len - along * along)));
        bone.quaternion.setFromUnitVectors(
          unitDir.copy(elbow.position).normalize(),
          diff.copy(upper).normalize(),
        );
        const lower = v.sub(upper).applyQuaternion(inv.copy(bone.quaternion).invert()).normalize();
        elbow.quaternion.setFromUnitVectors(down, lower);
      }
    }
    for (let i = 0; i < 2; i++) {
      const { thigh, shin, boot } = legs[i],
        s = signs[i];
      const swing = Math.max(0, s * Math.cos(stride)) * move;
      boot.position.set(
        s * (gait[4] - 0.47 * move),
        -7.49 + swing * swing * gait[2],
        -s * (0.61 + Math.abs(rest[0]) * 0.018) * (1 - move) + step * s * gait[1],
      );
      boot.rotation.set(-0.29 * swing, s * (0.18 - 0.1 * move), 0);
      if ((chop || advance) && s < 0) {
        boot.position.z += (chop ? 1.31 : advance) * drive;
        boot.position.y +=
          0.51 *
          (Math.sin(Math.PI * smooth(p, 0.204, 0.456)) + Math.sin(Math.PI * smooth(p, 0.735, 0.978)));
      }
      if (!mountain && cut[id][2] >= 5.4) {
        boot.position.x *= 0.75;
        boot.position.z *= 0.56;
      }
      if (horse) boot.position.set(s * 2.56, -4.53, 0.37);
      thigh.position.copy(body.position);
      thigh.position.x += s * 1.02;
      thigh.position.y += 0.021;
      v.subVectors(boot.position, thigh.position);
      pole
        .set(s * 0.318, 0, 1)
        .addScaledVector(v, -pole.dot(v) / v.lengthSq())
        .normalize();
      shin.position
        .copy(thigh.position)
        .addScaledVector(v, 0.5)
        .addScaledVector(
          pole,
          (!mountain && cut[id][2] >= 5.4 ? 0.32 : 1) *
            Math.sqrt(Math.max(0.01, 16.57 - v.lengthSq() * 0.25)),
        );
      thigh.quaternion.setFromUnitVectors(down, diff.subVectors(shin.position, thigh.position).normalize());
      shin.quaternion.setFromUnitVectors(down, diff.subVectors(boot.position, shin.position).normalize());
    }
    if (draw === undefined && bow) {
      const aim = wave,
        tension = smooth(p, 0.055, 0.43) - smooth(p, 0.5, 0.55);
      const y = 1.64 + (cast ? 3.64 : 2.781) * aim + 0.05 * breath,
        z = 3.45 + (cast ? 0.97 : 0.76) * aim;
      const offset = 2.09 + 0.86 * tension;
      const release = smooth(p, 0.5, 0.55) - reset;
      body.rotation.y = yaw * (1 - aim);
      body.rotation.x *= 1 - aim;
      body.rotation.z *= 1 - aim;
      head.rotation.y = -body.rotation.y;
      reach(1, handPoint.set(0.33, y, z));
      reach(0, handPoint.set(0.33 - 0.69 * release, y + 0.17 * release, z - offset - 0.84 * release));
      axe.rotation.set(0, -pi / 2, 0);
      axe.rotateX(-1.13 * (1 - aim));
      string.scale.x = offset - 2;
      arrow.position.set(-offset + 1.25 * (smooth(p, 0.5, 0.55) - smooth(p, 0.63, 0.82)), 0.08, 0.18);
      arrow.scale.setScalar(1 - smooth(p, 0.501, 0.55) + smooth(p, 0.82, 0.98));
    } else if (draw === undefined && weapon === 'trident') {
      // Seat both palms on the same shaft, then drive the point forward.
      handPoint.set(
        1.85 + lift * (cast ? 0.38 : 0.14),
        3.31 + 1.21 * lift + 0.14 * impact,
        2.13 + 2.04 * impact - 0.47 * lift - 0.36 * recoil,
      );
      axis.set(0.64 + 0.08 * lift, 0.81 - (cast ? 0.73 : 0.528) * impact, 0.12 + 0.95 * impact).normalize();

      axe.quaternion.setFromUnitVectors(unitDir.set(0, 1, 0), axis);
      brace(0, -3.14, 0);
    }

    if (!mountain && draw === undefined && gesture) {
      const [endY, endZ, endX, angle, roll, palm] = gesture[cast ? 1 : 0];
      const windUp = load - smooth(p, 0.313, 0.503);
      const driveHand = smooth(p, 0.313, 0.503) - smooth(p, 0.623, 1);
      const sway = step * 0.458;
      const lifted = Math.min(6.63, 1.39 + raise * 0.042);
      const wrist = smooth(p, 0.338, 0.526) - smooth(p, 0.66, 1);
      const trail = smooth(p, 0.47, 0.632) - smooth(p, 0.632, 0.91);
      if (weapon === 'cleaver') {
        // Raise the haft in front of the face. Both hands lead the blade
        // downwards, then cushion the rebound before returning to guard.
        const up = load - smooth(p, 0.3, 0.5);
        const drive = smooth(p, 0.3, 0.5) - smooth(p, 0.59, 1);
        axe.rotation.set(
          0.64 - 0.49 * up + (angle - 0.64) * wrist + 0.39 * trail,
          0.03 * drive,
          1.09 - 0.48 * up - 0.78 * drive + 0.18 * trail,
          'YXZ',
        );
        axe.rotateY(-0.28 - 0.32 * up - 1.29 * drive);
        handPoint.set(
          1.36 + 0.21 * up + (endX - 1.36) * drive - 0.55 * trail,
          2.3 +
            0.09 * breath +
            0.1 * step +
            (cast ? 3.48 : 2.91) * up +
            (endY - 2.3) * drive -
            0.28 * trail,
          2.91 + 0.17 * sway + 0.68 * up + (endZ - 2.91) * drive - 0.2 * trail,
        );
        brace(0, shaft[0], 0);
      } else if (shaft) {
        const [gap, ready, back, arc, carry, twist] = shaft;
        const scoop = weapon === 'shovel';
        const high = cast && (weapon === 'orb' || weapon === 'staff');
        const heave = weapon === 'hammer' || horse;
        const hook = weapon === 'hook';
        const pull = load - smooth(p, 0.285, 0.5);
        const push = smooth(p, 0.285, 0.5) - smooth(p, 0.585, 1);
        // The hands lead the head of the weapon. Hook draws back, spade lifts,
        // heavy heads continue down through the strike and rebound.
        const pitch = ready + (back - ready) * (load - wrist) + (angle - ready) * wrist + carry * trail;
        const bank = 0.64 - 0.29 * pull + (0.31 + roll * 0.45 - 0.64) * push + arc * 0.44 * trail;
        axe.rotation.set(pitch, arc * pull + (0.13 - arc * 0.19) * push - arc * 0.45 * trail, bank, 'YXZ');
        axe.rotateY(twist);
        handPoint.set(
          1.54 + arc * pull + (endX - 1.54) * push - 0.55 * trail,
          2.39 +
            0.085 * breath +
            0.12 * step +
            (scoop ? -0.61 : heave ? (cast ? 3.54 : 2.67) : 1.19) * pull +
            (Math.max(1.97, endY) - 2.39) * push +
            (scoop ? 0.81 : high ? 0.32 : -0.33) * trail,
          2.31 +
            0.21 * sway +
            (heave ? 0.27 : -0.35) * pull +
            (endZ - 2.31) * push -
            (hook ? 1.31 : 0.24) * trail,
        );
        brace(0, gap, 0);
      } else if (weapon === 'crossbow') {
        const aim = smooth(p, 0.04, 0.37) - smooth(p, 0.68, 1);
        const kick = (smooth(p, 0.5, 0.57) - smooth(p, 0.57, 0.78)) * (cast ? 1 : 0.64);
        const loose = smooth(p, 0.48, 0.535) - smooth(p, 0.72, 0.96);
        body.rotation.set(-0.041 * aim + 0.058 * kick, 0.265 + 0.194 * aim + 0.041 * step, 0, 'YXZ');
        body.scale.lerp(axis.setScalar(body.scale.z), aim);
        head.rotation.y = -body.rotation.y + 0.032 * drift;
        head.rotation.x = 0.078 * aim - 0.031 * kick;
        // Compensate the torso turn so the muzzle points at the current target.
        axe.rotation.set(0.23 * (1 - aim) - 0.12 * kick, -0.39 * (1 - aim), 0.047 * (1 - aim), 'YXZ');
        axe.quaternion.premultiply(inv.copy(body.quaternion).invert());
        handPoint.set(
          1.03 - 0.562 * aim,
          2.47 + (cast ? 2.09 : 1.78) * aim + 0.09 * breath + 0.138 * kick,
          2.378 - 0.34 * aim - 0.314 * kick + 0.114 * step,
        );
        reach(1, handPoint);
        reach(0, handPoint.add(axis.set(0, 0.041, 1.61).applyQuaternion(axe.quaternion)));
        string.position.set(0, 0.775, 1.69);
        string.scale.z = 1.93 - 1.86 * loose;
        arrow.position.set(0, 0.812, 1.85 * loose);
        arrow.scale.setScalar(1 - smooth(p, 0.506, 0.546) + smooth(p, 0.87, 0.985));
      } else if (weapon === 'lute') {
        axe.rotation.set(0.023 + 0.11 * lift, -0.074 * wave, -0.83 + 0.21 * lift - 0.13 * impact);
        handPoint.set(
          1.04 + 0.14 * step,
          4.15 + 0.09 * breath + (cast ? 0.91 : 0.36) * wave,
          2.14 + 0.29 * impact,
        );
        axe.position.set(0, -2.32, 0).applyQuaternion(axe.quaternion);
        const stroke = cast ? pluck : Math.sin((p - 0.5) * pi * 3) * wave;
        brace(0.23 * stroke, -2.1 + 0.24 * lift, 0.99 - 0.045 * lift);
      } else if (weapon === 'egg' || weapon === 'vase') {
        const pour = weapon === 'vase';
        axe.rotation.set(0.06 - 0.21 * lift + (angle - 0.06) * wrist + 0.12 * trail, 0, roll * 0.36 * wave);
        handPoint.set(
          0.48 + 0.14 * step,
          2.38 + 0.08 * breath + (pour ? 1.38 : 0.42) * lift + (endY - 2.38) * impact,
          2.42 + 0.1 * sway + (endZ - 2.42) * impact,
        );
        brace(pour ? -0.96 : -0.83, pour ? 1.39 : 1.07, 0.14);
      } else {
        const blade = weapon === 'sabre' || weapon === 'sword';
        const toss = weapon === 'stone';
        const basket = weapon === 'basket';
        const restY = basket ? 2.63 : 1.315 + rest[3] * 0.019;
        const restPitch = basket ? 0 : 0.311;
        const restRoll = basket ? 0 : Math.min(-0.174, rad * rest[4] - 0.292);
        handPoint.set(
          2.99 + 0.523 * windUp + (endX - 2.99) * driveHand - (blade ? 0.98 : 0.32) * trail,
          restY +
            (toss ? 4.39 : lifted) * windUp +
            (endY - restY) * driveHand +
            0.073 * breath -
            (blade ? 0.62 : 0.27) * recoil,
          1.928 - 0.83 * windUp + (endZ - 1.928) * driveHand + 0.42 * sway - 0.22 * trail,
        );
        reach(1, handPoint);
        axe.rotation.set(
          restPitch -
            (basket ? 0.07 : 0.0091 * raise) * windUp +
            (angle - restPitch) * wrist +
            (blade ? 0.36 : 0.12) * trail +
            0.041 * follow,
          basket ? 0 : -0.31 + (blade ? 0.95 : -0.64) * windUp + (blade ? 0.31 : -0.29) * wrist,
          restRoll -
            (basket ? 0.09 : rad * sweep * 0.55) * windUp +
            (roll - restRoll) * wrist +
            (blade ? 0.52 : 0.24) * trail,
          'YXZ',
        );
        if (basket) axe.position.set(0, -1.5, 0).applyQuaternion(axe.quaternion);
        if (blade) axe.rotateY(-1.25 * wave);
        if (toss) axe.scale.setScalar(1 - 0.999 * smooth(p, 0.5, 0.555) + 0.999 * smooth(p, 0.83, 0.985));
        reach(
          0,
          handPoint.set(
            -2.898 + 0.591 * windUp - 0.41 * driveHand,
            1.381 + palm * (0.617 * windUp + driveHand) + 0.155 * sway,
            2.174 + 0.978 * windUp + (woman ? 1.146 : -1.604) * driveHand - sway,
          ),
        );
      }
    }
    if (mountain) {
      const [eyes, left, right, jaw, tail] = features;
      const blink = 1 - smooth(Math.abs(((t + 1.77) % 3.8) - 2.511), 0.012, 0.087);
      const effort = cast ? wave : 0.62 * wave;
      eyes.scale.y = (1 - 0.94 * blink) * (1 - 0.34 * lift - 0.24 * (m?.hit ?? 0));
      left.rotation.z = -0.08 - 0.28 * effort + 0.069 * drift;
      right.rotation.z = 0.097 + 0.264 * effort - 0.036 * breath;
      left.position.y = 1.546 + 0.025 * drift - 0.053 * effort;
      right.position.y = 1.559 - 0.032 * drift - 0.072 * effort;
      // Let the gaze lead the turn and the tied hair settle after the axe.
      const focus = smooth(p, 0.025, 0.26) - smooth(p, 0.52, 0.93);
      const settle = Math.sin((p - 0.5) * 5 * pi) * recoil;
      const lag = Math.sin(stride - 0.62) * move;
      head.rotation.y += 0.12 * focus - 0.045 * lag;
      head.rotation.x += 0.06 * focus - 0.044 * settle;
      skirt.rotation.z += 0.077 * lag - 0.068 * settle;
      skirt.rotation.y += 0.092 * (lag - step);
      const shout = (smooth(p, 0.27, 0.466) - smooth(p, 0.54, 0.86)) * (cast ? 1 : 0.59);
      jaw.scale.y = 0.23 + 0.049 * breath + 1.13 * shout;
      jaw.position.y = 0.402 - 0.093 * shout;
      tail.rotation.set(
        0.19 + 0.13 * follow + 0.196 * impact - 0.197 * lift + 0.26 * settle + 0.087 * bob,
        0.2 * drift + 0.27 * settle,
        0.24 * lag - 0.31 * lift + 0.364 * recoil,
      );
      head.rotation.x += 0.153 * impact - 0.077 * lift;
      skirt.rotation.x += 0.121 * follow - 0.292 * recoil;
      if (chop) {
        // Hips initiate the cut. Hold the blade briefly on contact before following through.
        const cut = smooth(p, 0.336, 0.504) - smooth(p, 0.677, 1);
        const cock = load - smooth(p, 0.332, 0.504);
        reach(
          1,
          handPoint.set(
            3.12 + 0.78 * cock - 1.48 * cut - 0.91 * through,
            1.112 + 5.36 * cock + 1.67 * cut - 1.16 * through + 0.074 * breath,
            1.88 + 0.86 * cock + 2.48 * cut - 0.73 * through,
          ),
        );
        reach(
          0,
          handPoint.set(
            -2.893 - 1.22 * lift + 0.04 * impact,
            1.306 + 2.83 * lift + 0.37 * impact,
            2.135 + 0.94 * lift - 2.53 * drive,
          ),
        );
        axe.rotation.set(
          0.287 - 0.58 * cock + 0.978 * cut + 0.35 * through + 0.042 * follow,
          -0.29 + 0.74 * cock - 0.84 * cut,
          -0.758 - 0.22 * cock + 0.809 * cut + 0.21 * through,
          'XYZ',
        );
        head.rotation.y -= 0.134 * through;
        skirt.rotation.y += 0.22 * drive - 0.13 * through;
      } else {
        // Drive the wrist along a high arc, then let the head of the axe follow through.
        const swing = smooth(p, 0.314, 0.505) - smooth(p, 0.597, 0.988);
        const over = cast ? 1 : 0.57;
        reach(
          1,
          handPoint.set(
            3.12 - 0.424 * lift - 1.178 * impact,
            1.112 + 7.25 * over * lift + 0.57 * impact - 0.27 * step + 0.074 * breath,
            1.88 - 0.241 * lift + 1.252 * impact + 0.61 * step,
          ),
        );
        reach(
          0,
          handPoint.set(
            -2.893 + 0.816 * impact - 0.684 * lift,
            1.306 + 2.054 * lift + 1.293 * impact + 0.327 * step,
            2.135 + 0.927 * lift + 0.563 * impact - 0.72 * step,
          ),
        );
        axe.rotation.set(
          0.287 -
            0.614 * over * lift +
            (cast ? 1.823 : 1.347) * swing +
            0.109 * recoil +
            0.093 * step +
            0.042 * follow,
          -0.29 + 0.66 * lift + 0.131 * impact,
          -0.758 + 1.081 * lift + 0.741 * swing + 0.086 * step,
          'XYZ',
        );
      }
    }
    if (!mountain) {
      const [eyes, left, right, mouth] = features;
      const blink =
        1 - smooth(Math.abs(((t + width * 2.68) % (3.58 + gait[0] * 0.25)) - 2.96), 0.016, 0.104);
      const effort = cast ? wave : wave * 0.66;
      eyes.scale.y = (1 - 0.955 * blink) * (1 - 0.32 * lift - 0.14 * impact - 0.42 * (m?.hit ?? 0));
      const [, , , , poise, lead, flutter] = character[id];
      const focus = smooth(p, 0.02, 0.24) - smooth(p, 0.49, 0.88);
      const lag = Math.sin(stride - 0.53) * move;
      head.rotation.y += lead * (focus + 0.32 * drift - 0.18 * lag);
      head.rotation.x += poise * (1 - 0.68 * wave) + flutter * (0.31 * recoil - 0.17 * lag);
      skirt.rotation.z += flutter * (0.34 * lag + 0.42 * recoil + lead * follow);
      skirt.rotation.y += flutter * (0.52 * (lag - step) - lead * lift + 0.67 * through + 0.26 * impact);
      const snarl = effort * (woman ? 0.16 : 0.23);
      left.rotation.z = -snarl + 0.041 * drift;
      right.rotation.z = snarl - 0.034 * breath;
      mouth.scale.y =
        (woman ? 0.57 : 0.31) + 0.047 * breath + effort * 0.17 + impact * (cast ? 0.94 : 0.416);
      head.rotation.x += 0.082 * impact - 0.05 * lift;
    }
    glow(active && draw === undefined, state === 'attack' ? Math.max(0, 0.5 + (p - 0.5) * 2.67) : p);
    trail?.set(state === 'attack' && draw === undefined ? p : 0);
    spellTrail?.set(cast && draw === undefined ? p : 0);
    suit.sync(flash);
  }
  root.scale.set(width, height, 0.75 + 0.25 * width);
  head.scale.x = Math.pow(1 / width, woman ? 0.83 : 0.6);
  if (!mountain) {
    const factor = cut[id][1];
    head.scale.set(
      factor * Math.pow(1 / width, woman ? 0.71 : 0.47),
      factor * (woman ? 1.06 : 1.13),
      factor,
    );
    head.position.y = 5.881;
  }
  if (pathGroup) {
    if (!mountain)
      spellTrail = axeTrail(id + '-cast', weapon, silk, pathGroup, axe, (p) => {
        pose(0, 'cast', p, false);
        root.updateMatrixWorld(true);
      });
    trail = axeTrail(id, weapon, mountain ? '#31d8be' : silk, pathGroup, axe, (p) => {
      pose(0, 'attack', p, false);
      root.updateMatrixWorld(true);
    });
    pose(0, 'idle', 0, false);
  }
  return {
    root,
    pose,
    dispose() {
      spellTrail?.dispose();
      trail?.dispose();
      suit.dispose();
    },
  };
}
export function SonTinhModel(
  props: HeroModelProps & { heroId: HeroId; preview?: boolean; scrub?: number },
) {
  const { heroId, star, preview = false } = props;
  const model = useMemo(() => createHeroRig(star, heroId, preview), [star, heroId, preview]);
  useEffect(() => () => model.dispose(), [model]);
  useMotion(props, model.pose);
  return (
    <group scale={0.112} position={[0, 0.918 * regalia[heroId][7], 0]}>
      <primitive object={model.root} />
    </group>
  );
}
