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
  const { regalia } = await server.ssrLoadModule('/src/components/models3d/regalia.ts');
  // Only the original bodies use a connected, blended skin. Rigid meshes have their own exhaustive test in festival-models.mjs.
  const totals = [0, 0];
  for (const detail of [false, true]) {
    const heads = new Set(),
      strides = new Set();
    for (const { id } of HERO_LIST.filter(h=>!isFestivalHero(h.id))) {
      const human = !!regalia[id];
      const rig = human ? createHeroRig(1, id, detail) : spirit(id, detail, 1);
      const mesh = rig.root.children.find((m) => m.geometry?.attributes.secondary);
      const g = mesh.geometry,
        start = g.userData.skinStart;
      const { position, joint, secondary, blend } = g.attributes;
      const indices = g.index.array;
      assert(start > 0 && start < position.count, id);
      const parent = Array.from({ length: position.count }, (_, i) => i);
      function find(i) {
        while (i !== parent[i]) i = parent[i] = parent[parent[i]];
        return i;
      }
      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i],
          b = indices[i + 1],
          c = indices[i + 2];
        assert(Math.max(a, b, c) < position.count, id);
        if (a < start) continue;
        assert(b >= start && c >= start);
        parent[find(a)] = find(b);
        parent[find(b)] = find(c);
      }
      for (let i = start; i < position.count; i++) {
        assert.equal(find(i), find(start), id + ' disconnected skin');
        assert(blend.getX(i) >= 0 && blend.getX(i) <= 1);
        assert(secondary.getW(i) < 24 && joint.getX(i) < 24);
      }
      for (const attr of Object.values(g.attributes)) assert(attr.array.every(Number.isFinite), id);
      const xyz = new Vector3(),
        other = new Vector3(),
        bones = mesh.material.uniforms.bones.value;
      const points = [];
      for (const state of ['idle', 'walk', 'attack', 'cast']) {
        rig.pose(0.39, state, 0.31, false);
        for (let i = start; i < position.count; i++) {
          xyz.fromBufferAttribute(position, i).applyMatrix4(bones[joint.getX(i)]);
          other.fromBufferAttribute(secondary, i).applyMatrix4(bones[secondary.getW(i)]);
          xyz.lerp(other, blend.getX(i));
          assert(Number.isFinite(xyz.lengthSq()) && xyz.lengthSq() < 160, id + ' ' + state);
          if (state === 'idle' && xyz.y > (human ? 6 : 1) && i % 13 === 0) points.push(xyz.x.toFixed(4));
        }
        if (state === 'walk') strides.add(JSON.stringify(bones.map((b) => b.elements)));
      }
      heads.add(points.join(','));
      totals[+detail] += indices.length / 3;
      rig.dispose();
    }
    assert.equal(heads.size, 30);
    assert.equal(strides.size, 30);
  }
  assert(totals[0] < totals[1] * 0.35);
  console.log(
    '30 connected bodies per quality level, finite animation, distinct silhouettes and walks',
    totals,
  );
} finally {
  await server.close();
}
