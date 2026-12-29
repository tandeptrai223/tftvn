import { useState } from 'react';
import { ChartNoAxesColumn, Shield, Swords, X } from 'lucide-react';
import { HERO_MAP } from '../data/heroes';
import type { Report } from '../engine/report';
import './report.css';

const num = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
export function ReportButton({ open }: { open: () => void }) {
  return (
    <button id="open-report" onClick={open}>
      <ChartNoAxesColumn size={15} />
      Thống kê
    </button>
  );
}
export function BattleReport({
  label,
  rows,
  live,
  close,
}: Report & { label: string; live: boolean; close: () => void }) {
  const [metric, select] = useState<'dealt' | 'taken'>('dealt');
  const attack = metric === 'dealt';
  const sorted = [...rows].sort((a, b) => b[metric] - a[metric]);
  const total = rows.reduce((n, r) => n + r[metric], 0);
  const max = sorted[0]?.[metric] || 1;
  return (
    <aside className="leaderboard-rail battle-report" aria-label="Thống kê đội hình">
      <header>
        <strong>Đội hình của bạn</strong>
        <button onClick={close} aria-label="Đóng thống kê">
          <X size={17} />
        </button>
      </header>
      <div className="report-mode">
        <button aria-pressed={attack} onClick={() => select('dealt')}>
          <Swords size={14} />
          Sát thương
        </button>
        <button aria-pressed={!attack} onClick={() => select('taken')}>
          <Shield size={14} />
          Chống chịu
        </button>
      </div>
      <div className="report-total">
        <span>
          Vòng {label} · {live ? 'Đang đánh' : 'Kết quả'}
        </span>
        <b>{num.format(total)}</b>
      </div>
      <ol>
        {sorted.map((u, i) => {
          const hero = HERO_MAP[u.heroId],
            value = u[metric];
          return (
            <li key={u.uid}>
              <span className={'report-rank' + (i < 3 ? ' r' + (i + 1) : '')}>{i + 1}</span>
              <div className="report-face">
                <img src={hero.portrait} alt="" />
                <small>{'★'.repeat(u.star)}</small>
              </div>
              <div className="report-stat">
                <div>
                  <strong>{hero.name}</strong>
                  <b>{num.format(value)}</b>
                </div>
                <div className="report-track">
                  <i
                    style={{
                      width: (100 * (attack ? value : u.lost)) / max + '%',
                      background: attack ? 'linear-gradient(90deg,#be5934,#ffcd69)' : '#ed8776',
                    }}
                  />
                  {!attack && (
                    <i style={{ width: (100 * u.absorbed) / max + '%', background: '#66dfd8' }} />
                  )}
                </div>
                <small>
                  {attack ? (
                    <>
                      <span className="report-pct">{total ? Math.round((100 * value) / total) : 0}%</span>
                      sát thương đội
                    </>
                  ) : (
                    <>
                      <span>Máu {num.format(u.lost)}</span> · <em>Khiên {num.format(u.absorbed)}</em>
                    </>
                  )}
                </small>
              </div>
            </li>
          );
        })}
        {sorted.length === 0 && <li className="report-empty">Chưa có tướng trên sân để thống kê.</li>}
      </ol>
      <footer>
        {attack
          ? 'Tính cả sát thương lên khiên, bỏ phần vượt máu.'
          : 'Máu đã mất và sát thương khiên hấp thụ sau giảm trừ.'}
      </footer>
    </aside>
  );
}
