import { createServer } from 'vite';
import { Vector3 } from 'three';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { HERO_LIST } = await server.ssrLoadModule('/src/data/heroes.ts');
  for (const h of HERO_LIST) assert.ok(existsSync('public/' + h.portrait.replace(/^\//, '')), h.name);
  const { createHeroRig } = await server.ssrLoadModule('/src/components/models3d/SonTinhModel.tsx');
  for (const id of [
    'thuy_tinh',
    'thach_sanh',
    'da_trang',
    'lac_long_quan',
    'trong_thuy',
    'chu_dong_tu',
    'cao_lo',
    'ha_ba',
    'thanh_giong',
  ]) {
    const rig = createHeroRig(1, id, false);
    for (const mode of ['attack', 'cast']) {
      rig.pose(0.2, mode, 0.5, false);
      const tip = rig.root.getObjectByName('release').getWorldPosition(new Vector3());
      assert(tip.z > 5 && Math.abs(tip.x) < 0.24 * tip.z, id + ' ' + mode);
    }
    rig.dispose();
  }
  const fixed = {
    an_duong_vuong: [0, 0.041, 1.61],
    thuy_tinh: [0, -3.14, 0],
    thach_sanh: [0, 1.88, 0],
    cao_lo: [0, 1.46, 0],
    da_trang: [0, 1.96, 0],
    thanh_giong: [0, 2.19, 0],
    chu_dong_tu: [0, 2.11, 0],
    ha_ba: [0, 2.07, 0],
    long_vuong: [0, 1.94, 0],
    au_co: [-0.83, 1.07, 0.14],
    mau_thoai: [-0.96, 1.39, 0.14],
  };
  for (const id of [...Object.keys(fixed), 'lieu_hanh', 'tam', 'mai_an_tiem', 'mau_thuong_ngan']) {
    const errors = [];
    for (const detail of [false, true]) {
      const { root, pose, dispose } = createHeroRig(detail ? 1 : 3, id, detail);
      const weapon = root.getObjectByName('weapon'),
        hand = root.getObjectByName('support');
      for (const mode of ['idle', 'walk', 'attack', 'cast'])
        for (let tick = 0; tick <= 120; tick++) {
          const p = tick / 120;
          pose(p, mode, p, false);
          root.updateMatrixWorld(true);
          if (id === 'thach_sanh') {
            // The old windup passed through the neck even though both palms met the shaft.
            const spine = weapon.parent.parent.parent.parent;
            for (const height of [1.88, 3.45, 4.44, 5.3]) {
              const point = spine.worldToLocal(weapon.localToWorld(new Vector3(0, height, 0)));
              if (point.y > 4.9 && point.y < 9)
                assert(point.z > 2, 'Axe crosses face at ' + mode + ' ' + p);
            }
          }
          if (id === 'tam' || id === 'lieu_hanh') {
            const grip = weapon.localToWorld(new Vector3(0, id === 'tam' ? 1.5 : 2.32, 0));
            assert(grip.distanceTo(weapon.parent.getWorldPosition(new Vector3())) < 1e-5);
            if (id === 'tam') {
              errors.push(grip.distanceTo(weapon.parent.getWorldPosition(new Vector3())));
              continue;
            }
          }
          const bow = id === 'mai_an_tiem' || id === 'mau_thuong_ngan';
          if (bow && tick === 60 && (mode === 'attack' || mode === 'cast'))
            assert(new Vector3(1, 0, 0).transformDirection(weapon.matrixWorld).z > 0.999);
          if (bow && p > 0.5 && p < 1 && (mode === 'attack' || mode === 'cast')) continue;
          if (id === 'lieu_hanh') {
            const pt = weapon.worldToLocal(hand.getWorldPosition(new Vector3()));
            assert(Math.abs(pt.x) <= 0.231 && pt.y > 0.2 && pt.y < 0.47, JSON.stringify([mode, p, pt]));
            errors.push(Math.abs(pt.z - (0.99 - 0.1875 * (pt.y - 0.22))) * 0.112);
            continue;
          }
          if (id === 'an_duong_vuong' && tick === 60 && (mode === 'attack' || mode === 'cast')) {
            const axis = new Vector3(0, 0, 1).transformDirection(weapon.matrixWorld);
            assert(axis.z > 0.9999, 'Bolt must fire toward the opponent');
            const limbs = new Vector3(1, 0, 0).transformDirection(weapon.matrixWorld);
            assert(Math.abs(limbs.y) < 0.001, 'Crossbow limbs must be horizontal');
          }
          const target = fixed[id]
            ? weapon.localToWorld(new Vector3(...fixed[id]))
            : root.getObjectByName('bowstring').localToWorld(new Vector3(-1, 0, 0));
          errors.push(target.distanceTo(hand.getWorldPosition(new Vector3())) * 0.112);
        }
      dispose();
    }
    errors.sort((a, b) => a - b);
    console.log(
      id,
      errors.length,
      'samples, max',
      errors.at(-1),
      'p95',
      errors[Math.floor(errors.length * 0.95)],
    );
    assert.ok(errors.at(-1) < 0.002);
  }
} finally {
  await server.close();
}
