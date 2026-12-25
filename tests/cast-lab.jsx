import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { useState, useMemo, Suspense } from 'react';
import { Signature } from '../src/components/Signature';
import { HERO_LIST } from '../src/data/heroes';
import { contact } from '../src/engine/actionTime';

const size = 6;
const samples = [];
window.samples = samples;
function Test({ batch, advance }) {
  const events = useMemo(
    () =>
      HERO_LIST.slice((batch % 5) * size, ((batch % 5) + 1) * size).map((h) => ({
        hero: h.id,
        duration: 1.16,
        age: 0,
      })),
    [batch],
  );
  const frames = useMemo(() => [], [batch]);
  useFrame(({ gl }, dt) => {
    const k = frames.length;
    if (k === 20) return;
    const t = (k - 3) / 16;
    for (const e of events) {
      const at = contact(e.hero);
      e.age = Math.max(0, at + t * (e.duration - at));
    }
    frames.push({ ms: Math.round(dt * 1000), calls: gl.info.render.calls, tris: gl.info.render.triangles });
    if (k === 19) {
      samples.push({
        heroes: events.map((e) => e.hero),
        crowded: batch >= 5,
        ms: frames.slice(4).map((f) => f.ms),
        calls: frames[9].calls,
        tris: frames[9].tris,
      });
      if (batch < 9) advance(batch + 1);
    }
  }, -1);
  return events.map((e, i) => (
    <group key={e.hero} position={[((i % 3) - 1) * 4, 0, i < 3 ? -2 : 2]}>
      <Signature id={e.hero} event={e} crowded={batch >= 5} />
    </group>
  ));
}
function Lab() {
  const [batch, advance] = useState(0);
  return (
    <Canvas camera={{ position: [0, 10, 9], fov: 46 }} dpr={1}>
      <Suspense fallback={null}>
        <Test batch={batch} advance={advance} />
      </Suspense>
    </Canvas>
  );
}
createRoot(document.getElementById('lab')).render(<Lab />);
