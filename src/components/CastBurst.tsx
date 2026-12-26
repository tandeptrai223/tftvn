import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as T from 'three';
import paths from '../data/castPaths.json';
import { festivalTiming } from '../engine/festivalTiming';
import { HERO_MAP, isFestivalHero, type HeroId } from '../data/heroes';
import { contact, CAST_SECONDS, PREVIEW_CAST } from '../engine/actionTime';
import type { CombatUnit } from '../engine/types';
import { releasePoints } from './models3d/CastLight';
import { regalia } from './models3d/regalia';
import { magnitude } from './Apparition';

// Shape, number of lobes, twist, height, tint at release and at the tips.
// Bands share one shader. Each hero also retains their own sculpted apparition.
const shapes = [
  'shell',
  'cut',
  'wing',
  'flame',
  'fan',
  'surge',
  'egg',
  'coil',
  'fruit',
  'silk',
  'rain',
  'bolt',
  'forge',
  'tail',
  'gate',
  'root',
  'chord',
] as const;
type Design = [(typeof shapes)[number], number, number, number, string, string];
export const designs: Record<HeroId, Design> = {
  kim_quy: ['shell', 6, 0.3, 1.13, '#2ae8b5', '#ffcf4b'],
  thach_sanh: ['cut', 2, -1.72, 1.37, '#ff8c21', '#fff797'],
  tam: ['wing', 8, 1.46, 1.74, '#ff7897', '#ffe139'],
  tao_quan: ['flame', 7, 2.9, 1.74, '#ff3012', '#ffb120'],
  tho_dia: ['fan', 9, -0.32, 0.84, '#eb7014', '#ffec58'],
  da_trang: ['surge', 12, -2.7, 0.46, '#e28d32', '#45dffe'],
  ngu_tinh: ['cut', 5, 1.24, 0.94, '#016dff', '#59ffee'],
  au_co: ['egg', 10, 0.82, 1.61, '#ff9e8b', '#fff8c2'],
  lac_long_quan: ['coil', 4, -4.8, 2.14, '#00bc91', '#ffce32'],
  mai_an_tiem: ['fruit', 12, 1.2, 1.15, '#ff284b', '#68ff30'],
  my_chau: ['wing', 5, -2.1, 2.29, '#ff98be', '#fff5cd'],
  trong_thuy: ['cut', 3, -0.81, 1.16, '#409afe', '#c7fcff'],
  chu_dong_tu: ['shell', 8, -2.64, 0.58, '#08cfbd', '#f5b835'],
  tien_dung: ['silk', 3, 3.17, 1.65, '#ff5c93', '#9e89ff'],
  tinh_ve: ['rain', 7, -0.7, 2.52, '#ff541f', '#ffc64c'],
  an_duong_vuong: ['bolt', 9, 0.09, 0.9, '#ffa514', '#fffca0'],
  cao_lo: ['forge', 8, 0.16, 1.39, '#ff8735', '#74ceff'],
  ha_ba: ['coil', 3, 5.36, 1.64, '#029add', '#37ffaf'],
  thuong_luong: ['surge', 5, 2.37, 1.02, '#2067f8', '#18edba'],
  ho_tinh: ['tail', 9, 1.8, 1.48, '#fd339f', '#ca5cff'],
  mau_thoai: ['gate', 3, -1.8, 2.55, '#008dff', '#66ffef'],
  ca_ong: ['wing', 12, 0.62, 1.24, '#1666e2', '#73fffb'],
  thanh_giong: ['flame', 12, -0.6, 2.46, '#ff2604', '#ffda32'],
  mau_thuong_ngan: ['root', 8, 2.54, 2.33, '#11ca51', '#eaff36'],
  long_vuong: ['coil', 5, -6.12, 2.73, '#1287ff', '#fcce4a'],
  chan_tinh: ['forge', 5, -0.95, 1.82, '#ca1a28', '#fc8a15'],
  son_tinh: ['root', 9, -0.32, 1.68, '#0bba75', '#ffbb28'],
  thuy_tinh: ['surge', 8, -4.13, 1.56, '#0064fb', '#55ffe9'],
  mau_thuong_thien: ['fan', 14, 1.24, 2.8, '#ff5f36', '#fff4a5'],
  lieu_hanh: ['chord', 6, 2.38, 2.57, '#a643ff', '#ff84ce'],
  ong_ba_bi: ['coil', 3, 5.43, 1.64, '#eb8652', '#37ffaf'],
  so_dua: ['cut', 2, -1.58, 1.37, '#eb8652', '#fff797'],
  chu_teu: ['surge', 9, -0.11, 0.84, '#2198fa', '#bcffff'],
  banh_chung_banh_giay: ['flame', 7, 3.18, 1.74, '#f0c54d', '#ffb120'],
  chang_ngoc_may_man: ['surge', 12, -2.35, 0.46, '#f0c54d', '#45dffe'],
  thang_bom: ['fan', 9, 0.1, 0.84, '#eb8652', '#ffec58'],
  co_tien_oc: ['wing', 8, 1.95, 1.74, '#eb8652', '#ffe139'],
  cay_tre_tram_dot: ['flame', 12, -0.04, 2.46, '#7ed9b2', '#ffda32'],
  coc_kien_troi: ['shell', 6, 0.93, 1.13, '#78b4ff', '#ffcf4b'],
  nghe_da: ['shell', 6, 1.0, 1.13, '#7ed9b2', '#ffcf4b'],
  ngua_chin_hong_mao: ['flame', 12, 0.17, 2.46, '#eb8652', '#ffda32'],
  ong_but: ['fan', 9, 0.52, 0.84, '#eb8652', '#ffec58'],
  than_tai: ['flame', 7, 3.81, 1.74, '#f0c54d', '#ffb120'],
  chu_cuoi: ['fruit', 12, 2.18, 1.15, '#ef82b1', '#68ff30'],
  ong_to_ba_nguyet: ['chord', 6, 3.43, 2.57, '#ef82b1', '#ff84ce'],
  ca_chep_hoa_rong: ['cut', 5, 2.36, 0.94, '#f0c54d', '#59ffee'],
  chim_than_an_khe: ['rain', 7, 0.49, 2.52, '#f0c54d', '#ffc64c'],
  ma_da: ['tail', 9, 3.06, 1.48, '#c29cff', '#ca5cff'],
  ga_chin_cua: ['rain', 7, 0.63, 2.52, '#eb8652', '#ffc64c'],
  chuc_nu: ['silk', 3, 4.57, 1.65, '#ef82b1', '#9e89ff'],
  phap_van: ['gate', 3, -0.33, 2.55, '#78b4ff', '#66ffef'],
  phap_loi: ['rain', 5, -.23, 3.24, '#9b45ff', '#f2dfff'],
  ho_phap: ['forge', 8, 1.77, 1.39, '#7ed9b2', '#74ceff'],
  trau_vang_ho_tay: ['forge', 5, 0.73, 1.82, '#f0c54d', '#fc8a15'],
  hon_truong_ba: ['shell', 8, -0.89, 0.58, '#c29cff', '#f5b835'],
  bach_ke_tinh: ['rain', 7, 1.12, 2.52, '#eb8652', '#ffc64c'],
  chim_lac: ['fan', 14, 3.13, 2.8, '#eb8652', '#fff4a5'],
  diem_vuong: ['chord', 6, 4.34, 2.57, '#c29cff', '#ff84ce'],
  ky_lan: ['surge', 8, -2.1, 1.56, '#f0c54d', '#55ffe9'],
  than_tru_troi: ['root', 9, 1.78, 1.68, '#7ed9b2', '#ffbb28'],
  dai_bang: ['cut', 4, 1.86, 1.4, '#9f59ff', '#feb549'],
};

