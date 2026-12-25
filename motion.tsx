// Deterministic reel for comparing the production poses and effects.
import { Canvas, useFrame } from '@react-three/fiber';
import { createRoot } from 'react-dom/client';
import { useState, Suspense } from 'react';
import { HeroModel3D } from './src/components/models3d/HeroModel3D';
import { HERO_MAP } from './src/data/heroes';
import { Signature } from './src/components/Signature';
import { useTexture } from '@react-three/drei';
const timeline = { time: 0 };
const actions = ['idle', 'walk', 'attack', 'cast'] as const;
let frame = 0,
  waiting = false;
const out = document.createElement('canvas');
out.width = 900;
out.height = 404;
const c = out.getContext('2d')!;
function Stage() {
  useTexture('/assets/lac_viet.png');
  const [shot, choose] = useState(0);
  const action = shot % 2 ? 3 : 2;
  const heroes = (
    [
      ['thuy_tinh', 'lieu_hanh', 'thanh_giong'],
      ['lac_long_quan', 'ho_tinh', 'mau_thuong_ngan'],
    ] as const
  )[Math.floor(shot / 2)];
  useFrame(() => {
    timeline.time = ((frame % 57) - (action === 3 ? 21 : 0)) / 15;
  }, -1);
  useFrame(({ gl, scene, camera }) => {
    if (waiting || frame >= 114) return;
    camera.lookAt(0, 1.08, 0);
    gl.render(scene, camera);
    c.fillStyle = '#091d29';
    c.fillRect(0, 0, 900, 404);
    c.drawImage(gl.domElement, 0, 0, 900, 350);
    c.textAlign = 'center';
    c.font = 'bold 18px Georgia';
    c.fillStyle = '#ffe5ab';
    heroes.forEach((n, i) => c.fillText(HERO_MAP[n].name, 150 + 300 * i, 331));
    ['Đánh thường', 'Tung chiêu'].forEach((n, i) => {
      c.fillStyle = i + 2 === action ? '#ffcf7b' : '#89a9a8';
      c.font = 'bold 15px sans-serif';
      c.fillText(n, 350 + i * 200, 383);
      if (i + 2 === action) c.fillRect(288 + i * 200, 396, 124, 2);
    });
    waiting = true;
    window.save(String(frame).padStart(3, '0'), out.toDataURL('image/jpeg', 0.94)).then(() => {
      frame++;
      if ([21, 57, 78].includes(frame)) choose(shot + 1);
      waiting = false;
    });
  }, 1);
  return (
    <>
      <color attach="background" args={['#123546']} />
      {heroes.map((id, i) => (
        <group
          key={id}
          position={[(i - 1) * 2.61, 0, 0]}
          rotation={[0, i === 2 ? -0.47 : i === 1 ? -0.21 : 0.44, 0]}
        >
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.07, 40]} />
            <meshBasicMaterial color="#0e2633" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.04, 1.061, 40]} />
            <meshBasicMaterial color="#dbad60" />
          </mesh>
          <HeroModel3D
            heroId={id}
            team="player"
            star={1}
            preview
            castClock={timeline}
            animState={actions[action]}
          />
          {action === 3 && (
            <group scale={0.59}>
              <Signature id={id} timeline={timeline} />
            </group>
          )}
        </group>
      ))}
    </>
  );
}
createRoot(document.querySelector('#app')!).render(
  <Canvas
    orthographic
    camera={{ position: [0, 2.55, 10], zoom: 114 }}
    gl={{ preserveDrawingBuffer: true, antialias: true }}
  >
    <Suspense fallback={null}>
      <Stage />
    </Suspense>
  </Canvas>,
);
