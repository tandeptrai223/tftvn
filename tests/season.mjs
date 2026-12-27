import {createServer} from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true},appType:'custom'});
try {
 const {complete,readSeason,save,claim,claimable,enableTicket,buyPet,openExtraChest,petRequirement,courtRequirement,missionStatus,rewardLabel,ascend,ascendTo,ascendCost,chooseForm,formOf,rank,title,level,openCourt,unlocked}=await server.ssrLoadModule('/src/data/season.ts');
 const store=new Map();
 globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 let s=readSeason();
 assert.equal(s.stones,99999); // full Linh Thạch test tiến hoá
 assert.equal(claim(s,1),s);
 assert.equal(unlocked(s,'hac'),true); // bản test mở full linh thú
 assert.equal(unlocked(s,'trau'),true);
 assert.equal(openCourt(s,11),true); // bản test mở full sàn đấu
 assert.equal(rank(ascend(s,'coc'),'coc'),2);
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
 assert.equal(unlocked(s,'trau'),true); // bản test mở cả hai quà cấp 45
 assert.equal(openCourt(s,8),true);
 assert.equal(title(s),'Truyền Thuyết Sơn Thủy');
 s.stones=3750;
 for(let i=0;i<4;i++)s=ascend(ascend(s,'ong'),7);
 assert.equal(rank(s,'ong'),5);
 assert.equal(s.courts[7],5);
 assert.equal(s.stones,0);
 assert.equal(ascend(s,'ong'),s);
 save(s);
 assert.deepEqual(readSeason(),{...s,stones:99999}); // bản lưu cũ nạp full Linh Thạch test
 // Enabling the ticket later grants only the missed premium row, once.
 let retro={...s,testUnlock:false,xp:700,claimed:[],premiumClaimed:[],ticket:false,underworld:false,stones:0,coins:0,inventory:{}};
 retro=claim(retro,7);
 assert.equal(retro.inventory['Vé làm mới shop'],2);
 assert.deepEqual(claimable(retro),[1,2,3,4,5,6]);
 retro=enableTicket(retro);
 assert.deepEqual(claimable(retro),[1,2,3,4,5,6,7]);
 retro=claim(retro,7);
 assert.equal(retro.inventory['Vé làm mới shop'],7);
 assert.equal(retro.coins,150);
 assert.equal(claim(retro,7),retro);
 assert.equal(rewardLabel('100 Xu Hội Làng (bản lớn)'),'100 Xu Hội Làng');
 assert.match(petRequirement(retro,'banh').label,/500 Xu/);
 assert.equal(buyPet({...retro,coins:499},'banh').bought.length,0);
 assert.equal(buyPet({...retro,coins:500},'banh').coins,0);
 assert.match(courtRequirement(retro,10).label,/Âm Phủ/);
 assert.equal(missionStatus(retro,retro.start)[0].xp,60);
 assert.equal(openExtraChest({...retro,xp:5099}).extra,0);
 assert.equal(openExtraChest({...retro,xp:5100}).stones,100);
 // Bấm sao đích: nâng thật một mạch, trừ tổng đá; thiếu đá / đích thấp hơn thì giữ nguyên.
 assert.equal(ascendCost(1,5),1500);
 assert.equal(ascendCost(3,3),0);
 assert.equal(ascendCost(4,2),0);
 let tap={...retro,stones:299};
 assert.equal(ascendTo(tap,'nghe',3),tap);
 tap={...retro,stones:300};
 tap=ascendTo(tap,'nghe',3);
 assert.equal(rank(tap,'nghe'),3);
 assert.equal(tap.stones,0);
 assert.equal(ascendTo(tap,'nghe',2),tap);
 assert.equal(ascendTo(tap,'nghe',3),tap);
 const rich={...tap,stones:9999};
 assert.equal(ascendTo(rich,'nghe',6),rich);
 // Tiến hoá rồi chọn lại hình dạng bậc trước thoải mái: không mất cấp, không tốn đá.
 assert.equal(formOf(tap,'nghe'),3);
 const back=chooseForm(tap,'nghe',1);
 assert.equal(formOf(back,'nghe'),1);
 assert.equal(rank(back,'nghe'),3);
 assert.equal(back.stones,tap.stones);
 assert.equal(formOf(chooseForm(back,'nghe',2),'nghe'),2);
 assert.equal(chooseForm(back,'nghe',4),back);
 assert.equal(chooseForm(back,'nghe',0),back);
 // Nâng tiếp từ dạng đang chọn thấp: lên cấp mới và hiển thị dạng mới.
 const up=ascendTo({...back,stones:400},'nghe',4);
 assert.equal(rank(up,'nghe'),4);
 assert.equal(formOf(up,'nghe'),4);
 assert.equal(up.stones,0);
 console.log('50 levels, daily/weekly missions, exclusive choice, 5 ranks, local save OK');
}finally{await server.close()}
