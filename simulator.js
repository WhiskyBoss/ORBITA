/* ORBITA — simulator.js
   Interactive heliocentric simulator.

   - Solves Kepler's equation iteratively (Newton-Raphson, 7 iterations)
   - Full 3D orbital elements: a, e, i, Ω, ϖ, L₀
   - Projects to screen with adjustable viewing tilt
   - Mouse drag pans the camera; wheel zooms
   - Optional log-scale compression so all 8 orbits fit
   - Renders planet moons when zoomed/focused
   - Tracks spacecraft (Voyagers, JWST, Parker, JUICE, etc.)
   - Date picker jumps to any epoch
   - Computes Earth distance and light-time live
*/
(function () {
  'use strict';

  const data = window.ORBITA_DATA;
  if (!data) return;

  const canvas = document.querySelector('.sim-canvas');
  if (!canvas) return;

  const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
  if (!ctx) return;          // no 2D support — bail out cleanly
  let W, H, cx, cy, dpr = window.devicePixelRatio || 1;

  function resize() {
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2; cy = H / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  /* ============= state ============= */
  const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);
  const state = {
    epochDays: (Date.now() - J2000_MS) / 86400000,
    speed: 10,                       // days per real second (range -3650 .. 3650)
    paused: false,
    scale: 'log',                    // 'log' or 'linear'
    pixelsPerAU: 60,
    panX: 0, panY: 0,
    tiltDeg: 35,                     // viewing tilt around screen-X (0 = top-down, 90 = edge-on)
    rotationDeg: 0,                  // rotation around screen-Z
    showOrbits: true,
    showLabels: true,
    showTrails: false,
    showAsteroids: true,
    showSpacecraft: true,
    showLagrange: false,
    showMoons: false,
    focus: null,
    dragging: false,
    dragLast: null,
    cinema: false
  };

  /* ============= Kepler solver ============= */
  function deg2rad(d) { return d * Math.PI / 180; }

  function solveKepler(M, e) {
    let E = M;
    for (let i = 0; i < 7; i++) {
      E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    }
    return E;
  }

  /* Compute heliocentric 3D position (in AU) from orbital elements. */
  function position3D(o, t) {
    const a = o.semiMajorAxis;
    const e = o.eccentricity;
    const P = o.period;                                            // days
    const Lnow = (o.meanLongJ2000 || 0) + (360 * t / P);
    const omegaBar = o.perihelionLong || 0;
    const Mdeg = ((Lnow - omegaBar) % 360 + 360) % 360;
    const M = deg2rad(Mdeg);
    const E = solveKepler(M, e);

    // position in orbital plane (perihelion along +x)
    const xPlane = a * (Math.cos(E) - e);
    const yPlane = a * Math.sqrt(1 - e * e) * Math.sin(E);

    // rotate to ecliptic frame using ω (argument of perihelion) = ϖ - Ω, and Ω
    const Omega = deg2rad(o.ascendingNode || 0);
    const omega = deg2rad(omegaBar - (o.ascendingNode || 0));
    const inc = deg2rad(o.inclination || 0);

    // rotate by ω around z-axis (within plane)
    const xp1 = xPlane * Math.cos(omega) - yPlane * Math.sin(omega);
    const yp1 = xPlane * Math.sin(omega) + yPlane * Math.cos(omega);
    const zp1 = 0;

    // tilt by inclination around x-axis
    const xp2 = xp1;
    const yp2 = yp1 * Math.cos(inc) - zp1 * Math.sin(inc);
    const zp2 = yp1 * Math.sin(inc) + zp1 * Math.cos(inc);

    // rotate by ascending node Ω around z-axis
    const x = xp2 * Math.cos(Omega) - yp2 * Math.sin(Omega);
    const y = xp2 * Math.sin(Omega) + yp2 * Math.cos(Omega);
    const z = zp2;

    return { x, y, z };
  }

  /* Scale handling: log compresses, linear is true. */
  function scaleAU(au) {
    if (state.scale === 'log') {
      const sign = Math.sign(au);
      const k = Math.log10(Math.abs(au) * 8 + 1);
      return sign * k * state.pixelsPerAU;
    }
    return au * state.pixelsPerAU * 0.5;
  }

  /* 3D → screen projection (apply tilt + rotation) */
  function project(p) {
    const rot = deg2rad(state.rotationDeg);
    const x1 = p.x * Math.cos(rot) - p.y * Math.sin(rot);
    const y1 = p.x * Math.sin(rot) + p.y * Math.cos(rot);
    const z1 = p.z;

    const tilt = deg2rad(state.tiltDeg);
    const xs = x1;
    const ys = y1 * Math.cos(tilt) - z1 * Math.sin(tilt);
    return {
      x: cx + state.panX + scaleAU(xs),
      y: cy + state.panY + scaleAU(ys),
      depth: y1 * Math.sin(tilt) + z1 * Math.cos(tilt)
    };
  }

  /* ============= bodies ============= */
  const planets = data.planets.map(p => ({
    ...p,
    trail: [],
    px: 0, py: 0,
    sizePx: Math.max(2.5, Math.log(p.physical.radius) - 5),
    pos3: { x: 0, y: 0, z: 0 }
  }));

  function planetById(id) { return planets.find(p => p.id === id); }

  /* ============= belts ============= */
  const asteroids = Array.from({ length: 420 }, () => {
    const a = 2.1 + Math.random() * 1.2;
    const ang0 = Math.random() * Math.PI * 2;
    const inc = (Math.random() - 0.5) * 0.15;
    const w = Math.random() * 0.6 + 0.4;
    return { a, ang0, inc, w, speed: (Math.random() * 0.4 + 0.6) / Math.pow(a, 1.5) };
  });

  const kuiper = Array.from({ length: 360 }, () => {
    const a = 30 + Math.random() * 22;
    const ang0 = Math.random() * Math.PI * 2;
    const inc = (Math.random() - 0.5) * 0.4;
    const w = Math.random() * 0.5 + 0.4;
    return { a, ang0, inc, w, speed: (Math.random() * 0.3 + 0.4) / Math.pow(a, 1.5) };
  });

  /* ============= drawing ============= */
  function drawStars() {
    // backdrop is the page; canvas stays mostly transparent (clear handled below)
  }

  function drawSun() {
    const sp = project({ x: 0, y: 0, z: 0 });
    const r = 16;
    const g = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, r * 5);
    g.addColorStop(0, '#fff6d6');
    g.addColorStop(0.25, '#f0c14a');
    g.addColorStop(0.55, '#ff7a45');
    g.addColorStop(1, 'rgba(255,122,69,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(sp.x, sp.y, r * 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6d6';
    ctx.beginPath(); ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2); ctx.fill();
  }

  function drawOrbit(p) {
    const o = p.orbit;
    ctx.strokeStyle = state.focus === p.id ? 'rgba(240,193,74,0.5)' : 'rgba(74, 109, 216, 0.18)';
    ctx.lineWidth = state.focus === p.id ? 1.6 : 1;
    ctx.beginPath();
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const E = (i / steps) * Math.PI * 2;
      const xPlane = o.semiMajorAxis * (Math.cos(E) - o.eccentricity);
      const yPlane = o.semiMajorAxis * Math.sqrt(1 - o.eccentricity * o.eccentricity) * Math.sin(E);
      const Omega = deg2rad(o.ascendingNode || 0);
      const omega = deg2rad((o.perihelionLong || 0) - (o.ascendingNode || 0));
      const inc = deg2rad(o.inclination || 0);
      const xp1 = xPlane * Math.cos(omega) - yPlane * Math.sin(omega);
      const yp1 = xPlane * Math.sin(omega) + yPlane * Math.cos(omega);
      const yp2 = yp1 * Math.cos(inc);
      const zp2 = yp1 * Math.sin(inc);
      const x = xp1 * Math.cos(Omega) - yp2 * Math.sin(Omega);
      const y = xp1 * Math.sin(Omega) + yp2 * Math.cos(Omega);
      const sp = project({ x, y, z: zp2 });
      if (i === 0) ctx.moveTo(sp.x, sp.y); else ctx.lineTo(sp.x, sp.y);
    }
    ctx.stroke();
  }

  function drawBelts(t) {
    if (!state.showAsteroids) return;
    for (const a of asteroids) {
      a.ang0 += a.speed * 0.00006;
      const x = Math.cos(a.ang0) * a.a;
      const y = Math.sin(a.ang0) * a.a;
      const z = a.inc;
      const sp = project({ x, y, z });
      ctx.fillStyle = 'rgba(184, 181, 172, 0.55)';
      ctx.fillRect(sp.x, sp.y, a.w, a.w);
    }
    for (const k of kuiper) {
      k.ang0 += k.speed * 0.00006;
      const x = Math.cos(k.ang0) * k.a;
      const y = Math.sin(k.ang0) * k.a;
      const z = k.inc;
      const sp = project({ x, y, z });
      ctx.fillStyle = 'rgba(168, 224, 224, 0.4)';
      ctx.fillRect(sp.x, sp.y, k.w, k.w);
    }
  }

  function drawPlanet(p, t) {
    const pos = position3D(p.orbit, t);
    p.pos3 = pos;
    const sp = project(pos);
    p.px = sp.x; p.py = sp.y; p.depth = sp.depth;

    if (state.showTrails) {
      p.trail.push({ x: sp.x, y: sp.y });
      if (p.trail.length > 300) p.trail.shift();
      ctx.strokeStyle = p.color + '55';
      ctx.lineWidth = 1;
      ctx.beginPath();
      p.trail.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
    }

    const r = state.focus === p.id ? p.sizePx * 1.7 : p.sizePx;
    const g = ctx.createRadialGradient(sp.x - r * 0.3, sp.y - r * 0.3, 0, sp.x, sp.y, r * 2);
    g.addColorStop(0, p.color);
    g.addColorStop(1, p.color + '00');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(sp.x, sp.y, r * 1.9, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2); ctx.fill();

    if (p.rings) {
      const tilt = deg2rad(state.tiltDeg);
      ctx.strokeStyle = p.color + 'aa';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, r * 2.6, r * 2.6 * Math.abs(Math.cos(tilt)), deg2rad(state.rotationDeg), 0, Math.PI * 2);
      ctx.stroke();
    }

    if (state.showLabels) {
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = state.focus === p.id ? '#f0c14a' : 'rgba(184, 181, 172, 0.8)';
      ctx.fillText(p.name.toUpperCase(), sp.x + r + 6, sp.y + 4);
    }

    /* draw moons of focused planet */
    if (state.showMoons && state.focus === p.id && data.planetMoons[p.id]) {
      drawMoons(p, t);
    }
  }

  function drawMoons(planet, t) {
    const moons = data.planetMoons[planet.id];
    if (!moons) return;
    const sp = { x: planet.px, y: planet.py };
    /* moon orbits drawn around the planet using planet-radii units; we map them to a fixed visual scale */
    const baseR = Math.max(28, planet.sizePx * 1.5);
    const maxA = Math.max(...moons.map(m => m.a));
    const tilt = deg2rad(state.tiltDeg);
    for (const m of moons) {
      const angle = (t / m.period) * Math.PI * 2;
      const rPx = baseR + (m.a / maxA) * 60;
      const x = sp.x + Math.cos(angle) * rPx;
      const y = sp.y + Math.sin(angle) * rPx * Math.abs(Math.cos(tilt));

      /* moon orbit ring */
      ctx.strokeStyle = 'rgba(240,193,74,0.18)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, rPx, rPx * Math.abs(Math.cos(tilt)), 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '9px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(240,193,74,0.6)';
      ctx.fillText(m.name, x + 6, y + 3);
    }
  }

  /* ============= spacecraft ============= */
  function spacecraftPosition(sc, t) {
    /* fixed-vector spacecraft (interstellar): drift at constant velocity */
    if (sc.x !== undefined) {
      /* approximate days-since-launch motion in AU */
      const yearsFromNow = t / 365.25;
      return {
        x: sc.x + (sc.vx || 0) * yearsFromNow / 30,    /* slow visual drift */
        y: sc.y + (sc.vy || 0) * yearsFromNow / 30,
        z: sc.z + (sc.vz || 0) * yearsFromNow / 30
      };
    }
    /* L2-anchored spacecraft (JWST) */
    if (sc.orbitParent === 'earth-l2') {
      const earth = planetById('earth');
      const ep = position3D(earth.orbit, t);
      const r = Math.hypot(ep.x, ep.y, ep.z);
      const f = (r + 0.01) / r;
      return { x: ep.x * f, y: ep.y * f, z: ep.z * f };
    }
    /* orbiter spacecraft */
    if (sc.orbitElements) {
      return position3D({
        semiMajorAxis: sc.orbitElements.a,
        eccentricity: sc.orbitElements.e,
        inclination: sc.orbitElements.i,
        ascendingNode: 0, perihelionLong: 0, meanLongJ2000: 0,
        period: sc.orbitElements.period
      }, t);
    }
    return { x: 0, y: 0, z: 0 };
  }

  function drawSpacecraft(t) {
    if (!state.showSpacecraft) return;
    for (const sc of data.spacecraft) {
      const pos = spacecraftPosition(sc, t);
      const sp = project(pos);
      if (sp.x < -50 || sp.x > W + 50 || sp.y < -50 || sp.y > H + 50) continue;

      /* glyph: small diamond */
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#f0c14a';
      ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();

      if (state.showLabels) {
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(240,193,74,0.75)';
        ctx.fillText(sc.name, sp.x + 8, sp.y + 3);
      }
    }
  }

  /* ============= Lagrange points ============= */
  function drawLagrange(t) {
    if (!state.showLagrange) return;
    const earth = planetById('earth');
    const ep = position3D(earth.orbit, t);
    const r = Math.hypot(ep.x, ep.y, ep.z);
    const ux = ep.x / r, uy = ep.y / r, uz = ep.z / r;

    const pts = [
      { name: 'L1', x: ep.x - ux * 0.01, y: ep.y - uy * 0.01, z: ep.z - uz * 0.01 },
      { name: 'L2', x: ep.x + ux * 0.01, y: ep.y + uy * 0.01, z: ep.z + uz * 0.01 },
      { name: 'L3', x: -ep.x, y: -ep.y, z: -ep.z },
      /* L4 and L5 — 60° ahead/behind Earth along its orbit */
      { name: 'L4', x: ep.x * Math.cos(Math.PI/3) - ep.y * Math.sin(Math.PI/3), y: ep.x * Math.sin(Math.PI/3) + ep.y * Math.cos(Math.PI/3), z: ep.z },
      { name: 'L5', x: ep.x * Math.cos(-Math.PI/3) - ep.y * Math.sin(-Math.PI/3), y: ep.x * Math.sin(-Math.PI/3) + ep.y * Math.cos(-Math.PI/3), z: ep.z }
    ];

    for (const pt of pts) {
      const sp = project(pt);
      ctx.strokeStyle = 'rgba(94, 196, 148, 0.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sp.x - 5, sp.y); ctx.lineTo(sp.x + 5, sp.y);
      ctx.moveTo(sp.x, sp.y - 5); ctx.lineTo(sp.x, sp.y + 5);
      ctx.stroke();
      ctx.font = '9px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(94, 196, 148, 0.9)';
      ctx.fillText(pt.name, sp.x + 7, sp.y - 4);
    }
  }

  /* ============= main loop ============= */
  let last = performance.now();
  function frame(now) {
    const dt = (now - last) / 1000;
    last = now;
    if (!state.paused) state.epochDays += state.speed * dt;

    ctx.fillStyle = 'rgba(5, 7, 20, 0.92)';
    ctx.fillRect(0, 0, W, H);

    drawSun();
    if (state.showOrbits) planets.forEach(drawOrbit);
    drawBelts(state.epochDays);
    drawLagrange(state.epochDays);

    /* sort planets by depth so closer ones draw on top */
    const sorted = [...planets].sort((a, b) => (a.depth || 0) - (b.depth || 0));
    sorted.forEach(p => drawPlanet(p, state.epochDays));

    drawSpacecraft(state.epochDays);
    updateReadouts();
    requestAnimationFrame(frame);
  }

  /* ============= readouts ============= */
  function formatSpeed(s) {
    const abs = Math.abs(s);
    if (abs < 1) return `${(s * 24).toFixed(2)} h/s`;
    if (abs < 365) return `${s.toFixed(1)} d/s`;
    if (abs < 36500) return `${(s / 365.25).toFixed(2)} y/s`;
    return `${(s / 36525).toFixed(2)} ky/s`;
  }

  function utcDate(days) {
    return new Date(J2000_MS + days * 86400000);
  }

  function earthDistanceAU(planet, t) {
    const earth = planetById('earth');
    const ep = position3D(earth.orbit, t);
    const pp = position3D(planet.orbit, t);
    return Math.hypot(ep.x - pp.x, ep.y - pp.y, ep.z - pp.z);
  }

  function lightTime(d) {
    /* d in AU; returns string like "8 min 19 s" */
    const sec = d * 499.005;
    if (sec < 60) return `${sec.toFixed(1)} s`;
    if (sec < 3600) return `${Math.floor(sec / 60)} m ${Math.floor(sec % 60)} s`;
    return `${(sec / 3600).toFixed(1)} h`;
  }

  function raDec(p) {
    /* Approximate RA/Dec from heliocentric coords (treats Earth as origin) */
    const earth = planetById('earth');
    const ep = position3D(earth.orbit, state.epochDays);
    const dx = p.pos3.x - ep.x, dy = p.pos3.y - ep.y, dz = p.pos3.z - ep.z;
    const r = Math.hypot(dx, dy, dz);
    const ra = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
    const dec = Math.asin(dz / r) * 180 / Math.PI;
    return `${(ra / 15).toFixed(2)}h  ${dec >= 0 ? '+' : ''}${dec.toFixed(1)}°`;
  }

  const dateOut = document.querySelector('#sim-date');
  const focusOut = document.querySelector('#sim-focus-name');
  const focusDist = document.querySelector('#sim-focus-distance');
  const focusLight = document.querySelector('#sim-focus-light');
  const focusRADec = document.querySelector('#sim-focus-radec');
  const datePicker = document.querySelector('#sim-date-picker');

  function updateReadouts() {
    if (dateOut) dateOut.textContent = utcDate(state.epochDays).toISOString().slice(0, 10);
    if (focusOut) focusOut.textContent = state.focus ? state.focus.toUpperCase() : '—';
    if (state.focus) {
      const p = planetById(state.focus);
      if (p) {
        const d = earthDistanceAU(p, state.epochDays);
        if (focusDist) focusDist.textContent = `${d.toFixed(3)} AU`;
        if (focusLight) focusLight.textContent = lightTime(d);
        if (focusRADec) focusRADec.textContent = raDec(p);
      }
    } else {
      if (focusDist) focusDist.textContent = '—';
      if (focusLight) focusLight.textContent = '—';
      if (focusRADec) focusRADec.textContent = '—';
    }
  }

  /* ============= controls ============= */
  const $ = s => document.querySelector(s);
  const speedSlider = $('#sim-speed');
  const speedVal = $('#sim-speed-v');
  const zoomSlider = $('#sim-zoom');
  const zoomVal = $('#sim-zoom-v');
  const tiltSlider = $('#sim-tilt');
  const tiltVal = $('#sim-tilt-v');
  const pauseBtn = $('#sim-pause');
  const resetBtn = $('#sim-reset');
  const scaleBtn = $('#sim-scale');
  const cinemaBtn = $('#sim-cinema');

  if (speedSlider) speedSlider.addEventListener('input', () => {
    const v = parseInt(speedSlider.value);
    state.speed = v === 0 ? 0 : Math.sign(v) * Math.pow(10, Math.abs(v) / 10);
    speedVal.textContent = formatSpeed(state.speed);
  });

  if (zoomSlider) zoomSlider.addEventListener('input', () => {
    state.pixelsPerAU = parseInt(zoomSlider.value);
    zoomVal.textContent = `${state.pixelsPerAU}px/AU`;
  });

  if (tiltSlider) tiltSlider.addEventListener('input', () => {
    state.tiltDeg = parseInt(tiltSlider.value);
    tiltVal.textContent = `${state.tiltDeg}°`;
  });

  if (pauseBtn) pauseBtn.addEventListener('click', () => {
    state.paused = !state.paused;
    pauseBtn.textContent = state.paused ? '▶ Resume' : '⏸ Pause';
    pauseBtn.classList.toggle('is-on', state.paused);
  });

  if (resetBtn) resetBtn.addEventListener('click', () => {
    state.epochDays = (Date.now() - J2000_MS) / 86400000;
    state.panX = 0; state.panY = 0;
    state.focus = null;
    planets.forEach(p => p.trail = []);
    document.querySelectorAll('.sim-planet-list li').forEach(x => x.classList.remove('focused'));
  });

  if (scaleBtn) scaleBtn.addEventListener('click', () => {
    state.scale = state.scale === 'log' ? 'linear' : 'log';
    scaleBtn.textContent = state.scale === 'log' ? '⊕ Log' : '⊝ Linear';
    scaleBtn.classList.toggle('is-on', state.scale === 'linear');
    planets.forEach(p => p.trail = []);
  });

  if (cinemaBtn) cinemaBtn.addEventListener('click', () => {
    state.cinema = !state.cinema;
    document.querySelector('.sim-wrap').classList.toggle('cinema', state.cinema);
    cinemaBtn.textContent = state.cinema ? '⊟ Show controls' : '⊞ Cinema';
    setTimeout(resize, 320);
  });

  document.querySelectorAll('[data-toggle]').forEach(btn => {
    const k = btn.dataset.toggle;
    if (state[k]) btn.classList.add('is-on');
    btn.addEventListener('click', () => {
      state[k] = !state[k];
      btn.classList.toggle('is-on', state[k]);
    });
  });

  document.querySelectorAll('.sim-planet-list li').forEach(li => {
    li.addEventListener('click', () => {
      const id = li.dataset.id;
      state.focus = state.focus === id ? null : id;
      document.querySelectorAll('.sim-planet-list li').forEach(x => x.classList.toggle('focused', x.dataset.id === state.focus));
    });
  });

  if (datePicker) {
    datePicker.value = utcDate(state.epochDays).toISOString().slice(0, 10);
    datePicker.addEventListener('change', () => {
      const t = new Date(datePicker.value + 'T12:00:00Z');
      if (!isNaN(t.getTime())) {
        state.epochDays = (t.getTime() - J2000_MS) / 86400000;
      }
    });
  }

  /* ============= mouse drag, wheel, tooltip ============= */
  const tooltip = document.querySelector('.sim-tooltip');
  const stage = document.querySelector('.sim-stage');

  canvas.addEventListener('mousedown', (e) => {
    state.dragging = true;
    state.dragLast = { x: e.clientX, y: e.clientY };
    if (stage) stage.classList.add('dragging');
  });

  window.addEventListener('mousemove', (e) => {
    if (state.dragging) {
      state.panX += (e.clientX - state.dragLast.x);
      state.panY += (e.clientY - state.dragLast.y);
      state.dragLast = { x: e.clientX, y: e.clientY };
    }
  });

  window.addEventListener('mouseup', () => {
    state.dragging = false;
    if (stage) stage.classList.remove('dragging');
  });

  canvas.addEventListener('mousemove', (e) => {
    if (state.dragging) return;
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
      const d = earthDistanceAU(hit, state.epochDays);
      tooltip.innerHTML = `<span class="name">${hit.name}</span>${hit.orbit.semiMajorAxis.toFixed(2)} AU from Sun<br>${d.toFixed(2)} AU from Earth<br>${lightTime(d)} light-time<br>orbital period ${hit.orbit.period > 365 ? (hit.orbit.period/365.25).toFixed(1) + ' yr' : hit.orbit.period.toFixed(0) + ' d'}`;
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
        if (e.shiftKey) {
          location.href = p.id + '.html';
        } else {
          state.focus = state.focus === p.id ? null : p.id;
          document.querySelectorAll('.sim-planet-list li').forEach(x => x.classList.toggle('focused', x.dataset.id === state.focus));
        }
        return;
      }
    }
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 0.87;
    state.pixelsPerAU = Math.max(8, Math.min(400, state.pixelsPerAU * factor));
    if (zoomSlider) {
      zoomSlider.value = state.pixelsPerAU;
      zoomVal.textContent = `${Math.round(state.pixelsPerAU)}px/AU`;
    }
  }, { passive: false });

  /* ============= keyboard shortcuts ============= */
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    switch (e.key) {
      case ' ': e.preventDefault(); pauseBtn && pauseBtn.click(); break;
      case 'r': case 'R': resetBtn && resetBtn.click(); break;
      case 'c': case 'C': cinemaBtn && cinemaBtn.click(); break;
      case 'l': case 'L': scaleBtn && scaleBtn.click(); break;
      case 't': case 'T': {
        const trBtn = document.querySelector('[data-toggle="showTrails"]');
        trBtn && trBtn.click(); break;
      }
      case 'm': case 'M': {
        const mBtn = document.querySelector('[data-toggle="showMoons"]');
        mBtn && mBtn.click(); break;
      }
      case 's': case 'S': {
        const sBtn = document.querySelector('[data-toggle="showSpacecraft"]');
        sBtn && sBtn.click(); break;
      }
      case 'ArrowUp':   state.speed = Math.min(3650, state.speed * 1.5); if (speedSlider) { speedSlider.value = Math.log10(Math.abs(state.speed)) * 10 * Math.sign(state.speed); speedVal.textContent = formatSpeed(state.speed); } break;
      case 'ArrowDown': state.speed = Math.max(-3650, state.speed / 1.5); if (speedSlider) { speedSlider.value = Math.log10(Math.abs(state.speed)) * 10 * Math.sign(state.speed); speedVal.textContent = formatSpeed(state.speed); } break;
      case 'ArrowLeft': state.speed = -Math.abs(state.speed); if (speedSlider) speedSlider.value = -Math.abs(parseInt(speedSlider.value)); break;
      case 'ArrowRight': state.speed = Math.abs(state.speed); if (speedSlider) speedSlider.value = Math.abs(parseInt(speedSlider.value)); break;
      case '1': state.focus = 'mercury'; break;
      case '2': state.focus = 'venus'; break;
      case '3': state.focus = 'earth'; break;
      case '4': state.focus = 'mars'; break;
      case '5': state.focus = 'jupiter'; break;
      case '6': state.focus = 'saturn'; break;
      case '7': state.focus = 'uranus'; break;
      case '8': state.focus = 'neptune'; break;
      case '0': state.focus = null; break;
    }
    if (/[1-8]/.test(e.key)) {
      document.querySelectorAll('.sim-planet-list li').forEach(x => x.classList.toggle('focused', x.dataset.id === state.focus));
    }
  });

  /* prime the HUD immediately so the date is visible before the first rAF */
  updateReadouts();

  requestAnimationFrame(frame);
})();
