/* ORBITA — simulator.js
   Interactive heliocentric solar system using Kepler's equations.
   Solves Kepler's equation iteratively for true anomaly, then projects
   onto the screen plane. Supports time-warp, labels, trails, and click-focus.
*/
(function () {
  'use strict';

  const data = window.ORBITA_DATA;
  if (!data) return;
  const canvas = document.querySelector('.sim-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, cx, cy, dpr = window.devicePixelRatio || 1;
  function resize() {
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2; cy = H / 2;
  }
  window.addEventListener('resize', resize); resize();

  /* ----- state ----- */
  const state = {
    epoch: Date.now() / 86400000,   // simulated time, in JD-ish days
    speed: 1,                       // simulation days per real second
    paused: false,
    pixelsPerAU: 60,
    showOrbits: true,
    showLabels: true,
    showTrails: false,
    showAsteroids: true,
    focus: null
  };

  const planets = data.planets.map((p, i) => ({
    ...p,
    trail: [],
    px: 0, py: 0,
    color: p.color,
    sizePx: Math.max(2, Math.log(p.physical.radius) - 5)
  }));

  /* ----- Kepler solver ----- */
  function solveKepler(M, e) {
    // M in radians
    let E = M;
    for (let i = 0; i < 7; i++) {
      E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    }
    return E;
  }

  function position(planet, t) {
    const o = planet.orbit;
    const a = o.semiMajorAxis;
    const e = o.eccentricity;
    const P = o.period; // days
    const M = (2 * Math.PI * t / P) % (2 * Math.PI);
    const E = solveKepler(M, e);
    const x = a * (Math.cos(E) - e);
    const y = a * Math.sqrt(1 - e * e) * Math.sin(E);
    return { x, y };
  }

  /* ----- scale handling ----- */
  function auToPx(au) {
    // logarithmic compression so all 8 fit on screen
    const k = Math.log10(au * 10 + 1);
    return k * state.pixelsPerAU;
  }

  /* ----- asteroid belt ----- */
  const asteroids = Array.from({ length: 360 }, () => {
    const a = 2.2 + Math.random() * 1.0;
    const ang = Math.random() * Math.PI * 2;
    const w = Math.random() * 0.5 + 0.5;
    return { a, ang, w, speed: (Math.random() * 0.4 + 0.6) / Math.pow(a, 1.5) };
  });

  const kuiper = Array.from({ length: 280 }, () => {
    const a = 30 + Math.random() * 20;
    const ang = Math.random() * Math.PI * 2;
    const w = Math.random() * 0.4 + 0.4;
    return { a, ang, w, speed: (Math.random() * 0.3 + 0.4) / Math.pow(a, 1.5) };
  });

  /* ----- main render ----- */
  function drawSun() {
    const r = 14;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 4);
    g.addColorStop(0, '#fff6d6');
    g.addColorStop(0.3, '#f0c14a');
    g.addColorStop(0.6, '#ff7a45');
    g.addColorStop(1, 'rgba(255,122,69,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r * 4, 0, 6.28318); ctx.fill();
    ctx.fillStyle = '#fff6d6';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.28318); ctx.fill();
  }

  function drawOrbit(p) {
    const o = p.orbit;
    const a = o.semiMajorAxis;
    const e = o.eccentricity;
    const b = a * Math.sqrt(1 - e * e);
    const fx = cx - auToPx(a * e);
    ctx.strokeStyle = 'rgba(74, 109, 216, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const steps = 128;
    for (let i = 0; i <= steps; i++) {
      const ang = i * 2 * Math.PI / steps;
      const x = fx + auToPx(a) * Math.cos(ang);
      const y = cy + auToPx(b) * Math.sin(ang);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function drawAsteroids(t) {
    if (!state.showAsteroids) return;
    ctx.fillStyle = 'rgba(184, 181, 172, 0.6)';
    for (const a of asteroids) {
      a.ang += a.speed * 0.00005;
      const x = cx + Math.cos(a.ang) * auToPx(a.a);
      const y = cy + Math.sin(a.ang) * auToPx(a.a);
      ctx.fillRect(x, y, a.w, a.w);
    }
    ctx.fillStyle = 'rgba(168, 224, 224, 0.4)';
    for (const k of kuiper) {
      k.ang += k.speed * 0.00005;
      const x = cx + Math.cos(k.ang) * auToPx(k.a);
      const y = cy + Math.sin(k.ang) * auToPx(k.a);
      ctx.fillRect(x, y, k.w, k.w);
    }
  }

  function drawPlanet(p, t) {
    const pos = position(p, t);
    const px = cx + auToPx(pos.x);
    const py = cy + auToPx(pos.y);
    p.px = px; p.py = py;

    if (state.showTrails) {
      p.trail.push({ x: px, y: py });
      if (p.trail.length > 240) p.trail.shift();
      ctx.strokeStyle = p.color + '66';
      ctx.lineWidth = 1;
      ctx.beginPath();
      p.trail.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
    }

    const r = state.focus === p.id ? p.sizePx * 1.6 : p.sizePx;
    const g = ctx.createRadialGradient(px - r * 0.3, py - r * 0.3, 0, px, py, r * 2);
    g.addColorStop(0, p.color);
    g.addColorStop(1, p.color + '00');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(px, py, r * 1.8, 0, 6.28318); ctx.fill();

    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(px, py, r, 0, 6.28318); ctx.fill();

    if (p.rings) {
      ctx.strokeStyle = p.color + 'aa';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(px, py, r * 2.4, r * 0.6, 0, 0, 6.28318);
      ctx.stroke();
    }

    if (state.showLabels) {
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillStyle = state.focus === p.id ? '#f0c14a' : 'rgba(184, 181, 172, 0.8)';
      ctx.fillText(p.name.toUpperCase(), px + r + 6, py + 4);
    }
  }

  let last = performance.now();
  function frame(now) {
    const dt = (now - last) / 1000;
    last = now;
    if (!state.paused) state.epoch += state.speed * dt;

    ctx.fillStyle = 'rgba(5, 7, 20, 0.92)';
    ctx.fillRect(0, 0, W, H);

    drawSun();
    if (state.showOrbits) planets.forEach(drawOrbit);
    drawAsteroids(state.epoch);
    planets.forEach(p => drawPlanet(p, state.epoch));

    // Update side readouts each frame
    updateReadouts();

    requestAnimationFrame(frame);
  }

  /* ----- UI hooks ----- */
  const $ = (s) => document.querySelector(s);
  const speed = $('#sim-speed');
  const speedVal = $('#sim-speed-v');
  const zoom = $('#sim-zoom');
  const zoomVal = $('#sim-zoom-v');
  const pauseBtn = $('#sim-pause');
  const resetBtn = $('#sim-reset');
  const dateOut = $('#sim-date');
  const focusOut = $('#sim-focus-name');

  if (speed) {
    speed.addEventListener('input', () => {
      const v = parseInt(speed.value);
      state.speed = Math.sign(v) * Math.pow(10, Math.abs(v) / 10);
      speedVal.textContent = formatSpeed(state.speed);
    });
  }
  if (zoom) {
    zoom.addEventListener('input', () => {
      state.pixelsPerAU = parseInt(zoom.value);
      zoomVal.textContent = `${state.pixelsPerAU}px/AU`;
    });
  }
  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      state.paused = !state.paused;
      pauseBtn.textContent = state.paused ? '▶ Resume' : '⏸ Pause';
      pauseBtn.classList.toggle('is-on', state.paused);
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.epoch = Date.now() / 86400000;
      state.focus = null;
      planets.forEach(p => p.trail = []);
    });
  }

  document.querySelectorAll('[data-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.toggle;
      state[k] = !state[k];
      btn.classList.toggle('is-on', state[k]);
    });
    if (state[btn.dataset.toggle]) btn.classList.add('is-on');
  });

  document.querySelectorAll('.sim-planet-list li').forEach(li => {
    li.addEventListener('click', () => {
      const id = li.dataset.id;
      state.focus = state.focus === id ? null : id;
      document.querySelectorAll('.sim-planet-list li').forEach(x => x.classList.toggle('focused', x.dataset.id === state.focus));
    });
  });

  /* tooltip on hover */
  const tooltip = document.querySelector('.sim-tooltip');
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let hit = null;
    for (const p of planets) {
      const d = Math.hypot(p.px - x, p.py - y);
      if (d < Math.max(10, p.sizePx + 6)) { hit = p; break; }
    }
    if (hit && tooltip) {
      tooltip.classList.add('show');
      tooltip.style.left = (x + 10) + 'px';
      tooltip.style.top = y + 'px';
      tooltip.innerHTML = `<span class="name">${hit.name}</span>${hit.orbit.semiMajorAxis.toFixed(2)} AU · period ${hit.orbit.period.toFixed(0)} d`;
    } else if (tooltip) {
      tooltip.classList.remove('show');
    }
  });

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    for (const p of planets) {
      const d = Math.hypot(p.px - x, p.py - y);
      if (d < Math.max(12, p.sizePx + 6)) {
        location.href = p.id + '.html';
        return;
      }
    }
  });

  function formatSpeed(s) {
    const abs = Math.abs(s);
    if (abs < 1) return `${(s * 24).toFixed(2)} h/s`;
    if (abs < 365) return `${s.toFixed(1)} d/s`;
    return `${(s / 365.25).toFixed(2)} y/s`;
  }

  function updateReadouts() {
    if (dateOut) {
      const d = new Date(state.epoch * 86400000);
      dateOut.textContent = d.toISOString().slice(0, 10);
    }
    if (focusOut) {
      focusOut.textContent = state.focus ? state.focus.toUpperCase() : 'NONE';
    }
  }

  requestAnimationFrame(frame);
})();
