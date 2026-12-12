# otx-tizenbrew

[TizenBrew](https://github.com/reisxd/TizenBrew) module that makes the
self-hosted [OpenTubeX](https://opentubex.org) web app usable on Samsung
Tizen TVs with the remote control.

OpenTubeX's web app ships no keyboard/remote handling at all (it is a
desktop-shaped UI), so TV users could not even navigate. This module injects
at document start:

- **[WICG/LG spatial-navigation polyfill](https://github.com/WICG/spatial-navigation)** (MIT,
  vendored verbatim) — arrow keys move focus per the W3C CSS Nav spec
- **Back key** (`10009`/`461`/`GoBack`) — closes the topmost dialog, else `history.back()`
- **Media keys** — play/pause toggles the video (keys registered via TizenBrew's
  `keys` manifest + TVInputDevice)
- **Red key** — jump to `#/home`
- **10-foot scaling** — `body { zoom: 1.25 }`, overridable via `localStorage["otx-tv-zoom"]`
- **Cursor hidden**, high-visibility `:focus` ring
- **First-run wizard auto-dismiss** — the app's worker storage is memory-only on
  Tizen 6.5, so the wizard reappears on every boot; the Skip button is clicked
  automatically

## Install

1. Install [TizenBrew](https://github.com/reisxd/TizenBrew) on the TV.
2. Add the module: `gh/GusQTC/otx-tizenbrew@1.0.0`
3. (Optional) Set it as the auto-launch module.

Point `package.json → websiteURL` at your own OpenTubeX web-app URL before
building, or fork and change it.

## License

MIT for the glue (`src/glue.js`); the vendored polyfill carries its own MIT
license (WICG / LG Electronics).
