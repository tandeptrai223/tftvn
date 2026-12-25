import * as THREE from 'three';

let turtleShellTex: THREE.CanvasTexture | null = null;
let scaleRobeTex: THREE.CanvasTexture | null = null;
let mountainRobeTex: THREE.CanvasTexture | null = null;

/** Procedural Dong Son bronze drum pattern for Kim Quy's golden carapace */
export function getTurtleShellTexture(): THREE.CanvasTexture {
  if (turtleShellTex) return turtleShellTex;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Base warm burnished gold gradient
  const grad = ctx.createRadialGradient(256, 256, 24, 256, 256, 250);
  grad.addColorStop(0, '#ffe182');
  grad.addColorStop(0.45, '#d49a2a');
  grad.addColorStop(0.85, '#8c5d19');
  grad.addColorStop(1, '#4f330d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.translate(256, 256);

  // Concentric Dong Son drum rings
  const rings = [48, 86, 128, 174, 218, 242];
  rings.forEach((r, i) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = i % 2 === 0 ? '#2b1b08' : '#2d938a';
    ctx.lineWidth = i === 4 ? 10 : 5;
    ctx.stroke();
  });

  // Central 12-point Dong Son sun star
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    const rad = i % 2 === 0 ? 44 : 18;
    const x = Math.cos(ang) * rad;
    const y = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = '#fff0b3';
  ctx.fill();
  ctx.strokeStyle = '#3b2408';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Radial hexagonal scute markings + Lac bird / geometric ticks
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(86, 0);
    ctx.lineTo(240, 0);
    ctx.strokeStyle = '#382209';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Decorative cinnabar & jade dots between rings
    ctx.fillStyle = i % 2 === 0 ? '#c93c2b' : '#289f94';
    ctx.beginPath();
    ctx.arc(151, 20, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8dfa0';
    ctx.beginPath();
    ctx.arc(196, 26, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  turtleShellTex = tex;
  return tex;
}

/** Procedural stylized ocean-scale fabric texture for Thuy Tinh */
export function getScaleRobeTexture(): THREE.CanvasTexture {
  if (scaleRobeTex) return scaleRobeTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#14384c';
  ctx.fillRect(0, 0, 256, 256);

  const r = 18;
  for (let row = -1; row < 16; row++) {
    for (let col = -1; col < 10; col++) {
      const x = col * r * 1.9 + (row % 2 === 0 ? 0 : r * 0.95);
      const y = row * r * 0.92;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI);
      ctx.fillStyle = row % 2 === 0 ? '#1b4f69' : '#164359';
      ctx.fill();
      ctx.strokeStyle = '#53c2d8';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  scaleRobeTex = tex;
  return tex;
}

/** Procedural mossy cloud-brocade texture for Son Tinh */
export function getMountainRobeTexture(): THREE.CanvasTexture {
  if (mountainRobeTex) return mountainRobeTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2d5943';
  ctx.fillRect(0, 0, 256, 256);

  // Stylized wave-mountain arcs in gold & lighter jade
  for (let row = 0; row < 8; row++) {
    const y = row * 36 + 16;
    for (let col = -1; col < 6; col++) {
      const x = col * 58 + (row % 2 === 0 ? 0 : 29);
      ctx.beginPath();
      ctx.moveTo(x - 28, y + 18);
      ctx.quadraticCurveTo(x, y - 16, x + 28, y + 18);
      ctx.strokeStyle = row % 3 === 0 ? '#d9a441' : '#64a37d';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  mountainRobeTex = tex;
  return tex;
}
