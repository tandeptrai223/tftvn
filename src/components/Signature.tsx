import { FirstLight } from './FirstLight';
import { CastBurst } from './CastBurst';
import type { CombatUnit } from '../engine/types';
import { ElementWake, type WakeKind } from './ElementWake';
import { apparition, magnitude, visionMaterial } from './Apparition';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { signaturePhase, PREVIEW_CAST, CAST_SECONDS } from '../engine/actionTime';
import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as T from 'three';
import { HERO_MAP, type HeroId } from '../data/heroes';
// Motif, spread, height and angular velocity
const motifs: Record<HeroId, [string, number, number, number]> = {
  kim_quy: ['pool', 2, 0.5, 2],
  thach_sanh: ['slash', 1.64, 1.5, 1],
  tam: ['plume', 1, 2.7, 4],
  tao_quan: ['fire', 1.35, 1.6, 2],
  tho_dia: ['spire', 0.74, 1.4, -2],
  da_trang: ['stone', 1.35, 1.4, 3],
  ngu_tinh: ['slash', 1.2, 1.2, -3],
  au_co: ['pearl', 1.6, 2, 3],
  lac_long_quan: ['pool', 2.3, 1.7, -2],
  mai_an_tiem: ['stone', 1.8, 2.2, 1],
  my_chau: ['plume', 1.45, 2.5, -2],
  trong_thuy: ['slash', 1.5, 2.1, 2],
  chu_dong_tu: ['pool', 1.7, 0.71, 5],
  tien_dung: ['veil', 1.2, 2.3, 5],
  tinh_ve: ['rain', 1.6, 3.8, 1],
  an_duong_vuong: ['bolt', 2.8, 1, 0],
  cao_lo: ['spire', 0.9, 2.4, 0],
  ha_ba: ['spire', 1.2, 2, -4],
  thuong_luong: ['pool', 2.1, 1.6, 4],
  ho_tinh: ['veil', 1.6, 2.4, -5],
  mau_thoai: ['veil', 1.35, 2.7, 3],
  ca_ong: ['pearl', 1.51, 1.86, -3],
  thanh_giong: ['fire', 1.6, 2.5, -1],
  mau_thuong_ngan: ['spire', 1.85, 2.2, 1],
  long_vuong: ['veil', 1, 3.5, 7],
  chan_tinh: ['slash', 2, 1.12, -2],
  son_tinh: ['stone', 2.2, 2.3, 1],
  thuy_tinh: ['pool', 2.6, 2.2, -3],
  mau_thuong_thien: ['rain', 1.7, 3, 2],
  lieu_hanh: ['plume', 2.4, 3.5, 6],
  ong_ba_bi: ['veil', 1.35, 1.9, -4.6],
  so_dua: ['slash', 1.45, 1.35, 3.8],
  chu_teu: ['pool', 1.8, 1.1, 3.2],
  banh_chung_banh_giay: ['pearl', 1.42, 1.45, 2.1],
  chang_ngoc_may_man: ['stone', 1.18, 1.15, 4.2],
  thang_bom: ['spire', 1.24, 1.75, -3.4],
  co_tien_oc: ['pearl', 1.15, 2.15, 3.6],
  cay_tre_tram_dot: ['spire', 1.55, 2.65, -0.8],
  coc_kien_troi: ['rain', 1.72, 2.95, 1.8],
  nghe_da: ['stone', 1.62, 1.68, -1.2],
  ngua_chin_hong_mao: ['fire', 1.92, 2.32, 3.9],
  ong_but: ['pearl', 1.56, 2.68, 1.6],
  than_tai: ['fire', 1.62, 1.98, 2.8],
  chu_cuoi: ['spire', 1.68, 2.55, 1.4],
  ong_to_ba_nguyet: ['veil', 1.75, 2.35, 5.2],
  ca_chep_hoa_rong: ['pool', 1.86, 2.45, 4.4],
  chim_than_an_khe: ['plume', 1.92, 2.86, -2.6],
  ma_da: ['pool', 1.64, 2.18, -5.8],
  ga_chin_cua: ['slash', 1.84, 1.52, 6.2],
  chuc_nu: ['plume', 1.76, 2.64, 4.8],
  phap_van: ['rain', 2.24, 3.42, -1.6],
  phap_loi: ['bolt', 2.64, 2.98, 5.6],
  ho_phap: ['spire', 1.48, 2.62, 0.9],
  trau_vang_ho_tay: ['slash', 2.16, 1.64, -3.2],
  hon_truong_ba: ['veil', 1.68, 2.54, -6.2],
  bach_ke_tinh: ['bolt', 2.08, 2.24, 3.4],
  chim_lac: ['rain', 2.32, 3.55, 2.2],
  diem_vuong: ['spire', 2.18, 3.45, -1.4],
  ky_lan: ['pearl', 2.28, 2.72, 3.8],
  than_tru_troi: ['stone', 2.52, 3.25, 0.6],
  doc_cuoc: ['stone', 2.3, 3.0, 0.8],
  dai_bang: ['plume', 2, 2, 3],
};
// A continuous strip with a soft edge and a luminous, moving crest.
// The geometry is static. All animation runs on the GPU.
function stream(shape: string, r: number, h: number, k: number, count: number, board: boolean) {
  const g = new T.PlaneGeometry(1, 1, board ? 36 : 80, board ? 4 : 8),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = g.attributes.uv.getX(i),
      w = g.attributes.uv.getY(i) - 0.5;
    const bell = Math.pow(Math.sin(u * Math.PI), 0.7),
      a = (k * 2 * Math.PI) / count;
    let theta = a + u * 4.9,
      d = r * (0.7 + 0.22 * u),
      y = 0.14 + u * h * 0.67 + w * bell * 0.36;
    switch (shape) {
      case 'bloom': {
        theta = a + w * 0.81 * bell;
        d = 0.14 + u * (k % 2 ? 1.25 : 1.65);
        y = 0.12 + u * u * (k % 2 ? 0.86 : 0.43) + w * w * 0.68 * bell;
        break;
      }
      case 'slash':
      case 'bolt':
        theta = a + u * 3.75;
        d = r * (0.79 + 0.19 * bell + w * bell * 0.39);
        y = 0.69 + Math.sin(theta * 1.5) * 0.54;
        break;
      case 'veil':
      case 'pearl':
        d = 0.48 + 0.79 * bell;
        theta = a + u * 5.9;
        y = 0.11 + u * h * 0.86 + (0.34 * w + 0.26 * Math.sin(theta * 2)) * bell;
        break;
      case 'pool':
        d = r * (0.53 + u * 0.38 + 0.08 * Math.sin(theta * 3));
        y = 0.18 + bell * (h * (0.36 + 0.24 * Math.sin(theta * 3)) + 0.49 * w);
        break;
      case 'fire':
      case 'spire':
      case 'rain':
        d = r * (0.46 + 0.16 * Math.cos(11 * k) + 0.23 * u + w * 0.31 * bell);
        theta = a + u * (shape === 'rain' ? 0.18 : 1.84) + 0.13 * Math.sin(7 * u + k);
        y = 0.11 + u * h * (0.74 + 0.24 * Math.sin(k * 29));
        break;
      case 'stone':
        theta = a + u * 3.57;
        d = r * (0.33 + 0.58 * u);
        y = 0.11 + bell * (0.5 + 0.24 * w);
        break;
    }
    p.setXYZ(i, d * Math.sin(theta), y, d * Math.cos(theta));
  }
  return g;
}
function discharge(branch: number, width = 1) {
  const pts = [];
  for (let j = 0; j <= 32; j++) {
    const t = j / 32,
      offset = Math.sin(j * 71.39) * 0.052 + Math.sin(j * 1.47) * 0.047;
    pts.push(
      new T.Vector3(
        (branch % 2 ? 1 : -1) *
          (0.72 + 0.55 * t + 0.21 * Math.sin(8 * t + branch) + offset + branch * 0.084),
        0.1 + t * (branch < 2 ? 3.5 : 1.81),
        -0.26 + 0.15 * Math.cos(j * 2.7) + branch * 0.22,
      ),
    );
  }
  return new T.TubeGeometry(new T.CatmullRomCurve3(pts), 64, width * (branch < 2 ? 0.014 : 0.006), 5);
}
const vertex = `varying vec2 coord;
void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fragment = `varying vec2 coord;
uniform vec3 tint;uniform float phase;uniform float mode;
void main(){
 float x=coord.x, y=coord.y;
 float head=clamp((phase*2.55-x)*6.,0.,1.);
 float wave=.44+.56*sin(phase*3.14159);
 float edge=sin(3.14159*y);
 float ends=smoothstep(0.,.11,x)*(1.-smoothstep(.78,1.,x));
 float filaments=.54+.23*cos(39.*y+sin(x*15.-phase*12.)*1.5)+.23*sin(y*73.+x*9.);
 float core=exp(-abs(y-.48-.16*sin(6.*x-phase*6.))*26.);
 float inner=exp(-abs(y-.1)*34.)+exp(-abs(y-.9)*34.);
 float intensity=ends*head*(.6*edge*filaments+.85*core+.66*inner);
 if(mode==1.)intensity=ends*head*(.33*edge+.48*inner+.22*core);
 vec3 c=mix(tint,vec3(1.,.95,.78),.45*core+.26*inner);
 gl_FragColor=vec4(c,intensity*wave*min(1.,sin(phase*3.14159)*4.));
}`;
useTexture.preload('assets/lac_viet.png');
// Share immutable strips between casts. Keep timing, uniforms and transforms per instance.
const ribbonCache = new Map<string, T.BufferGeometry>();
const lightning = (width: number) =>
  mergeGeometries(Array.from({ length: 4 }, (_, i) => discharge(i, width)));
let thunderShapes: T.BufferGeometry[] | undefined;
export function Signature({
  id,
  event,
  timeline,
  star = 1,
  source,
  crowded,
}: {
  id: HeroId;
  event?: { age: number; duration: number };
  star?: number;
  source?: CombatUnit;
  crowded?: boolean;
  timeline?: { time: number };
}) {
  const [shape, r, h, spin] = motifs[id],
    color = HERO_MAP[id].skill.color;
  const sheet = useTexture('assets/lac_viet.png'),
    tex = useMemo(() => {
      const t = sheet.clone();
      t.repeat.set(0.25, 0.25);
      t.generateMipmaps = false;
      t.minFilter = T.LinearFilter;
      t.needsUpdate = true;
      return t;
    }, [sheet]);
  useEffect(() => () => tex.dispose(), [tex]);
  const flower = id === 'lieu_hanh' || id === 'tam' || id === 'my_chau';
  const form = flower ? 'bloom' : shape;
  const board = !!event;
  const full = star === 3 && HERO_MAP[id].cost === 5;
  const early = id !== 'dai_bang' && HERO_MAP[id].cost <= 2;
  const size = magnitude(id, star);
  const ghost = useMemo(() => apparition(id, board), [id, board]);
  const sheen = useMemo(() => visionMaterial(id), [id]);
  useEffect(() => () => sheen.dispose(), [sheen]);
  const totem = useRef<T.Mesh>(null!),
    burst = useRef<T.Group>(null!);
  const ribbons = useMemo(() => {
    const key = [form, r, h, board].join('/');
    const cached = ribbonCache.get(key);
    if (cached) return cached;
    const count = flower ? 14 : shape === 'fire' || shape === 'rain' ? 11 : shape === 'spire' ? 7 : 3;
    const g = mergeGeometries(
      Array.from({ length: count }, (_, k) => stream(form, Math.min(r, 1.94), h, k, count, board)),
    );
    g.deleteAttribute('normal');
    ribbonCache.set(key, g);
    return g;
  }, [board, form, r, h, flower, shape]);
  const isThunder = ['lieu_hanh', 'phap_loi', 'coc_kien_troi', 'bach_ke_tinh'].includes(id);
  const sparks = isThunder
    ? (thunderShapes ??= [lightning(1), lightning(3), lightning(7)])
    : undefined;
  const sparkCore = id === 'phap_loi' ? '#f6ebff' : id === 'coc_kien_troi' ? '#e8faff' : id === 'bach_ke_tinh' ? '#fffbe0' : '#f5cfff';
  const sparkGlow = id === 'phap_loi' ? '#8c3dff' : id === 'coc_kien_troi' ? '#2c8eff' : id === 'bach_ke_tinh' ? '#ff9e24' : '#c55dff';
  const uniforms = useMemo(
    () => ({
      tint: { value: new T.Color(id === 'lieu_hanh' ? '#ff63ac' : color) },
      phase: { value: 0 },
      mode: { value: flower ? 1 : 0 },
    }),
    [id, flower, color],
  );
  const flow = useMemo(
    () =>
      new T.ShaderMaterial({
        uniforms,
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        forceSinglePass: true,
      }),
    [uniforms],
  );
  useEffect(() => () => flow.dispose(), [flow]);
  const thunder = useRef<T.Group>(null!),
    light = useRef<T.PointLight>(null!);
  const halo = useRef<T.Group>(null!),
    group = useRef<T.Group>(null!);
  const muzzle = useRef<T.Object3D | undefined>(undefined);
  const shot = useMemo(() => new T.Vector3(), []);
  useFrame(({ scene }) => {
    const p = event
      ? signaturePhase(id, event.age, event.duration)
      : signaturePhase(
          id,
          ((timeline?.time ?? 0) * CAST_SECONDS) / PREVIEW_CAST,
          (2.37 * CAST_SECONDS) / PREVIEW_CAST,
        );
    group.current.visible = p >= 0 && p < 1;
    if (!group.current.visible) return;
    // Keep the formation visible until the strike, then bloom beyond the caster.
    if (full && board)
      group.current.scale.setScalar(size * (0.14 + 1.24 * T.MathUtils.smoothstep(p, 0.27, 0.47)));
    const frame = Math.floor(p * 16);
    const pulse = Math.sin(p * Math.PI);
    flow.uniforms.phase.value = p;
    sheen.uniforms.phase.value = p;
    const dragon = id === 'long_vuong' || id === 'lac_long_quan';
    const spinTotem = ['thuy_tinh', 'thuong_luong', 'chu_dong_tu', 'da_trang', 'tho_dia', 'chang_ngoc_may_man', 'banh_chung_banh_giay', 'than_tai', 'ga_chin_cua', 'hon_truong_ba', 'ma_da', 'co_tien_oc'].includes(id);
    totem.current.rotation.y = dragon
      ? (p - 0.34) * -2.34
      : spinTotem
        ? p * 2.83
        : 0;
    totem.current.scale.setScalar(dragon ? 1.02 : 1);
    if (id === 'an_duong_vuong') {
      // Live bolts already travel from each shooter's release socket to the marked row.
      // Only the showcase needs a stand-in volley.

      totem.current.visible = !board && p >= 0.34;
      if (!board) {
        muzzle.current ??= scene.getObjectByName('release');
        if (muzzle.current && (p < 0.36 || shot.lengthSq() === 0)) {
          muzzle.current.getWorldPosition(shot);
          group.current.worldToLocal(shot);
        }
        totem.current.position.copy(shot);
        totem.current.scale.setScalar(0.62 * T.MathUtils.smoothstep(p, 0.34, 0.45));
      }
    }
    if (burst.current) {
      const wave = T.MathUtils.smoothstep(p, 0.23, 0.66);
      burst.current.scale.set(
        0.17 + wave * 2.59,
        0.25 + Math.sin(Math.PI * wave) * 1.29,
        0.17 + wave * 2.59,
      );
      burst.current.visible = p > 0.22 && p < 0.84;
    }
    const blast = Math.exp(-Math.pow((p - 0.34) * 10, 2)) + 0.66 * Math.exp(-Math.pow((p - 0.54) * 17, 2));
    halo.current.rotation.y = spin * p * (flower ? 0.16 : 0.74);
    halo.current.scale.setScalar(0.21 + 0.79 * Math.min(1, p * 3.4) * Math.min(1, (1 - p) * 5));
    thunder.current.visible = blast > 0.08;
    thunder.current.scale.y = 0.86 + 0.14 * Math.sin(54 * p);
    if (light.current) light.current.intensity = 2.2 * (pulse + 2 * blast);
    if (!crowded || full) tex.offset.set((frame % 4) / 4, 0.75 - Math.floor(frame / 4) / 4);
  });
  const wakeMap: Partial<Record<HeroId, [WakeKind, [string, string, string?]]>> = {
    son_tinh: ['earth', ['#ff3b09', '#ffc736']],
    doc_cuoc: ['earth', ['#c0392b', '#2fbfae']],
    than_tru_troi: ['earth', ['#1fa376', '#8affc4']],
    nghe_da: ['earth', ['#2c9678', '#8af0cc']],
    cay_tre_tram_dot: ['earth', ['#267d22', '#7cf048']],
    ho_phap: ['earth', ['#cf1b1b', '#ffbc38']],
    ngua_chin_hong_mao: ['earth', ['#b8230f', '#ffaa28']],
    ga_chin_cua: ['earth', ['#c92818', '#ff9f2e']],
    thuy_tinh: ['water', ['#055cff', '#17ffe0']],
    coc_kien_troi: ['water', ['#1666d9', '#5ee0ff']],
    phap_van: ['water', ['#1278e8', '#78f0ff']],
    ma_da: ['water', ['#0d526e', '#4de2ed']],
    chu_teu: ['water', ['#0f8ca8', '#5cf2eb']],
    trau_vang_ho_tay: ['water', ['#c97b14', '#ffe066']],
    long_vuong: ['spiral', ['#0640fa', '#38e8ff', '#ffb840']],
    ca_chep_hoa_rong: ['spiral', ['#d96b0b', '#ffd84d', '#54ffe4']],
    ky_lan: ['spiral', ['#0db87c', '#7fffca', '#ffd966']],
    phap_loi: ['spiral', ['#5e22e6', '#c59eff', '#fff0ff']],
    diem_vuong: ['spiral', ['#9e1424', '#f0a62e', '#ff5e48']],
    chim_lac: ['spiral', ['#b86614', '#ffdc57', '#fff6cc']],
    bach_ke_tinh: ['spiral', ['#e8781a', '#fff099', '#ffffff']],
    chu_cuoi: ['spiral', ['#258c4d', '#8af5a8', '#fff1b5']],
    chuc_nu: ['spiral', ['#4c57e6', '#a8b8ff', '#ffb0d8']],
    ong_to_ba_nguyet: ['spiral', ['#d61e52', '#ff8cb0', '#ffe0e8']],
  };
  const wake = wakeMap[id];
  return (
    <>
      <CastBurst id={id} star={star} source={source} crowded={crowded} event={event} timeline={timeline} />
      <group ref={group} scale={size * (full ? (board ? 1.38 : 1.17) : board ? 0.83 : 1)}>
        {wake && <ElementWake kind={wake[0]} colors={wake[1]} board={board} phase={uniforms.phase} />}
        {early && !crowded && <FirstLight id={id} phase={uniforms.phase} />}
        <mesh ref={totem} geometry={ghost} material={sheen} dispose={null} renderOrder={3} />
        {full && (
          <group ref={burst}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.12 + i * 0.116, 0]}>
                <torusGeometry args={[1 - i * 0.084, 0.021, 5, 72]} />
                <meshBasicMaterial
                  color={i === 1 ? color : '#ffe38d'}
                  transparent
                  depthWrite={false}
                  blending={T.AdditiveBlending}
                />
              </mesh>
            ))}
          </group>
        )}
        <mesh visible={!crowded || full} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.14, 0]}>
          <planeGeometry args={[4.5, 4.5]} />
          <meshBasicMaterial
            map={tex}
            color={color}
            transparent
            depthWrite={false}
            blending={T.AdditiveBlending}
          />
        </mesh>
        {!board && (
          <pointLight ref={light} position={[0, 1, 1]} color={color} distance={3.48} decay={1.5} />
        )}
        <group ref={halo} visible={!crowded || full}>
          <mesh geometry={ribbons} material={flow} dispose={null} />
        </group>
        <group ref={thunder}>
          {sparks?.map((g, i) => (
            <mesh key={i} geometry={g}>
              <meshBasicMaterial
                color={i === 0 ? sparkCore : sparkGlow}
                transparent
                opacity={[0.95, 0.34, 0.12][i]}
                depthWrite={false}
                blending={T.AdditiveBlending}
              />
            </mesh>
          ))}
        </group>
      </group>
    </>
  );
}
