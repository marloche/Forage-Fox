import { useState } from 'react';
import { Awning, Fox, Goods } from './art';
import { statusText } from './hours';
import { searchAround, type Found } from './live';
import { deliveries, directions, milesText, nearest, suggest } from './nearby';
import { KINDS, PLACES, type Kind, type Place } from './places';
import { InstallHint } from './notices';
import type { useWhere } from './useWhere';

const SAYS = {
  market: 'This market is on right now',
  open: 'The closest place open right now',
  next: 'Nothing is open for sure. This one opens next',
  holiday: 'Holiday hours vary, so call first. This one is next on normal hours',
};

const FROM = { boca: 'Miles from central Boca', last: 'Miles from your last location', here: 'Miles from you' };

const goodsText = (p: Place) => {
  const s = KINDS.filter((k) => p.sells.some((g) => g.kind === k)).join(', ').toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export type Search = { state: 'idle' | 'busy' | 'failed' } | { state: 'done'; found: Found[]; near: string };

interface Props {
  now: Date;
  where: ReturnType<typeof useWhere>;
  search: Search;
  setSearch: (s: Search) => void;
  onOpen: (id: string) => void;
}

export function Home({ now, where, search, setSearch, onOpen }: Props) {
  const [kind, setKind] = useState<Kind | 'All'>('All');
  const rows = nearest(PLACES, where.spot, now, kind);
  const top = suggest(rows);
  const says = top?.why === 'next' && rows.some((r) => r.status.kind === 'holiday') ? 'holiday' : top?.why;
  // The card names the next opening, even when the list only says "holiday hours".
  const when = top?.row.status.kind === 'holiday' ? { ...top.row.status, kind: 'closed' as const } : top?.row.status;
  const vans = deliveries(PLACES, kind);

  async function look() {
    setSearch({ state: 'busy' });
    const here = await where.locate();
    try {
      const found = await searchAround(here ?? where.spot);
      setSearch({ state: 'done', found, near: here ? 'you' : where.from === 'boca' ? 'central Boca' : 'your last location' });
    } catch {
      setSearch({ state: 'failed' });
    }
  }

  return (
    <main>
      <h1 className="hidden">Forage-Fox: real food near you</h1>
      {top && says && when && (
        <section className="stand" aria-label="Suggestion">
          <div className="roof">
            <div className="wall" />
            <Fox />
            <Goods />
            <Awning className="awning" />
            <p>{SAYS[says]}</p>
          </div>
          <div className="counter">
            <h2 className="sign">
              <button onClick={() => onOpen(top.row.place.id)}>{top.row.place.name}</button>
            </h2>
            <p>
              {milesText(top.row.miles)} miles, {statusText(when, top.row.place.onlyIf).replace(/^O/, 'o')}
            </p>
            <a className="go" href={directions(top.row.place)}>
              Directions
            </a>
          </div>
        </section>
      )}

      <div className="tags" role="group" aria-label="Show places that sell">
        {(['All', ...KINDS] as const).map((k) => (
          <button key={k} className="tag" aria-pressed={k === kind} onClick={() => setKind(k)}>
            {k}
          </button>
        ))}
      </div>

      <div className="from">
        <span>{FROM[where.from]}</span>
        <button onClick={() => void where.locate()} disabled={where.asking}>
          {where.asking ? 'Finding you' : where.from === 'boca' ? 'Use my location' : 'Update'}
        </button>
      </div>
      <p className="say" role="status">
        {where.problem}
      </p>

      <ul className="post" aria-label="Places, nearest first">
        {rows.map(({ place, miles, status }) => (
          <li key={place.id}>
            <button id={`plank-${place.id}`} className={`plank ${status.kind === 'open' ? 'is-open' : 'is-shut'}`} onClick={() => onOpen(place.id)}>
              <span className="board">
                <b className="sign">{place.name}</b>
                <i>{milesText(miles)} mi</i>
                <span className="state">{statusText(status, place.onlyIf)}</span>
                <span>{goodsText(place)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {vans.length > 0 && (
        <section>
          <h2 className="sign head">Comes to you</h2>
          <ul className="post">
            {vans.map((p) => (
              <li key={p.id}>
                <button id={`plank-${p.id}`} className="plank is-shut" onClick={() => onOpen(p.id)}>
                  <span className="board">
                    <b className="sign">{p.name}</b>
                    <span>{p.when}</span>
                    <span>{goodsText(p)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="live">
        <h2 className="sign head">Somewhere else?</h2>
        <button className="around" onClick={() => void look()} disabled={search.state === 'busy'}>
          {search.state === 'busy' ? 'Searching' : 'Search around me'}
        </button>
        <p className="say" role="status">
          {search.state === 'failed' && "The search didn't work. Try again in a minute. The list above still does."}
          {search.state === 'done' && search.found.length === 0 && `Nothing more on the map within 10 miles of ${search.near}.`}
          {search.state === 'done' && search.found.length > 0 && `Not checked. ${search.found.length} more within 10 miles of ${search.near}. Names, hours and types are often wrong, so call or look them up first.`}
        </p>
        {search.state === 'done' && search.found.length > 0 && (
          <ul className="post" aria-label="Not checked">
            {search.found.map((f) => (
              <li key={f.id}>
                <a className="plank is-shut" href={directions({ spot: f.spot })}>
                  <span className="board">
                    <b className="sign">{f.name}</b>
                    <i>{milesText(f.miles)} mi</i>
                    <span>{f.what}, not checked</span>
                    {f.hours && <span>Listed hours: {f.hours}</span>}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="fine">
          This sends your location, rounded to about a mile, to OpenStreetMap's search. Map data ©{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
            OpenStreetMap contributors
          </a>
          .
        </p>
      </section>
      <InstallHint />
    </main>
  );
}
