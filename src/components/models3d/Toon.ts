import { wildBody } from './Wild';
import { regalia } from './regalia';
import { mountSkin, chasing } from './MountainSkin';
import * as T from 'three';
export type V = [number, number, number];
export const gold = '#ffc051',
  ivory = '#fff0c1',
  dark = '#211832',
  ruby = '#de3050',
  jade = '#19d6ac';
export const sides = [-1, 1];
const cache = new Map<string, { geo: T.BufferGeometry; anchors: T.Vector3[] }>();
// Rigid pieces share one indexed buffer and a small palette of local transforms.
// Geometry is immutable, but each actor owns its pose, flash and rank.
export function dress(
  key: string,
  root: T.Group,
  joints: T.Object3D[],
  star: number,
  detail: boolean,
  draw: (kit: ReturnType<typeof tools>) => void,
) {
  const id = key + (detail ? '-close' : '-board');
  let data = cache.get(id);
  if (!data) {
    const kit = tools(joints, detail, key === 'son_tinh');
    draw(kit);
    data = { ...kit.finish(), anchors: joints.map((j) => j.position.clone()) };
    if (regalia[key]) mountSkin(data.geo, detail, key);
    else wildBody(data.geo, key.slice(0, -6), detail, joints[1]);
    cache.set(id, data);
  } else {
    data.anchors.forEach((position, i) => joints[i].position.copy(position));
  }
  const palette = Array.from({ length: 24 }, () => new T.Matrix4());
  const mat = new T.ShaderMaterial({
    defines: { TANVIEN: 1, CEL_SON: 1 },
    side: T.DoubleSide,
    uniforms: {
      bones: { value: palette },

      shine: { value: star === 3 ? 1 : 0 },
      flash: { value: 0 },
    },
    vertexShader: `attribute vec3 color;
 attribute float joint;
 uniform mat4 bones[24];
 #ifdef TANVIEN
 attribute vec4 secondary;
 attribute vec2 blend;
 varying vec3 surface;
 #endif
 varying vec3 pigment,n;

 void main(){
 mat4 m=bones[int(joint)];
 vec4 bindPos=m*vec4(position,1.);
 vec3 bindNorm=mat3(m)*normal;
 #ifdef TANVIEN
 surface=vec3(secondary.xy,blend.y);
 if(blend.x>0.){
   mat4 other=bones[int(secondary.w)];
   bindPos=mix(bindPos,other*vec4(secondary.xyz,1.),blend.x);
   bindNorm=mix(bindNorm,mat3(other)*normal,blend.x);
 }
 #endif
 vec4 v=modelViewMatrix*bindPos;
 n=normalMatrix*bindNorm;
 pigment=color;
 gl_Position=projectionMatrix*v;
 }`,
    fragmentShader: `
 uniform float shine,flash;
 #ifdef TANVIEN
 varying vec3 surface;
 ${chasing}
 #endif
 varying vec3 pigment,n;

 void main(){
 vec3 N=normalize(n);
 float d=dot(N,normalize(vec3(-.45,.75,.6)));
 float edge=pow(1.-abs(N.z),3.);
 vec3 c=pigment;
 float v=dot(c,vec3(.3,.55,.15));
 c=mix(c,vec3(1.,.56,.085)*(.12+1.42*sqrt(v)),shine*.82);
 vec3 shadow=vec3(.31,.22,.35)+vec3(.9,.85,.78)*smoothstep(-.64,.89,d)+vec3(.06,.06,.11)*max(0.,-N.y);
 float metal=step(.77,c.r)*step(.19,c.g)*step(c.b,.15);
 float glint=smoothstep(.87,1.,dot(N,normalize(vec3(.28,.58,1.))));
 vec3 outc=c*shadow+metal*(vec3(1.,.88,.49)*glint*.8+c*.074*sin(18.*N.y))+vec3(.084,.07,.13)*glint*(1.-v) +vec3(.96,.69,.32)*smoothstep(.93,.98,d)*.17*v;
 outc+=edge*(vec3(.79,.64,.45)*max(0.,N.y+.22)+vec3(.31,.6,.95)*max(.0,N.x)*.43)*(.23+v);
 outc*=1.-.46*smoothstep(.66,.97,edge);

 #ifdef TANVIEN
 if(surface.z<0.){
   float wrap=smoothstep(-.78,.92,d);
   outc=c*mix(vec3(.26,.175,.236),vec3(1.29,1.201,1.12),wrap);
   outc+=vec3(.097,.057,.039)*pow(max(0.,dot(N,normalize(vec3(-.33,.29,.91)))),16.);
   outc+=edge*(vec3(.32,.155,.086)*max(0.,N.y+.39)+vec3(.108,.192,.23)*max(0.,N.x));
 }else if(surface.z>0.||metal>.5){
   float motif=surface.z>0.?drum(surface.xy):0.;
   vec3 base=surface.z>0.?mix(vec3(.167,.051,.015),vec3(.939,.467,.121),motif):c;
   float spec=pow(max(0.,dot(N,normalize(vec3(-.31,.458,.836)))),22.);
   vec3 reflection=reflect(vec3(0.,0.,-1.),N);
   float sheen=smoothstep(.43,.81,reflection.y)+.54*smoothstep(.93,.995,abs(reflection.x));
   outc=base*(.24+.76*smoothstep(-.63,.928,d)+sheen)+vec3(1.,.691,.245)*(spec*.93+edge*.473);
 }
 #endif
 #ifdef CEL_SON
 // Cel-toon-3d (khớp celToon.ts): 3 dải sáng cứng, bóng sơn tím lạnh, rim hoàng hôn bước cứng, viền mực gọn.
 float cd=d*.5+.5;
 float band=cd<.38?.36:cd<.68?.66:1.;
 vec3 lit=c*band*1.18;
 vec3 painted=c*vec3(.42,.35,.63)*1.7;
 vec3 cel=mix(painted,lit,step(.38,cd)*.45+step(.68,cd)*.55);
 cel=mix(cel,lit,step(.68,cd));
 float rim=step(.66,1.-abs(N.z));
 cel+=rim*vec3(1.,.78,.5)*.28*step(0.,N.y+.35);
 cel+=metal*vec3(1.,.9,.56)*step(.9,dot(N,normalize(vec3(.28,.58,1.))))*.35;
 cel*=1.-.52*smoothstep(.76,.97,edge);
 outc=cel;
 #endif
 gl_FragColor=vec4(outc+flash*vec3(.86,.44,.16),1.);
 #include <colorspace_fragment>
 }`,
  });
  const mesh = new T.Mesh(data.geo, mat);
  mesh.frustumCulled = false;
  mesh.raycast = () => {};
  root.add(mesh);
  const index = joints.map((j) => joints.indexOf(j.parent!));
  // sync writes every joint matrix before the render pass.
  for (const joint of joints) joint.matrixAutoUpdate = false;
  return {
    sync(flash: boolean) {
      mat.uniforms.flash.value = flash ? 1 : 0;
      for (let i = 0; i < joints.length; i++) {
        const j = joints[i];
        j.updateMatrix();
        if (index[i] < 0) palette[i].copy(j.matrix);
        else palette[i].multiplyMatrices(palette[index[i]], j.matrix);
        if (!j.visible) palette[i].makeScale(0, 0, 0);
      }
    },
    dispose() {
      mat.dispose();
    },
  };
}
function tools(joints: T.Object3D[], detail: boolean, engraved: boolean) {
  const pos: number[] = [],
    norm: number[] = [],
    clr: number[] = [],
    idx: number[] = [],
    medal: number[] = [],
    ji: number[] = [];
  let target = 0;
  const set = (j: T.Object3D) => {
    target = joints.indexOf(j);
    if (target < 0 || target >= 24) throw Error('joint');
  };
  const steps = detail ? 16 : engraved ? 8 : 7;
  function add(g: T.BufferGeometry, c: string, p: V = [0, 0, 0], r: V = [0, 0, 0]) {
    if (r[0] || r[1] || r[2]) g.rotateX(r[0]).rotateY(r[1]).rotateZ(r[2]);
    const a = g.attributes.position,
      n = g.attributes.normal,
      col = new T.Color(c),
      start = pos.length / 3;
    for (let i = 0; i < a.count; i++) {
      pos.push(a.getX(i) + p[0], a.getY(i) + p[1], a.getZ(i) + p[2]);
      norm.push(n.getX(i), n.getY(i), n.getZ(i));
      const dye = g.attributes.dye;
      if (dye) clr.push(dye.getX(i), dye.getY(i), dye.getZ(i));
      else clr.push(col.r, col.g, col.b);
      ji.push(target);
      if (engraved)
        medal.push(
          c === '#b37a39' ? 1 : 0,
          c === '#b37a39' ? g.attributes.emblem.getX(i) : 0,
          c === '#b37a39' ? g.attributes.emblem.getY(i) : 0,
        );
    }
    if (g.index) for (const x of g.index.array) idx.push(x + start);
    else for (let i = 0; i < a.count; i++) idx.push(i + start);
  }
  function ball(c: string, p: V, s: V, z = 0, x = 0) {
    const small = Math.max(...s) < 0.274;
    add(
      new T.SphereGeometry(
        1,
        small ? (detail ? 10 : engraved ? 6 : 5) : steps,
        small ? (detail ? 7 : engraved ? 4 : 3) : detail ? 10 : 5,
      ).scale(...s),
      c,
      p,
      [x, 0, z],
    );
  }
  function point(c: string, p: V, s: V, z = 0) {
    add(new T.OctahedronGeometry().scale(...s), c, p, [0, 0, z]);
  }
  function band(c: string, y: number, t: number, b: number, h: number, d = 1, x = 0, z = 0) {
    add(new T.CylinderGeometry(t, b, h, steps).scale(1, 1, d), c, [x, y, z]);
  }
  function link(c: string, a: V, b: V, r: number, t = r) {
    const v = new T.Vector3(...a),
      w = new T.Vector3(...b).sub(v);
    const g = new T.CylinderGeometry(t, r, w.length(), detail ? 10 : 6);
    v.addScaledVector(w, 0.5);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), w.normalize()));
    add(g, c, v.toArray());
  }
  function path(c: string, r: number, ...ps: V[]) {
    add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(ps.map((p) => new T.Vector3(...p))),
        detail ? 14 : 5,
        r,
        detail ? 6 : 4,
      ),
      c,
    );
  }
  function ring(c: string, p: V, r: number, w: number, flat = false) {
    add(new T.TorusGeometry(r, w, detail ? 6 : 4, detail ? 32 : 14), c, p, [flat ? Math.PI / 2 : 0, 0, 0]);
  }
  function jewel(p: V, r: number, c = jade) {
    const [x, y, z] = p;
    ball(gold, p, [r, r, r * 0.51]);
    ball(c, [x, y, z + r * 0.27], [0.72 * r, 0.72 * r, 0.53 * r]);
    point('#fffcd7', [x - 0.14 * r, y + 0.27 * r, z + 0.79 * r], [r * 0.18, r * 0.26, 0.05]);
  }
  function finish() {
    const geo = new T.BufferGeometry();
    for (const [k, a, n] of [
      ['position', pos, 3],
      ['normal', norm, 3],
      ['color', clr, 3],
      ['joint', ji, 1],
      ['medal', medal, 3],
    ] as const)
      if (a.length)
        geo.setAttribute(
          k,
          k === 'joint' ? new T.Uint8BufferAttribute(a, n) : new T.Float32BufferAttribute(a, n),
        );
    geo.setIndex(idx);
    return { geo };
  }
  return {
    set,
    add,
    ball,
    point,
    band,
    link,
    path,
    ring,
    jewel,
    finish,
    detail,
  };
}
export type Kit = ReturnType<typeof tools>;
