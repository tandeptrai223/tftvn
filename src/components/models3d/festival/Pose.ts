import * as T from 'three';
import { castLight } from '../CastLight';
import { dress } from '../Toon';
import type { Motion } from '../Motion';
import type { CombatUnit } from '../../../engine/types';
import type { FestivalId } from '../../../data/heroes';
import { festivalTiming } from '../../../engine/festivalTiming';
import { skeleton, emitter, isAnimal, type Skeleton, type AnimalId, type PersonId } from './Joints';
import { craft, tau } from './Craft';
import { animal, isQuadruped } from './Animals';
import { villager, wardrobe } from './Villagers';

const rad = Math.PI / 180;
const { sin, cos } = Math;
const smooth = T.MathUtils.smoothstep;

// A gesture is expressed in anatomical angles, independent of camera and team.
// Gait: breath Hz, strides/s, leg arc, resting turn, wrist pitch.
// Swing: shoulder backswing, reach, turn, tool pitch and vertical travel.
type Stroke = [backswing: number, reach: number, twist: number, pitch: number, rise: number];
type Style = [rest: [number, number, number, number, number], attack: Stroke, skill: Stroke];
const acting: Record<FestivalId, Style> = {
  ong_ba_bi: [
    [0.63, 1.68, 24, 17, -6],
    [36, 68, -32, 53, -0.04],
    [58, 92, 61, 27, -0.13],
  ],
  so_dua: [
    [0.81, 2.11, 41, -11, 31],
    [24, 54, 48, 61, 0.12],
    [61, 75, 22, 80, 0.32],
  ],
  chu_teu: [
    [0.95, 1.77, 31, 14, 11],
    [41, 76, 35, 72, 0.07],
    [50, 126, -36, 45, 0.19],
  ],
  banh_chung_banh_giay: [
    [0.79, 2.2, 38, 8, 0],
    [26, 66, 31, 62, 0.09],
    [48, 96, -54, 79, 0.21],
  ],
  chang_ngoc_may_man: [
    [0.87, 1.97, 42, -21, 13],
    [33, 85, -38, 81, 0.03],
    [82, 113, 59, 26, -0.27],
  ],
  thang_bom: [
    [0.99, 1.89, 29, -18, 5],
    [27, 51, 44, 64, 0.04],
    [44, 84, -71, 68, 0.09],
  ],
  co_tien_oc: [
    [0.46, 1.21, 18, 23, 9],
    [23, 55, 28, 65, 0.02],
    [27, 99, -53, 22, -0.24],
  ],
  cay_tre_tram_dot: [
    [0.59, 1.53, 32, -8, 16],
    [51, 65, 33, 82, -0.06],
    [68, 77, -37, 91, -0.15],
  ],
  coc_kien_troi: [
    [0.73, 1.16, 38, 3, 18],
    [36, 68, 26, 75, 0.06],
    [47, 105, 41, 26, 0.17],
  ],
  nghe_da: [
    [0.39, 1.02, 16, -3, 0],
    [12, 34, 14, 22, -0.04],
    [28, 58, -27, 39, -0.14],
  ],
  ngua_chin_hong_mao: [
    [0.68, 1.82, 39, 6, 0],
    [30, 68, -17, 24, 0.109],
    [59, 104, 47, 77, 0.315],
  ],
  ong_but: [
    [0.38, 1.05, 13, 19, 3],
    [17, 39, 21, 58, 0.03],
    [37, 71, -35, 20, 0.135],
  ],
  than_tai: [
    [0.75, 1.56, 22, -16, 5],
    [28, 54, -27, 69, 0.02],
    [41, 101, 38, 35, 0.12],
  ],
  chu_cuoi: [
    [0.56, 1.65, 33, -14, 17],
    [39, 64, 26, 63, 0.062],
    [66, 102, -48, 59, 0.166],
  ],
  ong_to_ba_nguyet: [
    [0.44, 1.12, 20, -4, 2],
    [22, 68, -34, 72, 0.023],
    [38, 102, 49, 27, 0.103],
  ],
  ca_chep_hoa_rong: [
    [0.93, 2.16, 45, 9, 0],
    [29, 71, 55, 84, 0.117],
    [54, 91, -69, 31, 0.243],
  ],
  chim_than_an_khe: [
    [0.67, 1.95, 28, -5, 0],
    [28, 75, 32, 62, 0.095],
    [51, 99, -58, 52, 0.21],
  ],
  ma_da: [
    [0.35, 1.32, 11, -25, 22],
    [31, 89, 46, 58, -0.035],
    [77, 103, -61, 73, -0.11],
  ],
  ga_chin_cua: [
    [1.06, 2.32, 42, 15, 0],
    [42, 93, -39, 47, 0.174],
    [64, 127, 83, 68, 0.267],
  ],
  chuc_nu: [
    [0.47, 1.28, 19, 28, 16],
    [32, 57, -55, 69, 0.012],
    [35, 79, 62, 47, 0.086],
  ],
  phap_van: [
    [0.33, 1.17, 14, -18, -7],
    [19, 58, 27, 58, 0.076],
    [52, 122, -26, 36, 0.213],
  ],
  phap_loi: [
    [0.57, 1.38, 28, -28, 19],
    [52, 73, 53, 82, -0.047],
    [96, 91, -51, 104, -0.19],
  ],
  ho_phap: [
    [0.49, 1.27, 31, -17, 8],
    [47, 79, 31, 85, -0.038],
    [81, 59, 42, 16, -0.14],
  ],
  trau_vang_ho_tay: [
    [0.71, 1.36, 34, -7, 0],
    [31, 66, -32, 53, -0.07],
    [49, 105, 26, 47, -0.126],
  ],
  hon_truong_ba: [
    [0.43, 1.18, 17, 31, 18],
    [31, 61, -42, 74, 0.018],
    [39, 84, 69, 61, 0.063],
  ],
  bach_ke_tinh: [
    [0.86, 1.88, 30, -9, 0],
    [33, 68, 23, 53, 0.083],
    [65, 120, 35, 32, 0.192],
  ],
  chim_lac: [
    [0.51, 1.48, 22, 11, 0],
    [21, 56, -31, 74, 0.082],
    [48, 103, -47, 57, 0.396],
  ],
  diem_vuong: [
    [0.41, 1.11, 18, -32, 21],
    [22, 67, -45, 69, 0.015],
    [46, 85, 73, 87, -0.07],
  ],
  ky_lan: [
    [0.53, 1.54, 26, 7, 0],
    [26, 64, 36, 51, 0.067],
    [47, 92, -44, 22, 0.243],
  ],
  than_tru_troi: [
    [0.61, 1.04, 32, -23, 6],
    [48, 64, 43, 86, -0.059],
    [108, 113, -76, 6, -0.154],
  ],
};

