import {createServer} from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true},appType:'custom'});
try {
 const {complete,readSeason,save,claim,ascend,rank,title,level,openCourt,unlocked}=await server.ssrLoadModule('/src/data/season.ts');
 const store=new Map();
 globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 let s=readSeason();
 assert.equal(s.stones,600);
 assert.equal(claim(s,1),s);
 assert.equal(ascend(s,'coc'),s);
 s=complete(s,true,2);
 assert.equal(s.xp,100);
 s=complete(s,true,2);
 assert.equal(s.xp,100);
 s=complete(s,true,2);
 assert.equal(s.xp,250);
 assert.equal(complete(s,true,2,false,'',false,s.start+56*86400000).xp,250);
 for(let i=1;i<56;i++)s=complete(s,true,2,true,'',true,s.start+i*86400000);
 assert.equal(level(s),50);
 s.ticket=true;
 for(let n=1;n<=50;n++){
   s=claim(s,n,'ke');
   assert.equal(claim(s,n,'trau'),s);
 }
 assert.equal(s.claimed.length,50);
 assert.equal(unlocked(s,'ke'),true);
 assert.equal(unlocked(s,'trau'),false);
 assert.equal(openCourt(s,8),true);
 assert.equal(title(s),'Truyền Thuyết Sơn Thủy');
 s.stones=3750;
 for(let i=0;i<4;i++)s=ascend(ascend(s,'ong'),7);
 assert.equal(rank(s,'ong'),5);
 assert.equal(s.courts[7],5);
 assert.equal(s.stones,0);
 assert.equal(ascend(s,'ong'),s);
 save(s);
 assert.deepEqual(readSeason(),s);
 console.log('50 levels, daily/weekly missions, exclusive choice, 5 ranks, local save OK');
}finally{await server.close()}
