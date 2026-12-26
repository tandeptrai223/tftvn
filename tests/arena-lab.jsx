// Render the real React/Three arena at a fixed workload. The synthetic cast
// clock deliberately has no AI: this fixture measures rendering, not simulation.
import { createRoot } from 'react-dom/client';
import { ArenaScene } from '../src/components/ArenaScene';
import { initCombatState } from '../src/engine/combat';
import { CAST_SECONDS, contact } from '../src/engine/actionTime';
import { EXPANSION } from '../src/data/heroes';
import '../src/styles/index.css';
import '../src/styles/hue.css';
import '../src/styles/ink.css';

const ids = [9, 10, 7, 18, 23, 12, 20, 21, 14, 22, 25, 29, 15, 2, 6, 26, 27, 28].map((i) => EXPANSION[i].id);
const slot = (i) => ({ row: i < 5 ? 4 : 6, col: [1, 2, 3, 4, 5, 0, 2, 4, 6][i] });
const roster = ids.slice(0, 9).map((heroId, i) => ({
  heroId,
  uid: 'a' + i,
  star: 1,
  location: { kind: 'board', ...slot(i) },
}));
const foes = ids.slice(9).map((heroId, i) => ({
  heroId,
  star: 1,
  row: 7 - slot(i).row,
  col: slot(i).col,
}));
const battle = initCombatState(roster, foes, undefined, true);
const count = Math.min(18, Math.max(0, Number(new URLSearchParams(location.search).get('casts')) || 0));
const order = [6, 15, 7, 12, 1, 10, 8, 14, 5, 13, 0, 9, 2, 11, 3, 16, 4, 17];
battle.vfx = order.slice(0, count).map((i) => {
  const u = battle.units[i],
    v = battle.units[(i + 9) % 18];
  return {
    id: 'fx' + i,
    kind: 'signature',
    shooter: u.uid,
    hero: u.heroId,
    star: 1,
    x: v.x,
    z: v.z,
    color: '#fff',
    age: 0,
    duration: 1.1,
  };
});
const noop = () => {};
const root = createRoot(document.getElementById('lab'));
root.render(
  <div style={{ width: '100vw', height: '100vh', display: 'grid' }}>
    <ArenaScene
      roster={roster}
      cap={9}
      sandbox={false}
      onSelectUnit={noop}
      onDropUnit={noop}
      pet="nghe"
      prize={null}
      onPickup={noop}
      equipment={{}}
      phase="combat"
      waveEnemies={foes}
      combat={battle}
      selectedUid={null}
      onInspectEnemy={noop}
    />
  </div>,
);
const samples = [];
let frame = -30,
  last;
function step(time) {
  if (document.querySelectorAll('.unit-hud').length >= 18) {
    if (frame >= 0) samples.push(time - last);
    for (let i = 0; i < count; i++) {
      const v = battle.vfx[i];
      // Each sample includes all casts, sweeping through the same contact region.
      v.age = contact(v.hero) + (((frame % 24) + 24) % 24) * 0.017 - 0.12;
      battle.units[order[i]].castAnim = Math.max(0, CAST_SECONDS - v.age);
    }
    if (++frame >= 96) {
      const canvas = document.querySelector('canvas');
      const gl = canvas.getContext('webgl2');
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      window.arenaResult = {
        casts: count,
        ids,
        samples,
        renderer: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        resolution: [canvas.width, canvas.height],
      };
      return;
    }
    last = time;
  }
  requestAnimationFrame(step);
}
requestAnimationFrame(step);
