import { useEffect, useRef } from 'react';
import { Awning, Crate } from './art';
import { statusOf, statusText } from './hours';
import { directions, milesBetween, milesText } from './nearby';
import type { Place, Spot } from './places';

const dateText = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export function PlacePage({ place, spot, now, onBack }: { place: Place; spot: Spot; now: Date; onBack: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, []);
  const status = statusOf(place.hours, now);
  const open = status.kind === 'open';

  return (
    <main className="place">
      <Awning className="awning wide" />
      <button className="back" onClick={onBack}>
        Back
      </button>
      <section className={`hang ${open ? 'is-open' : 'is-shut'}`}>
        <h1 className="sign" ref={title} tabIndex={-1}>
          {place.name}
        </h1>
        {place.type !== 'delivery' && <p className="state">{statusText(status, place.onlyIf)}</p>}
        <p>{place.when}</p>
        {place.address && (
          <p>
            {place.address}. {milesText(milesBetween(spot, place.spot!))}{'\u00a0'}miles.
          </p>
        )}
        {place.note && <p>{place.note}</p>}
      </section>
      <ul className="crates" aria-label="Sells">
        {place.sells.map((g) => (
          <Crate key={g.label} kind={g.kind} label={g.label} />
        ))}
      </ul>
      {place.sells.some((g) => g.raw) && (
        <p className="warn">Raw dairy: Florida only allows it to be sold labeled as pet food. It can carry harmful bacteria.</p>
      )}
      <div className="acts">
        {place.address && (
          <a className="go" href={directions(place)}>
            Directions
          </a>
        )}
        <div className="two">
          {place.phone ? (
            <a href={`tel:+1${place.phone.replaceAll('-', '')}`} aria-label={`Call ${place.phone}`}>
              Call
            </a>
          ) : (
            <span>No phone listed</span>
          )}
          <a href={place.website} target="_blank" rel="noopener">
            Website
          </a>
        </div>
      </div>
      <p className="fine">
        {place.unsure && <>{place.unsure} </>}
        Checked {dateText(place.checked)} on{' '}
        <a href={place.source} target="_blank" rel="noopener">
          {new URL(place.source).hostname.replace('www.', '')}
        </a>
        .
      </p>
    </main>
  );
}
