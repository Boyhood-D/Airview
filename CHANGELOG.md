# Release history

## 2.3.1 — 27 December 2026

### Fixed

- The selected traffic source is remembered after a restart.
- Full screen works again; the app had been refusing its own request.
- After a timeout, Airview announces the wait it really applies. When a provider was never reached, no local quota is used and the next attempt comes after one minute.
- Aircraft identity and airport history recover after a temporary outage instead of staying empty for the session.
- The independent satellite source is tried when the saved full catalogue is more than 30 days old.
- A selected satellite stays selected when the catalogue is refreshed. Show all satellites closes its card, and recentering the globe no longer moves the flight map.
- The minimal map is shown instead of NASA imagery, and zooming the globe no longer makes it flicker.
- Very large windows no longer reload map tiles endlessly.
- C-130, C-17 and Citation jets are no longer drawn as light aircraft. Unknown airport elevations are shown as not reported.
- A second launch from the same folder brings the open window forward, protecting the shared quota and preferences.

### Improved

- Far fewer redraws in wide views, where projected motion is too small to see.
- Keyboard: Space activates a focused button, focus survives list updates, and Ctrl, Alt and Windows key combinations no longer trigger shortcuts.
- Screen readers get button roles, pressed states and dialog names, without an announcement every two seconds in Space.
- More room for the traffic list in short windows.

### Security

- The Windows download now contains Electron 45.8.2 instead of 45.3.3, with the browser engine fixes published since.
- CI actions are pinned to exact commits, and Dependabot proposes updates every month.

### Project

- Version and project address come from package.json only.
- Electron 45.8.2, a CI workflow, and `npm run test:app`, which starts the real app with synthetic providers.

## 2.3.0 — 19 November 2026

- Minimal interface redesign, new Airview identity and bounded launch animation.
- All available satellites visible by default; removed automatic ISS isolation and added an overview control.
- Combined worldwide OpenSky and nearby ADS-B.lol observations with ICAO deduplication, freshest positions and identity enrichment.
- Independent persisted quotas, coalesced combined requests and partial-outage recovery.
- Background traffic polling pauses while hidden. Scrollable lists keep fixed controls visible.
- 59 automated tests, including merge freshness, expired observations and source outages.

## 2.2.1 — 18 November 2026

- Aircraft are rendered individually at every zoom. Numbered traffic clusters and their setting are removed.
- CelesTrak GP now uses compressed OMM CSV, with six-digit identifier support and strict schema validation.
- A dated starter catalogue of 100 popular objects from independent TLE API is bundled for first launch and outages. Limited coverage and element age remain explicit. This is not the complete CelesTrak active catalogue.
- Successful elements remain cached for two hours. Server errors pause checks at least fifteen minutes; retry scheduling honours backend cooldowns. Existing dated caches remain usable, without synthetic positions.
- Maintained documentation, interface, source comments and generated package instructions are in English.
- 56 automated tests, including CSV quoting and six-digit identifiers, TLE-to-OMM conversion, offline first launch and persisted provider backoff.

## 2.2.0 — 18 November 2026

Separate Flights and Space workspaces. Rotating Earth globe with calculated satellite positions, altitude, selected trajectories, occultation and day/night shading. Simplified navigation and radar-aircraft introduction. Persistent adaptive traffic budget, provider reserve and latest-report restoration. Fifty-one automated tests.

## 2.1.2 — 18 November 2026

Detailed OpenStreetMap, global Sentinel-2 and Switzerland HD basemaps; viewport tile scheduling and portable cache. Progressive airfield display and updated worldwide directory. Clearer identity cards, removal of decorative ATC mode and startup timing tied to the visible native window. Forty-one automated tests.

## 2.1.1 — 17 November 2026

Original minimal logo, startup screen and reduced-motion support. More compact interface, restrained selection transitions, reusable orbital buffers, cached number formatters and stable list updates. Corrected stale flight phases, phase reset and callsign-dependent route cache. Thirty-three automated tests.

## 2.1.0 — 17 November 2026

2D-only map release. Satellite ground tracks, NASA imagery, relief and day/night layers. Identity cards, estimated flight phases and symbolic aircraft categories. Worldwide airport search, access-dependent airport history and nearby observed activity. Filters, favorites, session playback and exports retained.

## 2.0.0 — 17 November 2026

Initial 3D globe, NASA terrain and imagery, day/night cycle, satellite and ISS propagation in a worker. Worldwide OpenSky traffic, category symbols, identity enrichment and indicative routes, airport directory and access-dependent history. UTC correction from HTTPS response dates and portable caches.

## 1.1.0

Improved 2D rendering, worldwide traffic grouping, smoother transitions, diagnostics and portable application data. Grouping was subsequently removed in 2.2.1.

## 1.0.0

Initial portable Windows aviation observation application with public traffic sources and a 2D map.
