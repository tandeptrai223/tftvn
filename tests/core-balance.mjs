import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { HERO_LIST } = await server.ssrLoadModule('/src/data/heroes.ts');
  const { initCombatState, stepCombat } = await server.ssrLoadModule('/src/engine/combat.ts');
  const rand = Math.random;
  let seed = 44;
  Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  try {
    for (const id of [17,18,19]) {
      const wins = [0,0];
      for (let n=0; n<60; n++) {
        const team = () => [3,2,4,3,1,5,0,6].slice(0, [4,6,8][id-17]).map((col,i)=>({
          col, row: i===0 ? 4 : i<=2 ? 5 : 7, star: 2,
          heroId: HERO_LIST[Math.floor(Math.random()*30)].id,
        }));
        const ours = team().map(({heroId,star,row,col},i)=>({uid:'p'+i,heroId,star,location:{kind:'board',row,col}}));
        const theirs = team().map(u=>({...u,row:7-u.row}));
        const start = seed;
        for (const active of [0,1]) {
          seed = start;
          const s = initCombatState(ours,theirs,{player:active?[id]:[], enemy:[]});
          for(let t=0;t<1200&&!s.finished;t++) stepCombat(s,1/30);
          assert(s.units.every(u=>Number.isFinite(u.hp)&&Number.isFinite(u.mana)));
          wins[active]+=Number(s.winner==='player');
        }
      }
      console.log(id, wins);
    }
  } finally { Math.random=rand; }
} finally { await server.close(); }
