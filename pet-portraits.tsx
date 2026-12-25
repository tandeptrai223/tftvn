import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { useState } from 'react';
import { Companion } from './src/components/Nghe';
import { pets, type PetId } from './src/data/pets';
function Scene() {
  const [i, next] = useState(0);
  const pet = (Object.keys(pets) as PetId[])[i];
  let count = 0;
  useFrame(({ camera, gl }) => {
    const y = [0.795, 0.89, 1.077, 0.605, 1.05, 0.79, 0.78, 0.91, 0.754][i];
    camera.position.set(
      [-0.91, -4.6, -1.85, -1.01, -2.34, -1.25, -1.85, -2.14, -1.16][i],
      y + [0.81, 1.15, 1.42, 1.22, 1.34, 0.97, 0.89, 1.03, 1.04][i],
      [2.61, 1.47, 2.37, 2.33, 2.41, 2.82, 2.21, 2.12, 2.35][i],
    );
    camera.lookAt(0, y, i === 2 ? -0.2 : i === 1 ? -0.28 : i >= 4 ? 0 : 0.12);
    if (++count === 3)
      requestAnimationFrame(async () => {
        await window.save(pet, gl.domElement.toDataURL('image/jpeg', 0.95));
        if (i < Object.keys(pets).length - 1) next(i + 1);
      });
  });
  return (
    <>
      <color attach="background" args={['#162c3d']} />
      <hemisphereLight args={['#fffae5', '#875369', 1.68]} />
      <directionalLight position={[4, 5, 4]} intensity={2.7} />
      <directionalLight position={[-3, 3, -3]} intensity={4} color="#87f3ff" />
      <directionalLight position={[-3, 0, 5]} intensity={1.16} />
      <Companion pet={pet} prize={null} gathered={0} portrait />
    </>
  );
}
createRoot(document.querySelector('#app')).render(
  <Canvas camera={{ fov: 39 }} gl={{ preserveDrawingBuffer: true, antialias: true }}>
    <Scene />
  </Canvas>,
);
