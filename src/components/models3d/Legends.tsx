import { useMemo, useRef } from 'react';
import * as T from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AnimState } from './types';
import type { HeroId } from '../../data/heroes';
import type { ReactNode } from 'react';
import { celVertex, celFragment, inkVertex, inkFragment } from './celToon';
const iron = '#243447',
  steel = '#607584',
  gold = '#f4ab40',
  flame = '#f23815',
  bone = '#fff1bd',
  violet = '#91389c',
  moss = '#376952';
const sides = [-1, 1];
type V = [number, number, number];
function animal(id: HeroId) {
  const list: T.BufferGeometry[] = [];
  function add(g: T.BufferGeometry, c: string, p: V, r = 0, b = 0) {
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
    g.deleteAttribute('uv');
    g.rotateX(r)
      .rotateZ(b)
      .translate(...p);
    const a = new Float32Array(g.attributes.position.count * 3),
      color = new T.Color(c);
    for (let i = 0; i < a.length; i += 3) color.toArray(a, i);
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    list.push(g);
  }
  function egg(c: string, p: V, size: V, r = 0, b = 0) {
    add(new T.SphereGeometry(1, 15, 10).scale(...size), c, p, r, b);
  }
  function horn(c: string, p: V, size: V, r = 0, b = 0) {
    add(new T.ConeGeometry(1, 1, 8).scale(...size), c, p, r, b);
  }
  function flush() {
    return mergeGeometries(list.splice(0));
  }
  const horse = id === 'thanh_giong',
    fox = id === 'ho_tinh',
    eagle = id === 'dai_bang';
  const pieces: { g: T.BufferGeometry; p: V }[] = [];
  if (id === 'ngu_tinh') {
    for (const s of sides) {
      for (let i = 0; i < 7; i++) {
        horn(
          i % 2 ? steel : '#25789a',
          [s * 0.3, 1.11 - i * 0.012, 0.23 - i * 0.11],
          [0.087, 0.39, 0.14],
          -0.94,
          -s * 0.4,
        );
        egg(i % 2 ? gold : iron, [s * 0.38, 0.89, 0.26 - i * 0.064], [0.076, 0.24, 0.043], -0.31);
      }
      egg(iron, [s * 0.23, 1.066, 0.523], [0.184, 0.052, 0.09], 0, s * 0.36);
      horn(bone, [s * 0.225, 0.667, 0.556], [0.05, 0.34, 0.066], 2.79);
    }
    egg('#136885', [0, 0.87, 0], [0.429, 0.445, 0.71]);
    egg(bone, [0, 0.682, 0.098], [0.391, 0.246, 0.606]);
    horn(iron, [0, 1.377, -0.089], [0.079, 0.59, 0.242], -0.5);
    for (const s of sides) {
      egg(flame, [s * 0.234, 0.993, 0.536], [0.086, 0.048, 0.079], 0, s * 0.324);
      horn(steel, [s * 0.477, 0.784, -0.088], [0.171, 0.665, 0.215], -0.631, -s * 1.642);
      horn('#197b94', [0, 0.971 + s * 0.183, -0.74], [0.085, 0.673, 0.223], -s * 0.712);
      for (let i = 0; i < 4; i++)
        horn(bone, [s * (0.041 + i * 0.053), 0.766, 0.682 - i * 0.021], [0.037, 0.141, 0.048], Math.PI);
    }
    pieces.push({ g: flush(), p: [0, 0, 0] });
  } else if (horse || fox) {
    const color = fox ? violet : iron;
    egg(color, [0, 0.68, 0], [0.278, 0.31, 0.658]);
    egg(color, [0, 0.71, -0.391], [0.296, 0.314, 0.346]);
    egg(fox ? bone : steel, [0, 0.957, 0.415], [0.197, 0.442, 0.233], 0.46);
    egg(color, [0, 1.25, 0.616], [0.184, 0.213, 0.286], 0.32);
    egg(fox ? bone : iron, [0, 1.17, 0.81], [0.133, 0.133, 0.214], 0.36);
    egg(fox ? iron : gold, [0, 1.143, 0.929], [0.123, 0.099, 0.072]);
    for (const s of sides) {
      horn(
        fox ? violet : iron,
        [s * 0.127, 1.504, 0.524],
        [0.089, fox ? 0.411 : 0.242, 0.096],
        -0.24,
        -s * 0.22,
      );
      egg(gold, [s * 0.138, 1.287, 0.743], [0.044, 0.032, 0.055], 0, s * 0.29);
      egg(flame, [s * 0.153, 1.289, 0.758], [0.033, 0.022, 0.048]);
      if (fox)
        for (let j = 0; j < 10; j++) {
          horn(
            j % 2 ? bone : '#e279ac',
            [s * (0.18 + j * 0.012), 1.23 - j * 0.037, 0.52 - j * 0.023],
            [0.064, 0.34, 0.075],
            -0.61,
            -s * 1.18,
          );
        }
      if (horse)
        for (let i = 0; i < 5; i++) {
          egg(i % 2 ? gold : iron, [s * 0.24, 0.733, 0.422 - i * 0.06], [0.09, 0.266, 0.164], 0.34);
        }
    }
    if (horse) {
      egg('#90201a', [0, 0.93, -0.061], [0.297, 0.133, 0.336]);
      for (let j = 0; j < 9; j++) {
        horn(j % 2 ? flame : gold, [0, 1.448 - j * 0.062, 0.359 - j * 0.038], [0.085, 0.371, 0.145], -1.13);
        horn(j % 2 ? flame : gold, [0, 0.743 - j * 0.036, -0.71 - j * 0.036], [0.078, 0.42, 0.101], -2.39);
      }
    }
    pieces.push({ g: flush(), p: [0, 0, 0] });
    for (const s of sides)
      for (const k of sides) {
        egg(color, [0, -0.159, 0], [0.113, 0.264, 0.123], k * 0.12);
        egg(fox ? violet : steel, [0, -0.429, 0], [0.07, 0.235, 0.074], -k * 0.147);
        egg(gold, [0, -0.522, 0], [0.079, 0.043, 0.082]);
        egg(iron, [0, -0.61, 0.031], [0.093, 0.078, 0.136]);
        pieces.push({ g: flush(), p: [s * 0.173, 0.676, k * 0.386] });
      }
    if (fox) {
      for (let i = -4; i <= 4; i++) {
        egg(i % 2 ? violet : '#be5daa', [i * 0.104, 0.497, 0], [0.111, 0.581, 0.117], 0, -i * 0.196);
        horn(bone, [i * 0.198, 0.949 - 0.014 * i * i, 0], [0.111, 0.39, 0.117], 0, -i * 0.196);
      }
      pieces.push({ g: flush(), p: [0, 0.671, -0.61] });
    }
  } else if (eagle) {
    const trunk = new T.LatheGeometry(
      [
        [0, 0.55],
        [0.146, 0.68],
        [0.273, 0.919],
        [0.311, 1.09],
        [0.253, 1.221],
        [0.236, 1.37],
        [0.19, 1.49],
        [0.104, 1.554],
        [0, 1.571],
      ].map(([x, y]) => new T.Vector2(x, y)),
      24,
    );
    const coords = trunk.attributes.position;
    for (let i = 0; i < coords.count; i++) coords.setZ(i, coords.getZ(i) + 0.52 * (coords.getY(i) - 1));
    trunk.computeVertexNormals();
    add(trunk, iron, [0, 0, 0]);
    horn(gold, [0, 1.239, 0.576], [0.057, 0.161, 0.051], 2.878);
    for (const s of sides) {
      egg(gold, [s * 0.117, 1.412, 0.404], [0.089, 0.033, 0.021], 0, s * 0.43);
      egg('#15121d', [s * 0.103, 1.466, 0.382], [0.137, 0.045, 0.051], 0, s * 0.41);
      for (let i = 0; i < 5; i++)
        horn(
          i === 0 ? gold : bone,
          [s * (0.217 - i * 0.037), 1.28 - 0.021 * i, 0.19 + 0.039 * i],
          [0.091, 0.351, 0.095],
          2.78,
          -s * 0.34,
        );
      horn(steel, [s * 0.168, 1.535, 0.065], [0.085, 0.42, 0.065], -0.98, -s * 0.51);
    }
    horn(gold, [0, 1.315, 0.462], [0.101, 0.305, 0.101], 2.06);
    // Tinh anh Đại Bàng: vương miện gai, mỏ dài cong, mắt đỏ rực, giáp ngực gai.
    for (let i = -3; i <= 3; i++)
      horn(i % 2 ? bone : gold, [i * 0.075, 1.56 - Math.abs(i) * 0.02, 0.16], [0.045, 0.34 - Math.abs(i) * 0.035, 0.05], -0.55, -i * 0.16);
    // Đầu mỏ móc đen: nhỏ và ôm sát mỏ vàng, tránh thành mảng tam giác đen chìa ra
    // (hull mực đẩy normal 0.028 làm nón nhọn phình thêm).
    horn('#2b1a12', [0, 1.285, 0.585], [0.042, 0.21, 0.042], 2.5);
    for (const s of sides) {
      egg('#ff1a1a', [s * 0.105, 1.41, 0.42], [0.055, 0.04, 0.035], 0, s * 0.3);
      horn(bone, [s * 0.16, 1.5, 0.3], [0.04, 0.3, 0.045], -0.7, -s * 0.45);
      for (let j = 0; j < 3; j++)
        horn(steel, [s * (0.14 + j * 0.07), 1.02 - j * 0.13, 0.3 - j * 0.03], [0.05, 0.26, 0.05], 0.5, -s * 0.5);
    }
    for (const s of sides) {
      egg(flame, [s * 0.105, 1.403, 0.391], [0.061, 0.029, 0.026], 0, s * 0.262);
      for (let j = 0; j < 3; j++)
        horn(gold, [s * 0.108 + j * 0.04, 0.66, 0.27], [0.04, 0.36, 0.05], 2.741);
    }
    pieces.push({ g: flush(), p: [0, 0, 0] });
    for (const s of sides) {
      for (let j = 0; j < 10; j++) {
        egg(
          j % 2 ? iron : steel,
          [s * (0.506 - j * 0.019), 0.142 - j * 0.028, -j * 0.042],
          [0.598 - j * 0.02, 0.102, 0.069],
          0,
          s * (0.474 - j * 0.082),
        );
        horn(
          gold,
          [s * (0.991 - j * 0.036), 0.391 - j * 0.077, -j * 0.042],
          [0.063, 0.325, 0.061],
          0,
          -s * (1.148 + j * 0.083),
        );
      }
      pieces.push({ g: flush(), p: [s * 0.123, 1.174, 0] });
    }
  } else {
    if (id === 'chan_tinh') {
      for (const s of sides) {
        for (let i = 0; i < 4; i++) {
          egg(
            i % 2 ? iron : steel,
            [s * (0.38 + i * 0.055), 1.18 - i * 0.054, 0.026],
            [0.221, 0.125, 0.247],
            0,
            -s * 0.34,
          );
          horn(gold, [s * (0.38 + i * 0.075), 1.36 - i * 0.053, 0.026], [0.053, 0.29, 0.07], 0, -s * 0.59);
          egg(i % 2 ? iron : gold, [s * 0.51, 0.732 - i * 0.058, 0.15], [0.194, 0.051, 0.186]);
          horn('#371e19', [s * (i * 0.048 + 0.01), 1.105 + i * 0.029, 0.215], [0.068, 0.34, 0.067], 2.9);
        }
        egg('#4b2620', [s * 0.12, 1.456, 0.244], [0.142, 0.042, 0.039], 0, s * 0.37);
      }
      egg('#6b3931', [0, 0.87, 0], [0.427, 0.391, 0.318]);
      egg('#975243', [0, 1.34, 0.039], [0.284, 0.267, 0.231]);
      for (const s of sides) {
        horn(gold, [s * 0.232, 1.597, 0], [0.102, 0.426, 0.113], -0.36, -s * 0.484);
        egg(flame, [s * 0.111, 1.393, 0.249], [0.079, 0.031, 0.03], 0, s * 0.25);
        horn(bone, [s * 0.125, 1.236, 0.251], [0.036, 0.165, 0.04]);
        egg(iron, [s * 0.218, 0.364, 0], [0.152, 0.39, 0.169]);
        egg('#834638', [s * 0.471, 0.884, 0.096], [0.178, 0.366, 0.173], 0, s * 0.223);
      }
      egg('#543929', [0.548, 0.911, 0.29], [0.056, 0.629, 0.057]);
      egg(steel, [0.548, 1.493, 0.29], [0.242, 0.229, 0.241]);
      pieces.push({ g: flush(), p: [0, 0, 0] });
      return pieces;
    }
    for (let i = 0; i < 4; i++) {
      add(
        new T.TorusGeometry(0.462 - 0.069 * i, 0.167, 10, 28),
        i % 2 ? moss : '#244936',
        [0, 0.171 + i * 0.139, 0],
        1.57,
      );
    }
    egg(moss, [0, 0.876, 0], [0.238, 0.612, 0.219], 0.22);
    egg(gold, [0, 0.974, 0.171], [0.145, 0.426, 0.089], 0.28);
    for (const s of sides) {
      egg(moss, [s * 0.268, 1.16, 0.05], [0.246, 0.529, 0.126], 0, -s * 0.29);
      for (let j = 0; j < 4; j++)
        horn(
          gold,
          [s * (0.392 + j * 0.042), 1.115 + j * 0.126, 0.062],
          [0.079, 0.318, 0.082],
          0,
          -s * 1.127,
        );
    }
    for (const s of sides)
      for (let j = 0; j < 8; j++) {
        horn(
          j % 2 ? gold : '#0e3731',
          [s * (0.19 + j * 0.018), 1.63 - j * 0.027, 0.18],
          [0.042, 0.41, 0.089],
          -0.93,
          -s * 0.69,
        );
        egg(j % 2 ? gold : moss, [s * 0.11, 0.69 + j * 0.08, 0.17 + j * 0.024], [0.12, 0.041, 0.086]);
      }
    egg(moss, [0, 1.428, 0.263], [0.349, 0.227, 0.31]);
    egg('#651f27', [0, 1.341, 0.488], [0.227, 0.122, 0.126]);
    for (const s of sides) {
      horn(bone, [s * 0.151, 1.308, 0.562], [0.04, 0.237, 0.041], Math.PI);
      egg('#ff731d', [s * 0.203, 1.505, 0.486], [0.084, 0.035, 0.046], 0, s * 0.39);
    }
    pieces.push({ g: flush(), p: [0, 0, 0] });
  }
  return pieces;
}
// Cel-toon-3d dùng chung ở ./celToon (mẫu Đại Bàng tinh anh).
export function Legend({
  heroId,
  animState,
  phaseOffset,
  star,
  children,
}: {
  heroId: HeroId;
  animState: AnimState;
  phaseOffset?: number;
  star: number;
  children?: ReactNode;
}) {
  const pieces = useMemo(() => animal(heroId), [heroId]);
  const ref = useRef<T.Group>(null!),
    wings = heroId === 'dai_bang',
    horse = heroId === 'thanh_giong';
  useFrame(({ clock }) => {
    const group = ref.current,
      t = clock.elapsedTime,
      beat = phaseOffset == null ? Math.sin(18 * t) : Math.sin(Math.PI * phaseOffset),
      busy = animState === 'walk' || animState === 'cast';
    group.position.y = wings
      ? 0.086 * Math.sin(4 * t)
      : busy
        ? 0.054 * Math.abs(Math.sin(9 * t))
        : 0.015 * Math.sin(3 * t);
    group.rotation.x =
      animState === 'attack'
        ? 0.199 * beat
        : animState === 'death'
          ? -1.24
          : horse && animState === 'cast'
            ? -0.27 * (phaseOffset == null ? 1 : beat)
            : 0;
    if (wings) {
      const strike = animState === 'cast' || animState === 'attack';
      const rush = strike ? Math.pow(Math.max(0, beat), 3) : 0;
      group.position.z = 0.43 * rush;
      group.position.y += 0.168 * (strike ? 1 - rush : 0) - 0.216 * rush;
      if (animState !== 'death') group.rotation.x = 0.52 * rush;
    }
    pieces.forEach((_, i) => {
      if (i === 0) return;
      const o = group.children[i];
      if (wings) o.rotation.z = (i === 1 ? -1 : 1) * Math.sin(t * (busy ? 11 : 5)) * 0.55;
      else if (i === 5) o.rotation.z = 0.131 * Math.sin(t * 3);
      else o.rotation.x = (i === 1 || i === 4 ? 1 : -1) * Math.sin(10 * t) * (busy ? 0.59 : 0.012);
    });
  });
  return (
    <group ref={ref} scale={horse ? 0.892 : wings ? 1.22 : 1}>
      {pieces.map(({ g, p }, i) =>
        wings ? (
          <group key={i} position={p}>
            <mesh geometry={g} castShadow>
              <shaderMaterial
                vertexShader={celVertex}
                fragmentShader={celFragment}
                defines={{ USE_VERTEX_COLOR: 1 }}
                uniforms={{ tint: { value: new T.Color(star === 3 ? '#ffcf53' : 'white') } }}
              />
            </mesh>
            <mesh geometry={g}>
              <shaderMaterial
                side={T.BackSide}
                vertexShader={inkVertex}
                fragmentShader={inkFragment}
                uniforms={{ uWidth: { value: 0.028 } }}
              />
            </mesh>
          </group>
        ) : (
          <mesh key={i} geometry={g} position={p} castShadow>
            <meshStandardMaterial
              vertexColors
              metalness={horse ? 0.32 : 0.12}
              roughness={0.49}
              emissive={star === 3 ? '#9d5506' : '#050203'}
              color={star === 3 ? '#ffcf53' : 'white'}
            />
          </mesh>
        ),
      )}
      {children && (
        <group scale={0.81} position={[0, 0.426, -0.105]}>
          {children}
        </group>
      )}
    </group>
  );
}
