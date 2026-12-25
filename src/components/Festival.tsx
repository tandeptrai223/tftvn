import { ImperialGate, Pavilion } from './Imperial';
import { Medal } from './Medals';
import { augments } from '../data/augments';
import { HERO_LIST, HERO_MAP, type HeroId, type TraitId } from '../data/heroes';
import { TRAIT_ORDER } from '../data/traits';
import type { LobbyPlayer } from '../engine/lobby';
import type { RosterUnit } from '../engine/types';
import { useState, useRef, useEffect, useEffectEvent } from 'react';

function shuffled<T>(list: T[]) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function kin(roster: RosterUnit[], pool: Record<HeroId, number>) {
  const board = roster.filter((u) => u.location.kind === 'board');
  const score = (t: TraitId) =>
    (board.length ? board : roster).filter((u) => HERO_MAP[u.heroId].traits.includes(t)).length;
  const lead = TRAIT_ORDER.slice(0, 13).sort((a, b) => score(b) - score(a))[0];
  return score(lead)
    ? HERO_LIST.filter((h) => h.cost === 2 && h.traits.includes(lead) && pool[h.id] > 0)
    : [];
}
function draftDeck(roster: RosterUnit[], pool: Record<HeroId, number>, chosen: number[]) {
  const tier = ['Bạc', 'Vàng', 'Kim Cương'][chosen.length];
  const eligible = shuffled(
    augments.filter(
      (a) =>
        !chosen.includes(a.id) &&
        (!a.hero || (tier === 'Vàng' && roster.some(u => u.heroId === a.hero))) &&
        (!a.trait || roster.some((u) => HERO_MAP[u.heroId].traits.includes(a.trait!))) &&
        (a.id !== 4 || kin(roster, pool).reduce((n, h) => n + pool[h.id], 0) >= 2) &&
        (a.id !== 6 || pool.ca_ong > 0) &&
        (a.id !== 16 || HERO_LIST.some((h) => h.cost === 4 && pool[h.id] > 0)),
    ),
  );
  // Reserve one opening choice for a carry, retaining the others for rerolls.
  const carries = eligible.filter(a => a.hero);
  return [
    ...carries.slice(0, 1),
    ...eligible.filter(a => a.tier === tier && !a.hero).slice(0, 2),
    ...carries.slice(1),
    ...eligible.filter(a => a.tier === tier && !a.hero).slice(2),
    ...eligible.filter((a) => a.tier !== tier && a.tier !== 'Kim Cương'),
  ];
}
export function newDraft(...args: Parameters<typeof draftDeck>) {
  const deck = draftDeck(...args);
  return { choices: deck.slice(0, 3), spares: deck.slice(3), left: 2 };
}
export function offers(...args: Parameters<typeof draftDeck>) {
  return newDraft(...args).choices;
}
export function replaceCore(draft: ReturnType<typeof newDraft>, slot: number) {
  const { choices, spares, left } = draft;
  if (!left || !spares.length || !choices[slot]) return draft;
  const same = spares.findIndex((a) => a.tier === choices[slot].tier);
  const next = same < 0 ? 0 : same;
  // Only recycle a discarded core if all eligible alternatives have been shown.
  const remaining = spares.filter((_, i) => i !== next);
  return {
    choices: choices.map((a, i) => (i === slot ? spares[next] : a)),
    spares: remaining.length ? remaining : [choices[slot]],
    left: left - 1,
  };
}
export function CoreTimer({ expire }: { expire: () => void }) {
  const [remaining, setRemaining] = useState(15);
  const end = useEffectEvent(expire);
  useEffect(() => {
    const deadline = performance.now() + 15000;
    let timer = 0;
    function tick() {
      const left = deadline - performance.now();
      if (left <= 0) {
        end();
        return;
      }
      const seconds = Math.ceil(left / 1000);
      setRemaining(seconds);
      timer = window.setTimeout(tick, Math.max(1, left - (seconds - 1) * 1000));
    }
    tick();
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <span role="timer" aria-label="Thời gian chọn lõi" className="core-clock" data-urgent={remaining <= 5}>
      <b>{remaining}s</b>
      <span>
        <i style={{ width: (remaining / 15) * 100 + '%' }} />
      </span>{' '}
      Hết giờ tự chọn ngẫu nhiên
    </span>
  );
}

export function CoreDraft({
  roster,
  pool,
  chosen,
  pick,
}: {
  roster: RosterUnit[];
  pool: Record<HeroId, number>;
  chosen: number[];
  pick: (id: number, automatic?: boolean) => void;
}) {
  const [draft, change] = useState(() => newDraft(roster, pool, chosen));
  const { choices, left, spares } = draft;
  const done = useRef(false);
  function confirm(id?: number) {
    if (done.current) return;
    done.current = true;
    pick(id ?? choices[Math.floor(Math.random() * choices.length)].id, id === undefined);
  }
  return (
    <div className="festival royal-draft">
      <ImperialGate />
      <section>
        <Pavilion />
        <small>ĐẠI NỘI HUẾ　◆　LƯỢT {chosen.length + 1} / 3</small>
        <h2>Chọn lõi nâng cấp</h2>
        <CoreTimer expire={() => confirm()} />
        <p>
          Chọn một lõi cho đến cuối ván.{' '}
          <strong aria-live="polite">
            {!left
              ? 'Đã hết lượt đổi'
              : !spares.length
                ? 'Đã xem hết lõi phù hợp'
                : `Còn ${left} lượt đổi miễn phí`}
          </strong>
        </p>
        <div>
          {choices.map((a, i) => (
            <article key={i}>
              <button
                key={a.id}
                className="core"
                data-tier={a.tier}
                onClick={() => confirm(a.id)}
                style={{ color: a.tier === 'Bạc' ? '#cde8ff' : a.tier === 'Vàng' ? '#ffd273' : '#aea1ff' }}
              >
                <small>{a.tier}{a.hero && ' · Bản sao nhiều sao nhất'}</small>
                <div className="core-seal">
                  <Medal id={a.id} size={90} />
                </div>
                <strong>{a.name}</strong>
                <p>{a.effect}</p>
                <span className="core-take">Chọn lõi</span>
              </button>
              <button
                className="swap-core"
                disabled={!left || !spares.length}
                aria-label={'Đổi lõi ' + a.name}
                onClick={() => change((d) => replaceCore(d, i))}
              >
                ↻ Đổi lõi
                {left > 0 && spares.length > 0 && !spares.some((b) => b.tier === a.tier)
                  ? ' · ' + spares[0].tier
                  : ''}
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
export function marketOrder(players: LobbyPlayer[]) {
  return shuffled(players.filter((p) => p.alive)).sort((a, b) => a.hp - b.hp || a.streak - b.streak);
}
