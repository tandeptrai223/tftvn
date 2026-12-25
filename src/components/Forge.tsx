import { useState } from 'react';
import { Item } from './Inventory';
import { Hammer, X } from 'lucide-react';
import {
  GEAR_SLOTS,
  swapRelic,
  takeOff,
  itemName,
  equipStored,
  forge,
  relics,
  shards,
  type Gear,
} from '../data/quest';
import { HERO_MAP } from '../data/heroes';
import type { RosterUnit } from '../engine/types';

export function Forge({
  gear,
  roster,
  selected,
  toolsLeft,
  removeLoadout,
  onChange,
}: {
  gear: Gear;
  roster: RosterUnit[];
  selected: string | null;
  toolsLeft: number;
  removeLoadout: (uid: string) => void;
  onChange: (g: Gear) => void;
}) {
  const [target, choose] = useState<string | null>(null);
  const [message, notify] = useState('');
  const unit = roster.find((u) => u.uid === target);
  const [slot, replace] = useState<number | null>(null);
  const free = toolsLeft === Infinity;
  const held = unit ? (gear.equipped[unit.uid] ?? []) : [];
  return (
    <>
      <button
        id="forge"
        className="forgeBtn"
        onClick={() => {
          choose(selected ?? roster[0]?.uid);
          replace(null);
          notify('');
        }}
      >
        <Hammer size={16} /> Thần khí · {selected ? (gear.equipped[selected]?.length ?? 0) + '/3 · ' : ''}
        {gear.stock.reduce((a, b) => a + b, 0)} mảnh{' '}
        {gear.stored.length > 0 && ' · ' + gear.stored.length + ' món'}
      </button>
      {unit && (
        <div className="modal-backdrop" onClick={() => choose(null)}>
          <section className="smith" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => choose(null)} aria-label="Đóng lò rèn">
              <X size={18} />
            </button>
            <h2>Lò rèn Cổ Loa</h2>
            <p>
              Mỗi tướng mang tối đa 3 món khác nhau.{' '}
              {free
                ? 'Chọn ô để đổi món.'
                : 'Dùng một dụng cụ để tháo toàn bộ trang bị, giữ nguyên thần khí.'}
            </p>
            <div className="stock">
              {shards.map((name, i) => (
                <span key={name}>
                  <Item id={-1 - i} size={22} /> {name} × {gear.stock[i]}
                </span>
              ))}
            </div>
            <select
              aria-label="Tướng nhận thần khí"
              value={unit.uid}
              onChange={(e) => {
                choose(e.target.value);
                replace(null);
                notify('');
              }}
            >
              {roster.map((u, i) => (
                <option value={u.uid} key={u.uid}>
                  {i + 1}. {HERO_MAP[u.heroId].name} {'★'.repeat(u.star)} ·{' '}
                  {u.location.kind === 'board' ? 'Trên sân' : 'Dự bị'}{' '}
                  {gear.equipped[u.uid]?.map((n) => itemName(n)).join(' · ')}
                </option>
              ))}
            </select>
            <div className="forge-slots">
              {Array.from({ length: GEAR_SLOTS }, (_, i) => {
                const id = held[i];
                return (
                  <button
                    key={i}
                    disabled={id === undefined || !free}
                    aria-pressed={slot === i}
                    onClick={() => {
                      if (id < 0) {
                        onChange(takeOff(gear, unit.uid, id));
                        replace(null);
                        notify('Đã tháo ' + itemName(id));
                        return;
                      }
                      replace(slot === i ? null : i);
                      notify('');
                    }}
                  >
                    {id === undefined ? <span>◇</span> : <Item id={id} size={32} />}
                    <div>
                      <small>
                        Ô {i + 1} ·{' '}
                        {id === undefined
                          ? 'Trống'
                          : !free
                            ? 'Đang đeo'
                            : id < 0
                              ? 'Tháo mảnh'
                              : slot === i
                                ? 'Đang thay'
                                : 'Đổi món'}
                      </small>
                      <strong>{id === undefined ? 'Chưa trang bị' : itemName(id)}</strong>
                    </div>
                  </button>
                );
              })}
            </div>
            {!free && (
              <button
                className="remover-tool"
                disabled={!toolsLeft || !held.length}
                onClick={() => {
                  removeLoadout(unit.uid);
                  replace(null);
                  notify('Đã hoàn đồ về kho');
                }}
              >
                Tháo tất cả · Còn {toolsLeft} dụng cụ
              </button>
            )}
            <div className="forge-status" role="status">
              {message ||
                (slot === null
                  ? 'Chọn công thức để rèn trang bị.'
                  : 'Thay ' + itemName(held[slot]) + ' · Chọn lại ô để hủy.')}
            </div>
            <div className="recipes">
              {relics.map((r, i) => {
                const active = gear.equipped[unit.uid]?.includes(i);
                const ready = !active && gear.stored.includes(i);
                const result =
                  active && !free
                    ? gear
                    : slot !== null && !active
                      ? swapRelic(gear, unit.uid, slot, i)
                      : ready
                        ? equipStored(gear, unit.uid, i)
                        : forge(gear, unit.uid, i);
                return (
                  <button
                    key={r.name}
                    id={'recipe-' + i}
                    disabled={result === gear}
                    className={active ? 'held' : ''}
                    onClick={() => {
                      onChange(result);
                      replace(null);
                      notify(
                        (active ? 'Đã tháo ' : 'Đã trang bị ') +
                          r.name +
                          ' · ' +
                          HERO_MAP[unit.heroId].name,
                      );
                    }}
                  >
                    <Item id={i} size={30} />
                    <strong>{r.name}</strong>
                    <span>{r.cost.map((n) => shards[n]).join(' + ')}</span>
                    <small>{r.desc}</small>
                    <b>
                      {active
                        ? free
                          ? 'Đang đeo · Tháo'
                          : 'Đang đeo'
                        : result === gear
                          ? slot === null && held.length >= GEAR_SLOTS
                            ? 'Đã đủ 3 món'
                            : 'Thiếu mảnh'
                          : slot !== null
                            ? ready
                              ? 'Đổi từ kho'
                              : 'Rèn và thay'
                            : ready
                              ? 'Đeo từ kho'
                              : 'Rèn và đeo'}
                    </b>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
