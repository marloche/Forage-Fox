import { useCallback, useEffect, useState } from 'react';
import { CENTRAL_BOCA } from './nearby';
import type { Spot } from './places';

const KEY = 'forage-fox:last-spot';

type From = 'boca' | 'last' | 'here';

function load(): Spot | undefined {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Spot | null;
    return s && Number.isFinite(s.lat) && Number.isFinite(s.lon) ? { lat: s.lat, lon: s.lon } : undefined;
  } catch {
    return undefined;
  }
}

function save(s: Spot) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // Storage is off. The app works the same, it just won't remember.
  }
}

/**
 * Where miles are measured from: central Boca, then my last location, then my location now.
 * It stays on the phone. Only live.ts sends one, rounded, when I ask for a search.
 */
export function useWhere() {
  const [{ spot, from }, setWhere] = useState<{ spot: Spot; from: From }>(() => {
    const last = load();
    return last ? { spot: last, from: 'last' } : { spot: CENTRAL_BOCA, from: 'boca' };
  });
  const [asking, setAsking] = useState(false);
  const [problem, setProblem] = useState<string>();

  /** Resolves to my location, or undefined if the phone won't say. */
  const locate = useCallback(
    () =>
      new Promise<Spot | undefined>((done) => {
        const fail = (why: string) => {
          setAsking(false);
          setProblem(why);
          done(undefined);
        };
        if (!navigator.geolocation) return fail("This browser can't share your location.");
        setAsking(true);
        setProblem(undefined);
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => {
            const here = { lat: coords.latitude, lon: coords.longitude };
            setAsking(false);
            setWhere({ spot: here, from: 'here' });
            save(here);
            done(here);
          },
          (e) => fail(e.code === e.PERMISSION_DENIED ? "Location is off, so the miles didn't change. You can allow it in iPhone Settings." : "Couldn't find your location. The miles didn't change."),
          { timeout: 10_000, maximumAge: 60_000 },
        );
      }),
    [],
  );

  // Already allowed: refresh without a tap. Otherwise wait for one, so opening the app never starts with a pop-up.
  useEffect(() => {
    navigator.permissions
      ?.query({ name: 'geolocation' })
      .then((p) => {
        if (p.state === 'granted') void locate();
      })
      .catch(() => {});
  }, [locate]);

  return { spot, from, asking, problem, locate };
}
