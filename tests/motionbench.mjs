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
  const actors = HERO_LIST.flatMap(({ id }) => isFestivalHero(id) ? [festivalRig(id)] : [
    ...(regalia[id] ? [createHeroRig(1, id, false)] : []),
    ...(!regalia[id] || id === 'thanh_giong' ? [spirit(id, false, 1)] : []),
  ]);
  const modes = ['idle', 'walk', 'attack', 'cast'],
    times = [];
  for (let i = 0; i < 740; i++) {
    const t = performance.now();
    for (let j = 0; j < actors.length; j++) {
      const r = actors[j],
        f = i + j * 13;
      r.pose(i / 60, modes[(f >> 5) % 4], (f % 32) / 32, false);
      r.root.updateMatrixWorld(true);
    }
    if (i >= 140) times.push(performance.now() - t);
  }
  times.sort((a, b) => a - b);
  console.log('60 heroes + horse CPU pose and matrices (ms/frame)', times[300], times[570]);
  actors.forEach((a) => a.dispose());
} finally {
  await server.close();
}
