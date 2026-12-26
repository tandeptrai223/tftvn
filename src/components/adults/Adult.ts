import { dress } from '../models3d/Toon';
import { type Adult, profiles, skeleton, studio, sin, cos, PI } from './Studio';
import { guardian } from './Guardians';
import { bird } from './Sky';
import { swimmer, turtle } from './Water';
import { village, wealth } from './Folk';

// Stride frequency in radians per second, independent of render rate.
const tempo: Record<Adult, number> = {
  nghe: 9,
  ho: 8,
  cao: 12,
  ngua: 10,
  lan: 9.5,
  trau: 7,
  phuong: 5.3,
  lac: 3.8,
  vang: 6.6,
  hac: 4.6,
  ke: 12,
  ong: 4,
  chep: 8,
  quy: 5,
  rua: 3.6,
  coc: 8,
  banh: 8,
  dua: 6,
};
export function adultRig(id: Adult, detail: boolean) {
  const b = skeleton();
  const { root, joints, body, head, jaw, legs, feet, tails, crest, fx, charm, train } = b;
  if (id === 'ong' || id === 'chep') tails[0].add(tails[1]);
  const mesh = dress(
    'adult-' + id,
    root,
    joints,
    1,
    detail,
    (kit) => {
      const k = studio(kit);
      switch (id) {
        case 'phuong':
        case 'lac':
        case 'vang':
        case 'hac':
        case 'ke':
          bird(id, k, b);
          break;
        case 'quy':
        case 'rua':
          turtle(id === 'rua', k, b);
          break;
        case 'chep':
        case 'ong':
          swimmer(id === 'ong', k, b);
          break;
        case 'banh':
        case 'dua':
          village(id === 'banh', k, b);
          break;
        case 'coc':
          wealth(k, b);
          break;
        default:
          guardian(id, k, b);
      }
    },
    'articulated',
  );
  const rest = joints.map((j) => j.position.clone());
  let t = 0,
    gait = 0,
    run = 0,
    roll = 0;
  function pose(dt: number, moving: boolean, elapsed: number) {
    t += dt;
    run += (Number(moving) - run) * (1 - Math.exp(-8 * dt));
    gait += dt * tempo[id] * (0.29 + 0.71 * run);
    const win = elapsed > 0 && elapsed < 2.6 ? sin((PI * elapsed) / 2.6) ** 2 : 0;
    const breath = sin(2.4 * t),
      stride = sin(gait),
      lift = stride * stride * run;
    for (let i = 0; i < joints.length; i++) {
      const j = joints[i];
      j.position.copy(rest[i]);
      j.rotation.set(0, 0, 0);
      j.scale.setScalar(1);
    }
    head.rotation.y = 0.088 * sin(t * 1.42);
    head.rotation.x = 0.037 * breath;
    body.scale.y = 1 + 0.012 * breath;
    switch (id) {
      case 'nghe':
      case 'ho':
      case 'cao':
      case 'ngua':
      case 'lan':
      case 'trau': {
        const gallop = id === 'ngua' || id === 'ho' || id === 'lan';
        const rear = win * (id === 'ngua' ? 0.74 : id === 'nghe' ? 0.27 : id === 'lan' ? 0.32 : 0);
        const step = id === 'trau' ? 0.36 : id === 'cao' ? 0.49 : 0.58;
        body.position.y = (gallop ? 0.16 : 0.077) * lift + 0.5 * rear;
        body.rotation.x = -rear + (gallop ? 0.096 : 0.026) * run * cos(gait);
        body.rotation.z = 0.033 * run * stride;
        for (let i = 0; i < 4; i++) {
          const front = i < 2,
            phase = gait + (gallop ? (i % 2) * 0.9 + (front ? 0 : PI) : i === 1 || i === 2 ? PI : 0);
          legs[i].rotation.x = step * sin(phase) * run - (front ? rear * 0.61 : 0);
          feet[i].rotation.x = (front ? 1 : -1) * (0.67 * run * Math.max(0, cos(phase)) + (front ? rear : 0));
          legs[i].position.y += 0.073 * run * Math.max(0, cos(phase));
        }
        charm.rotation.z = 0.18 * sin(gait + 0.6) * run + 0.055 * breath;
        tails[0].rotation.y = 0.43 * sin(t * 2.7);
        tails[0].rotation.x = 0.11 * breath + 0.29 * run;
        if (id === 'cao') {
          head.rotation.z = 0.16 * sin(1.58 * t) * (1 - run);
          head.rotation.x -= 0.27 * win;
          for (let i = 0; i < 9; i++) {
            const f = t * 2.4 + i * 0.74;
            tails[i].rotation.set(
              0.115 * sin(f) - 0.48 * run + 0.12 * win,
              0.13 * cos(f),
              0.075 * sin(f + 0.86) + (i - 4) * (0.05 * run - 0.04 * win),
            );
          }
        } else if (id === 'ngua') {
          head.rotation.x += 0.42 * win - 0.09 * run * stride;
          jaw.rotation.x = 0.37 * win;
          fx.scale.setScalar(0.00001 + win * (1 + 0.12 * sin(t * 37)));
          fx.rotation.z = 0.12 * sin(t * 11);
        } else if (id === 'ho') {
          const crouch = Math.max(0, sin(t * 2.6)) ** 4 * (1 - run);
          const leap = run * Math.max(0, cos(gait)) ** 2;
          body.position.y += 0.315 * win - 0.132 * crouch + 0.203 * leap;
          legs[0].rotation.x -= 0.49 * leap;
          legs[1].rotation.x -= 0.49 * leap;
          head.rotation.x += 0.14 * crouch - 0.34 * win;
          jaw.rotation.x = 0.52 * win;
          tails[0].rotation.y = 0.76 * sin(2 * t);
        } else if (id === 'trau') {
          head.rotation.x += 0.34 * run + 0.16 * (1 + sin(1.7 * t)) - 0.39 * win;
          head.rotation.y += 0.32 * win * sin(t * 8);
          body.rotation.z += 0.048 * stride * run;
        } else if (id === 'lan') {
          body.position.y += 0.22 * run + 0.24 * win;
          head.rotation.y += 0.24 * sin(1.68 * t);
          head.rotation.x -= 0.24 * win;
          tails[0].rotation.z = 0.25 * breath;
        } else {
          jaw.rotation.x = 0.08 + 0.38 * win;
          head.rotation.z = 0.1 * sin(t * 2) + 0.19 * win * sin(t * 10);
          head.rotation.x -= 0.18 * win;
          charm.rotation.x = 0.49 * sin(t * 9) * win;
        }
        break;
      }
      case 'phuong':
      case 'lac':
      case 'vang':
      case 'hac':
      case 'ke': {
        const crane = id === 'hac',
          cock = id === 'ke',
          glide = id === 'lac';
        const fly = cock ? 0 : run,
          open = Math.max(fly, win);
        const flap = glide ? 0.34 : crane ? 0.57 : 0.81;
        body.position.y = fly * (0.41 - 0.1 * stride) + win * (cock ? 0.06 : 0.2) + (cock ? 0.072 * lift : 0);
        body.rotation.x = fly * (glide ? 0.28 : 0.17) - win * 0.1;
        body.rotation.z = fly * (glide ? 0.25 : 0.075) * sin(t * 2);
        for (let i = 0; i < 2; i++) {
          const s = i ? 1 : -1;
          legs[i].rotation.z =
            s *
            ((1 - open) *
              ((cock ? -0.84 : crane ? -0.6 : id === 'phuong' ? 0.22 : glide ? -0.16 : 0.08) + 0.096 * breath) +
              flap * open * sin(gait + win * 2) +
              win * 0.39);
          legs[i].rotation.y = s * (0.29 * (1 - open) + 0.09 * cos(gait));
          legs[i + 2].rotation.x = fly * 0.76 + (cock ? s * 0.58 * run * stride : 0);
          feet[i + 2].rotation.x = fly * 0.39;
        }
        if (crane) {
          const balance = 0.5 * (1 + sin(1.53 * t)) * (1 - open);
          legs[2].rotation.x -= 0.88 * balance;
          feet[2].rotation.x += 1.89 * balance;
          head.rotation.x += 0.21 * balance;
        } else if (cock) {
          const peck = Math.max(0, cos(3.1 * t)) ** 8 * (1 - open);
          body.rotation.x += 0.31 * peck;
          head.rotation.x += 0.46 * peck - 0.54 * win;
          head.position.z += 0.11 * run * stride;
        } else if (id === 'vang') {
          charm.rotation.z = t * 0.39 + win * PI;
          charm.scale.setScalar(1 + 0.18 * win);
        } else if (glide) head.rotation.y += 0.24 * sin(2 * t);
        else crest.rotation.x = 0.14 * breath - 0.31 * win;
        jaw.rotation.x = (cock ? 0.54 : 0.22) * win;
        for (let i = 0; i < 9; i++) {
          tails[i].rotation.x = 0.094 * sin(2.5 * t + 0.38 * i) - 0.27 * fly + 0.14 * win;
          tails[i].rotation.z = (i - 4) * (0.057 * fly - 0.042 * win) + 0.048 * breath;
        }
        break;
      }
      case 'ong':
      case 'chep': {
        const whale = id === 'ong';
        body.position.y = 0.11 * breath + win * (whale ? 0.18 : 0.42);
        body.rotation.x = 0.073 * sin(gait - 0.8) - win * (whale ? 0.22 : 0.42);
        body.rotation.y = whale ? 0.08 * stride : 0.22 * stride;
        body.rotation.z = win * (whale ? 0.14 : 0.34) * sin(5 * t);
        for (let i = 0; i < 2; i++) {
          legs[i].rotation.z = (i ? 1 : -1) * (0.24 * cos(gait) + 0.33 * win);
          const wave = (0.19 + 0.24 * run) * sin(gait - i * 1.2);
          if (whale) tails[i].rotation.x = wave;
          else tails[i].rotation.y = wave;
        }
        crest.scale.setScalar(0.00001 + (0.36 + 0.12 * breath) * (1 - win) + win);
        jaw.rotation.x = 0.16 * win;
        break;
      }
      case 'rua':
      case 'quy': {
        const swim = id === 'rua';
        body.position.y = swim ? 0.19 + 0.074 * breath + 0.22 * win : 0.045 * lift;
        body.rotation.z = (swim ? 0.11 : 0.048) * run * stride;
        head.rotation.x = 0.069 * sin(1.67 * t) - 0.36 * win;
        head.position.y += 0.17 * win;
        head.rotation.y = 0.19 * sin(t * 1.2);
        charm.position.y += win * 0.54;
        charm.rotation.y = win * PI * 2;
        for (let i = 0; i < 4; i++) {
          if (swim) {
            const f = gait + (i < 2 ? 0 : 1.48),
              s = i % 2 ? 1 : -1;
            legs[i].rotation.y = s * (0.21 + 0.41 * run) * sin(f);
            legs[i].rotation.z = s * (0.21 * cos(f) + 0.41 * win);
          } else {
            const f = gait + (i === 1 || i === 2 ? PI : 0);
            legs[i].rotation.x = 0.38 * run * sin(f);
            legs[i].position.y += 0.093 * run * Math.max(0, cos(f));
            feet[i].rotation.x = -legs[i].rotation.x;
          }
        }
        break;
      }
      case 'coc': {
        const jump = Math.max(0, stride) * run + 0.38 * win;
        body.position.y = 0.58 * jump;
        body.scale.y += 0.11 * jump + 0.15 * run * Math.min(0, stride);
        head.scale.y += 0.043 * breath;
        for (let i = 0; i < 4; i++) legs[i].rotation.x = jump * (i < 2 ? -0.55 : 0.81);
        charm.position.y += 0.37 * sin(t * 6) * win;
        charm.rotation.y = 2 * PI * win;
        charm.scale.setScalar(0.00001 + win);
        break;
      }
      case 'banh': {
        body.position.y = 0.104 * lift;
        body.rotation.y = 0.16 * stride * run + 0.49 * win * sin(t * 8);
        head.rotation.z = 0.13 * breath;
        for (let i = 0; i < 2; i++) {
          const s = i ? 1 : -1,
            thrust = win * Math.max(0, s * cos(t * 8));
          legs[i + 2].rotation.x = s * 0.43 * run * stride;
          legs[i].rotation.x = s * 0.32 * run * stride - 0.32 * win + 0.071 * breath;
          feet[i].rotation.y = -s * 0.54 * (1 - thrust);
          legs[i].position.z += 0.29 * thrust;
        }
        break;
      }
      case 'dua': {
        // Finish the last revolution before planting the feet again.
        if (moving) roll = (roll + dt * 6.8) % (2 * PI);
        else if (roll > 0) {
          roll += dt * 8;
          if (roll >= 2 * PI) roll = 0;
        }
        body.rotation.x = roll;
        body.position.y = 1 - cos(roll);
        body.position.z = -sin(roll);
        body.rotation.z = 0.064 * breath + 0.12 * win * sin(t * 6);
        crest.rotation.z = 0.128 * sin(t * 3);
        charm.position.y += 0.037 * breath;
        legs[0].rotation.x = legs[1].rotation.x = -0.047 * breath;
        legs[2].scale.y = legs[3].scale.y = 1 - 0.49 * run;
        train.position.y += 0.59 * win;
        train.rotation.z = 0.22 * sin(t * 6);
        train.scale.setScalar(0.00001 + win);
        break;
      }
    }
    mesh.sync(false);
  }
  pose(0, false, 0);
  return { root, pose, height: profiles[id][0], dispose: mesh.dispose };
}
