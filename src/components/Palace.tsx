import {useState,useRef} from 'react';
import {Canvas,useFrame} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Castle,Gem,PawPrint,Map,Flag,Swords,BookOpen,FlaskConical,ChevronRight,Check,Lock,Box} from 'lucide-react';
import {courts,HUE_COURT} from './Courts';
import {Companion} from './Nghe';
import {DongSon} from './DongSon';
import {ModelShowcaseModal} from './ModelShowcaseModal';
import {pets,savedPet,type PetId} from '../data/pets';
import {claim,ascend,readSeason,rank,gems,save,prizes,titles,title} from '../data/season';
import type {GameMode} from '../engine/types';
import './palace.css';
const tabs=['Sảnh chính','Linh thú','Sàn đấu','Battle Pass'];
const icons=[Castle,PawPrint,Map,Flag];
const modes = [
  ['waves','Đấu thường','Bạn và 5 đối thủ máy',Swords],
  ['story','Cốt truyện','Sơn Thủy Tranh Hùng · 12 vòng',BookOpen],
  ['sandbox','Thử chiêu','Tự xếp đội, thử trang bị',FlaskConical],
] as const;
const scenery=['Đào nở bên bến sông','Núi đá, mây và rừng tre','Thuyền chài và cờ hội','Tháp nỏ và thành đất','Đèn son bên điện thờ','Ngọ Môn lung linh về đêm','Sàn thử nghiệm · Cầu son và đầm sen'];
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
 const [page,go]=useState(0), [pet,select]=useState(savedPet),[season,set]=useState(readSeason);
 const [court,choose]=useState(()=>{const n=Number(localStorage.getItem('court')??HUE_COURT);return courts[n]?n:HUE_COURT});
 const [gallery,show]=useState(false);
 const level=rank(season,pet), count=gems(season), tier=Math.min(prizes.length,Math.floor(season.xp/100));
 const ready=tier-season.claimed.length;
 return <main className="palace">
  <header><nav>{tabs.map((label,i)=>{const Icon=icons[i];return <button key={i} aria-pressed={page===i} onClick={()=>go(i)}>
    <Icon size={18}/>{label}{i===3&&ready>0&&<em>{ready}</em>}</button>})}</nav>
    <button onClick={()=>show(true)}><Box size={18}/>Điện Thần Việt</button>
    <button onClick={()=>go(3)} title="Ngọc linh thú"><Gem size={17}/>{count}</button>
  </header>
  <div className="palace-wrap">
  {page!==3 && <div className="altar">
    <div className="pedestal"><DongSon/></div>
    {!gallery&&<Canvas camera={{position:[0,1,3.8],fov:36}} dpr={[1,1.5]} gl={{alpha:true,antialias:true}}>
      <Shrine pet={pet} level={level}/>
    </Canvas>}
    <button onClick={()=>go(1)} className="pet-title">{pets[pet].name}　{'★'.repeat(level)} <ChevronRight size={15}/></button>
  </div>}
  {page===0&&<section className="palace-home">
    <small>MÙA 01　◆　HUYỀN SỬ LẠC VIỆT</small>
    <h1>Truyền Thuyết<br/><b>Sơn Thủy</b></h1>
    <div className="palace-actions">{modes.map(([id,label,desc,Icon])=>
      <button key={id} onClick={()=>start(id)}><Icon size={26}/><span>{label}<i>{desc}</i></span><ChevronRight/></button>)}</div>
    <button onClick={()=>go(2)}><Map size={16}/>{courts[court].name} · Đổi sàn</button>
  </section>}
  {page===1&&<section className="palace-panel">
    <small>LINH THÚ　◆　{level} / 3</small><h2>{pets[pet].name}</h2>
    <div className="kennel">{(Object.keys(pets) as PetId[]).map(id=>
      <button key={id} aria-pressed={pet===id} onClick={()=>{select(id);localStorage.setItem('than-thu',id)}}>
       <img src={pets[id].portrait} alt=""/><span>{pets[id].name}<i>{'★'.repeat(rank(season,id))}</i></span>
      </button>)}</div>
    <p>{['Dáng nguyên bản','Hào quang ngọc bích','Hào quang vàng và tám tinh tú'][level-1]} · Chỉ thay đổi ngoại hình.</p>
    {level===3?<button onClick={()=>go(0)}>Đã đạt 3 sao · Về sảnh</button>:count>=level?
      <button className="claim" onClick={()=>set(save(ascend(readSeason(),pet)))}>Nâng lên {level+1}★ · {level} ngọc</button>:
      <button onClick={()=>go(3)}>Cần {level} ngọc để nâng cấp · Xem Battle Pass <ChevronRight size={15}/></button>}
  </section>}
  {page===2&&<section className="palace-panel">
    <small>CHỌN SÀN ĐẤU</small><h2>{courts[court].name}</h2>
    <div className="places">{courts.map((c,i)=><button key={i} aria-pressed={court===i}
      onClick={()=>{choose(i);localStorage.setItem('court',String(i))}}>
      <b style={{background:'linear-gradient(135deg,'+c.colors[0]+','+c.colors[3]+')',borderColor:c.colors[4]}}>⬡</b>
      <span>{c.name}<i>{scenery[i]}</i></span>{i===court&&<Check size={18}/>}</button>)}</div>
    <button className="claim" onClick={()=>go(0)}>Dùng sàn này</button>
  </section>}
  {page===3&&<section className="palace-panel season">
   <small>BATTLE PASS　◆　MÙA 01　·　MIỄN PHÍ</small><h2>Huyền sử Lạc Việt</h2>
   <p>Đấu thường và cốt truyện · Thắng vòng +30 XP, thua +20 XP. Không tính sân tập và lượt thua thủ lĩnh cuối truyện.</p>
   <div className="rewards">{prizes.map((n,i)=>{
    const done=season.claimed.includes(i+1);
    return <button key={i} className={!done&&tier>i?'claim':''} disabled={done||tier<=i}
      onClick={()=>set(save(claim(readSeason(),i+1)))}>
      <small>MỐC {i+1} · {100*(i+1)} XP</small>
      <span><Gem size={19}/> {n} ngọc</span><i>{titles[i+1]||'Ngọc linh thú'}</i>
      {done?<span><Check size={15}/> Đã nhận</span>:tier>i?'Nhận thưởng':<Lock size={15}/>}</button>})}</div>
   <button onClick={()=>go(1)}>Nâng cấp linh thú <ChevronRight size={15}/></button>
  </section>}
  </div>
  <footer><div><strong>{title(season)}</strong><i>{season.wins} thắng · {season.rounds} vòng · Lưu trên thiết bị</i></div>
    <button onClick={()=>go(3)}>Mốc {tier}/12　·　{season.xp} XP <progress max={100} value={tier===12?100:season.xp%100}/>{ready>0&&<em>{ready} quà</em>}</button>
  </footer>
  {gallery&&<ModelShowcaseModal open onClose={()=>show(false)}/>}
 </main>
}
