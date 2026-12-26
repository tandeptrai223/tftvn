import { serve } from '../server/local.mjs';
import { createServer } from 'vite';
import assert from 'node:assert/strict';
const http = await serve(0);
const origin = 'http://127.0.0.1:' + http.address().port;
async function post(command, status = 200) {
  const resp = await fetch(origin + '/duel', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin },
    body: JSON.stringify(command),
  });
  const view = await resp.json();
  assert.equal(resp.status, status, view.error);
  return view;
}
try {
  assert.match(await (await fetch(origin)).text(), /duel-server/);
  const a = await post({ action: 'create' });
  const one = { code: a.code, token: a.token };
  const b = await post({ action: 'join', code: a.code });
  const two = { code: b.code, token: b.token };
  assert.equal(b.seat, 1);
  assert(!JSON.stringify(b).includes(one.token));
  assert(!JSON.stringify(b).includes(a.roster[0].uid));
  await post({ action: 'join', code: a.code }, 400);
  const other = await post({ action: 'create' });
  await post({ action: 'sync', ...one, code: other.code }, 400);
  await post({ action: 'sync', ...one, token: 'fake' }, 400);
  const c = { ...one, round: 1, seq: 1 };
  await post({ ...c, action: 'sell', uid: b.roster[0].uid }, 400);
  await post({ ...c, action: 'move', uid: a.roster[0].uid, to: { kind: 'board', row: -1, col: 2 } }, 400);
  await post({ ...c, action: 'ready', round: 2 }, 400);
  await post({ ...c, action: 'buy', slot: 55 }, 400);
  const purchase = { ...c, action: 'buy', slot: 0, gold: 99999, hp: 99999, star: 3 };
  const paid = await post(purchase);
  assert(paid.gold < 6 && paid.roster.length === 2 && paid.seats[0].hp === 20);
  await post(purchase, 400);
  const resumed = await post({ ...one, action: 'sync' });
  assert.deepEqual(resumed, paid);
  assert(!resumed.token);
  const moved = await post({
    ...c,
    seq: 2,
    action: 'move',
    uid: a.roster[0].uid,
    to: { kind: 'bench', slot: 3 },
  });
  assert.equal(moved.roster[0].location.slot, 3);
  await post({ ...c, seq: 3, action: 'sell', uid: a.roster[0].uid });
  await post({ ...c, seq: 4, action: 'ready' });
  await post({ ...c, seq: 5, action: 'roll' }, 400);
  await post({ ...two, round: 1, seq: 1, action: 'xp' });
  const fighting = await post({ ...two, round: 1, seq: 2, action: 'ready' });
  assert.equal(fighting.phase, 'combat');
  await post({ ...c, seq: 5, action: 'buy', slot: 1 }, 400);
  const reconnect = await post({ ...one, action: 'sync' });
  assert.deepEqual(
    reconnect.battle.units.map((x) => x.uid),
    fighting.battle.units.map((x) => x.uid),
  );
  assert(!JSON.stringify(reconnect).includes(two.token));
  console.log('HTTP 1v1: hidden state, room separation, order, move, sell, xp, ready, reconnect OK');
} finally {
  http.close();
}
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { Rooms } = await vite.ssrLoadModule('/server/rooms.ts');
  const rooms = new Rooms();
  const a = rooms.request({ action: 'create' }, 0);
  const b = rooms.request({ action: 'join', code: a.code }, 0);
  let result;
  for (let t = 1000; t <= 1600000; t += 1000) {
    rooms.advance(t);
    const get = (p) => rooms.request({ action: 'sync', code: p.code, token: p.token }, t);
    const view = get(a);
    assert.deepEqual(view.seats, get(b).seats);
    if (view.phase === 'end') {
      result = view;
      assert.equal(view.winner, get(b).winner);
      assert.equal(view.seats[1 - view.winner].hp, 0);
      break;
    }
  }
  assert(result?.round >= 2);
  rooms.advance(3000000);
  assert.throws(() => rooms.request({ action: 'sync', code: a.code, token: a.token }, 3000000), /đóng/);
  console.log('Full game via server clock incl timeout and expiry OK');
} finally {
  await vite.close();
}
