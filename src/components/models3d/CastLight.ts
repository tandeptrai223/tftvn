import * as T from 'three';
import { HERO_MAP, type HeroId } from '../../data/heroes';
import type { V } from './Toon';
const tips: Record<string, V> = {
  silk: [2, 0.51, 2],
  scroll: [0, 2.58, 0],
  vase: [0, 2.81, 0],
  egg: [0, 1.84, 0],
  stone: [0, 1.3, 0],
  axe: [0, 4.44, 0],
  cleaver: [0, 4.44, 0],
  bow: [2.4, 0.08, 0.18],
  longbow: [2.4, 0.08, 0.18],
  sabre: [1.24, 6.6, 0],
  sword: [0, 7, 0],
  trident: [0, 7, 0],
  bamboo: [0, 6, 0],
  staff: [0, 6, 0],
  orb: [0, 6, 0],
  hook: [1.49, 5.276, 0],
  crossbow: [0, 0.812, 3.82],
  hammer: [0, 3.34, 0],
  shovel: [0, 4.48, 0],
  lute: [0, 0.22, 0.79],
  plume: [0, 3, 0],
  fan: [0, 3, 0],
  basket: [0, 0.7, 0],
};
const quad = new T.PlaneGeometry(1, 1);
const materials = new Map<string, T.ShaderMaterial>();
// Draw at the animated socket, including the parent's star scale and facing.
export function castLight(id: HeroId, parent: T.Object3D, weapon?: string, socket?: V) {
  let material = materials.get(id);
  if (!material) {
    material = new T.ShaderMaterial({
      uniforms: { tint: { value: new T.Color(HERO_MAP[id].skill.color) } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v;void main(){v=uv*2.-1.;vec4 p=modelViewMatrix[3];p.xy+=position.xy*length(modelViewMatrix[0].xyz);gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec2 v;uniform vec3 tint;void main(){float d=length(v);float rays=pow(max(0.,1.-abs(v.x*v.y)*26.),3.);float a=max(0.,1.-d);gl_FragColor=vec4(mix(tint,vec3(1.),a*a),a*a+0.58*rays*a);
 #include <colorspace_fragment>
 }`,
    });
    materials.set(id, material);
  }
  const light = new T.Mesh(quad, material);
  light.name = 'release';
  light.visible = false;
  light.frustumCulled = false;
  light.raycast = () => {};
  light.position.set(
    ...(socket ?? (weapon ? (tips[weapon] ?? ([0, 1.26, 0] as V)) : ([0, -0.11, 0.61] as V))),
  );
  parent.add(light);
  return (cast: boolean, p: number) => {
    light.visible = cast && p > 0 && p < 0.72;
    if (light.visible)
      light.scale.setScalar(
        (weapon ? 4.6 : 0.52) *
          T.MathUtils.smoothstep(p, 0, 0.5) *
          (1 - T.MathUtils.smoothstep(p, 0.5, 0.72)),
      );
  };
}

// Scoped to the simulation object, so identical roster ids in two games can't collide.
export const releasePoints = new WeakMap<import('../../engine/types').CombatUnit, T.Object3D>();
