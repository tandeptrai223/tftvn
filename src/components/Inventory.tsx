import { createPortal } from 'react-dom';
import { useRef, useState, useEffect } from 'react';
import {
  Crosshair,
  Wrench,
  Sword,
  BowArrow,
  Wand,
  Shirt,
  Droplet,
  Hand,
  X,
  Target,
  Swords,
  ShieldCheck,
  Music,
  Zap,
  Stamp,
  Gem,
  ShieldHalf,
  Axe,
  Feather,
  Bell,
  Sparkles,
  Castle,
  Slice,
  Crown,
  Shell,
  Drum,
  MoveUpRight,
  EyeOff,
  Wind,
  Fan,
  PenTool,
  ShieldPlus,
  Heart,
  CircleDot,
  Waves,
  Sun,
  Leaf,
  Hammer,
} from 'lucide-react';
import {
  type Gear,
  relics,
  shards,
  effects,
  itemName,
  itemDesc,
  equipStored,
  equipShard,
  pair,
  forge,
} from '../data/quest';
import { HERO_MAP } from '../data/heroes';
import type { RosterUnit } from '../engine/types';
const icons = [
  Crosshair, // Nỏ Thần
  Sword, // Thuận Thiên Kiếm
  ShieldPlus, // Giáp Thánh Gióng
  Music, // Đàn Thạch Sanh
  Zap, // Roi Sắt
  Stamp, // Ấn Kim Quy
  Droplet, // Ngọc Hút Máu
  Shell, // Khiên Mai Rùa
  Slice, // Thương Tre Ngà
  Axe, // Rìu Đá Sơn Tinh
  BowArrow, // Cung Tre Thánh Gióng
  Bell, // Chuông Chùa Hồi Mana
  Wand, // Gậy Trúc Tinh Vệ
  Castle, // Giáp Đồng Cổ Loa
  Swords, // Dao Găm Hà Bá
  Hand, // Găng Tay Chí Mạng
  Crown, // Mũ Vua Thủy Cung
  Waves, // Dây Chuyền Cá Ông
  Drum, // Trống Đồng Cổ Loa
  Feather, // Mũi Tên Lông Ngỗng
  EyeOff, // Áo Choàng Tàng Hình
  ShieldCheck, // Đao Vệ Quốc
  Sun, // Gươm Bạch Đằng
  Target, // Cung Lạc Việt
  Gem, // Cung Ngà
  MoveUpRight, // Nỏ Liên Châu
  Sparkles, // Trượng Tản Viên
  Fan, // Quạt Ba Tiêu
  PenTool, // Bút Thần
  ShieldHalf, // Khiên Lạc Hồng
  Shirt, // Áo Lông Ngỗng
  CircleDot, // Đai Hùng Vương
  Heart, // Bình Cam Lộ
  Hammer, // Vòng Tay Đồng
  Leaf, // Trâm Ngọc Mỵ Châu
  Wind, // Song Thủ Hổ Phù
];
const art = [
  'assets/shards/0.svg',
  'assets/shards/1.svg',
  'assets/shards/2.svg',
  'assets/shards/3.svg',
  'assets/shards/4.svg',
  'assets/shards/5.svg',
  'assets/shards/6.svg',
  'assets/shards/7.svg',
];
const colors = ['#ff936c', '#aada63', '#db9ffc', '#76c7ff', '#5af0d1', '#ffbf89', '#56baff', '#ffe079'];
export function Item({ id, size = 17 }: { id: number; size?: number }) {
  const Icon = icons[id];
  const cost = id >= 0 ? relics[id].cost : null;
  return (
    <span
      className={'itemGlyph ' + (id >= 0 ? 'crafted' : 'shard')}
      data-item-id={id}
      aria-label={itemName(id)}
      style={{
        width: size,
        height: size,
        color: id < 0 ? colors[-1 - id] : '#ffdf80',
        ...(cost
          ? {
              background: `radial-gradient(circle at 32% 26%, ${colors[cost[0]]}55, transparent 62%), radial-gradient(circle at 74% 82%, ${colors[cost[1]]}4d, transparent 60%), linear-gradient(160deg, #4a2430, #241016)`,
            }
          : {}),
      }}
    >
      {id < 0 ? (
        <img draggable={false} alt="" src={art[-1 - id]} />
      ) : (
        <>
          <Icon size={size * 0.72} strokeWidth={2.3} />
          {size >= 24 && cost && (
            <i className="item-cost-dots" aria-hidden="true">
              <b style={{ background: colors[cost[0]] }} />
              <b style={{ background: colors[cost[1]] }} />
            </i>
          )}
        </>
      )}
    </span>
  );
}
function receiver(x: number, y: number) {
  let nearest: HTMLElement | undefined,
    dist = Infinity;
  document.querySelectorAll<HTMLElement>('[data-receiver]').forEach((el) => {
    const b = el.getBoundingClientRect(),
      dx = x - b.left - b.width / 2,
      dy = y - b.top;
    const d = dx * dx + (dy - 42) ** 2 * 0.5;
    if (Math.abs(dx) < 42 && dy >= -12 && dy < 108 && d < dist) {
      nearest = el;
      dist = d;
    }
  });
  return nearest;
}
function clear() {
  document
    .querySelectorAll('.acceptGear,.denyGear')
    .forEach((el) => el.classList.remove('acceptGear', 'denyGear'));
}
type CraftPreview = { uid: string; recipe: number; hero: string; allowed: boolean };

