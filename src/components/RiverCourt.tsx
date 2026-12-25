import * as T from "three";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function Water() {
  const uniforms = useMemo(() => ({ t: { value: 0 } }), []);
  useFrame(({ clock }) => {
    uniforms.t.value = clock.elapsedTime;
  });
  return (
    <shaderMaterial
      uniforms={uniforms}
      vertexShader="varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
      fragmentShader={`
 varying vec2 p;uniform float t;
 void main(){
 float n=sin(p.x*.72+t*.6)+cos(p.y*1.44+sin(p.x+t*.35));
 float h=sin(p.y*24.+n*2.+t*1.8+sin(p.x*4.+p.y*6.+t))+cos(p.x*3.+p.y*13.+t*.7);
 float k=smoothstep(1.6,2.,h);
 vec3 c=mix(vec3(.005,.028,.084),vec3(.017,.22,.235),.5+n*.225);
 c+=k*vec3(.18,.43,.34)*max(.03,n*.5);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}
    />
  );
}
function gardens() {
  let seed = 17;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const parts: T.BufferGeometry[] = [];
  function put(
    g: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
  ) {
    const a = g.index ? g.toNonIndexed() : g;
    a.translate(x, y, z);
    a.deleteAttribute("uv");
    const data = new Float32Array(a.attributes.position.count * 3),
      c = new T.Color(color);
    for (let i = 0; i < data.length; i += 3) c.toArray(data, i);
    a.setAttribute("color", new T.BufferAttribute(data, 3));
    parts.push(a);
  }
  const bronze = "#cd8742",
    rail = "#18313d",
    wood = "#542332";
  for (const s of [-1, 1]) {
    for (const x of [5.18, 5.54])
      put(new T.BoxGeometry(0.044, 0.08, 10.6), bronze, x * s, 0.04, 0);
    for (let j = 0; j < 11; j++) {
      const z = -5 + j;
      put(new T.BoxGeometry(0.31, 0.19, 0.923), rail, 5.37 * s, 0.072, z);
      put(
        new T.BoxGeometry(0.18, 0.052, 0.18).rotateY(0.785),
        bronze,
        5.37 * s,
        0.17,
        z,
      );
    }
    for (let j = 0; j < 27; j++) {
      const x = s * (5.95 + rand() * 0.63),
        z = -6 + j * 0.4;
      put(
        new T.DodecahedronGeometry(0.35 + rand() * 0.46).scale(1, 0.84, 1),
        j % 2 ? "#26485a" : "#396367",
        x,
        -0.115,
        z,
      );
      for (let i = 0; i < 4; i++)
        put(
          new T.SphereGeometry(0.15, 7, 5)
            .scale(0.37, 1.56, 0.54)
            .rotateZ(rand() * 2 - 1),
          i % 2 ? "#44997c" : "#197267",
          x + rand() * 0.4,
          0.31,
          z + rand() * 0.3,
        );
    }
    for (const z of [-4.91, 2.01]) {
      const x = s * 6.52;
      for (let j = 0; j < 7; j++) {
        const end = new T.Vector3(
          s * (rand() * 2.46 - 0.79),
          1.43 + rand() * 1.3,
          rand() * 2.2 - 1,
        );
        const curve = new T.CatmullRomCurve3([
          new T.Vector3(),
          new T.Vector3(0.27 * s, 0.73, 0),
          new T.Vector3(end.x * 0.52, 1.31, end.z * 0.65),
          end,
        ]);
        put(new T.TubeGeometry(curve, 9, 0.129 - j * 0.013, 7), wood, x, 0, z);
        for (let i = 0; i < 23; i++) {
          const h = rand(),
            size = 0.18 + rand() * 0.38;
          put(
            new T.IcosahedronGeometry(size).scale(1, 0.74, 1),
            ["#a3254d", "#ce4060", "#f37181", "#ffb99a"][Math.floor(h * 4)],
            x + end.x + rand() * 1.58 - 0.79,
            end.y + h * 0.47,
            z + end.z + rand() * 1.52 - 0.76,
          );
        }
      }
    }
    for (let j = 0; j < 7; j++) {
      const x = s * (1.42 + j * 0.62);
      if (j === 0) {
        put(
          new T.CylinderGeometry(0.107, 0.125, 1.94, 14),
          wood,
          x,
          0.82,
          -5.36,
        );
        put(new T.BoxGeometry(0.4, 0.24, 0.44), rail, x, 0.112, -5.36);
      }
      put(new T.BoxGeometry(0.156, 1.44, 0.172), wood, x, 0.64, -5.19);
      put(new T.BoxGeometry(0.26, 0.122, 0.26), bronze, x, 1.33, -5.19);
    }
    for (const y of [0.31, 1.16])
      put(new T.BoxGeometry(4.08, 0.094, 0.126), bronze, s * 3.27, y, -5.19);
  }
  // Curved tiled roof
  for (let j = -17; j <= 17; j++) {
    const x = j * 0.118,
      y = 1.634 + 0.33 * Math.pow(x / 2, 6);
    for (const s of [-1, 1])
      put(
        new T.CylinderGeometry(0.072, 0.086, 1.02, 8).rotateX(s * 1.061),
        j % 2 ? "#164451" : "#296370",
        x,
        y,
        -5.46 + s * 0.407,
      );
    put(new T.BoxGeometry(0.13, 0.126, 0.144), bronze, x, y + 0.29, -5.46);
    put(new T.BoxGeometry(0.13, 0.1, 0.102), bronze, x, y - 0.25, -4.611);
  }
  return mergeGeometries(parts);
}
export function RiverCourt() {
  const geo = useMemo(gardens, []);
  const dust = useRef<T.Points>(null!);
  const coords = useMemo(
    () =>
      Float32Array.from({ length: 660 }, (_, i) =>
        i % 3 === 0
          ? Math.sin(i * 431) * 9
          : i % 3 === 1
            ? (i * 0.715) % 3.7
            : Math.sin(i * 47) * 5.6,
      ),
    [],
  );
  useFrame(({ clock }) => {
    dust.current.position.y = 0.36 * Math.sin(clock.elapsedTime * 0.58);
    dust.current.rotation.y = 0.08 * Math.sin(clock.elapsedTime * 0.241);
  });
  return (
    <>
      <mesh geometry={geo} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.69} />
      </mesh>
      <points ref={dust}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[coords, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#ffd98a"
          size={0.038}
          transparent
          opacity={0.84}
          depthWrite={false}
        />
      </points>
    </>
  );
}
export function engrave(shader: T.WebGLProgramParametersWithUniforms) {
  shader.vertexShader =
    "varying vec2 floorPos;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nfloorPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xz;",
    );
  shader.fragmentShader =
    "varying vec2 floorPos;\n" +
    shader.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
 vec2 p=floorPos;
 float r=length(p),a=atan(p.y,p.x);
 float rays=abs(fract(a*2.22817)-.5);
 float sun=1.-smoothstep(.98,1.,r*(.65+rays*2.8));
 float circles=1.-smoothstep(.012,.032,min(abs(r-2.34),min(abs(r-2.02),abs(r-1.58))));
 float teeth=step(2.04,r)*step(r,2.32)*step(abs(fract(a*8.91268)-.5),(r-2.04)*1.7);
 float veins=sin(14.*p.y+sin(5.*p.x)+sin(3.*p.y+9.*p.x));
 diffuseColor.rgb*=.94+.055*veins+.049*sin(p.x*33.+veins);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.36,.096),.48*max(max(circles,sun),teeth));
 `,
    );
}
