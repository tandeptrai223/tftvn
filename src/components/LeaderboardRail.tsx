import { isHunt, isMarket, roundLabel } from '../engine/calendar';
import React from 'react';
import { Crosshair, Crown, Eye, Flame, Flower2, Shield, Skull, Swords, Waves } from 'lucide-react';
import { pets, type PetId } from '../data/pets';
import { familiar } from './Finale';
import { opponentCandidates, sortLeaderboard, type LobbyPlayer, type PlayerEmblem } from '../engine/lobby';

interface LeaderboardRailProps {
  report?: React.ReactNode;
  pet: PetId;
  players: LobbyPlayer[];
  scoutingId: string | null;
  round: number;
  currentOpponentId: string | null;
  onSelectPlayer: (playerId: string) => void;
}

const EMBLEM_ICON: Record<PlayerEmblem, React.ReactNode> = {
  crown: <Crown size={11} />,
  wave: <Waves size={11} />,
  crossbow: <Crosshair size={11} />,
  flame: <Flame size={11} />,
  flower: <Flower2 size={11} />,
  shield: <Shield size={11} />,
};

export const LeaderboardRail: React.FC<LeaderboardRailProps> = ({
  report,
  pet,
  players,
  scoutingId,
  round,
  currentOpponentId,
  onSelectPlayer,
}) => {
  const ranked = sortLeaderboard(players);
  const next = round + (isMarket(round + 1) ? 2 : 1);
  const huntNext = isHunt(next);
  const human = players.find((p) => p.isHuman);
  const candidates = huntNext
    ? []
    : opponentCandidates(players, currentOpponentId ?? human?.lastOpponentId ?? null);
  const forecast = huntNext ? 'Đánh quái' : candidates.length === 1 ? 'Đối thủ duy nhất' : 'Có thể gặp';

  return (
    <aside className="leaderboard-rail" aria-label="Bảng xếp hạng 6 người chơi">
      <div className="lb-header">
        <span>
          Xếp hạng
          {report && (
            <small className="lb-hint" style={{ display: 'block' }}>
              {ranked.filter((p) => p.alive).length} còn lại
            </small>
          )}
        </span>
        {report ?? <span className="lb-hint">{ranked.filter((p) => p.alive).length} còn lại</span>}
      </div>
      {human && human.hp > 0 && (huntNext || candidates.length > 0) && (
        <div className="lb-forecast" title="Dự kiến theo những người còn máu. Bấm vào tên để xem đội hình.">
          {huntNext ? <Waves size={13} /> : <i />} Vòng {roundLabel(next)} · {forecast}
        </div>
      )}
      <div className="lb-list">
        {ranked.map((p, idx) => {
          const rank = idx + 1;
          const hpPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
          const isViewing = scoutingId ? scoutingId === p.id : p.isHuman;
          const current = currentOpponentId === p.id && p.alive;
          const possible = candidates.some((b) => b.id === p.id);
          const note = [
            current ? 'Đối thủ vòng này' : '',
            possible ? 'Có thể gặp ở vòng ' + roundLabel(next) : '',
          ]
            .filter(Boolean)
            .join(' · ');
          const rankCls = !p.alive ? 'out' : rank === 1 ? 'r1' : rank === 2 ? 'r2' : rank === 3 ? 'r3' : '';

          return (
            <button
              key={p.id}
              id={`lb-player-${p.id}`}
              className={`lb-row ${p.isHuman ? 'is-human' : ''} ${isViewing ? 'is-viewing' : ''} ${!p.alive ? 'is-out' : ''} ${p.alive && p.hp <= 25 ? 'hp-low' : ''}`}
              onClick={() => onSelectPlayer(p.id)}
              data-possible={possible || undefined}
              title={`${note ? note + ' · ' : ''}${p.name} · ${p.compName} · Cấp ${p.level} · ${p.hp} máu — Bấm để xem sân đấu`}
            >
              <div className={`lb-rank ${rankCls}`}>
                {rank === 1 && p.alive ? <Crown size={15} fill="currentColor" /> : rank}
              </div>

              <div
                className={
                  'lb-avatar-wrap' +
                  (p.alive && p.streak >= 8
                    ? ' saiyan saiyan-3'
                    : p.alive && p.streak >= 5
                      ? ' saiyan saiyan-2'
                      : p.alive && p.streak >= 3
                        ? ' saiyan saiyan-1'
                        : '')
                }
                style={{ borderColor: p.alive ? p.accentColor : '#57534e' }}
                title={p.alive && p.streak >= 3 ? `Chuỗi thắng ${p.streak} — hào quang rực sáng!` : undefined}
              >
                {p.alive && p.streak >= 3 && <i className="saiyan-aura" aria-hidden="true" />}
                <img src={pets[familiar(p, pet)].portrait} alt={p.name} />
                <span
                  className="lb-emblem"
                  style={{ backgroundColor: p.alive ? p.accentColor : '#57534e' }}
                >
                  {p.alive ? EMBLEM_ICON[p.emblem] : <Skull size={10} />}
                </span>
              </div>

              <div className="lb-info">
                <div className="lb-name-line">
                  <span className="lb-name">{p.name}</span>
                  {current && (
                    <span className="lb-next-badge" title="Đối thủ vòng này">
                      <Swords size={10} />
                    </span>
                  )}
                  {!p.alive && <span className="lb-out-tag">Loại</span>}
                  {p.alive && Math.abs(p.streak) >= 2 && (
                    <span className={'lb-streak' + (p.streak < 0 ? ' cold' : '')} title={p.streak > 0 ? 'Chuỗi thắng ' + p.streak : 'Chuỗi thua ' + -p.streak}>
                      <Flame size={10} />{Math.abs(p.streak)}
                    </span>
                  )}
                  {isViewing && !p.isHuman && (
                    <span className="lb-eye-badge" title="Đang soi sân này">
                      <Eye size={10} />
                    </span>
                  )}
                </div>
                <div className="lb-meta-row">
                  <span className="lb-lv">Cấp {p.level}</span>
                  <div className="lb-hp-track">
                    <div
                      className="lb-hp-fill"
                      style={{
                        width: `${hpPct}%`,
                        background:
                          p.hp > 50
                            ? 'linear-gradient(90deg, #298b80, #7ce4bc)'
                            : p.hp > 25
                              ? 'linear-gradient(90deg, #d97706, #fbbf24)'
                              : 'linear-gradient(90deg, #b91c1c, #f87171)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {possible && <i className="lb-maybe" aria-label={note} title={note} />}
              <div className="lb-hp-num">{p.hp}</div>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
