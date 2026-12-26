import {adultRig} from './adults/Adult';
import {sovereign} from './LySovereign';
import {Ascension,useRegalia,regalia} from './Ascension';
import {rank,readSeason} from '../data/season';
import { petDance } from './PetDance';
import { dragonFlight } from './DragonFlight';
import type { PetId } from '../data/pets';
import { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Item, RemoverIcon } from './Inventory';
import type { CombatState } from '../engine/types';

export interface Pickup {
  x: number;
  z: number;
  item?: number;
  remover?: boolean;
  taken?: boolean;
}
export interface Prize {
  battle: CombatState;
  start: number;
  duration: number;
  gold: number;
  before: number;
  path: Pickup[];
}
export function victoryPath(battle: CombatState, gold: number, before: number, remover = false): Prize {
  const path: Pickup[] = battle.units
    .filter((u) => !u.alive && !u.lootTaken && u.loot !== undefined)
    .map((u) => ({ x: u.x, z: u.z, item: u.loot }));
  if (remover) {
    const fallen = battle.units.filter((u) => u.team === 'enemy' && !u.alive && !u.tower);
    const at = fallen[Math.floor(Math.random() * fallen.length)];
    const x = at?.x ?? 0;
    path.push({ x: x + (x > 0 ? -0.85 : 0.85), z: at?.z ?? 0, remover: true });
  }
  path.push({ x: 2.65, z: 2.55 });
  return {
    battle,
    gold,
    before,
    path,
    start: performance.now(),
    duration: Math.min(7200, 3600 + path.length * 700),
  };
}
const jade = '#1cafac',
  deep = '#105969',
  cream = '#ffdf99',
  gold = '#ffae26',
  red = '#de3a25',
  ink = '#111328';
