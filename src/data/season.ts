import type {PetId} from './pets';
import {tracks} from './festival';
export type Season = {
 xp:number; claimed:number[]; ranks:Partial<Record<PetId,number>>; courts:Record<number,number>;
 wins:number; rounds:number; essence:number; coins:number; start:number; day:number; week:number;
 daily:number; stages:number; weekly:boolean; ticket:boolean; choice?:PetId; extra:number;
 inventory:Record<string,number>; sides:string[]; underworld:boolean; legacy:boolean; bought:PetId[];
};
export const key='son-thuy:hoi-lang-v2';
const day=86400000;
export const rank=(s:Season,id:PetId)=>s.ranks[id]??1;
export const level=(s:Season)=>Math.min(50,Math.floor(s.xp/100));
export const passEssence=100;
export const maxForm=3;
export const cost=(r:number,arena=false)=>(arena?150:100)*2**(r-1);
export const gates:Partial<Record<PetId,number>>={coc:10,hac:30,ke:45,trau:45,lan:50};
export const courtGate:Record<number,number>={2:5,3:20,4:40,8:50};
export function unlocked(s:Season,id:PetId){
 if(id==='dua')return s.sides.length===2;
 if(id==='vang')return s.extra>=1||s.claimed.includes(50)&&s.ticket;
 if(id==='rua'||id==='banh')return s.bought.includes(id);
 const n=gates[id];
 return !n||(n===45?s.choice===id:s.claimed.includes(n));
}
export function openCourt(s:Season,i:number){
 if(i===9)return s.rounds>=12;
 if(i===10)return s.underworld;
 if(i===11)return s.extra>=1;
 return !courtGate[i]||s.claimed.includes(courtGate[i])||(s.legacy&&i<=4);
}
export function readSeason():Season{
 const fresh:Season={xp:0,claimed:[],ranks:{},courts:{},wins:0,rounds:0,essence:0,coins:1000,start:Date.now(),day:-1,week:-1,daily:0,stages:0,weekly:false,ticket:false,extra:0,inventory:{},sides:[],underworld:false,legacy:false,bought:[]};
 try{
  const raw=localStorage.getItem(key);
  if(raw){
    const {stones,...data}=JSON.parse(raw);
    if(data.essence!==undefined)return {...fresh,...data};
    // Preserve pre-evolution purchases, refund the retired tiers and credit past pass claims.
    const upgraded:Season={...fresh,...data,essence:(stones??0)+(data.claimed?.length??0)*passEssence};
    for(const arena of [false,true]){
      const ranks:Record<string,number>=arena?upgraded.courts:upgraded.ranks;
      for(const [id,r] of Object.entries(ranks)){
        for(let tier=maxForm;tier<Math.min(5,r);tier++)upgraded.essence+=cost(tier,arena);
        ranks[id]=Math.min(maxForm,r);
      }
    }
    return upgraded;
  }
  const old=JSON.parse(localStorage.getItem('son-thuy:season:1')||'null');
  if(old)return {...fresh,xp:old.xp,ranks:old.ranks??{},rounds:old.rounds,wins:old.wins,legacy:true,inventory:{'Ngọc mùa cũ':old.claimed?.length??0}};
 }catch{return fresh}
 return fresh;
}
export function save(s:Season){localStorage.setItem(key,JSON.stringify(s));return s}
export function complete(s:Season,won:boolean,traits=0,top=false,side='',ghost=false,now=Date.now()):Season{
 const d=Math.floor((now-s.start)/day),w=Math.floor(d/7);
 const next={...s,rounds:s.rounds+1,wins:s.wins+Number(won),day:d,week:w,daily:s.day===d?s.daily:0,weekly:s.week===w&&s.weekly,stages:s.week===w?s.stages+1:1,underworld:s.underworld||ghost};
 if(side&&!s.sides.includes(side))next.sides=[...s.sides,side];
 if(w>=8)return next;
 if(!(next.daily&1)){next.xp+=60;next.daily|=1}
 if(!(next.daily&2)&&traits>=2){next.xp+=40;next.daily|=2}
 if(!next.weekly&&(next.stages>=3||top)){next.weekly=true;next.xp+=150}
 return next;
}
export function claim(s:Season,n:number,choice?:PetId):Season{
 if(!Number.isInteger(n)||n<1||n>level(s)||s.claimed.includes(n))return s;
 if(n===45&&choice!=='ke'&&choice!=='trau')return s;
 const result={...s,essence:s.essence+passEssence,claimed:[...s.claimed,n],inventory:{...s.inventory}};
 if(n===45)result.choice=choice;
 for(const reward of tracks[n-1].slice(0,s.ticket?2:1)){
  for(const part of reward.split(' + ')){
   const name=part.replace(/ \(bản .*\)/,'');
   const amount=Number(name.match(/\d+/)?.[0]??1);
   if(name.endsWith('Tinh Hoa'))result.essence+=amount;
   else if(name.endsWith('Xu Hội Làng'))result.coins+=amount;
   else {const item=name.split(' ×')[0];result.inventory[item]=(result.inventory[item]??0)+amount}
  }
 }
 return result;
}
export function ascend(s:Season,id:PetId|number):Season{
 const arena=typeof id==='number';
 if(arena?(!Number.isInteger(id)||id<0||id>=12||!openCourt(s,id)):!unlocked(s,id))return s;
 const r=arena?s.courts[id]??1:rank(s,id);
 const price=cost(r,arena);
 if(r>=maxForm||s.essence<price)return s;
 return {...s,essence:s.essence-price,...(arena?{courts:{...s.courts,[id]:r+1}}:{ranks:{...s.ranks,[id]:r+1}})};
}
export function title(s:Season){return s.claimed.includes(50)&&s.ticket?'Truyền Thuyết Sơn Thủy':'Lữ khách'}
