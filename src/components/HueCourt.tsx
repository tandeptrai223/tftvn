import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, abs } = Math;
type V = [number, number, number];
const sides = [-1, 1];
function palace(lite: boolean) {
  const stone = '#654451',
    bronze = '#cc8235',
    gold = '#ffd16b',
    red = '#a42821',
    dark = '#211c32',
    jade = '#087875';
  const parts: T.BufferGeometry[] = [],
    lit: T.BufferGeometry[] = [],
    lights: number[] = [],
    hues: number[] = [];
  const tint = new T.Color();
  function glow(x: number, y: number, z: number, size: number, c: string) {
    lights.push(x, y, z);
    hues.push(...tint.set(c).toArray(), size);
  }
  function put(g: T.BufferGeometry, c: string, x: number, y: number, z: number, bright = false) {
    const geom = g.index ? g.toNonIndexed() : g;
    geom.deleteAttribute('uv');
    geom.translate(x, y, z);
    const rgb = new Float32Array(geom.attributes.position.count * 3);
    tint.set(c);
    for (let i = 0; i < rgb.length; i += 3) tint.toArray(rgb, i);
    geom.setAttribute('color', new T.BufferAttribute(rgb, 3));
    (bright ? lit : parts).push(geom);
  }
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: string, b = false) =>
    put(new T.BoxGeometry(w, h, d), c, x, y, z, b);
  const oval = (x: number, y: number, z: number, w: number, h: number, d: number, c: string, b = false) =>
    put(new T.SphereGeometry(1, 10, 6).scale(w, h, d), c, x, y, z, b);
  function line(a: V, b: V, r: number, c: string, lit = false) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a));
    const g = new T.CylinderGeometry(r, r, v.length(), 5).applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()),
    );
    put(g, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, lit);
  }
  function lamp(x: number, y: number, z: number, r: number) {
    oval(x, y, z, r, 1.29 * r, r, '#ff4720', true);
    oval(x, y, z, r * 1.013, 0.84 * r, r * 1.013, '#ff922d', true);
    for (const s of sides) {
      box(x, y + s * r * 1.17, z, r * 1.24, r * 0.25, r * 1.24, gold, true);
      line([x + s * r * 0.42, y - r, z + r * 0.78], [x + s * r * 0.42, y + r, z + r * 0.78], r * 0.05, red);
    }
    box(x, y - r * 1.9, z, r * 0.19, r * 1.08, r * 0.19, '#fd4222', true);
    glow(x, y, z + r * 1.25, r * 7.9, '#ff9a42');
  }
  // Curved eaves with raised corners and a shorter upper ridge.
  function roof(x: number, y: number, z: number, w: number, d: number, h: number, c: string) {
    const at = (u: number, v: number, s: number): V => [
      x + u * w * (0.59 + 0.41 * v),
      y + h * ((1 - v) ** 1.85 + 0.46 * abs(u) ** 6 * v),
      z + s * v * d,
    ];
    for (const s of sides) {
      const geo = new T.PlaneGeometry(1, 1, 20, 4),
        p = geo.attributes.position;
      for (let i = 0; i < p.count; i++)
        p.setXYZ(i, ...at(geo.attributes.uv.getX(i) * 2 - 1, geo.attributes.uv.getY(i), s));
      geo.computeVertexNormals();
      put(geo, c, 0, 0, 0, true);
      for (let j = 0; j < 20; j++) {
        const u = j / 10 - 1;
        line(at(u, 1, s), at(u + 0.1, 1, s), 0.034, gold, true);
        if (s > 0)
          for (let k = 0; k < 3; k++)
            line(at(u, k / 3, s), at(u, (k + 1) / 3, s), 0.015, c === jade ? '#4ca999' : '#ffcc55', true);
      }
      for (const u of sides) {
        const corner = at(u, 1, s),
          tip: V = [corner[0] + u * 0.12, corner[1] + 0.14, corner[2]];
        line(corner, tip, 0.031, gold, true);
        line(tip, [tip[0] - u * 0.045, tip[1] + 0.07, tip[2]], 0.022, gold, true);
        line(at(u, 0, s), corner, 0.029, bronze);
      }
    }
    box(x, y + h, z, w * 1.25, 0.08, 0.1, gold, true);
    for (const s of sides) {
      line([x + s * w * 0.57, y + h, z], [x + s * w * 0.67, y + h + 0.105, z], 0.037, gold, true);
      line([x + s * w * 0.35, y + h, z], [x + s * w * 0.22, y + h + 0.11, z], 0.04, gold, true);
    }
    oval(x, y + h + 0.093, z, 0.074, 0.094, 0.074, gold, true);
  }
  function pavilion(x: number, y: number, z: number, w: number, h: number, d: number, main = false) {
    box(x, y + h * 0.5, z, w * 1.58, h, d * 1.36, red);
    const n = main ? 7 : 5;
    for (let i = 0; i < n; i++) {
      const xx = x + (i / (n - 1) - 0.5) * w * 1.45;
      box(
        xx,
        y + h * 0.54,
        z + d * 0.7,
        (w / n) * 0.96,
        h * 0.65,
        0.04,
        i % 2 ? '#ffaf42' : '#ff6b27',
        true,
      );
      box(xx, y + h * 0.5, z + d * 0.75, 0.054, h, 0.09, red);
      box(xx, y + h * 0.49, z + d * 0.81, 0.014, h, 0.018, bronze);
    }
    for (const v of [0.04, 0.29, 0.81, 0.97])
      box(x, y + v * h, z + d * 0.755, w * 1.63, 0.036, 0.053, v === 0.29 ? red : gold, true);
    roof(x, y + h, z, w, d, main ? 0.42 : 0.31, main ? '#b86217' : jade);
    for (const s of sides) lamp(x + s * w * 0.81, y + h - 0.135, z + d * 0.91, 0.083);
  }
  // Ngọ Môn stone terrace, central royal portal and four flanking gates.
  box(0, 0.355, -7.52, 26, 1.46, 1.68, stone);
  for (let j = 0; j < 6; j++) box(0, j * 0.186, -6.667, 25, 0.016, 0.018, '#302337');
  for (let j = -5; j <= 5; j++) {
    const x = j * 2.33;
    box(x, 0.53, -6.61, 0.21, 1.12, 0.21, red);
    for (const y of [0.07, 0.97]) box(x, y, -6.61, 0.27, 0.11, 0.24, bronze);
  }
  for (const x of [-5.6, -2.32, 0, 2.32, 5.6]) {
    const w = x === 0 ? 0.59 : 0.435;
    for (const [r, z, c] of [
      [w + 0.104, -6.52, bronze],
      [w, -6.49, dark],
      [w * 0.67, -6.455, '#a12f23'],
    ] as const) {
      box(x, 0.025, z, r * 2, 0.64, 0.032, c);
      put(new T.CircleGeometry(r, 20, 0, PI), c, x, 0.34, z + 0.021);
    }
    box(x, 0.22, -6.394, 0.032, 1, 0.04, gold, true);
    for (const s of sides) lamp(x + s * (w + 0.21), 0.72, -6.392, 0.094);
  }
  box(0, 1.096, -7.5, 25, 0.16, 2.04, bronze);
  box(0, 1.176, -7.5, 25, 0.066, 2.07, gold, true);
  for (let i = -5; i <= 5; i++) {
    const x = i * 1.88;
    if (i !== 0) pavilion(x, 1.21, -7.37, 1.09, 0.46, 0.72);
  }
  pavilion(0, 1.21, -7.35, 1.96, 0.57, 0.93, true);
  pavilion(0, 1.98, -7.45, 1.54, 0.58, 0.73, true);
  for (const s of sides) {
    pavilion(4.25 * s, 1.74, -7.43, 1.16, 0.325, 0.68);
    for (let j = 0; j < 18; j++) {
      const x = s * (1 + j * 0.49);
      box(x, 1.32, -6.515, 0.062, 0.29, 0.073, red);
    }
    box(s * 5.19, 1.45, -6.515, 8.55, 0.047, 0.075, gold, true);
  }
  for (let i = 0; i < 5; i++) box(0, -0.145 + i * 0.046, -5.37 - i * 0.238, 2.52, 0.119, 0.25, '#9c7563');
  // Lacquer rails and pendant lights.
  for (const s of sides) {
    for (const x of [5.34, 5.64]) box(s * x, 0.08, 0.12, 0.045, 0.076, 10.78, bronze, true);
    for (let j = 0; j < 16; j++) {
      const z = -5.05 + 0.68 * j;
      box(s * 5.51, 0.122, z, 0.19, 0.16, 0.57, j % 2 ? red : '#681d2a');
      box(s * 5.51, 0.217, z, 0.081, 0.036, 0.14, gold, true);
    }
    for (const z of [-4.75, -1.46, 1.83, 4.95]) {
      const x = s * 5.74;
      box(x, 0.716, z, 0.119, 1.54, 0.119, red);
      box(x, 0.13, z, 0.318, 0.28, 0.318, stone);
      for (const y of [0.268, 1.42]) box(x, y, z, 0.21, 0.073, 0.214, bronze);
      box(x + s * 0.38, 1.55, z, 1.08, 0.095, 0.126, bronze);
      line([x, 1.21, z], [x + s * 0.37, 1.55, z], 0.046, red);
      line([x + s * 0.676, 1.54, z], [x + s * 0.676, 1.36, z], 0.015, gold);
      lamp(x + s * 0.676, 1.12, z, 0.188);
    }
    for (let j = 0; j < 9; j++) {
      const z = -5 + j * 1.4,
        x = s * (7.65 + 0.69 * cos(j * 15));
      if (j % 3 === 1) lamp(x, 0.019, z, 0.124);
    }
  }
  let seed = 47;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const s of sides)
    for (let i = 0; i < (lite ? 42 : 76); i++) {
      const frontBand = i >= (lite ? 32 : 58);
      const x = frontBand ? s * (2.6 + rand() * 8.2) : s * (6.16 + rand() * 6.4),
        z = frontBand ? 6.6 + rand() * 3.8 : -5.9 + rand() * 12.6,
        r = 0.22 + rand() * 0.31;
      const lily = new T.CircleGeometry(r, 14, 0.19, PI * 1.85).rotateX(-PI / 2).rotateY(rand() * 6.28);
      put(lily, i % 2 ? '#136b5e' : '#24947e', x, -0.23 + rand() * 0.042, z);
      if (i % 3 !== 0) continue;
      const y = 0.014 + rand() * 0.145;
      line([x, -0.27, z], [x, y, z], 0.022, jade);
      const ivoryBloom = i % 9 === 0;
      for (let k = 0; k < 12; k++) {
        const a = k * 2.4;
        put(
          new T.SphereGeometry(1, 5, 4)
            .scale(0.098, 0.228, 0.064)
            .rotateX(k < 6 ? 1.09 : 0.54)
            .rotateY(a),
          ivoryBloom
            ? k < 6
              ? '#ffe6f0'
              : '#fff9f2'
            : k < 6
              ? '#f34f95'
              : '#ffb8d6',
          x + sin(a) * (k < 6 ? 0.158 : 0.084),
          y + (k < 6 ? 0 : 0.066),
          z + cos(a) * (k < 6 ? 0.158 : 0.084),
          true,
        );
      }
      oval(x, y + 0.148, z, 0.098, 0.072, 0.098, '#ffda65', true);
      glow(x, y + 0.2, z, 0.9, ivoryBloom ? '#fff0d6' : '#ffa2b8');
    }
  for (let i = 0; i < (lite ? 58 : 122); i++) {
    const s = i % 2 ? 1 : -1;
    glow(
      s * (5.8 + rand() * 5.8),
      rand() * 2.15,
      -5.7 + rand() * 13.5,
      0.076 + rand() * 0.16,
      i % 3 ? '#ffed87' : '#62ffd9',
    );
  }
  const sparks = new T.BufferGeometry();
  sparks.setAttribute('position', new T.Float32BufferAttribute(lights, 3));
  sparks.setAttribute('glow', new T.Float32BufferAttribute(hues, 4));
  return { stone: mergeGeometries(parts), silk: mergeGeometries(lit), sparks };
}

