# Forage-Fox

A small web app that lists real, minimally processed food near Boca Raton, Florida, nearest first: farmers markets, farm stands, butchers, fish and produce shops, and groceries with a good whole-food selection. A fox runs the stand. It is made for an iPhone Home Screen and opens offline.

Live: https://marloche.github.io/Forage-Fox/

- **Top of the page:** one suggestion. A market that's on now within 10 miles wins, because it only runs a few hours a week. Otherwise it's the nearest open place, or whatever opens next.
- **List:** every place by distance, with open or closed in Florida time and what it sells.
- **Place page:** hours, address, what it sells, Directions (Apple Maps), Call, Website, and when it was checked.
- **Search around me:** a live OpenStreetMap search within 10 miles. Those results are not checked, and they stay in their own section.

## Setup and dev
Needs Node 24.
```
npm install
npm run dev        # local dev server
npm test           # unit tests: distance, hours, suggestion, live search, place list
npm run build      # type check + production build in dist/
npm run preview    # serve dist/ under /Forage-Fox/, as Pages does
```

## Deploy (GitHub Pages)
Pushing to `main` runs `.github/workflows/pages.yml`, which tests, builds and deploys.

One-time setting before the first deploy: repo **Settings → Pages → Source: GitHub Actions**.

The Pages path is the `BASE` constant in `vite.config.ts`. It must match the repo name exactly, including upper and lower case. Installed copies show "A new version is ready" after a deploy.

## Install on iPhone
Open the app in Safari, tap Share, then **Add to Home Screen**.

## Recheck the place list
Do this every few months, and in September and October when the markets post new season dates. Everything is in `src/places.ts`.

1. Open each place's `source` link. Compare the hours, address, phone and what it sells.
2. Fix what changed. If the page no longer says something, remove the field. Never guess: a place without `hours` shows "Hours unknown, call to check" and never counts as open.
3. If the address is new, open `https://maps.apple.com/?q=<address>` in a browser. Check that the pin is on the right building, and copy the `coordinate` from the page's address bar into `spot`. Don't trust a street-number geocoder alone: one put a store 1.3 miles away.
4. Set `checked` to today, but only on the places you opened.
5. Run `npm test`. It fails on a missing source, date or spot, and on hours that don't make sense.

Season dates to renew: Boca Green Market (ends 2027-05-02) and Delray GreenMarket (ends 2027-05-22). After the last date they show "Season over, check for new dates".

To add a place, copy an entry. It needs evidence, on its own site if possible, that it sells grass-fed or pasture-raised meat, pasture eggs, grass-fed dairy, raw honey, local produce or local fish. No restaurants, meal prep or supplement shops.

### How hours work
- Days are 0 (Sunday) to 6 (Saturday), and times are Florida time.
- `weeks: [1, 3]` means the first and third of that weekday in a month.
- `season` is either yearly (`10-01` to `05-31`) or one published season (`2026-10-24` to `2027-05-22`).
- `onlyIf` is for places where "open" depends on something, like rain. It shows next to the closing time, and sure places are suggested first.
- On major holidays nothing shows as open, because the sources don't list holiday hours. The list of days is in `src/hours.ts`.

## Privacy
There are no accounts, analytics or servers. Your last location is saved on the phone only, so the list starts there next time. "Search around me" is the one thing that sends it anywhere: rounded to about a mile, to OpenStreetMap's Overpass server. Directions, Call and Website open Apple Maps, the phone and the place's site.

Every cache and storage name starts with `forage-fox` because other apps share the marloche.github.io origin.

## Code map
- `src/places.ts`: the starter list
- `src/hours.ts`: open or closed, in Florida time
- `src/nearby.ts`: distance, sorting, the suggestion, the Directions link
- `src/live.ts`: Search around me
- `src/useWhere.ts`: the phone's location
- `src/Home.tsx`, `src/PlacePage.tsx`, `src/art.tsx`, `src/styles.css`: the two screens, the drawings and the look

## Credits
Map search data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Sign lettering: [Londrina Solid](https://fonts.google.com/specimen/Londrina+Solid), SIL Open Font License, in `public/fonts/`.
