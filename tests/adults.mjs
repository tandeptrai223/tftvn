import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { Vector3 } from 'three';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { adultRig } = await server.ssrLoadModule('/src/components/adults/Adult.ts');
  const { profiles } = await server.ssrLoadModule('/src/components/adults/Studio.ts');
  const { pets } = await server.ssrLoadModule('/src/data/pets.ts');
  assert.deepEqual(
    Object.keys(profiles).sort(),
    Object.keys(pets)
      .filter((id) => id !== 'ly')
      .sort(),
  );
  function model(rig) {
    const meshes = [];
    rig.root.traverse((m) => {
      if (m.isMesh) meshes.push(m);
    });
    assert.equal(meshes.length, 1);
    return meshes[0];
  }
  function sample(rig, moving, elapsed) {
    for (let i = 1; i <= 30; i++) rig.pose(1 / 30, moving, (elapsed * i) / 30);
    const pose = model(rig).material.uniforms.bones.value.flatMap((m) => m.elements);
    assert(pose.every(Number.isFinite));
    return pose;
  }
  const stats = [];
  for (const id of Object.keys(profiles)) {
    const counts = [];
    for (const detail of [false, true]) {
      const rig = adultRig(id, detail),
        mesh = model(rig),
        geo = mesh.geometry;
      assert(geo.attributes.position.array.every(Number.isFinite), id);
      assert(geo.attributes.normal.array.every(Number.isFinite), id);
      const n = geo.index.count / 3;
      assert(n < (detail ? 21000 : 6000), id);
      counts.push(n);
      const cached = adultRig(id, detail);
      assert.equal(model(cached).geometry, geo);
      const idle = sample(rig, false, 0);
      // Check the assembled pose. A body-space part accidentally attached to
      // the head will be offset twice, often above the top of the display.
      const bones = mesh.material.uniforms.bones.value;
      const { position, joint } = geo.attributes;
      const point = new Vector3();
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position, i).applyMatrix4(bones[joint.getX(i)]);
        assert(point.y > -0.2 && point.y < rig.height * 1.12, id + ' vertical bounds: ' + point.y);
      }
      assert.deepEqual(idle, sample(cached, false, 0));
      const still = adultRig(id, detail);
      sample(still, false, 0);
      const baseline = sample(still, false, 0);
      assert.notDeepEqual(idle, baseline);
      assert.notDeepEqual(baseline, sample(rig, true, 0));
      assert.notDeepEqual(baseline, sample(cached, false, 1.3));
      still.dispose();
      assert.equal(model(rig).geometry, geo);
      cached.dispose();
      rig.dispose();
    }
    assert(counts[0] < counts[1] / 2);
    stats.push(counts);
  }
  console.log(
    '18 single-mesh rigs, board / detail totals',
    stats.reduce(([a, b], [x, y]) => [a + x, b + y], [0, 0]),
  );
} finally {
  await server.close();
}
