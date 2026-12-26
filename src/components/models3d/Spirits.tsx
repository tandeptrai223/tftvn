import { useMemo, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useMotion, type Motion } from './Motion';
import { castLight } from './CastLight';
import * as T from 'three';
import type { HeroId } from '../../data/heroes';
import { dress, dark, ivory, gold, sides, jade, ruby } from './Toon';
import { buildExpansionSpirit, isExpansionSpirit } from './ExpansionSpirits';
import type { HeroModelProps } from './types';
export function spirit(id: HeroId, detail: boolean, star: number) {
  if (isExpansionSpirit(id)) return buildExpansionSpirit(id, detail, star);
  const fox = id === 'ho_tinh',
    turtle = id === 'kim_quy',
    snake = id === 'thuong_luong',
    whale = id === 'ca_ong',
    fish = id === 'ngu_tinh',
    brute = id === 'chan_tinh',
    horse = id === 'thanh_giong';
  const root = new T.Group(),
    torso = new T.Group(),
    face = new T.Group(),
    jaw = new T.Group();
  root.add(torso);
  torso.add(face);
  face.add(jaw);
  const arms = Array.from({ length: 4 }, () => new T.Group()),
    tails = Array.from({ length: fox ? 9 : snake ? 7 : 1 }, () => new T.Group());
  torso.add(...arms, ...tails);
  const iceColor = '#c2fcff';
  const white = '#fff5ed',
    teal = '#078588',
    plum = '#71387d',
    fire = '#ff5520';
  const body = fox
    ? white
    : turtle
      ? '#d79332'
      : snake
        ? teal
        : whale
          ? '#297cc9'
          : fish
            ? '#273676'
            : brute
              ? '#416c3d'
              : '#36425a';
  const eye = fox ? '#ff1648' : snake ? '#effe19' : whale ? '#4fffff' : fish ? '#ff290c' : '#ffa510';
  const headY = horse
    ? 1.06
    : turtle
      ? 0.84
      : whale
        ? 0.92
        : fish
          ? 1.02
          : brute
            ? 1.37
            : snake
              ? 1.35
              : 1.08;
  face.position.set(0, headY, brute ? 0.13 : horse ? 0.71 : turtle ? 0.62 : fox ? 0.39 : 0.31);
  const size = horse ? 0.64 : whale || fish ? 1.31 : snake ? 0.91 : 1;
  face.scale.setScalar(
    size * (brute ? 0.817 : fox ? 0.828 : turtle ? 0.879 : snake ? 0.876 : horse ? 0.949 : 0.912),
  );
  const gaze = new T.Group();
  face.add(gaze);
  gaze.position.y = fish ? 0.079 : 0.012;
  torso.scale.set(
    brute ? 1.084 : fox ? 0.952 : 1,
    horse ? 1 : brute ? 1.137 : fox ? 1.094 : 1,
    fish ? 1.128 : whale ? 1.206 : 1,
  );
  const suit = dress(
    id + 'spirit',
    root,
    [torso, face, jaw, ...arms, ...tails, gaze],
    star,
    detail,
    (k) => {
      const { ball, link, set, point, ring, jewel, path } = k;
      set(face);
      if (whale || fish) {
        if (whale) {
          path('#79e7ff', 0.034, [0, 0.38, 0], [0.05, 0.65, 0], [0.19, 0.54, 0.02]);
          path('#aeffff', 0.03, [0, 0.38, 0], [-0.06, 0.65, 0], [-0.17, 0.57, 0.03]);
        } else {
          link('#197fbd', [0, 0.21, -0.24], [0, 0.74, -0.42], 0.22, 0);
          path(jade, 0.025, [0, 0.35, 0.03], [0, 0.69, 0.13], [0, 0.56, 0.49]);
          ball('#eeff86', [0, 0.54, 0.49], [0.066, 0.07, 0.07]);
          ball('#450e2a', [0, -0.17, 0.4], [0.341, 0.21, 0.14]);
          for (let i = -2; i <= 2; i++)
            point(white, [i * 0.117, -0.097, 0.516 - 0.013 * i * i], [0.062, 0.13, 0.033]);
        }
      } else {
        ball(
          horse ? dark : brute ? '#b6a364' : ivory,
          [0, -0.16, 0.34],
          [fox ? 0.237 : brute ? 0.352 : 0.309, brute ? 0.172 : 0.138, horse ? 0.43 : 0.23],
        );
        if (fox) {
          ball('#50203e', [0, -0.118, 0.567], [0.055, 0.037, 0.032]);
          ball('#ffcaec', [-0.014, -0.109, 0.596], [0.014, 0.008, 0.006]);
          for (const s of sides)
            path(
              '#782254',
              0.009,
              [0, -0.15, 0.576],
              [s * 0.041, -0.178, 0.574],
              [s * 0.099, -0.151, 0.556],
            );
        } else if (!turtle && !snake) ball(dark, [0, -0.099, horse ? 0.73 : 0.551], [0.099, 0.063, 0.061]);
      }
      for (const s of sides) {
        const x = whale ? 0.325 : fish ? 0.289 : 0.216,
          y = 0,
          z = whale ? 0.351 : fish ? 0.377 : 0.423;
        if (turtle) {
          // Rounded amber iris, relaxed upper lid and a swept pale brow.
          set(gaze);
          ball('#233630', [s * 0.214, 0, 0.434], [0.114, 0.083, 0.046], -s * 0.055);
          ball('#b56b29', [s * 0.214, -0.003, 0.455], [0.088, 0.072, 0.04]);
          ball('#ffcb62', [s * 0.214, -0.032, 0.478], [0.07, 0.035, 0.02]);
          ball('#18292a', [s * 0.209, 0.005, 0.486], [0.053, 0.056, 0.018]);
          ball('#fff9df', [s * 0.209 - 0.021, 0.027, 0.504], [0.019, 0.017, 0.008]);
          ball('#ffdf88', [s * 0.209 + 0.025, -0.023, 0.505], [0.008, 0.008, 0.005]);
          set(face);
          path(
            '#774921',
            0.017,
            [s * 0.108, 0.038, 0.47],
            [s * 0.188, 0.087, 0.461],
            [s * 0.27, 0.081, 0.425],
            [s * 0.337, 0.054, 0.355],
          );
          path(
            '#ffe5a4',
            0.028,
            [s * 0.126, 0.113, 0.454],
            [s * 0.209, 0.139, 0.42],
            [s * 0.329, 0.132, 0.336],
            [s * 0.398, 0.16, 0.25],
          );
          ball('#866134', [s * 0.064, -0.112, 0.555], [0.016, 0.01, 0.009], s * 0.3);
          path(
            '#704126',
            0.008,
            [0, -0.19, 0.57],
            [s * 0.085, -0.187, 0.564],
            [s * 0.157, -0.17, 0.542],
            [s * 0.202, -0.153, 0.516],
          );
          for (let j = 0; j < 3; j++)
            ball(
              '#ffda83',
              [s * (0.297 + j * 0.028), -0.064 + 0.021 * j, 0.398 - 0.032 * j],
              [0.014, 0.013, 0.014],
            );
        } else if (fox || whale) {
          const tilt = s * (fox ? 0.152 : 0.053),
            r = fox ? 0.103 : 0.079,
            zc = whale ? 0.369 : 0.434;
          set(gaze);
          ball('#251734', [s * x, 0.009, zc], [r * 1.19, r * 1.12, 0.063], tilt);
          ball(fox ? '#aa41cb' : '#10889c', [s * x, 0, zc + 0.026], [r * 1.035, r, 0.053], tilt);
          ball(
            fox ? '#d65bb4' : '#48e1ea',
            [s * x, -r * 0.47, zc + 0.054],
            [r * 0.828, r * 0.493, 0.029],
            tilt,
          );
          ball('#180f34', [s * x - s * 0.013, r * 0.167, zc + 0.057], [r * 0.711, r * 0.823, 0.041], tilt);
          ball(white, [s * x - 0.038, r * 0.46, zc + 0.094], [r * 0.276, r * 0.276, 0.013]);
          ball(iceColor, [s * x + 0.014, -r * 0.29, zc + 0.094], [0.012, 0.012, 0.008]);
          if (fox) {
            path(
              '#4e164c',
              0.016,
              [s * 0.104, 0.035, 0.446],
              [s * 0.213, 0.122, 0.445],
              [s * 0.308, 0.098, 0.432],
              [s * 0.39, 0.152, 0.358],
            );
            link('#60174e', [s * 0.303, 0.065, 0.447], [s * 0.376, 0.088, 0.418], 0.016, 0.002);
          }
          set(face);
          if (whale) {
            path(
              gold,
              0.012,
              [s * 0.193, 0.077, 0.458],
              [s * 0.294, 0.139, 0.382],
              [s * 0.392, 0.124, 0.31],
              [s * 0.479, 0.203, 0.156],
            );
            path(
              '#aeffff',
              0.008,
              [s * 0.229, -0.09, 0.441],
              [s * 0.365, -0.117, 0.349],
              [s * 0.456, -0.046, 0.237],
            );
          }
        } else {
          const tilt = horse ? 0.19 : brute ? 0.31 : snake ? 0.37 : 0.39;
          set(gaze);
          const dz = fish ? 0.021 : 0.018;
          const hot = horse ? 0.074 : fish ? 0.074 : brute ? 0.058 : 0.052;
          ball(dark, [s * x, y, z + dz], [0.157, hot + 0.032, 0.06], s * tilt);
          ball(eye, [s * x, y, z + dz + 0.033], [0.132, hot, 0.05], s * tilt);
          ball('#fff792', [s * x, y, z + dz + 0.066], [0.067, hot * 0.79, 0.024], s * tilt);
          ball('#170917', [s * x, y, z + dz + 0.081], [0.019, hot * 0.96, 0.014], s * 0.13);
          ball('#fff9db', [s * x - 0.024, y + 0.024, z + dz + 0.095], [0.016, 0.014, 0.009]);
          set(face);
          link(
            dark,
            [s * (x - 0.153), -0.008, z + 0.051],
            [s * (x + 0.15), 0.084 + tilt * 0.125, z + 0.026],
            0.029,
            0.071,
          );
          link(body, [s * (x - 0.1), 0.052, z + 0.057], [s * (x + 0.229), 0.246, z - 0.123], 0.063, 0.009);
          if (!horse) {
            if (!brute && !fish)
              link(
                ivory,
                [s * 0.172, -0.197, fish ? 0.493 : 0.532],
                [s * 0.153, -(snake ? 0.431 : 0.322), 0.564],
                0.043,
                0,
              );
            for (let j = 0; j < 3; j++) {
              link(
                j === 0 ? gold : body,
                [s * (0.254 + 0.027 * j), 0.208 - 0.121 * j, 0.09],
                [s * (0.696 - 0.046 * j), 0.451 - 0.182 * j, -0.315],
                0.093,
                0.002,
              );
            }
          }
        }
        if (fox) {
          ball('#ef83ac', [s * 0.293, -0.097, 0.399], [0.069, 0.029, 0.021], s * 0.17);
          path(
            '#df4b8d',
            0.014,
            [s * 0.134, -0.092, 0.487],
            [s * 0.281, -0.127, 0.418],
            [s * 0.421, -0.038, 0.298],
          );
          path(
            gold,
            0.012,
            [s * 0.212, 0.227, 0.364],
            [s * 0.359, 0.169, 0.343],
            [s * 0.483, 0.229, 0.197],
          );
          ring(gold, [s * 0.444, 0.156, 0.189], 0.078, 0.018);
          point('#ff88b5', [s * 0.436, 0.025, 0.22], [0.041, 0.087, 0.052]);
        }
        if (turtle) {
          path(
            gold,
            0.02,
            [s * 0.128, -0.226, 0.532],
            [s * 0.309, -0.219, 0.465],
            [s * 0.44, -0.292, 0.318],
            [s * 0.465, -0.256, 0.222],
          );
          path(
            '#fff2ce',
            0.022,
            [s * 0.065, -0.261, 0.491],
            [s * 0.096, -0.337, 0.434],
            [s * 0.087, -0.391, 0.363],
          );
          path(
            gold,
            0.02,
            [0, 0.212, 0.462],
            [s * 0.151, 0.282, 0.364],
            [s * 0.303, 0.246, 0.286],
            [s * 0.404, 0.206, 0.172],
          );
        }
        if (whale) {
          path(
            '#15234a',
            0.012,
            [0, -0.206, 0.482],
            [s * 0.175, -0.187, 0.465],
            [s * 0.309, -0.145, 0.383],
            [s * 0.379, -0.098, 0.331],
          );
          path('#8de9ff', 0.008, [0, -0.228, 0.469], [s * 0.15, -0.218, 0.451], [s * 0.288, -0.179, 0.39]);
          for (let j = 0; j < 3; j++) {
            const w = 0.491 + 0.048 * j;
            path(
              j === 0 ? gold : '#52dafa',
              0.016,
              [s * 0.381, 0.108, 0.167],
              [s * w, 0.218 - 0.087 * j, 0.104],
              [s * (w + 0.127), 0.271 - 0.073 * j, -0.057],
              [s * (w + 0.195), 0.41 - 0.09 * j, -0.37],
            );
          }
        }
        if (whale)
          for (let j = 0; j < 5; j++)
            ball(
              j % 2 ? ivory : '#57e3ec',
              [s * (0.108 + j * 0.056), 0.264 - 0.023 * j, 0.391 - 0.031 * j],
              [0.019, 0.019, 0.029],
            );
        if (fish)
          for (let j = 0; j < 3; j++)
            point('#52d9c9', [s * 0.437, 0.128 - j * 0.093, 0.21], [0.176, 0.037, 0.08], s * 0.38);
        if (snake)
          for (let j = 0; j < 4; j++)
            point(
              j % 2 ? jade : gold,
              [s * (0.452 + j * 0.053), 0.163 - j * 0.109, -0.021],
              [0.134, 0.266, 0.089],
              -s * 1.12,
            );
        if (brute) {
          path(
            '#acbd77',
            0.013,
            [s * 0.192, 0.223, 0.394],
            [s * 0.244, 0.142, 0.429],
            [s * 0.294, -0.116, 0.384],
          );
          ring(gold, [s * 0.48, 0.039, 0.101], 0.101, 0.019);
        }
        if (snake || brute) {
          for (let j = 0; j < 3; j++)
            link(
              brute ? '#172619' : '#082431',
              [s * (0.246 + j * 0.035), -0.074 - j * 0.021, 0.421 - j * 0.032],
              [s * (0.412 + j * 0.02), -0.037 - j * 0.065, 0.277 - j * 0.041],
              0.024,
              0.002,
            );
        }
        if (fox || horse) {
          link(body, [s * 0.283, 0.239, -0.023], [s * 0.51, 0.781, -0.11], 0.227, 0);
          point(fox ? '#fc98c5' : fire, [s * 0.349, 0.438, 0.089], [0.083, 0.22, 0.053], -s * 0.38);
          for (let i = 0; i < 3; i++)
            point(
              fox ? white : fire,
              [s * (0.46 - i * 0.04), -0.087 - i * 0.087, 0.082],
              [0.228, 0.081, 0.099],
              s * 0.56,
            );
        }
        if (snake || brute) {
          link(brute ? ivory : gold, [s * 0.3, 0.22, 0], [s * 0.63, 0.41, -0.21], 0.13, 0.09);
          link(brute ? ivory : gold, [s * 0.63, 0.41, -0.21], [s * 0.68, 0.7, -0.24], 0.1, 0);
          if (brute) {
            link(ivory, [s * 0.219, -0.279, 0.48], [s * 0.31, -0.024, 0.532], 0.083, 0);
            ball('#225533', [s * 0.19, 0.338, -0.05], [0.33, 0.18, 0.35]);
          } else
            path(gold, 0.019, [s * 0.16, -0.12, 0.48], [s * 0.62, -0.23, 0.58], [s * 0.75, 0.08, 0.31]);
        }
        if (snake)
          for (let j = 0; j < 3; j++)
            point(
              gold,
              [s * (0.14 + j * 0.12), 0.278 - j * 0.053, 0.36 - j * 0.04],
              [0.078, 0.16, 0.047],
              -s * 0.67,
            );
        if (fish) point('#1ad3da', [s * 0.5, -0.04, 0], [0.36, 0.16, 0.078], s * 0.59);
      }
      if (whale) {
        ring(gold, [0, 0.126, -0.229], 0.573, 0.015);
        ring('#52dafa', [0, 0.126, -0.245], 0.617, 0.008);
        for (const s of sides)
          path(
            gold,
            0.017,
            [0, 0.181, 0.461],
            [s * 0.105, 0.259, 0.399],
            [s * 0.182, 0.411, 0.227],
            [s * 0.233, 0.49, 0.097],
          );
        point(gold, [0, 0.249, 0.422], [0.061, 0.131, 0.034]);
        point('#aaffff', [0, 0.246, 0.45], [0.032, 0.077, 0.024]);
      }
      if (!whale && !fish) jewel([0, 0.265, 0.395], 0.097, fox ? plum : jade);
      jaw.position.set(0, -0.21, horse ? 0.69 : fish ? 0.49 : whale ? 0.45 : 0.534);
      set(jaw);
      if (!horse && !fish && !fox && !whale && !turtle) {
        if (snake) {
          for (const s of sides) link('#f83753', [0, -0.06, 0.045], [s * 0.058, -0.177, 0.204], 0.02, 0);
        }
        if (brute) ball('#485129', [0, -0.12, -0.147], [0.296, 0.112, 0.181]);
        ball(
          '#390d21',
          [0, -0.041, 0.001],
          [fox ? 0.175 : brute ? 0.26 : whale ? 0.296 : 0.214, brute ? 0.13 : 0.084, 0.052],
        );
        ball('#ae2344', [0, -0.086, 0.032], [0.123, 0.026, 0.024]);
        for (const sign of sides) {
          for (let j = 0; j < 3; j++)
            link(
              ivory,
              [sign * (0.027 + 0.049 * j), 0.021, 0.047],
              [sign * (0.026 + 0.049 * j), -0.018 - 0.012 * j, 0.061],
              0.024,
              0,
            );
          if (!brute && !whale)
            link(
              ivory,
              [sign * 0.193, -0.093, 0.051],
              [sign * 0.176, brute ? 0.058 : -0.009, 0.073],
              0.034,
              0,
            );
        }
      }
      if (fish) {
        for (let i = -2; i <= 2; i++)
          point(ivory, [i * 0.108, -0.051, 0.031 - 0.013 * i * i], [0.048, 0.086, 0.034]);
      } else if (horse)
        path(dark, 0.013, [-0.13, 0.014, -0.022], [0, -0.033, 0.041], [0.13, 0.014, -0.022]);
      set(torso);
      for (const s of sides) {
        if (fox || horse) {
          for (let j = 0; j < 4; j++)
            point(
              fox ? (j % 2 ? '#ffc3dc' : ivory) : j % 2 ? gold : fire,
              [s * (0.054 + 0.071 * j), 0.741 + j * 0.053, 0.569 - 0.027 * j],
              [0.073, 0.236, 0.062],
              -s * (0.126 + j * 0.193),
            );
          path(gold, 0.023, [s * 0.078, 0.623, 0.558], [s * 0.274, 0.748, 0.514], [s * 0.343, 0.911, 0.24]);
        }
        if (brute) {
          ball('#5a372b', [s * 0.446, 1.032, 0.036], [0.336, 0.291, 0.422]);
          for (let j = 0; j < 3; j++)
            point(
              ivory,
              [s * (0.429 + 0.116 * j), 1.242 - 0.073 * j, 0.111],
              [0.066, 0.234, 0.09],
              -s * (0.32 + j * 0.332),
            );
        }
        if (turtle)
          for (let j = 0; j < 4; j++) {
            const a = 0.38 + 0.782 * j;
            point(
              jade,
              [s * 0.514 * Math.sin(a), 1.024, -0.21 + 0.477 * Math.cos(a)],
              [0.087, 0.173, 0.083],
              -s * 0.31,
            );
          }
        if (snake)
          for (let j = 0; j < 5; j++)
            point(
              jade,
              [s * (0.124 + 0.035 * j), 1.104 - 0.124 * j, -0.149 - 0.04 * j],
              [0.118, 0.162, 0.143],
              s * 0.57,
            );
      }
      if (turtle) {
        ball('#125857', [0, 0.64, -0.21], [0.699, 0.593, 0.781]);
        ball(gold, [0, 0.47, -0.22], [0.748, 0.144, 0.82]);
        for (let j = 0; j < 8; j++) {
          const a = 0.785 * j;
          ball('#b37718', [Math.sin(a) * 0.432, 0.91, -0.21 + Math.cos(a) * 0.439], [0.218, 0.19, 0.212]);
        }
        ring(gold, [0, 1.086, -0.21], 0.368, 0.036, true);
        ball(gold, [0, 1.16, -0.21], [0.29, 0.14, 0.29]);
      } else if (snake) {
        for (let j = 0; j < 5; j++)
          ball(ivory, [-0.225 + 0.073 * j, 0.933 - j * 0.111, 0.038], [0.167, 0.079, 0.059]);
      } else if (brute) {
        ball('#633630', [0, 0.476, 0], [0.565, 0.155, 0.445]);
        jewel([0, 0.492, 0.441], 0.117, ruby);
        link('#6f4528', [-0.51, 0.944, 0.231], [0.355, 0.513, 0.333], 0.114);
      } else if (!whale && !fish) {
        if (horse) {
          ball(ruby, [0, 0.9, -0.134], [0.38, 0.16, 0.416]);
          for (let i = 0; i < 6; i++)
            link(
              i % 2 ? fire : gold,
              [0, 1.21 - i * 0.061, 0.59 - i * 0.053],
              [0, 1.52 - i * 0.088, 0.189 - i * 0.054],
              0.122,
              0,
            );
        } else jewel([0, 0.656, 0.585], 0.1, plum);
      }
      arms.forEach((a, i) => {
        const s = sides[i % 2];
        set(a);
        if (snake || whale || fish) {
          a.position.set(s * 0.41, 0.879, -0.06);
          if (i < 2 && !snake)
            for (let j = 0; j < 3; j++)
              point(
                whale ? '#88ddd9' : '#238dc5',
                [s * (0.451 + j * 0.069), -0.114, -0.247 - 0.108 * j],
                [0.203, 0.028, 0.091],
                -s * 0.241,
              );
          if (i < 2 && whale) {
            ball('#165998', [s * 0.445, -0.043, -0.22], [0.632, 0.083, 0.217], s * 0.086);
            path(
              gold,
              0.013,
              [s * 0.14, -0.013, -0.041],
              [s * 0.58, 0.018, -0.022],
              [s * 0.992, 0.074, -0.161],
            );
            path(
              '#7ffeff',
              0.018,
              [s * 0.19, -0.071, -0.033],
              [s * 0.569, -0.021, -0.013],
              [s * 1.042, 0.031, -0.147],
            );
          }
          if (i < 2 && fish) ball(body, [s * 0.289, -0.084, -0.21], [0.413, 0.084, 0.237], -s * 0.29);
        } else if (brute && i < 2) {
          a.position.set(s * 0.483, 0.983, 0.01);
          ball(body, [s * 0.15, -0.194, 0], [0.24, 0.402, 0.24], s * 0.41);
          ball('#493546', [s * 0.24, -0.369, 0.064], [0.25, 0.144, 0.235]);
          ball(body, [s * 0.24, -0.527, 0.131], [0.227, 0.241, 0.248]);
          if (s === 1) {
            link('#834725', [0.24, -0.95, 0.24], [0.35, 0.69, 0.34], 0.072, 0.181);
            ball('#6a4740', [0.35, 0.54, 0.34], [0.284, 0.343, 0.26]);
            for (let j = 0; j < 4; j++) point(ivory, [0.48, 0.32 + 0.139 * j, 0.38], [0.236, 0.08, 0.11]);
          }
        } else {
          const h = turtle ? 0.462 : brute ? 0.51 : 0.651;
          a.position.set(
            s * (turtle ? 0.491 : brute ? 0.262 : 0.213),
            h,
            i < 2 ? 0.256 : brute ? 0 : -0.447,
          );
          const r = brute ? 0.19 : turtle ? 0.155 : 0.1;
          link(body, [0, 0, 0], [0, -h + 0.09, 0.035], r * 1.32, r * 0.76);
          ball(horse ? dark : body, [0, -h + 0.116, 0.088], [r * 1.18, 0.12, r * 1.55]);
          ball(gold, [0, -h + 0.209, 0.041], [r * 1.12, 0.041, r * 1.12]);
        }
      });
      tails.forEach((t, i) => {
        set(t);
        if (fox) {
          t.position.set(0, 0.51, -0.589);
          const tail = new T.LatheGeometry(
            [
              [0.033, 0],
              [0.08, 0.22],
              [0.158, 0.54],
              [0.193, 0.84],
              [0.175, 1.013],
              [0.128, 1.21],
              [0.049, 1.422],
              [0.002, 1.57],
            ].map(([x, y]) => new T.Vector2(x, y)),
            detail ? 16 : 8,
          );
          const pos = tail.attributes.position,
            dye = [];
          const shade = new T.Color(),
            tip = new T.Color(i % 2 ? '#ac48ef' : '#ff65ab');
          for (let j = 0; j < pos.count; j++) {
            const y = pos.getY(j);
            pos.setX(j, pos.getX(j) + 0.132 * Math.sin(3.93 * y + i * 0.32));
            pos.setZ(j, pos.getZ(j) - 0.195 * Math.sin(2.67 * y));
            shade.set(i % 2 ? '#ebcdff' : '#fff5ed').lerp(tip, T.MathUtils.smoothstep(y, 1, 1.48));
            dye.push(shade.r, shade.g, shade.b);
          }
          tail.setAttribute('dye', new T.Float32BufferAttribute(dye, 3));
          tail.computeVertexNormals();
          k.add(tail, white);
          if (i % 2 === 0)
            ball('#ffcde9', [0.132 * Math.sin(6.17 + i * 0.32), 1.63, 0.174], [0.031, 0.059, 0.031]);
        } else if (snake) {
          const ang = i * 0.698;
          t.position.set(0.615 * Math.sin(ang), 0.235, -0.365 + 0.63 * Math.cos(ang));

          point(gold, [0, 0.198, 0], [0.089, 0.168, 0.088]);
        } else if (horse) {
          t.position.set(0, 0.758, -0.662);
          for (const s of sides)
            link(s < 0 ? gold : fire, [0, 0, 0], [s * 0.088, -0.534, -0.426], 0.132, 0.02);
        } else if (whale || fish) {
          t.position.set(0, 1.03, -0.917);
          for (const s of sides) ball(body, [s * 0.229, 0.164, -0.103], [0.343, 0.121, 0.161], s * 0.551);
        }
      });
    },
  );
  const glow = brute
    ? castLight(id, arms[1], undefined, [0.35, 0.64, 0.34])
    : turtle
      ? castLight(id, torso, undefined, [0, 1.346, -0.21])
      : castLight(
          id,
          face,
          undefined,
          whale ? [0, 0.601, 0] : fish ? [0, -0.173, 0.563] : fox ? [0, 0.244, 0.451] : [0, -0.146, 0.613],
        );
  const pace = horse ? 1.81 : fox ? 2.09 : whale ? 0.78 : snake ? 1.35 : turtle ? 0.95 : fish ? 1.79 : 1.28;
  const home = tails.map((o) => o.position.clone());
  function pose(t: number, mode: string, p: number, flash: boolean, _draw?: number, m?: Motion) {
    const move = m?.move ?? +(mode === 'walk'),
      q = (m?.cycle ?? t) * pace * 2 * Math.PI;
    const stride = move * Math.sin(q),
      breath = Math.sin(t * pace * 1.68),
      cast = mode === 'cast';
    const f = cast || mode === 'attack' ? Math.min(1, p) : 0;
    const up = T.MathUtils.smoothstep(f, 0, 0.28) - T.MathUtils.smoothstep(f, 0.28, 0.5);
    const down = T.MathUtils.smoothstep(f, 0.28, 0.5) - T.MathUtils.smoothstep(f, 0.53, 1);
    const roll = up + down,
      bite = down - 0.46 * up;
    const bob = move * Math.cos(q * 2);
    let lift = 0.017 * breath,
      lean = 0,
      twist = 0,
      side = 0,
      push = 0,
      nod = 0;
    if (fox) {
      lift += 0.048 * bob + (cast ? 0.19 : 0.04) * roll;
      side = 0.069 * stride;
      twist = 0.123 * breath + (cast ? 0.58 : -0.22) * bite;
      push = cast ? -0.08 * up : 0.28 * bite;
      nod = cast ? -0.46 * up : 0.26 * bite;
    }
    if (horse) {
      lift += 0.056 * bob + (cast ? 0.13 : 0.02) * up;
      lean = 0.058 * stride + (cast ? -0.34 * up + 0.092 * down : 0.125 * bite);
      nod = 0.091 * stride - 0.08 * breath + 0.19 * bite;
    }
    if (turtle) {
      side = 0.062 * stride;
      lift += 0.019 * bob - (cast ? 0.115 : 0.045) * up;
      twist = 0.078 * stride;
      push = cast ? 0 : 0.23 * bite;
      nod = cast ? 0.15 * up - 0.19 * down : 0.15 * bite;
      lean = cast ? -0.14 * bite : 0.056 * stride;
    }
    if (brute) {
      lift += 0.079 * bob - 0.12 * up;
      side = 0.084 * breath + 0.147 * stride;
      lean = 0.065 + move * 0.126 + (cast ? 0.39 : 0.16) * bite;
      twist = 0.127 * stride + (cast ? -0.54 * up + 0.24 * down : 0.5 * bite);
      nod = -0.61 * lean;
    }
    if (whale) {
      lift = 0.091 * breath + 0.14 * stride + (cast ? 0.36 : 0.11) * roll;
      lean = 0.13 * breath + 0.24 * stride + (cast ? -0.55 * up + 0.24 * down : 0.23 * bite);
      side = 0.093 * Math.cos(t * 1.53);
      push = 0.21 * bite;
    }
    if (fish) {
      lift = 0.067 * breath + 0.092 * bob;
      twist = 0.17 * breath + 0.31 * stride;
      lean = cast ? -0.36 * up + 0.17 * down : 0.12 * bite;
      push = (cast ? 0.35 : 0.24) * bite;
      nod = -0.14 * up + 0.27 * down;
    }
    if (snake) {
      twist = 0.19 * breath + 0.34 * stride + (cast ? -0.84 : 0.23) * bite;
      side = 0.08 * stride + 0.046 * breath;
      push = cast ? -0.082 * roll : 0.24 * bite;
      lift += cast ? 0.18 * roll : 0.056 * stride;
      nod = cast ? -0.25 * down : 0.16 * down;
    }
    const follow = T.MathUtils.smoothstep(f, 0.5, 0.66) - T.MathUtils.smoothstep(f, 0.66, 1);
    const lunge = mode === 'attack' ? down - 0.35 * up : 0;
    gaze.scale.y =
      (0.96 - 0.19 * up + 0.06 * breath) *
      (1 - 0.947 * (1 - T.MathUtils.smoothstep(Math.abs(((t + pace) % 3.73) - 2.73), 0.014, 0.087)));
    if (brute) {
      push += 0.147 * lunge;
      lean += 0.148 * follow;
      twist -= 0.465 * follow;
    }
    if (fox) {
      lift += 0.127 * Math.sin(f * Math.PI);
      twist += 0.39 * follow;
      push += 0.112 * lunge;
    }
    if (turtle) {
      lean += 0.074 * up - 0.062 * down;
      push += 0.186 * lunge;
      lift += 0.036 * follow;
      gaze.scale.y =
        (1 - 0.1 * up) *
        (1 - 0.95 * (1 - T.MathUtils.smoothstep(Math.abs((t % 4.9) - 3.74), 0.025, 0.147)));
    }
    if (snake) {
      twist += 0.443 * follow;
      push += 0.263 * lunge;
      nod -= 0.18 * follow;
    }
    if (fish) {
      push += 0.192 * lunge;
      side += 0.284 * follow;
      lean -= 0.216 * up;
    }
    if (whale) {
      lift += 0.153 * follow;
      side += 0.167 * up;
      nod -= 0.24 * down;
    }
    if (horse) {
      push += 0.135 * lunge;
      lean -= 0.16 * up;
      nod += 0.19 * follow;
    }
    // Plant before the lunge, snap toward the target, then let the neck recover.
    if (fox || whale) {
      nod -= 0.093 * up;
      lift += 0.057 * roll;
      side += 0.042 * follow;
    } else if (!horse && !turtle) {
      const power = brute ? 0.31 : snake ? 0.35 : whale ? 0.2 : fish ? 0.29 : fox ? 0.33 : 0.17;
      const snap = T.MathUtils.smoothstep(f, 0.34, 0.49) - T.MathUtils.smoothstep(f, 0.53, 0.81);
      const rush = snap - 0.42 * up;
      push += power * rush;
      nod += power * (0.81 * snap - 0.66 * up - 0.45 * follow);
      lift += power * (fox || snake ? 0.54 : -0.22) * snap - 0.073 * up;
      side += power * 0.24 * follow;
      gaze.scale.y *= 1 - 0.26 * up + 0.14 * snap;
    }
    torso.position.set(0, lift, push);
    torso.rotation.set(
      lean - 1.22 * (m?.fall ?? +(mode === 'death')) - 0.14 * (m?.hit ?? +(mode === 'hit')),
      twist,
      side,
    );
    face.rotation.set(
      nod + 0.046 * breath,
      -twist * 0.58 + 0.095 * Math.sin(t * pace),
      -0.63 * side + (fox ? 0.202 : 0.04) * Math.cos(t * pace * 1.2),
    );
    jaw.rotation.x = roll * (fish ? 0.82 : 0.32);
    jaw.position.y = -0.21 - (horse ? 0 : (fish ? 0.108 : 0.077) * up + 0.012 * breath);
    for (let i = 0; i < arms.length; i++) {
      const a = arms[i],
        s = sides[i % 2],
        front = i < 2;
      const phase = q + (front ? 0 : horse ? 2.09 : Math.PI) + (s < 0 ? Math.PI : 0);
      let pitch = Math.sin(phase) * move * (turtle ? 0.37 : horse ? 0.72 : 0.54),
        spread = 0;
      if (brute && front) {
        pitch =
          -0.21 -
          pitch * 0.64 -
          (i === 1 ? (cast ? 2.32 * up + 0.23 * down : 0.61 * up + 1.45 * down) : 0.83 * roll);
        spread = s * (0.16 + up * 0.53 + down * 0.09);
        if (i === 1)
          pitch += 0.24 * (T.MathUtils.smoothstep(f, 0.5, 0.62) - T.MathUtils.smoothstep(f, 0.62, 0.89));
      }
      if (horse && cast) pitch += front ? -0.91 * up : 0.29 * up;
      if (fox && cast) pitch += front ? -0.59 * roll : 0.37 * roll;
      if (whale || fish) {
        pitch = 0.26 * stride;
        spread = s * (0.26 * Math.sin(t * pace * 2.6) + stride * 0.4 + (cast ? 0.84 : 0.32) * bite);
      }
      a.rotation.set(pitch, 0, spread);
    }
    for (let i = 0; i < tails.length; i++) {
      const a = tails[i],
        s = i - 4,
        lag = t * pace * 1.4 + i * 0.53;
      if (fox) {
        a.rotation.set(
          -0.21 + 0.22 * Math.cos(lag) + 0.22 * stride - 0.21 * up,
          0.14 * Math.sin(lag),
          s * (0.278 + 0.091 * down - 0.057 * up) + Math.sin(lag) * 0.125,
        );
        continue;
      }
      if (snake) {
        const shift = i * 0.43;
        a.position.set(
          home[i].x + 0.123 * move * Math.sin(q - shift),
          0.244 + 0.059 * Math.sin(lag) + 0.23 * roll * Math.sin(shift),
          home[i].z + 0.12 * stride * Math.cos(shift),
        );
        continue;
      }
      a.rotation.set(
        whale ? 0.26 * breath + 0.52 * stride - 0.53 * bite : horse ? 0.22 * move : 0.11 * breath,
        fish ? 0.32 * breath + 0.61 * stride + 0.83 * bite : 0,
        horse ? 0.41 * Math.sin(t * 4) : 0.1 * stride,
      );
    }
    glow((cast || mode === 'attack') && !horse, cast ? f : Math.max(0, 0.5 + (f - 0.5) * 2.79));
    suit.sync(flash);
  }
  return { root, torso, pose, dispose: suit.dispose };
}
export function Spirit(
  props: HeroModelProps & { heroId: HeroId; preview?: boolean; scrub?: number; children?: React.ReactNode },
) {
  const { heroId, preview = false, star, children } = props;
  const rig = useMemo(() => spirit(heroId, preview, star), [heroId, preview, star]);
  useEffect(() => () => rig.dispose(), [rig]);
  useMotion(props, rig.pose);
  const seat = useRef<T.Group>(null!);
  useFrame(() => {
    if (seat.current) {
      seat.current.position.copy(rig.torso.position);
      seat.current.quaternion.copy(rig.torso.quaternion);
    }
  });
  return (
    <group scale={children ? 0.9 : 1}>
      <primitive object={rig.root} />
      {children && (
        <group ref={seat}>
          <group scale={0.78} position={[0, 0.456, -0.109]}>
            {children}
          </group>
        </group>
      )}
    </group>
  );
}