function ItemDetails({ id }: { id: number }) {
  return (
    <>
      <Item id={id} size={38} />
      <div>
        <strong>{itemName(id)}</strong>
        <div>{itemDesc(id)}</div>
        {id >= 0 && <small>{relics[id].cost.map((i) => shards[i]).join(' + ')}</small>}
      </div>
    </>
  );
}

function CraftCard({ preview, x, y }: { preview: CraftPreview; x: number; y: number }) {
  const width = Math.min(288, window.innerWidth - 16);
  const left = x + width + 48 <= innerWidth ? x + 40 : Math.max(8, x - width - 40);
  const top = Math.max(8, Math.min(y - 72, innerHeight - 210));
  return createPortal(
    <div role="tooltip" className="gear-tip craft-preview" style={{ left, top, width }}>
      <header data-allowed={preview.allowed}>
        <b>{preview.allowed ? 'Thả để ghép' : 'Đã có món này'}</b>
        <span>{preview.hero}</span>
      </header>
      <div className="craft-details">
        <ItemDetails id={preview.recipe} />
      </div>
    </div>,
    document.body,
  );
}

export function RemoverIcon() {
  return (
    <span className="remover-icon" title="Dụng cụ tháo đồ">
      <Wrench size={19} />
    </span>
  );
}
export function Inventory({
  gear,
  selected,
  toolsLeft,
  removeLoadout,
  roster,
  onChange,
  notify,
  focus,
  pick,
}: {
  gear: Gear;
  selected: string | null;
  toolsLeft: number;
  removeLoadout: (uid: string) => void;
  roster: RosterUnit[];
  onChange: (g: Gear) => void;
  focus: number | null;
  pick: (n: number | null) => void;
  notify: (msg: string) => void;
}) {
  useEffect(() => {
    if (focus === null) return;
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') pick(null);
    }
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [focus, pick]);
  const recipes =
    focus === null
      ? []
      : shards
          .map((part, k) => {
            const id = pair(focus, k),
              ready = gear.stock[focus] > 0 && gear.stock[k] > (k === focus ? 1 : 0);
            return { part, k, id, ready };
          })
          .sort((a, b) => Number(b.ready) - Number(a.ready));
  const active = useRef<{ relic?: number; i: number; x: number; y: number } | null>(null);
  const [bpQuery, setBpQuery] = useState('');
  const [drag, set] = useState<{
    item: number;
    x: number;
    y: number;
    tip: string;
    preview?: CraftPreview;
  } | null>(null);
  useEffect(() => () => clear(), []);
  const name = (uid: string) => HERO_MAP[roster.find((u) => u.uid === uid)!.heroId].name;
  function locate(e: React.PointerEvent, finish = false) {
    const a = active.current;
    if (!a) return;
    const x = e.clientX,
      y = e.clientY,
      i = a.i;
    const node = receiver(x, y);
    const over = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-shard]');
    const second = over ? Number(over.dataset.shard) : -1;
    const tap = Math.hypot(x - a.x, y - a.y) < 6;
    if (tap) {
      if (finish) {
        if (a.relic === undefined) pick(focus === i ? null : i);
        else if (selected) {
          const next = equipStored(gear, selected, a.relic);
          if (next !== gear) onChange(next);
          notify(
            next !== gear
              ? 'Đã đeo ' + itemName(a.relic)
              : gear.equipped[selected]?.includes(a.relic)
                ? 'Đã có món này'
                : 'Đủ 3 món',
          );
        } else notify('Kéo ' + itemName(a.relic) + ' lên tướng để trang bị');
        active.current = null;
        set(null);
        clear();
      }
      return;
    }
    if (a.relic === undefined && !gear.stock[i]) {
      if (finish) active.current = null;
      return;
    }
    if (focus !== null) pick(null);
    const combine = a.relic === undefined && !tap && second >= 0 && second !== i;
    const uid = combine ? selected : node?.dataset.receiver;
    clear();
    let preview: CraftPreview | undefined;
    let result = gear,
      tip = 'Thả lên tướng để trang bị';
    if (uid && roster.some((u) => u.uid === uid)) {
      const items = gear.equipped[uid] ?? [],
        loose = items.find((v) => v < 0);
      const recipe =
        a.relic ?? (combine ? pair(i, second) : loose === undefined ? -1 : pair(i, -1 - loose));
      result =
        a.relic !== undefined
          ? equipStored(gear, uid, a.relic)
          : combine
            ? recipe >= 0 && !items.includes(recipe)
              ? forge(gear, uid, recipe)
              : gear
            : equipShard(gear, uid, i);
      if (a.relic === undefined && !combine && loose !== undefined && recipe >= 0) {
        preview = { uid, recipe, hero: name(uid), allowed: result !== gear };
      }
      tip =
        name(uid) +
        ' · ' +
        (result !== gear
          ? itemName(recipe >= 0 ? recipe : -1 - i)
          : items.includes(recipe) && recipe >= 0
            ? 'Đã có món này'
            : recipe < 0 && (combine || loose !== undefined)
              ? 'Không có công thức'
              : items.length >= 3
                ? 'Đủ 3 món'
                : 'Thiếu mảnh');
      if (!finish) node?.classList.add(result === gear ? 'denyGear' : 'acceptGear');
    } else if (combine) tip = 'Chọn tướng trước hoặc kéo thẳng lên tướng';
    if (finish) {
      active.current = null;
      set(null);
      // A moving unit may have left the pointer while the player read the preview.
      if (drag?.preview && (preview?.uid !== drag.preview.uid || preview.recipe !== drag.preview.recipe)) {
        notify('Đã hủy ghép · Mảnh vẫn ở trong kho');
        return;
      }
      if (result !== gear) onChange(result);
      notify(
        a.relic === undefined &&
          result !== gear &&
          uid &&
          gear.equipped[uid]?.some((v) => v < 0) &&
          !combine
          ? 'Đã ghép · ' + tip
          : tip,
      );
    } else set({ x, y, item: a.relic ?? -1 - i, tip, preview });
  }
  return (
    <>
      <aside className="satchel">
        <strong>Kho đồ</strong>
        <small>Chọn để xem công thức</small>
        <div>
          {shards.map((s, i) => (
            <button
              key={s}
              data-shard={i}
              data-item-id={-1 - i}
              aria-label={s}
              aria-pressed={focus === i}
              data-empty={!gear.stock[i]}
              onClick={(e) => {
                if (e.detail === 0) pick(focus === i ? null : i);
              }}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                active.current = { i, x: e.clientX, y: e.clientY };
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) locate(e);
              }}
              onPointerUp={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) locate(e, true);
              }}
              onLostPointerCapture={() => {
                active.current = null;
                set(null);
                clear();
              }}
            >
              <Item id={-1 - i} size={29} />
              <b>{gear.stock[i]}</b>
            </button>
          ))}
        </div>
        {gear.stored.length > 0 && (
          <>
            <small>Thần khí · Kéo để đeo</small>
            <div className="relic-bag">
              {[...new Set(gear.stored)].map((id) => (
                <button
                  key={id}
                  data-relic={id}
                  aria-label={'Trang bị ' + itemName(id)}
                  data-item-id={id}
                  onPointerDown={(e) => {
                    if (e.button !== 0) return;
                    e.stopPropagation();
                    pick(null);
                    e.currentTarget.setPointerCapture(e.pointerId);
                    active.current = { i: -1, relic: id, x: e.clientX, y: e.clientY };
                  }}
                  onPointerMove={(e) => {
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) locate(e);
                  }}
                  onPointerUp={(e) => {
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) locate(e, true);
                  }}
                  onLostPointerCapture={() => {
                    active.current = null;
                    set(null);
                    clear();
                  }}
                >
                  <Item id={id} size={29} />
                  <b>{gear.stored.filter((v) => v === id).length}</b>
                </button>
              ))}
            </div>
          </>
        )}
        <button
          className="remover-tool"
          disabled={!toolsLeft}
          title="Kéo lên tướng để hoàn tất cả trang bị về kho, giữ nguyên thần khí"
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const target = receiver(e.clientX, e.clientY);
            clear();
            if (target)
              target.classList.add(
                gear.equipped[target.dataset.receiver!]?.length ? 'acceptGear' : 'denyGear',
              );
          }}
          onPointerUp={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const under = document.elementFromPoint(e.clientX, e.clientY);
            const uid = e.currentTarget.contains(under)
              ? selected
              : receiver(e.clientX, e.clientY)?.dataset.receiver;
            if (uid) removeLoadout(uid);
            else notify('Kéo dụng cụ lên tướng để tháo toàn bộ đồ');
          }}
          onLostPointerCapture={clear}
          onClick={(e) => {
            if (!e.detail && selected) removeLoadout(selected);
          }}
        >
          <RemoverIcon />
          Tháo đồ ×{Number.isFinite(toolsLeft) ? toolsLeft : '∞'}
        </button>
      </aside>
      {focus !== null && (
        <section className="blueprints" aria-label="Gợi ý ghép đồ">
          <header>
            <Item id={-1 - focus} size={42} />
            <div>
              <strong>
                {shards[focus]} × {gear.stock[focus]}
              </strong>
              <small>{effects[focus]}</small>
            </div>
            <button aria-label="Đóng công thức" onClick={() => pick(null)}>
              <X size={17} />
            </button>
          </header>
          <p>
            {gear.stock[focus]
              ? 'Kéo mảnh lên tướng để trang bị. Hai mảnh trên cùng tướng tự ghép.'
              : 'Đã hết mảnh này. Bạn vẫn có thể xem công thức.'}
          </p>
          <input
            className="bp-search"
            type="search"
            value={bpQuery}
            onChange={(e) => setBpQuery(e.target.value)}
            placeholder="Tìm công thức theo tên món hoặc mảnh…"
            aria-label="Tìm công thức ghép đồ"
          />
          <div>
            {recipes
              .filter(({ id, part }) => {
                const q = bpQuery.trim().toLowerCase();
                return !q || relics[id].name.toLowerCase().includes(q) || part.toLowerCase().includes(q);
              })
              .map(({ id, k, part, ready }) => (
              <article key={id} className={ready ? 'ready' : ''}>
                <Item id={-1 - k} size={31} />
                <div>
                  <small>
                    + {part} {ready ? ' · Đủ mảnh' : ''}
                  </small>
                  <strong>{relics[id].name}</strong>
                  <span>{relics[id].desc}</span>
                </div>
                <Item id={id} size={28} />
              </article>
              ))}
            {bpQuery.trim() &&
              !recipes.some(({ id, part }) => {
                const q = bpQuery.trim().toLowerCase();
                return relics[id].name.toLowerCase().includes(q) || part.toLowerCase().includes(q);
              }) && <p className="bp-none">Không có công thức khớp “{bpQuery.trim()}”.</p>}
          </div>
        </section>
      )}
      {drag && (
        <div className="dragGear" style={{ left: drag.x, top: drag.y }}>
          <Item id={drag.item} size={38} />
          {drag.preview ? (
            <CraftCard preview={drag.preview} x={drag.x} y={drag.y} />
          ) : (
            <span>{drag.tip}</span>
          )}
        </div>
      )}
    </>
  );
}

