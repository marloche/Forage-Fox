import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Scene } from './art';
import { Home, type Search } from './Home';
import { UpdateNotice } from './notices';
import { PlacePage } from './PlacePage';
import { PLACES } from './places';
import { go, useRoute } from './router';
import { useWhere } from './useWhere';

/** Ticks every half minute and when the app comes back, so "open" never goes stale on screen. */
function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const t = setInterval(tick, 30_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return now;
}

export function App() {
  const now = useNow();
  const where = useWhere();
  const [search, setSearch] = useState<Search>({ state: 'idle' });
  const [page, id] = useRoute();
  const place = page === 'place' ? PLACES.find((p) => p.id === id) : undefined;

  // Home keeps its scroll position and the plank that was tapped while a place is open.
  const left = useRef<{ y: number; id: string }>(undefined);
  useLayoutEffect(() => {
    // No bare "return scrollTo()": newer browsers return a promise, which React would call as a cleanup.
    if (place) {
      window.scrollTo(0, 0);
      return;
    }
    if (!left.current) return;
    document.getElementById(`plank-${left.current.id}`)?.focus({ preventScroll: true });
    window.scrollTo(0, left.current.y);
    left.current = undefined;
  }, [place]);

  return (
    <div className="app">
      <Scene />
      <div hidden={!!place}>
        <Home
          now={now}
          where={where}
          search={search}
          setSearch={setSearch}
          onOpen={(to) => {
            left.current = { y: window.scrollY, id: to };
            go('/place', to);
          }}
        />
      </div>
      {place && <PlacePage key={place.id} place={place} spot={where.spot} now={now} onBack={() => (left.current ? history.back() : go('/'))} />}
      <UpdateNotice />
    </div>
  );
}
