import { Duel } from './components/Duel';
import { MarketPreview } from './components/Carousel';
import { FinalePreview } from './components/Finale';
import { Palace } from './components/Palace';
import type { GameMode } from './engine/types';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import App from './App';
import './styles/hue.css';
import './components/market.css';
import './styles/ink.css';

function Entry() {
  const [mode, start] = useState<GameMode | null>(() =>
    location.hash === '#pve'
      ? 'story'
      : location.hash === '#than-viet' || new URLSearchParams(location.search).has('choi')
        ? 'waves'
        : null,
  );
  if (!mode) return <Palace start={start} />;
  return (
    <App
      initialMode={mode}
      home={() => {
        history.replaceState(null, '', location.pathname);
        start(null);
      }}
    />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {location.hash === '#duel' ? (
      <Duel />
    ) : (
      <>
        {new URLSearchParams(location.search).get('thu') === 'cho' ? (
          <MarketPreview />
        ) : location.hash === '#ket-lieu' ? (
          <FinalePreview />
        ) : (
          <Entry />
        )}
      </>
    )}
  </StrictMode>,
);
