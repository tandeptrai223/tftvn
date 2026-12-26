import * as T from 'three';
import {gilding} from './Gilding';

const gold='#ffb42c', sun='#ffda64', ivory='#ffefb6', umber='#a54a16', red='#c32a10',
  fire='#fc6015', ink='#29121c', jade='#16eabf', deep='#07434c';
type Point=[number,number,number];
const {sin,cos,PI}=Math;
const vec=(p:Point)=>new T.Vector3(...p);

// Each flame, moustache and sinew follows a tapered curved section, not a stack of cones.
function carving(){
  const {put,finish}=gilding();
  function stroke(c:string,line:Point[],r:number[],width=1){
    const path=new T.CatmullRomCurve3(line.map(vec));
    const steps=(line.length-1)*5, sides=9;
    const tube=new T.TubeGeometry(path,steps,1,sides);
    const pos=tube.attributes.position;
    for(let i=0;i<=steps;i++){
      const u=i/steps, p=path.getPointAt(u), f=u*(r.length-1), k=Math.min(Math.floor(f),r.length-2);
      const size=T.MathUtils.lerp(r[k],r[k+1],f-k);
      for(let j=0;j<=sides;j++){
        const n=i*(sides+1)+j;
        pos.setXYZ(n,p.x+(pos.getX(n)-p.x)*size*width,
          p.y+(pos.getY(n)-p.y)*size,p.z+(pos.getZ(n)-p.z)*size);
      }
    }
    tube.computeVertexNormals();
    put(tube,c,0,0,0);
  }
  const oval=(c:string,x:number,y:number,z:number,w:number,h:number,d:number,tilt=0)=>
    put(new T.SphereGeometry(1,18,12).scale(w,h,d).rotateZ(tilt),c,x,y,z);
  return {stroke,oval,finish};
}

