# ORBITA

An interactive guide to the solar system. Calmly nerdy, scientifically grounded, visually distinctive. Static HTML / CSS / vanilla JS — no frameworks, no build step, no trackers.

## What's in here

### Pages (19)

| Page | What |
|------|------|
| `index.html` | Landing: animated CSS orrery, mission control bar, planet grid, Sun teaser, simulator teaser, scale, missions, footer |
| `simulator.html` | Live 3D-tilted heliocentric simulator |
| `sun.html` | The Sun — layered cross-section, 11-year cycle, future evolution |
| `mercury.html` ... `neptune.html` | Long-form pages for each of the 8 planets (lede, data, atmospheric ladder, SVG diagrams on Mercury / Saturn / Uranus) |
| `sky.html` | What's visible tonight, computed live from Kepler elements |
| `moons.html` | 17 notable moons, filterable by parent, size bar chart |
| `missions.html` | 38-entry mission archive, filterable by destination |
| `compare.html` | Side-by-side planet comparison with relative deltas |
| `dwarfs.html` | Dwarf planets, asteroid belt, Kuiper Belt, Oort Cloud, comets |
| `timeline.html` | Solar System timeline · 31 events · formation → far future |
| `exoplanets.html` | 12 notable exoplanets + detection methods |
| `glossary.html` | 65-term planetary science dictionary with live filter |
| `about.html` | Colophon, sources, credits |
| `404.html` | Themed "lost in space" |
| `planet.html` | Legacy redirect → `jupiter.html` |

### Interactive simulator

- Kepler's equation solved iteratively (Newton-Raphson, 7 iterations) **on every frame, in your browser**
- Full 3D orbital elements: a, e, i, Ω, ϖ, L₀ — not just 2D
- Adjustable viewing tilt (top-down ↔ edge-on)
- **Drag to pan**, **scroll wheel to zoom**, click a planet to focus
- Log-scale (fits all 8 orbits) ↔ linear-scale toggle
- Time-warp from hours/second to centuries/second; reversible
- Date picker — jump to any past or future epoch
- Optional rendering: orbits, labels, trails, asteroid belt, Kuiper Belt, focused planet moons, spacecraft, Lagrange points (L1 – L5)
- Live HUD: Earth distance · light-time · RA/Dec for focused planet
- Cinema mode — hides side panel
- Tracks 10 real spacecraft: Voyager 1/2, Pioneer 10/11, New Horizons, JWST, Parker Solar Probe, JUICE, Europa Clipper, BepiColombo

### Sky tonight (computed in the browser)

- Heliocentric positions propagated from J2000 mean elements to right now
- Solar elongation, apparent magnitude, evening/morning/opposition classification
- Top-down dial of inner Solar System with Earth and planet markers at their actual current positions
- Sun's apparent zodiacal position

### Shared

- `planet-data.js` — 8 planets · 8 dwarfs · 17 moons · 6 moon systems · 38 missions · 12 exoplanets · 31 timeline events · 10 spacecraft · 8-layer Sun model
- `main.js` — global search across **everything**, glossary filter, moons/missions filters, planet-card glow, scroll-hiding nav, live UTC clock, live ephemeris bar, canvas starfield with shooting stars, keyboard shortcuts, help overlay, toast notifications
- `simulator.js` — the Kepler 3D simulator
- `compare.js` — comparison tool (deltas, log-scale body rendering)
- `styles.css` — ~2,500-line design system, dark theme, prefers-reduced-motion, fully responsive

### Keyboard shortcuts (press `?` for the full overlay)

- `/` focus search · `Esc` close
- `1`–`8` jump to a planet · `9` Sun · `h` home · `o` simulator · `y` sky tonight
- In simulator: `space` pause · `r` reset · `c` cinema · `l` log/linear · `t` trails · `m` moons · `s` spacecraft · `↑↓` speed · `←→` direction

### Design

- Deep space void + per-planet accent colours (gold sun, ice cyan, plasma orange, jade L-point)
- Fraunces (variable serif) + Space Grotesk (sans) + JetBrains Mono
- Every planet, moon, dwarf, Sun and exoplanet star rendered procedurally in CSS — radial gradients, repeating linears, layered pseudo-elements
- Procedural double-layer star field with nebula gradient overlays
- Canvas-based shooting-star animation on background-canvas pages
- SVG diagrams on Mercury (internal structure), Saturn (rings), Uranus (axial tilt comparison)

### SEO / PWA

- Open Graph & Twitter card meta + dedicated `og-image.svg`
- `sitemap.xml` and `robots.txt`
- `manifest.webmanifest` — installable as a PWA
- Skip-to-content links

## Tech

- Static HTML, vanilla JS — no React/Vue/build tooling
- No external requests beyond Google Fonts
- Loads in under a second on slow connections; full payload ≈ 220 KB across 19 pages
- Accessible: semantic HTML, ARIA labels, skip-links, prefers-reduced-motion respected, keyboard navigable

## Deploy

GitHub Pages from `main` branch root. The `.github/workflows/jekyll-gh-pages.yml` workflow handles deployment.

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
- NASA Exoplanet Archive

## License

[![CC BY-NC 4.0](https://img.shields.io/badge/License-CC%20BY--NC%204.0-f0c14a.svg)](https://creativecommons.org/licenses/by-nc/4.0/)

Content and code are released under the **Creative Commons Attribution-NonCommercial 4.0 International** license. See [`LICENSE`](./LICENSE) for the full text.

- ✓ Share — copy and redistribute in any medium or format
- ✓ Adapt — remix, transform, and build upon the material
- ✗ **No commercial use** — 網站僅供教學使用 · 禁止作為營利用途
- ✓ Attribution required — credit ORBITA and link back to this repository

Non-commercial use includes personal study, academic teaching, public-library
displays, and similar educational settings. For any commercial use (textbooks,
paid courses, advertising-supported sites, branded merchandise, etc.) please
open an issue to discuss licensing.
