import { contact, PREVIEW_CAST, CAST_SECONDS } from '../engine/actionTime';
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';

export function Tide({ alpha = 1, timeline }: { alpha?: number; timeline?: { time: number } }) {
  const uniforms = useMemo(() => ({ time: { value: 0 }, fade: { value: 1 } }), []);
  useFrame(({ clock }) => {
    uniforms.time.value = timeline?.time ?? clock.elapsedTime;
    uniforms.fade.value = alpha;
  });
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[10.5, 1, 128, 28]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        side={T.DoubleSide}
        uniforms={uniforms}
        onBeforeRender={function (this: T.ShaderMaterial) {
          this.uniforms.time.value = uniforms.time.value;
          this.uniforms.fade.value = uniforms.fade.value;
        }}
        vertexShader={`
 varying vec2 v;uniform float time;
 void main(){
 float x=position.x;float u=uv.y;
 float h=1.13+.21*sin(x*2.7+time*3.)+.11*cos(5.*x-time*4.)+.046*sin(13.*x+time*7.);
 v=uv;
 float y=.04+h*sin(u*1.98)*u;
 float z=-1.65*pow(1.-u,3.)+.48*pow(u,6.)+.13*sin(x*3.+time*2.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(x,y,z,1.);
 }`}
        fragmentShader={`
 varying vec2 v;uniform float time;uniform float fade;
 void main(){
 float x=v.x*60.;
 float f=v.y+.034*sin(x*2.+time*4.)+.018*sin(x*5.-time*6.)+.013*sin(x*11.+time);
 float foam=smoothstep(.86,.91,f)+.58*smoothstep(.971,1.,cos(f*33.-time*5.+sin(x)));
 vec3 rgb=mix(vec3(.008,.037,.34),vec3(.01,.78,1.),v.y*v.y);
 rgb=mix(rgb,vec3(.8,1.,1.),min(foam,1.));
 gl_FragColor=vec4(rgb,fade*smoothstep(0.,.14,v.y)*(.38+.35*v.y+.24*foam));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}
      />
    </mesh>
  );
}
// A single static buffer per ridge, shared by the three blocked hexes.
function granite() {
  const positions: number[] = [],
    colors: number[] = [];
  function triangle(a: T.Vector3, b: T.Vector3, c: T.Vector3, color: T.Color) {
    for (const p of [a, b, c]) {
      positions.push(p.x, p.y, p.z);
      const v = 0.49 + 0.52 * Math.min(1, p.y);
      colors.push(color.r * v, color.g * v, color.b * v);
    }
  }
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      x = i ? 0.442 * Math.cos(a) : 0,
      z = i ? 0.442 * Math.sin(a) : 0;
    const h = i === 0 ? 1.99 : i < 6 ? 1.06 + 0.47 * Math.sin(12.7 * i) : 0.64 + 0.21 * Math.cos(i * 3);
    const radius = i === 0 ? 0.48 : i < 6 ? 0.279 : 0.228;
    function corner(j: number, y: number, r: number) {
      const b = a + (Math.PI * j) / 3;
      return new T.Vector3(
        x * (1 + y * 0.384) + Math.cos(b) * r * radius,
        y * h,
        z * (1 + y * 0.384) + Math.sin(b) * r * radius,
      );
    }
    for (let j = 0; j < 6; j++) {
      const edge = (k: number) => corner(k, 0.64 + 0.167 * Math.sin((k % 6) * 8 + i), 0.727);
      const A = corner(j, 0, 1.19),
        B = corner(j + 1, 0, 1.19),
        C = edge(j + 1),
        D = edge(j),
        E = corner(2, 1, 0.27);
      const shade = 0.74 + 0.29 * Math.sin(j + i * 12);
      const rock = new T.Color(j % 2 ? '#28525b' : '#18424b').multiplyScalar(shade);
      triangle(A, B, D, rock);
      triangle(D, B, C, rock.clone().multiplyScalar(1.32));
      triangle(D, C, E, new T.Color(j % 2 ? '#3b997c' : '#69b488').multiplyScalar(shade));
      if (j % 2 === 0) {
        const line = new T.Color('#ffdb73');
        triangle(D, D.clone().lerp(C, 0.085), A.clone().lerp(D, 0.21), line);
        triangle(C, D, D.clone().lerp(E, 0.082), line);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  return g;
}
const mountain = granite();
export function Ridge() {
  return (
    <mesh geometry={mountain}>
      <meshBasicMaterial side={T.DoubleSide} vertexColors />
    </mesh>
  );
}
export function CastDemo({ sea, timeline }: { sea: boolean; timeline: { time: number } }) {
  const ref = useRef<T.Group>(null!);
  useFrame(() => {
    const t = timeline.time;
    ref.current.children.forEach((o, i) => {
      const p = Math.max(
        0,
        t -
          (contact(sea ? 'thuy_tinh' : 'son_tinh') * PREVIEW_CAST) / CAST_SECONDS +
          (sea ? 0.07 : -0.066 * Math.abs(i - 1)),
      );
      o.visible = sea || p > 0.001;
      o.scale.y = Math.max(0.001, Math.min(1, p * 4, (2.4 - t) * 3));
      if (!sea) {
        const rise = Math.min(1, p * 3.6);
        o.scale.y =
          (1 - (1 - rise) ** 3 + 0.095 * Math.sin(rise * Math.PI)) *
          T.MathUtils.smoothstep(2.4 - t, 0, 0.24);
        o.position.y = -0.07 * (1 - rise);
      }
      if (sea) o.position.z = -0.9 + p * 1.31;
    });
  });
  return (
    <group ref={ref} scale={sea ? [0.42, 0.85, 0.8] : [0.67, 0.69, 0.7]}>
      {sea ? (
        <group>
          <Tide timeline={timeline} />
        </group>
      ) : (
        [-1, 0, 1].map((i) => (
          <group key={i} position={[i * 1.91, 0, -1.05 + Math.abs(i) * 1.32]}>
            <Ridge />
          </group>
        ))
      )}
    </group>
  );
}
