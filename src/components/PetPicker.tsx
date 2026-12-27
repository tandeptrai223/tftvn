import {petRequirement,readSeason} from '../data/season';
import {practiceTarget} from '../data/quest';
import { Finale } from './Finale';
import { arts, labels, savedArt, equipArt, type Art, type Selection } from '../data/finishers';
import { HERO_MAP } from '../data/heroes';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, X } from 'lucide-react';
import { pets, type PetId } from '../data/pets';

export function PetPicker({ pet, choose }: { pet: PetId; choose: (id: PetId) => void }) {
  const [open, toggle] = useState(false);
  const [finish, tab] = useState(false);
  const [current, select] = useState<Selection>(savedArt);
  const [preview, show] = useState<Art>();
  function equip(id: Selection) {
    equipArt(id);
    select(id);
  }
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  function close() {
    dialog.current?.close();
    toggle(false);
    show(undefined);
    trigger.current?.focus();
  }
  return (
    <>
      <button
        className="pet-picker"
        ref={trigger}
        title={'Thần thú và kết liễu · ' + pets[pet].name}
        aria-label="Chọn thần thú"
        onClick={() => {
          select(savedArt());
          toggle(true);
        }}
      >
        <img alt={pets[pet].name} src={pets[pet].portrait} />
      </button>
      {open &&
        createPortal(
          <dialog
            className={preview ? 'art-viewer' : 'pet-dialog'}
            aria-label="Thần thú và kết liễu"
            ref={dialog}
            onCancel={(e) => {
              if (preview) {
                e.preventDefault();
                show(undefined);
              } else close();
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            {preview ? (
              <Finale
                preview
                duel={{
                  attacker: pet,
                  target: pet === 'cao' ? 'ho' : 'cao',
                  from: 'Bạn',
                  to: 'Đối thủ',
                  hp: practiceTarget.hp,
                  damage: practiceTarget.damage,
                  art: preview,
                }}
                done={() => show(undefined)}
                onEquip={(id) => {
                  equip(id);
                  show(undefined);
                }}
              />
            ) : (
              <section>
                <button className="pet-close" aria-label="Đóng" onClick={close}>
                  <X size={19} />
                </button>
                <small>TRUYỀN THUYẾT SƠN THỦY</small>
                <nav className="pet-tabs">
                  <button aria-pressed={!finish} onClick={() => tab(false)}>
                    Thần thú
                  </button>
                  <button aria-pressed={finish} onClick={() => tab(true)}>
                    Kết liễu
                  </button>
                </nav>
                {finish ? (
                  <>
                    <p>Chọn chiêu để dùng mỗi khi bạn loại một đối thủ. {practiceTarget.note} Xem thử không tính XP hay kết quả trận.</p>
                    <div className="art-grid">
                      {arts.map((id) => {
                        const [name, skill] = labels[id].split(' · ');
                        return (
                          <article key={id} className={current === id ? 'equipped' : ''}>
                            <button data-art={id} aria-pressed={current === id} onClick={() => equip(id)}>
                              <img alt="" src={HERO_MAP[id].portrait} />
                              <strong>{name}</strong>
                              <span>{skill}</span>
                              {current === id && <Check size={22} />}
                            </button>
                            <button
                              className="try-art"
                              aria-label={'Xem thử ' + name}
                              onClick={() => show(id)}
                            >
                              ▷ Xem thử
                            </button>
                          </article>
                        );
                      })}
                    </div>
                    <button
                      className="art-cycle"
                      aria-pressed={current === 'cycle'}
                      onClick={() => equip('cycle')}
                    >
                      {current === 'cycle' ? '✓ ' : ''}Luân phiên cả 6 chiêu
                    </button>
                  </>
                ) : (
                  <>
                    <p>
                      Nhấp chuột phải trên sân để di chuyển. Ở chợ phiên, chỉ vào món đồ còn hàng và nhấp
                      chuột phải để nhặt. Linh thú chưa mở vẫn hiện kèm điều kiện và tiến độ.
                    </p>
                    <div>
                      {(Object.keys(pets) as PetId[]).map((id) => {
                        const req = petRequirement(readSeason(), id);
                        return (
                        <button
                          key={id}
                          data-pet={id}
                          disabled={!req.unlocked}
                          aria-pressed={id === pet}
                          title={req.label + ' · ' + req.progress}
                          style={req.unlocked ? undefined : { opacity: 0.62 }}
                          onClick={() => {
                            choose(id);
                            close();
                          }}
                        >
                          <img src={pets[id].portrait} alt="" />
                          <strong>{pets[id].name}</strong>
                          <span>{req.unlocked ? pets[id].note : req.label + ' · ' + req.progress}</span>
                          {id === pet && <Check size={22} />}
                        </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </section>
            )}
          </dialog>,
          document.body,
        )}
    </>
  );
}
