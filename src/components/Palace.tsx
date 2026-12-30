import {useState,useRef,useEffect} from 'react';
import {unlockAudio,setLobbyMusic,playSfx,playVoice} from '../engine/sound';
import {Canvas,useFrame} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Castle,Gem,PawPrint,Map,Flag,Swords,BookOpen,FlaskConical,ChevronRight,Check,Lock,Box} from 'lucide-react';
import {courts} from './Courts';
import {CourtGradePreview,courtGradeInfo} from './CourtUpgrade';
import {ArenaCourtPreview} from './ArenaScene';
import * as THREE from 'three';
import {Companion,maturityFor,maturityOf} from './Nghe';
import {DongSon} from './DongSon';
import {ModelShowcaseModal} from './ModelShowcaseModal';
import {pets,savedPet,type PetId} from '../data/pets';
import {tracks,guides} from '../data/festival';
import {claim,claimable,ascend,ascendTo,ascendCost,chooseForm,formOf,buyPet,enableTicket,openExtraChest,extraChestCost,missionStatus,petRequirement,courtRequirement,rewardLabel,xpIntoLevel,xpToNextLevel,readSeason,rank,level as passLevel,cost,save,unlocked,openCourt,title} from '../data/season';
import {practiceTarget,questSummary} from '../data/quest';
import type {GameMode} from '../engine/types';
import './palace.css';
const tabs=['Sảnh Hội Làng','Linh thú','Sàn đấu','Battle Pass','Đội hình'];
const icons=[Castle,PawPrint,Map,Flag,BookOpen];
const modes = [
  ['waves','Đấu thường','Bạn và 5 đối thủ máy',Swords],
  ['story','Cốt truyện','Sơn Thủy Tranh Hùng · 12 vòng',BookOpen],
  ['sandbox','Thử chiêu','Tự xếp đội, thử trang bị · không tính XP',FlaskConical],
] as const;
const scenery=['Đào nở bên bến sông','Núi đá, mây và rừng tre','Thuyền chài và cờ hội','Tháp nỏ và thành đất','Đèn son bên điện thờ','Ngọ Môn lung linh về đêm','Sàn thử nghiệm · Cầu son và đầm sen','Cây đa, mái đình và trống đồng','Núi và thác mây','Sắc xuân ngày hội','Sông trăng và đèn hoa đăng','Cột đá và mây cuộn'];
function Shrine({pet,level}:{pet:PetId;level:number}) {
 const demo=useRef({time:0,step:0});
 useFrame((_,dt)=>{demo.current.step=Math.min(.08,dt);demo.current.time=(demo.current.time+demo.current.step)%8},-1);
 return <>
  <hemisphereLight args={['#fff8e8','#ab9291',1.9]}/>
  <directionalLight position={[3,5,4]} intensity={2.3}/>
  <directionalLight position={[-4,3,-3]} color="#ffdb8c" intensity={3}/>
  <group scale={(['cao','ly','phuong','lac'].includes(pet)?.58:.7)/Math.pow(maturityFor(pet,level).overall,.45)} position={[0,-.68,0]} rotation={[0,-.3,0]}>
   <Companion key={pet} pet={pet} level={level} prize={null} portrait demo={demo.current}/>
  </group>
  <OrbitControls enablePan={false} enableZoom={false} target={[0,.05,0]} minPolarAngle={1.14} maxPolarAngle={1.48}/>
 </>;
}
function CourtShrine({court,grade}:{court:number;grade:number}) {
 // Sàn thật lấy từ game ra: ArenaCourtPreview là đúng ArenaBoard + CourtWorld
 // trong trận (decor riêng của sàn, cảnh quan cộng dồn, đèn/biển/trời), không
 // phải mô hình thu nhỏ dựng riêng. Bấm cấp 1-5 đổi grade của scene thật này.
 return <>
  <ArenaCourtPreview courtId={court} grade={grade}/>
  <OrbitControls enablePan={false} enableZoom minDistance={12} maxDistance={30} target={[0,.1,-.6]} minPolarAngle={.52} maxPolarAngle={1.2} minAzimuthAngle={-.45} maxAzimuthAngle={.45}/>
 </>;
}
export function Palace({start}:{start:(mode:GameMode)=>void}) {
 useEffect(()=>{
  const gestures=['pointerdown','keydown','touchend'];
  for(const e of gestures)window.addEventListener(e,unlockAudio,true);
  const click=(e:Event)=>{if((e.target as HTMLElement).closest('button'))playSfx('click')};
  window.addEventListener('pointerdown',click,true);
  setLobbyMusic(true);
  playVoice('welcome','welcome');
  return()=>{for(const e of gestures)window.removeEventListener(e,unlockAudio,true);window.removeEventListener('pointerdown',click,true);setLobbyMusic(false)};
 },[]);
 const [page,go]=useState(0), [pet,select]=useState(savedPet),[season,set]=useState(readSeason);
 const [court,choose]=useState(()=>{const n=Number(localStorage.getItem('court')??7);return courts[n]&&openCourt(season,n)?n:7});
 const [gallery,show]=useState(false); const [notice,setNotice]=useState('');
 const level=rank(season,pet), form=formOf(season,pet), count=season.stones, tier=passLevel(season);
 const dayIndex=Math.floor((Date.now()-season.start)/86400000);
 const grade=season.courts[court]??1;
 const [previewGrade,setPreviewGrade]=useState(grade);
 useEffect(()=>{setPreviewGrade(grade)},[court,grade]);
 const [pending,confirm]=useState<GameMode>();
 const ready=claimable(season).length, missions=missionStatus(season), firstStage=questSummary(1,null);
 const tapStar=(g:number)=>{
  if(g<=level){set(save(chooseForm(readSeason(),pet,g)));setNotice(`Đang hiển thị dạng ${g}★ ${maturityOf(g).name} · đã tiến hoá ${level}★, chọn lại thoải mái không tốn đá`);return}
  const fresh=readSeason(), price=ascendCost(rank(fresh,pet),g);
  if(fresh.stones<price){setNotice(`Thiếu ${price-fresh.stones} Linh Thạch để nâng ${g}★ ${maturityOf(g).name} (cần ${price}, đang có ${fresh.stones})`);return}
  set(save(ascendTo(fresh,pet,g)));
  setNotice(`Đã nâng ${pets[pet].name} lên ${g}★ ${maturityOf(g).name} · -${price} Linh Thạch`);
 };
 return <main className="palace">
  <header><nav>{tabs.map((label,i)=>{const Icon=icons[i];return <button key={i} aria-pressed={page===i} onClick={()=>go(i)}>
    <Icon size={18}/>{label}{i===3&&ready>0&&<em>{ready}</em>}</button>})}</nav>
    <button onClick={()=>show(true)}><Box size={18}/>Điện Thần Việt</button>
    <button onClick={()=>go(3)} title="Linh Thạch"><Gem size={17}/>{count}</button>
  </header>
  <div className="palace-wrap">
  {page<3 && <div className="altar">
    {page!==2&&<div className="pedestal"><DongSon/></div>}
    {!gallery&&<Canvas key={page===2?'court':'pet'} shadows={page===2} camera={page===2?{position:[0,12.5,21.5],fov:42,near:.5,far:85}:{position:[0,.85,5.6],fov:34}} dpr={[1,1.5]} gl={page===2?{antialias:false,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.1}:{alpha:true,antialias:true}}>
      {page===2?<CourtShrine court={court} grade={previewGrade}/>:<Shrine pet={pet} level={form}/>}
    </Canvas>}
    {page===2?<>
      <div className="evo-preview" role="group" aria-label="Chọn cấp sàn để xem sàn thật trong game">
        {[1,2,3,4,5].map(g=><button key={g} aria-pressed={previewGrade===g} className={g>grade?'evo-up':g<grade?'evo-done':''}
          title={`Xem sàn cấp ${g}: ${courtGradeInfo[g-1].name}`} onClick={()=>setPreviewGrade(g)}><span className="evo-long">{g} · {courtGradeInfo[g-1].name}</span><span className="evo-short">Cấp {g}</span></button>)}
      </div>
      <button onClick={()=>go(2)} className="pet-title">{courts[court].name} · Cấp {previewGrade}/5{previewGrade===grade?' · đang dùng':' · xem trước'}</button>
    </>:<>
    <div className="evo-preview" role="group" aria-label="Bấm số sao: bậc đã mở để chọn hình dạng, bậc chưa đạt để nâng cấp">
      {[1,2,3,4,5].map(g=><button key={g} aria-pressed={form===g} className={g>level?'evo-up':form===g?'evo-on':'evo-done'}
        title={g>level?`Chưa mở khoá · nâng lên ${g}★ ${maturityOf(g).name} · ${ascendCost(level,g)} Linh Thạch`:form===g?`Đang hiển thị dạng ${g}★ ${maturityOf(g).name} (đã tiến hoá ${level}★)`:`Đã mở khoá · bấm để hiển thị dạng ${g}★ ${maturityOf(g).name}, không tốn đá`}
        onClick={()=>tapStar(g)}><span className="evo-long">{g}★ {maturityOf(g).name}{g>level?` · ${ascendCost(level,g)}💎`:form===g?' · đang chọn':' ✓'}</span><span className="evo-short">{g}★{g>level?` ${ascendCost(level,g)}`:form===g?' •':' ✓'}</span></button>)}
    </div>
    {notice&&<div className="evo-notice" role="status" aria-live="polite">{notice}</div>}
    <button onClick={()=>go(1)} className="pet-title">{pets[pet].name} · dạng {maturityOf(form).name}　{'★'.repeat(form)}{form<level?` (đã tiến hoá ${level}★)`:''} <ChevronRight size={15}/></button>
    </>}
  </div>}
  {page===0&&<section className="palace-home">
    <small>MÙA 01　◆　SƠN THỦY TRANH HÙNG</small>
    <h1>Truyền Thuyết<br/><b>Sơn Thủy</b></h1>
    <div className="palace-actions">{modes.map(([id,label,desc,Icon])=>
      <button key={id} onClick={()=>confirm(id)}><Icon size={26}/><span>{label}<i>{desc}</i></span><ChevronRight/></button>)}</div>
    <button onClick={()=>go(2)}><Map size={16}/>{courts[court].name} · Đổi sàn</button>
  </section>}
  {pending&&<div className="exit-lobby"><section><h2>{modes.find(m=>m[0]===pending)?.[1]}</h2>
    <p>{pets[pet].name} · Dạng {form}★ (đã tiến hoá {level}★)　◆　{courts[court].name} · Cấp {grade}</p>
    <p>{pending==='waves'?'Bạn và 5 đối thủ máy cùng tranh một bể tướng.':pending==='story'?`Ải 1: ${firstStage.name} · ${firstStage.enemyCount} địch (${firstStage.enemyStars} sao) · rơi ${firstStage.loot.join(', ')}. Linh thú và sàn đấu chỉ thay đổi ngoại hình.`:`${practiceTarget.note} Linh thú và sàn đấu chỉ thay đổi ngoại hình, trận thử không tính XP Battle Pass.`}</p>
    <div className="passActions"><button onClick={()=>confirm(undefined)}>Quay lại</button><button className="claim" onClick={()=>{save(season);start(pending)}}>Vào trận</button></div>
  </section></div>}
  {page===1&&<section className="palace-panel">
    <small>LINH THÚ　◆　ĐÃ TIẾN HOÁ {level}★ · ĐANG HIỂN THỊ DẠNG {form}★ {maturityOf(form).name.toUpperCase()}</small><h2>{pets[pet].name}</h2>
    <div className="kennel">{(Object.keys(pets) as PetId[]).map(id=>{const req=petRequirement(season,id);return (
      <button key={id} disabled={!req.unlocked} aria-pressed={pet===id} title={req.label+' · '+req.progress} onClick={()=>{select(id);setNotice('');localStorage.setItem('than-thu',id)}}>
       <img src={pets[id].portrait} alt=""/><span>{pets[id].name}<i>{req.unlocked?'★'.repeat(rank(season,id)):req.label+' · '+req.progress}</i></span>
      </button>)})}</div>
    <p>{pets[pet].note} · {count} Linh Thạch · {season.coins} xu</p>
    <div className="passActions">
    {level===5?<button onClick={()=>go(0)}>Đã đạt 5 sao</button>:count>=cost(level)?
      <button className="claim" onClick={()=>set(save(ascend(readSeason(),pet)))}>Nâng {level+1}★ · {cost(level)} Linh Thạch</button>:
      <button onClick={()=>go(3)}>Thiếu {cost(level)-count} Linh Thạch để nâng {level+1}★ · Xem Battle Pass</button>}
    {(['banh'] as PetId[]).filter(id=>!unlocked(season,id)).map(id=>{const req=petRequirement(season,id);return <button key={id} disabled={season.coins<500}
     onClick={()=>set(save(buyPet(readSeason(),id)))}>{pets[id].name} · {req.label} ({req.progress})</button>})}
    </div>
  </section>}
  {page===2&&<section className="palace-panel">
    <small>KHO SÀN ĐẤU · CẤP {grade}/5</small><h2>{courts[court].name}</h2>
    <div className="places">{courts.map((c,i)=>{const req=courtRequirement(season,i);return <button key={i} disabled={!req.unlocked} aria-pressed={court===i} title={req.label+' · '+req.progress}
      onClick={()=>{choose(i);localStorage.setItem('court',String(i))}}>
      <b style={{background:'linear-gradient(135deg,'+c.colors[0]+','+c.colors[3]+')',borderColor:c.colors[4]}}>⬡</b>
      <span>{c.name}<i>{req.unlocked?scenery[i]+' · '+req.progress:req.label+' · '+req.progress}</i></span>{i===court&&<Check size={18}/>}</button>})}</div>
    <CourtGradePreview key={court+'-'+grade} colors={courts[court].colors} grade={grade} preview={previewGrade} onPreview={setPreviewGrade} hideStage/>
    <div className="court-preview">
      <p className="court-preview-note">{grade<5?'Nâng cấp tốn '+cost(grade,true)+' Linh Thạch · chỉ thay đổi ngoại hình sàn, không tăng sức mạnh.':'Sàn đã đạt cấp tối đa 5/5.'}</p>
    </div>
    <div className="passActions"><button className="claim" onClick={()=>go(0)}>Dùng sàn này</button>
    {grade<5&&<button disabled={count<cost(grade,true)} onClick={()=>set(save(ascend(readSeason(),court)))}>Nâng sàn lên cấp {grade+1} · {cost(grade,true)} Linh Thạch{count<cost(grade,true)?` (thiếu ${cost(grade,true)-count})`:''}</button>}</div>
  </section>}
  {page===3&&<section className="palace-panel season">
    <small>BATTLE PASS　◆　MÙA 01　·　8 TUẦN</small><h2>Sơn Thủy Tranh Hùng</h2>
    {missions.map(m=><p key={m.id}>{m.done?'✓':'○'} {m.period} · {m.label} · +{m.xp} XP · {m.progress}</p>)}
    <p>Cấp {tier}/50 · {season.xp} XP{tier<50?` · còn ${xpToNextLevel(season)} XP tới cấp ${tier+1}`:' · đã đạt cấp tối đa'} · {Math.max(0,56-dayIndex)} ngày còn lại · {season.stones.toLocaleString('vi-VN')} 💎 Linh Thạch (full test) · {season.coins} Xu Hội Làng</p>
    <div className="passActions">
      <button disabled={!ready} onClick={()=>set(save(claimable(readSeason()).reduce((s,n)=>claim(s,n),readSeason())))}>Nhận tất cả phần sẵn sàng ({ready})</button>
      <button disabled={season.ticket} onClick={()=>set(save(enableTicket(readSeason())))}>{season.ticket?'Vé Sơn Thủy đang bật · nhận bù được các cấp đã nhận trước':'Bật Vé Sơn Thủy · mở hàng thưởng thứ hai và nhận bù cấp cũ'}</button>
      <button disabled={season.xp<extraChestCost(season)} onClick={()=>set(save(openExtraChest(readSeason())))}>Rương sau cấp 50 · cần {extraChestCost(season)} XP · nhận 100 Linh Thạch{season.xp<extraChestCost(season)?` (thiếu ${extraChestCost(season)-season.xp} XP)`:''}</button>
    </div>
    {tier>=45&&!season.choice&&<div className="passActions">Chọn quà cấp 45
      {(['ke','trau'] as PetId[]).map(id=><button key={id} onClick={()=>set(save(claim(season,45,id)))}>{pets[id].name}</button>)}</div>}
    <div className="rewards">{tracks.map(([free,premium],i)=>{
      const done=season.claimed.includes(i+1), premiumDone=season.premiumClaimed.includes(i+1);
      const premiumPending=done&&season.ticket&&!premiumDone;
      const actionable=tier>i&&(!done?i!==44:premiumPending);
      return <button key={i} className={actionable?'claim':''} disabled={!actionable}
       onClick={()=>set(save(claim(readSeason(),i+1)))}>
       <small>CẤP {i+1} · {100*(i+1)} XP</small>
       <span>{rewardLabel(free)}</span><i>Vé Sơn Thủy · {rewardLabel(premium)}</i>
       {done&&premiumDone?<span><Check size={15}/> Đã nhận cả hai hàng</span>:premiumPending?'Nhận bù hàng Vé Sơn Thủy':done?<span><Check size={15}/> Đã nhận hàng thường · cần Vé để nhận hàng thứ hai</span>:tier>i?i===44?'Chọn quà cấp 45 ở trên':'Nhận thưởng':<span><Lock size={15}/> Còn {100*(i+1)-season.xp} XP</span>}</button>})}</div>
    <details><summary>Kho quà sưu tầm</summary>{Object.keys(season.inventory).length?Object.entries(season.inventory).map(([k,v])=><p key={k}>{k} × {v}</p>):<p>Chưa có vật phẩm sưu tầm. Linh Thạch và Xu Hội Làng được cộng thẳng vào số dư ở trên.</p>}</details>
  </section>}
  {page===4&&<section className="palace-panel season"><small>ĐỘI HÌNH　◆　61 TƯỚNG</small><h2>10 hướng chơi</h2>
    <div className="lineups">{guides.map(g=><details key={g.slice(0,4)}>
     <summary>{g.split('\n')[0]}</summary><p style={{whiteSpace:'pre-line'}}>{g.slice(g.indexOf('\n'))}</p>
    </details>)}</div>
    <button onClick={()=>show(true)}>Xem tướng 3D <ChevronRight size={16}/></button></section>}
  </div>
  <footer><div><strong>{title(season)}</strong><i>{season.wins} thắng · {season.rounds} vòng · Lưu trên thiết bị</i></div>
    <button onClick={()=>go(3)}>Mốc {tier}/50　·　{season.xp} XP{tier<50?` · còn ${xpToNextLevel(season)} XP`:''} <progress max={100} value={xpIntoLevel(season)}/>{ready>0&&<em>{ready} quà</em>}</button>
  </footer>
  {gallery&&<ModelShowcaseModal open onClose={()=>show(false)}/>}
 </main>
}
