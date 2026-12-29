import React from 'react';
import { ChevronsUp, Lock, RefreshCw, Unlock } from 'lucide-react';
import { COST_COLORS, HERO_LIST, HERO_MAP, type HeroId } from '../data/heroes';
import { TraitBadge } from './TraitPanel';
import {
  purchaseMergeTiming,
  getSellValue,
  LEVEL_XP_REQ,
  SHOP_ODDS,
  xpMarks,
  XP_PER_PURCHASE,
  XP_PER_BATTLE,
  XP_COST,
  MAX_LEVEL,
} from '../engine/economy';
import type { GameMode, GamePhase, RosterUnit, ShopSlot } from '../engine/types';

function Coin() {
  return (
    <svg aria-hidden="true" className="cash" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="15" stroke="#ffe6a6" fill="#995312" />
      <circle cx="16" cy="16" r="13.7" fill="url(#cash-shine)" />
      <path
        d="M16 5a11 11 0 1 0 .01 0M11.5 11.5h9v9h-9z"
        fill="#c38026"
        fillRule="evenodd"
        stroke="#854015"
      />
      <path d="M12 12h8v8h-8z" fill="#431a14" stroke="#ffdc78" strokeWidth="1.6" />
      <path stroke="#ffe199" strokeWidth="2" d="M16 6v4m0 12v4M6 16h4m12 0h4" />
    </svg>
  );
}
interface ShopBarProps {
  mode: GameMode;
  phase: GamePhase;
  free: number;
  cap: number;
  gold: number;
  level: number;
  xp: number;
  shop: ShopSlot[];
  shopLocked: boolean;
  roster: RosterUnit[];
  onSell: (unit: RosterUnit) => void;
  onBuyXp: () => void;
  onRoll: () => void;
  onToggleLock: () => void;
  onBuyShopSlot: (index: number) => void;
  onSandboxAddHero: (heroId: HeroId, ultimate?: boolean) => void;
  onSandboxClearEnemies?: () => void;
  onInspectHero: (heroId: HeroId) => void;
}

