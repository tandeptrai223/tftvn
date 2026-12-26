import { createServer } from 'vite';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { createHeroRig } = await server.ssrLoadModule('/src/components/models3d/SonTinhModel.tsx');
  const { spirit } = await server.ssrLoadModule('/src/components/models3d/Spirits.tsx');
  const { festivalRig } = await server.ssrLoadModule('/src/components/models3d/festival/Pose.ts');
  const { regalia } = await server.ssrLoadModule('/src/components/models3d/regalia.ts');
  const { HERO_LIST,isFestivalHero } = await server.ssrLoadModule('/src/data/heroes.ts');
  const { contact, castPhase, signaturePhase, PREVIEW_CAST, CAST_SECONDS } =
    await server.ssrLoadModule('/src/engine/actionTime.ts');
  const { default: assert } = await import('node:assert/strict');
  assert.equal(HERO_LIST.length, 60);
  const { lightPaths } = await server.ssrLoadModule("/src/components/FirstLight.tsx");
  for (const h of HERO_LIST.filter(h => h.cost <= 2)) {
    const g = lightPaths(h.id);
    assert.equal(lightPaths(h.id), g);
    assert(g.index.count > 0 && g.index.array.every(i => i < g.attributes.position.count), h.id);
    for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite), h.id);
  }
  const { designs, burstBuffer } = await server.ssrLoadModule('/src/components/CastBurst.tsx');
  assert.equal(new Set(HERO_LIST.map((h) => JSON.stringify(designs[h.id]))).size, 60);
  for (const { id } of HERO_LIST) {
    const count = designs[id][1];
    let previous = 0;
    for (const quality of [-1, 0, 1, 2]) {
      const g = burstBuffer(count, quality);
      assert.equal(g, burstBuffer(count, quality));
      assert(g.index.count > previous, id);
      previous = g.index.count;
      assert(g.index.array.every((i) => i < g.attributes.position.count));
      for (const a of Object.values(g.attributes)) {
        assert.equal(a.count, g.attributes.position.count);
        assert(a.array.every(Number.isFinite), id);
      }
    }
    const time = contact(id);
    assert(time > 0 && time < CAST_SECONDS);
    assert.equal(castPhase(id, time), 0.5);
    for (const d of [0.8, (2.37 * CAST_SECONDS) / PREVIEW_CAST]) {
      assert.equal(signaturePhase(id, time, d), 0.34);
      assert(Math.abs(signaturePhase(id, d, d) - 1) < 1e-6);
    }
    const actor = isFestivalHero(id) ? festivalRig(id) : regalia[id] ? createHeroRig(1, id, false) : spirit(id, false, 1);
    const socket = actor.root.getObjectByName('release');
    assert(socket, id + ' missing weapon socket');
    const poses = new Set();
    for (const mode of ['idle', 'walk', 'attack', 'cast']) {
      actor.pose(0.31, mode, 0.5, false);
      socket.updateWorldMatrix(true, false);
      assert(socket.matrixWorld.elements.every(Number.isFinite), id);
      const matrix = actor.root.children.at(-1).material.uniforms.bones.value.flatMap((m) => m.elements);
      assert(matrix.every(Number.isFinite), id);
      poses.add(JSON.stringify(matrix));
    }
    assert.equal(poses.size, 4, id);
    actor.dispose();
  }
  console.log('60 heroes, four distinct poses each, shared cast timing OK');
} finally {
  await server.close();
}
