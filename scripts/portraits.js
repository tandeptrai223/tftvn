// Render once at build time, using the same meshes and skeletal poses as the board.
import * as T from 'three';
import {EXPANSION} from '../src/data/heroes';
import {festivalRig} from '../src/components/models3d/festival/Pose';
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
renderer.setSize(1000,600);
const scene=new T.Scene();
const palette=[
 ['#ffe7bd','#983d32','#122435'],['#fff1ba','#739729','#163443'],['#fff4c9','#d64b32','#611938'],
 ['#fff1be','#849d47','#12352f'],['#fff0bb','#bd7e24','#611b28'],['#fff6ce','#c79131','#513041'],
 ['#fffad5','#39a8a0','#1a2654'],['#fff6c5','#469444','#1e3430'],['#fff3b4','#dc8736','#672531'],
 ['#d9fded','#568d90','#1b2441'],['#fff4bf','#e06824','#651b22'],['#fff6c5','#58aa90','#123443'],
 ['#ffeda4','#de4819','#5b1328'],['#ffffdf','#4d9d94','#232647'],['#fff6c9','#bc4052','#321746'],
 ['#fff6c9','#ef7148','#205265'],['#fffadd','#e0a123','#8a3032'],['#caf9f8','#137c9c','#241f50'],
 ['#fff8be','#ed7042','#692343'],['#fff3cc','#b265a4','#312958'],['#fffbcc','#7caac6','#242754'],
 ['#e3faff','#8161be','#162443'],['#fff8b2','#bc452f','#332231'],['#fff7ac','#d99734','#1d4554'],
 ['#efffcb','#27a6a1','#17244b'],['#fff1dd','#de6446','#633654'],['#fff9d8','#35aeaa','#193352'],
 ['#ffe4b5','#b93136','#24153c'],['#fff6bf','#308988','#3b2859'],['#ffeea7','#b26844','#25454c']
];
const framing={
 so_dua:[1.04,-.12],cay_tre_tram_dot:[1.33,.08],ong_to_ba_nguyet:[1.18,-.04,0],banh_chung_banh_giay:[1.12,-.68,0,.14],coc_kien_troi:[1.37,.06],
 ca_chep_hoa_rong:[1.17,-.07,-.55],nghe_da:[1.48,.03],ngua_chin_hong_mao:[1.21,.04,-.57],
 chim_than_an_khe:[1.22,.03,-.5],ga_chin_cua:[1.14,.025,-.42],trau_vang_ho_tay:[1.56,.04],
 bach_ke_tinh:[1.1,.02],chim_lac:[1.28,.06,-.5],ky_lan:[1.22,.025],diem_vuong:[1.4,.14],
};
for(const [index,h] of EXPANSION.entries()){
 const c=document.createElement('canvas');c.width=500;c.height=300;c.id=h.id;
 const g=c.getContext('2d');
 const gradient=g.createRadialGradient(250,150,54,250,150,274);
 palette[index].forEach((col,j)=>gradient.addColorStop(j*.5,col));
 g.fillStyle=gradient;g.fillRect(0,0,500,300);
 g.save();g.translate(250,150);g.strokeStyle='#ffe3a594';g.lineWidth=.85;
 for(const r of [164,175,202,211]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()}
 for(let n=0;n<56;n++){
  g.beginPath();g.moveTo(-10,175);g.lineTo(0,201);g.lineTo(10,175);g.stroke();
  g.rotate(Math.PI/28);
 }
 g.restore();
 for(let i=0;i<66;i++){
  g.fillStyle=i%2?'#fff4c999':'#ffe5ac66';
  g.beginPath();g.arc((i*317.9)%500,(i*131.7)%300,1+i%4*.6,0,7);g.fill();
 }
 const rig=festivalRig(h.id,true,1);
 rig.pose(.52,'idle',0);
 scene.add(rig.root);
 const target=rig.root.getObjectByName('head').getWorldPosition(new T.Vector3());
 const [height,up=0,angle=-.29,x=0]=framing[h.id]??[1.17];
 if(h.id==='ong_to_ba_nguyet') target.lerp(rig.root.getObjectByName('companion-head').getWorldPosition(new T.Vector3()),.5);
 target.y+=up;target.x+=x;
 const a=height/2;
 const cam=new T.OrthographicCamera(-a*5/3,a*5/3,a,-a,.1,20);
 cam.position.set(5*Math.sin(angle),.35,5*Math.cos(angle)).add(target);cam.lookAt(target);
 renderer.render(scene,cam);
 g.shadowColor='#200b1a99';g.shadowOffsetY=5;g.shadowBlur=9;
 g.drawImage(renderer.domElement,0,0,500,300);
 scene.remove(rig.root);rig.dispose();document.body.append(c);
}
