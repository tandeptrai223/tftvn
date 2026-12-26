import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Bake ornamental details into one vertex-coloured mesh per moving part.
export function gilding(){
  const pieces:T.BufferGeometry[]=[];
  const put=(g:T.BufferGeometry,color:string,x:number,y:number,z:number)=>{
    const part=g.index?g.toNonIndexed():g;
    part.translate(x,y,z);
    const tint=new T.Color(color);
    const rgb=new Float32Array(part.attributes.position.count*3);
    for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i);
    part.setAttribute('color',new T.BufferAttribute(rgb,3));
    pieces.push(part);
  };
  const gem=(c:string,x:number,y:number,z:number,r:number,h=r)=>
    put(new T.OctahedronGeometry(r).scale(1,h/r,1),c,x,y,z);
  const arc=(c:string,x:number,y:number,z:number,r:number,w:number,flat=false)=>{
    const g=new T.TorusGeometry(r,w,5,48);
    if(flat)g.rotateX(Math.PI/2);
    put(g,c,x,y,z);
  };
  const leaf=(c:string,x:number,y:number,z:number,w:number,h:number,angle:number)=>{
    const g=new T.SphereGeometry(1,8,8);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const t=p.getY(i);
      p.setXYZ(i,p.getX(i)*(1-t*.66),t,p.getZ(i)*.42-.8*t*t);
    }
    put(g.scale(w,h,w).rotateZ(angle),c,x,y,z);
  };
  return {put,gem,arc,leaf,finish:()=>mergeGeometries(pieces)};
}