type Frame = {
  t: number;
  p: number;
  walking: number;
  pace: number;
  breath: number;
  idle: number;
  phase: number;
  cast: boolean;
  active: boolean;
  charge: number;
  release: number;
  impact: number;
  echo: number;
  hit: number;
  fall: number;
  transformed: boolean;
  hidden: boolean;
  rest: Style[0];
  stroke: Stroke;
};

// Give a tool a model-space pose while keeping its pivot on the palm. This
// cancels shoulder/elbow rotations, never the world yaw applied by Unit3D.
const orientation = new T.Quaternion(),
  angles = new T.Euler();
function grip(hand: T.Group, tool: T.Group, root: T.Group, pitch: number, yaw: number, roll: number) {
  orientation.identity();
  for (let n: T.Object3D | null = hand; n && n !== root; n = n.parent) orientation.premultiply(n.quaternion);
  tool.quaternion
    .setFromEuler(angles.set(pitch * rad, yaw * rad, roll * rad, 'YXZ'))
    .premultiply(orientation.invert());
}

function walk(j: Skeleton, f: Frame) {
  const { walking, pace, impact, charge, rest, fall } = f;
  const arc = rad * rest[2] * walking;
  const transfer = walking * cos(pace);
  j.hips.position.x += 0.031 * transfer;
  j.hips.rotation.y += 0.117 * walking * sin(pace - 0.21);
  j.hips.rotation.z -= 0.034 * transfer;
  for (const { s, thigh, shin, foot } of j.legs) {
    const stride = s * sin(pace),
      lift = Math.max(0, s * cos(pace));
    thigh.rotation.x = -stride * arc - lift * 0.42 * walking - 0.36 * charge - 0.184 * impact - 0.59 * fall;
    shin.rotation.x = 0.741 * lift * walking + 0.667 * charge + 0.361 * impact;
    // Toe-off precedes knee lift. Recover a flatter foot on the support side.
    foot.rotation.x =
      -(thigh.rotation.x + shin.rotation.x) * 0.92 + walking * (0.26 * lift * lift - 0.138 * stride);
    thigh.rotation.z = s * (0.041 + 0.048 * charge) - 0.042 * transfer;
    foot.rotation.y = s * (0.102 - 0.061 * walking);
    if (walking > 0) {
      const shorten = 0.28 * (2 - cos(thigh.rotation.x) - cos(thigh.rotation.x + shin.rotation.x));
      thigh.position.y -= shorten * (1 - lift) * walking;
    }
  }
}
function people(id: PersonId, j: Skeleton, f: Frame) {
  const { body, head, hips, tail, crest, spirit, charm, arms, companion, otherHead } = j;
  const {
    p,
    cast,
    active,
    walking,
    pace,
    breath,
    idle,
    phase,
    charge,
    release,
    impact,
    echo,
    stroke,
    rest,
    t,
  } = f;
  const [back, reach, twist, pitch, rise] = stroke;
  const sway = sin(pace) * walking;
  const spiritWalk = id === 'ma_da' || id === 'phap_van' || id === 'hon_truong_ba';
  const sturdy = id === 'ho_phap' || id === 'than_tru_troi' || id === 'phap_loi';
  const wind = twist * rad;
  const hem = j.hem;
  const breeze = sin(phase - 0.81);
  const follow = sin(pace - 0.82) * walking;
  const drift = (spiritWalk ? 0.091 : 0.037) * breeze;
  hem.rotation.set(
    -0.102 * walking - 0.08 * charge + 0.106 * echo - drift * 0.61,
    -0.24 * wind * charge + 0.149 * wind * echo - 0.164 * follow,
    drift + 0.058 * follow,
  );
  // Blinking is a local eyelid movement, independent from aiming the head.
  j.eyes.scale.y = 1 - 0.955 * smooth(cos(t * 2.13 + rest[3] * 0.141), 0.981, 0.9998);
  j.partnerEyes.scale.y = 1 - 0.955 * smooth(cos(t * 2.13 + 0.421), 0.981, 0.9998);
  j.eyes.position.y = 0.012 * (1 - j.eyes.scale.y);
  j.partnerEyes.position.y = 0.012 * (1 - j.partnerEyes.scale.y);
  hips.position.y +=
    rise * impact - 0.058 * charge + (spiritWalk ? 0.14 + 0.055 * breath : 0.053 * Math.abs(sway));
  if (!spiritWalk) walk(j, f);
  if (!spiritWalk) hips.position.y -= 0.047 * walking;
  hips.rotation.y -= 0.156 * wind * charge - 0.079 * wind * impact;
  hips.position.x += 0.029 * wind * charge - 0.036 * wind * impact;
  hips.position.z += 0.042 * sway + 0.13 * impact - 0.096 * charge;
  body.rotation.set(
    0.045 + 0.06 * walking + 0.028 * breath - 0.218 * charge + 0.169 * impact + 0.084 * echo,
    rad * (rest[3] * (1 - 0.91 * release) + 4 * idle) + 0.112 * sway + wind * (charge - 0.289 * echo),
    0.034 * idle - 0.079 * sway + wind * 0.114 * charge,
  );
  head.rotation.set(
    -0.061 - 0.035 * idle - 0.368 * body.rotation.x - 0.119 * impact,
    -body.rotation.y * 0.73 + 0.082 * idle,
    -0.466 * body.rotation.z + 0.034 * breath,
  );
  tail.rotation.set(
    -0.088 + 0.052 * idle + 0.205 * walking + 0.207 * impact,
    0.147 * follow + 0.13 * wind * echo,
    0.097 * idle + 0.248 * echo,
  );
  crest.rotation.set(0.063 * idle + 0.109 * sway + 0.308 * charge - 0.224 * echo, 0, 0.038 * breath);
  for (const { s, shoulder, elbow, hand, tool, ribbon } of arms) {
    const main = s === 1;
    const armSwing = (main ? 0.304 : 0.663) * s * sway;
    const lift = main ? reach : cast ? reach * 0.823 : 21;
    const fore = main ? 29 : 19;
    shoulder.rotation.set(
      armSwing +
        rad * (-8 - 4 * breath + back * (main ? 0.61 : -0.47) * charge - (lift - 9) * release + 8 * echo),
      rad * (main ? twist : -twist) * (0.265 * charge - 0.034 * impact),
      s * (0.218 + 0.023 * idle + (sturdy ? 0.111 : 0) + 0.218 * charge + (main ? 0.021 : 0.231) * release),
    );
    elbow.rotation.x = rad * (-fore + 6 * idle - 17 * charge + (fore - 9) * release) - 0.16 * walking;
    const delayed = sin(pace - 0.59) * walking;
    elbow.rotation.x += s * 0.122 * delayed - 0.093 * echo;
    hand.rotation.x = 0.062 * breeze + 0.134 * delayed - 0.17 * charge + 0.113 * echo;
    hand.rotation.z = s * (0.056 * idle + 0.071 * echo);
    ribbon.rotation.set(
      0.149 * idle + 0.47 * walking - 0.243 * charge + 0.387 * release,
      0.095 * breath,
      s * (0.085 + 0.074 * breeze + 0.23 * echo) + 0.102 * follow,
    );
    let tilt = main
      ? rest[4] + 4 * breath - 43 * charge + (pitch - rest[4]) * release + 8 * echo
      : 10 + 5 * idle;
    let roll = -s * (9 + 6 * idle) * (1 - impact) - twist * charge * 0.64 + twist * echo * 0.3;
    let yaw = main ? -6 + twist * 0.61 * charge + 6 * impact : 6;
    if (!main && ['diem_vuong', 'hon_truong_ba', 'chu_cuoi'].includes(id)) {
      shoulder.rotation.set(-0.374, -0.18, -0.078);
      elbow.rotation.set(-0.917, -0.263, 0.126);
      tilt = id === 'diem_vuong' ? -24 : 0;
      roll = 0;
      yaw = 9;
    }
    if (main && id === 'diem_vuong' && cast) {
      shoulder.rotation.y += 0.856 * charge;
      tilt -= 41 * charge;
      roll += 71 * charge;
    }
    if (main && id === 'thang_bom') {
      // Fan snaps edge-on through the centre, then turns its broad leaf forward.
      yaw += 91 * charge - 74 * echo;
      shoulder.rotation.y += 0.71 * charge - 0.389 * echo;
      roll += 34 * charge - 38 * echo;
    }
    if (id === 'ong_ba_bi') {
      if (!main) {
        shoulder.rotation.x = -0.95;
        elbow.rotation.x = -1.285;
      } else {
        tilt = 4 * breath - 27 * charge + 13 * impact;
        roll = 13 * idle + 38 * echo;
      }
    }
    if (main && id === 'so_dua' && !active) {
      tilt = 0;
      roll = 77;
      shoulder.rotation.x = -0.649;
      elbow.rotation.x = -1.68;
    }
    if (main && id === 'than_tru_troi' && cast) {
      shoulder.rotation.x += 0.496 * impact;
      tilt = 5 - 52 * charge + 3 * echo;
      roll = -7 - 35 * charge;
    }
    if (id === 'chu_teu') {
      shoulder.rotation.z += s * (0.422 + 0.537 * charge + 0.438 * echo);
      shoulder.rotation.x += s * 0.234 * cos(t * 4.1);
    }
    if (id === 'chuc_nu' || id === 'ong_to_ba_nguyet') {
      shoulder.rotation.x -= 0.452 + 0.179 * s * sin(t * 4);
      shoulder.rotation.z += s * (-0.193 + 0.485 * release);
    }
    if (id === 'ma_da') shoulder.rotation.x -= 0.329 + 0.172 * s * idle;
    if (id === 'phap_van') shoulder.rotation.z += s * (0.42 + 0.411 * release);
    if (id === 'chang_ngoc_may_man' && cast) shoulder.rotation.z += s * 1.18 * impact;
    if (main && id !== 'chang_ngoc_may_man' && id !== 'chu_teu') {
      shoulder.rotation.y -= 0.36 * impact;
      shoulder.rotation.z -= 0.116 * impact;
      if (id === 'phap_loi') roll -= 14 * (1 - release);
      if (id === 'than_tru_troi' || id === 'ho_phap' || id === 'phap_loi') yaw -= 6 * impact;
    }
    grip(hand, tool, j.root, tilt + (0.066 * delayed) / rad, yaw, roll);
  }
  switch (id) {
    case 'ong_ba_bi':
      body.rotation.x += 0.205 + 0.158 * impact;
      tail.rotation.z -= 0.136 * charge + 0.331 * impact;
      break;
    case 'so_dua': {
      const shell = f.transformed ? 0 : 1;
      hips.position.y -= 0.146 * shell;
      body.scale.setScalar(0.632 + 0.368 * (1 - shell));
      body.position.set(0, shell * -0.068, shell * 0.273);
      // Counter-scale the shell so the child stays seated inside while rolling.
      charm.position.set(0, 0.182, -0.363);
      charm.scale.setScalar(shell * 1.56);
      const roll = cast ? tau * smooth(p, 0.133, 0.858) : 0;
      charm.rotation.x = 0.54 * sin(pace) * walking;
      for (const leg of j.legs) leg.thigh.scale.setScalar(1 - shell);
      if (cast && !f.transformed) body.rotation.x += roll;
      break;
    }
    case 'banh_chung_banh_giay': {
      hips.position.y -= 0.198;
      const split = cast ? smooth(p, 0.118, 0.501) : 0;
      body.rotation.z += 0.158 * idle - 0.255 * charge;
      spirit.position.x += 0.211 * impact;
      spirit.position.y += 0.068 * sin(phase * 1.43) + 0.212 * charge;
      spirit.rotation.z = -0.197 * breath - tau * split;
      if (cast) body.scale.set(1 + 0.249 * impact, 1 + 0.218 * impact, 1);
      break;
    }
    case 'phap_loi':
      crest.rotation.x += 0.382;
      break;
    case 'chang_ngoc_may_man':
      if (cast) {
        body.rotation.z -= 0.961 * impact;
        body.rotation.x += 0.431 * impact;
        j.legs[0].thigh.rotation.x -= 1.172 * impact;
      }
      break;
    case 'co_tien_oc': {
      const hide = f.hidden ? 1 : cast ? smooth(p, 0.31, 0.586) * (1 - smooth(p, 0.682, 0.993)) : 0;
      body.scale.setScalar(1 - 0.81 * hide);
      hips.position.y -= 0.196 * hide;
      charm.position.x += 0.318 * hide;
      charm.position.z += 0.423 * hide;
      charm.scale.setScalar((1 + 0.21 * hide) / (1 - 0.81 * hide));
      charm.rotation.z = 0.132 * breath + (cast ? tau * smooth(p, 0.271, 0.779) : 0);
      for (const leg of j.legs) leg.thigh.scale.setScalar(1 - hide);
      break;
    }
    case 'cay_tre_tram_dot':
      body.scale.y = 1 + 0.031 * breath - 0.183 * charge + 0.201 * impact;
      head.rotation.z += 0.102 * idle;
      break;
    case 'coc_kien_troi':
      hips.position.y += 0.17 * Math.max(0, sin(pace)) * walking;
      head.scale.set(1 + 0.156 * charge, 1 + 0.126 * charge, 1 + 0.274 * charge);
      if (cast) head.rotation.x -= 0.619 * release;
      break;
    case 'chu_cuoi':
      tail.rotation.y += 0.173 * idle;
      if (cast) j.legs[0].thigh.rotation.x -= 0.58 * charge;
      break;
    case 'ong_to_ba_nguyet':
      companion.rotation.set(
        0.055 * breath - 0.165 * charge,
        -0.263 + 0.183 * release,
        0.092 * idle - 0.139 * impact,
      );
      companion.position.y += 0.052 * cos(pace) * walking + 0.033 * idle;
      otherHead.rotation.y = -0.222 + 0.224 * idle;
      charm.rotation.z += 0.173 * breath;
      charm.scale.setScalar(1 + 0.34 * release);
      body.rotation.y *= 0.41;
      break;
    case 'ma_da':
      if (cast) {
        hips.position.y -= 0.476 * charge;
        body.rotation.x += 0.708 * charge - 0.433 * echo;
        tail.rotation.x += 0.774 * charge;
      }
      break;
    case 'chuc_nu':
      charm.rotation.z = 0.052 * idle + 0.137 * charge;
      break;
    case 'phap_van':
      spirit.rotation.y = 0.266 * t + (cast ? tau * smooth(p, 0.115, 0.888) : 0);
      break;
    case 'ho_phap':
      if (cast) hips.position.y -= 0.12 * impact;
      break;
    case 'hon_truong_ba':
      if (cast) hips.rotation.y = tau * smooth(p, 0.066, 0.475);
      break;
    case 'than_tru_troi':
      if (cast) {
        hips.position.y += 0.273 * charge;
        body.rotation.x += 0.419 * impact;
      }
      break;
  }
}

