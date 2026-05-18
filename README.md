# ORBITA

An interactive guide to the solar system. Calmly nerdy, scientifically grounded, visually distinctive. Static HTML / CSS / vanilla JS — no frameworks, no build step, no trackers.

Live demo (when published): `https://<your-user>.github.io/orbita/`

## What's in here

**Pages (14)**

- `index.html` — Landing: animated CSS solar system, mission control bar, planet grid, scale visualisation, mission log, simulator teaser
- `mercury.html` · `venus.html` · `earth.html` · `mars.html` · `jupiter.html` · `saturn.html` · `uranus.html` · `neptune.html` — Long-form profile for each planet (lede, data grid, atmospheric ladders, callouts, prev/next nav)
- `simulator.html` — Interactive Kepler-accurate heliocentric simulator: time-warp, zoom, orbits, trails, asteroid + Kuiper belts, hover tooltips, click-to-focus
- `compare.html` — Side-by-side planet comparison tool with relative deltas
- `moons.html` — Notable moons catalogue, filterable by parent planet, with size bar chart
- `missions.html` — 38-entry mission archive, filterable by destination
- `dwarfs.html` — Dwarf planets, asteroid belt, Kuiper Belt, Oort Cloud, comets
- `glossary.html` — 65-term planetary science glossary with live filter
- `about.html` — Colophon, sources, credits
- `planet.html` — Legacy redirect to `jupiter.html`

**JavaScript**

- `planet-data.js` — Shared data module: 8 planets, 8 dwarfs, 17 notable moons, 38 missions. All cross-checked against NASA / IAU / JPL primary sources.
- `main.js` — Shared interactions: search across all bodies and missions, glossary filter, moons/missions filters, hover-glow planet cards, scroll-hiding nav, live UTC clock, canvas starfield with occasional shooting stars
- `simulator.js` — Kepler-equation solver (Newton iteration to 7 steps), heliocentric projection, asteroid + Kuiper belt simulation, time-warp & zoom, label rendering
- `compare.js` — Side-by-side comparison: dynamic stat ratios, log-scale body rendering

**Styles**

- `styles.css` — Single ~2,000-line design system with star-field background, nebula gradients, per-planet body gradients (all 8 + dwarfs + 16 moons rendered procedurally), responsive grid, prefers-reduced-motion, dark theme

## Design

- Deep space void + starlight + per-planet accent colours (gold sun, ice cyan, plasma orange)
- Fraunces (variable serif) + Space Grotesk (sans) + JetBrains Mono
- Animated orbits at scientifically-suggestive periods (faster for inner planets)
- All planets, moons, and dwarfs are pure CSS — radial gradients, repeating linears, layered pseudo-elements
- Procedural double-layer starfield with nebula gradient overlays
- Canvas-based shooting-star background on some pages

## Tech

- Static HTML, vanilla JS (no React/Vue/build tooling)
- No external requests beyond Google Fonts
- Loads in under a second on slow connections; total payload ≈ 150 KB
- Accessible: semantic HTML, prefers-reduced-motion respected, keyboard search

## Deploy

GitHub Pages from `main` branch root. The `.github/workflows/jekyll-gh-pages.yml` workflow already handles deployment.

```bash
git push origin main
```

## Local development

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static file server works. There is no build step.

## Sources

Cross-checked against:
- NASA Planetary Fact Sheets (nssdc.gsfc.nasa.gov)
- JPL Small-Body Database
- IAU Working Group on Cartographic Coordinates and Rotational Elements
- ESA Planetary Science Archive

Discoveries and mission details cross-referenced with original announcement papers where possible.

## License

Content and code are free to fork, copy, mirror, and remix.