function royalHead(){
  const {stroke,oval,finish}=carving();
  // Long nasal bridge, hooked upper lip and lower jaw cradling the jade pearl.
  stroke(gold,[[0,.02,-.38],[0,.04,-.1],[0,.015,.16],[0,-.054,.44],[0,.01,.73],[0,.06,.84]],
    [.13,.36,.315,.185,.16,.005],1.12);
  stroke(ink,[[0,-.105,.1],[0,-.2,.33],[0,-.238,.59],[0,-.19,.76]],[.03,.129,.117,.005],1.62);
  stroke(ivory,[[0,-.15,.03],[0,-.29,.29],[0,-.38,.58],[0,-.325,.8]],[.12,.135,.089,.012],1.68);
  oval(jade,0,-.217,.795,.144,.144,.144);
  oval('#edffff',-.046,-.168,.913,.035,.036,.02);
  for(const s of [-1,1]){
    oval(sun,s*.163,.018,.689,.132,.132,.148);
    oval(umber,s*.18,.081,.79,.076,.066,.035,s*.36);
    oval(ink,s*.181,.088,.813,.049,.038,.024,s*.36);
    stroke(ivory,[[s*.166,-.112,.635],[s*.198,-.229,.64],[s*.161,-.331,.565]],[.054,.039,.001]);
    stroke(sun,[[s*.33,-.045,.06],[s*.243,-.14,.325],[s*.248,-.093,.606],[s*.2,-.058,.761]],[.049,.033,.034,.009]);
    // Dark almond sockets, aquamarine irises, upper eyelids and swept brows.
    oval(ink,s*.259,.096,.223,.138,.093,.116,s*.45);
    oval(ivory,s*.269,.092,.249,.12,.071,.107,s*.43);
    oval(deep,s*.28,.097,.303,.073,.075,.065);
    oval(jade,s*.294,.089,.318,.059,.056,.06);
    oval(ink,s*.301,.094,.342,.035,.054,.048);
    oval('#ffffff',s*.287,.13,.378,.019,.02,.013);
    stroke(umber,[[s*.096,.091,.354],[s*.229,.165,.307],[s*.391,.244,.14],[s*.59,.35,-.08]],[.01,.064,.084,.001]);
    stroke(sun,[[s*.083,.135,.341],[s*.231,.207,.311],[s*.414,.3,.109],[s*.63,.409,-.186]],[.006,.076,.065,.001]);
    // Paired cloud-scroll sideburns with layered lacquer and gold edges.
    for(let k=0;k<5;k++){
      const y=.32-k*.138, z=-.68-.16*sin(k*.73);
      stroke(k%2?fire:red,[[s*.215,y*.6,.09],[s*.377,y,-.095],[s*.49,y*1.3-.09,-.36],[s*.454,y*1.64+.095,z]],
        [.025,.143,.105,.002],.71);
      stroke(k%2?gold:fire,[[s*.33,y*.68,.098],[s*.47,y,-.15],[s*.55,y*1.39-.065,-.39],[s*.455,y*1.64+.09,z]],
        [.009,.058,.044,.001]);
    }
    stroke(ivory,[[s*.21,-.26,.37],[s*.28,-.46,.304],[s*.325,-.58,.009],[s*.25,-.73,-.126]],[.035,.08,.049,.001]);
    stroke(gold,[[s*.14,-.34,.52],[s*.145,-.55,.475],[s*.16,-.72,.34],[s*.086,-.85,.295]],[.024,.057,.034,.001]);
  }
  // The curving flame crest is continuous with the snout, like a Lý dynasty stone relief.
  for(let i=0;i<3;i++){
    const z=.392-i*.226;
    stroke(i===0?red:fire,[[0,.101,z],[0,.459,z-.062],[0,.605,z-.417],[0,.795-i*.11,z-.748]],
      [.09,.167,.114,.001],.7);
    stroke(i===0?sun:gold,[[0,.126,z+.092],[0,.482,z+.053],[0,.698,z-.39],[0,.796-i*.11,z-.752]],
      [.026,.067,.059,.001]);
  }
  stroke(sun,[[0,.098,.678],[0,.226,.536],[0,.431,.495],[0,.571,.319],[0,.505,.227]],
    [.074,.087,.06,.043,.006]);
  oval(deep,0,.308,.382,.084,.118,.044);
  oval(jade,0,.31,.413,.054,.084,.037);
  return finish();
}
function whisker(){
  const {stroke,finish}=carving();
  stroke(ivory,[[0,0,0],[.23,-.08,.062],[.48,-.26,-.08],[.71,-.154,-.4],[.84,.155,-.64],
    [.786,.225,-.781],[.694,.157,-.75],[.723,.113,-.681]],[.028,.025,.024,.021,.017,.013,.01,.001]);
  return finish();
}
function fin(){
  const {stroke,finish}=carving();
  for(let i=-2;i<=2;i++){
    const len=.94-Math.abs(i)*.16;
    stroke(i%2?gold:red,[[0,0,0],[i*.081,.082,-.23],[i*.164,.26,-len*.67],[i*.185,.201,-len]],
      [.028,.094,.081,.001],.78);
    stroke(i%2?ivory:fire,[[i*.046,.065,-.07],[i*.12,.259,-len*.54],[i*.185,.201,-len]],
      [.011,.04,.001]);
  }
  return finish();
}
function talon(){
  const {stroke,oval,finish}=carving();
  stroke(gold,[[0,0,.062],[.049,-.117,-.177],[.04,-.246,-.174],[0,-.42,.047]],
    [.104,.128,.084,.067]);
  stroke(fire,[[0,-.175,-.235],[.011,-.298,-.35],[0,-.277,-.56]],[.059,.052,.001]);
  oval(sun,0,-.429,.08,.146,.078,.12);
  for(let i=-1;i<=1;i++){
    stroke(gold,[[i*.062,-.42,.122],[i*.133,-.42,.239],[i*.158,-.474,.27]],[.055,.051,.011]);
    stroke(ivory,[[i*.126,-.422,.224],[i*.15,-.467,.287],[i*.121,-.568,.29]],[.04,.035,.001]);
  }
  return finish();
}