const bases:Partial<Record<PetId,PetId>>={ong:'chep',coc:'nghe',hac:'lac',ke:'phuong',trau:'ngua',lan:'nghe',rua:'quy',banh:'nghe',dua:'nghe',vang:'lac'};
function sculpt(pet: PetId,skin:PetId,grade:number) {
  const parts: T.BufferGeometry[] = [];
  function add(g: T.BufferGeometry, c: string, x: number, y: number, z: number) {
    if(skin==='vang' && c!==ink)c=c===snow?cream:gold;
    if(skin==='ke' && c!==ink && c!==gold && c!==ruby)c=snow;
    if(skin==='rua' && c===jade)c=gold;
    if(grade===3&&(c===jade||c===red||c===violet))c=regalia[skin][1];
    if(grade>=2&&c===gold)c=grade===2?'#ffce64':'#fff3ac';
    const a = g.index ? g.toNonIndexed() : g;
    a.translate(x, y, z);
    const data = new Float32Array(a.attributes.position.count * 3),
      color = new T.Color(c);
    for (let i = 0; i < data.length; i += 3) color.toArray(data, i);
    a.setAttribute('color', new T.BufferAttribute(data, 3));
    parts.push(a);
  }
  const ball = (c: string, x: number, y: number, z: number, w: number, h = w, d = w) =>
    add(new T.SphereGeometry(1, 10, 7).scale(w, h, d), c, x, y, z);
  const tip = (c: string, x: number, y: number, z: number, r: number, h: number, tilt: number) =>
    add(new T.ConeGeometry(r, h, 9).rotateZ(tilt), c, x, y, z);
  const finish = () => mergeGeometries(parts.splice(0));
  // Local axes face +Z. The head, tail and limbs have separate pivots.
  const tube = (c: string, r: number, ...line: [number, number, number][]) =>
    add(
      new T.TubeGeometry(new T.CatmullRomCurve3(line.map((p) => new T.Vector3(...p))), 16, r, 6),
      c,
      0,
      0,
      0,
    );
  const eye = (s: number, x: number, y: number, z: number, r: number) => {
    ball(ink, s * x, y, z, r, r * 1.21, r * 0.75);
    ball('#fffcee', s * x - r * 0.21, y + r * 0.39, z + r * 0.66, r * 0.3);
  };
  const ruby = '#ec3931',
    amber = '#ff7419',
    opal = '#40f1d5',
    pine = '#06594b';
  const snow = '#fff8ed',
    pink = '#ff80ad',
    violet = '#9043d2',
    blue = '#275c9a',
    steel = '#354467';
  const plume = (
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    l: number,
    tilt: number,
    sweep = 0,
  ) =>
    add(
      new T.SphereGeometry(1, 10, 7)
        .scale(w, l, w * 0.78)
        .rotateX(tilt)
        .rotateZ(sweep),
      color,
      x,
      y,
      z,
    );
  if (skin==='coc'||skin==='banh'||skin==='dua'||skin==='ong'||skin==='trau'||skin==='lan'){
    const frog=skin==='coc',cube=skin==='banh',whale=skin==='ong',ox=skin==='trau',unicorn=skin==='lan';
    const fur=whale?'#119dbc':unicorn?jade:cube?'#57a638':frog||ox?gold:'#984921';
    if(cube){
      add(new T.BoxGeometry(.92,.79,.81),fur,0,.71,0);
      for(const s of [-1,1]){
        add(new T.BoxGeometry(.977,.052,.83),cream,0,.71+s*.23,0);
        add(new T.BoxGeometry(.059,.825,.84),cream,s*.24,.71,0);
      }
    }else{
      ball(fur,0,.61,0,.49,.49,whale?.72:.52);
      ball(cream,0,.45,.12,.435,.32,.46);
    }
    const body=finish();
    if(!cube)ball(fur,0,0,.04,.48,.39,.41);
    for(const s of [-1,1]){
      if(frog)ball(gold,s*.24,.23,.2,.18);
      eye(s,.216,frog?.24:0,cube?.05:.37,.092);
      if(ox||unicorn)tube(unicorn?gold:cream,.079,[s*.32,.18,0],[s*.56,.29,0],[s*.62,.59,-.08]);
      if(whale)tube('#77f5ff',.027,[0,.34,0],[s*.04,.63,0],[s*.2,.7,0],[s*.25,.58,0]);
      if(skin==='dua'||cube)plume(pine,s*.11,.34,0,.093,.3,.4,s*.52);
    }
    if(ox||unicorn)ball(cream,0,-.13,.388,.274,.139,.142);
    if(frog) add(new T.CylinderGeometry(.15,.15,.04,16).rotateX(1.57),amber,0,-.105,.468);
    if(!cube)ball(ink,0,-.083,.448,.091,.024,.018);
    const head=finish();
    for(const s of [-1,1])ball(fur,s*.145,0,-.12,.19,.077,.15);
    const tail=finish();ball(fur,0,-.083,0,.14,.16,whale?.29:.14);
    return {body,head,tail,foot:finish()};
  }
  if (pet === 'lac') {
    ball(snow, 0, 0.54, 0, 0.28, 0.28, 0.55);
    tube(snow, 0.12, [0, 0.48, 0.28], [0, 0.7, 0.38], [0, 0.87, 0.24], [0, 1.05, 0.288]);
    ball(gold, 0, 0.8, 0.3, 0.151, 0.058, 0.15);
    const body = finish();
    ball(snow, 0, 0.09, 0.03, 0.23, 0.238, 0.261);
    ball(ruby, 0, 0.29, 0.001, 0.155, 0.077, 0.155);
    for (const s of [-1, 1]) {
      eye(s, 0.147, 0.112, 0.187, 0.061);
      plume(deep, s * 0.104, 0.325, -0.206, 0.045, 0.306, -1.12, -s * 0.39);
    }
    add(new T.ConeGeometry(0.089, 0.64, 10).rotateX(1.61), gold, 0, 0.044, 0.512);
    const head = finish();
    for (let i = -2; i <= 2; i++)
      plume(
        i % 2 ? jade : deep,
        i * 0.093,
        0.055,
        -0.35,
        0.095,
        0.55 - 0.09 * Math.abs(i),
        -1.39,
        -i * 0.57,
      );
    const tail = finish();
    for (let j = 0; j < 10; j++) {
      const f = j / 9;
      add(
        new T.SphereGeometry(1, 10, 6)
          .scale(0.635 - 0.19 * f, 0.055, 0.091)
          .rotateZ(0.54 - 0.44 * f)
          .rotateY(0.09 + 0.97 * f),
        [deep, jade, gold, snow, snow][Math.floor(j / 2)],
        0.45 - 0.21 * f,
        0.28 - 0.25 * f,
        0.2 - 0.78 * f,
      );
    }
    ball(snow, 0.23, 0.09, 0, 0.36, 0.129, 0.31);
    ball(gold, 0.28, 0.198, 0.027, 0.147, 0.041, 0.136);
    ball(jade, 0.28, 0.23, 0.027, 0.102, 0.036, 0.096);
    return { body, head, tail, foot: finish() };
  }
  if (pet === 'chep') {
    ball(amber, 0, 0.62, 0, 0.385, 0.426, 0.723);
    ball(cream, 0, 0.478, 0.038, 0.368, 0.313, 0.614);
    for (let j = 0; j < 6; j++)
      plume(j % 2 ? gold : ruby, 0, 1.016 - j * 0.041, 0.09 - j * 0.096, 0.075, 0.212, -0.69);
    for (const s of [-1, 1])
      for (let j = 0; j < 4; j++)
        ball(
          j % 2 ? gold : amber,
          s * (0.35 - 0.017 * j * j),
          0.693,
          0.089 - j * 0.151,
          0.054,
          0.149,
          0.112,
        );
    const body = finish();
    ball(amber, 0, 0, 0, 0.393, 0.371, 0.378);
    ball(cream, 0, -0.122, 0.024, 0.377, 0.244, 0.358);
    ball(ruby, 0, 0.235, 0.17, 0.149, 0.111, 0.119);
    for (const s of [-1, 1]) {
      eye(s, 0.244, 0.053, 0.268, 0.088);
      tube(gold, 0.039, [s * 0.15, 0.273, 0], [s * 0.235, 0.48, -0.093], [s * 0.23, 0.567, -0.196]);
      ball(gold, s * 0.23, 0.567, -0.196, 0.045);
      tube(
        gold,
        0.02,
        [s * 0.105, -0.105, 0.34],
        [s * 0.437, -0.133, 0.29],
        [s * 0.52, 0.045, 0.134],
        [s * 0.477, 0.099, 0.14],
      );
    }
    add(new T.TorusGeometry(0.083, 0.034, 7, 16).scale(1, 0.8, 1), red, 0, -0.076, 0.373);
    const head = finish();
    for (let k = -2; k <= 2; k++)
      plume(
        k % 2 ? amber : ruby,
        0,
        k * 0.103,
        -0.277,
        0.125,
        0.338,
        k > 0 ? -0.88 : k < 0 ? -2.25 : -1.57,
      );
    const tail = finish();
    for (let i = 0; i < 4; i++)
      plume(
        i % 2 ? amber : gold,
        0.235,
        -0.082 + i * 0.049,
        -0.165,
        0.069,
        0.285,
        -1.09 + i * 0.224,
        -1.15,
      );
    return { body, head, tail, foot: finish() };
  }
  if (pet === 'ngua') {
    ball(steel, 0, 0.544, 0, 0.364, 0.348, 0.612);
    plume(steel, 0, 0.761, 0.321, 0.294, 0.422, 0.32);
    ball(ruby, 0, 0.788, -0.09, 0.374, 0.145, 0.32);
    ball(gold, 0, 0.8, -0.09, 0.388, 0.094, 0.337);
    for (let i = 0; i < 5; i++)
      plume(i % 2 ? amber : ruby, 0, 0.895 + i * 0.079, 0.052, 0.101, 0.25, -1.03);
    const body = finish();
    ball(steel, 0, 0.117, 0, 0.313, 0.348, 0.348);
    ball('#899ab4', 0, -0.061, 0.233, 0.259, 0.207, 0.285);
    ball(gold, 0, 0.003, 0.244, 0.277, 0.071, 0.248);
    for (const s of [-1, 1]) {
      plume(steel, s * 0.184, 0.403, -0.056, 0.084, 0.196, -0.27, -s * 0.25);
      ball(ink, s * 0.104, -0.044, 0.494, 0.035, 0.029, 0.027);
      eye(s, 0.216, 0.159, 0.237, 0.078);
      tube(gold, 0.031, [s * 0.01, 0.197, 0.293], [s * 0.19, 0.294, 0.195], [s * 0.313, 0.21, -0.019]);
    }
    add(new T.OctahedronGeometry(0.118).scale(0.77, 1.45, 0.64), ruby, 0, 0.263, 0.299);
    plume(amber, 0, 0.463, -0.08, 0.098, 0.261, -0.89);
    const head = finish();
    for (let k = -1; k <= 1; k++) {
      tube(
        k ? ruby : amber,
        0.079,
        [0, 0.111, -0.012],
        [k * 0.111, 0.269, -0.243],
        [k * 0.103, 0.201, -0.481],
        [k * 0.125, 0.342, -0.687],
      );
      plume(k ? amber : gold, k * 0.125, 0.385, -0.711, 0.074, 0.175, -0.611);
    }
    const tail = finish();
    ball(steel, 0, 0.004, 0, 0.115, 0.217, 0.116);
    ball(gold, 0, -0.131, 0, 0.126, 0.058, 0.127);
    ball(ink, 0, -0.204, 0.026, 0.126, 0.109, 0.156);
    return { body, head, tail, foot: finish() };
  }
  if (pet === 'ho' || pet === 'cao') {
    const fox = pet === 'cao',
      fur = fox ? '#f6c8fc' : snow,
      accent = fox ? violet : blue;
    ball(fur, 0, 0.495, 0, 0.367, 0.352, 0.551);
    ball(snow, 0, 0.526, 0.252, 0.341, 0.357, 0.318);
    if (!fox) for (const z of [-0.31, -0.13, 0.04]) ball(steel, 0, 0.598, z, 0.352, 0.273, 0.051);
    ball(fox ? violet : ruby, 0, 0.673, 0.337, 0.401, 0.098, 0.359);
    ball(gold, 0, 0.582, 0.665, 0.087);
    const body = finish();
    ball(fur, 0, 0, 0, 0.473, 0.413, 0.411);
    for (const s of [-1, 1]) {
      if (fox) {
        tip(violet, s * 0.319, 0.402, -0.04, 0.183, 0.477, -s * 0.328);
        tip(pink, s * 0.323, 0.402, 0.026, 0.128, 0.358, -s * 0.328);
        for (let j = 0; j < 3; j++)
          tip(snow, s * 0.382, -0.117 + j * 0.062, 0.056, 0.095, 0.345, -s * 1.29);
      } else {
        ball(steel, s * 0.344, 0.297, -0.061, 0.162);
        ball(pink, s * 0.344, 0.299, 0.021, 0.108);
        for (let j = 0; j < 2; j++)
          add(
            new T.ConeGeometry(0.061, 0.192, 8).rotateZ(s * 1.34).rotateY(s * 0.72),
            steel,
            s * 0.374,
            0.028 + j * 0.105,
            0.211,
          );
      }
      ball(snow, s * 0.128, -0.113, 0.31, 0.187, 0.142, 0.142);
      eye(s, 0.211, 0.039, 0.354, 0.084);
      ball(pink, s * 0.311, -0.053, 0.296, 0.053, 0.024, 0.029);
    }
    ball(ink, 0, -0.065, 0.452, 0.076, 0.05, 0.051);
    if (fox) {
      add(new T.OctahedronGeometry(0.101).scale(0.76, 1.32, 0.64), violet, 0, 0.218, 0.349);
      ball(pink, 0, 0.212, 0.414, 0.034);
    } else {
      for (const k of [-1, 0, 1]) plume(steel, k * 0.106, 0.285, 0.259, 0.046, 0.156, -0.758, k * 0.269);
    }
    const head = finish();
    if (fox) {
      for (let j = -4; j <= 4; j++) {
        const a = j * 0.354,
          x = 0.764 * Math.sin(a),
          y = 0.861 * Math.cos(a) + 0.14,
          z = -0.55 + 0.039 * Math.abs(j);
        const root = new T.Vector3(0, 0.074, 0),
          end = new T.Vector3(x, y, z),
          axis = end.clone().sub(root);
        add(
          new T.SphereGeometry(1, 12, 10)
            .scale(0.155, axis.length() * 0.57, 0.156)
            .applyQuaternion(
              new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize()),
            ),
          j % 2 ? violet : '#bb69ed',
          x * 0.5,
          y * 0.5 + 0.037,
          z * 0.5,
        );
        plume(snow, x * 1.04, y + 0.063, z, 0.117, 0.192, 0.23, -a);
      }
    } else {
      for (let j = 0; j < 17; j++)
        ball(
          j % 4 < 2 ? steel : snow,
          0.22 * Math.sin(j * 0.25),
          j * 0.038,
          -0.5 * Math.sin(j * 0.133),
          0.087,
        );
    }
    const tail = finish();
    ball(fur, 0, -0.061, 0, 0.123, 0.183, 0.119);
    ball(accent, 0, -0.159, 0, 0.129, 0.052, 0.12);
    ball(snow, 0, -0.237, 0.034, 0.14, 0.098, 0.164);
    return { body, head, tail, foot: finish() };
  }
  if (pet === 'quy') {
    ball(cream, 0, 0.31, 0, 0.64, 0.22, 0.69);
    ball(pine, 0, 0.43, 0, 0.68, 0.43, 0.72);
    add(new T.TorusGeometry(0.65, 0.056, 7, 28).rotateX(Math.PI / 2).scale(1, 1, 1.07), gold, 0, 0.37, 0);
    for (let k = 0; k < 7; k++) {
      const a = (k * Math.PI) / 3,
        ring = k === 6 ? 0 : 1;
      for (const layer of [0, 1]) {
        const r = (ring ? 0.235 : 0.265) - layer * 0.035;
        add(
          new T.CylinderGeometry(r, r, 0.045, 6).rotateX(0.49 * ring).rotateY(a),
          layer ? (ring ? '#229276' : opal) : gold,
          Math.sin(a) * 0.405 * ring,
          0.866 - 0.102 * ring + 0.024 * layer,
          Math.cos(a) * 0.405 * ring,
        );
      }
    }
    add(new T.OctahedronGeometry(0.126).scale(1, 0.7, 1), gold, 0, 0.935, 0);
    const body = finish();
    ball('#72bc78', 0, 0, 0, 0.36, 0.326, 0.31);
    ball(cream, 0, -0.113, 0.166, 0.327, 0.17, 0.215);
    ball('#704427', 0, -0.125, 0.37, 0.12, 0.014, 0.015);
    for (const s of [-1, 1]) {
      eye(s, 0.176, 0.04, 0.263, 0.08);
      ball(gold, s * 0.147, 0.168, 0.217, 0.121, 0.04, 0.061);
      tip(gold, 0.204 * s, 0.311, -0.01, 0.078, 0.204, -s * 0.34);
    }
    tip(gold, 0, 0.362, 0.017, 0.12, 0.315, 0);
    ball(gold, 0, 0.226, 0.016, 0.318, 0.074, 0.274);
    ball(ruby, 0, 0.239, 0.287, 0.065);
    const head = finish();
    add(new T.ConeGeometry(0.112, 0.44, 8).rotateX(-Math.PI / 2), pine, 0, 0, -0.21);
    const tail = finish();
    ball('#59a86d', 0, -0.115, 0, 0.165, 0.14, 0.241);
    for (let j = -1; j <= 1; j++) ball(gold, j * 0.079, -0.166, 0.184, 0.046, 0.053, 0.083);
    return { body, head, tail, foot: finish() };
  }
  if (pet === 'phuong') {
    ball('#cc192b', 0, 0.485, 0, 0.296, 0.39, 0.48);
    ball(gold, 0, 0.51, 0.196, 0.22, 0.31, 0.278);
    tube(ruby, 0.165, [0, 0.56, 0.17], [0, 0.82, 0.32], [0, 1, 0.25]);
    const body = finish();
    ball(ruby, 0, 0, 0, 0.298, 0.308, 0.302);
    ball(amber, 0, -0.08, 0.098, 0.279, 0.194, 0.225);
    for (const s of [-1, 1]) {
      eye(s, 0.145, 0.043, 0.248, 0.071);
      tube(gold, 0.028, [s * 0.071, 0.127, 0.282], [s * 0.213, 0.161, 0.153], [s * 0.345, 0.22, 0.018]);
    }
    add(new T.ConeGeometry(0.111, 0.332, 8).rotateX(1.74), gold, 0, -0.066, 0.416);
    for (let k = -1; k <= 1; k++) {
      const x = k * 0.142,
        y = 0.56 - 0.098 * Math.abs(k);
      tube(gold, 0.021, [0, 0.22, 0], [x, 0.39, -0.1], [x * 1.6, y, -0.25]);
      ball(k === 0 ? gold : amber, x * 1.6, y, -0.25, 0.057, 0.107, 0.091);
    }
    const head = finish();
    for (let k = -3; k <= 3; k++) {
      const x = k * 0.217,
        h = 0.58 - Math.abs(k) * 0.112,
        z = -1.22 + Math.abs(k) * 0.193;
      tube(k % 2 ? amber : ruby, 0.071, [0, 0, 0], [x * 0.45, -0.126, z * 0.53], [x, h, z]);
      ball(gold, x, h, z, 0.112, 0.15, 0.082);
      ball(pine, x, h + 0.026, z + 0.04, 0.076, 0.107, 0.068);
      ball(opal, x, h + 0.031, z + 0.085, 0.034);
    }
    const tail = finish();
    for (let j = 0; j < 8; j++) {
      const f = j / 7;
      add(
        new T.SphereGeometry(1, 9, 6)
          .scale(0.552 - 0.196 * f, 0.078, 0.095)
          .rotateZ(0.57 - 0.49 * f)
          .rotateY(0.16 + 0.62 * f),
        [gold, amber, ruby, '#a61438'][Math.floor(j / 2)],
        0.45 - 0.13 * f,
        0.27 - 0.28 * f,
        0.16 - 0.618 * f,
      );
    }
    ball(ruby, 0.185, 0.05, 0, 0.32, 0.119, 0.31);
    ball(gold, 0.22, 0.11, 0.015, 0.228, 0.068, 0.18);
    return { body, head, tail, foot: finish() };
  }
  if (pet === 'ly') {
    const bronze = '#ba5816',
      sun = '#ffca42';
    const { body, fly } = dragonFlight();
    ball(gold, 0, 0.025, 0, 0.335, 0.319, 0.31);
    ball(sun, 0, -0.06, 0.28, 0.25, 0.164, 0.309);
    ball(cream, 0, -0.196, 0.29, 0.222, 0.074, 0.272);
    ball(bronze, 0, -0.015, 0.519, 0.173, 0.085, 0.092);
    for (const s of [-1, 1]) {
      ball(ink, 0.083 * s, 0.026, 0.586, 0.039, 0.026, 0.026);
      eye(s, 0.188, 0.093, 0.23, 0.092);
      tube(ruby, 0.049, [s * 0.074, 0.175, 0.214], [s * 0.236, 0.228, 0.17], [s * 0.415, 0.319, -0.09]);
      tube(
        cream,
        0.022,
        [s * 0.15, -0.067, 0.478],
        [s * 0.406, -0.16, 0.36],
        [s * 0.539, 0.118, 0.21],
        [s * 0.417, 0.082, 0.194],
      );
      for (let k = 0; k < 4; k++)
        add(
          new T.ConeGeometry(0.109, 0.48, 7).rotateX(-1.1).rotateZ(-s * 0.59),
          k % 2 ? ruby : amber,
          s * 0.315,
          0.245 - k * 0.115,
          -0.135,
        );
    }
    tube(ruby, 0.072, [0, 0.21, 0.18], [0, 0.433, 0.196], [0, 0.57, -0.161], [0, 0.732, -0.294]);
    tube(sun, 0.046, [0, 0.23, 0.246], [0, 0.456, 0.24], [0, 0.606, -0.12]);
    ball(opal, 0, -0.206, 0.564, 0.114);
    const head = finish();
    head.scale(0.86, 0.84, 0.9);
    for (let k = -1; k <= 1; k++) {
      add(
        new T.SphereGeometry(1, 10, 8)
          .scale(0.055, 0.044, k ? 0.185 : 0.26)
          .rotateX(0.38)
          .rotateY(-k * 0.49),
        k ? amber : ruby,
        k * 0.074,
        0.063,
        -0.153,
      );
    }
    const tail = finish();
    ball(bronze, 0, -0.101, 0, 0.083, 0.172, 0.071);
    for (let j = -1; j <= 1; j++) ball(sun, 0.059 * j, -0.223, 0.058, 0.042, 0.049, 0.104);
    return { fly, body, head, tail, foot: finish() };
  }
  ball(jade, 0, 0.42, 0, 0.37, 0.34, 0.56);
  ball(cream, 0, 0.34, 0.1, 0.32, 0.23, 0.46);
  ball(red, 0, 0.54, 0.34, 0.43, 0.22, 0.34);
  ball(gold, 0, 0.41, 0.66, 0.14);
  ball(ink, 0, 0.39, 0.785, 0.04);
  ball(deep, 0, 0.63, -0.27, 0.31, 0.14, 0.32);
  ball(gold, 0, 0.75, -0.28, 0.21, 0.05, 0.22);
  const body = finish();
  ball(cream, 0, 0, 0.04, 0.48, 0.43, 0.43);
  for (let j = 0; j < 12; j++) {
    const t = (Math.PI * j) / 6;
    ball(j % 2 ? jade : deep, 0.44 * Math.cos(t), 0.38 * Math.sin(t), -0.08, 0.19, 0.18, 0.23);
  }
  for (const s of [-1, 1]) {
    tip(gold, s * 0.26, 0.46, -0.05, 0.107, 0.43, s * 0.44);
    tip(deep, s * 0.48, 0.25, 0, 0.165, 0.42, -s * 0.85);
    tip('#fc8b66', s * 0.49, 0.26, 0.092, 0.085, 0.26, -s * 0.85);
    ball(ink, s * 0.205, 0.043, 0.413, 0.107, 0.142, 0.061);
    ball('#fffef0', s * 0.18, 0.1, 0.469, 0.038);
    ball('#fe9361', s * 0.29, -0.077, 0.357, 0.08, 0.036, 0.035);
    ball(jade, s * 0.18, 0.238, 0.31, 0.22, 0.095, 0.117);
    ball('#fff5cd', s * 0.09, -0.106, 0.459, 0.148, 0.105, 0.074);
  }
  ball(jade, 0, 0.31, 0.29, 0.136, 0.161, 0.145);
  add(new T.OctahedronGeometry(0.102).scale(0.8, 1.25, 1), red, 0, 0.303, 0.434);
  ball(ink, 0, -0.038, 0.523, 0.091, 0.063, 0.046);
  ball('#ad3436', 0, -0.184, 0.433, 0.084, 0.06, 0.042);
  const head = finish();
  for (let j = 0; j < 10; j++)
    ball(j < 5 ? deep : jade, 0, 0.1 + j * 0.069, -0.28 * Math.sin(j * 0.45) - 0.09, 0.076 + j * 0.008);
  ball(gold, 0, 0.79, 0.139, 0.083);
  const tail = finish();
  ball(deep, 0, -0.12, 0, 0.116, 0.18, 0.118);
  ball(cream, 0, -0.246, 0.04, 0.129, 0.087, 0.15);
  ball(gold, 0, -0.178, 0, 0.125, 0.049, 0.134);
  return { body, head, tail, foot: finish() };
}
const home = { x: -4.9, z: 3.54 };
export function Companion({
  level,
  pet:skin,
  prize,
  onPickup,
  battle,
  portrait = false,
  won = false,
  demo,
  study = false,
  runner,
}: {
  study?: boolean;
  runner?: { dx: number; dy: number };
  pet: PetId;
  prize: Prize | null;
  onPickup?: (index: number) => void;
  battle?: CombatState | null;
  portrait?: boolean;
  level?: number;
  won?: boolean;
  demo?: { time: number; step: number; flying?: boolean };
}) {
  const pet=bases[skin]??skin;
  const bird = pet === 'phuong' || pet === 'lac',
    fish = pet === 'chep',
    paired = bird || fish,
    dragon = pet === 'ly',
    turtle = pet === 'quy';

  const grade = useMemo(()=>level ?? rank(readSeason(),skin),[level,skin]);
  const royal=skin==='ly'&&grade===3;
  const adult = useMemo(
    () => skin !== 'ly' && grade === 3 ? adultRig(skin, study) : null,
    [skin, grade, study],
  );
  useEffect(()=>()=>adult?.dispose(),[adult]);
  const jewels=useRegalia(skin,grade===3?1:grade);
  const geo = useMemo(
    () => adult ? null : royal ? sovereign() : sculpt(pet, skin, grade),
    [pet, skin, grade, royal, adult],
  );
  const tendril=geo&&'whisker' in geo && geo.whisker instanceof T.BufferGeometry ? geo.whisker : null;
  useEffect(() => () => {
    if (!geo) return;
    geo.body.dispose();
    geo.tail.dispose();
    geo.foot.dispose();
    geo.head.dispose();
    tendril?.dispose();
  }, [geo, tendril]);
  const dance = useMemo(() => geo?petDance(pet, geo.tail):null, [geo, pet]);
  const fx = useRef<T.InstancedMesh>(null!);
  const victory = useRef<number | null>(null);
  const sparks = dance && (
    <instancedMesh
      key={pet + 'fx'}
      ref={fx}
      args={[undefined, undefined, dance.count]}
      frustumCulled={false}
      visible={false}
    >
      <octahedronGeometry args={[1, pet === 'ngua' ? 1 : 0]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
  const mat = useMemo(
    () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.56, metalness: 0.13 }),
    [],
  );
  const body = useRef<T.Group>(null!),
    head = useRef<T.Mesh>(null!),
    tail = useRef<T.Mesh>(null!),
    legs = useRef<T.Group>(null!),
    shadow = useRef<T.Mesh>(null!);
  const pickups = useRef<(T.Group | null)[]>([]);
  const { gl, camera } = useThree();
  const marker = useRef<T.Mesh>(null!);
  const motion = useRef({
    ...home,
    tx: home.x,
    tz: home.z,
    yaw: 0.45,
    manualUntil: 0,
    route: null as Prize | null,
  });
  useEffect(() => {
    if (portrait) return;
    const canvas = gl.domElement;
    const plane = new T.Plane(new T.Vector3(0, 1, 0), -0.1);
    const ray = new T.Raycaster(),
      point = new T.Vector3();
    function direct(e: PointerEvent) {
      if (e.button !== 2 || document.body.classList.contains('moving-unit')) return;
      const node = (e.target as Element)?.closest<HTMLElement>('[data-pickup]');
      if (!node && e.target !== canvas) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      const m = motion.current;
      const index = Number(node?.dataset.pickup);
      const target = prize?.path[index] ?? battle?.units[index];
      if (target) {
        m.tx = target.x;
        m.tz = target.z;
        m.manualUntil = performance.now() + 1400;
        return;
      }
      const rect = canvas.getBoundingClientRect();
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - rect.left) * 2) / rect.width - 1,
          1 - ((e.clientY - rect.top) * 2) / rect.height,
        ),
        camera,
      );
      if (!ray.ray.intersectPlane(plane, point) || Math.abs(point.x) > 5.7 || Math.abs(point.z) > 5.2)
        return;
      m.manualUntil = performance.now() + 1400;
      m.tx = T.MathUtils.clamp(point.x, -5, 5);
      m.tz = T.MathUtils.clamp(point.z, -4.32, 4.38);
    }
    window.addEventListener('pointerdown', direct, true);
    return () => window.removeEventListener('pointerdown', direct, true);
  }, [gl, camera, prize, portrait, battle]);
  useFrame(({ clock }, delta) => {
    const t = demo?.time ?? (portrait ? 0 : clock.elapsedTime),
      m = motion.current;
    let x = m.x,
      z = m.z,
      yaw = m.yaw,
      hop = 0,
      moving = false;
    marker.current.visible = false;
    if (!portrait) {
      const now = performance.now();
      if (prize && now > prize.start + 3000 && now > m.manualUntil) {
        let best = Infinity;
        for (const drop of prize.path) {
          if (drop.taken) continue;
          const dist = Math.hypot(drop.x - x, drop.z - z);
          if (dist < best) {
            best = dist;
            m.tx = drop.x;
            m.tz = drop.z;
          }
        }
      }
      if (!prize && m.route && now > m.manualUntil) {
        m.tx = home.x;
        m.tz = home.z;
      }
      m.route = prize;
      const dx = m.tx - x,
        dz = m.tz - z,
        d = Math.hypot(dx, dz);
      if (d > 0.01) {
        const f = Math.min(1, (delta * (prize ? 10 : 5.6)) / d);
        x += dx * f;
        z += dz * f;
        yaw = Math.atan2(dx, dz);
        moving = true;
        hop = Math.abs(Math.sin(t * 12));
        marker.current.position.set(m.tx, 0.15, m.tz);
        marker.current.scale.setScalar(0.88 + 0.14 * Math.sin(t * 10));
        marker.current.visible = true;
      } else {
        x = m.tx;
        z = m.tz;
        yaw = dragon ? m.yaw : 0.45;
      }
    }
    // Sweep the segment so a slow frame cannot skip a pickup.
    function reached(px: number, pz: number) {
      const dx = x - m.x,
        dz = z - m.z;
      const f = T.MathUtils.clamp(((px - m.x) * dx + (pz - m.z) * dz) / (dx * dx + dz * dz || 1), 0, 1);
      return Math.hypot(px - m.x - f * dx, pz - m.z - f * dz) < 0.62;
    }
    if (prize) {
      prize.path.forEach((drop, i) => {
        if (drop.taken) return;
        const g = pickups.current[i];
        if (g) g.position.y = 0.67 + Math.sin(t * 4 + i) * 0.1;
        if (reached(drop.x, drop.z)) onPickup?.(i);
      });
    } else if (battle) {
      battle.units.forEach((u, i) => {
        if (!u.alive && !u.lootTaken && u.loot !== undefined && reached(u.x, u.z)) onPickup?.(i);
      });
    }
    if (prize && !moving) {
      yaw = pet === 'ngua' ? 1.18 : dragon ? 1.03 : 0.45;
      hop = 0;
    }
    const angle = yaw - m.yaw;
    m.yaw += Math.atan2(Math.sin(angle), Math.cos(angle)) * (1 - Math.exp(-16 * delta));
    m.x = x;
    m.z = z;
    shadow.current.position.set(portrait ? 0 : x, 0.13, portrait ? 0 : z);
    body.current.position.set(
      portrait ? 0 : x,
      (paired ? 0.38 + 0.084 * Math.sin(t * 3) : 0.14 + 0.024 * Math.sin(t * 3)) +
        hop * (turtle ? 0.039 : dragon || paired ? 0 : pet === 'ngua' ? 0.136 : 0.19),
      portrait ? 0 : z,
    );
    body.current.rotation.set(0, portrait ? 0 : m.yaw, 0, 'YXZ');
    if (!won) victory.current = null;
    else if (prize) victory.current = prize.start + prize.duration;
    else victory.current ??= performance.now();
    const elapsed = demo
      ? t - 2
      : victory.current === null
        ? 0
        : (performance.now() - victory.current) / 1000;
    if (adult) {
      body.current.position.y = .13;
      // The market moves the parent group, so read the runner's live direction there.
      const running = runner ? Math.abs(runner.dx) + Math.abs(runner.dy) > 1e-8 : moving;
      adult.pose(demo?.step ?? Math.min(.1, delta), running || !!demo?.flying, demo?.flying ? 0 : elapsed);
      return;
    }
    if(!geo||!dance)return;
    const pose = () =>
      dance.animate(t, elapsed, moving, body.current, head.current, tail.current, legs.current, fx.current);
    if (geo.fly) {
      geo.fly(
        demo?.step ?? (portrait && !royal ? 0 : Math.min(delta, 0.1)),
        body.current.rotation.y,
        moving || !!demo?.flying,
        head.current,
        tail.current,
        legs.current,
      );
      if(royal && demo?.flying) fx.current.visible=false;
      else pose();
      return;
    }
    head.current.rotation.z = 0.075 * Math.cos(t * 2);
    tail.current.rotation.y =
      (fish ? 0.66 : pet === 'cao' ? 0.135 : 0.22) * Math.sin(t * (fish ? (moving ? 10 : 5) : 4));
    tail.current.rotation.x =
      pet === 'cao' ? 0.102 * Math.sin(t * 2) : pet === 'ngua' ? 0.25 * Math.sin(t * 6) : 0;
    head.current.rotation.x = pet === 'ngua' ? 0.118 * Math.sin(t * (moving ? 12 : 3)) : 0;
    head.current.rotation.y = fish ? -0.14 * Math.sin(t * 5) : pet === 'ho' ? 0.17 * Math.sin(t * 2) : 0;
    legs.current.children.forEach((leg, i) => {
      leg.rotation.set(0, 0, 0);
      if (fish) leg.rotation.y = (i ? 1 : -1) * 0.43 * Math.sin(t * 8);
      else if (pet === 'ngua') leg.rotation.x = moving ? 0.71 * Math.sin(t * 13 + i * 0.91) : 0;
      else if (bird)
        leg.rotation.z = (i ? 1 : -1) * (0.22 + 0.45 * Math.sin(t * (pet === 'lac' ? 4.5 : 7)));
      else leg.rotation.x = moving ? Math.sin(t * 15) * (i === 0 || i === 3 ? 0.65 : -0.65) : 0;
    });
    pose();
  });
  return (
    <>
      <mesh ref={marker} visible={false} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.27, 0.34, 24]} />
        <meshBasicMaterial color="#78ffce" transparent opacity={0.95} />
      </mesh>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.51, 18]} />
        <meshBasicMaterial transparent opacity={0.33} color="#172134" depthWrite={false} />
      </mesh>
      <group ref={body} scale={adult ? (study?1:1.32/adult.height) : royal ? (demo ? .93 : .54) : 0.88+(grade-1)*0.045}>
        {adult && <primitive object={adult.root} dispose={null}/>}
        {geo&&<>
        {jewels && <Ascension model={jewels}/>}
        <mesh geometry={geo.body} material={mat} />
        <mesh
          key={pet}
          geometry={geo.head}
          ref={head}
          position={
            fish
              ? [0, 0.62, 0.388]
              : turtle
                ? [0, 0.412, 0.692]
                : dragon
                  ? [0, 1.08, 0.413]
                  : bird
                    ? [0, 1, 0.28]
                    : [0, 0.88, 0.38]
          }
          material={mat}
        >
          {tendril&&[-1,1].map(s=><mesh key={s} geometry={tendril} material={mat}
            position={[s*.21,-.014,.713]} scale-x={s}/>)}
          {jewels&&<mesh geometry={jewels.crown} material={mat}/>}
          {pet === 'ngua' && sparks}
        </mesh>
        {pet !== 'ngua' && sparks}
        <mesh
          key={pet + 'tail'}
          geometry={geo.tail}
          ref={tail}
          position={
            fish
              ? [0, 0.62, -0.534]
              : dragon
                ? [0, 0.36, -0.922]
                : bird
                  ? [0, 0.45, -0.32]
                  : [0, 0.41, -0.44]
          }
          material={mat}
        />
        <group key={pet + 'legs'} ref={legs}>
          {(paired ? [0, 1] : [0, 1, 2, 3]).map((i) => (
            <mesh
              key={i}
              material={mat}
              geometry={geo.foot}
              scale={[paired && !i ? -1 : 1, 1, 1]}
              position={
                fish
                  ? [i ? 0.292 : -0.292, 0.562, 0.082]
                  : bird
                    ? [i ? 0.18 : -0.18, 0.58, 0]
                    : turtle
                      ? [i % 2 ? 0.46 : -0.46, 0.286, i < 2 ? 0.357 : -0.357]
                      : dragon
                        ? [0, 0, 0]
                        : [i % 2 ? 0.23 : -0.23, 0.34, i < 2 ? 0.3 : -0.3]
              }
            />
          ))}
        </group>
        </>}
      </group>
      {prize?.path.map(({ x, z, item, remover }, i) =>
        prize.path[i].taken ? null : (
          <group
            key={i}
            ref={(v) => {
              pickups.current[i] = v;
            }}
            position={[x, 0.67, z]}
          >
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.32, 0.39, 20]} />
              <meshBasicMaterial color="#ffe591" transparent opacity={0.85} />
            </mesh>
            <Html center zIndexRange={[18, 12]} style={{ pointerEvents: 'none' }}>
              <div data-pickup={i}>
                {remover ? (
                  <RemoverIcon />
                ) : item !== undefined ? (
                  <Item id={-1 - item} size={34} />
                ) : (
                  <b className="nghe-gold">+{prize.gold} vàng</b>
                )}
              </div>
            </Html>
          </group>
        ),
      )}
    </>
  );
}
