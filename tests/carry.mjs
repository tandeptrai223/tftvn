import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { initCombatState, stepCombat } = await server.ssrLoadModule('/src/engine/combat.ts');
  const { augments } = await server.ssrLoadModule('/src/data/augments.ts');
  const { HERO_LIST } = await server.ssrLoadModule('/src/data/heroes.ts');
  const { createInitialPool } = await server.ssrLoadModule('/src/engine/economy.ts');
  const { newDraft } = await server.ssrLoadModule('/src/components/Festival.tsx');
  const { wear } = await server.ssrLoadModule('/src/data/quest.ts');
  const original = Math.random;
  let seed = 793;
  Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const pool = createInitialPool();
  const make = (heroId, star, i) => ({
    uid: 'p' + i, heroId, star,
    location: {kind:'board', row: i < 3 ? 4 : 7, col: [3,1,5,2,4,0,6,3][i]},
  });
  try {
    for (const {hero,id} of augments.filter(a => a.hero)) {
      const pair = [make(hero,1,0), make(hero,3,1)];
      const s = initCombatState(pair, [], {player:[id],enemy:[]});
      assert.deepEqual(s.units.map(u => u.carryCore),[undefined,id]);
      assert.equal(newDraft(pair,pool,[0]).choices[0].id,id);
      assert(!newDraft([],pool,[0]).choices.some(a=>a.hero));
      assert(!newDraft(pair,pool,[]).choices.some(a=>a.hero));
      for (const enabled of [true, false]) {
        const b = initCombatState([make(hero, 2, 0)],
          [{heroId:'kim_quy',row:3,col:3,star:3}],
          {player:enabled ? [id] : [], enemy:[]});
        b.units[0].mana = b.units[0].maxMana;
        b.units[0].shots = 2;
        let found = false;
        for (let i=0; i<100 && !b.finished; i++) {
          stepCombat(b,1/30);
          found ||= b.vfx.some(v => v.kind === 'carry' && v.hero === hero &&
            Number.isFinite(v.x2) && Number.isFinite(v.z2));
        }
        assert.equal(found,enabled,hero);
      }
      for (const star of [1,2,3]) {
        const size = star === 3 ? 8 : 5;
        const index = hero === 'thach_sanh' ? 0 : 3;
        const results = [0,1].map(()=>({wins:0, damage:0, lead:0}));
        for (let n=0;n<50;n++) {
          seed = 793 + n * 127 + star * 50000;
          const team = () => {
            const choices = HERO_LIST.filter(h=>h.id!==hero && (star===3 || h.cost<=3));
            return Array.from({length:size},(_,i)=>{
              const h = choices.splice(Math.floor(Math.random()*choices.length),1)[0];
              return make(h.id,star===3?2:1,i);
            });
          };
          const roster = team();
          roster[index] = make(hero,star,index);
          const enemy = team().map(({heroId,star,location})=>({heroId,star,row:7-location.row,col:location.col}));
          const start = seed;
          for (const active of [0,1]) {
            seed = start;
            const b = initCombatState(roster,enemy,{player:active?[id]:[],enemy:[]});
            if (star === 3 && !process.env.NO_ITEMS) {
              const items = hero === 'tam' ? [12,0,6] : hero === 'mai_an_tiem' ? [12,0,1] : [1,0,6];
              for (const item of items) wear(b.units[index],item);
              for (const item of [1,0,6]) wear(b.units[size+3],item);
            }
            for(let i=0;i<1200&&!b.finished;i++) stepCombat(b,1/30);
            const u = b.units[index], r = results[active];
            r.wins += Number(b.winner==='player');
            r.damage += Math.round(u.dealt/50);
            r.lead += Number(b.units.filter(x=>x.team==='player').every(x=>x.dealt<=u.dealt));
          }
        }
        console.log(hero,star,JSON.stringify(results));
        assert(results[1].damage > results[0].damage);
      }
    }
  } finally { Math.random = original; }
} finally { await server.close(); }
