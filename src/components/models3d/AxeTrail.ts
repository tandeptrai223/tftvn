import * as T from 'three';

// Bake a strip swept by the cutting edge once, then reveal a moving window by phase.
const trails = new Map<string, T.BufferGeometry>();
const edges: Record<string, [number, number, number]> = {
  axe: [2.16, 3.55, 5.53],
  cleaver: [1.94, 3.22, 5.45],
  sword: [0, 2.1, 6.82],
  sabre: [0.39, 2.68, 6.47],
  hook: [1.041, 4.09, 6.11],
  bamboo: [0, 3.54, 6.11],
  shovel: [0, 3.28, 5.42],
  hammer: [0.267, 2.704, 4.01],
  fan: [0.16, 1.341, 3.669],
  plume: [0, 1.42, 3.712],
  silk: [1.216, 0.87, 2.694],
};
export const hasTrail = (weapon: string) => !!edges[weapon];
function sweep(kind: string, weapon: T.Object3D, sample: (phase: number) => void) {
  const positions: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  for (let i = 0; i <= 36; i++) {
    const phase = 0.31 + (0.39 * i) / 36;
    sample(phase);
    for (const edge of [0, 1]) {
      const point = weapon.localToWorld(
        new T.Vector3(kind === 'sabre' ? (edge ? 1.22 : 0.41) : edges[kind][0], edges[kind][edge + 1], 0),
      );
      // Parent is the direct rig root. Strip positions must stay in its local space.
      let root = weapon;
      while (root.parent) root = root.parent;
      root.worldToLocal(point);
      positions.push(...point.toArray());
      uv.push(phase, edge);
    }
    const a = 2 * i;
    if (i) indices.push(a - 2, a - 1, a, a, a - 1, a + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  return g;
}
export function axeTrail(
  key: string,
  kind: string,
  tint: string,
  parent: T.Group,
  weapon: T.Object3D,
  sample: (p: number) => void,
) {
  let strip = trails.get(key);
  if (!strip) {
    strip = sweep(kind, weapon, sample);
    trails.set(key, strip);
  }
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { tint: { value: new T.Color(tint) }, phase: { value: 0 } },
    vertexShader:
      'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 tint;varying vec2 v;uniform float phase;
 void main(){
 float age=phase-v.x;
 float end=smoothstep(0.,.165,.165-age)*smoothstep(0.,.025,age);
 float light=pow(v.y,3.)+.24*sin(v.y*3.14159);
 float alpha=end*light*smoothstep(.31,.39,v.x)*(1.-smoothstep(.5,.7,phase));
 gl_FragColor=vec4(mix(tint,vec3(1.,.93,.46),smoothstep(.73,.99,v.y)),alpha);
 #include <colorspace_fragment>
 }`,
  });
  const mesh = new T.Mesh(strip, mat);
  mesh.visible = false;
  mesh.raycast = () => {};
  parent.add(mesh);
  return {
    set(p: number) {
      mesh.visible = p > 0.31 && p < 0.7;
      mat.uniforms.phase.value = p;
    },
    dispose() {
      mat.dispose();
    },
  };
}
