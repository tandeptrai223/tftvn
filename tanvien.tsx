import { Canvas, useFrame } from '@react-three/fiber';
import { createRoot } from 'react-dom/client';
import { useState, Suspense } from 'react';
import { HeroModel3D } from './src/components/models3d/HeroModel3D';
import { Signature } from './src/components/Signature';
import { CastDemo } from './src/components/Elements';
import { useTexture } from '@react-three/drei';
import { MathUtils } from 'three';
const cuts = location.search.includes('danh');
const timeline = { time: 0 };
const actions = ['idle', 'walk', 'attack', 'cast'] as const;
let frame = 0,
  waiting = false;
const out = document.createElement('canvas');
out.width = 864;
out.height = 540;
const c = out.getContext('2d')!;
const g = c.createRadialGradient(451, 227, 20, 421, 249, 501);
g.addColorStop(0, '#477974');
g.addColorStop(0.56, '#163b43');
g.addColorStop(1, '#071723');
function Stage() {
  useTexture('/assets/lac_viet.png');
  const [action, choose] = useState(0);
  useFrame(() => {
    if (cuts) {
      const u = ((frame % 38) - 6) / (frame >= 76 ? 2 : 1);
      timeline.time = 0.69 * (u < 0 ? 0 : u <= 6 ? u / 12 : Math.min(1, 0.5 + (u - 6) / 15.36));
      return;
    }
    timeline.time = (frame - [0, 36, 57, 78][action]) / 15;
  }, -1);
  useFrame(({ gl, scene, camera }) => {
    if (waiting || frame >= 114) return;
    const pull = cuts ? 1 : MathUtils.smoothstep(frame, 15, 35),
      a = cuts ? (frame < 38 ? -0.48 : frame < 76 ? 1.17 : 0.79) - frame * 0.002 : -0.43 + 0.0085 * frame,
      dist = 1.49 + pull * 2.53 + MathUtils.smoothstep(frame, 76, 91) * 0.87;
    const y = 1.639 - pull * 0.53;
    camera.position.set(Math.sin(a) * dist, y + 0.13 + pull * 0.65, Math.cos(a) * dist);
    camera.lookAt(0, y, 0);
    gl.render(scene, camera);
    c.fillStyle = g;
    c.fillRect(0, 0, 864, 540);
    c.drawImage(gl.domElement, 0, 0);
    c.fillStyle = '#ffdf9f';
    c.font = 'bold 31px Georgia';
    c.fillText('Sơn Tinh', 30, 53);
    c.fillRect(31, 67, 68, 2);
    c.fillStyle = '#d1ebe0';
    c.font = '17px Georgia';
    c.fillText(
      cuts
        ? frame >= 76
          ? 'Đánh chậm · 0,5×'
          : 'Đánh thường'
        : ['Tản Viên Sơn Thánh', 'Di chuyển', 'Đánh thường', 'Dựng Núi Chắn Sân'][action],
      31,
      95,
    );
    waiting = true;
    window.save(String(frame * 2).padStart(3, '0'), out.toDataURL('image/jpeg', 0.955)).then(() => {
      frame += 0.5;
      if ([36, 57, 78].includes(frame)) choose(action + 1);
      waiting = false;
    });
  }, 1);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.5, 64]} />
        <meshBasicMaterial color="#102830" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[1.47, 1.482, 64]} />
        <meshBasicMaterial color="#d0a161" />
      </mesh>
      <HeroModel3D
        heroId="son_tinh"
        team="player"
        star={1}
        preview
        castClock={timeline}
        animState={cuts ? 'attack' : actions[action]}
      />
      {!cuts && action === 3 && (
        <>
          <CastDemo sea={false} timeline={timeline} />
          <Signature id="son_tinh" timeline={timeline} />
        </>
      )}
    </>
  );
}
createRoot(document.querySelector('#app')!).render(
  <Canvas
    camera={{ position: [0, 1.3, 4.2], fov: 36 }}
    gl={{ alpha: true, preserveDrawingBuffer: true, antialias: true }}
  >
    <Suspense fallback={null}>
      <Stage />
    </Suspense>
  </Canvas>,
);