// Match trails to the actual weapon carried by the rig.
export function releaseStyle(id: HeroId) {
  if(['phap_loi','ho_phap','cay_tre_tram_dot','ga_chin_cua','than_tru_troi'].includes(id))return 1;
  if(['chim_lac','chim_than_an_khe','diem_vuong'].includes(id))return 2;
  if(['ong_to_ba_nguyet','chuc_nu','so_dua'].includes(id))return 3;
  if(['thang_bom','phap_van','ma_da'].includes(id))return 4;
  if(['than_tai','chang_ngoc_may_man','co_tien_oc'].includes(id))return 6;
  const weapon = regalia[id]?.[5];
  if (['axe', 'sword', 'sabre', 'cleaver', 'hammer', 'hook', 'shovel', 'bamboo'].includes(weapon)) return 1;
  if (['bow', 'longbow', 'crossbow'].includes(weapon)) return 2;
  if (weapon === 'lute') return 3;
  if (weapon === 'fan' || weapon === 'plume' || weapon === 'silk') return 4;
  if (weapon === 'trident') return 5;
  if (weapon === 'stone' || weapon === 'basket' || weapon === 'egg') return 6;
  return 0;
}

const buffers = new Map<string, T.BufferGeometry>();
export function burstBuffer(bands: number, quality: number) {
  const key = bands + '/' + quality;
  const cached = buffers.get(key);
  if (cached) return cached;
  const pos: number[] = [],
    index: number[] = [],
    start: number[] = [],
    control: number[] = [],
    end: number[] = [];
  function strip(kind: number, i: number, steps: number) {
    const row = paths[i % paths.length];
    for (let k = 0; k <= steps; k++) {
      const j = pos.length / 3;
      for (const side of [-1, 1]) {
        pos.push(k / steps, side, kind * 100 + i);
        start.push(row[0], row[1], row[2]);
        control.push(row[3], row[4], row[5]);
        end.push(row[6], row[7], row[8]);
      }
      if (k) index.push(j - 2, j - 1, j, j, j - 1, j + 1);
    }
  }
  for (let i = 0; i < (quality < 0 ? 6 : [20, 46, 96][quality]); i++) strip(0, i, 1);
  for (let i = 0; i < bands; i++) strip(1, i, quality < 0 ? 5 : [10, 16, 28][quality]);
  for (let i = 0; i < 3; i++) strip(2, i, quality < 0 ? 6 : quality === 0 ? 10 : 22);
  strip(3, 0, 1);
  const g = new T.BufferGeometry();
  g.setIndex(index);
  for (const [name, values] of [
    ['position', pos],
    ['inward', start],
    ['controlPoint', control],
    ['endpoint', end],
  ] as const)
    g.setAttribute(name, new T.Float32BufferAttribute(values, 3));
  buffers.set(key, g);
  return g;
}
const vertex = `
attribute vec3 inward,controlPoint,endpoint;
uniform vec3 origin,trail[6];
uniform float weapon,releaseAt,arrowAt;
uniform float time,scaleFx,mode,count,twist,height,aim;
varying float fade,hot,kind;
varying vec2 coord;
const float tau=6.2831853;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 float u=position.x,w=position.y,i=mod(position.z,100.);
 kind=floor(position.z/100.);
 coord=vec2(2.*u-1.,w);
 float seed=fract(i*.618034+.17);
 float t=clamp(time,0.,1.);
 float q=clamp(time+1.,0.,1.);
 float hit=1.-smoothstep(0.,.24,abs(time));
 float ease=1.-pow(1.-t,3.);
 float charge=smoothstep(.02,.57,q)*(1.-smoothstep(.91,1.,q));
 vec3 focus=vec3(0.,.72,0.);
 vec3 p=focus;
 vec2 bill=vec2(0.);
 fade=0.;hot=seed;
 if(kind<.5){
   // Reverse the Nixie burst into the grip. Launch Quarks sparks at impact.
   if(time<0.){
     vec3 dir=inward;
     dir.xz=rot(q*twist)*dir.xz;
     p=origin+dir*(1.-q)*1.23;
     fade=charge*(.45+.5*seed);
   }else{
     float age=clamp((t-.09*seed)*(1.04+.48*seed),0.,1.);
     p=2.*age*(1.-age)*controlPoint+age*age*endpoint;
     p.xz=rot(aim+.24*twist*age)*p.xz;
     p.y+=.74;
     if(mode==3.||mode==15.)p.y+=age*height;
     if(mode==10.||mode==16.)p.y+=height*(1.-age)*.59;
     fade=(1.-smoothstep(.4,1.,age))*smoothstep(.0,.08,p.y);
   }
   bill=rot(6.28*seed+t*twist)*coord*vec2(.034+.062*seed,.078+.094*seed);
 }else if(kind<1.5){
   float k=i/count,a=tau*k;
   float r=.18+1.38*ease;
   float y=.22;
   float b=sin(3.14159*u);
   float width=(.04+.1*b)*w;
   float wave=sin(7.*u+time*10.+a);
   fade=smoothstep(-.04,.075,time)*(1.-smoothstep(.42,.99,t))*pow(max(0.,b),.54);
   hot=.25+.67*u;
   if(mode==0.){
     a+=tau*u/count+twist*t;
     r*=.88+.11*cos((u-.5)*tau);
     y+=height*(.2+b*.49)+width;
   }else if(mode==1.){
     a=twist*(u*1.46+ease-.83)+.32*i;
     r=.84+ease*.85+width;
     y+=.27+height*(.5+.48*sin(3.8*u+i*2.57));
   }else if(mode==2.){
     float side=mod(i,2.)*2.-1.;
     a=side*(1.27+.45*seed+.16*twist*u);
     r=(.12+u*(1.23+.74*k))*ease+width;
     y+=height*(.27+u*(.38+seed*.53)+.19*sin(u*5.+7.*t));
   }else if(mode==3.){
     r=.14+ease*(1.44-u)+width;
     a+=twist*(u+t)+.22*wave;
     y+=u*height*(.57+.63*seed)*sin(t*2.8+.25);
   }else if(mode==4.){
     a=(k-.5)*3.3+twist*t;
     r=u*(.47+ease*1.42);y+=u*height*(.35+sin(k*3.14)*.73)+width;
   }else if(mode==5.){
     a+=twist*(t+.51*u);r+=.51*u;
     y+=height*b*ease*(1.-t)+width;
   }else if(mode==6.){
     a+=twist*t;r=.64+ease*.65+.27*sin(u*tau)+width;
     y+=height*(.53+.44*cos(tau*u));
   }else if(mode==7.||mode==9.){
     a+=twist*(u+t);r=.65+.66*ease+.31*wave+width;
     y+=height*u+(mode==9.?.25*wave:0.);
   }else if(mode==8.){
     a+=twist*t;r=ease*(.38+1.53*u)+width;
     y+=height*b*(1.-t)+.27;
     hot=mod(i,2.);
   }else if(mode==10.){
     r=.31+seed*1.13+width*.45;
     y+=height*max(0.,1.-2.*t+.4*seed)*u;
     a+=twist*u;
   }else if(mode==11.){
     a=(k-.5)*1.7;
     r=(1.-u)*1.57+ease*.95;
     y+=.54+.16*seed+width*.53;
   }else if(mode==12.){
     a+=twist*u;r=(.86+seed*.47)*ease+width;
     y+=height*u*(1.-t);
   }else if(mode==13.){
     a+=twist*(u+t)*.68;r=(.4+1.43*u)*ease+width;
     y+=height*u*(.75+.24*wave);
   }else if(mode==14.){
     float arch=u*3.14159;
     a=1.57+twist*t;r=cos(arch)*(1.24+.2*i)+width;
     y+=height*sin(arch)*(.7+.15*i);
   }else if(mode==15.){
     a+=twist*u+.12*sin(14.*u+i);
     r=.42+ease*(.54+.49*u)+width;
     y+=height*u*(.42+.61*seed);
   }else{
     a+=twist*t;
     r=.52+.86*u+.19*sin(16.*u-t*11.)+width*.46;
     y+=height*u;
   }
   p=vec3(r*sin(a+aim),y,r*cos(a+aim));
 }else if(kind<2.5){
   float head=smoothstep(releaseAt,1.,q),s=head*u;
   float a=2.094395*i+twist*(u+q);
   float spread=sin(3.14159*u)*(.17+.09*i);
   float envelope=max(0.,sin(u*3.14159));
   p=mix(origin,focus,s);
   bill=vec2(w*.048*cos(a),w*.048*sin(a));
   fade=head*(1.-smoothstep(.0,.135,t))*envelope;
   if(weapon==1.){
     // Connect successive samples of the blade tip. Each band tapers back to the grip.
     float f=u*4.999;
     int k=int(f);
     p=mix(trail[k],trail[k+1],fract(f));
     p.y-=u*(.12*i+.09*w);
     bill=vec2(.034*w,.025*w);
     fade=smoothstep(.16,.52,q)*(1.-smoothstep(.0,.135,t))*u;
     hot=u;
   }else if(weapon==2.){
     float release=smoothstep(arrowAt,1.,q);
     float v=mix(max(0.,release-.66),release,u);
     p=mix(origin,focus,v);
     p.xz+=rot(-aim)*vec2((i-1.)*.17*envelope,0.);
     p.y+=sin(v*3.14159)*(mode==11.?.04:.51);
     fade*=release;
   }else if(weapon==3.){
     p.y+=.14*(i-1.)+.12*envelope*sin(18.*u-19.*q+2.*i);
     bill=vec2(0.,w*.042);
   }else if(weapon==4.){
     p.xz+=rot(-aim)*vec2((i-1.)*.61*envelope,0.);
     p.y+=spread*sin(u*8.+q*9.+i);
     bill=vec2(0.,w*.096*envelope);
   }else if(weapon==5.){
     p.xz+=rot(-aim)*vec2((i-1.)*(.16+.33*s),0.);
     p.y+=.32*sin(s*3.14159);
   }else if(weapon==6.){
     p.y+=sin(3.14159*s)*(1.01+.08*i);
     p.xz+=vec2(cos(a),sin(a))*spread*.42;
   }else{
     p+=vec3(cos(a)*spread,sin(a)*spread+.18*sin(3.14159*s),spread*sin(a));
   }
 }else{
   p=time<0.?origin:focus;
   bill=coord*(time<0.?.67*q:1.42);
   fade=time<0.?charge:hit;
   hot=.76;
 }
 vec4 view=modelViewMatrix*vec4(p*scaleFx,1.);
 view.xy+=bill*scaleFx;
 gl_Position=projectionMatrix*view;
}`;
const fragment = `
varying float fade,hot,kind;
varying vec2 coord;
uniform vec3 primary,secondary;
uniform float strength;
void main(){
 float d=abs(coord.y);
 float core=1.-smoothstep(.0,.26,d);
 float alpha=core*.59+.58*pow(1.-d,2.);
 if(kind<.5||kind>2.5){
   float r=length(coord);
   float rays=pow(max(0.,1.-abs(coord.x*coord.y)*49.),3.)*max(0.,1.-r);
   core=1.-smoothstep(0.,.31,r);
   alpha=pow(max(0.,1.-r),3.)+.62*rays;
 }
 vec3 tint=mix(primary,secondary,hot);
 gl_FragColor=vec4(mix(tint,vec3(1.,.97,.83),core*.59),strength*fade*alpha);
}`;

