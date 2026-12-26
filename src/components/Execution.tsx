import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as T from 'three';
import { HERO_MAP, type HeroId } from '../data/heroes';
import type { CombatState, CombatUnit } from '../engine/types';
import { CAST_SECONDS, executionTime, EXECUTION_END, EXECUTION_HIT } from '../engine/actionTime';
import { initCombatState } from '../engine/combat';
import { Unit3D } from './Unit3D';
import { Signature } from './Signature';
import { HueCourt } from './HueCourt';
import { Ridge, Tide } from './Elements';
import './execution.css';

type Film = NonNullable<CombatState['finale']>;
type Shot = { title: string; hue: string; kind: number; angle: number; lift: number; turn: number };
export const shots: Partial<Record<HeroId, Shot>> = {
  chim_lac: { title: 'Mưa Lông Vũ Trống Đồng', hue: '#ffbf38', kind: 2, angle: 0.6, lift: 0.35, turn: -1.2 },
  diem_vuong: { title: 'Sổ Sinh Tử', hue: '#e63242', kind: 3, angle: 0.6, lift: 0.35, turn: -1.2 },
  ky_lan: { title: 'Kỳ Lân Giáng Phúc', hue: '#22d99a', kind: 1, angle: 0.6, lift: 0.35, turn: -1.2 },
  than_tru_troi: { title: 'Dựng Cột Chống Trời', hue: '#5ee0a8', kind: 0, angle: 0.6, lift: 0.35, turn: -1.2 },
  son_tinh: { title: 'Tản Viên trấn địa', hue: '#61ffc1', kind: 0, angle: -0.62, lift: 0.44, turn: 0.91 },
  thuy_tinh: {
    title: 'Hồng thủy nuốt trời',
    hue: '#50ccff',
    kind: 1,
    angle: 0.94,
    lift: 1.04,
    turn: -1.42,
  },
  mau_thuong_thien: {
    title: 'Thiên môn khai nhật',
    hue: '#ffbf48',
    kind: 2,
    angle: -0.33,
    lift: -0.34,
    turn: 0.76,
  },
  lieu_hanh: { title: 'Liên hoa lôi kiếp', hue: '#ff75dd', kind: 3, angle: 0.54, lift: 0.28, turn: -1.12 },
};
const smooth = T.MathUtils.smoothstep;
const up = new T.Vector3(0, 1, 0);
const haloVertex = `varying vec2 v;
void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const haloFragment = `
uniform float age,style;
uniform vec3 hue;
varying vec2 v;
float line(float a,float w){return 1.-smoothstep(.0,w,abs(a));}
void main(){
 float r=length(v),a=atan(v.y,v.x)+age*.27;
 float teeth=abs(fract(a*3.819719)-.5);
 float band=line(r-.78,.009)+line(r-.817,.005)+line(r-.62,.009);
 band+=line(teeth,.038)*smoothstep(.63,.66,r)*(1.-smoothstep(.72,.78,r));
 float petals=style==0.?8.:style==1.?6.:style==2.?16.:10.;
 float d=cos(petals*(a-.52*age));
 float shape=style==0.?abs(d):style==1.?sin(6.*a-4.*r-age):style==2.?pow(abs(d),7.):d;
 float crest=line(r-.5-.105*shape,.018);
 float rays=pow(.5+.5*cos(48.*a),8.)*smoothstep(.36,.6,r)*(1.-smoothstep(.64,.99,r));
 float stars=pow(max(0.,cos(12.*a)),64.)*line(r-.82,.12);
 float light=band+.86*crest+.32*rays+.84*stars;
 float haze=.4*line(r-.54,.54)+.17*line(r-.8,.15);
 vec3 tint=mix(hue,vec3(1.,.79,.29),.4+.36*d);
 gl_FragColor=vec4(mix(tint,vec3(1.,.95,.72),.5*band),min(1.,light+haze));
}`;

// One reusable batch of curved strips and shock fronts per opposing formation.
function stormMesh(targets: Film['targets']) {
  const pos: number[] = [],
    centers: number[] = [],
    index: number[] = [];
  targets.forEach(({ x, z }, n) => {
    for (let j = 0; j < 20; j++) {
      const steps = j < 2 ? 56 : j < 12 ? 20 : 6;
      for (let i = 0; i <= steps; i++) {
        const m = pos.length / 3;
        pos.push(i / steps, -1, j, i / steps, 1, j);
        centers.push(x, z, n, x, z, n);
        if (i) index.push(m - 2, m - 1, m, m, m - 1, m + 1);
      }
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('anchor', new T.Float32BufferAttribute(centers, 3));
  g.setIndex(index);
  return g;
}
const stormVertex = `
attribute vec3 anchor;
uniform float age,style;
varying float glow,edge,tone;
void main(){
 float u=position.x,j=position.z,w=position.y;
 float seed=fract(j*.618+anchor.z*.383);
 float a=j*2.39996+anchor.z;
 float t=age-2.95;
 float rise=smoothstep(-.075,.24,t),k=clamp(t/1.22,0.,1.);
 float burst=1.-pow(1.-k,3.);
 float fall=1.-smoothstep(.54,1.63,t);
 vec3 p=vec3(0.);
 edge=w;tone=seed;
 glow=fall*smoothstep(-.36,.0,t);
 if(j<2.){
  float r=.27+.46*smoothstep(-.88,-.04,t)+burst*(.94+.6*j)+w*.063;
  a=6.283185*u;
  p=vec3(sin(a)*r,.19+j*.035,cos(a)*r);
  glow=smoothstep(-.74,-.38,t)*(1.-smoothstep(.16,1.04,t));
 }else if(j>=12.){
  float s=max(0.,k-(1.-u)*.16);
  float r=.08+s*(1.+1.85*seed);
  p=vec3(r*sin(a),.18+4.*s*(1.-s)*(1.2+1.84*seed),r*cos(a));
  p.x+=w*.048*u;
  glow*=u;
 }else{
  float y=u*(3.5+seed*2.);
  float r=.1;
  if(style==0.){
   r=(.28+.39*seed)*(1.-u)+w*.072;
   a+=.12*sin(17.*u+j);
   y*=rise*.76;
  }else if(style==1.){
   a+=u*4.5-5.*k;
   r=.45+.65*sin(3.*u)+w*.15;
   y*=rise*(.53+.33*sin(k*4.));
  }else if(style==2.){
   r=.22+.46*seed+w*.082;
   y=u*7.+6.*(1.-smoothstep(-.48,.0,t));
   glow=smoothstep(-.48,.0,t)*fall*(1.-u);
  }else{
   if(j<5.){
     float bolt=sin(floor(age*18.)+anchor.z+j*17.+u*47.);
     r=.12+.48*u+.34*bolt+w*.091;
     a+=.48*sin(u*32.+j);
     y=u*7.;
     glow=fall*(.54+.42*cos(age*31.+j))*smoothstep(-.24,.0,t);
   }else{
     r=rise*(.17+1.23*u)+w*.067;
     a+=sin(u*3.14159)*.43+k;
     y=rise*(u*1.64+.51*sin(5.*u));
   }
  }
  p=vec3(sin(a)*r,.12+y,cos(a)*r);
  glow*=1.-smoothstep(.68,1.,u);
 }
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p+vec3(anchor.x,0.,anchor.y),1.);
}`;
const stormFragment = `
uniform vec3 hue;
varying float glow,edge,tone;
void main(){
 float core=1.-smoothstep(.02,.48,abs(edge));
 vec3 color=mix(hue,vec3(1.,.74,.31),.32*step(.8,tone));
 gl_FragColor=vec4(mix(color,vec3(1.,.96,.86),core*.74),glow*(1.-abs(edge))*(.7+core*.6));
}`;

export function Execution({
  film,
  caster,
  preview = false,
}: {
  film: Film;
  caster: CombatUnit;
  preview?: boolean;
}) {
  const shot = shots[caster.heroId]!;
  const { camera } = useThree();
  const seal = useRef<T.Mesh<T.PlaneGeometry, T.ShaderMaterial>>(null!);
  const storm = useRef<T.Mesh<T.BufferGeometry, T.ShaderMaterial>>(null!);
  const rising = useRef<T.Group>(null!);
  const lamp = useRef<T.PointLight>(null!);
  const geometry = useMemo(() => stormMesh(film.targets), [film]);
  const state = useMemo(
    () => ({
      x: new T.Vector3(),
      look: new T.Vector3(),
      eye: new T.Vector3(),
      home: new T.Vector3(),
      rotation: new T.Quaternion(),
      uniforms: { age: { value: 0 }, style: { value: shot.kind }, hue: { value: new T.Color(shot.hue) } },
      event: { age: 0, duration: 1.14 },
    }),
    [shot],
  );
  useLayoutEffect(() => {
    state.home.copy(camera.position);
    state.rotation.copy(camera.quaternion);
    return () => {
      camera.position.copy(state.home);
      camera.quaternion.copy(state.rotation);
    };
  }, [camera, state]);
  useFrame(() => {
    const t = film.age;
    const zoom = smooth(t, 0, 0.98) * (1 - smooth(t, 1.96, 2.88));
    const wide = smooth(t, 1.93, 2.85) * (1 - smooth(t, 4.04, EXECUTION_END));
    const rot = shot.angle + shot.turn * smooth(t, 0.36, 2.42);
    const yaw = (caster.yaw ?? 0) + rot;
    const radius = 3.29 - 0.59 * smooth(t, 0.7, 2.13) + (shot.kind === 0 ? 0.39 : 0);
    const { eye, look, x } = state;
    const y = caster.y + (shot.kind === 0 ? 1.71 : 1.56);
    eye.set(
      caster.x + radius * Math.sin(yaw),
      y + shot.lift - 0.36 * smooth(t, 0.5, 2),
      caster.z + radius * Math.cos(yaw),
    );
    look.set(caster.x, y - 0.17 + 0.24 * smooth(t, 0.56, 1.95), caster.z);
    // Lift over the formation on the return arc instead of moving through the caster.
    camera.position
      .copy(state.home)
      .lerp(x.set(shot.turn * 1.61, 12.4, 12.95), wide)
      .lerp(eye, zoom);
    camera.position.y += Math.sin(zoom * Math.PI) * 2.4;
    // Swing around the side when the caster faces away from the starting camera.
    if (Math.cos(caster.yaw ?? 0) < 0) {
      const side = Math.sin((caster.yaw ?? 0) + shot.angle + shot.turn * (t > 1.96 ? 1 : 0)) >= 0 ? 1 : -1;
      camera.position.x += side * Math.sin(zoom * Math.PI) * 4.6;
    }
    const kick = Math.max(0, t - EXECUTION_HIT);
    camera.position.x += Math.sin(kick * 63) * 0.23 * Math.exp(-kick * 6);
    camera.position.y += Math.sin(kick * 49) * 0.32 * Math.exp(-kick * 7);
    camera.up.copy(up);
    camera.lookAt(x.set(0, 0.25 + wide * 0.77, 0.45).lerp(look, zoom));
    seal.current.visible = zoom > 0.03;
    seal.current.position.copy(look).addScaledVector(x.subVectors(look, camera.position).normalize(), 1.27);
    seal.current.quaternion.copy(camera.quaternion);
    seal.current.scale.setScalar(zoom * (3.26 + 0.24 * Math.sin(t * 4)));
    seal.current.material.uniforms.age.value = t;
    lamp.current.position.copy(look).lerp(eye, 0.45);
    lamp.current.intensity = zoom * (3.5 + Math.sin(t * 6));
    storm.current.visible = t > 2.18 && t < 4.61;
    storm.current.material.uniforms.age.value = t;
    state.event.age = executionTime(caster.heroId, t);
    const lift = smooth(t, 2.89, 3.26) * (1 - smooth(t, 3.71, 4.53));
    rising.current.visible = lift > 0;
    rising.current.scale.y = lift;
    if (shot.kind === 1)
      rising.current.position.z =
        (caster.team === 'player' ? -1 : 1) * (-4.2 + 9.4 * smooth(t, 2.79, 4.32));
  }, -0.5);
  return (
    <>
      <pointLight ref={lamp} color={shot.hue} distance={6} decay={1.5} />
      <mesh ref={seal} renderOrder={1}>
        <planeGeometry />
        <shaderMaterial
          transparent
          blending={T.AdditiveBlending}
          depthWrite={false}
          uniforms={state.uniforms}
          vertexShader={haloVertex}
          fragmentShader={haloFragment}
        />
      </mesh>
      <group ref={rising}>
        {shot.kind === 0 &&
          film.targets.map(({ x, z }, i) => (
            <group key={i} position={[x, 0.04, z]} scale={[0.95, 2.2 + (i % 3) * 0.44, 0.95]}>
              <Ridge />
            </group>
          ))}
        {shot.kind === 1 && (
          <group scale={[1.07, 2.28, 1.32]} rotation={[0, caster.team === 'player' ? Math.PI : 0, 0]}>
            <Tide alpha={0.94} />
          </group>
        )}
      </group>
      <mesh ref={storm} geometry={geometry} frustumCulled={false} renderOrder={7}>
        <shaderMaterial
          transparent
          forceSinglePass
          side={T.DoubleSide}
          blending={T.AdditiveBlending}
          depthWrite={false}
          uniforms={state.uniforms}
          vertexShader={stormVertex}
          fragmentShader={stormFragment}
        />
      </mesh>
      <Signature id={caster.heroId} star={3} event={state.event} source={caster} />
      {preview && <directionalLight position={[2, 7, 4]} intensity={1.2} />}
    </>
  );
}

export function ExecutionTitle({ id, clock }: { id: HeroId; clock: { age: number } | { time: number } }) {
  const label = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    let frame = 0;
    const update = () => {
      const t = 'age' in clock ? clock.age : clock.time;
      if (label.current) {
        const v = smooth(t, 0.33, 0.93) * (1 - smooth(t, 2.04, 2.58));
        label.current.style.opacity = String(v);
        label.current.style.transform = 'translate(-50%,' + 10 * (1 - v) + 'px)';
      }
      frame = requestAnimationFrame(update);
    };
    update();
    return () => cancelAnimationFrame(frame);
  }, [clock]);
  const shot = shots[id]!;
  return (
    <div ref={label} className="execution-title" style={{ color: shot.hue }}>
      <small>✦　{HERO_MAP[id].name}　·　★ ★ ★　✦</small>
      <strong>{shot.title}</strong>
    </div>
  );
}

// The gallery shares the director, release socket, targets and strike timing with combat.
export function ExecutionDemo({
  id,
  clock,
  scrub,
}: {
  id: HeroId;
  clock: { time: number };
  scrub?: number;
}) {
  const { film, units, caster } = useMemo(() => {
    const foes: HeroId[] = [
      'thach_sanh',
      'kim_quy',
      'trong_thuy',
      'tam',
      'cao_lo',
      'ho_tinh',
      'thanh_giong',
    ];
    const stage = initCombatState(
      [{ uid: 'solo', heroId: id, star: 3, location: { kind: 'board', row: 5, col: 3 } }],
      foes.map((heroId, i) => ({ heroId, star: 1, row: i % 2 ? 1 : 3, col: i })),
      { player: [], enemy: [] },
      true,
    );
    const [caster, ...others] = stage.units;
    caster.x = 0;
    caster.z = 1.94;
    caster.yaw = Math.PI;
    const film = {
      age: 0,
      caster: caster.uid,
      struck: false,
      targets: others.map(({ x, z }) => ({ x, z })),
    };
    return { film, units: stage.units, caster };
  }, [id]);
  useFrame((_, dt) => {
    clock.time = scrub ?? (clock.time + Math.min(dt, 0.09)) % EXECUTION_END;
    film.age = clock.time;
    caster.castAnim = Math.max(0, CAST_SECONDS - executionTime(id, film.age));
    for (const u of units)
      if (u !== caster) {
        u.alive = film.age < EXECUTION_HIT;
        u.deathTimer = Math.max(0, 0.45 - (film.age - EXECUTION_HIT));
      }
  }, -2);
  return (
    <>
      <color attach="background" args={['#080c23']} />
      <ambientLight intensity={0.72} />
      <hemisphereLight args={['#ffeac9', '#683650', 0.91]} />
      <HueCourt lite />
      <mesh position={[0, -0.074, 0]}>
        <boxGeometry args={[9.5, 0.15, 8.46]} />
        <meshStandardMaterial color="#482030" />
      </mesh>
      {[1.25, 2.2, 3.5, 3.62].map((r) => (
        <mesh key={r} position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r, r + 0.021, 96]} />
          <meshBasicMaterial color="#c28d53" />
        </mesh>
      ))}
      {units.map((u) => (
        <Unit3D
          key={u.uid}
          film={film}
          heroId={u.heroId}
          star={u.star}
          team={u.team}
          x={u.x}
          z={u.z}
          combatUnit={u}
          showBars={false}
        />
      ))}
      <Execution film={film} caster={caster} preview />
    </>
  );
}
