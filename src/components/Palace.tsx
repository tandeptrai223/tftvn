import {CourtStudy} from './ArenaScene';
import {courtTitle} from './CourtEvolution';
import {regalia} from './Ascension';
import {useState,useRef} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Castle,Gem,PawPrint,Map,Flag,Swords,BookOpen,FlaskConical,ChevronRight,Check,Lock,Box} from 'lucide-react';
import {courts} from './Courts';
import {Companion} from './Nghe';
import {DongSon} from './DongSon';
import {ModelShowcaseModal} from './ModelShowcaseModal';
import {pets,savedPet,type PetId} from '../data/pets';
import {tracks,guides} from '../data/festival';
import {passEssence,maxForm,claim,ascend,readSeason,rank,level as passLevel,cost,save,gates,unlocked,openCourt,courtGate,title} from '../data/season';
import type {GameMode} from '../engine/types';
import './palace.css';
const tabs=['Sảnh Hội Làng','Linh thú','Sàn đấu','Battle Pass','Đội hình'];
const icons=[Castle,PawPrint,Map,Flag,BookOpen];
const modes = [
  ['waves','Đấu thường','Bạn và 5 đối thủ máy',Swords],
  ['story','Cốt truyện','Sơn Thủy Tranh Hùng · 12 vòng',BookOpen],
  ['sandbox','Thử chiêu','Tự xếp đội, thử trang bị',FlaskConical],
] as const;
const scenery=['Đào nở bên bến sông','Núi đá, mây và rừng tre','Thuyền chài và cờ hội','Tháp nỏ và thành đất','Đèn son bên điện thờ','Ngọ Môn lung linh về đêm','Sàn thử nghiệm · Cầu son và đầm sen','Cây đa, mái đình và trống đồng','Núi và thác mây','Sắc xuân ngày hội','Sông trăng và đèn hoa đăng','Cột đá và mây cuộn'];
function Shrine({pet,level}:{pet:PetId;level:number}) {
 const demo=useRef({time:0,step:0});
 useFrame((_,dt)=>{demo.current.step=Math.min(.08,dt);demo.current.time=(demo.current.time+demo.current.step)%8},-1);
 return <>
  <hemisphereLight args={['#fff8e8','#ab9291',1.9]}/>
  <directionalLight position={[3,5,4]} intensity={2.3}/>
  <directionalLight position={[-4,3,-3]} color="#ffdb8c" intensity={3}/>
  <group scale={(['cao','ly','phuong','lac'].includes(pet)?.78:.96)*(1-.036*(level-1))} position={[0,-.82,0]} rotation={[0,-.42,0]}>
   <Companion key={pet} pet={pet} level={level} prize={null} portrait demo={demo.current}/>
  </group>
  <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={1.14} maxPolarAngle={1.48}/>
 </>;
}
export function Palace({start}:{start:(mode:GameMode)=>void}) {
 const [preview,inspect]=useState<number>();
 const [page,navigate]=useState(0), [pet,select]=useState(savedPet),[season,set]=useState(readSeason);
 const [court,choose]=useState(()=>{const n=Number(localStorage.getItem('court')??7);return courts[n]&&openCourt(season,n)?n:7});
 function go(i:number){inspect(undefined);navigate(i)}
 const [gallery,show]=useState(false);
 const level=rank(season,pet), count=season.essence, tier=passLevel(season);
 const dayIndex=Math.floor((Date.now()-season.start)/86400000),daily=season.day===dayIndex?season.daily:0,weekly=season.week===Math.floor(dayIndex/7)&&season.weekly;
 const grade=season.courts[court]??1;
 const arena=page===2, owned=arena?grade:level, visible=preview??owned;
 const price=cost(owned,arena);
 const labels=arena?['Nguyên bản','Đăng hội',courtTitle(court)]:['Nguyên bản','Linh giáp',regalia[pet][3]];
 const upgrade=owned===maxForm?<span className="mastered"><Check size={16}/>Đã đạt dạng 3</span>:
   count<price?<button onClick={()=>go(3)}>Thiếu {price-count} Tinh Hoa · Mở Battle Pass</button>:
   <button className="claim" onClick={()=>{
     set(save(ascend(readSeason(),arena?court:pet)));inspect(undefined)
   }}>Tiến hóa dạng {owned+1} · {price} Tinh Hoa</button>;
 const [pending,confirm]=useState<GameMode>();
 const ready=tier-season.claimed.length;
 return <main className="palace">
  <header><nav>{tabs.map((label,i)=>{const Icon=icons[i];return <button key={i} aria-pressed={page===i} onClick={()=>go(i)}>
    <Icon size={18}/>{label}{i===3&&ready>0&&<em>{ready}</em>}</button>})}</nav>
    <button onClick={()=>show(true)}><Box size={18}/>Điện Thần Việt</button>
    <button onClick={()=>go(3)} title="Tinh Hoa"><Gem size={17}/>{count} Tinh Hoa</button>
  </header>
  <div className="palace-wrap">
  {page<3 && <div className={page===0?"altar":"altar study"}>
    {!arena&&<div className="pedestal"><DongSon/></div>}
    {!gallery&&<Canvas camera={{position:[0,1,3.8],fov:36}} dpr={[1,1.5]} gl={{alpha:true,antialias:true}}>
      {arena?<CourtStudy id={court} grade={visible}/>:<Shrine pet={pet} level={visible}/>}
    </Canvas>}
    {page>0?<div className="form-view">
      <small>{visible>owned?'XEM THỬ':visible===owned?'ĐANG DÙNG':'ĐÃ MỞ'} · DẠNG {visible}</small>
      <strong>{labels[visible-1]}</strong>
      <div>{labels.map((name,i)=><button key={name} aria-label={'Xem dạng '+(i+1)} aria-pressed={visible===i+1}
        onClick={()=>inspect(i+1)}>{i+1}{i>=owned?<Lock size={12}/>:<Check size={13}/>}</button>)}</div>
    </div>:<button onClick={()=>go(1)} className="pet-title">{pets[pet].name}　{'★'.repeat(level)} <ChevronRight size={15}/></button>}
  </div>}
  {page===0&&<section className="palace-home">
    <small>MÙA 01　◆　SƠN THỦY TRANH HÙNG</small>
    <h1>Truyền Thuyết<br/><b>Sơn Thủy</b></h1>
    <div className="palace-actions">{modes.map(([id,label,desc,Icon])=>
      <button key={id} onClick={()=>confirm(id)}><Icon size={26}/><span>{label}<i>{desc}</i></span><ChevronRight/></button>)}</div>
    {document.querySelector('meta[name="duel-server"]')&&<button onClick={()=>{location.hash="duel";location.reload()}}>⚔　Đấu đôi 1v1</button>}
    <button onClick={()=>go(2)}><Map size={16}/>{courts[court].name} · Đổi sàn</button>
  </section>}
  {pending&&<div className="exit-lobby"><section><h2>{modes.find(m=>m[0]===pending)?.[1]}</h2>
    <p>{pets[pet].name} · Dạng {level}　◆　{courts[court].name} · Dạng {grade}</p>
    <p>{pending==='waves'?'Bạn và 5 đối thủ máy cùng tranh một bể tướng.':'Linh thú và sàn đấu chỉ thay đổi ngoại hình.'}</p>
    <div className="passActions"><button onClick={()=>confirm(undefined)}>Quay lại</button><button className="claim" onClick={()=>{save(season);start(pending)}}>Vào trận</button></div>
  </section></div>}
  {page===1&&<section className="palace-panel">
    <small>LINH THÚ　◆　DẠNG {level} / 3</small><h2>{pets[pet].name}</h2>
    <div className="kennel">{(Object.keys(pets) as PetId[]).map(id=>
      <button key={id} disabled={!unlocked(season,id)} aria-pressed={pet===id} onClick={()=>{inspect(undefined);select(id);localStorage.setItem('than-thu',id)}}>
       <img src={pets[id].portrait} alt=""/><span>{pets[id].name}<i>{unlocked(season,id)?'★'.repeat(rank(season,id)):gates[id]?'Pass '+gates[id]:id==='dua'?'Thắng cả hai phe':id==='vang'?'Rương mùa':'Cửa hàng xu'}</i></span>
      </button>)}</div>
    <p>{pets[pet].note} · {count} Tinh Hoa · {season.coins} xu</p>
    <div className="passActions">
    {upgrade}
    {(['banh','rua'] as PetId[]).filter(id=>!unlocked(season,id)).map(id=><button key={id} disabled={season.coins<500}
     onClick={()=>set(save({...season,coins:season.coins-500,bought:[...season.bought,id]}))}>{pets[id].name} · 500 xu</button>)}
    </div>
  </section>}
  {page===2&&<section className="palace-panel">
    <small>KHO SÀN ĐẤU · DẠNG {grade}/3</small><h2>{courts[court].name}</h2>
    <div className="places">{courts.map((c,i)=><button key={i} disabled={!openCourt(season,i)} aria-pressed={court===i}
      onClick={()=>{inspect(undefined);choose(i);localStorage.setItem('court',String(i))}}>
      <b style={{background:'linear-gradient(135deg,'+c.colors[0]+','+c.colors[3]+')',borderColor:c.colors[4]}}>⬡</b>
      <span>{c.name}<i>{openCourt(season,i)?'★'.repeat(season.courts[i]??1)+' · '+scenery[i]:courtGate[i]?'Battle Pass cấp '+courtGate[i]:i===9?'Chơi 12 vòng':i===10?'Kích Âm Phủ':'Rương sau cấp 50'}</i></span>{i===court&&<Check size={18}/>}</button>)}</div>
    <div className="passActions"><button onClick={()=>go(0)}>Dùng sàn này</button>
    {upgrade}</div>
  </section>}
  {page===3&&<section className="palace-panel season">
    <small>BATTLE PASS　◆　MÙA 01　·　8 TUẦN</small><h2>Sơn Thủy Tranh Hùng</h2>
    <p>Ngày · Chơi một vòng +60 {daily&1?'✓':''}　 Kích 2 tộc hệ +40 {daily&2?'✓':''}　 Tuần · Top 3 hoặc qua 3 vòng +150 {weekly?'✓':''}</p>
    <p>Mỗi cấp nhận {passEssence} Tinh Hoa miễn phí để tiến hóa linh thú và sàn đấu.</p>
    <p>100 XP mỗi cấp · {Math.max(0,56-dayIndex)} ngày còn lại · {season.essence} Tinh Hoa · {season.coins} Xu Hội Làng</p>
    <div className="passActions">
      <button disabled={!ready} onClick={()=>set(save(tracks.reduce((s,_,i)=>claim(s,i+1),readSeason())))}>Nhận tất cả ({ready})</button>
      <button disabled={season.ticket} onClick={()=>set(save({...season,ticket:true}))}>{season.ticket?'Đã bật Vé Sơn Thủy':'Bật Vé thử miễn phí'}</button>
      <button disabled={season.xp<5100+100*season.extra} onClick={()=>set(save({...season,extra:season.extra+1,essence:count+100}))}>Rương +100 Tinh Hoa · {5100+100*season.extra} XP</button>
    </div>
    {tier>=45&&!season.choice&&<div className="passActions">Chọn quà cấp 45
      {(['ke','trau'] as PetId[]).map(id=><button key={id} onClick={()=>set(save(claim(season,45,id)))}>{pets[id].name}</button>)}</div>}
    <div className="rewards">{tracks.map(([free,premium],i)=>{
      const done=season.claimed.includes(i+1);
      return <button key={i} className={!done&&tier>i?'claim':''} disabled={done||tier<=i||i===44}
       onClick={()=>set(save(claim(readSeason(),i+1)))}>
       <small>CẤP {i+1} · {100*(i+1)} XP</small>
       <span className="essence"><Gem size={15}/>{passEssence} Tinh Hoa</span><span>{free}</span><i>Vé Sơn Thủy · {premium}</i>
       {done?<span><Check size={15}/> Đã nhận</span>:tier>i?i===44?'Chọn quà ở trên':'Nhận thưởng':<Lock size={15}/>}</button>})}</div>
    <details><summary>Kho quà sưu tầm</summary>{Object.entries(season.inventory).map(([k,v])=><p key={k}>{k} × {v}</p>)}</details>
  </section>}
  {page===4&&<section className="palace-panel season"><small>ĐỘI HÌNH　◆　60 TƯỚNG</small><h2>10 hướng chơi</h2>
    <div className="lineups">{guides.map(g=><details key={g.slice(0,4)}>
     <summary>{g.split('\n')[0]}</summary><p style={{whiteSpace:'pre-line'}}>{g.slice(g.indexOf('\n'))}</p>
    </details>)}</div>
    <button onClick={()=>show(true)}>Xem tướng 3D <ChevronRight size={16}/></button></section>}
  </div>
  <footer><div><strong>{title(season)}</strong><i>{season.wins} thắng · {season.rounds} vòng · Lưu trên thiết bị</i></div>
    <button onClick={()=>go(3)}>Mốc {tier}/50　·　{season.xp} XP <progress max={100} value={tier===50?100:season.xp%100}/>{ready>0&&<em>{ready} quà</em>}</button>
  </footer>
  {gallery&&<ModelShowcaseModal open onClose={()=>show(false)}/>}
 </main>
}
