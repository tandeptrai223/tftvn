import * as T from 'three';
import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import {gilding} from './Gilding';
import {courts} from './Courts';

const motifs=[
  ['Đào tiên khai hội','#ff7299','#ffe3e2','#843656'],
  ['Đỉnh ngọc Tản Viên','#5ae49d','#fbff94','#105643'],
  ['Hải đăng nghinh sóng','#41bdef','#77fffa','#123e75'],
  ['Thành đồng chín lớp','#f8581d','#ffe864','#752e16'],
  ['Tứ phủ linh quang','#ff464c','#ffd3a6','#7c1032'],
  ['Hoàng thành kim dạ','#ff4626','#ffda75','#8e1424'],
  ['Sen ngọc Dạ Trạch','#e586eb','#ffedba','#0c635c'],
  ['Đình vàng mở hội','#1bcba5','#ffe377','#116064'],
  ['Long mạch sơn hà','#488ad1','#b2ffdf','#233e7b'],
  ['Mai vàng đón xuân','#ff7222','#fffc87','#ab1b29'],
  ['Nguyệt điện âm ty','#a447fd','#b4fdff','#361465'],
  ['Thiên môn khai sáng','#71caff','#fffdca','#2b6491'],
];
export const courtTitle=(id:number)=>motifs[id][0];
export function courtPalette(id:number,grade:number){
  const original=courts[id].colors;
  if(grade===1)return original;
  const [,accent,light,roof]=motifs[id];
  return original.map((c,i)=>i===4?light:'#'+new T.Color(c)
    .lerp(new T.Color(i<2?accent:roof),grade===2?.15:.44).getHexString());
}
function build(id:number,final:boolean){
  const [,accent,light,roof]=motifs[id],gold='#ffc357';
  const trim=gilding(),lamp=gilding(),disc=gilding();
  const {put,leaf}=trim;
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,c:string)=>
    put(new T.BoxGeometry(w,h,d),c,x,y,z);
  const post=(x:number,y:number,z:number,r:number,h:number,c:string)=>
    put(new T.CylinderGeometry(r,r*1.08,h,10),c,x,y,z);
  for(const s of [-1,1]){
    const x=5.6*s;
    box(x,.38,0,.18,.18,10.2,roof);
    box(x,.5,0,.21,.048,10.2,gold);
    for(let j=0;j<4;j++){
      const z=-4.6+3*j;
      post(x,.83,z,.092,1.66,roof);
      for(const y of [.27,.64,1.37,1.93])post(x,y,z,.16,.09,gold);
      lamp.put(new T.SphereGeometry(.28,12,8).scale(1,1.17,1),j%2?accent:light,x,1.65,z);
      for(let k=0;k<6;k++){
        const a=k*Math.PI/3;
        leaf(gold,x+.255*Math.cos(a),1.65,z+.255*Math.sin(a),.029,.295,0);
      }
      put(new T.ConeGeometry(.38,.24,6),roof,x,2.06,z);
      trim.gem(gold,x,2.24,z,.072,.15);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        leaf(i%2?accent:light,x+.25*Math.sin(a),.61,z+.22*Math.cos(a),.12,.28,-Math.sin(a)*.9);
      }
    }
    if(!final)continue;
    // Twin roofed towers flank the far corners, outside all playable hexes.
    const px=5.33*s,pz=-5;
    for(let n=0;n<3;n++){
      const h=1.5+n*1.07,r=1.38-.23*n;
      box(px,h-.55,pz,r,1.12,r,roof);
      for(let j=-2;j<=2;j++){
        box(px+j*r*.18,h-.51,pz+r*.505,.105,.64,.05,j%2?accent:light);
      }
      for(const sign of [-1,1])post(px+sign*r*.53,h-.55,pz+r*.49,.072,1.15,gold);
      put(new T.CylinderGeometry(r*.42,r*1.38,.55,4).rotateY(Math.PI/4),roof,px,h+.235,pz);
      for(const side of [-1,1]){
        const eave=new T.CatmullRomCurve3([-1,-.8,0,.8,1].map(u=>new T.Vector3(px+r*u,h+.31*u**6,pz+side*r*.97)));
        put(new T.TubeGeometry(eave,16,.055,5),gold,0,0,0);
        trim.gem(gold,px+side*r,h+.35,pz+r,.075,.23);
      }
    }
    trim.gem(light,px,4.48,pz,.15,.43);
    for(let j=0;j<26;j++){
      const z=j*.36-4.2;
      const y=.88+.23*Math.sin(j*.75);
      lamp.leaf(j%3?accent:light,s*5.55,y,z,.078,.2,-s*.53);
    }
    for(const z of [-2.9,.1,3.1]){
      for(let i=0;i<9;i++){
        const a=i*Math.PI*2/9;
        const petal=new T.SphereGeometry(1,8,6).scale(.27,.83,.18).rotateX(.96).rotateY(a);
        put(petal,i%2?accent:light,s*6.79+.59*Math.sin(a),.32,z+.59*Math.cos(a));
        const inner=new T.SphereGeometry(1,8,6).scale(.19,.68,.12).rotateX(.66).rotateY(a+.32);
        put(inner,i%2?gold:accent,s*6.79+.31*Math.sin(a+.32),.46,z+.31*Math.cos(a+.32));
      }
      lamp.gem(light,s*6.79,.97,z,.2,.47);
    }
  }
  if(final){
    disc.arc(gold,0,0,0,1.12,.038);
    disc.arc(light,0,0,0,.93,.021);
    disc.put(new T.CircleGeometry(.52,40),light,0,0,.02);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      disc.leaf(i%2?accent:gold,.79*Math.sin(a),.79*Math.cos(a),0,.077,i%2?.21:.43,-a);
    }
  }
  return {trim:trim.finish(),lamp:lamp.finish(),disc:final?disc.finish():null};
}
export function CourtEvolution({id,grade}:{id:number;grade:number}){
  const parts=useMemo(()=>build(id,grade===3),[id,grade]);
  useEffect(()=>()=>{Object.values(parts).forEach(g=>g?.dispose())},[parts]);
  const sun=useRef<T.Mesh>(null),lights=useRef<T.MeshBasicMaterial>(null!);
  useFrame(({clock})=>{
    const t=clock.elapsedTime;
    if(sun.current)sun.current.rotation.z=t*.19;
    lights.current.color.setScalar(.9+.22*Math.sin(t*2));
  });
  return <>
    <mesh geometry={parts.trim}><meshStandardMaterial vertexColors metalness={.2} roughness={.48}/></mesh>
    <mesh geometry={parts.lamp}><meshBasicMaterial ref={lights} vertexColors toneMapped={false}/></mesh>
    {parts.disc&&<mesh ref={sun} position={[0,2.55,-5.48]} geometry={parts.disc}>
      <meshBasicMaterial vertexColors side={T.DoubleSide} toneMapped={false}/>
    </mesh>}
  </>;
}
