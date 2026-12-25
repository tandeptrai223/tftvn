import { memo, useState } from 'react';
import { Swords, Skull, Store, Gem, Flag, BookOpen, Check } from 'lucide-react';
import { chapters, type Faction } from '../data/quest';
import { roundPlan } from '../engine/calendar';
import './rounds.css';

export const RoundTrail = memo(function RoundTrail({
  round,
  story,
  side,
  opponent,
  fill,
}: {
  round: number;
  story: boolean;
  side: Faction | null;
  opponent?: string;
  fill?: React.RefObject<HTMLSpanElement | null>;
}) {
  const [active, focus] = useState<number | null>(null);
  const first = Math.max(1, Math.min(round - 1, story ? chapters.length - 6 : Infinity));
  const rounds = Array.from({ length: 7 }, (_, i) => roundPlan(first + i, story, side));
  return (
    <nav
      className="round-trail"
      aria-label="Lịch đấu"
      onMouseLeave={() => focus(null)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') focus(null);
      }}
    >
      {rounds.map((r) => {
        const now = r.round === round,
          past = r.round < round;
        const Battle = story ? BookOpen : r.market ? Store : r.stage ? Skull : Swords;
        const name = story ? 'Cốt truyện' : r.stage ? 'Đánh quái' : 'Đấu người';
        const special = r.core || r.market || r.faction;
        const fight = r.market
          ? null
          : r.stage
            ? name + ' · ' + r.stage
            : now && opponent
              ? 'Đấu ' + opponent
              : name;
        const detail = [r.core && 'Chọn lõi', r.market && 'Chợ phiên', r.faction && 'Chọn phe', fight]
          .filter(Boolean)
          .join(' → ');
        return (
          <button
            type="button"
            key={r.round}
            aria-current={now ? 'step' : undefined}
            aria-label={'Vòng ' + r.label + ' · ' + detail}
            className={past ? 'past' : ''}
            data-hunt={!!r.stage}
            onFocus={() => focus(r.round)}
            onMouseEnter={() => focus(r.round)}
            onBlur={() => focus(null)}
            onClick={() => focus(r.round)}
          >
            <span className="round-seal">
              {past ? <Check size={14} /> : <Battle size={15} />}
              <b>{r.label}</b>
            </span>
            <span className="round-event">
              {!special ? (
                name
              ) : (
                <>
                  {r.core && (
                    <span>
                      <Gem size={12} />
                      Chọn lõi
                    </span>
                  )}
                  {r.market && (
                    <span>
                      <Store size={12} />
                      Chợ phiên
                    </span>
                  )}
                  {r.faction && (
                    <span>
                      <Flag size={12} />
                      Chọn phe
                    </span>
                  )}
                </>
              )}
            </span>
            {active === r.round && (
              <span className="round-pop">
                <strong>
                  Vòng {r.label}
                  {now ? ' · Hiện tại' : past ? ' · Đã qua' : ''}
                </strong>
                {detail}
              </span>
            )}
          </button>
        );
      })}
      {fill && (
        <span className="prep-track" aria-hidden="true">
          <span ref={fill} />
        </span>
      )}
    </nav>
  );
});
