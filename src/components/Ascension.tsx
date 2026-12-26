import {useFrame} from '@react-three/fiber';
import {useMemo,useRef,useEffect} from 'react';
import * as T from 'three';
import type {PetId} from '../data/pets';
import {gilding} from './Gilding';

type Style = 'wing'|'wave'|'sun'|'bloom'|'flame';
export const regalia:Record<PetId,[Style,string,string,string]>={
  nghe:['sun','#00bfb3','#8fffea','Nhật ấn trấn môn'],
  ly:['flame','#df4322','#ffdf61','Long hỏa vân thiên'],
  phuong:['wing','#e12529','#ffab32','Phượng vũ trùng sinh'],
  quy:['sun','#018878','#76fce6','Huyền giáp thần quang'],
  lac:['wing','#009e9f','#ffce4c','Lạc vũ mặt trời'],
  cao:['bloom','#b448fb','#ff99dd','Cửu vĩ nguyệt hoa'],
  ngua:['flame','#dd3216','#ffb33e','Thiết mã xích diệm'],
  chep:['wave','#fc6316','#6affff','Vượt Vũ Môn'],
  ho:['flame','#2357bf','#8dfaff','Băng diệm sơn lâm'],
  ong:['wave','#008ee2','#7dffed','Triều dâng biển ngọc'],
  coc:['sun','#de841f','#fff685','Kim tiền gọi mưa'],
  hac:['wing','#c73243','#fff5e1','Vân hạc tiên đình'],
  ke:['wing','#fc6460','#8adfff','Ngũ sắc bình minh'],
  trau:['sun','#ce571a','#ffc83a','Kim ngưu Tây Hồ'],
  lan:['flame','#00bb8c','#ffef7b','Ngọc lân giáng phúc'],
  rua:['wave','#148a62','#fff78a','Hoàn Kiếm'],
  banh:['bloom','#59a82a','#daff70','Lá dong đón Tết'],
  dua:['bloom','#176948','#96ffd6','Lộc biếc trăng rằm'],
  vang:['wing','#ed850e','#fff692','Lạc điểu hoàng kim'],
};
const gold='#ffbf48',light='#fff3b0';
function ornaments(pet:PetId,final:boolean){
  const [style,base,shine]=regalia[pet];
  const crown=gilding(),fan=gilding(),seal=gilding();
  const aquatic=style==='wave',sun=style==='sun',bloom=style==='bloom';
  const bird=style==='wing',fire=style==='flame';
  const r=bird?.285:pet==='quy'||pet==='rua'?.32:.41;
  // Headpiece moves with the skull, including on the segmented dragon.
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(r+.06+i*.035),y=.08+i*.109;
      const a=-s*(1.53-i*.37);
      crown.leaf(gold,x,y,-.025,.092,.23+i*.025,a);
      crown.leaf(i===1?shine:base,x,y,.002,.065,.216+i*.025,a);
    }
    crown.gem(shine,s*r,-.09,.03,.07,.14);
    if(fire||sun){
      const line=new T.CatmullRomCurve3([new T.Vector3(s*r,.18,-.05),new T.Vector3(s*(r+.28),.36,-.16),new T.Vector3(s*(r+.32),final?.82:.61,-.32)]);
      crown.put(new T.TubeGeometry(line,10,.045,6),gold,0,0,0);
      crown.gem(shine,s*(r+.32),final?.82:.61,-.32,.068,.13);
    }
  }
  const crest=bird?.28:pet==='quy'||pet==='rua'?.23:.37;
  for(let i=-2;i<=2;i++){
    const h=i===0?.205:.145;
    crown.leaf(i%2?base:gold,i*.092,crest+.05,.14,.083,h,-i*.36);
  }
  crown.gem(shine,0,crest+.06,.22,.081,.126);
  seal.arc(final?gold:shine,0,0,0,.68,.018,true);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    seal.gem(i%2?light:shine,.68*Math.cos(a),.045,.68*Math.sin(a),.035,i%3?.054:.118);
  }
  if(final){
    seal.arc(shine,0,0,0,.77,.009,true);
    const n=sun?16:bloom?11:8;
    fan.arc(gold,0,0,0,sun?.94:.81,.023);
    fan.arc(shine,0,0,0,sun?.87:.75,.01);
    for(let i=0;i<n;i++){
      const a=2*Math.PI*i/n,x=Math.sin(a),y=Math.cos(a);
      fan.gem(i%2?gold:shine,x*.91,y*.91,.02,.055);
      if(sun||bloom){
        fan.leaf(i%2?gold:base,x*.84,y*.84,-.06,bloom?.172:.073,bloom?.4:i%2?.19:.32,-a);
        fan.leaf(shine,x*.88,y*.88,.016,.046,.21,-a);
      }
    }
  }
  const wing=gilding();
  if(final&&!sun&&!bloom){
    for(let i=0;i<7;i++){
      const angle=bird?.55+i*.22:aquatic?1.08+i*.22:.29+i*.21;
      const length=(bird?1.32:1.08)-i*.081;
      const x=Math.sin(angle)*length*.53,y=Math.cos(angle)*length*.53;
      const tint=pet==='ke'?['#ff4d66','#ffb742','#fef27c','#59e999','#45ceff','#824cf7','#ff87dc'][i]:i%2?shine:base;
      wing.leaf(gold,x,y,-i*.035,.132,length*.55,-angle);
      wing.leaf(tint,x,y,.025-i*.035,.108,length*.52,-angle);
      wing.leaf(light,x*1.5,y*1.5,.049-i*.035,.025,length*.24,-angle);
    }
  }
  return {crown:crown.finish(),seal:seal.finish(),fan:final?fan.finish():null,wing:final&&!sun&&!bloom?wing.finish():null};
}
export function useRegalia(pet:PetId,level:number){
  const model=useMemo(()=>level>1?ornaments(pet,level===3):null,[pet,level]);
  useEffect(()=>()=>{if(model)Object.values(model).forEach(g=>g?.dispose())},[model]);
  return model;
}
export function Ascension({model}:{model:NonNullable<ReturnType<typeof useRegalia>>}){
  const ring=useRef<T.Mesh>(null!),fan=useRef<T.Group>(null!),wings=useRef<T.Group>(null!);
  useFrame(({clock})=>{
    const t=clock.elapsedTime;
    ring.current.rotation.y=t*.65;
    fan.current.rotation.z=Math.sin(t*.95)*.09;
    fan.current.position.y=.84+.055*Math.sin(t*2);
    wings.current.children.forEach((w,i)=>{w.rotation.y=(i?1:-1)*(.34+Math.sin(t*3)*.28)});
  });
  return <>
    <mesh ref={ring} position-y={.04} geometry={model.seal}><meshBasicMaterial vertexColors toneMapped={false}/></mesh>
    <group ref={fan} position={[0,.84,-1.02]}>
      {model.fan&&<mesh geometry={model.fan}><meshBasicMaterial vertexColors toneMapped={false}/></mesh>}
    </group>
    <group ref={wings}>
      {model.wing&&[-1,1].map(s=><mesh key={s} geometry={model.wing!} position={[s*.31,.67,-.24]} scale-x={s}>
        <meshStandardMaterial vertexColors roughness={.34} metalness={.18}/>
      </mesh>)}
    </group>
  </>;
}
