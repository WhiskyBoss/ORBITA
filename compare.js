/* ORBITA — compare.js
   Two-column planet comparison tool with delta calculations.
*/
(function () {
  'use strict';
  const data = window.ORBITA_DATA;
  if (!data) return;

  const cols = document.querySelectorAll('.compare-column');
  if (!cols.length) return;

  // populate selects
  cols.forEach((col, i) => {
    const select = col.querySelector('.compare-select');
    if (!select) return;
    data.planets.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.name;
      select.appendChild(opt);
    });
    select.value = i === 0 ? 'earth' : 'jupiter';
    select.addEventListener('change', () => renderAll());
  });

  function findPlanet(id) { return data.planets.find(p => p.id === id); }

  function renderColumn(col, planet, other) {
    const body = col.querySelector('.compare-body');
    const name = col.querySelector('h3');
    const type = col.querySelector('.type');
    const stats = col.querySelector('.compare-stats');

    name.textContent = planet.name;
    type.textContent = `${planet.symbol}  ${planet.type}  ·  N° ${planet.number}`;

    body.className = `compare-body body ${planet.bodyClass}`;
    // size proportional to log of radius
    const k = Math.log(planet.physical.radius) / Math.log(70000); // jupiter ~ 1
    const px = 60 + k * 220;
    body.style.width = `${px}px`;
    body.style.height = `${px}px`;

    const rows = [
      { k: 'Diameter', v: `${(planet.physical.radius * 2).toLocaleString()} km`, n: planet.physical.radius * 2 },
      { k: 'Mass (Earths)', v: `${planet.physical.mass.toLocaleString()} M⊕`, n: planet.physical.mass },
      { k: 'Density', v: `${planet.physical.density} g/cm³`, n: planet.physical.density },
      { k: 'Gravity', v: `${planet.physical.gravity} m/s²`, n: planet.physical.gravity },
      { k: 'Escape velocity', v: `${planet.physical.escapeVelocity} km/s`, n: planet.physical.escapeVelocity },
      { k: 'Distance', v: `${planet.orbit.semiMajorAxis.toFixed(3)} AU`, n: planet.orbit.semiMajorAxis },
      { k: 'Orbital period', v: planet.orbit.period > 365 ? `${(planet.orbit.period/365.25).toFixed(2)} yr` : `${planet.orbit.period.toFixed(1)} d`, n: planet.orbit.period },
      { k: 'Orbital velocity', v: `${planet.orbit.velocity} km/s`, n: planet.orbit.velocity },
      { k: 'Day length', v: `${Math.abs(planet.physical.rotationPeriod / 24).toFixed(2)} d`, n: Math.abs(planet.physical.rotationPeriod) },
      { k: 'Axial tilt', v: `${planet.physical.axialTilt}°`, n: planet.physical.axialTilt },
      { k: 'Mean temp', v: `${planet.physical.surfaceTempMean}°C`, n: planet.physical.surfaceTempMean },
      { k: 'Moons', v: `${planet.moons}`, n: planet.moons },
    ];

    const otherStats = other ? renderColumnStats(other) : null;

    stats.innerHTML = rows.map((r, i) => {
      let delta = '';
      if (otherStats) {
        const o = otherStats[i].n;
        if (o && r.n && !isNaN(o) && !isNaN(r.n)) {
          const ratio = r.n / o;
          if (Math.abs(ratio - 1) > 0.02) {
            const cls = ratio > 1 ? 'up' : 'down';
            const sym = ratio > 1 ? '↑' : '↓';
            const fmt = ratio > 100 || ratio < 0.01 ? ratio.toExponential(1) : ratio.toFixed(2);
            delta = `<span class="delta ${cls}">${sym} ${fmt}× ${other.name}</span>`;
          }
        }
      }
      return `<li><span class="k">${r.k}</span><span class="v">${r.v}${delta}</span></li>`;
    }).join('');
  }

  function renderColumnStats(planet) {
    return [
      { n: planet.physical.radius * 2 },
      { n: planet.physical.mass },
      { n: planet.physical.density },
      { n: planet.physical.gravity },
      { n: planet.physical.escapeVelocity },
      { n: planet.orbit.semiMajorAxis },
      { n: planet.orbit.period },
      { n: planet.orbit.velocity },
      { n: Math.abs(planet.physical.rotationPeriod) },
      { n: planet.physical.axialTilt },
      { n: planet.physical.surfaceTempMean },
      { n: planet.moons }
    ];
  }

  function renderAll() {
    const ids = Array.from(cols).map(c => c.querySelector('.compare-select').value);
    const ps = ids.map(findPlanet);
    cols.forEach((col, i) => renderColumn(col, ps[i], ps[1 - i]));
  }
  renderAll();
})();
