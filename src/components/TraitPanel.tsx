import React, { createContext, useContext, useState, useEffect, useRef, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { TRAIT_DEFS, TRAIT_ORDER } from '../data/traits';
import { HERO_LIST, COST_COLORS, type TraitId } from '../data/heroes';
import type { ActiveTrait, RosterUnit, ShopSlot } from '../engine/types';
import {
  Drum, Coins, Moon, Shield, Skull, CloudLightning, MountainSnow,
  Castle,
  BookOpenText,
  Flower2,
  Sun,
  VenetianMask,
  Shell,
  ShieldHalf,
  Swords,
  Slice,
  BowArrow,
  WandSparkles,
  ChessKnight,
  HeartPlus,
  Split,
  type LucideIcon,
} from 'lucide-react';

const symbols: Record<TraitId, LucideIcon> = {
  hoi_lang: Drum, phuc_loc: Coins, nguyet_duyen: Moon, tran_trach: Shield, am_phu: Skull, tu_phap: CloudLightning,
  son_thuy: MountainSnow,
  co_loa: Castle,
  co_tich: BookOpenText,
  tu_phu: Flower2,
  tu_bat_tu: Sun,
  yeu_quai: VenetianMask,
  thuy_cung: Shell,
  ho_ve: ShieldHalf,
  dau_si: Swords,
  thich_khach: Slice,
  cung_thu: BowArrow,
  thuat_si: WandSparkles,
  ky_si: ChessKnight,
  tro_chien: HeartPlus,
  doc_cuoc: Split,
};
interface Team {
  traits: ActiveTrait[];
  roster: RosterUnit[];
  shop: ShopSlot[];
}
export const TraitTeam = createContext<Team>({ traits: [], roster: [], shop: [] });
function Seal({ id, size = 18 }: { id: TraitId; size?: number }) {
  const Icon = symbols[id];
  return <Icon aria-hidden size={size} color={TRAIT_DEFS[id].color} strokeWidth={2.3} />;
}
function Guide({
  id,
  guideId,
  anchor,
  close,
  hold,
  leave,
}: {
  id: TraitId;
  guideId: string;
  anchor: HTMLElement;
  close: () => void;
  hold: () => void;
  leave: () => void;
}) {
  const { roster, traits, shop } = useContext(TraitTeam);
  const def = TRAIT_DEFS[id],
    count = traits.find((t) => t.id === id)?.count ?? 0;
  const next = def.breakpoints.find((v) => v > count);
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    function place() {
      const r = anchor.getBoundingClientRect();
      const right = r.right + el.offsetWidth + 12 < innerWidth;
      const left = right ? r.right + 5 : r.left - el.offsetWidth - 5;
      el.style.left = Math.max(6, Math.min(left, innerWidth - el.offsetWidth - 6)) + 'px';
      el.style.top = Math.max(6, Math.min(r.top - 10, innerHeight - el.offsetHeight - 8)) + 'px';
    }
    const observer = new ResizeObserver(place);
    observer.observe(el);
    place();
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', place);
    };
  }, [anchor, id, roster, shop]);
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!anchor.contains(e.target as Node) && !ref.current?.contains(e.target as Node)) close();
    }
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
    }
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', key);
    };
  }, [anchor, close]);
  const members = HERO_LIST.filter((h) => h.traits.includes(id)).flatMap((h) => {
    const owned = roster
      .filter((u) => u.heroId === h.id)
      .sort((a, b) => Number(b.location.kind === 'board') - Number(a.location.kind === 'board'));
    return Array.from({ length: id === 'ky_si' ? 2 : 1 }, (_, i) => ({
      hero: h,
      slot: i,
      status: owned[i]?.location.kind ?? 'missing',
      sale: shop.some((s) => !s.bought && s.heroId === h.id),
    }));
  });
  return createPortal(
    <aside
      ref={ref}
      className="trait-guide"
      role="tooltip"
      id={guideId}
      onClick={(e) => e.stopPropagation()}
      onMouseEnter={hold}
      onMouseLeave={leave}
    >
      <header>
        <Seal id={id} size={24} />
        <strong>{def.name}</strong>
        <b>{next ? 'Cần thêm ' + (next - count) + ' để đạt mốc ' + next : 'Đã đạt mốc tối đa'}</b>
      </header>
      <div className="trait-effects">
        <h4>Hiệu ứng theo mốc</h4>
        <p className="tt-sum">{def.summary}</p>
        {def.tiers.map((t) => (
          <div key={t.count} className={'tt-tier ' + (count >= t.count ? 'hit' : '')}>
            <strong>({t.count})</strong> {t.text}
          </div>
        ))}
      </div>
      {id === 'ky_si' && <p className="tt-sum">Đưa hai Thánh Gióng riêng biệt ra sân.</p>}
      {(['missing', 'bench', 'board'] as const).map((state) => {
        const group = members.filter((m) => m.status === state);
        if (!group.length) return null;
        return (
          <section key={state} data-status={state}>
            <h4>
              {{ missing: 'Còn thiếu', bench: 'Dự bị', board: 'Trên sân' }[state]} · {group.length}
            </h4>
            <div>
              {group.map(({ hero: h, slot, sale }) => (
                <div className="trait-member" key={h.id + slot} title={`${h.name} · ${h.cost} vàng`}>
                  <img src={h.portrait} alt="" style={{ borderColor: COST_COLORS[h.cost] }} />
                  <span>
                    {h.name}
                    <small>
                      {h.cost} vàng{sale && state === 'missing' && <em> · Đang bán</em>}
                    </small>
                  </span>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </aside>,
    document.body,
  );
}
// The HUD, shop and unit panels share one guide, but each badge renders
// its own portal so it reads the correct team (including scouted enemies).
let activeGuide: { key: string; pinned: boolean; close: () => void } | undefined;
export function TraitBadge({
  id,
  variant = 'panel',
  count = 0,
}: {
  id: TraitId;
  variant?: 'panel' | 'shop' | 'detail';
  count?: number;
}) {
  const [anchor, open] = useState<HTMLElement | null>(null);
  const guideId = React.useId();
  const timer = useRef<number | undefined>(undefined);
  const hold = () => window.clearTimeout(timer.current);
  const close = React.useCallback(() => {
    window.clearTimeout(timer.current);
    if (activeGuide?.key === guideId) activeGuide = undefined;
    open(null);
  }, [guideId]);
  function show(node: HTMLElement, pin = false) {
    if (activeGuide?.pinned && !pin) return;
    if (activeGuide && activeGuide.key !== guideId) activeGuide.close();
    hold();
    activeGuide = { key: guideId, pinned: pin, close };
    open(node);
  }
  const leave = () => {
    hold();
    if (activeGuide?.key === guideId && !activeGuide.pinned) timer.current = window.setTimeout(close, 140);
  };
  useLayoutEffect(
    () => () => {
      window.clearTimeout(timer.current);
      if (activeGuide?.key === guideId) activeGuide = undefined;
    },
    [guideId],
  );
  const def = TRAIT_DEFS[id],
    active = count >= def.breakpoints[0];
  const events = {
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
      show(e.currentTarget);
    },
    onMouseLeave: leave,
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      if (e.currentTarget.matches(':focus-visible')) {
        show(e.currentTarget);
      }
    },
    onBlur: leave,
    'aria-describedby': anchor ? guideId : undefined,
  };
  const panel = variant === 'panel';
  const tap = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    show(e.currentTarget, true);
  };
  return (
    <>
      {panel ? (
        <button
          type="button"
          {...events}
          onClick={tap}
          className={'trait-item ' + (active ? 'active' : 'inactive')}
          data-trait={id}
          title={`${def.name} · ${count}/${def.breakpoints.join('/')}`}
        >
          <span className="trait-emblem" style={{ borderColor: def.color }}>
            <Seal id={id} />
          </span>
          <span className="trait-meta">
            <span className="trait-name">{def.name}</span>
            <span className="trait-bps">
              {def.breakpoints.map((bp, i) => (
                <span key={bp} className={count >= bp ? 'hit' : ''}>
                  {i ? ' / ' : ''}
                  {bp}
                </span>
              ))}
              {(() => {
                const next = def.breakpoints.find((bp) => bp > count);
                return next ? <span className="trait-next"> · +{next - count} nữa</span> : null;
              })()}
            </span>
            <span className="trait-pips" aria-hidden="true">
              {def.breakpoints.map((bp) => (
                <i key={bp} className={count >= bp ? 'hit' : ''} />
              ))}
            </span>
          </span>
          <b>{count}</b>
        </button>
      ) : variant === 'shop' ? (
        <span {...events} onClick={tap} className="sc-trait-chip">
          <Seal id={id} size={11} />
          {def.name}
        </span>
      ) : (
        <button
          {...events}
          onClick={tap}
          className="md-trait-pill"
          style={{ borderColor: def.color, color: def.color }}
        >
          <Seal id={id} size={14} />
          {def.name}
        </button>
      )}
      {anchor && (
        <Guide id={id} guideId={guideId} anchor={anchor} hold={hold} leave={leave} close={close} />
      )}
    </>
  );
}
export const TraitPanel = () => {
  const { traits } = useContext(TraitTeam);
  const [all, setAll] = useState(false);
  const extra = all || !traits.length ? TRAIT_ORDER.filter((id) => !traits.some((t) => t.id === id)) : [];
  return (
    <aside className="trait-panel" aria-label="Tộc và hệ">
      <div className="panel-mini-title">
        Tộc hệ{' '}
        {traits.length > 0 && (
          <button aria-pressed={all} onClick={() => setAll(!all)}>
            {all ? 'Đội hình' : 'Tất cả'}
          </button>
        )}
      </div>
      <div className="trait-list">
        {traits.map((t) => (
          <TraitBadge key={t.id} id={t.id} count={t.count} />
        ))}
        {extra.map((id) => (
          <TraitBadge key={id} id={id} />
        ))}
      </div>
    </aside>
  );
};