export function CastBurst({
  id,
  star,
  event,
  timeline,
  source,
  crowded,
}: {
  id: HeroId;
  star: number;
  event?: { age: number; duration: number };
  timeline?: { time: number };
  source?: CombatUnit;
  crowded?: boolean;
}) {
  const [style, count, twist, height, a, b] = designs[id];
  const weapon = releaseStyle(id);
  const last = useRef(-1);
  const board = !!event;
  const quality = event ? (crowded ? -1 : HERO_MAP[id].cost <= 2 ? 0 : 1) : 2;
  const releaseAt = isFestivalHero(id) ? festivalTiming[id].release/contact(id) : .56;
  const scale =
    magnitude(id, star) *
    (event ? 0.86 : 1) *
    (id === 'kim_quy' ? 1.36 : 1) *
    (star === 3 && HERO_MAP[id].cost === 5 ? 1.42 : 1);
  const mesh = useRef<T.Mesh<T.BufferGeometry, T.ShaderMaterial>>(null!);
  const socket = useRef<T.Object3D | undefined>(undefined);
  const uniforms = useMemo(
    () => ({
      primary: { value: new T.Color(a) },
      secondary: { value: new T.Color(b) },
      mode: { value: shapes.indexOf(style) },
      count: { value: count },
      twist: { value: twist },
      height: { value: height },
      scaleFx: { value: scale },
      strength: { value: board ? 0.8 : 1 },
      time: { value: 0 },
      origin: { value: new T.Vector3() },
      weapon: { value: weapon },
      releaseAt: { value: releaseAt },
      arrowAt: {value: isFestivalHero(id) ? releaseAt : .78},
      trail: { value: Array.from({ length: 6 }, () => new T.Vector3()) },
      aim: { value: 0 },
    }),
    [a, b, style, count, twist, height, scale, weapon, board, releaseAt, id],
  );
  useFrame(({ scene }) => {
    const m = mesh.current,
      at = contact(id);
    const age = event?.age ?? ((timeline?.time ?? 0) * CAST_SECONDS) / PREVIEW_CAST;
    const duration = event?.duration ?? (2.37 * CAST_SECONDS) / PREVIEW_CAST;
    const time = age < at ? age / at - 1 : (age - at) / (duration - at);
    m.visible = time > -0.98 && time < 1;
    if (!m.visible) {
      last.current = -1;
      return;
    }
    const u = m.material.uniforms;
    u.time.value = time;
    u.strength.value = crowded ? 0.55 : board ? 0.8 : 1;
    if (time < 0.15 || last.current < 0) {
      const p = u.origin.value as T.Vector3;
      const point = source
        ? releasePoints.get(source)
        : event
          ? undefined
          : (socket.current ??= scene.getObjectByName('release'));
      if (point) point.getWorldPosition(p);
      else if (source) p.set(source.x, 1, source.z);
      else p.set(event ? m.parent!.position.x : 0, 1, event ? m.parent!.position.z : 0);
      m.worldToLocal(p).divideScalar(scale);
      if (weapon === 1) {
        const history = u.trail.value as T.Vector3[];
        if (age < last.current || age - last.current > 0.14) for (const point of history) point.copy(p);
        else if (age > last.current) {
          for (let i = 0; i < 5; i++) history[i].copy(history[i + 1]);
        }
        history[5].copy(p);
      }
      last.current = age;
      u.aim.value = p.x * p.x + p.z * p.z > 0.05 ? Math.atan2(-p.x, -p.z) : 0;
    }
  });
  return (
    <mesh ref={mesh} geometry={burstBuffer(count, quality)} frustumCulled={false} renderOrder={5}>
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
        side={T.DoubleSide}
        forceSinglePass
      />
    </mesh>
  );
}
