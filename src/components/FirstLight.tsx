import * as T from 'three';
import { useMemo, useEffect } from 'react';
import { type HeroId } from '../data/heroes';

// Ribbons are baked once. The crest travels along each stroke on the GPU.
type Pos = [number, number, number];
const cache = new Map<HeroId, T.BufferGeometry>();
export function lightPaths(id: HeroId) {
  const cached = cache.get(id);
  if (cached) return cached;
  const xyz: number[] = [],
    rgb: number[] = [],
    uv: number[] = [],
    index: number[] = [],
    lags: number[] = [];
  const tau = 2 * Math.PI,
    { sin, cos } = Math;
  const gold = '#ffae29',
    jade = '#23edcb',
    rose = '#ff6696',
    blue = '#3eabff',
    pearl = '#ffedb0';
  function line(color: string, width: number, delay: number, path: (t: number) => Pos) {
    const c = new T.Color(color);
    const start = xyz.length / 3;
    for (let j = 0; j <= 24; j++) {
      const u = j / 24,
        a = new T.Vector3(...path(u));
      const tangent = new T.Vector3(...path(u + 0.001)).sub(a);
      const side = tangent
        .cross(new T.Vector3(0, 0.75, 0.66))
        .normalize()
        .multiplyScalar(width * (0.06 + 0.94 * sin(Math.PI * u) ** 0.56));
      for (const s of [-1, 1]) {
        xyz.push(a.x + s * side.x, a.y + s * side.y, a.z + s * side.z);
        rgb.push(c.r, c.g, c.b);
        uv.push(u, s);
        lags.push(delay);
      }
      const n = start + j * 2;
      if (j) index.push(n - 2, n - 1, n, n, n - 1, n + 1);
    }
  }
  function around(n: number, fn: (a: number, k: number) => void) {
    for (let i = 0; i < n; i++) fn((tau * i) / n, i);
  }
  function polar(a: number, r: number, y: number): Pos {
    return [r * sin(a), y, r * cos(a)];
  }
  switch (id) {
    case 'kim_quy': // Six shell plates rise from the water.
      around(6, (a, i) =>
        line(i % 2 ? jade : gold, 0.105, 0.04 * (i % 3), (t) =>
          polar(a + (t * tau) / 6, 1.44 - 0.33 * sin(Math.PI * t), 0.14 + 1.51 * sin(Math.PI * t)),
        ),
      );
      break;
    case 'thach_sanh':
      for (const s of [-1, 1])
        line(s > 0 ? gold : pearl, 0.17, s > 0 ? 0.11 : 0, (t) => [
          s * (2.1 - 4.2 * t),
          2.92 * (1 - t) ** 2 + 0.14,
          0.96 * sin(3 * t),
        ]);
      around(8, (a) => line(gold, 0.059, 0.14, (t) => polar(a + 0.06 * sin(t * 19), t * 1.97, 0.09)));
      break;
    case 'tam':
    case 'my_chau': // Gold oriole wings, trailing goose feathers.
      for (const s of [-1, 1])
        around(6, (_, i) =>
          line(id === 'tam' ? (i % 2 ? gold : pearl) : i % 2 ? rose : '#b4edff', 0.115, i * 0.024, (t) => [
            s * t * (2.03 - 0.18 * i),
            0.89 + sin(2.4 * t) * 1.3 + t * t * (1.35 - 0.38 * i),
            0.43 * cos(t * 3) + i * 0.11,
          ]),
        );
      break;
    case 'tao_quan':
      around(6, (a, i) =>
        line(i % 2 ? '#fc340b' : gold, 0.19, 0.034 * (i % 3), (t) =>
          polar(a + 2.6 * t, 1.24 * (1 - t) + 0.17 * sin(8 * t), t * (i % 2 ? 2.15 : 3.15)),
        ),
      );
      break;
    case 'tho_dia':
      around(8, (a, i) =>
        line(i % 2 ? gold : jade, 0.076, 0.035 * (i % 4), (t) =>
          polar(a + 0.25 * sin(t * tau), 0.28 + t * 1.48, 0.12 + sin(t * Math.PI) * (0.85 + 0.55 * (i % 2))),
        ),
      );
      break;
    case 'da_trang':
      around(4, (a, i) =>
        line(i % 2 ? '#ec7b24' : pearl, 0.145, i * 0.036, (t) =>
          polar(a - 6.4 * t, 0.38 + 1.51 * t, 0.12 + t * t * 2.12),
        ),
      );
      break;
    case 'ngu_tinh':
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++)
          line(i === 1 ? blue : jade, 0.112, 0.035 * i, (t) => [
            s * (1.84 * (1 - t) + 0.21 * i),
            0.16 + 1.94 * sin(t * 2.44),
            0.38 + i * 0.26 - t * 0.82,
          ]);
      break;
    case 'au_co':
      around(10, (a, i) =>
        line(i % 2 ? pearl : rose, 0.14, 0.025 * (i % 5), (t) =>
          polar(a + 0.32 * t, 1.58 * sin(t * Math.PI), 0.06 + t * 2.83),
        ),
      );
      break;
    case 'lac_long_quan':
      around(3, (a, i) =>
        line([jade, blue, gold][i], 0.156, 0.04 * i, (t) =>
          polar(a + 8 * t, 1.23 + 0.56 * sin(t * tau), 0.13 + 2.12 * t),
        ),
      );
      break;
    case 'mai_an_tiem':
      around(12, (a, i) =>
        line(i % 2 ? '#ff345a' : '#5dff70', 0.14, 0.02 * (i % 4), (t) =>
          polar(a, 2 * t, 0.35 + 1.53 * sin(t * 3.23) + 0.31 * t * (i % 3)),
        ),
      );
      break;
    case 'trong_thuy':
      around(6, (a, i) =>
        line(i % 2 ? '#a077ff' : blue, 0.12, (i % 3) * 0.054, (t) =>
          polar(a + 0.86 * t, 1.86 * (1 - t), 0.18 + 2.62 * t),
        ),
      );
      break;
    case 'chu_dong_tu':
      around(5, (a, i) =>
        line(i % 2 ? blue : jade, 0.13, 0.033 * i, (t) =>
          polar(a + 3.96 * t, 2.07 * t, 0.17 + 0.56 * sin(t * 8) ** 2),
        ),
      );
      break;
    case 'tien_dung':
      around(4, (a, i) =>
        line(i % 2 ? '#fa90dc' : '#71dfff', 0.2, i * 0.045, (t) =>
          polar(a + 4.26 * t, 1.63 - 0.3 * t, 0.24 + 2.1 * t + 0.38 * sin(t * 8)),
        ),
      );
      break;
    // The miniature impact and the full spell share the same handwritten path.
    case 'ong_ba_bi':
      around(3, (a, i) =>
        line(i === 1 ? '#ff7349' : gold, 0.124, 0.026 * i, (t) =>
          polar(a + tau * t, 1.32 * (1 - t) + 0.05, 0.19 + 1.74 * t),
        ),
      );
      break;
    case 'so_dua':
      for (const s of [-1, 1])
        line(s > 0 ? jade : pearl, 0.111, 0, (t) => [
          2.9 * (t - 0.5),
          0.14 + 1.24 * Math.abs(sin(3 * Math.PI * t)) * (1 - 0.6 * t),
          s * 0.4 * cos(t * 9),
        ]);
      break;
    case 'chu_teu':
      around(9, (a, i) =>
        line(i % 2 ? '#3ebcff' : pearl, 0.118, 0.02 * (i % 3), (t) =>
          polar(a + 0.157 * t, 1.91 * t, 0.11 + (1.3 + 0.32 * cos(i)) * sin(Math.PI * t)),
        ),
      );
      break;
    case 'banh_chung_banh_giay':
      around(4, (a, i) =>
        line(jade, 0.127, 0.017 * i, (t) => [
          1.2 * cos(a) + (0.98 - 1.96 * t) * sin(a),
          0.25 + 0.53 * sin(t * Math.PI),
          -1.2 * sin(a) + (0.98 - 1.96 * t) * cos(a),
        ]),
      );
      line(pearl, 0.14, 0.055, (t) => polar(tau * t, 1.63, 0.12 + 0.33 * t));
      break;
    case 'chang_ngoc_may_man':
      around(5, (a, i) =>
        line(i % 2 ? pearl : gold, 0.089, 0.04 * i, (t) =>
          polar(a + 0.29 * t, 0.47 + 0.68 * t, 0.08 + 1.93 * t - 0.15 * cos(11 * t)),
        ),
      );
      break;
    case 'thang_bom':
      for (let i = -4; i <= 4; i++)
        line(i % 2 ? gold : jade, 0.081, 0.024 * (i + 4), (t) =>
          polar(i * 0.3 + 1.126 * t, 1.89 * t, 0.058 + 0.91 * t + 0.28 * sin(6 * t)),
        );
      break;
    case 'co_tien_oc':
      line(gold, 0.129, 0.015, (t) => [
        1.47 * t * sin(tau * 2 * t),
        1.46 + 1.243 * t * cos(tau * 2 * t),
        0.23 * t,
      ]);
      around(6, (a) => line(jade, 0.123, 0.028, (t) => polar(a - 0.7 * t, 1.18 * t, 0.26 + 0.73 * t)));
      break;
    case 'cay_tre_tram_dot':
      for (let i = -2; i <= 2; i++)
        line(i % 2 ? jade : '#c8ef5c', 0.12, 0.02 * (i + 2), (t) => [
          i * 0.357 + 0.13 * sin(12 * t),
          0.09 + 2 * t,
          (t - 0.47) * 2.1,
        ]);
      break;
    case 'coc_kien_troi':
      around(8, (a, i) =>
        line(i % 2 ? blue : pearl, 0.082, 0.021 * (i % 3), (t) =>
          polar(a + 0.36 * t, 0.78 + 0.411 * t, 2.37 * (1 - t) + 0.089),
        ),
      );
      break;
    case 'nghe_da':
      around(6, (a, i) =>
        line(i % 2 ? jade : gold, 0.103, 0.027 * (i % 3), (t) =>
          polar(a + (Math.PI * t) / 3, 1.69 - 0.31 * sin(t * Math.PI), 0.094 + 0.76 * sin(Math.PI * t)),
        ),
      );
      break;
    case 'ngua_chin_hong_mao':
      around(9, (a, i) =>
        line(i % 2 ? '#ff5839' : '#ff98a8', 0.122, 0.016 * i, (t) =>
          polar(a + 2.41 * t, 0.23 + 1.31 * t, 0.19 + 1.31 * t * t),
        ),
      );
      break;
    case 'ong_but':
      around(7, (a, i) =>
        line(i % 2 ? gold : jade, 0.106, 0.031 * (i % 3), (t) =>
          polar(a + 0.49 * t, 1.42 * sin(t * Math.PI), 0.18 + 2.04 * t),
        ),
      );
      break;
    case 'than_tai':
      for (let i = 0; i < 3; i++)
        line(i === 1 ? pearl : gold, 0.101, 0.058 * i, (t) => [
          (i - 1) * 0.94 + 0.58 * sin(tau * t),
          1.2 + 0.52 * cos(tau * t) + 0.4 * (i % 2),
          0.29 * t,
        ]);
      break;
    default:
      throw new Error('Missing light paths for ' + id);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('lag', new T.Float32BufferAttribute(lags, 1));
  g.setIndex(index);
  cache.set(id, g);
  return g;
}

export function FirstLight({ id, phase }: { id: HeroId; phase: { value: number } }) {
  const material = useMemo(
    () =>
      new T.ShaderMaterial({
        uniforms: { phase },
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        forceSinglePass: true,
        blending: T.AdditiveBlending,
        vertexShader: `
  attribute vec3 color;attribute float lag;uniform float phase;
  varying vec3 tint;varying vec2 coord;varying float head;
  void main(){
    tint=color;coord=uv;
    float life=phase-lag;
    head=(life-.19)*2.32;
    vec3 p=position*(.34+.66*smoothstep(.15,.49,life));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
        fragmentShader: `
  varying vec3 tint;varying vec2 coord;varying float head;
  void main(){
    float back=head-coord.x;
    float tail=smoothstep(-.06,.04,back)*(1.-smoothstep(.08,.59,back));
    float light=max(0.,1.-abs(coord.y));
    vec3 glow=mix(tint,vec3(1.,.98,.81),pow(light,5.)*.85);
    gl_FragColor=vec4(glow,tail*light);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
      }),
    [phase],
  );
  useEffect(() => () => material.dispose(), [material]);
  return <mesh geometry={lightPaths(id)} material={material} renderOrder={4} dispose={null} />;
}