export const ShopBar: React.FC<ShopBarProps> = ({
  mode,
  phase,
  gold,
  free,
  cap,
  level,
  xp,
  shop,
  shopLocked,
  roster,
  onSell,
  onBuyXp,
  onRoll,
  onToggleLock,
  onBuyShopSlot,
  onSandboxAddHero,
  onInspectHero,
}) => {
  const trading = phase === 'prep' || phase === 'combat' || phase === 'round_end';
  const [selling, setSelling] = React.useState(false);
  React.useEffect(() => setSelling(false), [phase]);
  const bench = roster.filter((u) => u.location.kind === 'bench');
  const xpReq = LEVEL_XP_REQ[level];
  const odds = SHOP_ODDS[Math.min(MAX_LEVEL, Math.max(1, level))];
  const interest = Math.min(cap, Math.floor(gold / 10));

  const owned = new Set(roster.map((u) => u.heroId));

  return (
    <footer className={mode === 'sandbox' ? 'shop-bar' : 'shop-bar royal-market'}>
      <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="cash-shine" x2=".35" y2="1">
            <stop stopColor="#fffbcc" />
            <stop offset=".47" stopColor="#ffe37d" />
            <stop offset="1" stopColor="#cf7c20" />
          </linearGradient>
        </defs>
      </svg>
      {mode !== 'sandbox' &&
        ['tl', 'tr', 'bl', 'br'].map((c) => (
          <svg aria-hidden="true" key={c} className={'market-corner ' + c} viewBox="0 0 165 99">
            <use href="#rim-scroll" />
          </svg>
        ))}
      {mode === 'sandbox' ? (
        <div className="sandbox-tray">
          <div className="sandbox-meta">
            <span className="sandbox-title">Thêm nhanh tướng (miễn phí):</span>
            <span className="sandbox-hint">
              Shift + bấm tướng 5 vàng để thử chiêu 3★ • Kéo xuống đây để xóa
            </span>
          </div>
          <div className="sandbox-hero-strip">
            {HERO_LIST.map((h) => (
              <button
                key={h.id}
                id={`spawn-${h.id}`}
                className="sb-hero-btn"
                style={{ borderColor: COST_COLORS[h.cost] }}
                onClick={(e) => onSandboxAddHero(h.id, e.shiftKey && h.cost === 5)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  onInspectHero(h.id);
                }}
                title={`${h.name} (${h.cost}g) — ${h.skill.name}: ${h.skill.shortDesc}`}
              >
                <img src={h.portrait} alt={h.name} />
                <div className="sb-hero-info">
                  <span className="sb-hero-name">{h.name}</span>
                  <span className="sb-hero-tag">{h.skill.tag}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Left control column: Level / XP / Roll */}
          <div className="shop-controls">
            <div
              className="xp-meter"
              title={
                xpReq
                  ? 'Còn ' +
                    (xpReq - xp) +
                    ' XP lên cấp ' +
                    (level + 1) +
                    ' · +' +
                    XP_PER_BATTLE +
                    ' XP mỗi trận · Mỗi vạch ' +
                    XP_PER_PURCHASE +
                    ' XP'
                  : 'Đã đạt cấp tối đa'
              }
            >
              <div className="level-row">
                <div className="level-badge">Cấp {level}</div>
                <div className="xp-text">{level >= MAX_LEVEL ? 'Tối đa' : `${xp}/${xpReq} XP`}</div>
              </div>
              <div
                className="xp-bar-track"
                role="progressbar"
                aria-label="Kinh nghiệm"
                aria-valuemin={0}
                aria-valuemax={xpReq || 1}
                aria-valuenow={xpReq ? xp : 1}
                aria-valuetext={xpReq ? xp + ' / ' + xpReq + ' XP' : 'Tối đa'}
              >
                <div className="xp-bar-fill" style={{ width: xpReq ? (100 * xp) / xpReq + '%' : '100%' }} />
                {xpMarks(xpReq).map((n) => (
                  <i key={n} data-xp={n} style={{ left: (100 * n) / xpReq + '%' }} />
                ))}
              </div>
            </div>
            <div className="ctrl-btns">
              <button
                id="btn-buy-xp"
                className="ctrl-btn xp"
                disabled={!trading || gold < XP_COST || level >= MAX_LEVEL}
                onClick={onBuyXp}
                title="Mua 4 kinh nghiệm (4 vàng)"
              >
                <ChevronsUp size={18} />
                <span>+{XP_PER_PURCHASE} XP</span>
                <b>
                  {XP_COST}
                  <Coin />
                </b>
              </button>
              <button
                id="btn-roll"
                className="ctrl-btn roll"
                disabled={!trading || (!free && gold < 2)}
                onClick={() => {
                  setSelling(false);
                  onRoll();
                }}
                title="Đổi 5 tướng cửa hàng (2 vàng)"
              >
                <RefreshCw size={14} />
                <span>{free ? 'Miễn phí ×' + free : 'Đổi tướng'}</span>
                {!free && (
                  <b>
                    2<Coin />
                  </b>
                )}
              </button>
            </div>
          </div>

          {/* Center 5 Shop Cards */}
          {selling && phase === 'combat' ? (
            <div className="live-sales">
              <strong>Chọn tướng dự bị để bán</strong>
              <div>
                {bench.length === 0
                  ? 'Hàng chờ trống'
                  : bench.map((u) => (
                      <button
                        key={u.uid}
                        data-sell={u.uid}
                        onClick={() => {
                          onSell(u);
                          setSelling(false);
                        }}
                      >
                        <img src={HERO_MAP[u.heroId].portrait} alt="" />
                        <span>
                          {HERO_MAP[u.heroId].name}
                          <small>Dự bị · {'★'.repeat(u.star)}</small>
                        </span>
                        <b>+{getSellValue(u.heroId, u.star)}</b>
                      </button>
                    ))}
              </div>
            </div>
          ) : (
            <div className="shop-cards">
              {shop.map((slot, idx) => {
                if (!slot.heroId || slot.bought) {
                  return (
                    <div key={idx} className="shop-card empty">
                      <span>Đã mua</span>
                    </div>
                  );
                }
                const hero = HERO_MAP[slot.heroId];
                const canAfford = gold >= hero.cost;
                const isPair = owned.has(hero.id);
                const timing = purchaseMergeTiming(roster, hero.id, phase === 'combat');

                return (
                  <button
                    key={idx + '-' + hero.id}
                    id={`shop-slot-${idx}`}
                    className={`shop-card ${!canAfford ? 'locked-gold' : ''} ${isPair ? 'is-pair' : ''}`}
                    data-cost={hero.cost}
                    style={{ '--cost-color': COST_COLORS[hero.cost] } as React.CSSProperties}
                    onClick={() => {
                      if (trading && canAfford) onBuyShopSlot(idx);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      onInspectHero(hero.id);
                    }}
                    aria-disabled={!trading || !canAfford}
                    title={`${hero.name} (${hero.cost} vàng) — Chuột phải để xem chi tiết chiêu thức`}
                  >
                    <div className="sc-img-wrap">
                      <img src={hero.portrait} alt={hero.name} />
                      {isPair && (
                        <span className="sc-pair-tag">
                          {timing === 'now' ? '★ LÊN SAO' : timing === 'after' ? '★ SAU TRẬN' : 'ĐÃ CÓ'}
                        </span>
                      )}
                      {!canAfford && <span className="sc-short-tag">THIẾU {hero.cost - gold} VÀNG</span>}
                      <span className="sc-cost">
                        {hero.cost}
                        <Coin />
                      </span>
                    </div>
                    <div className="sc-body">
                      <div className="sc-name">{hero.name}</div>
                      <div className="sc-traits">
                        {hero.traits.map((t) => (
                          <TraitBadge id={t} key={t} variant="shop" />
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Right column: Gold / Interest / Lock / Sell */}
      <div className="shop-economy">
        {mode !== 'sandbox' && (
          <>
            <div className="gold-readout">
              <Coin />
              <span className="gold-num">{gold}</span>
              <span
                className="interest-badge"
                title="Lãi giữ tiền cuối vòng (+1 mỗi 10 vàng, tùy lõi kinh tế)"
              >
                +{interest} lãi
              </span>
            </div>
            <div className="odds-mini" title="Tỉ lệ xuất hiện theo giá 1-5 vàng">
              {odds.map((o, i) => (
                <span
                  key={i}
                  title={`${i + 1} vàng · ${o}%`}
                  style={{ color: COST_COLORS[(i + 1) as 1 | 2 | 3 | 4 | 5] }}
                >
                  <i />
                  {o}%
                </span>
              ))}
            </div>
            <div className="trade-actions">
              {phase === 'combat' && (
                <button
                  id="btn-sell"
                  className="mini-action"
                  aria-pressed={selling}
                  onClick={() => setSelling(!selling)}
                >
                  {selling ? 'Mua' : 'Bán'}
                </button>
              )}
              <button
                id="btn-lock-shop"
                aria-pressed={shopLocked}
                className={`mini-action ${shopLocked ? 'active' : ''}`}
                onClick={onToggleLock}
                title={shopLocked ? 'Mở khóa cửa hàng' : 'Giữ tướng qua vòng sau'}
              >
                {shopLocked ? <Lock size={13} /> : <Unlock size={13} />}
                <span>
                  {phase === 'combat'
                    ? shopLocked
                      ? 'Đã giữ'
                      : 'Giữ'
                    : shopLocked
                      ? 'Đã khóa'
                      : 'Khóa shop'}
                </span>
              </button>
            </div>
          </>
        )}
      </div>
    </footer>
  );
};
