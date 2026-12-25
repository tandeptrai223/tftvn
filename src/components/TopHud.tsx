import { isHunt, roundLabel, isMarket } from '../engine/calendar';
import { stageLoss } from '../engine/economy';
import { PetPicker } from './PetPicker';
import type { PetId } from '../data/pets';
import React from 'react';
import {
  House,
  BookOpen,
  Box,
  FastForward,
  Heart,
  Play,
  RotateCcw,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameMode, GamePhase } from '../engine/types';

interface TopHudProps {
  pet: PetId;
  choosePet: (pet: PetId) => void;
  mode: GameMode;
  phase: GamePhase;
  round: number;
  maxRounds: number;
  waveTitle: string;
  waveSubtitle: string;
  hp: number;
  boardCount: number;
  maxBoard: number;
  speed: 1 | 2;
  muted: boolean;
  countdown: React.ReactNode;
  onStartCombat: () => void;
  onToggleMode: (mode: GameMode) => void;
  onToggleSpeed: () => void;
  onToggleMute: () => void;
  onOpenRoster: () => void;
  onOpenShowcase: () => void;
  home: () => void;
  onRestart: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  pet,
  choosePet,
  mode,
  phase,
  round,
  maxRounds,
  waveTitle,
  waveSubtitle,
  hp,
  boardCount,
  maxBoard,
  speed,
  muted,
  countdown,
  onStartCombat,
  onToggleMode,
  onToggleSpeed,
  onToggleMute,
  onOpenRoster,
  onOpenShowcase,
  home, onRestart,
}) => {
  return (
    <header className="top-hud">
      <div className="hud-brand">
        <PetPicker key={phase} pet={pet} choose={choosePet} />
        <div>
          <h1 className="brand-title">Truyền Thuyết Sơn Thủy</h1>
          <div className="brand-sub">
            {mode === 'sandbox' ? 'Chế độ Thử chiêu · 60 tướng' : `${waveTitle} · ${waveSubtitle}`}
          </div>
        </div>
      </div>

      <div className="hud-center-stats">
        {mode !== 'sandbox' && (
          <>
            <div className="stat-chip hp" title="Máu người chơi">
              <Heart size={15} />
              <span>{hp}</span>
            </div>
            <div
              className="stat-chip round"
              title={
                mode === 'waves' && !isHunt(round) && !isMarket(round)
                  ? 'Giai đoạn ' +
                    stageLoss(round, 0).stage +
                    ' · Thua mất ' +
                    stageLoss(round, 0).base +
                    ' máu nền và 1 máu mỗi tướng địch còn sống'
                  : 'Vòng hiện tại'
              }
            >
              <span>{maxRounds > 0 ? `Vòng ${round}/${maxRounds}` : `Vòng ${roundLabel(round)}`}</span>
            </div>
          </>
        )}
        <div
          className={`stat-chip cap ${boardCount >= maxBoard ? 'full' : ''}`}
          title="Số tướng ra sân / tối đa"
        >
          <Swords size={14} />
          <span>
            {boardCount}/{maxBoard}
          </span>
        </div>
      </div>

      <div className="hud-actions">
        <div className="mode-switch" role="group" aria-label="Chế độ chơi">
          <button
            id="btn-pve"
            className={mode === 'story' ? 'seg-btn active' : 'seg-btn'}
            onClick={() => onToggleMode('story')}
          >
            PvE
          </button>
          <button
            id="btn-mode-waves"
            className={`seg-btn ${mode === 'waves' ? 'active' : ''}`}
            onClick={() => onToggleMode('waves')}
          >
            Đấu 6 người
          </button>
          <button
            id="btn-mode-sandbox"
            className={`seg-btn ${mode === 'sandbox' ? 'active' : ''}`}
            onClick={() => onToggleMode('sandbox')}
          >
            <Sparkles size={13} />
            Thử chiêu
          </button>
        </div>

        <button
          id="btn-model-showcase"
          className="icon-btn"
          onClick={onOpenShowcase}
          title="Xoay 360° và thử animation 60 tướng 3D"
        >
          <Box size={15} />
          <span className="hide-sm">Xem 3D</span>
        </button>

        <button
          id="btn-roster-guide"
          className="icon-btn"
          onClick={onOpenRoster}
          title="Xem 60 tướng & chiêu thức"
        >
          <BookOpen size={16} />
          <span className="hide-sm">60 tướng</span>
        </button>

        <button
          id="btn-speed"
          className={`icon-btn ${speed === 2 ? 'active' : ''}`}
          onClick={onToggleSpeed}
          title="Tốc độ giao tranh"
        >
          <FastForward size={16} />
          <span>{speed}×</span>
        </button>

        <button
          id="btn-mute"
          className="icon-btn square"
          onClick={onToggleMute}
          title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>

        <button className="icon-btn square" title="Về sảnh chính" aria-label="Về sảnh chính" onClick={home}><House size={15}/></button>
        <button id="btn-restart"  className="icon-btn square" onClick={onRestart} title="Chơi lại từ đầu">
          <RotateCcw size={15} />
        </button>

        <button
          id="btn-start-combat"
          className={`cta-fight ${phase !== 'prep' ? 'busy' : ''}`}
          disabled={phase !== 'prep' || boardCount === 0}
          onClick={onStartCombat}
        >
          {countdown ?? <Play size={15} fill="currentColor" />}
          <span>{phase === 'prep' ? 'Giao tranh' : phase === 'combat' ? 'Đang đấu' : 'Kết quả'}</span>
        </button>
      </div>
    </header>
  );
};
