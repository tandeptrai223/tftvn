import React from 'react';
import { X } from 'lucide-react';
import { COST_COLORS, HERO_LIST, HERO_MAP, type HeroId } from '../data/heroes';
import { TraitBadge } from './TraitPanel';

interface HeroDetailModalProps {
  heroId: HeroId | null;
  showAllRoster: boolean;
  onSelectHero: (id: HeroId) => void;
  onClose: () => void;
}

export const HeroDetailModal: React.FC<HeroDetailModalProps> = ({
  heroId,
  showAllRoster,
  onSelectHero,
  onClose,
}) => {
  if (!heroId && !showAllRoster) return null;

  const activeHero = heroId ? HERO_MAP[heroId] : HERO_LIST[0];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="roster-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Đóng">
          <X size={18} />
        </button>

        <div className="modal-grid">
          <div className="modal-list">
            <h3>60 tướng truyền thuyết</h3>
            <div className="ml-items">
              {HERO_LIST.map((h) => (
                <button
                  key={h.id}
                  className={`ml-item ${activeHero.id === h.id ? 'active' : ''}`}
                  style={{ '--c': COST_COLORS[h.cost] } as React.CSSProperties}
                  onClick={() => onSelectHero(h.id)}
                >
                  <img src={h.portrait} alt={h.name} />
                  <div>
                    <div className="ml-name">{h.name}</div>
                    <div className="ml-meta">
                      {h.cost} vàng · {h.skill.tag}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="modal-detail">
            <div className="md-top">
              <img
                className="md-portrait"
                src={activeHero.portrait}
                alt={activeHero.name}
                style={{ borderColor: COST_COLORS[activeHero.cost] }}
              />
              <div className="md-header">
                <div className="md-cost-line">
                  <span className="cost-badge" style={{ backgroundColor: COST_COLORS[activeHero.cost] }}>
                    {activeHero.cost} vàng
                  </span>
                  <span className="md-origin">{activeHero.origin}</span>
                </div>
                <h2>{activeHero.name}</h2>
                <div className="md-role">{activeHero.roleLabel}</div>
                <div className="md-traits">
                  {activeHero.traits.map((t) => (
                    <TraitBadge id={t} key={t} variant="detail" />
                  ))}
                </div>
              </div>
            </div>

            <div className="md-skill-box" style={{ borderLeftColor: activeHero.skill.color }}>
              <div className="md-skill-head">
                <strong style={{ color: activeHero.skill.color }}>{activeHero.skill.name}</strong>
                <span className="md-skill-tag">{activeHero.skill.tag}</span>
              </div>
              <p>{activeHero.skill.shortDesc}</p>
              <div className="md-skill-values" aria-label="Giá trị chiêu theo sao">
                {activeHero.skill.values.map((value, index) => (
                  <span key={index}>
                    {'★'.repeat(index + 1)} {activeHero.cost === 5 && index === 2 ? 'Kết liễu' : value}
                  </span>
                ))}
              </div>
              {activeHero.cost === 5 && <p>★★★ · Kết liễu toàn bộ địch khi tung chiêu.</p>}
            </div>

            <div className="md-stats-grid">
              <div>
                <span>Máu (1★)</span>
                <strong>{activeHero.stats.hp}</strong>
              </div>
              <div>
                <span>Công (1★)</span>
                <strong>{activeHero.stats.ad}</strong>
              </div>
              <div>
                <span>Phép (1★)</span>
                <strong>{activeHero.stats.ap}</strong>
              </div>
              <div>
                <span>Giáp / KP</span>
                <strong>
                  {activeHero.stats.armor}/{activeHero.stats.mr}
                </strong>
              </div>
              <div>
                <span>Tốc đánh</span>
                <strong>{activeHero.stats.as}</strong>
              </div>
              <div>
                <span>Tầm</span>
                <strong>{activeHero.stats.range} ô</strong>
              </div>
              <div>
                <span>Năng lượng</span>
                <strong>
                  {activeHero.stats.startMana}/{activeHero.stats.maxMana}
                </strong>
              </div>
            </div>

            {activeHero.guide && <details><summary>Điểm mạnh, trang bị và khắc chế</summary><p style={{whiteSpace:'pre-line'}}>{activeHero.guide}</p></details>}
            <p className="md-lore">“{activeHero.lore}”</p>
          </div>
        </div>
      </div>
    </div>
  );
};