export function sovereign(){
  const body=new T.BufferGeometry();
  const count=112,sides=32;
  const position=new T.BufferAttribute(new Float32Array((count+1)*sides*3),3).setUsage(T.DynamicDrawUsage);
  const normal=new T.BufferAttribute(new Float32Array(position.array.length),3).setUsage(T.DynamicDrawUsage);
  const indices:number[]=[], colors:number[]=[], ringX:number[]=[],ringY:number[]=[];
  // Precompute scalloped scales and swept dorsal ridges. Only frames move per tick.
  const tints=[red,fire,gold,sun,umber,'#b9540c','#ffc12b','#f7a31f',ivory,'#e59732',deep].map(c=>new T.Color(c));
  for(let i=0;i<=count;i++){
    const u=i/count;
    const r=(.237+.051*sin(PI*u*1.41)-.136*u**1.7)*(1-.42*u**9);
    for(let j=0;j<sides;j++){
      const n=i*sides+j, next=i*sides+(j+1)%sides;
      if(i<count)indices.push(n,next,n+sides,next,next+sides,n+sides);
      const a=j*2*PI/sides,d=Math.min(j,sides-j);
      const scale=(i+[0,1,2,1][d%4])%4;
      const crest=d===0?[.19,1.08,.62,.33][i%4]:0;
      const thickness=r*(1+(d>2&&d<12&&scale===1?.065:0));
      ringX.push(thickness*sin(a));
      ringY.push(thickness*cos(a)+crest*r);
      const tint=d===0?1:d===1?0:d===2?10:d===3?2:d>=12?(i%4===0?9:8):
        scale===0?5:scale===1?6:scale===2?2:7;
      colors.push(...tints[tint].toArray());
    }
  }
  body.setIndex(indices);
  body.setAttribute('position',position);
  body.setAttribute('normal',normal);
  body.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  body.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),6);
  const rest:Point[]=[[-.42,2.09,.42],[.27,2.18,-.13],[.87,1.86,-.52],[.75,1.28,-.74],
    [-.09,1.03,-.71],[-.95,.82,-.32],[-1.15,.58,.32],[-.58,.31,.84],[.42,.255,.86],
    [1.2,.43,.39],[1.52,.86,-.25],[1.48,1.28,-.81]];
  const knots=rest.map(vec),path=new T.CatmullRomCurve3(knots);
  const points=Array.from({length:count+1},()=>new T.Vector3());
  const tangent=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3();
  let time=0,speed=0,heading=0,init=false;
  function fly(dt:number,yaw:number,moving:boolean,head:T.Mesh,tail:T.Mesh,legs:T.Group){
    speed+=(Number(moving)-speed)*(1-Math.exp(-dt*4));
    if(!init){heading=yaw;init=true}
    heading+=(yaw-heading)*(1-Math.exp(-dt*5));
    time+=dt*(1.48+speed*1.56);
    const bend=T.MathUtils.clamp(heading-yaw,-1.15,1.15);
    for(let k=0;k<knots.length;k++){
      const u=k/(knots.length-1),wave=time-u*8;
      const [x,y,z]=rest[k];
      knots[k].set(
        x+.116*sin(wave)+speed*(.88*sin(wave*.95)-.84*x-2.1*bend*u),
        y+.109*sin(wave+.83)+speed*(1.34-y+.32*cos(wave*1.39)),
        z+.095*cos(wave)+speed*(.63-5.69*u-z));
    }
    for(let i=0;i<=count;i++)path.getPoint(i/count,points[i]);
    head.position.copy(points[0]);
    head.rotation.set(.09+.069*sin(time+.1),-.72+.145*sin(time)+speed*.57,-.089*cos(time),'YXZ');
    head.children.forEach((w,i)=>{
      w.rotation.x=.14*sin(time*1.48+i*.55);
      w.rotation.y=(i?1:-1)*(.09*cos(time)+speed*.27);
    });
    for(let i=0;i<=count;i++){
      const p=points[i];
      tangent.subVectors(points[Math.max(0,i-1)],points[Math.min(count,i+1)]).normalize();
      side.set(tangent.z,0,-tangent.x).normalize();
      up.crossVectors(tangent,side);
      for(let j=0;j<sides;j++){
        const n=i*sides+j, a=ringX[n], b=ringY[n];
        position.setXYZ(n,p.x+side.x*a+up.x*b,p.y+up.y*b,p.z+side.z*a+up.z*b);
      }
      if(i===12||i===48){
        for(let k=0;k<2;k++){
          const leg=legs.children[(i===12?0:2)+k],s=k?1:-1;
          leg.position.copy(p).addScaledVector(side,s*.211);
          leg.rotation.set(.08+.23*sin(time+s+i),Math.atan2(tangent.x,tangent.z)+s*.47,s*.54,'YXZ');
        }
      }
    }
    tail.position.copy(points[count]);
    tail.rotation.set(-Math.asin(tangent.y),Math.atan2(tangent.x,tangent.z),.4*sin(time),'YXZ');
    position.needsUpdate=true;
    body.computeVertexNormals();
  }
  return {body,head:royalHead(),tail:fin(),foot:talon(),whisker:whisker(),fly};
}
