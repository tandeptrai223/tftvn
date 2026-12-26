import * as T from 'three';
import type { HeroId } from '../../data/heroes';
import { dark, gold, ivory, ruby, sides, type Kit } from './Toon';

/**
 * Bespoke rigid silhouettes & signature folklore props for the 19 humanoid expansion heroes.
 * Everything uses the caller's single batched Toon Kit so each hero stays at one draw call.
 */
export function buildExpansionProps(
  k: Kit,
  id: HeroId,
  body: T.Object3D,
  head: T.Object3D,
  arms: Array<{ bone: T.Bone; elbow: T.Group; hand: T.Group }>,
  legs: Array<{ thigh: T.Group; shin: T.Group; boot: T.Group }>,
  weaponNode: T.Object3D,
) {
  const { ball, point, band, link, path, ring, jewel, add, set } = k;
  const wood = '#6d311b';
  const bambooGreen = '#5d9e32';
  const bambooGold = '#b9c947';
  const lanternGlow = '#ffad38';

  switch (id) {
    case 'ong_ba_bi': {
      // Iconic big burlap sack slung over back + warm hanging orange lantern in left hand
      set(body);
      ball('#9b825d', [-0.72, 2.46, -1.96], [2.04, 2.38, 1.72], 0.24, -0.18);
      band('#5c462e', 4.38, 0.74, 0.88, 0.62, 0.84, -0.32, -1.32);
      link('#7c6240', [-0.32, 4.46, -1.32], [1.14, 3.84, 0.92], 0.3, 0.22);
      // Patched red squares on sack & tunic
      add(new T.BoxGeometry(0.84, 0.84, 0.16), '#b84b2a', [-1.2, 2.15, -3.45], [0, 0.2, 0.18]);
      add(new T.BoxGeometry(0.68, 0.56, 0.18), '#7a4f2d', [1.05, 1.65, 1.56], [0, 0.1, -0.12]);
      set(arms[0].hand);
      link(dark, [0, -0.1, 0], [0, -1.45, 0.35], 0.08, 0.06);
      ball('#ff6a18', [0, -2.18, 0.35], [0.78, 0.86, 0.78]);
      ball(lanternGlow, [0, -2.18, 0.65], [0.46, 0.54, 0.34]);
      band(dark, -1.36, 0.42, 0.42, 0.16, 1, 0, 0.35);
      band(dark, -2.98, 0.42, 0.42, 0.16, 1, 0, 0.35);
      link(ruby, [0, -3.02, 0.35], [0, -3.62, 0.35], 0.14, 0.04);
      break;
    }

    case 'so_dua': {
      // Sculpted coconut-shell carapace wrapping waist/back + green leaf sash + bamboo flute
      set(body);
      ball('#5c3318', [0, 1.85, -0.58], [2.42, 2.08, 2.05]);
      ball('#3f210e', [0, 1.85, -0.45], [2.15, 1.82, 1.92]);
      // Coconut ridges / fiber streaks
      for (let i = -2; i <= 2; i++) {
        path('#7f4d28', 0.09, [i * 0.55, 0.25, -2.15], [i * 0.72, 1.88, -2.56], [i * 0.46, 3.42, -1.96]);
      }
      // Fresh palm-leaf belt apron
      for (let i = -2; i <= 2; i++) {
        point(i % 2 ? '#4d9b2f' : '#76c442', [i * 0.58, 0.35, 1.88 - i * i * 0.12], [0.48, 0.96, 0.18], i * 0.18);
      }
      // Cheerful rosy cheeks
      set(head);
      for (const s of sides) ball('#f07268', [s * 1.18, 0.88, 1.78], [0.34, 0.22, 0.12]);
      // Bamboo flute across weapon shaft
      set(weaponNode);
      band(bambooGold, 1.8, 0.24, 0.24, 4.4);
      for (let j = 0; j < 4; j++) ball(dark, [0, 0.65 + j * 0.72, 0.23], [0.1, 0.1, 0.08]);
      break;
    }

    case 'chu_teu': {
      // Round water-puppet belly, open crimson-gold vest lapels, rosy cheeks & topknot tie
      set(body);
      ball('#e89d72', [0, 1.68, 0.76], [2.18, 1.84, 1.78]);
      ball('#b82b1e', [-1.85, 2.38, 0.62], [0.96, 2.15, 1.24], 0.16);
      ball('#b82b1e', [1.85, 2.38, 0.62], [0.96, 2.15, 1.24], -0.16);
      path(gold, 0.16, [-1.25, 4.4, 1.48], [-1.52, 2.35, 2.02], [-1.18, 0.65, 1.74]);
      path(gold, 0.16, [1.25, 4.4, 1.48], [1.52, 2.35, 2.02], [1.18, 0.65, 1.74]);
      ball('#5c231c', [0, 1.28, 2.48], [0.16, 0.14, 0.09]); // belly button
      // Red forehead dot & big rosy water-puppet cheeks
      set(head);
      ball(ruby, [0, 2.28, 1.98], [0.22, 0.22, 0.08]);
      for (const s of sides) ball('#ee4b4b', [s * 1.22, 0.86, 1.78], [0.46, 0.34, 0.14]);
      band(ruby, 3.68, 0.92, 0.92, 0.28, 0.9, 0, -0.44);
      break;
    }

    case 'chang_ngoc_may_man': {
      // Lucky gold coin pouch + jade gourd on waist + golden clover charm on hat
      set(body);
      ball('#e6ac32', [1.62, 0.52, 1.18], [0.76, 0.86, 0.64]);
      band(ruby, 1.18, 0.34, 0.42, 0.22, 1, 1.62, 1.18);
      // Gourd on left hip
      ball('#d9a845', [-1.62, 0.46, 1.04], [0.58, 0.66, 0.56]);
      ball('#d9a845', [-1.62, 1.18, 1.04], [0.38, 0.42, 0.38]);
      band(ruby, 0.88, 0.28, 0.28, 0.14, 1, -1.62, 1.04);
      // Floating lucky coin ring behind shoulder
      ring(gold, [0, 3.85, -1.65], 1.18, 0.14);
      add(new T.BoxGeometry(0.46, 0.46, 0.16), dark, [0, 3.85, -1.65]);
      // Four-leaf charm on hat
      set(head);
      for (let j = 0; j < 4; j++) {
        const a = j * (Math.PI / 2) + 0.3;
        ball('#5fd44b', [1.2 + Math.cos(a) * 0.42, 4.18 + Math.sin(a) * 0.42, 1.5], [0.34, 0.26, 0.12], a);
      }
      break;
    }

    case 'thang_bom': {
      // Jaunty red cloth bandana knot + oversized green palm-leaf quạt mo fan ribs!
      set(body);
      band('#c93026', 4.92, 1.52, 1.72, 0.44, 0.88);
      point('#c93026', [-1.52, 4.58, -1.16], [0.68, 1.12, 0.26], -0.45);
      point('#c93026', [1.38, 4.46, -1.24], [0.58, 0.92, 0.24], 0.38);
      set(weaponNode);
      // Giant rounded palm-leaf fan (quạt mo)
      ball('#5c8c2c', [0, 2.38, 0], [1.96, 2.36, 0.18]);
      ball('#82b846', [0, 2.48, 0.08], [1.62, 1.98, 0.14]);
      for (let i = -3; i <= 3; i++) {
        link('#3a5c1b', [0, 0.25, 0.12], [i * 0.56, 3.88 - Math.abs(i) * 0.28, 0.16], 0.08, 0.03);
      }
      band(wood, -0.45, 0.22, 0.24, 2.1);
      break;
    }

    case 'co_tien_oc': {
      // Spiral golden-amber snail shell mantle on back + pearl lotus strand
      set(body);
      for (let j = 0; j < 7; j++) {
        const a = j * 0.62;
        const r = 1.95 - j * 0.21;
        ball(
          j % 2 ? '#b87638' : '#e0a954',
          [Math.cos(a) * (0.48 - j * 0.06), 2.38 + Math.sin(a) * 0.52, -2.02 - j * 0.12],
          [r * 0.92, r * 0.96, 0.92 - j * 0.08],
        );
      }
      ring(gold, [0, 2.38, -2.05], 2.02, 0.16);
      for (let j = -2; j <= 2; j++) {
        ball('#fff4db', [j * 0.44, 4.42 - Math.abs(j) * 0.14, 1.48], [0.22, 0.22, 0.18]);
      }
      break;
    }

    case 'cay_tre_tram_dot': {
      // Iconic bamboo trunk segments, sprouting crown stalks, hanging glowing lantern & gnarled roots!
      set(body);
      for (const y of [0.95, 2.25, 3.55, 4.78]) {
        band(bambooGold, y, 2.05, 2.05, 0.28, 0.86);
      }
      // Small leafy bamboo twigs from shoulders
      for (const s of sides) {
        const endX = s > 0 ? 4.25 : -3.35;
        const endZ = s > 0 ? 1.15 : -0.15;
        link(bambooGreen, [s * 1.9, 4.1, -0.05], [endX, 4.92, endZ], 0.2, 0.11);
        for (let j = 0; j < 3; j++) {
          point(j % 2 ? '#8ed144' : '#3e7d22', [endX + s * j * 0.34, 4.96 + j * 0.22, endZ], [0.42, 0.16, 0.12], s * 0.45);
        }
      }
      // Hanging warm glowing lantern prominently displayed from front-right branch!
      link(ruby, [4.25, 4.92, 1.15], [4.25, 3.82, 1.15], 0.09, 0.07);
      ball('#f58c1b', [4.25, 2.95, 1.15], [0.78, 0.9, 0.78]);
      ball('#ffe484', [4.25, 2.95, 1.56], [0.46, 0.58, 0.34]);
      band(dark, 3.76, 0.46, 0.46, 0.16, 1, 4.25, 1.15);
      band(dark, 2.12, 0.46, 0.46, 0.16, 1, 4.25, 1.15);
      link(ruby, [4.25, 2.06, 1.15], [4.25, 1.24, 1.15], 0.12, 0.04);
      // 3-stalk bamboo crown sprouting upward
      set(head);
      for (const [cx, h, tilt] of [[-1.08, 2.65, 0.26], [0, 3.45, 0], [1.08, 2.55, -0.26]] as Array<[number, number, number]>) {
        link(bambooGreen, [cx * 0.6, 2.6, 0], [cx, 2.6 + h, -0.12], 0.56, 0.46);
        band(bambooGold, 2.6 + h * 0.5, 0.58, 0.58, 0.18, 1, cx * 0.8, -0.06);
        band(bambooGold, 2.6 + h, 0.54, 0.54, 0.18, 1, cx, -0.12);
        point('#7ec438', [cx + tilt * 1.4, 2.9 + h, -0.12], [0.74, 0.24, 0.18], tilt * 1.8);
      }
      // Gnarled wooden roots at boots
      for (const l of legs) {
        set(l.boot);
        for (const a of [-0.6, 0, 0.6]) {
          link('#6d5824', [0, -0.1, 0.4], [Math.sin(a) * 1.45, -0.58, 1.82], 0.28, 0.08);
        }
      }
      break;
    }

    case 'ong_but': {
      // Benevolent golden halo + lotus shoulder collar + jade glowing staff tip
      set(body);
      ring(gold, [0, 4.85, -1.58], 3.15, 0.18);
      ring('#fff4bc', [0, 4.85, -1.58], 2.75, 0.09);
      for (let j = -3; j <= 3; j++) {
        point(j % 2 ? '#e8f5f5' : gold, [j * 0.72, 4.88 - Math.abs(j) * 0.22, -0.68], [0.46, 0.82, 0.18], -j * 0.22);
      }
      set(weaponNode);
      ball('#d7fff2', [0, 6.22, 0], [0.68, 0.86, 0.68]);
      ring(gold, [0, 6.22, 0], 0.96, 0.12);
      break;
    }

    case 'than_tai': {
      // Gleaming gold ingot (thỏi vàng) medallion & giant ingot carried in free hand!
      set(body);
      // Giant gold yuanbao ingot on belly belt
      ball(gold, [0, 1.38, 1.98], [1.18, 0.66, 0.48]);
      ball('#ffe982', [0, 1.82, 1.98], [0.58, 0.46, 0.36]);
      for (const s of sides) {
        link(gold, [s * 1.15, 4.72, 1.05], [s * 1.56, 2.24, 1.36], 0.22, 0.16);
        ball(ruby, [s * 1.56, 2.02, 1.36], [0.28, 0.34, 0.18]);
      }
      set(arms[0].hand);
      add(new T.BoxGeometry(1.86, 0.84, 1.12), gold, [0, -0.45, 0.56]);
      ball('#fff08c', [0, 0.12, 0.56], [0.78, 0.52, 0.58]);
      break;
    }

    case 'chu_cuoi': {
      // Moon banyan sapling branch arching over back with glowing moonlit silver leaves + crescent charm
      set(body);
      path('#6e482b', 0.28, [0.45, 1.3, -1.35], [1.45, 3.6, -1.78], [2.4, 5.85, -1.48], [1.2, 7.15, -0.82]);
      for (const [lx, ly, lz, c] of [
        [2.3, 5.9, -1.3, '#53a858'],
        [1.4, 6.8, -0.9, '#8ee08e'],
        [0.6, 7.2, -0.7, '#d9ffe0'],
        [2.6, 5.1, -1.6, '#408c46'],
        [1.6, 6.1, -1.5, '#72c972'],
      ] as Array<[number, number, number, string]>) {
        ball(c, [lx, ly, lz], [0.92, 0.72, 0.68]);
      }
      set(head);
      ring('#ffe68a', [0, 4.45, 1.56], 0.46, 0.11);
      break;
    }

    case 'ong_to_ba_nguyet': {
      // DUAL ELDERS: Main body is teal-robed Ông Tơ; full-sized companion Bà Nguyệt stands clearly beside him!
      set(body);
      const ox = -5.15, oy = -1.65, oz = 0.25;
      // Full-proportion robe grounded at pedestal level beside Ông Tơ
      band('#c73236', oy - 2.35, 1.55, 2.75, 6.9, 0.88, ox, oz);
      band(gold, oy - 5.65, 2.72, 2.82, 0.34, 0.88, ox, oz);
      band('#f2aa3d', oy + 1.05, 1.9, 1.6, 0.86, 0.88, ox, oz);
      // Sleeves & joined hands clearly visible from front
      link('#c73236', [ox - 1.45, oy + 0.35, oz], [ox - 2.1, oy - 1.45, oz + 0.45], 0.65, 0.5);
      link('#c73236', [ox + 1.35, oy + 0.35, oz], [ox + 2.35, oy - 0.15, oz + 1.35], 0.65, 0.5);
      ball('#f0b592', [ox + 2.42, oy - 0.18, oz + 1.42], [0.46, 0.46, 0.46]);
      // Bà Nguyệt head, white hair bun, orange blossoms & warm smiling eyes
      ball('#f0b592', [ox, oy + 2.68, oz + 0.16], [1.82, 1.98, 1.66]);
      ball('#eae8e1', [ox, oy + 3.45, oz - 0.5], [1.98, 1.68, 1.56]);
      ball('#eae8e1', [ox, oy + 4.88, oz - 0.55], [1.18, 1.05, 1.08]);
      for (const fx of [-1.18, -0.42, 0.42, 1.18]) {
        ball(fx % 0.84 ? '#ff6347' : '#ffbf40', [ox + fx, oy + 4.65, oz + 0.68], [0.38, 0.38, 0.28]);
      }
      for (const s of sides) {
        ball(dark, [ox + s * 0.66, oy + 2.74, oz + 1.66], [0.23, 0.14, 0.09]);
        ball('#f2787e', [ox + s * 1.05, oy + 2.26, oz + 1.48], [0.28, 0.17, 0.09]);
      }
      // Smiling mouth
      path('#8f2632', 0.09, [ox - 0.48, oy + 1.98, oz + 1.68], [ox, oy + 1.82, oz + 1.76], [ox + 0.48, oy + 1.98, oz + 1.68]);
      // Glowing crimson red thread arcing clearly between both elders!
      path('#ff2e63', 0.18, [ox + 2.42, oy - 0.18, oz + 1.42], [-1.35, 1.25, 2.35], [1.15, 1.68, 1.85]);
      // Floating rose heart elevated cleanly above between them
      ball('#ff4f86', [-2.18, 7.65, -0.15], [0.72, 0.72, 0.36], -0.45);
      ball('#ff4f86', [-2.9, 7.65, -0.15], [0.72, 0.72, 0.36], 0.45);
      point('#ff8fb4', [-2.54, 6.78, -0.15], [0.98, 1.08, 0.34]);
      break;
    }

    case 'chuc_nu': {
      // Celestial star-dusted cloud-silk scarf arcing gracefully overhead + crescent pin
      set(body);
      path('#f89cc9', 0.28, [-3.3, 0.4, -0.6], [-2.8, 5.2, -1.6], [0, 7.6, -2.0], [2.8, 5.2, -1.6], [3.3, 0.4, -0.6]);
      path('#fff4d8', 0.12, [-3.0, 0.6, -0.5], [-2.6, 5.1, -1.45], [0, 7.3, -1.8], [2.6, 5.1, -1.45], [3.0, 0.6, -0.5]);
      for (let j = -2; j <= 2; j++) {
        point('#ffe882', [j * 1.15, 6.75 - Math.abs(j) * 0.62, -1.65], [0.24, 0.36, 0.16]);
      }
      set(head);
      ring('#ffe6a6', [0, 4.45, -0.25], 0.82, 0.1);
      break;
    }

    case 'ma_da': {
      // Long cascading dark-teal seaweed hair curtains + floating ghostly water-lotus wisps
      set(head);
      for (const s of sides) {
        for (let j = 0; j < 3; j++) {
          path(
            j === 0 ? '#0d262c' : '#18424d',
            0.28,
            [s * (1.2 + j * 0.46), 2.4, -0.6 - j * 0.3],
            [s * (1.9 + j * 0.56), -1.1, -1.4],
            [s * (2.2 + j * 0.72), -4.2, -2.1],
          );
        }
      }
      set(body);
      for (const s of sides) {
        ball('#66f7e8', [s * 2.9, 1.4, -1.2], [0.36, 0.42, 0.36]);
        ring('#9cfcf2', [s * 2.9, 1.4, -1.2], 0.64, 0.08);
      }
      // Subtle translucent river-lily collar
      for (let j = -2; j <= 2; j++) {
        point(j % 2 ? '#8cf5e8' : '#2f7a85', [j * 0.78, 4.58, -0.65], [0.46, 0.74, 0.2]);
      }
      break;
    }

    case 'phap_van': {
      // Scrolling azure-ivory rain-cloud halo & misty shoulder scrolls
      set(body);
      for (let j = 0; j < 7; j++) {
        const a = Math.PI * (0.14 + (j / 6) * 0.72);
        const r = 3.65;
        ball(
          j % 2 ? '#8ee9ff' : '#e6f9ff',
          [Math.cos(a) * r, 3.1 + Math.sin(a) * r * 0.85, -1.75],
          [0.98, 0.76, 0.56],
        );
      }
      ring('#3899e8', [0, 3.6, -1.75], 3.35, 0.14);
      break;
    }

    case 'phap_loi': {
      // Thunder deity ring of 5 drum-orbs behind shoulders + crackling violet lightning hammer prongs!
      set(body);
      ring(gold, [0, 4.65, -2.02], 3.55, 0.18);
      for (let j = 0; j < 5; j++) {
        const a = (j / 4) * Math.PI - 0.0;
        const dx = Math.cos(a) * 3.55;
        const dy = 4.65 + Math.sin(a) * 3.55;
        ball('#432170', [dx, dy, -2.02], [0.68, 0.68, 0.36]);
        ring('#c084ff', [dx, dy, -1.85], 0.72, 0.09);
      }
      set(weaponNode);
      // Lightning coils wrapping warhammer head
      for (const s of sides) {
        path('#d8a8ff', 0.14, [s * 1.48, 3.35, 0], [s * 2.1, 4.2, 0.45], [s * 1.65, 5.1, -0.15]);
        point('#ffeb75', [s * 1.55, 3.35, 0.84], [0.38, 0.54, 0.24]);
      }
      break;
    }

    case 'ho_phap': {
      // Heavy crimson-gold temple guardian pauldrons & twin fluttering battle pennants
      set(body);
      for (const s of sides) {
        ball('#b32024', [s * 2.65, 4.48, 0], [1.18, 0.92, 1.32], -s * 0.28);
        ring(gold, [s * 2.65, 4.48, 0.42], 0.94, 0.12);
        // Back battle streamers
        path('#e63a2e', 0.24, [s * 1.15, 4.4, -1.55], [s * 2.25, 2.5, -2.35], [s * 1.85, -0.4, -2.75]);
        point(gold, [s * 1.85, -0.65, -2.75], [0.46, 0.78, 0.18]);
      }
      // Golden chest mirror medallion
      jewel([0, 3.15, 1.84], 0.88, ruby);
      break;
    }

    case 'hon_truong_ba': {
      // Spectral violet-cyan soul flames & floating chess/talisman tablets
      set(body);
      ring('#9f68ff', [0, 3.5, -1.45], 3.1, 0.12);
      for (let j = 0; j < 4; j++) {
        const a = j * (Math.PI / 2) + 0.65;
        const x = Math.cos(a) * 3.1, y = 3.5 + Math.sin(a) * 2.8;
        ball(j % 2 ? '#98f7ec' : '#c085ff', [x, y, -1.45], [0.44, 0.62, 0.28]);
      }
      // Scholar cape trim
      for (const s of sides) {
        path('#98f7ec', 0.14, [s * 1.2, 4.6, -1.1], [s * 2.5, 2.2, -1.75], [s * 2.2, -1.5, -1.85]);
      }
      break;
    }

    case 'diem_vuong': {
      // Stately beaded flat-top imperial crown (miện) + thick leather-gold Sổ Sinh Tử ledger!
      set(head);
      add(new T.BoxGeometry(5.6, 0.34, 4.6), dark, [0, 4.92, -0.05]);
      add(new T.BoxGeometry(5.85, 0.14, 4.85), gold, [0, 5.1, -0.05]);
      // Front & rear imperial jade-gold hanging bead curtains
      for (let i = -3; i <= 3; i++) {
        link(gold, [i * 0.72, 4.78, 2.15], [i * 0.72, 2.72, 2.15], 0.05, 0.05);
        ball(i % 2 ? ivory : '#e04f3d', [i * 0.72, 2.66, 2.15], [0.16, 0.16, 0.16]);
        link(gold, [i * 0.72, 4.78, -2.18], [i * 0.72, 3.05, -2.18], 0.05, 0.05);
        ball(ivory, [i * 0.72, 2.98, -2.18], [0.15, 0.15, 0.15]);
      }
      // Crimson-and-gold royal shoulder drape collar
      set(body);
      band('#a62824', 4.68, 2.38, 2.72, 0.68, 0.88);
      band(gold, 4.96, 2.48, 2.48, 0.16, 0.88);
      // Giant gold-embossed Sổ Sinh Tử (Book of Life & Death) on weapon arm!
      set(weaponNode);
      add(new T.BoxGeometry(2.58, 3.36, 0.66), '#3a1d14', [0, 1.9, 0.18]);
      add(new T.BoxGeometry(2.18, 2.92, 0.72), gold, [0, 1.9, 0.18]);
      add(new T.BoxGeometry(1.88, 2.62, 0.76), '#241418', [0, 1.9, 0.18]);
      jewel([0, 1.9, 0.62], 0.52, '#ff6842');
      // Subtle floating underworld lanterns around back
      set(body);
      for (const s of sides) {
        ball('#ff942e', [s * 3.15, 3.15, -1.65], [0.48, 0.56, 0.48]);
        ring(gold, [s * 3.15, 3.15, -1.65], 0.68, 0.07);
      }
      break;
    }

    case 'than_tru_troi': {
      // Towering carved Dong Son stone sky pillar + bronze spiral rings + billowing crimson waist ribbons!
      set(body);
      // Wild flowing golden-brown hair mane behind head
      set(head);
      for (let j = -2; j <= 2; j++) {
        point('#8a5a32', [j * 0.82, 0.85 - Math.abs(j) * 0.25, -1.85], [0.76, 2.65, 0.62], j * 0.22);
      }
      set(body);
      // Broad gold armlets & waist ribbons
      band('#b82e24', 0.48, 2.58, 2.92, 1.24, 0.88);
      for (const s of sides) {
        path('#d13b26', 0.26, [s * 1.95, 0.45, 0.85], [s * 3.65, -0.85, -1.15], [s * 4.45, -2.55, -2.4]);
      }
      // Replace look of weapon with colossal carved stone pillar offset cleanly beside hand/shoulder!
      set(weaponNode);
      band('#8c8875', 3.45, 1.32, 1.42, 9.6, 1, 1.15, 0);
      band('#63604f', 8.45, 1.78, 1.32, 0.92, 1, 1.15, 0);
      band('#63604f', -1.35, 1.42, 1.84, 0.86, 1, 1.15, 0);
      for (const y of [0.2, 2.2, 4.2, 6.2]) {
        ring('#d9a845', [1.15, y, 0], 1.4, 0.14, true);
      }
      ring('#ffe28a', [1.15, 8.95, 0], 1.98, 0.14, true);
      break;
    }

    default:
      break;
  }
}
