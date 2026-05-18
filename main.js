/* ORBITA — main.js
   Shared interactions: planet glow, scale dots, nav, search, parallax.
*/
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Planet card cursor glow ---------- */
  document.querySelectorAll('.planet-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(240, 193, 74, 0.07) 0%, var(--space) 60%)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.background = '';
    });
  });

  /* ---------- Scale dot hover ---------- */
  document.querySelectorAll('.scale-dot').forEach(dot => {
    dot.addEventListener('mouseenter', () => {
      dot.style.transform = 'translate(-50%, 50%) scale(1.6)';
      dot.style.boxShadow = '0 0 16px currentColor';
    });
    dot.addEventListener('mouseleave', () => {
      dot.style.transform = '';
      dot.style.boxShadow = '';
    });
  });

  /* ---------- Nav hide-on-scroll ---------- */
  const nav = document.querySelector('.nav');
  let lastY = 0;
  if (nav) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y > lastY && y > 200) nav.style.transform = 'translateY(-100%)';
      else nav.style.transform = 'translateY(0)';
      lastY = y;
    }, { passive: true });
  }

  /* ---------- Mark active nav link ---------- */
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href === path || (path === '' && href === 'index.html')) a.classList.add('is-active');
  });

  /* ---------- Global search ---------- */
  const searchInput = document.querySelector('.nav-search');
  const searchResults = document.querySelector('.search-results');

  function buildSearchIndex() {
    const data = window.ORBITA_DATA;
    if (!data) return [];
    const entries = [];
    data.planets.forEach(p => entries.push({
      label: p.name,
      meta: `Planet · ${p.type}`,
      href: `${p.id}.html`,
      keywords: `${p.name} ${p.type} ${p.tagline} ${p.symbol}`.toLowerCase()
    }));
    data.dwarfPlanets.forEach(d => entries.push({
      label: d.name,
      meta: `Dwarf · ${d.location}`,
      href: `dwarfs.html#${d.name.toLowerCase()}`,
      keywords: `${d.name} ${d.location} dwarf planet`.toLowerCase()
    }));
    data.notableMoons.forEach(m => entries.push({
      label: m.name,
      meta: `Moon of ${m.planet}`,
      href: `moons.html#${m.name.toLowerCase()}`,
      keywords: `${m.name} moon ${m.planet}`.toLowerCase()
    }));
    data.missions.forEach(m => entries.push({
      label: m.name,
      meta: `Mission · ${m.year} · ${m.agency}`,
      href: `missions.html#m-${m.year}-${m.name.replace(/\W+/g, '').toLowerCase()}`,
      keywords: `${m.name} ${m.agency} ${m.target} mission ${m.year}`.toLowerCase()
    }));
    [
      { label: 'Simulator', meta: 'Tool · interactive', href: 'simulator.html', keywords: 'simulator orbital mechanics interactive solar system' },
      { label: 'Compare', meta: 'Tool · planets side-by-side', href: 'compare.html', keywords: 'compare comparison planets ratios' },
      { label: 'Glossary', meta: 'Reference · terms', href: 'glossary.html', keywords: 'glossary terms astronomy reference dictionary' },
      { label: 'About', meta: 'Site · ORBITA', href: 'about.html', keywords: 'about orbita project credits' }
    ].forEach(e => entries.push(e));
    return entries;
  }

  let searchIndex = null;
  function ensureIndex() { if (!searchIndex) searchIndex = buildSearchIndex(); return searchIndex; }

  function renderResults(q) {
    if (!searchResults) return;
    const index = ensureIndex();
    const query = q.trim().toLowerCase();
    if (!query) { searchResults.classList.remove('open'); return; }
    const matches = index.filter(e => e.keywords.includes(query)).slice(0, 10);
    searchResults.innerHTML = matches.length
      ? matches.map(m => `<a class="search-result" href="${m.href}"><span>${m.label}</span><span class="meta">${m.meta}</span></a>`).join('')
      : `<div class="search-result"><span style="color: var(--star-faint);">No matches</span><span class="meta">${query}</span></div>`;
    searchResults.classList.add('open');
  }

  if (searchInput && searchResults) {
    searchInput.addEventListener('input', (e) => renderResults(e.target.value));
    searchInput.addEventListener('focus', (e) => { if (e.target.value) renderResults(e.target.value); });
    document.addEventListener('click', (e) => {
      if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
        searchResults.classList.remove('open');
      }
    });
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { searchInput.value = ''; searchResults.classList.remove('open'); searchInput.blur(); }
    });
  }

  /* ---------- Canvas starfield (drifting stars + occasional shooting star)
     ---------- Only mounts when there's a <canvas class="bg-canvas">. */
  const bg = document.querySelector('canvas.bg-canvas');
  if (bg && !reduceMotion) {
    const ctx = bg.getContext('2d');
    let w, h, dpr = window.devicePixelRatio || 1;
    let stars = [], comets = [];

    function resize() {
      w = bg.clientWidth; h = bg.clientHeight;
      bg.width = w * dpr; bg.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.floor((w * h) / 9000);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.4 + 0.2,
        a: Math.random() * 0.6 + 0.2,
        ta: Math.random() * 0.6 + 0.2,
        s: Math.random() * 0.02 + 0.005
      }));
    }
    window.addEventListener('resize', resize); resize();

    function spawnComet() {
      const fromLeft = Math.random() > 0.5;
      comets.push({
        x: fromLeft ? -50 : w + 50,
        y: Math.random() * h * 0.7,
        vx: (fromLeft ? 1 : -1) * (3 + Math.random() * 3),
        vy: 1 + Math.random() * 1.5,
        life: 1
      });
    }

    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.a += (s.ta - s.a) * s.s;
        if (Math.abs(s.a - s.ta) < 0.01) s.ta = Math.random() * 0.7 + 0.15;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, 6.28318);
        ctx.fillStyle = `rgba(244, 241, 232, ${s.a})`;
        ctx.fill();
      }
      for (let i = comets.length - 1; i >= 0; i--) {
        const c = comets[i];
        const gx = c.x, gy = c.y;
        c.x += c.vx; c.y += c.vy;
        c.life -= 0.005;
        const grad = ctx.createLinearGradient(gx, gy, gx - c.vx * 8, gy - c.vy * 8);
        grad.addColorStop(0, `rgba(240, 193, 74, ${0.9 * c.life})`);
        grad.addColorStop(1, 'rgba(240, 193, 74, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx - c.vx * 8, gy - c.vy * 8);
        ctx.stroke();
        if (c.x < -100 || c.x > w + 100 || c.life <= 0) comets.splice(i, 1);
      }
      if (frame % 600 === 0 && Math.random() > 0.4) spawnComet();
      requestAnimationFrame(tick);
    }
    tick();
  }

  /* ---------- Glossary live filter ---------- */
  const glossarySearch = document.querySelector('.glossary-search');
  if (glossarySearch) {
    const list = document.querySelector('.glossary-list');
    glossarySearch.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      Array.from(list.children).forEach(node => {
        const text = node.textContent.toLowerCase();
        const hide = q && !text.includes(q);
        node.classList.toggle('hidden', hide);
      });
    });
  }

  /* ---------- Moons filter (used by moons.html) ---------- */
  const moonFilters = document.querySelectorAll('.moons-filter button');
  if (moonFilters.length) {
    const cards = document.querySelectorAll('.moon-card');
    moonFilters.forEach(btn => btn.addEventListener('click', () => {
      moonFilters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      cards.forEach(c => {
        c.style.display = (f === 'all' || c.dataset.parent === f) ? '' : 'none';
      });
    }));
  }

  /* ---------- Missions filter ---------- */
  const missionFilters = document.querySelectorAll('.missions-filter button');
  if (missionFilters.length) {
    const rows = document.querySelectorAll('.timeline .mission');
    missionFilters.forEach(btn => btn.addEventListener('click', () => {
      missionFilters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      rows.forEach(r => {
        const tags = (r.dataset.tags || '').split(' ');
        r.style.display = (f === 'all' || tags.includes(f)) ? '' : 'none';
      });
    }));
  }

  /* ---------- Real-time clock readouts on hero (if present) ---------- */
  const clock = document.querySelector('[data-utc-clock]');
  if (clock) {
    const tick2 = () => {
      const d = new Date();
      const utc = d.toISOString().slice(11, 19);
      clock.textContent = `${utc} UTC`;
    };
    tick2(); setInterval(tick2, 1000);
  }

  /* ---------- Solar System ephemeris (rough mean elements at current epoch)
     ---------- Computes approximate heliocentric positions for the live HUD. */
  const ephemerisHost = document.querySelector('[data-ephemeris]');
  if (ephemerisHost && window.ORBITA_DATA) {
    const J2000 = new Date(Date.UTC(2000, 0, 1, 12)).getTime();
    function meanAnomaly(p, t) {
      const daysSinceJ2000 = (t - J2000) / 86400000;
      const M = (360 * daysSinceJ2000 / p.orbit.period) % 360;
      return M;
    }
    function render() {
      const t = Date.now();
      ephemerisHost.innerHTML = window.ORBITA_DATA.planets.map(p => {
        const M = meanAnomaly(p, t);
        return `<div class="control-cell">
          <div class="label">— ${p.name}</div>
          <div class="value"><span class="accent">${M.toFixed(1)}°</span></div>
          <div class="delta">mean longitude · L₀</div>
        </div>`;
      }).join('');
    }
    render();
  }
})();
