import * as T from 'three';
import packed from '../mesh/festival.b64?raw';
import type { V } from '../Toon';
import type { Craft } from './Craft';

// See scripts/festival_sculpt.py. The two resolutions share the same bind pose.
type Shape =
  | 'faceSilk'
  | 'faceSun'
  | 'faceIron'
  | 'faceSage'
  | 'arm'
  | 'sleeve'
  | 'leg'
  | 'hoof'
  | 'grasp'
  | 'coat'
  | 'jacket'
  | 'belly'
  | 'titan'
  | 'gown'
  | 'stallion'
  | 'lion'
  | 'ox'
  | 'bird'
  | 'carp'
  | 'toad'
  | 'cake'
  | 'reed';
const library = new Map<string, T.BufferGeometry>();
let data: DataView;
const spans = new Map<string, number>();
function decode(key: string) {
  const cached = library.get(key);
  if (cached) return cached;
  if (!data) {
    const bytes = Uint8Array.from(atob(packed), (c) => c.charCodeAt(0));
    data = new DataView(bytes.buffer);
    for (let i = 0, level = 0; i < bytes.length; level++) {
      const name = String.fromCharCode(...bytes.subarray(i, i + 16)).replace(/\0/g, '');
      spans.set(name + (level % 2), i + 16);
      i += 20 + 12 * data.getUint16(i + 16, true) + 6 * data.getUint16(i + 18, true);
    }
  }
  let o = spans.get(key);
  if (o === undefined) throw Error('No Blender mesh ' + key);
  const n = data.getUint16(o, true),
    triangles = data.getUint16(o + 2, true);
  o += 4;
  const geo = new T.BufferGeometry(),
    pos = new Float32Array(n * 3),
    normal = new Float32Array(n * 3),
    dye = new Float32Array(n * 3);
  for (let i = 0; i < n; i++, o += 12) {
    for (let c = 0; c < 3; c++) {
      pos[i * 3 + c] = data.getInt16(o + 2 * c, true) / 16000;
      normal[i * 3 + c] = data.getInt8(o + 6 + c) / 127;
      dye[i * 3 + c] = data.getUint8(o + 9 + c) / 200;
    }
  }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new T.BufferAttribute(normal, 3));
  geo.setAttribute('dye', new T.BufferAttribute(dye, 3));
  geo.setIndex(new T.BufferAttribute(new Uint16Array(data.buffer, o, triangles * 3), 1));
  library.set(key, geo);
  return geo;
}

type Settings = {
  scale?: V;
  offset?: V;
  // Joint to flex towards, and width of the transition on either side.
  bend?: T.Group;
  span?: number;
  endColor?: string;
  neck?: boolean;
  mirror?: boolean;
};
export function sculpt(k: Craft, name: Shape, color: string, settings: Settings = {}) {
  const { scale = [1, 1, 1], offset = [0, 0, 0], bend, span = 0.087, endColor, neck, mirror } = settings;
  const geo = decode(name + Number(k.detail)).clone();
  geo.scale(scale[0] * (mirror ? -1 : 1), scale[1], scale[2]);
  geo.translate(...offset);
  if (mirror) {
    const idx = geo.index!.array;
    for (let i = 0; i < idx.length; i += 3) {
      const v = idx[i];
      idx[i] = idx[i + 2];
      idx[i + 2] = v;
    }
  }
  const { position, dye } = geo.attributes,
    base = new T.Color(color),
    edge = new T.Color(endColor ?? color);
  const weights = bend ? new Float32Array(position.count) : undefined;
  const tint = new T.Color();
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    let mix = 0;
    if (bend && weights) {
      const dy = neck ? y - bend.position.y + 0.13 : bend.position.y - y;
      weights[i] = T.MathUtils.smoothstep(dy, -span, span);
      mix = neck ? T.MathUtils.smoothstep(dy, -0.24, 0.01) : T.MathUtils.smoothstep(dy, -0.03, 0.005);
      if (name === 'hoof')
        position.setZ(
          i,
          position.getZ(i) + bend.position.z * (1 - Math.min(1, Math.abs(dy) / -bend.position.y)),
        );
    } else if (endColor) mix = T.MathUtils.smoothstep(y, 0.045, 0.25);
    tint.copy(base).lerp(edge, mix);
    dye.setXYZ(i, tint.r * dye.getX(i), tint.g * dye.getY(i), tint.b * dye.getZ(i));
  }
  if (weights && bend) k.stitch(geo, bend, weights);
  k.add(geo, color);
}
