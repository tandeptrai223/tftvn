import {createServer} from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true},appType:'custom'});
try {
 const {complete,readSeason,save,gems,claim,ascend,rank,title}=await server.ssrLoadModule('/src/data/season.ts');
 const {pets}=await server.ssrLoadModule('/src/data/pets.ts');
 const store=new Map();
 globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 let s=readSeason();
 assert.equal(gems(s),0);
 assert.equal(ascend(s,'cao'),s);
 assert.equal(claim(s,1),s);
 for(let i=0;i<24;i++) s=complete(complete(s,true),false);
 assert.equal(s.xp,1200);
 for(let i=1;i<=12;i++){
  s=claim(s,i);
  assert.equal(claim(s,i),s);
 }
 assert.equal(gems(s),27);
 assert.equal(title(s),'Chủ nhân Sơn Thủy');
 for(const id of Object.keys(pets)){
   s=ascend(ascend(s,id),id);
   assert.equal(rank(s,id),3);
   assert.equal(ascend(s,id),s);
 }
 assert.equal(gems(s),0);
 save(s);
 assert.deepEqual(readSeason(),s);
 console.log('12 unlocks, no duplicate claims, all 9 pets reach rank 3, local save OK');
}finally{await server.close()}
