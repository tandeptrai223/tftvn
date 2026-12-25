import { useState } from 'react';
import { X } from 'lucide-react';
import { HERO_MAP } from '../data/heroes';
import { shards, effects, itemName, pair, relics, type Gear } from '../data/quest';
import type { RosterUnit } from '../engine/types';
import { BENCH_SIZE, BOARD_COLS, BOARD_ROWS, PLAYER_ROW_START } from '../engine/hex';
import { Item } from './Inventory';
import './home-board.css';

export function HomeBoard({
  roster,
  gear,
  close,
  seconds,
  part,
  practice,
}: {
  roster: RosterUnit[];
  gear: Gear;
  close: () => void;
  seconds: number;
  part?: number;
  practice: boolean;
}) {
  const [focus, select] = useState<string>();
  const board = roster.filter((u) => u.location.kind === 'board');
  const bench = roster.filter((u) => u.location.kind === 'bench');
  const current = roster.find((u) => u.uid === focus);
  function cell(u: RosterUnit | undefined, key: number) {
    if (!u) return <i key={key} />;
    const h = HERO_MAP[u.heroId],
      equipment = gear.equipped[u.uid] ?? [];
    return (
      <button
        key={key}
        aria-label={h.name + ' ' + u.star + ' sao'}
        aria-pressed={focus === u.uid}
        onMouseEnter={() => select(u.uid)}
        onFocus={() => select(u.uid)}
        onClick={() => select(u.uid)}
      >
        <img src={h.portrait} alt="" />
        <b>{'★'.repeat(u.star)}</b>
        <span>
          {equipment.map((id) => (
            <Item key={id} id={id} size={14} />
          ))}
        </span>
      </button>
    );
  }
  return (
    <aside className="home-peek" id="home-peek" aria-label="Sân nhà">
      <div className="peek-title">
        <strong>{practice ? 'Sân nhà mẫu' : 'Sân nhà'}</strong>
        <span>{seconds}s</span>
        <button aria-label="Đóng sân nhà" onClick={close}>
          <X size={20} />
        </button>
      </div>
      <h3>Trên sân · {board.length}</h3>
      <div className="peek-board">
        {Array.from({ length: BOARD_ROWS - PLAYER_ROW_START }, (_, r) => (
          <div key={r}>
            {Array.from({ length: BOARD_COLS }, (_, c) =>
              cell(
                board.find(
                  (u) =>
                    u.location.kind === 'board' &&
                    u.location.row === r + PLAYER_ROW_START &&
                    u.location.col === c,
                ),
                c,
              ),
            )}
          </div>
        ))}
      </div>
      <h3>
        Hàng chờ · {bench.length}/{BENCH_SIZE}
      </h3>
      <div className="peek-bench">
        {Array.from({ length: BENCH_SIZE }, (_, i) =>
          cell(
            bench.find((u) => u.location.kind === 'bench' && u.location.slot === i),
            i,
          ),
        )}
      </div>
      <div className="peek-unit">
        {current ? (
          <>
            <b>
              {HERO_MAP[current.heroId].name} {'★'.repeat(current.star)}
            </b>{' '}
            · {gear.equipped[current.uid]?.map(itemName).join(' · ') || 'Chưa có đồ'}
          </>
        ) : (
          'Chạm vào tướng để xem trang bị'
        )}
      </div>
      <h3>Mảnh trong kho · {gear.stock.reduce((n, v) => n + v, 0)}</h3>
      {part !== undefined && (
        <div className="peek-pair">
          Ghép với <b>{shards[part]}</b>
        </div>
      )}
      <div className="peek-stock">
        {gear.stock.map((n, i) => {
          if (!n) return null;
          const recipe = part === undefined ? undefined : relics[pair(i, part)];
          return (
            <div key={i}>
              <Item id={-1 - i} size={29} />
              <div>
                {shards[i]} ×{n}
                <small>{recipe ? '→ ' + recipe.name : effects[i]}</small>
              </div>
            </div>
          );
        })}
      </div>
      {!gear.stock.some(Boolean) && <small>Kho không còn mảnh rời.</small>}
      {gear.stored.length > 0 && (
        <>
          <h3>Thần khí trong kho</h3>
          {gear.stored.map((id, i) => (
            <div className="peek-relic" key={i}>
              <Item id={id} size={22} /> {itemName(id)}
            </div>
          ))}
        </>
      )}
    </aside>
  );
}
