import * as T from 'three';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const { sin, cos, PI } = Math,
  smooth = T.MathUtils.smoothstep;
type Clock = { time: number };
const count = (n: number) => Array.from({ length: n }, (_, i) => i);

// The crest curls forward over a deepening trough. Foam peels off along the lip.
export function TidalWave({ clock }: { clock: Clock }) {
  const wave = useRef<T.Group>(null!),
    foam = useRef<T.InstancedMesh>(null!);
  const point = useMemo(() => new T.Object3D(), []);
  const water = useMemo(() => {
    const geo = new T.PlaneGeometry(1, 1, 64, 44);
    const attr = geo.attributes.position;
    const profile = new T.CatmullRomCurve3(
      [
        [-3.6, 0],
        [-1.7, 0.25],
        [-1, 0.92],
        [-0.86, 1.88],
        [-0.23, 2.61],
        [0.62, 2.74],
        [1.26, 2.23],
        [1.42, 1.79],
      ].map(([x, y]) => new T.Vector3(x, y, 0)),
    );
    for (let i = 0; i < attr.count; i++) {
      const v = geo.attributes.uv.getY(i),
        z = (geo.attributes.uv.getX(i) - 0.5) * 4.6,
        p = profile.getPoint(v);
      attr.setXYZ(i, p.x - 0.39 * z * z, p.y * (1 - 0.105 * z * z), z);
    }
    return geo;
  }, []);
  const uniforms = useMemo(() => ({ time: { value: 0 } }), []);
  useFrame(() => {
    const t = clock.time,
      f = smooth(t, 1.71, 3.62),
      crash = smooth(t, 3.13, 3.84);
    wave.current.position.set(-1.49 + 4.68 * f, 0.035, 0);
    wave.current.scale.set(0.51 + 0.49 * f, 0.01 + smooth(t, 1.53, 2.62) - crash * 0.98, 1);
    wave.current.visible = t > 1.54 && t < 3.89;
    if (!wave.current.visible) return;
    uniforms.time.value = t;
    for (let i = 0; i < 208; i++) {
      const z = sin(i * 12.1) * 2.16,
        u = (i * 0.618 + t * 1.43) % 1;
      point.position.set(
        0.82 - 0.39 * z * z + u * (0.78 + 0.68 * sin(i * 4)),
        2.58 * (1 - 0.105 * z * z) + 0.36 * sin(u * PI) - 1.94 * u * u + 0.14 * sin(t * 9 + i),
        z,
      );
      point.scale.setScalar((0.039 + 0.099 * (1 - u)) * (1 + 0.37 * cos(i * 35)));
      point.updateMatrix();
      foam.current.setMatrixAt(i, point.matrix);
    }
    foam.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group ref={wave}>
      <mesh geometry={water} frustumCulled={false}>
        <shaderMaterial
          side={T.DoubleSide}
          uniforms={uniforms}
          vertexShader={`
 uniform float time;varying vec2 st;
 void main(){st=uv;vec3 p=position;p.y+=uv.y*(.092*sin(uv.x*32.+time*6.)+.049*sin(uv.x*51.-time*9.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`}
          fragmentShader={`
 varying vec2 st;uniform float time;
 void main(){
 float x=st.x,y=st.y;
 float w=sin(42.*x+7.*y-time*3.)*.021+sin(78.*x-10.*y+time*5.)*.015;
 float ribbon=pow(.5+.5*cos(95.*(y+w)-time*12.),6.);
 vec3 c=mix(vec3(.016,.13,.38),vec3(.02,.85,.92),smoothstep(.21,.87,y+w));
 c+=vec3(.07,.23,.26)*ribbon;
 c=mix(c,vec3(.91,1.,1.),smoothstep(.78,.92,y+w*2.+ribbon*.06));
 gl_FragColor=vec4(c,1.);}`}
        />
      </mesh>
      <instancedMesh ref={foam} args={[undefined, undefined, 208]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#dcffff" />
      </instancedMesh>
    </group>
  );
}

function arrowShape() {
  const parts = [
    new T.CylinderGeometry(0.021, 0.021, 1, 6).rotateZ(-PI / 2),
    new T.ConeGeometry(0.092, 0.24, 5).rotateZ(-PI / 2).translate(0.59, 0, 0),
    new T.OctahedronGeometry(1).scale(0.143, 0.082, 0.032).translate(-0.45, 0, 0),
    new T.ConeGeometry(0.018, 1.15, 5).rotateZ(PI / 2).translate(-1.056, 0, 0),
  ];
  const merged = mergeGeometries(
    parts.map((p, i) => {
      const g = p.index ? p.toNonIndexed() : p;
      const c = new T.Color(['#ffbd35', '#fffbd0', '#ff8940', '#f5cc5a'][i]);
      const colors: number[] = [];
      for (let j = 0; j < g.attributes.position.count; j++) colors.push(c.r, c.g, c.b);
      g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      return g;
    }),
  );
  return merged;
}

export function Archery({ clock, volley }: { clock: Clock; volley: boolean }) {
  const rig = useRef<T.Group>(null!),
    cord = useRef<T.Group>(null!),
    flight = useRef<T.InstancedMesh>(null!),
    aura = useRef<T.Group>(null!);
  const shaft = useMemo(arrowShape, []),
    point = useMemo(() => new T.Object3D(), []);
  const bow = useMemo(
    () =>
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          [
            [-0.37, -1.02],
            [-0.32, -0.78],
            [-0.077, -0.45],
            [0, 0],
            [-0.077, 0.45],
            [-0.32, 0.78],
            [-0.37, 1.02],
          ].map(([x, y]) => new T.Vector3(x, y, 0)),
        ),
        36,
        0.052,
        8,
      ),
    [],
  );
  const n = volley ? 168 : 1;
  useFrame(() => {
    const t = clock.time,
      draw = smooth(t, 1.72, 2.65),
      release = smooth(t, 2.75, 2.86),
      load = draw - release;
    const x = -1.94 - 0.13 * load,
      y = 1.86;
    rig.current.position.set(x, y, 0.33);
    rig.current.scale.setScalar(smooth(t, 1.27, 1.82));
    rig.current.rotation.x = volley ? 1.07 : 0;
    const back = 0.38 + 0.39 * load;
    cord.current.children.forEach((m, i) => {
      const dy = i ? 1 : -1;
      m.position.set(-(0.37 + back) * 0.5, dy * 0.51, 0);
      m.rotation.z = -dy * Math.atan2(back - 0.37, 1.02);
      m.scale.y = Math.hypot(1.02, back - 0.37);
    });
    aura.current.position.set(x + 0.46, y, 0.36);
    aura.current.scale.setScalar(draw * (1 - smooth(t, 2.89, 3.36)));
    aura.current.rotation.x = t * 5;
    for (let i = 0; i < n; i++) {
      const lane = i % 24,
        row = Math.floor(i / 24);
      const f = T.MathUtils.clamp((t - 2.79 - row * 0.055 - (i % 4) * 0.012) / 0.44, 0, 1.45);
      const side = volley ? (lane - 11.5) / 11.5 : 0;
      const arc = volley ? 0.94 * side + 0.34 : 0.23;
      const z = volley ? sin(i * 3.03) * 1.18 : 0;
      const scale = volley ? 0.51 : 1.22;
      const start = x - back + scale * 0.5;
      const target = 2.8 + side * 0.56;
      const dy = -0.81 + side * 0.68;
      point.position.set(
        start + (target - start) * f,
        y + dy * f + arc * sin(PI * f),
        0.42 + z * sin(f * 2.17),
      );
      point.rotation.z = Math.atan2(dy + PI * arc * cos(f * PI), target - start);
      const size = scale * (1 - smooth(f, 1.02, 1.41)) * (i === 0 ? draw : smooth(f, 0, 0.09));
      point.scale.set(size, size * 1.32, size);
      point.updateMatrix();
      flight.current.setMatrixAt(i, point.matrix);
    }
    flight.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <group ref={rig}>
        <mesh geometry={bow}>
          <meshStandardMaterial color="#ffc659" metalness={0.5} emissive="#904413" />
        </mesh>
        <group ref={cord}>
          {[-1, 1].map((i) => (
            <mesh key={i}>
              <cylinderGeometry args={[0.011, 0.011, 1, 6]} />
              <meshBasicMaterial color="#fff9b3" />
            </mesh>
          ))}
        </group>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[-0.37, s * 1.02, 0]}>
            <octahedronGeometry args={[0.098]} />
            <meshBasicMaterial color="#fff586" />
          </mesh>
        ))}
        {volley && (
          <>
            <mesh position={[-0.25, 0, 0]}>
              <boxGeometry args={[1.14, 0.164, 0.173]} />
              <meshStandardMaterial color="#924f21" />
            </mesh>
            {count(5).map((i) => (
              <mesh key={i} position={[-0.68 + i * 0.213, 0, 0]}>
                <boxGeometry args={[0.066, 0.192, 0.201]} />
                <meshStandardMaterial color="#ffcf51" />
              </mesh>
            ))}
          </>
        )}
      </group>
      <group ref={aura} rotation={[0, -1.14, 0, 'YXZ']}>
        {[0.42, 0.51, 0.82].map((r, i) => (
          <mesh key={r}>
            <ringGeometry args={[r, r + 0.025, i === 1 ? 6 : 40]} />
            <meshBasicMaterial side={T.DoubleSide} color="#ffe37f" transparent opacity={0.76} />
          </mesh>
        ))}
      </group>
      <instancedMesh ref={flight} args={[shaft, undefined, n]} frustumCulled={false}>
        <meshBasicMaterial vertexColors />
      </instancedMesh>
    </>
  );
}
