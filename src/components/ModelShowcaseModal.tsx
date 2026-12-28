import { ExecutionDemo, ExecutionTitle } from './Execution';
import { EXECUTION_END } from '../engine/actionTime';
import { regalia } from './models3d/regalia';
import { CarryFX } from './CarryFX';
import { augments } from '../data/augments';
import { Signature } from './Signature';
import { CastDemo } from './Elements';
import React, { useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { X } from 'lucide-react';
import { HERO_LIST, HERO_MAP, type HeroId } from '../data/heroes';
import { HeroModel3D, starSize } from './models3d/HeroModel3D';
import type { AnimState } from './models3d/types';

function PreviewTime({ timeline, scrub }: { timeline: { time: number }; scrub?: number }) {
  useFrame((_, dt) => {
    timeline.time = scrub ?? (timeline.time + Math.min(0.08, dt)) % 2.4;
  }, -1);
  return null;
}
interface ModelShowcaseModalProps {
  open: boolean;
  onClose: () => void;
}

// Đại Bàng là quái tinh anh ngoài HERO_LIST (không vào pool/shop/cân bằng),
// chỉ thêm vào showcase để xem mẫu shader cel-toon-3d.
const ELITE_SHOWCASE: HeroId[] = ['dai_bang'];
const SHOWCASE_HEROES: HeroId[] = [
  ...ELITE_SHOWCASE,
  'son_tinh',
  'thuy_tinh',
  ...HERO_LIST.map((h) => h.id).filter((id) => !['son_tinh', 'thuy_tinh'].includes(id)),
];
const ANIM_OPTIONS: Array<{ id: AnimState; label: string }> = [
  { id: 'idle', label: 'Đứng thở' },
  { id: 'walk', label: 'Di chuyển' },
  { id: 'attack', label: 'Tấn công' },
  { id: 'cast', label: 'Tung chiêu' },
  { id: 'hit', label: 'Bị đánh' },
  { id: 'death', label: 'Ngã gục' },
];

export const ModelShowcaseModal: React.FC<ModelShowcaseModalProps> = ({ open, onClose }) => {
  const [heroId, setHeroId] = useState<HeroId>(
    () =>
      SHOWCASE_HEROES.find((id) => id === new URLSearchParams(location.search).get('tuong')) ?? 'son_tinh',
  );
  const [star, setStar] = useState<1 | 2 | 3>(() =>
    new URLSearchParams(location.search).get('sao') === '3' ? 3 : 1,
  );
  const [anim, setAnim] = useState<AnimState>(
    new URLSearchParams(location.search).has('chieu')
      ? 'cast'
      : new URLSearchParams(location.search).has('danh')
        ? 'attack'
        : 'idle',
  );

  const [detail, zoom] = useState(() => new URLSearchParams(location.search).has('can-canh'));
  const [docForm, setDocForm] = useState<'son' | 'thuy'>(() =>
    new URLSearchParams(location.search).get('dang') === 'thuy' ? 'thuy' : 'son',
  );
  const female = (id: HeroId) =>
    ['tam', 'my_chau', 'tien_dung', 'tinh_ve', 'au_co', 'lieu_hanh', 'co_tien_oc', 'chuc_nu', 'ma_da'].includes(id) ||
    id.startsWith('mau_');
  const near = detail && anim !== 'cast';
  const scale = regalia[heroId]?.[7];
  const focus =
    (heroId === 'thanh_giong'
      ? 1.59
      : scale
        ? 1.707 * scale
        : heroId === 'kim_quy'
          ? 0.85
          : heroId === 'chan_tinh' || heroId === 'thuong_luong'
            ? 1.39
            : 1.02) * starSize[star];
  const [upgraded, upgrade] = useState(() => new URLSearchParams(location.search).has('loi'));
  const core = augments.find(a => a.hero === heroId);
  const showing = core && upgraded && anim === 'cast';
  const [scrub, seek] = useState<number>();
  const [replay, play] = useState(0);
  const timeline = React.useMemo(() => ({ time: 0 }), [heroId, replay, anim, star]);
  const archer = heroId === 'an_duong_vuong' || heroId === 'mai_an_tiem' || heroId === 'mau_thuong_ngan';
  const son = heroId === 'son_tinh';
  const portrait = detail && anim !== 'cast';
  if (!open) return null;

  const def = HERO_MAP[heroId];
  const finale = def.cost === 5 && star === 3;
  const film = finale && anim === 'cast';
  const far = showing || anim === 'cast' && (def.cost >= 3 || heroId === 'lac_long_quan');

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="showcase-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Đóng">
          <X size={18} />
        </button>

        <div className="sc3d-header">
          <div>
            <h2>Điện Thần Việt</h2>
            <p>Kéo chuột để xoay 360° • Cuộn để phóng to • Chọn Tung chiêu để xem kỹ năng</p>
          </div>
          <div className="sc3d-tabs">
            {SHOWCASE_HEROES.map((id) => (
              <button
                key={id}
                id={`showcase-${id}`}
                className={`sc3d-tab ${heroId === id ? 'active' : ''}`}
                onClick={() => {
                  seek(undefined);
                  setHeroId(id);
                }}
              >
                <img alt="" src={HERO_MAP[id].portrait} />
                {ELITE_SHOWCASE.includes(id) ? `${HERO_MAP[id].name} tinh anh · mẫu cel` : HERO_MAP[id].name}
              </button>
            ))}
          </div>
        </div>

        <div className={'sc3d-viewport' + (film ? ' execution-demo' : '')}>
          {film ? (
            <Canvas key={'film' + heroId} camera={{ position: [0, 9.6, 15.6], fov: 38 }} dpr={1}>
              <ExecutionDemo id={heroId} clock={timeline} scrub={scrub} />
            </Canvas>
          ) : (
            <Canvas
              shadows
              dpr={[1, 2]}
              key={
                far
                  ? heroId + star + anim
                  : near
                    ? heroId + star
                    : portrait
                      ? 'portrait'
                      : son
                        ? 'mountain'
                        : archer
                          ? 'archer'
                          : 'standard'
              }
              camera={{
                position: far
                  ? heroId === 'an_duong_vuong'
                    ? [-3.98, 2.45, 3.59]
                    : [1.31, 2.01, finale ? 7.61 : def.cost === 3 ? 5.47 : 6.46]
                  : near
                    ? [0.19, focus + 0.065, (scale ? 1.26 * scale : 2.52) * starSize[star]]
                    : portrait
                      ? [-0.398, 1.682, 1.44]
                      : son
                        ? [1.51, 1.55, 3.82]
                        : archer
                          ? [-3.39, 1.58, 2.52]
                          : [1.42, 1.6, 4.16],
                fov: 38,
              }}
            >
              <PreviewTime timeline={timeline} scrub={scrub} />
              <fog attach="fog" args={['#102438', 7, 14]} />
              {female(heroId) && (
                <directionalLight position={[-3, 0, 5]} color="#ffecdf" intensity={1.18} />
              )}
              <ambientLight intensity={son ? 0.42 : 0.68} color="#fff2d8" />
              <hemisphereLight args={['#ffe8bd', '#1a3c42', 0.85]} />
              <directionalLight
                position={son ? [6, 7, 3] : [4, 7, 5]}
                intensity={son ? 3.12 : 2.45}
                color="#fff0cf"
                castShadow
              />
              <directionalLight position={[-4, 3, -3]} intensity={3.3} color="#7dd3fc" />

              {/* Carved octagonal turntable pedestal */}
              <mesh position={[0, -0.08, 0]} receiveShadow>
                <cylinderGeometry args={[1.05, 1.18, 0.16, 16]} />
                <meshStandardMaterial color="#182335" roughness={0.5} metalness={0.28} />
              </mesh>
              <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.956, 0.98, 64]} />
                <meshStandardMaterial color="#e2aa3d" metalness={0.7} roughness={0.3} />
              </mesh>

              <group scale={starSize[star]} position={[0, 0.01, 0]}>
                <HeroModel3D
                  key={heroId + replay}
                  preview
                  castClock={anim === 'cast' ? timeline : undefined}
                  heroId={heroId}
                  animState={anim}
                  team="player"
                  star={star}
                  docForm={heroId === 'doc_cuoc' ? docForm : undefined}
                />
              </group>

              {anim === 'cast' && (heroId === 'son_tinh' || heroId === 'thuy_tinh') && (
                <CastDemo timeline={timeline} key={heroId + replay} sea={heroId === 'thuy_tinh'} />
              )}
              {anim === 'cast' && (
                <Signature key={heroId + replay} id={heroId} star={star} timeline={timeline} />
              )}
              {showing && <CarryFX id={heroId} timeline={timeline} />}
              {showing && heroId === 'my_chau' && <CarryFX id={heroId} timeline={timeline} side={-1} />}
              <OrbitControls
                enablePan={false}
                minDistance={0.78}
                maxDistance={8.4}
                maxPolarAngle={Math.PI * 0.49}
                target={[
                  0,
                  far
                    ? finale
                      ? 1.78
                      : 1.57
                    : near
                      ? focus
                      : portrait
                        ? (['ca_ong', 'kim_quy', 'ngu_tinh', 'ho_tinh'].includes(heroId) ? 0.89 : 1.5) *
                          starSize[star]
                        : son
                          ? 1.061
                          : 1.18,
                  0,
                ]}
                autoRotate={false}
                autoRotateSpeed={0.35}
              />
            </Canvas>
          )}
          {film && <ExecutionTitle id={heroId} clock={timeline} />}

          {anim !== 'cast' && (
            <button
              id="portrait"
              className="sc3d-tab"
              style={{ position: 'absolute', top: 12, left: 12 }}
              onClick={() => zoom(!detail)}
            >
              {detail ? 'Toàn thân' : 'Cận cảnh'}
            </button>
          )}
          {heroId === 'doc_cuoc' && (
            <div style={{ position: 'absolute', top: 12, left: anim !== 'cast' ? 104 : 12, display: 'flex', gap: 5 }}>
              {([['son', 'Dạng Sơn'], ['thuy', 'Dạng Thủy']] as const).map(([f, label]) => (
                <button
                  key={f}
                  id={`doc-form-${f}`}
                  className={'sc3d-tab ' + (docForm === f ? 'active' : '')}
                  onClick={() => setDocForm(f)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <div className="grades">
            {([1, 2, 3] as const).map((n) => (
              <button
                key={n}
                id={'grade-' + n}
                onClick={() => {
                  seek(undefined);
                  setStar(n);
                }}
                className={'sc3d-tab ' + (n === star ? 'active' : '')}
              >
                {'★'.repeat(n)}
              </button>
            ))}
          </div>
          <div className="sc3d-info-card">
            <div className="sc3d-name">{ELITE_SHOWCASE.includes(heroId) ? `${def.name} tinh anh` : def.name}</div>
            <div className="sc3d-role">
              {ELITE_SHOWCASE.includes(heroId)
                ? 'Quái tinh anh · mẫu cel-toon-3d (không vào pool/shop)'
                : def.roleLabel}
            </div>
            <div className="sc3d-skill">
              <strong>{showing ? core.name : def.skill.name}</strong>{' '}
              {showing ? core.effect : finale
                ? 'Kết liễu toàn bộ phe địch khi tung chiêu, xuyên khiên và miễn sát thương.'
                : def.skill.shortDesc}
            </div>
          </div>
        </div>

        {anim === 'cast' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              className="sc3d-tab"
              onClick={() => {
                seek(undefined);
                play((v) => v + 1);
              }}
            >
              Phát lại
            </button>
            {core && <button className={'sc3d-tab ' + (upgraded ? 'active' : '')}
              aria-pressed={upgraded} onClick={() => { upgrade(!upgraded); seek(undefined); play(v => v+1); }}>
              {upgraded ? 'Có lõi' : 'Không lõi'}
            </button>}
            <input
              aria-label="Xem từng nhịp tung chiêu"
              style={{ flex: 1, accentColor: '#eab456' }}
              type="range"
              min="0"
              max={film ? EXECUTION_END - 0.01 : 2.39}
              step=".01"
              value={scrub ?? 0}
              onChange={(e) => seek(+e.target.value)}
            />
            <small>{scrub === undefined ? 'Kéo để dừng' : scrub.toFixed(2) + ' s'}</small>
          </div>
        )}
        <div className="sc3d-anims">
          {ANIM_OPTIONS.map((a) => (
            <button
              key={a.id}
              id={`anim-${a.id}`}
              className={`sc3d-anim-btn ${anim === a.id ? 'active' : ''}`}
              onClick={() => {
                seek(undefined);
                zoom(false);
                setAnim(a.id);
              }}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
