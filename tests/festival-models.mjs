import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { Vector3, Box3 } from 'three';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { festivalRig } = await server.ssrLoadModule('/src/components/models3d/festival/Pose.ts');
  const { EXPANSION } = await server.ssrLoadModule('/src/data/heroes.ts');
  const { festivalTiming } = await server.ssrLoadModule('/src/engine/festivalTiming.ts');
  const { contact } = await server.ssrLoadModule('/src/engine/actionTime.ts');
  assert.equal(EXPANSION.length, 30);
  const paths = { idle: new Set(), walk: new Set(), attack: new Set(), cast: new Set() };
  let sampled = 0;
  for (const detail of [false, true]) {
    let tris = 0,
      peak = 0;
    const silhouettes = new Set();
    for (const { id } of EXPANSION) {
      const live = {};
      const a = festivalRig(id, detail, 1, live),
        b = festivalRig(id, detail, 3);
      const socket = a.root.getObjectByName('release');
      const [mesh] = a.root.children.filter((c) => c.isMesh);
      const bones = mesh.material.uniforms.bones.value;
      const g = mesh.geometry;
      const { position, joint, stitch } = g.attributes;
      assert.equal(stitch.count, position.count);
      assert(g.index.count / 3 < (detail ? 27000 : 6000), id + ' triangle budget');
      let soft = 0;
      assert.equal(a.root.children.filter((c) => c.isMesh).length, 1);
      assert.equal(b.root.children.at(-1).geometry, g);
      assert.notEqual(b.root.children.at(-1).material.uniforms.bones.value, bones);
      assert(
        g.index.array.every((i) => i < position.count),
        id,
      );
      assert(
        joint.array.every((i) => i < a.joints.length),
        id,
      );
      for (const attr of Object.values(g.attributes)) assert(attr.array.every(Number.isFinite), id);
      tris += g.index.count / 3;
      peak = Math.max(peak, g.index.count / 3);
      assert(socket, id);
      const { release, impact } = festivalTiming[id];
      assert(release > 0 && release < impact && impact <= 0.3 && impact === contact(id));
      const signature = [],
        box = new Box3(),
        pt = new Vector3();
      for (let i = 0; i < position.count; i++) {
        pt.fromBufferAttribute(position, i).applyMatrix4(bones[joint.getX(i)]);
        const encoded = stitch.getW(i);
        if (encoded > 0) {
          const index = Math.floor(encoded),
            weight = (encoded - index) * 2;
          assert(weight >= 0 && weight <= 1);
          assert.equal(a.joints[index].parent, a.joints[joint.getX(i)]);
          const pivot = new Vector3().fromBufferAttribute(stitch, i);
          assert(pivot.distanceTo(a.anchors[index]) < 1e-6, id + ' bind pose');
          const other = new Vector3().fromBufferAttribute(position, i).sub(pivot).applyMatrix4(bones[index]);
          pt.lerp(other, weight);
          if (weight > 0 && weight < 1) soft++;
        }
        pt.multiplyScalar(a.root.scale.x);
        box.expandByPoint(pt);
        if (i % 23 === 0) signature.push(pt.toArray().map((n) => n.toFixed(3)));
      }
      if (!['ca_chep_hoa_rong', 'banh_chung_banh_giay', 'cay_tre_tram_dot'].includes(id))
        assert(soft > 0, id);
      silhouettes.add(JSON.stringify(signature));
      const tracks = [];
      for (const mode of Object.keys(paths)) {
        const track = [];
        for (let i = 0; i <= 48; i++) {
          const t = i / 48;
          a.pose(t, mode, t, false);
          socket.getWorldPosition(pt);
          for (const bone of bones) assert(bone.elements.every(Number.isFinite), id);
          assert(pt.toArray().every(Number.isFinite), id);
          assert(pt.length() < 4, id + ': tool detached');
          if (i === 24 && (mode === 'cast' || mode === 'attack')) {
            assert(socket.visible, id);
            if (process.env.PRINT_TIPS && !detail)
              console.log(
                id,
                mode,
                pt
                  .toArray()
                  .map((n) => n.toFixed(2))
                  .join(' '),
              );
            if (
              mode === 'attack' &&
              [
                'ho_phap',
                'phap_loi',
                'than_tru_troi',
                'cay_tre_tram_dot',
                'ong_but',
                'diem_vuong',
                'thang_bom',
              ].includes(id)
            ) {
              assert(pt.z > 0.55 && Math.abs(pt.x) < 0.7 * pt.z, id + ' action must point forward');
            }
          }
          if (i === 0 || i === 48) assert(!socket.visible);
          // Include head, wrist and trailing joint so attached props cannot hide an identical gait.
          track.push([...pt.toArray(), ...bones[2].elements, ...bones[4].elements].map((n) => n.toFixed(4)));
          sampled++;
        }
        if (!detail) paths[mode].add(JSON.stringify(track));
        tracks.push(JSON.stringify(track));
      }
      assert.equal(new Set(tracks).size, 4, id);
      const matrix = () => JSON.stringify(bones.map((v) => v.elements));
      a.pose(0.4, 'cast', 0.326, false);
      const snap = matrix();
      a.pose(2, 'death', 0.8, true);
      a.pose(0.4, 'cast', 0.326, false);
      assert.equal(matrix(), snap, id + ' backwards scrub');
      b.pose(0.4, 'cast', 0.326, false);
      assert.equal(
        JSON.stringify(b.root.children.at(-1).material.uniforms.bones.value.map((v) => v.elements)),
        snap,
        id + ' cache mismatch',
      );
      if (id === 'so_dua' || id === 'ca_chep_hoa_rong') {
        live.transformed = true;
        a.pose(0.4, 'cast', 0.326, false);
        assert.notEqual(matrix(), snap, id + ' must transform');
      }
      assert(box.max.y < 2.7 && box.min.y > -0.22, id + ' vertical extent ' + box.min.y + ' to ' + box.max.y);
      a.dispose();
      b.dispose();
    }
    assert.equal(silhouettes.size, 30);
    console.log({ detail, tris, peak });
  }
  for (const [mode, tracks] of Object.entries(paths)) assert.equal(tracks.size, 30, mode);
  console.log(
    '30 distinct meshes, independent instances, 120 trajectories, ' + sampled + ' samples verified',
  );
} finally {
  await server.close();
}
