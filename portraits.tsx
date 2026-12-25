import { contact, PREVIEW_CAST, CAST_SECONDS } from './src/engine/actionTime';
const casting = location.search.includes('spell');
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { HeroModel3D } from './src/components/models3d/HeroModel3D';
import { regalia } from './src/components/models3d/regalia';
import { HERO_LIST } from './src/data/heroes';
import { useState } from 'react';
const wide = location.search.includes('full');
const focus = new URLSearchParams(location.search.split('?').at(-1)).get('only');
const list = focus ? HERO_LIST.filter((h) => focus.split(',').includes(h.id)) : HERO_LIST;
function Gallery() {
  const [i, next] = useState(
      location.search.includes('tanvien') ? HERO_LIST.findIndex((h) => h.id === 'son_tinh') : 0,
    ),
    hero = list[i],
    { id } = hero,
    w = regalia[id],
    rider = id === 'thanh_giong';
  let n = 0;
  useFrame(({ camera, gl }) => {
    const y = wide
      ? 1.05
      : rider
        ? 1.59
        : w
          ? (id === 'son_tinh' ? 1.708 : 1.706) * w[7]
          : id === 'kim_quy'
            ? 0.85
            : id === 'chan_tinh' || id === 'thuong_luong'
              ? 1.39
              : id === 'ca_ong'
                ? 0.94
                : 1.08;
    const dist = wide
      ? id === 'chan_tinh'
        ? 4.64
        : 3.95
      : rider
        ? 1.14
        : w
          ? (id === 'son_tinh' ? 1.04 : 1.16) * w[7]
          : 2.56;
    const angle = location.search.includes('side')
      ? -0.99
      : wide
        ? id === 'an_duong_vuong'
          ? -0.8
          : id === 'thach_sanh'
            ? -0.34
            : id === 'lieu_hanh'
              ? -0.28
              : 0.31
        : ['long_vuong', 'mai_an_tiem', 'tho_dia', 'thuy_tinh', 'chu_dong_tu', 'thanh_giong'].includes(id)
          ? 0.32
          : ['thach_sanh', 'lieu_hanh'].includes(id)
            ? -0.274
            : i % 2
              ? 0.264
              : -0.262;
    camera.position.set(dist * Math.sin(angle), y + dist * 0.044, dist * Math.cos(angle));
    camera.lookAt(0, y, w ? 0 : 0.38);
    if (++n === 3)
      requestAnimationFrame(async () => {
        const output = document.createElement('canvas');
        output.width = 500;
        output.height = 300;
        const c = output.getContext('2d')!;
        const hue = w ? '#' + w[0] : hero.accentColor;
        const g = c.createRadialGradient(245, 117, 40, 245, 150, 317);
        g.addColorStop(0, '#fff5b7');
        g.addColorStop(0.41, w ? '#' + w[1] : '#ffa365');
        g.addColorStop(0.82, hue);
        g.addColorStop(1, '#201534');
        c.fillStyle = wide ? '#144551' : g;
        c.fillRect(0, 0, 500, 300);
        if (!wide) {
          c.save();
          c.translate(250, 151);
          c.strokeStyle = '#fff9ba96';
          for (const r of [165, 174, 204, 212]) {
            c.beginPath();
            c.arc(0, 0, r, 0, 7);
            c.stroke();
          }
          for (let j = 0; j < 56; j++) {
            c.rotate(Math.PI / 28);
            c.beginPath();
            c.moveTo(174, -10);
            c.lineTo(204, 0);
            c.lineTo(174, 10);
            c.stroke();
          }
          c.restore();
          for (let j = 0; j < 53; j++) {
            c.fillStyle = '#fff8cfa8';
            c.beginPath();
            c.arc((j * 137) % 501, (j * 79) % 291, 1 + (j % 5), 0, 7);
            c.fill();
          }
        }
        c.shadowColor = '#2812249c';
        c.shadowBlur = 6;
        c.shadowOffsetY = 5;
        c.drawImage(gl.domElement, 0, 0, 500, 300);
        await window.save(id, output.toDataURL('image/jpeg', 0.94));
        if (!location.search.includes('tanvien') && i < list.length - 1) next(i + 1);
      });
  });
  return (
    <HeroModel3D
      key={id}
      preview
      heroId={id}
      team="player"
      animState={casting ? 'cast' : location.search.includes('firing') ? 'attack' : 'idle'}
      scrub={
        casting
          ? (contact(id) * PREVIEW_CAST) / CAST_SECONDS
          : location.search.includes('firing')
            ? 0.345
            : 0.37
      }
      star={1}
    />
  );
}
createRoot(document.querySelector('#app')!).render(
  <Canvas gl={{ preserveDrawingBuffer: true, alpha: true, antialias: true }} camera={{ fov: 36 }}>
    <Gallery />
  </Canvas>,
);