export function ItemTooltip() {
  const [tip, show] = useState<{ id: number; x: number; y: number; above: boolean } | null>(null);
  useEffect(() => {
    let current: HTMLElement | null = null;
    const hide = () => {
      watch.disconnect();
      current = null;
      show(null);
    };
    function over(e: PointerEvent) {
      const node = (e.target as Element)?.closest<HTMLElement>('[data-item-id]');
      if (!node || e.buttons || e.pointerType === 'touch') {
        if (current) hide();
        return;
      }
      if (node === current) return;
      current = node;
      watch.observe(document.body, { childList: true, subtree: true });
      const r = node.getBoundingClientRect();
      show({
        above: r.top > 170,
        id: Number(node.dataset.itemId),
        x: Math.max(8, Math.min(innerWidth - 264, r.left + r.width / 2 - 128)),
        y: r.top > 170 ? r.top - 10 : r.bottom + 10,
      });
    }
    function out(e: PointerEvent) {
      if (current && !current.contains(e.relatedTarget as Node | null)) hide();
    }
    const watch = new MutationObserver(() => {
      if (current && !current.isConnected) hide();
    });
    document.addEventListener('pointerover', over);
    document.addEventListener('pointerout', out);
    document.addEventListener('pointerdown', hide, true);
    window.addEventListener('blur', hide);
    return () => {
      watch.disconnect();
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerout', out);
      document.removeEventListener('pointerdown', hide, true);
      window.removeEventListener('blur', hide);
    };
  }, []);
  if (!tip) return null;
  return createPortal(
    <div
      role="tooltip"
      className="gear-tip"
      style={{ left: tip.x, top: tip.y, transform: tip.above ? 'translateY(-100%)' : undefined }}
    >
      <ItemDetails id={tip.id} />
    </div>,
    document.body,
  );
}