function beasts(id: AnimalId, j: Skeleton, f: Frame) {
  const { body, head, hips, crest, tail, charm, spirit } = j;
  const { breath, idle, walking, pace, phase, p, cast, impact, charge, release, echo, rest, stroke } = f;
  const [back, reach, twist, pitch, rise] = stroke;
  const strut = walking * rest[2] * rad;
  const nod = back * rad * charge;
  body.rotation.set(
    0.033 * breath - nod * 0.31 + release * reach * 0.002,
    0.061 * idle + rad * (rest[3] * (1 - release) + twist * (charge - 0.219 * echo)),
    0.045 * strut * sin(pace) - 0.026 * breath,
  );
  hips.position.y += rise * impact - 0.079 * charge;
  hips.position.z += 0.0031 * reach * impact - 0.11 * charge;
  head.rotation.set(
    0.075 * idle - nod * 0.473 + rad * pitch * 0.35 * release,
    0.123 * breath - 0.78 * body.rotation.y,
    0.045 * idle + 0.085 * echo,
  );
  crest.rotation.set(0.108 * breath + 0.119 * strut + 0.239 * echo, 0.087 * idle, 0);
  tail.rotation.set(
    0.125 * breath + 0.294 * charge - 0.184 * impact,
    0.225 * idle + 0.431 * strut * cos(pace) + 0.65 * echo,
    0.056 * idle,
  );
  charm.rotation.x = 0.104 * idle - 0.519 * charge + 0.322 * impact;
  if (isQuadruped(id)) {
    const bound = id === 'ngua_chin_hong_mao' || id === 'ky_lan';
    const rear = bound && cast ? 0.66 * charge + 0.21 * impact : 0;
    hips.position.y += strut * 0.128 * Math.abs(sin(pace)) + 0.228 * rear;
    body.rotation.x -= rear;
    body.rotation.z += 0.047 * walking * cos(pace);
    body.rotation.x += walking * (bound ? 0.088 : 0.037) * sin(pace * 2 - 0.441);
    head.rotation.x -= 0.073 * walking * sin(pace * 2 - 0.64);
    tail.rotation.y += 0.19 * walking * sin(pace - 0.48);
    for (let i = 0; i < 2; i++) {
      const { s, shoulder, elbow, hand } = j.arms[i],
        { thigh, shin, foot } = j.legs[i];
      const step = pace + (bound ? s * 0.39 : 0);
      const trot = s * strut * sin(step);
      const knee = strut * Math.max(0, s * cos(pace));
      const hock = strut * Math.max(0, -s * cos(pace));
      shoulder.rotation.x = -trot - 0.358 * knee - 0.865 * rear - (i === 1 ? 0.401 : 0.13) * impact;
      elbow.rotation.x = 0.881 * knee + 0.471 * rear + 0.266 * charge;
      hand.rotation.x = -(body.rotation.x + shoulder.rotation.x + elbow.rotation.x) * 0.738;
      thigh.rotation.x = trot - 0.44 * hock - 0.237 * release;
      shin.rotation.x = 0.839 * hock + 0.451 * release;
      foot.rotation.x = -(thigh.rotation.x + shin.rotation.x) * 0.82;
    }
    switch (id) {
      case 'nghe_da':
        if (cast) {
          body.rotation.x -= 0.419 * charge;
          head.rotation.x -= 0.385 * release;
          tail.rotation.z += 0.338 * impact;
        }
        break;
      case 'ngua_chin_hong_mao':
        head.rotation.x += 0.24 * charge;
        j.arms[1].shoulder.rotation.x -= 0.823 * impact;
        if (cast) {
          tail.rotation.x += 0.633 * release;
          hips.rotation.z -= 0.19 * echo;
        }
        break;
      case 'trau_vang_ho_tay':
        head.rotation.x += 0.562 * charge - 0.5 * impact;
        body.rotation.x += 0.224 * charge;
        hips.position.z += 0.181 * impact;
        charm.rotation.z = 0.3 * sin(phase * 1.67) + 0.46 * impact;
        break;
      case 'ky_lan':
        head.rotation.x -= 0.524 * release;
        if (cast) {
          j.arms[0].elbow.rotation.x += 1.056 * impact;
          tail.rotation.z += 0.4 * charge;
        }
        break;
    }
    return;
  }
  if (id === 'ca_chep_hoa_rong') {
    const dragon = Number(f.transformed);
    hips.position.y += 0.085 * breath + 0.182 * dragon;
    hips.rotation.z = 0.197 * idle + 0.253 * sin(pace) * strut;
    body.rotation.y += 0.19 * sin(phase * 1.4) + 0.29 * strut * sin(pace);
    if (cast) hips.rotation.x = -tau * smooth(p, 0.117, 0.529);
    tail.rotation.y += 0.517 * sin(phase * 2.1) + 0.8 * strut * sin(pace);
    tail.position.z -= 0.32 * dragon;
    spirit.scale.setScalar(dragon);
    crest.scale.setScalar(0.038 + 0.962 * dragon + 0.19 * charge);
    for (const { s, shoulder } of j.arms) {
      shoulder.rotation.set(
        0.21 * idle,
        s * (0.369 * breath - 0.71 * release),
        s * (0.316 * idle + 0.642 * charge - 0.374 * impact),
      );
    }
    return;
  }
  const flying = id === 'chim_lac' || id === 'chim_than_an_khe';
  hips.position.y += flying ? 0.124 + 0.086 * breath + 0.186 * walking : 0.079 * Math.abs(strut * sin(pace));
  if (id === 'chim_lac' && f.hidden) hips.position.y += 0.318 * (1 - impact);
  if (id === 'ga_chin_cua' && cast) {
    hips.rotation.y = tau * smooth(p, 0.138, 0.5);
    hips.rotation.z = -0.31 * impact;
  }
  if (id === 'bach_ke_tinh' && cast) {
    head.rotation.x -= 1.018 * release;
    body.rotation.x -= 0.305 * impact;
    crest.rotation.z += 0.281 * sin(phase * 3.5) * impact;
  }
  if (id === 'chim_than_an_khe') {
    head.rotation.x += 0.418 * impact;
    charm.rotation.z = 0.268 * breath + 0.476 * echo;
  }
  if (!flying) walk(j, f);
  else
    for (const { s, thigh, shin } of j.legs) {
      thigh.rotation.x = 0.617 + 0.08 * breath + 0.25 * walking + 0.216 * s * idle - 0.749 * impact;
      shin.rotation.x = 0.476 - 0.511 * impact;
    }
  if (id === 'ga_chin_cua') {
    j.legs[1].thigh.rotation.x -= 1.081 * impact;
    j.legs[1].shin.rotation.x -= 0.32 * impact;
  }
  for (const { s, shoulder, elbow } of j.arms) {
    const flap =
      sin(phase * (id === 'chim_lac' ? 1.51 : 2.04)) * (flying ? 0.35 : 0.078) + 0.45 * strut * sin(pace);
    const fold = flying ? (id === 'chim_lac' ? 0.017 : -0.334) : -0.968;
    shoulder.rotation.z =
      s * (fold * (1 - release) + flap * (1 - impact) + 0.842 * charge - 0.396 * impact + 0.536 * echo);
    shoulder.rotation.y = s * ((flying ? 0.281 : 0.725) * (1 - release) + 0.147 * idle - 0.33 * charge);
    const wingBeat = phase * (id === 'chim_lac' ? 1.51 : 2.04);
    elbow.rotation.z =
      s *
      ((flying ? -0.167 : -0.294) +
        (flying ? 0.399 : 0.145) * sin(wingBeat - 0.9) +
        0.277 * strut * sin(pace - 0.817) -
        0.399 * release);
    elbow.rotation.y = s * (flying ? 0.08 : 0.346) * (1 - impact);
  }
}

