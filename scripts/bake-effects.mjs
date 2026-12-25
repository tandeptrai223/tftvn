// Simulate once at build time. The game replays these ballistic paths on the
// GPU, including reverse scrubbing, without shipping either editor/runtime.
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import * as T from 'three';
import * as Q from 'three.quarks';
import {
  ParticleEffectRunner,
  createDefaultParticleEffect,
  createRandomParticleScalar,
  createConstantParticleScalar,
  PARTICLE_INSTANCE_STRIDE,
} from 'nixie-fx';
const count = 96;
const effect = createDefaultParticleEffect(),
  e = effect.emitters[0];
e.maxParticles = count;
Object.assign(e.spawn, {
  shape: 'sphere',
  radius: 1,
  radiusValue: createConstantParticleScalar(1, 0, 2),
  radiusThickness: 0.65,
  rate: 0,
  rateValue: createConstantParticleScalar(0, 0, 1),
});
e.modules.velocity = true;
e.initializeParticle.velocity.speed = createRandomParticleScalar(0.8, 1.6, 0, 2);
e.initializeParticle.lifetime = createConstantParticleScalar(2, 0, 3);
const runner = new ParticleEffectRunner(effect);
runner.rewind([0, 0, 0], 0, 237);
assert.equal(runner.emitBurst(e.id, { count }), count);
const data = runner.states[0].instanceData;
const starts = Array.from({ length: count }, (_, i) => {
  const j = i * PARTICLE_INSTANCE_STRIDE;
  return [0, 1, 2].map((k) => data[j + k] + 0.4 * data[j + k + 4]);
});
// Seed only this isolated build process. Never change the game's RNG.
let seed = 1701;
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const scene = new T.Scene(),
  batch = new Q.BatchedRenderer(),
  constant = (v) => new Q.ConstantValue(v);
const system = new Q.ParticleSystem({
  duration: 2,
  looping: false,
  shape: new Q.ConeEmitter({ radius: 0.01, angle: 1.44, thickness: 1 }),
  material: new T.MeshBasicMaterial(),
  startLife: constant(2),
  startSpeed: new Q.IntervalValue(1.3, 3.85),
  emissionOverTime: constant(0),
  emissionBursts: [{ time: 0, count: constant(count), cycle: 1, interval: 0, probability: 1 }],
  behaviors: [new Q.ApplyForce(new T.Vector3(0, 0, -4), constant(1))],
});
scene.add(batch, system.emitter);
batch.addSystem(system);
function sample() {
  for (let k = 0; k < 15; k++) batch.update(1 / 30);
  assert.equal(system.particles.length, count);
  return system.particles.map(({ position: p }) => [p.x, p.z, p.y]);
}
const middle = sample(),
  end = sample();
// Quadratic control point and end point reconstruct constant-acceleration motion.
const rows = starts.map((p, i) =>
  [...p, ...middle[i].map((x, k) => 2 * x - 0.5 * end[i][k]), ...end[i]].map((v) => +v.toFixed(4)),
);
assert(rows.flat().every(Number.isFinite));
assert(new Set(rows.map((r) => r[0])).size > 80);
writeFileSync(new URL('../src/data/castPaths.json', import.meta.url), JSON.stringify(rows) + '\n');
console.log('Nixie FX + three.quarks:', rows.length, 'particle trajectories');
