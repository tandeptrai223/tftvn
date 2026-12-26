import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { Vector3 } from 'three';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { HERO_LIST,isFestivalHero } = await server.ssrLoadModule('/src/data/heroes.ts');
  const { createHeroRig } = await server.ssrLoadModule('/src/components/models3d/SonTinhModel.tsx');
  const { spirit } = await server.ssrLoadModule('/src/components/models3d/Spirits.tsx');
  const { festivalRig } = await server.ssrLoadModule('/src/components/models3d/festival/Pose.ts');
  const { regalia } = await server.ssrLoadModule('/src/components/models3d/regalia.ts');
  const { attackPhase, contact } = await server.ssrLoadModule('/src/engine/actionTime.ts');
  const { initCombatState, stepCombat } = await server.ssrLoadModule('/src/engine/combat.ts');
  const paths = { attack: new Set(), cast: new Set() };
  const tip = new Vector3();
  for (const { id } of HERO_LIST) {
    const battle = initCombatState(
      [{ uid: 'a', heroId: id, star: 1, location: { kind: 'board', row: 4, col: 3 } }],
      [{ heroId: 'kim_quy', row: 3, col: 3, star: 1 }],
      { player: [], enemy: [] },
      true,
    );
    const [a, b] = battle.units;
    a.mana = 0;
    a.attackTimer = 0.25;
    b.attackTimer = 4;
    let travelled = false;
    let windup = false,
      hit = false;
    for (let i = 0; i < 23; i++) {
      stepCombat(battle, 1 / 60);
      const missile = battle.vfx.find(v => v.aimedShot && v.shooter === a.uid);
      if(missile && !a.shots && missile.age>0 && missile.age<missile.duration) travelled=true;
      if (a.attackAnim > 0 && attackPhase(a.attackAnim) < 0.5) windup = true;
      if (attackPhase(a.attackAnim) === 0.5) {
        hit = true;
        if(isFestivalHero(id) && a.range>1){
          assert(travelled,id+' must have a wind-up projectile');
          assert(missile && missile.age===missile.duration,id+' must reach target at hit');
        }
        if (id !== 'ca_ong') assert.equal(a.shots, 1, id);
        if (a.range > 1)
          assert(
            battle.vfx.some((e) => e.kind === 'projectile' && e.shooter === a.uid),
            id,
          );
        break;
      }
    }
    assert(windup && hit, id);
    if (id === 'thach_sanh') {
      a.shots = 2;
      a.attackTimer = 0.001;
      stepCombat(battle, 1 / 60);
      const strike = battle.vfx.find((e) => e.kind === 'signature' && e.shooter === a.uid);
      assert(strike && Math.abs(strike.age - contact(id)) <= 0.017, 'third strike must start at contact');
    }
    const rig = isFestivalHero(id) ? festivalRig(id) : regalia[id] ? createHeroRig(1, id, false) : spirit(id, false, 1);
    const release = rig.root.getObjectByName('release');
    assert(release, id);
    const moves = [];
    for (const mode of ['attack', 'cast']) {
      const track = [];
      for (let i = 0; i <= 40; i++) {
        rig.pose(0.1 + i / 60, mode, i / 40, false);
        rig.root.updateMatrixWorld(true);
        release.getWorldPosition(tip);
        assert(tip.toArray().every(Number.isFinite), id);
        if (i === 20) assert(release.visible, id);
        if (i === 0 || i === 40) assert(!release.visible, id);
        track.push(tip.toArray().map((x) => x.toFixed(3)));
      }
      const key = JSON.stringify(track);
      paths[mode].add(key);
      moves.push(key);
    }
    assert.notEqual(moves[0], moves[1], id);
    rig.dispose();
  }
  for (const set of Object.values(paths)) assert.equal(set.size, 60);
  console.log('60 live attack timings, 120 distinct release paths, 4920 finite socket samples OK');
} finally {
  await server.close();
}