export function festivalRig(id: FestivalId, detail = false, star = 1, live?: CombatUnit) {
  const j = skeleton();
  const { root, joints, hips } = j;
  const height = isAnimal(id) ? 1 : wardrobe[id][5];
  root.scale.setScalar(height);
  const mesh = dress(
    'festival/' + id,
    root,
    joints,
    star,
    detail,
    (kit) => {
      const k = craft(kit, true);
      if (isAnimal(id)) animal(k, id, j);
      else villager(k, id, j);
    },
    'articulated',
  );
  const [parent, tip] = emitter(id, j);
  const shine = castLight(id, parent, undefined, tip);
  const anchors = joints.map((q) => q.position.clone());
  const [rest, attack, special] = acting[id];
  const timing = festivalTiming[id];
  const releaseAt = (0.5 * timing.release) / timing.impact;
  // State and scratch values are reused. Arbitrary scrubs have no pose history.
  const f: Frame = {
    t: 0,
    p: 0,
    walking: 0,
    pace: 0,
    breath: 0,
    idle: 0,
    phase: 0,
    active: false,
    cast: false,
    charge: 0,
    release: 0,
    impact: 0,
    echo: 0,
    hit: 0,
    fall: 0,
    transformed: false,
    hidden: false,
    rest,
    stroke: attack,
  };
  function pose(t: number, mode: string, p: number, flash = false, _draw?: number, m?: Motion) {
    for (let i = 0; i < joints.length; i++) {
      const q = joints[i];
      q.position.copy(anchors[i]);
      q.rotation.set(0, 0, 0);
      q.scale.set(1, 1, 1);
    }
    f.t = t;
    f.walking = m?.move ?? Number(mode === 'walk');
    f.pace = (m?.cycle ?? t) * tau * rest[1];
    f.phase = t * tau * rest[0];
    f.breath = sin(f.phase);
    f.idle = cos(f.phase * 0.71);
    f.active = mode === 'cast' || mode === 'attack';
    f.cast = mode === 'cast';
    f.stroke = f.cast ? special : attack;
    f.p = f.active ? Math.min(1, Math.max(0, p)) : 0;
    const at = f.cast ? releaseAt : 0.389;
    f.charge = smooth(f.p, 0, at * 0.744) * (1 - smooth(f.p, at * 0.744, 0.492));
    f.release = smooth(f.p, at * 0.74, 0.496) * (1 - smooth(f.p, 0.567, 0.966));
    f.impact = smooth(f.p, at * 0.933, 0.5) * (1 - smooth(f.p, 0.5, 0.841));
    f.echo = smooth(f.p, 0.51, 0.648) * (1 - smooth(f.p, 0.648, 0.989));
    f.fall = m?.fall ?? Number(mode === 'death');
    f.hit = m?.hit ?? Number(mode === 'hit');
    f.transformed = !!live?.transformed;
    f.hidden = !!(live?.hiddenUntil && live?.dodge);
    hips.position.y += 0.018 * f.breath;
    if (isAnimal(id)) beasts(id, j, f);
    else people(id, j, f);
    hips.rotation.x -= 0.283 * f.hit + 1.338 * f.fall;
    hips.position.y -= 0.424 * f.fall;
    hips.position.z -= 0.131 * f.hit;
    if (mode === 'stun') j.head.rotation.z += 0.228 * sin(16 * t);
    shine(f.active, f.p);
    mesh.sync(flash || !!live?.hitFlash);
  }
  pose(0, 'idle', 0);
  return { root, pose, joints, anchors, dispose: mesh.dispose };
}
