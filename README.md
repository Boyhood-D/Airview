<p align="center"><img src="docs/readme/banner.png" alt="Airview: aircraft on a detailed map, satellites on a rotating globe"></p>

<p align="center">
<a href="https://github.com/Boyhood-D/Airview/releases/latest"><img src="https://img.shields.io/github/v/release/Boyhood-D/Airview?style=flat-square&labelColor=0d131e&color=8fa8ff&label=release" alt="Latest release"></a>
<img src="https://img.shields.io/badge/platform-Windows%2010%2F11%20x64-8fa8ff?style=flat-square&labelColor=0d131e" alt="Platform: Windows 10/11 x64">
<img src="https://img.shields.io/badge/built%20with-Electron-8fa8ff?style=flat-square&labelColor=0d131e" alt="Built with Electron">
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-8fa8ff?style=flat-square&labelColor=0d131e" alt="MIT license"></a>
</p>

<p align="center"><a href="https://github.com/Boyhood-D/Airview/releases/latest"><strong>Download for Windows</strong></a> · <a href="docs/USER_GUIDE.md">User guide</a> · <a href="CHANGELOG.md">Release notes</a> · <a href="https://github.com/Boyhood-D/Airview/issues">Report an issue</a></p>

## Overview

**Airview is a free Windows app for exploring what is flying above you.** One workspace shows aircraft on a detailed map, the other shows satellites around a rotating Earth. Select anything to see what it is, where it is and how recent the data are.

![The Space workspace, with satellites around the Earth](docs/readme/space.jpg)

## Highlights

| Flights | Space |
| --- | --- |
| Worldwide and nearby reports, merged without duplicates | Rotating Earth with day and night shading |
| Identity cards and estimated flight phases | Calculated satellite positions and orbits |
| Following, favorites and session trails | Search by name, NORAD or COSPAR |
| Worldwide airport and airfield directory | Shortcut to the International Space Station |
| Filters, session playback, CSV and JSON export | Starter catalogue of 100 objects for offline use |

## Get started

1. Download the ZIP from the [latest release](https://github.com/Boyhood-D/Airview/releases/latest).
2. Extract the **entire ZIP** into a folder you can write to.
3. Open **Airview.exe**.

No account or subscription is needed. New reports require an internet connection. The app is not commercially signed, so Windows may show a warning; a SHA-256 file is provided to check the download.

**Updating?** Close Airview and keep your `Airview-data` folder beside the new executable. It holds your preferences and cached data.

## How it works

- **Aircraft:** Airview combines worldwide OpenSky reports with ADS-B.lol reports around the map center, and keeps the freshest position for each aircraft.
- **Satellites:** positions are calculated on your computer with the SGP4 model, from public orbital elements.
- **Quotas:** refreshes are spread across the day to respect each provider's limits. If one source fails, the other can continue.

## Good to know

- Coverage depends on public receivers, so some flights will be missing.
- Flight phases are estimates and routes are indicative. Old reports are dimmed and labelled.
- Satellite positions are predictions, not live telemetry.
- **For personal observation only.** Never use Airview for navigation, aircraft separation or air traffic control.

## Development

Electron · JavaScript · Canvas · satellite.js · esbuild

```sh
npm ci
npm run prepare:assets
npm run build
npm test
npm run test:app
npm start
```

Run `npm run package` on Windows to build the portable package. See the [performance notes](PERFORMANCE.md) and [contribution guide](CONTRIBUTING.md).

## Credits and license

Data and imagery: OpenSky Network, ADS-B.lol, ADSBdb, CelesTrak, TLE API by Ivan Stanojevic, OurAirports, OpenStreetMap, EOX, swisstopo, NASA, GEBCO and Natural Earth.

The original code is under the [MIT license](LICENSE). Provider data keep their own terms: EOX Sentinel-2 2025 imagery, for example, is for noncommercial use under CC BY-NC-SA 4.0. See the [third-party notices](THIRD_PARTY_NOTICES.md).

---

<p align="center"><sub>Made by <a href="https://github.com/Boyhood-D"><strong>Boyhood</strong></a> · Passionate about technology and new solutions<br><a href="https://github.com/Boyhood-D/Airview">Airview</a> · <a href="https://github.com/Boyhood-D/railview-switzerland">RailView Switzerland</a> · <a href="https://github.com/Boyhood-D/Boyhood-Project-public">All projects</a></sub></p>
