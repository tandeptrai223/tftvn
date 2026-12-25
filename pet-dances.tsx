import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Companion } from './src/components/Nghe';
import { type PetId } from './src/data/pets';
const ids: PetId[] = ['cao', 'ngua', 'ly', 'lac', 'phuong', 'chep', 'quy', 'nghe', 'ho'];
function Scene() {
  let frame = 0;
  const demo = { time: 0, step: 0 };
  useFrame(({ gl }, dt) => {
    if (!window.save) {
      demo.step = Math.min(0.1, dt);
      demo.time = (demo.time + demo.step) % 5;
      return;
    }
    if (frame >= 96) return;
    const index = ++frame;
    demo.time = index / 20;
    demo.step = 0.05;
    requestAnimationFrame(() =>
      window.save(String(index).padStart(3, '0'), gl.domElement.toDataURL('image/jpeg', 0.94)),
    );
  }, -1);
  return (
    <>
      <color attach="background" args={['#102638']} />
      <hemisphereLight args={['#fffae5', '#875369', 1.68]} />
      <directionalLight position={[4, 5, 4]} intensity={2.7} />
      <directionalLight position={[-3, 3, -3]} intensity={4} color="#87f3ff" />
      <directionalLight position={[-3, 0, 5]} intensity={1.16} />
      {ids.map((id, i) => (
        <group
          key={id}
          position={[((i % 3) - 1) * 4.1 - (id === 'ngua' ? 0.64 : 0), 2.04 - Math.floor(i / 3) * 3.25, 0]}
          rotation={[0.23, 0, 0]}
        >
          <group rotation={[0, id === 'ngua' ? 1.1 : id === 'ly' ? 1.24 : 0.54, 0]}>
            <Companion demo={demo} portrait pet={id} gathered={0} prize={null} />
          </group>
        </group>
      ))}
    </>
  );
}
createRoot(document.getElementById('app')).render(
  <Canvas
    orthographic
    camera={{ position: [0, 0, 18], zoom: 62 }}
    gl={{ preserveDrawingBuffer: true, antialias: true }}
  >
    <Scene />
  </Canvas>,
);
