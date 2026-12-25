import { useMemo, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Crown } from 'lucide-react';
import { HeroModel3D } from './models3d/HeroModel3D';
import { Companion } from './Nghe';
import { pets, savedPet, type PetId } from '../data/pets';
import { type LobbyPlayer, sortLeaderboard } from '../engine/lobby';
import './finale.css';

import { arts, labels, savedArt, equipArt, type Art } from '../data/finishers';
import { Archery, TidalWave } from './FinisherEffects';
const familiars: Record<string, PetId> = {
  bot_nhu_nguyet: 'chep',
  bot_anh_tan: 'ly',
  bot_be_dua_hau: 'ho',
  bot_mau_don: 'cao',
  bot_lao_chan: 'quy',
};
export function familiar(player: LobbyPlayer, pet: PetId) {
  return player.isHuman ? pet : (familiars[player.id] ?? 'ho');
}
export function finalists(before: LobbyPlayer[], after: LobbyPlayer[]) {
  if (before.filter((p) => p.alive).length <= 4 || after.filter((p) => p.alive).length > 4) return null;
  return sortLeaderboard(after).slice(0, 4);
}
export function TopFour({
  players,
  pet,
  close,
}: {
  players: LobbyPlayer[];
  pet: PetId;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} className="top-four">
      <Crown size={38} />
      <small>VINH DANH ĐẤU TRƯỜNG</small>
      <h2>Chúc mừng Top 4!</h2>
      <section>
        {players.map((p, i) => {
          const id = familiar(p, pet);
          return (
            <article key={p.id} className={p.isHuman ? 'mine' : ''}>
              <b>#{i + 1}</b>
              <img src={pets[id].portrait} alt={pets[id].name} />
              <strong>{p.name}</strong>
              <span>{p.alive ? p.hp + ' máu' : 'Đã dừng bước'}</span>
            </article>
          );
        })}
      </section>
      <button autoFocus onClick={close}>
        Tiếp tục
      </button>
    </dialog>
  );
}
export type Duel = {
  attacker: PetId;
  target: PetId;
  from: string;
  to: string;
  hp: number;
  damage: number;
  art?: Art;
};
const { sin, cos, PI } = Math;
const smooth = T.MathUtils.smoothstep;
const tones: Record<PetId, string> = {
  ong: '#42d7fa',
  coc: '#ffd72a',
  hac: '#fffbe1',
  ke: '#fff8ea',
  trau: '#e7ab25',
  lan: '#4aeead',
  rua: '#face33',
  banh: '#89d849',
  dua: '#a4532b',
  vang: '#ffba32',
  cao: '#df76ff',
  ly: '#ffd245',
  quy: '#39efbc',
  ho: '#72a4ff',
  ngua: '#ff643b',
  lac: '#7df9ff',
  chep: '#60cfff',
  nghe: '#48ffce',
  phuong: '#ff8329',
};
const list = (n: number) => Array.from({ length: n }, (_, i) => i);
function Bamboo() {
  return (
    <>
      {[-1, 0, 1].map((j) => (
        <group key={j} position={[j * 0.125, 0, 0]} rotation={[0, 0, j * 0.063]}>
          <mesh position={[0, 2, 0]}>
            <cylinderGeometry args={[0.075, 0.119, 6.1, 9]} />
            <meshStandardMaterial color={j ? '#8ab645' : '#ffcd43'} />
          </mesh>
          {list(9).map((i) => (
            <mesh key={i} position={[0, -0.89 + 0.701 * i, 0]}>
              <cylinderGeometry args={[0.14, 0.143, 0.058, 9]} />
              <meshBasicMaterial color="#ffed83" />
            </mesh>
          ))}
          {list(9).map((i) => (
            <mesh
              scale={[0.117, 0.64, 0.06]}
              key={i}
              position={[0.31 * (i % 2 ? 1 : -1), 3.14 + 0.21 * i, j * 0.096]}
              rotation={[i * 0.12, 0, i % 2 ? -1 : 1]}
            >
              <octahedronGeometry args={[1]} />
              <meshStandardMaterial color={i % 3 ? '#7acc46' : '#eaff67'} />
            </mesh>
          ))}
          {list(4).map((i) => (
            <mesh key={i} position={[0.065 * i - 0.095, -1.14, 0]} rotation={[0, 0, 0.26 * i - 0.39]}>
              <coneGeometry args={[0.057, 0.48, 6]} />
              <meshStandardMaterial color="#bb782f" />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
}
function Fire() {
  return (
    <mesh>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={{ time: { value: 0 } }}
        vertexShader={`
 varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`
 varying vec2 v;uniform float time;
 float hash(vec2 p){return fract(sin(dot(p,vec2(117.3,61.5)))*4375.19);}
 float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 float x=v.x,y=v.y-.5;vec2 p=vec2(x*6.-time*9.,y*18.);
 float n=noise(p)*.53+noise(p*2.4)*.31+noise(p*5.6)*.16;
 float d=abs(y+.034*sin(14.*x-time*13.)*x+.16*x*(n-.5))/(.04+.29*x);
 float h=1.-d+.92*(n-.5)-smoothstep(.76,1.,x)*1.32;
 vec3 c=mix(vec3(1.,.11,.008),vec3(1.,.62,.03),smoothstep(.04,.58,h));
 c=mix(c,vec3(1.,1.,.82),smoothstep(.5,.95,h));
 gl_FragColor=vec4(c,(.21*smoothstep(-.65,.12,h)+.79*smoothstep(-.06,.15,h))*smoothstep(0.,.03,x)*(1.-smoothstep(.91,1.,x)));
 }`}
      />
    </mesh>
  );
}
function Crag({ seed }: { seed: number }) {
  const stone = useMemo(() => {
    const g = new T.CylinderGeometry(0.016, 0.78, 1, 8, 7, true).toNonIndexed();
    const v = g.attributes.position,
      colors: number[] = [];
    for (let i = 0; i < v.count; i++) {
      const h = v.getY(i) + 0.5,
        a = Math.atan2(v.getX(i), v.getZ(i)),
        f = 1 + 0.16 * sin(a * 3 + h * 9 + seed) + 0.11 * cos(h * 17 + a * 4);
      v.setXYZ(i, v.getX(i) * f + 0.116 * sin(h * 5 + seed) * h, h, v.getZ(i) * f);
      const c = new T.Color(h > 0.83 ? '#ffe093' : h > 0.66 ? '#b89e68' : h > 0.25 ? '#527381' : '#223648');
      c.multiplyScalar(0.91 + 0.26 * sin(a * 3 + seed)).toArray(colors, i * 3);
    }
    g.computeVertexNormals();
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    return g;
  }, [seed]);
  return (
    <mesh geometry={stone}>
      <meshStandardMaterial vertexColors flatShading />
    </mesh>
  );
}

function Stage({
  duel: d,
  done,
  preview,
  onHit,
  seek,
}: {
  seek?: number;
  duel: Duel;
  done: () => void;
  preview: boolean;
  onHit: (hit: boolean) => void;
}) {
  const world = useRef<T.Group>(null!),
    left = useRef<T.Group>(null!),
    right = useRef<T.Group>(null!),
    shot = useRef<T.Group>(null!),
    hero = useRef<T.Group>(null!),
    magic = useRef<T.Group>(null!),
    burst = useRef<T.Group>(null!),
    light = useRef<T.PointLight>(null!);
  const castClock = useRef<{ time: number; draw?: number }>({ time: 0 });
  const fxClock = useRef({ time: 0 });
  const sea = d.art === 'thuy_tinh',
    volley = d.art === 'an_duong_vuong',
    bow = d.art === 'thach_sanh' || volley;
  const age = useRef(0),
    ended = useRef(false),
    demo = useRef({ time: -10, step: 0 });
  const g = d.art === 'thanh_giong',
    dragon = d.art === 'lac_long_quan',
    rock = d.art === 'son_tinh';
  const color = tones[d.attacker],
    tone = g ? '#c8ff53' : dragon ? '#ff8433' : rock || bow ? '#ffce63' : sea ? '#6defff' : color;
  useFrame(({ camera, size }, dt) => {
    const cam = camera as T.OrthographicCamera;
    const zoom = Math.min(size.width / 10.8, size.height / (preview ? 6.68 : 6.2));
    if (cam.zoom !== zoom) {
      cam.zoom = zoom;
      cam.updateProjectionMatrix();
    }
    const t = seek ?? (age.current += Math.min(0.16, dt));
    fxClock.current.time = t;
    if (bow) castClock.current.draw = smooth(t, 1.72, 2.65) - smooth(t, 2.75, 2.86);
    castClock.current.time = T.MathUtils.clamp(t - (g ? 2.12 : dragon ? 1.04 : 1.63), 0, 2.21);
    demo.current.time = t - 10;
    demo.current.step = Math.min(0.16, dt);
    const flight = smooth(t, 0.35, 0.92),
      smack = smooth(t, 0.9, 1.07) - smooth(t, 1.09, 1.47);
    const impact = d.art ? 3.24 : 0.93,
      e = t - impact,
      blast = smooth(e, -0.04, 0.13) - smooth(e, 0.14, 0.85);
    if (seek === undefined && e >= 0 && e < demo.current.step) onHit(true);
    const enter = smooth(t, 1.12, 1.78),
      rise = smooth(t, 1.77, 2.65),
      slam = smooth(t, 2.73, 3.3);
    world.current.position.set(0.081 * blast * sin(t * 104), -1.02 + 0.068 * blast * sin(t * 91), 0);
    left.current.scale.setScalar(1.38 * (1 - (d.art ? enter : 0)));
    left.current.rotation.z = 0.24 * sin(PI * smooth(t, 0, 0.42)) - 0.25 * sin(PI * flight);
    right.current.position.set(
      2.81 + 0.44 * smack + 0.38 * blast,
      0.26 * smack + (d.art ? 1.08 * blast : 0),
      0,
    );
    right.current.rotation.z = -0.48 * smack - (d.art ? 1.73 * blast : 0);
    right.current.position.y += 0.84 * (1 - cos(right.current.rotation.z));
    right.current.position.x -= 0.65 * sin(-right.current.rotation.z);
    right.current.scale.setScalar(1.36 * (1 - (d.art ? smooth(e, 0.13, 0.54) : 0)));
    shot.current.visible = t < 1.02;
    shot.current.children.forEach((m, i) => {
      const f = Math.max(0, flight - i * 0.019);
      m.position.set(
        -2.43 + 5.23 * f,
        1.26 + 0.45 * sin(f * PI) + 0.009 * i * sin(t * 21 + i),
        0.68 + 0.013 * i * cos(t * 18 + i),
      );
      m.scale.setScalar(smooth(t, 0, 0.34) * (0.28 - i * 0.009));
    });
    hero.current.scale.setScalar(enter * (dragon ? 1 - smooth(t, 1.97, 2.43) : 1) * (g ? 1.13 : 1.34));
    hero.current.position.set(-2.65 + 0.48 * slam, -0.3 * (1 - enter), 0);
    hero.current.rotation.z = 0.16 * rise - 0.36 * slam;
    if (bow) {
      hero.current.position.x = -2.65;
      hero.current.rotation.set(0, 1.39, 0);
    }
    magic.current.visible = t > 1.25;
    if (g) {
      magic.current.position.set(-2.38 + 0.61 * slam, 0.91 + 0.57 * rise - 0.19 * slam, 0.39);
      magic.current.rotation.z = -0.16 + 0.57 * rise - 2.19 * slam + 0.21 * smooth(e, 0.19, 0.72);
      magic.current.scale.set(enter, enter * (0.78 + 0.26 * slam), enter);
      magic.current.rotation.order = 'ZXY';
      magic.current.rotation.x = -1.21 * (1 - slam);
    } else if (dragon) {
      magic.current.children[0].scale.setScalar(1.65 * smooth(t, 1.93, 2.47));
      magic.current.children[0].position.set(-2.93 + 0.39 * slam, 0.21 + 0.29 * sin(t * 4), 0);
      const fire = magic.current.children[1] as T.Mesh<T.PlaneGeometry, T.ShaderMaterial>;
      const len = 4.84 * smooth(t, 2.65, 3.29);
      const y = 1.98 + 0.29 * sin(t * 4);
      fire.visible = t > 2.65;
      fire.position.set(-1.04 + len * 0.5, y - ((y - 0.89) * len) / 9.68, 0.99);
      fire.rotation.z = -Math.atan2(y - 0.89, 4.84);
      fire.scale.set(len * 1.04, 2.37 * (1 - smooth(e, 0.26, 0.85)), 1);
      fire.material.uniforms.time.value = t;
    } else if (rock) {
      magic.current.children.forEach((m, i) => {
        const f = smooth(t, 2.23 + i * 0.115, 2.57 + i * 0.115);
        m.scale.y = 0.001 + f * (i === 7 ? 3.24 : 1.35 + 0.89 * sin(i * 1.37) + i * 0.095);
        m.rotation.z = -0.21 + 0.24 * sin(37 * i);
      });
    }
    burst.current.children.forEach((m, i) => {
      const a = 2.4 * i,
        u = Math.max(0, e),
        r = 0.28 + u * (1.7 + (i % 7) * 0.68);
      m.position.set(2.77 + cos(a) * r, 1.17 + sin(a) * r - u * u, 0.89 + sin(7 * a) * u);
      m.scale.setScalar(blast * (0.051 + 0.019 * (i % 6)));
      m.rotation.z = a + u * 6;
    });
    light.current.position.set(-2.3 + flight * 5, 1.68, 1.35);
    light.current.intensity = 3 * smack + blast * 18 + 1.4;
    if (t > (d.art ? 4.34 : 1.62) && !ended.current) {
      if (preview) {
        age.current = 0;
        onHit(false);
      } else {
        ended.current = true;
        done();
      }
    }
  }, -1);
  return (
    <>
      <hemisphereLight args={['#fff4de', '#666685', 1.5]} />
      <directionalLight position={[3, 6, 5]} intensity={2.7} />
      <directionalLight position={[-3, 3, -4]} color="#9be5ff" intensity={3.2} />
      <group ref={world} rotation={[0.175, 0, 0]}>
        <pointLight ref={light} color={tone} />
        {[-2.81, 2.81].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, -0.135, 0]}>
              <cylinderGeometry args={[1.52, 1.36, 0.25, 32]} />
              <meshStandardMaterial color="#244356" metalness={0.4} />
            </mesh>
            {[1.21, 1.44].map((r) => (
              <mesh key={r} rotation={[-PI / 2, 0, 0]}>
                <ringGeometry args={[r, r + 0.031, 64]} />
                <meshBasicMaterial color={x < 0 ? color : '#ffad61'} />
              </mesh>
            ))}
          </group>
        ))}
        <group ref={left} position={[-2.81, 0, 0]} rotation={[0, 1.06, 0]}>
          <Companion portrait pet={d.attacker} demo={demo.current} prize={null} />
        </group>
        <group ref={right} rotation={[0, -1.06, 0]}>
          <Companion portrait pet={d.target} demo={demo.current} prize={null} />
        </group>
        <group ref={shot}>
          {list(23).map((i) => (
            <mesh key={i}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshBasicMaterial color={i % 4 ? color : '#fffde3'} />
            </mesh>
          ))}
        </group>
        <group ref={hero} rotation={[0, 1, 0]}>
          {d.art && (
            <HeroModel3D
              castClock={castClock.current}
              heroId={d.art}
              animState="cast"
              team="player"
              star={1}
              preview
            />
          )}
        </group>
        <group ref={magic}>
          {sea && <TidalWave clock={fxClock.current} />}
          {bow && <Archery clock={fxClock.current} volley={volley} />}
          {g && <Bamboo />}
          {dragon && (
            <>
              <group rotation={[0, 1.32, 0]}>
                <Companion portrait pet="ly" prize={null} demo={demo.current} />
              </group>
              <Fire />
            </>
          )}
          {rock &&
            list(10).map((i) => (
              <group key={i} position={[-1.83 + 0.64 * i, -0.1, i % 2 ? 0.36 : -0.32]}>
                <Crag seed={i} />
              </group>
            ))}
        </group>
        <group ref={burst}>
          {list(49).map((i) => (
            <mesh key={i}>
              <octahedronGeometry args={[1]} />
              <meshBasicMaterial color={i % 3 ? tone : '#fffacd'} />
            </mesh>
          ))}
        </group>
      </group>
    </>
  );
}
export function Finale({
  duel,
  done,
  preview = false,
  onEquip,
}: {
  duel: Duel;
  done: () => void;
  preview?: boolean;
  onEquip?: (id: Art) => void;
}) {
  const [seek, scrub] = useState<number>();
  const [hit, setHit] = useState(false);
  const [index, choose] = useState(() =>
    Math.max(
      0,
      arts.findIndex((id) => id === (duel.art ?? savedArt())),
    ),
  );
  const [selected, mark] = useState(savedArt);
  const [replay, restart] = useState(0);
  const d = preview ? { ...duel, art: arts[index] } : duel;
  useEffect(() => {
    if (preview) return;
    const timer = setTimeout(done, 15000);
    return () => clearTimeout(timer);
  }, [preview, done]);
  return (
    <div className="finale" role="dialog" aria-label="Đòn quyết định">
      <div className="duel-heading">
        <small>
          {d.from} ✦ {d.to}
        </small>
        <h2>{d.art ? labels[d.art] : pets[d.attacker].name + ' xuất chiêu'}</h2>
      </div>
      <Canvas
        frameloop={seek === undefined ? 'always' : 'demand'}
        orthographic
        camera={{ position: [0, 0, 16], zoom: 70 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true }}
      >
        <Stage key={replay} duel={d} done={done} preview={preview} onHit={setHit} seek={seek} />
      </Canvas>
      <div className="duel-result" key={index}>
        {(seek === undefined ? hit : seek >= 3.24) ? (
          <strong>
            {d.to} −{Math.min(d.damage, d.hp)} máu{' '}
            {d.damage >= d.hp ? ' · Đã bị loại' : ' · Còn ' + Math.max(0, d.hp - d.damage) + ' máu'}
          </strong>
        ) : (
          <span>
            {d.to} · {d.hp} máu
          </span>
        )}
      </div>
      {preview && (
        <nav>
          <div>
            <input
              aria-label="Xem từng khoảnh khắc"
              type="range"
              min={0}
              max={4.32}
              step={0.01}
              value={seek ?? 0}
              onChange={(e) => scrub(Number(e.target.value))}
            />
          </div>
          {arts.map((a, i) => (
            <button
              aria-pressed={index === i}
              key={a}
              onClick={() => {
                setHit(false);
                scrub(undefined);
                choose(i);
                restart((n) => n + 1);
              }}
            >
              {labels[a].split(' · ')[0]}
            </button>
          ))}
          <button
            className="equip-art"
            onClick={() => {
              equipArt(arts[index]);
              mark(arts[index]);
              onEquip?.(arts[index]);
            }}
          >
            {selected === arts[index] ? '✓ Đang dùng' : 'Chọn chiêu này'}
          </button>
        </nav>
      )}
      <button className="skip-duel" onClick={done}>
        {onEquip ? 'Quay lại' : preview ? 'Vào game' : 'Bỏ qua'} ›
      </button>
    </div>
  );
}
export function FinalePreview() {
  return (
    <Finale
      preview
      duel={{ attacker: savedPet(), target: 'cao', from: 'Bạn', to: 'Mẫu Đơn', hp: 8, damage: 12 }}
      done={() => {
        location.hash = '';
        location.reload();
      }}
    />
  );
}
