import * as T from 'three';
import type { PetId } from '../../data/pets';
import type { V, Kit } from '../models3d/Toon';
import { craft } from '../models3d/festival/Craft';
export type Adult = Exclude<PetId, 'ly'>;
export type { V };
export const gold = '#ffc044',
  cream = '#fff1c9',
  white = '#fffaf3',
  ink = '#171124',
  red = '#d72524',
  jade = '#16d7af',
  pine = '#075052',
  bronze = '#a54b17',
  orange = '#ff721b',
  blue = '#1761aa',
  night = '#162951',
  pink = '#fa81af';
export const sides = [-1, 1],
  { sin, cos, PI } = Math;

// Every builder uses the same hierarchy. Empty joints are cheap, and the transform
// palette fits the existing 24-matrix shader even with all nine fox tails.
export function skeleton() {
  const root = new T.Group(),
    joints: T.Group[] = [];
  function joint(parent: T.Group) {
    const node = new T.Group();
    parent.add(node);
    joints.push(node);
    return node;
  }
  const body = joint(root),
    head = joint(body),
    jaw = joint(head);
  const legs = Array.from({ length: 4 }, () => joint(body));
  const feet = legs.map((l) => joint(l));
  const tails = Array.from({ length: 9 }, () => joint(body));
  const crest = joint(head),
    fx = joint(head),
    charm = joint(body),
    train = joint(body);
  return { root, joints, body, head, jaw, legs, feet, tails, crest, fx, charm, train };
}
export type Rig = ReturnType<typeof skeleton>;

export function studio(kit: Kit) {
  const k = craft(kit);
  function at(node: T.Group, p: V) {
    node.position.set(...p);
    k.set(node);
  }
  // Interpolate radius and centre independently to keep continuous silhouettes.
  function sweep(c: string, ps: V[], rs: number[], depth = 1, axis: V = [1, 0, 0], edge?: string) {
    const line = new T.CatmullRomCurve3(ps.map((p) => new T.Vector3(...p)));
    const points: V[] = [],
      widths: number[] = [];
    const steps = k.detail ? 4 : 2;
    for (let i = 0; i <= steps * (ps.length - 1); i++) {
      points.push(line.getPoint(i / (steps * (ps.length - 1))).toArray());
      const n = Math.min(rs.length - 2, Math.floor(i / steps));
      widths.push(T.MathUtils.lerp(rs[n], rs[n + 1], i / steps - n));
    }
    k.cloth(c, points, widths, depth, axis, edge);
  }
  function eye(x: number, y: number, z: number, size: number, hue: string, slant = 0.25) {
    for (const s of sides) {
      const a = s * x,
        r = size;
      k.ball(ink, [a, y, z], [1.22 * r, 0.91 * r, 0.67 * r], slant * s);
      k.ball(hue, [a, y - 0.04 * r, z + 0.25 * r], [0.91 * r, 0.74 * r, 0.65 * r], slant * s);
      k.ball(ink, [a - 0.09 * r * s, y + 0.055 * r, z + 0.54 * r], [0.53 * r, 0.63 * r, 0.52 * r], slant * s);
      k.ball(white, [a - 0.28 * r, y + 0.31 * r, z + 0.96 * r], [0.22 * r, 0.22 * r, 0.17 * r]);
      if (k.detail) k.ball(cream, [a + 0.26 * r, y - 0.29 * r, z + 0.89 * r], [0.092 * r, 0.092 * r, 0.081 * r]);
    }
  }
  // Three-toed feet, folded distal joint and contrasting claws.
  function claw(c: string, r: number) {
    k.ball(c, [0, 0.015, 0.02], [r, r * 0.56, r * 1.08]);
    for (let i = -1; i <= 1; i++) {
      const x = r * i * 0.57;
      k.ball(c, [x, 0, 0.81 * r], [r * 0.4, r * 0.43, r * 0.67]);
      k.link(cream, [x, 0, 1.16 * r], [x * 1.24, -r * 0.18, 1.72 * r], r * 0.2, 0.002);
    }
  }
  return { ...k, at, sweep, eye, claw };
}
export type Studio = ReturnType<typeof studio>;

export const profiles: Record<Adult, [number, number, string, string]> = {
  // nominal height, facing in display, preview action, caption
  nghe: [2.4, -0.54, 'Tuần môn', 'Bờm cuộn như mây, chân lân đeo vòng và chuông đồng trấn cửa.'],
  phuong: [3.44, -0.32, 'Bay thử', 'Phượng lửa sải cánh, chín dải lông mắt ngọc tỏa thành quạt.'],
  quy: [1.94, -0.6, 'Bước thử', 'Mai lục bảo khảm vàng, đầu rồng trầm tĩnh và chân trụ vững chãi.'],
  lac: [2.72, -0.76, 'Bay thử', 'Mỏ dài, cánh lam viền đồng và dải đuôi ngọc lướt gió.'],
  cao: [2.7, -0.39, 'Chạy thử', 'Chín đuôi tím chóp bạc xòe theo từng nhịp, mắt hồ ly ánh hồng.'],
  ngua: [2.71, -0.77, 'Phi thử', 'Giáp sắt ôm vai, bờm lửa và móng đồng. Chồm cao phun lửa khi thắng.'],
  chep: [2.42, -0.84, 'Bơi thử', 'Thân chép vảy son, râu vàng, sừng rồng và vây đuôi lụa.'],
  ho: [2.28, -0.61, 'Vồ thử', 'Vai vạm vỡ, vằn chàm trên lông trắng và đôi nanh dài.'],
  ong: [2.72, -0.76, 'Bơi thử', 'Cá voi lưng lam, bụng vân sóng, vây dài và vòi nước hai nhánh.'],
  coc: [2.24, -0.45, 'Nhảy thử', 'Đùi sau cuộn khỏe, lưng cõng tiền cổ và miệng ngậm đồng xu.'],
  hac: [3.07, -0.72, 'Bay thử', 'Cổ cong chữ S, mào son, chân cao và cánh trắng chóp đen.'],
  ke: [2.57, -0.67, 'Sải bước', 'Mào đỏ nhiều tầng, cựa vàng, đuôi cầu vồng uốn cong.'],
  trau: [2.45, -0.62, 'Húc thử', 'Cặp sừng đồng rộng, u vai cao và yếm đỏ mang chuông.'],
  lan: [2.84, -0.63, 'Lướt thử', 'Dáng hươu, bờm xanh ngọc, vảy vàng và sừng phân nhánh.'],
  rua: [2.49, -0.64, 'Bơi thử', 'Mai hổ phách nâng gươm báu, bốn mái chèo xẻ nước.'],
  banh: [2.45, -0.41, 'Bước thử', 'Võ tướng lá dong thắt lạt vàng, song quyền bọc giáp tre.'],
  dua: [2.52, -0.44, 'Lăn thử', 'Nghệ nhân gáo dừa đội tán lá, thổi sáo trúc và thu mình lăn tròn.'],
  vang: [2.84, -0.68, 'Bay thử', 'Chim thiêng mỏ đồng, cánh khắc tia mặt trời, lông vàng đuôi lửa.'],
};
