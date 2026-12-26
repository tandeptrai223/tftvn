import * as T from 'three';
import { useMemo } from 'react';
import type { HeroId } from '../data/heroes';

// One indexed strip batch. The first two strips form the pressure wave,
// the others describe a fault line, breaking surf or a rising waterspout.
const batches = new Map<boolean, T.BufferGeometry>();
function strips(board: boolean) {
  const cached = batches.get(board);
  if (cached) return cached;
  const data: number[] = [],
    index: number[] = [];
  const count = board ? 34 : 66;
  for (let k = 0; k < count; k++) {
    const steps = k < 2 ? 96 : board ? 18 : 30;
    for (let i = 0; i <= steps; i++) {
      const j = data.length / 3;
      data.push(i / steps, -1, k, i / steps, 1, k);
      if (i) index.push(j - 2, j - 1, j, j, j - 1, j + 1);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(data, 3));
  geo.setIndex(index);
  batches.set(board, geo);
  return geo;
}
const vertex = `
uniform float phase, element;
varying float edge, fade, seed, ring;
void main(){
 float u=position.x,k=position.z;
 edge=position.y;
 seed=fract(k*.618034);
 ring=1.-step(1.5,k);
 float b=fract(k*.754878+.12);
 float t=clamp((phase-.34)/.66,0.,1.);
 float shock=1.-pow(1.-t,3.);
 float a=k*2.399963;
 float r=0.,y=.14;
 float wind=smoothstep(0.,.29,phase)*(1.-smoothstep(.30,.40,phase));
 float hit=smoothstep(.32,.37,phase)*(1.-smoothstep(.52,.98,phase));
 fade=hit;
 if(k<1.5){
   a=u*6.2831853;
   float corrugation=sin(a*9.+phase*8.)*.028+sin(a*21.-phase*13.)*.016;
   r=mix(1.35-.94*smoothstep(.0,.34,phase),.41+shock*(1.35+.68*k),step(.34,phase));
   r+=edge*(.05+.095*k)+corrugation;
   fade=wind*.67+hit*(1.-.32*k);
   y+=.05*k;
 }else{
   float q=clamp((t-.14*b)/(1.-.14*b),0.,1.);
   float end=1.-pow(1.-q,3.);
   float width=.027+.058*b;
   fade*=smoothstep(0.,.09,q)*(1.-smoothstep(.69,1.,q));
   if(element<.5){
     // Jagged radial fissures, followed by ballistic sparks.
     if(mod(k,3.)<1.){
       r=.17+u*end*(1.15+seed*1.5);
       a+=.11*sin(u*22.+k)+.057*sin(u*66.+k)+edge*width/(.3+r);
       fade*=1.-smoothstep(.72,1.,u);
     }else{
       float s=max(0.,q-.18*(1.-u));
       r=.32+s*(1.2+b*1.35);
       y+=s*(1.-s)*(3.+seed*6.);
       a+=edge*.027*u;
       fade*=u;
     }
   }else if(element<1.5){
     // Outgoing curved breakers. Their crests roll over at different times.
     float crest=sin(q*3.14159);
     a+=.87*(u-1.)+q*1.25;
     r=.24+end*(.67+1.35*seed)+.28*u;
     y+=crest*pow(u,2.)*(.44+1.07*b)+edge*width*u;
     r+=.12*sin(4.8*u)*crest+edge*.042*u;
     fade*=smoothstep(.02,.84,u)*(.62+.38*sin(u*13.+k+q*8.));
   }else{
     // Spiralling foamy wake beneath the dragon.
     float s=max(0.,q*1.33-.38*(1.-u));
     a+=s*5.8;
     r=.36+.95*seed+.16*sin(6.*s+k)+edge*width*u;
     y+=s*(1.18+1.56*b);
     fade*=u*smoothstep(.0,.1,s)*(1.-smoothstep(.72,1.24,s));
   }
 }
 gl_Position=projectionMatrix*modelViewMatrix*vec4(r*sin(a),y,r*cos(a),1.);
}
`;
const fragment = `
uniform float element, strength;
uniform vec3 cLow, cHigh, cAccent;
varying float edge,fade,seed,ring;
void main(){
 float d=abs(edge);
 float core=1.-smoothstep(.04,.32,d);
 vec3 tint=mix(cLow,cHigh,seed);
 if(element>1.5 && seed>.87)tint=cAccent;
 vec3 color=mix(tint,vec3(1.,.99,.83),core*.71);
 gl_FragColor=vec4(color,strength*fade*(.62*core+.54*pow(1.-d,2.))*(1.-ring*.19));
}
`;
export type WakeKind = 'earth' | 'water' | 'spiral';
export function ElementWake({
  id,
  kind,
  colors,
  board,
  phase,
}: {
  id?: HeroId;
  kind?: WakeKind;
  colors?: [string, string, string?];
  board: boolean;
  phase: { value: number };
}) {
  const elem = kind
    ? kind === 'earth'
      ? 0
      : kind === 'water'
        ? 1
        : 2
    : id === 'son_tinh'
      ? 0
      : id === 'thuy_tinh'
        ? 1
        : 2;
  const c0 = colors?.[0];
  const c1 = colors?.[1];
  const c2 = colors?.[2];
  const uniforms = useMemo(() => {
    const defLow = elem === 0 ? '#ff3b09' : elem === 1 ? '#055cff' : '#0640fa';
    const defHigh = elem === 0 ? '#ffc736' : elem === 1 ? '#17ffe0' : '#38e8ff';
    const defAcc = elem === 2 ? '#ffb840' : defHigh;
    return {
      phase,
      element: { value: elem },
      cLow: { value: new T.Color(c0 ?? defLow) },
      cHigh: { value: new T.Color(c1 ?? defHigh) },
      cAccent: { value: new T.Color(c2 ?? defAcc) },
      strength: { value: board ? 0.78 : 1 },
    };
  }, [phase, elem, board, c0, c1, c2]);
  return (
    <mesh geometry={strips(board)} frustumCulled={false} renderOrder={4}>
      <shaderMaterial
        uniforms={uniforms}
        onBeforeRender={function (this: T.ShaderMaterial) {
          this.uniforms.phase.value = phase.value;
        }}
        vertexShader={vertex}
        fragmentShader={fragment}
        depthWrite={false}
        side={T.DoubleSide}
        forceSinglePass
        transparent
        blending={T.AdditiveBlending}
      />
    </mesh>
  );
}
