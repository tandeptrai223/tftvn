import type { PetId } from './pets';
export type Season = { xp:number; claimed:number[]; ranks:Partial<Record<PetId,number>>; wins:number; rounds:number };
export const key = 'son-thuy:season:1';
export const prizes = [1,2,2,2,2,3,2,2,3,2,3,3];
export const titles:Record<number,string> = {3:'Người giữ ngọc',6:'Sứ giả Lạc Việt',9:'Hộ thần Tản Viên',12:'Chủ nhân Sơn Thủy'};
export const rank = (s:Season,id:PetId) => s.ranks[id] ?? 1;
export function readSeason():Season {
  const fresh:Season = {xp:0,claimed:[],ranks:{},wins:0,rounds:0};
  try {
    const s = JSON.parse(localStorage.getItem(key) || 'null');
    if(s && Number.isSafeInteger(s.xp) && s.xp>=0 && Array.isArray(s.claimed) && s.ranks)
      return {...fresh,...s};
  } catch { return fresh; }
  return fresh;
}
export function gems(s:Season) {
  return prizes.reduce((a,n,i)=>a+(s.claimed.includes(i+1)?n:0),0) -
    Object.values(s.ranks).reduce<number>((a,r)=>a+(r===3?3:r===2?1:0),0);
}
export function claim(s:Season,n:number):Season {
  if (!Number.isInteger(n)||n<1||n>prizes.length||s.xp<n*100||s.claimed.includes(n)) return s;
  return {...s,claimed:[...s.claimed,n]};
}
export function ascend(s:Season,id:PetId):Season {
  const r=rank(s,id);
  if(r>=3||gems(s)<r) return s;
  return {...s,ranks:{...s.ranks,[id]:r+1}};
}
export function complete(s:Season, won:boolean):Season {
  return {...s,rounds:s.rounds+1,wins:s.wins+Number(won),xp:s.xp+(won?30:20)};
}
export function save(s:Season) { localStorage.setItem(key,JSON.stringify(s)); return s; }
export function title(s:Season) {
  return titles[Math.max(0,...s.claimed.filter(n=>titles[n]))] ?? 'Lữ khách';
}
