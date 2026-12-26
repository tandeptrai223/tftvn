import * as T from 'three';
import type { V } from '../Toon';
import type { FestivalId } from '../../../data/heroes';

// Order is topological: the shader palette multiplies each child by its parent.
// Each actor keeps its own joints, including when sharing a baked mesh.
export function skeleton() {
  const root = new T.Group();
  const joints: T.Group[] = [];
  function link(name: string, parent: T.Group, x = 0, y = 0, z = 0) {
    const node = new T.Group();
    node.name = name;
    node.position.set(x, y, z);
    parent.add(node);
    joints.push(node);
    return node;
  }
  const hips = link('hips', root, 0, 0.68);
  const body = link('body', hips);
  const head = link('head', body, 0, 0.685, 0.035);
  const crest = link('crest', head, 0, 0.215, -0.08);
  const tail = link('train', body, 0, 0.28, -0.2);
  const arm = (s: number) => {
    const shoulder = link('shoulder' + s, body, s * 0.29, 0.365);
    const elbow = link('elbow' + s, shoulder, 0, -0.275);
    const hand = link('grip' + s, elbow, 0, -0.246);
    const tool = link('prop' + s, hand);
    const ribbon = link('ribbon' + s, body, s * 0.21, 0.16, -0.18);
    return { s, shoulder, elbow, hand, tool, ribbon };
  };
  const leg = (s: number) => {
    const thigh = link('thigh' + s, hips, s * 0.14, -0.04);
    const shin = link('shin' + s, thigh, 0, -0.28);
    const foot = link('foot' + s, shin, 0, -0.28);
    return { s, thigh, shin, foot };
  };
  const arms = [arm(-1), arm(1)];
  const legs = [leg(-1), leg(1)];
  const companion = link('companion', hips);
  const otherHead = link('companion-head', companion, 0, 0.64, 0.02);
  const charm = link('charm', body);
  const spirit = link('spirit', body);
  const eyes = link('eyelids', head);
  const partnerEyes = link('partner-eyelids', otherHead);
  const hem = link('hem', body);
  return {
    eyes,
    partnerEyes,
    hem,
    root,
    joints,
    hips,
    body,
    head,
    crest,
    tail,
    arms,
    legs,
    companion,
    otherHead,
    charm,
    spirit,
  };
}
export type Skeleton = ReturnType<typeof skeleton>;

export const animalIds = [
  'nghe_da',
  'ngua_chin_hong_mao',
  'ca_chep_hoa_rong',
  'chim_than_an_khe',
  'ga_chin_cua',
  'trau_vang_ho_tay',
  'bach_ke_tinh',
  'chim_lac',
  'ky_lan',
] as const;
export type AnimalId = (typeof animalIds)[number];
export type PersonId = Exclude<FestivalId, AnimalId>;
export function isAnimal(id: FestivalId): id is AnimalId {
  return (animalIds as readonly string[]).includes(id);
}

// Artist's endpoint, in local coordinates of the moving prop (never a fixed world offset).
export function emitter(id: FestivalId, rig: Skeleton): [T.Group, V] {
  const { head, arms, spirit, charm } = rig;
  const tip = arms[1].tool;
  switch (id) {
    case 'ong_ba_bi':
      return [tip, [0, 0.02, 0.25]]; // burning centre of the lantern
    case 'so_dua':
      return [tip, [0, 0.39, 0]];
    case 'chu_teu':
      return [tip, [0, 0.12, 0.1]];
    case 'banh_chung_banh_giay':
      return [spirit, [0, 0, 0.33]];
    case 'chang_ngoc_may_man':
      return [tip, [0, 0.17, 0]];
    case 'thang_bom':
      return [tip, [0, 0.51, 0]];
    case 'co_tien_oc':
      return [tip, [0, 0.28, 0]];
    case 'cay_tre_tram_dot':
      return [tip, [0, 0.54, 0]];
    case 'coc_kien_troi':
      return [tip, [0, 0.2, 0]];
    case 'nghe_da':
      return [head, [0, -0.07, 0.39]];
    case 'ngua_chin_hong_mao':
      return [tip, [0, -0.07, 0.1]];
    case 'ong_but':
      return [tip, [0, 0.83, 0]];
    case 'than_tai':
      return [tip, [0, 0.14, 0]];
    case 'chu_cuoi':
      return [tip, [0, 0.71, 0]];
    case 'ong_to_ba_nguyet':
      return [charm, [0, 0, 0.08]];
    case 'ca_chep_hoa_rong':
      return [head, [0, 0.005, 0.32]];
    case 'chim_than_an_khe':
      return [head, [0, -0.175, 0.37]];
    case 'ma_da':
      return [tip, [0, 0.18, 0.06]];
    case 'ga_chin_cua':
      return [rig.legs[1].foot, [0, 0.055, 0.34]];
    case 'chuc_nu':
      return [tip, [0, 0.26, 0]];
    case 'phap_van':
      return [tip, [0, 0.22, 0.06]];
    case 'phap_loi':
      return [tip, [0, 0.576, 0.108]];
    case 'ho_phap':
      return [tip, [0, 1.02, 0]];
    case 'trau_vang_ho_tay':
      return [head, [0, 0.1, 0.39]];
    case 'hon_truong_ba':
      return [tip, [0, 0.122, 0.07]];
    case 'bach_ke_tinh':
      return [head, [0, -0.04, 0.288]];
    case 'chim_lac':
      return [head, [0, -0.064, 0.5]];
    case 'diem_vuong':
      return [tip, [0, 0.54, 0]];
    case 'ky_lan':
      return [head, [0, 0.533, 0.25]];
    case 'than_tru_troi':
      return [tip, [0, 0.982, 0]];
  }
}
