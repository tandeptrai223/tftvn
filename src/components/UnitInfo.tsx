import {
  X,
  Swords,
  Sparkles,
  Shield,
  ShieldCheck,
  Crosshair,
  Gauge,
  HeartPulse,
  Target,
  ShieldPlus,
} from 'lucide-react';
import { augments } from '../data/augments';
import { HERO_MAP } from '../data/heroes';
import { GEAR_SLOTS, itemName, itemDesc } from '../data/quest';
import { Item } from './Inventory';
import { useContext } from 'react';
import { TraitBadge, TraitTeam } from './TraitPanel';
import type { CombatState, CombatUnit } from '../engine/types';
import {
  attackSpeed,
  critChance,
  effectiveDrain,
  effectiveArmor,
  effectiveResistance,
} from '../engine/combat';
import { TRAIT_DEFS } from '../data/traits';

function meter(name: string, value: number, max: number) {
  return (
    <div className="ui-meter">
      <i style={{ width: Math.max(0, Math.min(100, (100 * value) / (max || 1))) + '%' }} />
      {name} · {Math.ceil(Math.max(0, value))} / {Math.round(max)}
    </div>
  );
}
const percent = (n: number) => Math.round(n * 100) + '%';
export function UnitInfo({
  state,
  unit: u,
  items,
  location,
  close,
}: {
  state: CombatState;
  unit: CombatUnit;
  items: number[];
  location: string;
  close: () => void;
}) {
  const h = HERO_MAP[u.heroId],
    skill = h.skill,
    carry = state.cores[u.team].map(id => augments[id]).find(a => a?.hero === u.heroId);
  const stats = [
    [Swords, 'Công', Math.round(u.ad)],
    [Sparkles, 'Phép', Math.round(u.ap)],
    [Gauge, 'Tốc đánh', attackSpeed(state, u).toFixed(2)],
    [Shield, 'Giáp', Math.round(effectiveArmor(state, u))],
    [ShieldCheck, 'Kháng phép', Math.round(effectiveResistance(u))],
    [Target, 'Tầm đánh', u.range + ' ô'],
    [Crosshair, 'Chí mạng', percent(critChance(state, u))],
    [HeartPulse, 'Hút máu', percent(effectiveDrain(state, u))],
    [ShieldPlus, 'Khiên', Math.round(u.shield)],
  ] as const;
  const current = useContext(TraitTeam);
  const team = u.team === 'enemy' ? state.enemyTraits : current.traits;
  const guide =
    u.team === 'enemy'
      ? {
          traits: team,
          shop: [],
          roster: state.units
            .filter((v) => v.team === 'enemy' && !v.tower)
            .map((v) => ({
              uid: v.uid,
              heroId: v.heroId,
              star: v.star,
              location: { kind: 'board' as const, row: v.row, col: v.col },
            })),
        }
      : current;
  const suffix = ['kim_quy', 'thach_sanh', 'my_chau', 'mau_thuong_thien'].includes(u.heroId) ? '%' : '';

  return (
    <aside className="unit-info" role="dialog" aria-label={'Thông tin ' + h.name} key={u.uid}>
      <header>
        <img src={h.portrait} alt="" style={{ borderColor: h.accentColor }} />
        <div>
          <small>
            <b className="rank-star">{'★'.repeat(u.star)}</b> {location} · {h.cost} vàng
          </small>
          <h2>{u.tower ? 'Tháp nỏ' : h.name}</h2>
          <p>{u.alive ? h.roleLabel : 'Đã bị hạ'}</p>
        </div>
        <button aria-label="Đóng thông tin tướng" onClick={close}>
          <X size={18} />
        </button>
      </header>
      {!u.tower && (
        <div className="armament">
          <strong>
            Trang bị · {items.length}/{GEAR_SLOTS}
          </strong>
          {Array.from({ length: GEAR_SLOTS }, (_, i) => (
            <span key={i} title={items[i] === undefined ? 'Ô trống' : itemName(items[i])}>
              {items[i] === undefined ? '◇' : <Item id={items[i]} size={28} />}
            </span>
          ))}
        </div>
      )}
      {meter('Máu', u.hp, u.maxHp)}
      {!u.tower && meter('Năng lượng', u.mana, u.maxMana)}
      <div className="ui-stat-grid">
        {stats.map(([Icon, label, val]) => (
          <div key={label}>
            <small>
              <Icon size={13} />
              {label}
            </small>
            <b>{val}</b>
          </div>
        ))}
      </div>
      {!u.tower && (
        <>
          <section className="ui-traits">
            <h3>Tộc hệ</h3>
            <TraitTeam.Provider value={guide}>
              {h.traits.map((id) => {
                const count = team.find((t) => t.id === id)?.count ?? 0,
                  steps = TRAIT_DEFS[id].breakpoints;
                return (
                  <div key={id}>
                    <TraitBadge id={id} variant="detail" />
                    <small>
                      {count}/{steps.find((n) => n > count) ?? steps.at(-1)}
                    </small>
                  </div>
                );
              })}
            </TraitTeam.Provider>
            {!h.traits.length && 'Không có tộc hệ'}
          </section>
          <section className="ui-skill">
            <h3>{h.id === 'thach_sanh' ? 'Nội tại' : 'Chiêu thức'}</h3>
            {carry && <>
              <strong style={{ color: '#ffdb82' }}>{carry.name} · {location === 'Dự bị' ? 'Dự bị' :
                u.carryCore === carry.id ? 'Đang kích hoạt' : 'Bản sao khác đang dùng'}</strong>
              <p>{carry.effect}</p>
              <small>Kỹ năng gốc</small><br />
            </>}
            <strong style={{ color: skill.color }}>{skill.name}</strong> <small>· {skill.tag}</small>
            <p>
              {h.cost === 5 && u.star === 3
                ? 'Kết liễu toàn bộ địch, xuyên khiên và miễn sát thương.'
                : skill.shortDesc}
            </p>
            {h.cost === 5 && u.star < 3 && <small>★★★ · Tung chiêu kết liễu toàn bộ địch</small>}
            <div>
              {skill.values.map((v, i) => (
                <span key={i} className={u.star === i + 1 ? 'current' : ''}>
                  {'★'.repeat(i + 1)}{' '}
                  <b>
                    {h.cost === 5 && i === 2 ? 'Kết liễu' : v}
                    {h.cost === 5 && i === 2 ? '' : suffix}
                  </b>
                </span>
              ))}
            </div>
          </section>
          {items.length > 0 && (
            <section>
              <h3>Hiệu ứng trang bị</h3>
              {items.map((id, i) => (
                <div className="ui-equipped" key={i}>
                  <Item id={id} size={30} />
                  <div>
                    <strong>{itemName(id)}</strong>
                    <p>{itemDesc(id)}</p>
                  </div>
                </div>
              ))}
            </section>
          )}
        </>
      )}
    </aside>
  );
}
