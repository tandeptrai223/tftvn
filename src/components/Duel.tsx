import { useState, useEffect, useRef } from 'react';
import { HERO_MAP } from '../data/heroes';
import { savedPet } from '../data/pets';
import type { Seat, DuelMove, DuelView } from '../engine/duel';
import { getSellValue, MAX_LEVEL, LEVEL_XP_REQ } from '../engine/economy';
import { ArenaScene } from './ArenaScene';
import './duel.css';

const key = 'hoi-lang.1v1';
const enabled = !!document.querySelector('meta[name="duel-server"]');
function resume(): Seat | null {
  try {
    return enabled ? JSON.parse(sessionStorage.getItem(key) || 'null') : null;
  } catch {
    return null;
  }
}
type Request = DuelMove | { action: 'create' | 'sync' } | { action: 'join'; code: string };
export function Duel() {
  const [v, show] = useState<DuelView>(),
    [code, edit] = useState(''),
    [error, notice] = useState(''),
    [busy, setBusy] = useState(false);
  const [seconds, countDown] = useState(0);
  const [uid, select] = useState<string | null>(null),
    [pet] = useState(savedPet);
  const seat = useRef<Seat | null>(null),
    snapshot = useRef<DuelView | undefined>(undefined);
  const queue = useRef(Promise.resolve()),
    [lost, offline] = useState(false);
  function send(c: Request) {
    const sync = c.action === 'sync';
    const at = snapshot.current;
    const command = { ...c, ...seat.current, round: at?.round, seq: (at?.seq ?? 0) + 1 };
    if (!sync) {
      setBusy(true);
      notice('');
    }
    queue.current = queue.current.then(async () => {
      try {
        const res = await fetch('/duel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(command),
          signal: AbortSignal.timeout(4000),
        });
        const view: DuelView & { error?: string } = await res.json();
        offline(false);
        if (!res.ok) {
          if (sync) {
            seat.current = null;
            sessionStorage.removeItem(key);
            show(undefined);
            snapshot.current = undefined;
          }
          notice(view.error || 'Không thể vào phòng.');
          return;
        }
        if (view.token) {
          seat.current = { token: view.token, code: view.code };
          sessionStorage.setItem(key, JSON.stringify(seat.current));
          delete view.token;
        }
        const prev = snapshot.current;
        if (view.phase !== prev?.phase) {
          select(null);
          notice('');
        }
        // The animation hooks and weapon sockets follow long-lived unit objects.
        // Refresh their data in place, including removal of expired optional effects.
        if (view.battle && prev?.battle && view.round === prev.round) {
          const units = new Map(prev.battle.units.map((u) => [u.uid, u]));
          view.battle.units = view.battle.units.map((unit) => {
            const current = units.get(unit.uid);
            if (!current || unit.heroId !== current.heroId) return unit;
            for (const field of Object.keys(current))
              if (!(field in unit)) Reflect.deleteProperty(current, field);
            return Object.assign(current, unit);
          });
        }
        countDown(Math.max(0, Math.ceil((view.until - Date.now()) / 1000)));
        snapshot.current = view;
        if (!sync || view.phase === 'combat' || view.phase === 'prep' || view.phase !== prev?.phase)
          show(view);
      } catch {
        offline(true);
      } finally {
        if (!sync) setBusy(false);
      }
    });
    return queue.current;
  }
  useEffect(() => {
    seat.current = resume();
    let stopped = false,
      timer = 0;
    async function poll() {
      if (seat.current) await send({ action: 'sync' });
      if (!stopped) timer = window.setTimeout(poll, snapshot.current?.phase === 'combat' ? 80 : 400);
    }
    timer = window.setTimeout(poll, 0);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, []);
  function leave() {
    sessionStorage.removeItem(key);
    location.replace(location.pathname + '?home');
  }
  const back = <button onClick={leave}>Về sảnh</button>;
  const info = (
    <strong role="status">
      {lost ? 'Mất kết nối máy chủ. ' + (v ? 'Đang kết nối lại…' : 'Hãy kiểm tra máy chủ local.') : error}
    </strong>
  );
  if (!v || v.phase === 'waiting')
    return (
      <main className="duelHall">
        <article>
          <small>SƠN THỦY　◆　HỘI LÀNG</small>
          <h1>Giao đấu 1v1</h1>
          {!enabled ? (
            <p>Mở máy chủ bằng npm run duel sau khi build, rồi vào http://127.0.0.1:4178</p>
          ) : v ? (
            <>
              <p>Mã phòng</p>
              <b data-room>{v.code}</b>
              <p>Đang chờ đối thủ. Mở sảnh trong cửa sổ thứ hai trên cùng máy rồi nhập mã này.</p>
            </>
          ) : (
            <>
              <p>
                Hai người cùng máy · 20 máu mỗi bên
                <br />
                35 giây xếp quân · Tự động giao tranh
              </p>
              <button className="seal" disabled={busy} onClick={() => send({ action: 'create' })}>
                Tạo phòng
              </button>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send({ action: 'join', code });
                }}
              >
                <input
                  aria-label="Mã phòng"
                  placeholder="Mã 6 số"
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={(e) => edit(e.target.value.replace(/\D/g, ''))}
                />
                <button disabled={busy || code.length !== 6}>Vào phòng</button>
              </form>
            </>
          )}
          {info}
          {back}
        </article>
      </main>
    );
  const prep = v.phase === 'prep',
    me = v.seats[v.seat],
    locked = busy || lost || !prep || me.ready;
  const hero = v.roster.find((u) => u.uid === uid);
  const status = prep
    ? me.ready
      ? 'Đang chờ đối thủ'
      : 'Xếp quân'
    : v.phase === 'combat'
      ? 'Giao tranh'
      : (v.lastWinner === v.seat ? 'Thắng' : 'Thua') + (v.phase === 'end' ? ' trận' : ' vòng');
  return (
    <main className="duelHall" data-phase={v.phase}>
      <header>
        {back}
        <span>
          Phòng {v.code}　·　Vòng {v.round}
        </span>
        {v.seats.map((s, i) => (
          <b key={i}>
            {i === v.seat ? 'Bạn' : 'Đối thủ'} · {i ? 'Đỏ ↑' : 'Xanh ↓'}　♥ {s.hp}{' '}
            {prep && s.ready ? '✓' : ''}
          </b>
        ))}
        <em>
          {status} {prep && seconds}
        </em>
      </header>
      <div className="duelBoard">
        <ArenaScene
          pet={pet}
          prize={null}
          onPickup={() => {}}
          equipment={{}}
          phase={prep ? 'prep' : v.phase === 'combat' ? 'combat' : 'round_end'}
          roster={prep ? v.roster : []}
          waveEnemies={[]}
          combat={v.battle ?? null}
          selectedUid={uid}
          cap={v.level}
          sandbox={false}
          onInspectEnemy={() => {}}
          onSelectUnit={(id) => {
            if (!locked) select(id === uid ? null : id);
          }}
          onDropUnit={(id, to) => {
            if (!locked && to)
              send(to === 'sell' ? { action: 'sell', uid: id } : { action: 'move', uid: id, to });
          }}
        />
        {info}
      </div>
      {prep ? (
        <footer>
          <section>
            <b>
              {v.gold} vàng　·　Cấp {v.level}{' '}
              {v.level < MAX_LEVEL && '(' + v.xp + '/' + LEVEL_XP_REQ[v.level] + ' KN)'}
            </b>
            <button
              disabled={locked || v.gold < 4 || v.level === MAX_LEVEL}
              onClick={() => send({ action: 'xp' })}
            >
              +4 KN · 4 vàng
            </button>
            <button disabled={locked || v.gold < 2} onClick={() => send({ action: 'roll' })}>
              Đổi · 2 vàng
            </button>
            {hero ? (
              <button disabled={locked} onClick={() => send({ action: 'sell', uid: hero.uid })}>
                Bán {HERO_MAP[hero.heroId].name} · {getSellValue(hero.heroId, hero.star)}
              </button>
            ) : (
              <span>Kéo để xếp · Chọn để bán</span>
            )}
            <button disabled={locked} className="seal" onClick={() => send({ action: 'ready' })}>
              Sẵn sàng
            </button>
          </section>
          <div className="duelShop">
            {v.shop.map(({ heroId, bought }, slot) => {
              const h = heroId && !bought ? HERO_MAP[heroId] : null;
              return (
                <button
                  key={slot}
                  disabled={locked || !h || h.cost > v.gold}
                  onClick={() => send({ action: 'buy', slot })}
                >
                  {h ? (
                    <>
                      <img src={h.portrait} alt="" />
                      <span>
                        {h.name}
                        <br />
                        <b>{h.cost} vàng</b>
                      </span>
                    </>
                  ) : (
                    'Đã bán'
                  )}
                </button>
              );
            })}
          </div>
        </footer>
      ) : (
        <footer>
          <section>
            {v.phase === 'end' ? (
              <>
                <b>{status}</b>
                {back}
              </>
            ) : (
              <span>Hai người cùng xem bàn đấu · Quân xanh ở dưới, quân đỏ ở trên</span>
            )}
          </section>
        </footer>
      )}
    </main>
  );
}
