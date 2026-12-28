import { useEffect, useState } from 'react';
import { RotateCw, Maximize2 } from 'lucide-react';

type LockableOrientation = ScreenOrientation & {
  lock?: (orientation: 'landscape' | 'landscape-primary') => Promise<void>;
};

function tryLockLandscape() {
  try {
    const orient = screen.orientation as LockableOrientation | undefined;
    orient?.lock?.('landscape')?.catch(() => {});
  } catch {
    // Orientation lock unsupported on iOS Safari / desktop browsers
  }
}

export function RotatePrompt() {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onFirstTouch = () => {
      if (window.innerWidth <= 960 && window.matchMedia?.('(pointer: coarse)').matches) {
        tryLockLandscape();
      }
    };
    window.addEventListener('touchend', onFirstTouch, { once: true, passive: true });
    return () => window.removeEventListener('touchend', onFirstTouch);
  }, []);

  if (dismissed) return null;

  const lockNow = async () => {
    try {
      const el = document.documentElement as HTMLElement & {
        requestFullscreen?: () => Promise<void>;
        webkitRequestFullscreen?: () => Promise<void>;
      };
      if (!document.fullscreenElement) {
        if (el.requestFullscreen) await el.requestFullscreen();
        else el.webkitRequestFullscreen?.();
      }
    } catch {
      // Ignore fullscreen denial
    }
    tryLockLandscape();
  };

  return (
    <div className="rotate-prompt" role="dialog" aria-modal="true" aria-label="Xoay ngang điện thoại">
      <div className="rotate-prompt-card">
        <div className="rotate-phone-anim" aria-hidden="true">
          <div className="rotate-phone-frame">
            <span />
          </div>
          <RotateCw size={22} className="rotate-phone-arrow" />
        </div>
        <h2>Xoay ngang điện thoại</h2>
        <p>
          <strong>Truyền Thuyết Sơn Thủy</strong> được thiết kế nằm ngang để hiển thị trọn bàn cờ lục giác,
          hàng chờ và cửa hàng rõ nét hơn.
        </p>
        <div className="rotate-prompt-actions">
          <button type="button" className="rotate-btn-primary" onClick={lockNow}>
            <Maximize2 size={16} /> Toàn màn hình &amp; xoay ngang
          </button>
          <button type="button" className="rotate-btn-skip" onClick={() => setDismissed(true)}>
            Vẫn tiếp tục dọc
          </button>
        </div>
      </div>
    </div>
  );
}
