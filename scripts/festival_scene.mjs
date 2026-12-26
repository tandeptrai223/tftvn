// Export the same rest geometry, weights and sampled action poses used in the game.
// node scripts/festival_scene.mjs /path/to/Hoi-Lang.blend
import { createServer } from 'vite';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';

mkdirSync('drafts', { recursive: true });
const temp = mkdtempSync(resolve('drafts/hero-rig-'));
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { festivalRig } = await server.ssrLoadModule('/src/components/models3d/festival/Pose.ts');
  const { EXPANSION } = await server.ssrLoadModule('/src/data/heroes.ts');
  for (const [index, { name, id }] of EXPANSION.entries()) {
    const rig = festivalRig(id, true);
    const { root, anchors, joints } = rig;
    const geo = root.children.find((child) => child.isMesh).geometry;
    const { position, normal, color, joint, stitch } = geo.attributes;
    const frames = [];
    for (const mode of ['idle', 'walk', 'attack', 'cast']) {
      for (let i = 0; i < 24; i++) {
        rig.pose(frames.length / 24, mode, i / 23);
        frames.push(
          joints.map((j, k) => [
            ...j.position.clone().sub(anchors[k]).toArray(),
            j.quaternion.w,
            j.quaternion.x,
            j.quaternion.y,
            j.quaternion.z,
            ...j.scale.toArray(),
          ]),
        );
      }
    }
    const pack = {
      name,
      id,
      scale: root.scale.x,
      bones: joints.map((j, i) => [j.name, joints.indexOf(j.parent), anchors[i].toArray()]),
      positions: Array.from(position.array),
      normals: Array.from(normal.array),
      colors: Array.from(color.array),
      joints: Array.from(joint.array),
      stitch: Array.from(joint.array, (_, i) => stitch.getW(i)),
      indices: Array.from(geo.index.array),
      frames,
    };
    writeFileSync(join(temp, String(index).padStart(2, '0') + '.json'), JSON.stringify(pack));
    rig.dispose();
  }
  execFileSync(
    'blender',
    [
      '-b',
      '--factory-startup',
      '-t',
      '3',
      '--python-exit-code',
      '1',
      '-P',
      'scripts/festival_scene.py',
      '--',
      temp,
      resolve(process.argv[2] ?? 'drafts/Hoi-Lang.blend'),
    ],
    { stdio: 'inherit' },
  );
} finally {
  await server.close();
  rmSync(temp, { recursive: true, force: true });
}
