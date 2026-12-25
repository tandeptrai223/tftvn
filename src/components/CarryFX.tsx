import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as T from 'three';
import type { HeroId } from '../data/heroes';
import type { VfxEvent } from '../engine/types';
import { CAST_SECONDS, PREVIEW_CAST, contact } from '../engine/actionTime';

// One instanced draw for the moving silhouette, wake and impact of a core.
const shape = new T.SphereGeometry(1, 8, 5);
const paint = new T.MeshBasicMaterial({ toneMapped: false });
const pose = new T.Object3D(), color = new T.Color();
const { sin, cos, PI } = Math;
export function CarryFX({ id, event, timeline, side = 1 }: {
  id: HeroId; event?: VfxEvent; timeline?: {time: number}; side?: number;
}) {
  const mesh = useRef<T.InstancedMesh>(null!);
  const axe = id === 'thach_sanh', bird = id === 'tam', fruit = id === 'mai_an_tiem';
  const tint = axe ? 0xff6420 : bird ? 0xffc329 : fruit ? 0x86ed49 : 0xff8ac9;
  const x = event?.x ?? (axe ? 0 : bird ? 0.25 : -0.65*side), z = event?.z ?? 0.5;
  const dx = (event?.x2 ?? (axe ? 0 : bird ? 1.95 : 1.28*side)) - x, dz = (event?.z2 ?? 1) - z;
  const yaw = Math.atan2(dx,dz);
  useFrame(() => {
    const m = mesh.current;
    const p = event ? event.age/event.duration :
      ((timeline?.time ?? 0) - contact(id)*PREVIEW_CAST/CAST_SECONDS)/1.26;
    m.visible = p >= 0 && p < 1;
    if (!m.visible) return;
    let count = 0;
    function part(a:number,b:number,c:number,w:number,h:number,l:number,hex:number,rx=0,ry=0,rz=0) {
      pose.position.set(a,b,c);
      pose.rotation.set(rx,ry,rz,'YXZ');
      pose.scale.set(w,h,l);
      pose.updateMatrix();
      m.setMatrixAt(count,pose.matrix);
      m.setColorAt(count++,color.setHex(hex));
    }
    const t = Math.min(1,p/0.6), fade = Math.min(1,(1-p)*2.5);
    const arc = fruit ? 1.35 : bird ? 0.85 : 0.38;
    const height = (q:number) => (fruit ? 0.36 : 1.06) + arc*sin(PI*q) - (fruit ? 0 : 0.38*q);
    const bend = (q:number) => (fruit ? 0 : side*0.32*sin(PI*q));
    const a = dx*t + bend(t)*cos(yaw), b = height(t), c = dz*t - bend(t)*sin(yaw);
    if (axe) {
      // Paired hot blade edges shear outwards from the axe contact.
      for (const sign of [-1,1]) for (let i=0;i<24;i++) {
        const f=i/24, angle=sign*(f*2.35-0.2), r=0.32+1.12*Math.sqrt(p);
        const width=fade*sin(PI*f)*0.13;
        part(r*sin(angle),0.71-0.58*f,r*cos(angle),0.14*r,width,width*0.54,
          f<0.55 ? tint : 0xffbd42,0,angle);
        part((r+0.09)*sin(angle),0.71-0.58*f,(r+0.09)*cos(angle),
          0.11*r,0.028*fade,0.026*fade,0xfff9c2,0,angle);
      }
    } else {
      for (let i=0;i<16;i++) {
        const q=Math.max(0,t-i*0.026), r=0.064*(1-i/16)*fade;
        part(dx*q+bend(q)*cos(yaw),height(q),dz*q-bend(q)*sin(yaw),r,r,r*2.3,
          i%4 ? tint : 0xfff8cd,0,yaw);
      }
      if (bird) {
        part(a,b,c,0.13*fade,0.14*fade,0.36*fade,0xffef83,0,yaw);
        // A dark eye stripe, pointed bill and forked tail keep the bird legible in profile.
        const point = (u:number,v:number,y:number,w:number,h:number,l:number,col:number) =>
          part(a+(u*cos(yaw)+v*sin(yaw))*fade,b+y*fade,c+(v*cos(yaw)-u*sin(yaw))*fade,
            w*fade,h*fade,l*fade,col,0,yaw);
        point(0,0.29,0.095,0.128,0.13,0.15,0xffd32c);
        point(0,0.436,0.079,0.065,0.041,0.126,0xd25115);
        for (const s of [-1,1]) {
          point(s*0.113,0.31,0.12,0.023,0.029,0.052,0x301521);
          point(s*0.067,-0.41,0,0.045,0.028,0.28,0xff8f10);
        }
        const flap=0.9*sin(4*PI*t+0.8);
        for (const s of [-1,1]) for(let i=0;i<8;i++){
          const u=(0.12+0.079*i)*s*fade, v=(0.14-0.063*i)*fade;
          part(a+u*cos(yaw)+v*sin(yaw), b+Math.abs(u)*flap+0.1,
            c-u*sin(yaw)+v*cos(yaw),0.072*fade,0.036*fade,(0.21+0.012*i)*fade,
            i%2 ? 0xffe472 : 0xffae15,0,yaw-0.35*s,flap*s);
        }
      } else if (fruit) {
        const r=0.29*fade;
        part(a,b,c,r,r,r,0x126333);
        for(let i=0;i<10;i++){
          const k=i*PI/5+t*5;
          part(a+cos(k)*r*0.81,b,c+sin(k)*r*0.81,r*0.21,r*0.72,r*0.09,0xa6ea47,0,-k);
        }
      } else {
        part(a,b,c,0.025*fade,0.025*fade,0.59*fade,0xfff4bf,0,yaw);
        for(const s of [-1,1]) for(let i=0;i<9;i++){
          const u=s*0.085*fade*sin(PI*(i+1)/10), v=(0.31-i*0.082)*fade;
          part(a+u*cos(yaw)+v*sin(yaw),b+u*0.6,c-u*sin(yaw)+v*cos(yaw),
            0.047*fade,0.038*fade,0.17*fade,i%3 ? 0xffefff : tint,0,yaw-s*0.65);
        }
      }
    }
    const burst = axe ? p : (p-0.6)/0.4;
    if (burst>=0) for(let i=0;i<18;i++){
      const k=i*2.4, r=(0.4+0.25*(i%3))*Math.sqrt(burst), h=1-burst;
      part(dx+r*sin(k),0.22+(0.55+i%4*0.2)*sin(PI*burst),dz+r*cos(k),
        0.05*h,0.065*h,0.21*h,i%2 ? tint : fruit ? 0xff3850 : 0xffefb4,burst*4-2,k);
    }
    m.count=count;
    m.instanceMatrix.needsUpdate=true;
    if(m.instanceColor) m.instanceColor.needsUpdate=true;
  });
  return <instancedMesh ref={mesh} args={[shape,paint,120]} position={[x,0,z]}
    rotation={[0,axe ? yaw : 0,0]} frustumCulled={false} />;
}