export function HueCourt({ lite }: { lite: boolean }) {
  const { stone, silk, sparks } = useMemo(() => palace(lite), [lite]);
  const uniforms = useMemo(() => ({ t: { value: 0 }, height: { value: 800 } }), []);
  useFrame(({ clock, gl }) => {
    uniforms.t.value = clock.elapsedTime;
    uniforms.height.value = gl.domElement.height;
  });
  return (
    <>
      <mesh geometry={stone}>
        <meshStandardMaterial vertexColors roughness={0.76} />
      </mesh>
      <mesh geometry={silk}>
        <meshBasicMaterial side={T.DoubleSide} vertexColors toneMapped={false} />
      </mesh>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, -0.273, 0]}>
        <planeGeometry args={[64, 56]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={`
 varying vec2 p;
 void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `}
          fragmentShader={`
 varying vec2 p;uniform float t;
 void main(){
 float x=abs(p.x),z=p.y;
 float rip=sin(31.*z+3.*sin(4.*x+t)+t*1.9)+.67*sin(67.*z-8.*x+t*2.6);
 float glint=smoothstep(.32,1.66,rip);
 vec3 c=mix(vec3(.018,.061,.152),vec3(.02,.32,.39),.42+.24*sin(2.*x+t*.5+sin(3.*z))+.13*rip);
 float alley=abs(x-6.416+.125*rip);
 float trail=abs(mod(z+4.75-.62+1.645,3.29)-1.645);
 float refl=exp(-alley*3.7)*exp(-trail*1.3);
 float wall=exp(-abs(z+6.47)*1.1)*(.65+.35*sin(6.*x+rip));
 c+=vec3(1.,.51,.113)*(refl+wall)*(.25+1.14*glint);
 c+=vec3(.08,.31,.34)*pow(glint,4.)*.58;
 if(z< -7.5){
 float h=-z-7.5;
 c=mix(vec3(.22,.28,.49),vec3(.018,.023,.12),smoothstep(0.,6.4,h));
 vec2 sky=vec2(p.x,h);
 vec2 cell=floor(sky*4.);
 float star=fract(sin(dot(cell,vec2(37.8,78.29)))*4124.);
 c+=step(.943,star)*(1.-smoothstep(.04,.19,length(fract(sky*4.)-.5)))*(.54+.38*sin(t*1.7+star*120.));
 float ridge=2.55+.61*sin(p.x*1.18)+.26*cos(p.x*2.45)+.16*sin(p.x*5.1);
 c=mix(vec3(.073,.116,.23),c,smoothstep(ridge,ridge+.08,h));
 float front=1.65+.54*sin(p.x*1.4+1.3)+.22*sin(p.x*4.3);
 c=mix(vec3(.034,.065,.144),c,smoothstep(front,front+.06,h));
 }
 gl_FragColor=vec4(c,1.);
 }`}
        />
      </mesh>
      <points geometry={sparks}>
        <shaderMaterial
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={T.AdditiveBlending}
          vertexShader={`
 uniform float t,height;attribute vec4 glow;varying vec3 hue;varying float fly;
 void main(){
 vec3 p=position;float seed=p.x*11.+p.z*3.7;fly=1.-step(.3,glow.a);
 p.x+=fly*.27*cos(t*.83+seed);p.y+=fly*.35*sin(t*.78+seed);
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 float flash=.74+.26*sin(t*2.7+seed);
 hue=glow.rgb*(.7+.3*flash)*mix(1.,flash*flash,fly);
 gl_PointSize=height*1.4*glow.a/(-mv.z);
 }`}
          fragmentShader={`
 varying vec3 hue;varying float fly;
 void main(){
 float d=length(gl_PointCoord-.5)*2.;
 gl_FragColor=vec4(hue,pow(max(0.,1.-d),3.)*(.92+fly*1.7));
 }`}
        />
      </points>
    </>
  );
}
