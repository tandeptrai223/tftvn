import { createServer } from 'vite';
import assert from 'node:assert/strict';
const vite=await createServer({server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true},appType:'custom'});
try{
const {initCombatState,stepCombat}=await vite.ssrLoadModule('/src/engine/combat.ts');
const {contact}=await vite.ssrLoadModule('/src/engine/actionTime.ts');
const {EXPANSION}=await vite.ssrLoadModule('/src/data/heroes.ts');
for(const h of EXPANSION){
 for(const dt of [1/30,1/60]){
 const b=initCombatState([{uid:'p',heroId:h.id,star:1,location:{kind:'board',row:4,col:3}}],[{heroId:'kim_quy',star:3,row:3,col:3}],undefined,true);
 const [u,v]=b.units;
 u.mana=u.maxMana;u.attackTimer=v.attackTimer=20;
 const hp=v.hp;
 let sounds=0;
 const tick=()=>stepCombat(b,dt,(s,id)=>{if(s==='cast'&&id===h.id)sounds++});
 tick();
 assert.equal(b.strikes.length,1,h.id);
 const {event}=b.strikes[0];
 for(let i=0; i<30&&b.strikes.length; i++){
  assert.equal(v.hp,hp,h.id);
  assert.equal(sounds,0);
  tick();
 }
 assert.equal(b.strikes.length,0);
 assert.equal(sounds,1);
 assert(event.age>=contact(h.id)&&event.age<contact(h.id)+dt+1e-6,h.id);
 if(['phap_loi','chim_lac','than_tru_troi','ga_chin_cua','ong_ba_bi','so_dua','ca_chep_hoa_rong'].includes(h.id))assert(v.hp<hp,h.id);
 if(h.id==='diem_vuong'){
  assert.equal(v.hp,hp);assert(v.doom);
  for(let i=0;i<2/dt;i++)tick();
  assert(v.hp<hp);
 }
 if(h.id==='nghe_da')assert(u.anchor>b.elapsed);
 if(h.id==='ky_lan')assert(u.lucky&&u.shield>0);
 }
}
console.log('60 timelines, no early hits, one impact sound, delayed doom & support checks OK');
}finally{await vite.close()}
