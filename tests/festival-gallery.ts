// Static high-resolution turnaround and scrub fixture. Uses the production
// shader, draw buffers and pose sampler, including the low-detail board LOD.
import * as T from 'three';
import { EXPANSION } from '../src/data/heroes';
import { festivalRig } from '../src/components/models3d/festival/Pose';
const params = new URLSearchParams(location.search);
const d = Number(params.get('size')) || 244;
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(d * 6, d * 5);
renderer.setClearColor('#112533');
document.body.appendChild(renderer.domElement);
const cam = new T.OrthographicCamera(-1.34, 1.34, 1.34, -1.34, 0.1, 16);
const scene = new T.Scene();
const podium = new T.Mesh(
  new T.CylinderGeometry(0.625, 0.66, 0.06, 32),
  new T.MeshBasicMaterial({ color: '#2a5259' }),
);
podium.position.y = -0.03;
scene.add(podium);
const rim = new T.Mesh(
  new T.TorusGeometry(0.627, 0.012, 5, 64),
  new T.MeshBasicMaterial({ color: '#dcad61' }),
);
rim.rotation.x = Math.PI / 2;
scene.add(rim);
const live = { transformed: false };
const rigs = EXPANSION.map((h) => {
  const span = document.createElement('span');
  span.textContent = h.name;
  document.getElementById('names')!.appendChild(span);
  return festivalRig(h.id, !params.has('board'), 1, live as never);
});
renderer.setScissorTest(true);
function draw(mode = 'idle', p = 0.5, angle = 0.325, alt = false) {
  cam.position.set(5 * Math.sin(angle), params.has('board') ? 4.3 : 2.25, 5 * Math.cos(angle));
  cam.lookAt(0, 0.955, 0);
  live.transformed = alt;
  for (let i = 0; i < rigs.length; i++) {
    const { root, pose } = rigs[i];
    pose(0.33 + p * 0.55, mode, p, false);
    scene.add(root);
    const x = (i % 6) * d,
      y = (4 - Math.floor(i / 6)) * d;
    renderer.setViewport(x, y, d, d);
    renderer.setScissor(x, y, d, d);
    renderer.render(scene, cam);
    scene.remove(root);
  }
}
draw();
Object.assign(window, { draw });
