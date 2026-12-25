import { createServer } from 'vite';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { createHeroRig } = await server.ssrLoadModule('/src/components/models3d/SonTinhModel.tsx');
  const { regalia } = await server.ssrLoadModule('/src/components/models3d/regalia.ts');
  let count = 0,
    tris = 0;
  const start = performance.now();
  const roster = Object.keys(regalia)
    .slice(0, 18)
    .map((id) => createHeroRig(1, id, false));
  for (const r of roster) {
    r.pose(0, 'idle', 0, false);
    r.root.traverseVisible((m) => {
      if (m.isMesh) {
        count++;
        tris += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3;
      }
    });
  }
  console.log({ count, tris, setup: performance.now() - start });
  const t = performance.now();
  for (let j = 0; j < 100; j++)
    for (const r of roster) {
      r.pose(j / 60, 'cast', j / 100, false);
      r.root.updateMatrixWorld(true);
    }
  console.log('ms/frame CPU pose only', (performance.now() - t) / 100);
  const { spirit } = await server.ssrLoadModule('/src/components/models3d/Spirits.tsx');
  for (const id of [
    'thanh_giong',
    'ca_ong',
    'ho_tinh',
    'thuong_luong',
    'ngu_tinh',
    'chan_tinh',
    'kim_quy',
  ]) {
    const a = spirit(id, false, 1),
      b = spirit(id, false, 3);
    for (const action of ['idle', 'walk', 'attack', 'cast', 'death']) {
      for (const actor of [a, b]) actor.pose(1, action, 0.47, false);
      const matrices = (actor) =>
        actor.root.children.at(-1).material.uniforms.bones.value.flatMap((m) => m.elements);
      if (!matrices(a).every((n, i) => Number.isFinite(n) && n === matrices(b)[i]))
        throw Error(id + ' clone pose');
    }
    a.dispose();
    b.dispose();
  }
  roster.forEach((r) => r.dispose());
} finally {
  await server.close();
}
