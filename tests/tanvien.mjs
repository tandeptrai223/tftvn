import assert from 'node:assert/strict';
import { createServer } from 'vite';
import * as T from 'three';
const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { createHeroRig } = await vite.ssrLoadModule('/src/components/models3d/SonTinhModel.tsx');
  const r = createHeroRig(1, 'son_tinh', true);
  for (const detail of [false, true]) {
    const actor = detail ? r : createHeroRig(1, 'son_tinh', false);
    const mesh = actor.root.children.find((c) => c.geometry?.attributes.secondary);
    const { position, blend, secondary, joint } = mesh.geometry.attributes;
    const index = mesh.geometry.index.array;
    console.log({ detail, vertices: position.count, triangles: index.length / 3 });
    assert(position.count < 65536);
    const start = position.count - (detail ? 11752 : 2627);
    const parent = Array.from({ length: position.count }, (_, i) => i);
    function find(i) {
      while (parent[i] !== i) i = parent[i] = parent[parent[i]];
      return i;
    }
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i],
        b = index[i + 1],
        c = index[i + 2];
      if (a < start) continue;
      assert(b >= start && c >= start && Math.max(a, b, c) < position.count);
      parent[find(a)] = find(b);
      parent[find(b)] = find(c);
    }
    for (let i = start; i < position.count; i++) {
      assert.equal(find(i), find(start), 'Body must be a single connected surface');
      assert(blend.getX(i) >= 0 && blend.getX(i) <= 1);
      assert(secondary.getW(i) < 24 && joint.getX(i) < 24);
    }
    for (const attr of Object.values(mesh.geometry.attributes)) assert(attr.array.every(Number.isFinite));
    if (!detail) actor.dispose();
  }
  for (let i = 0; i <= 20; i++) {
    const p = i / 20;
    r.pose(p * 2.22, 'cast', p, false);
    r.root.updateMatrixWorld(true);
    const a = r.root.getObjectByName('weapon');
    const pt = (x, y) =>
      a
        .localToWorld(new T.Vector3(x, y, 0))
        .multiplyScalar(0.112)
        .add(new T.Vector3(0, 0.918, 0));
    const blade = pt(0, 4.32);
    assert.ok(blade.toArray().every(Number.isFinite));
    if (p === 0.25) assert.ok(blade.y > 2, 'Axe must clear the head');
    const tip = pt(0, 5.903);
    if (p === 0.5) assert.ok(Math.abs(tip.y) < 0.065, 'Axe contact should coincide with the ground');
    assert.ok(tip.y > -0.08, 'Weapon below floor');
    if (p === 1) assert.ok(blade.y > 1.2, 'Return to guard');
  }
  const { initCombatState, stepCombat } = await vite.ssrLoadModule('/src/engine/combat.ts');
  const { attackPhase } = await vite.ssrLoadModule('/src/engine/actionTime.ts');
  const battle = initCombatState(
    [{ uid: 'a', heroId: 'son_tinh', star: 1, location: { kind: 'board', row: 4, col: 3 } }],
    [{ heroId: 'kim_quy', row: 3, col: 3, star: 1 }],
    { player: [], enemy: [] },
    true,
  );
  const [attacker, target] = battle.units;
  attacker.attackTimer = 0.25;
  target.attackTimer = 5;
  let windup = false;
  for (let i = 0; i < 25 && !attacker.shots; i++) {
    stepCombat(battle, 1 / 60);
    if (!attacker.shots && attacker.attackAnim > 0 && attackPhase(attacker.attackAnim) < 0.5) windup = true;
  }
  assert(windup);
  assert.equal(attacker.shots, 1);
  assert.equal(attackPhase(attacker.attackAnim), 0.5);
  assert(target.meleeRecoil);
  r.pose(0.25, 'attack', 0.5, false);
  r.root.updateMatrixWorld(true);
  const center = r.root
    .getObjectByName('weapon')
    .localToWorld(new T.Vector3(0, 4.32, 0))
    .multiplyScalar(0.112);
  assert(Math.abs(center.x) < 0.2 && center.z > 1.1 && Math.abs(center.y) < 0.22);
  r.dispose();
  console.log('Tản Viên • axe arc and ground contact OK');
} finally {
  await vite.close();
}
