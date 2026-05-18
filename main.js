/* ORBITA — main.js
   Shared interactions across every page:
   - Global search (planets, moons, missions, dwarfs, exoplanets)
   - Glossary live-filter
   - Moons / missions filter buttons
   - Planet-card cursor glow
   - Scale-dot hover emphasis
   - Nav hide-on-scroll
   - Live UTC clock for any [data-utc-clock] element
   - Live ephemeris bar for any [data-ephemeris] element
   - Canvas starfield with shooting stars (any canvas.bg-canvas)
   - Keyboard shortcuts + help overlay (? key)
   - Toast notifications via window.orbitaToast(text)
*/
(function () {
  'use strict';

  const reduceMotion = (typeof window.matchMedia === 'function')
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
  const isMobile = window.innerWidth < 900;

  /* ============= Planet card cursor glow ============= */
  document.querySelectorAll('.planet-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(240,193,74,0.07) 0%, var(--space) 60%)`;
    });
    card.addEventListener('mouseleave', () => { card.style.background = ''; });
  });

  /* ============= Scale dot hover ============= */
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

  /* ============= Nav hide-on-scroll ============= */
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

  /* ============= Mark active nav link ============= */
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href === path || (path === '' && href === 'index.html')) a.classList.add('is-active');
  });

  /* ============= Global search ============= */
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
      keywords: `${p.name} ${p.type} ${p.tagline} ${p.symbol} planet`.toLowerCase()
    }));
    if (data.sun) entries.push({
      label: 'Sun',
      meta: 'Star · G2V',
      href: 'sun.html',
      keywords: 'sun solar star photosphere corona helios'
    });
    data.dwarfPlanets.forEach(d => entries.push({
      label: d.name,
      meta: `Dwarf · ${d.location}`,
      href: `dwarfs.html#${d.name.toLowerCase()}`,
      keywords: `${d.name} ${d.location} dwarf planet kuiper`.toLowerCase()
    }));
    data.notableMoons.forEach(m => entries.push({
      label: m.name,
      meta: `Moon of ${m.planet}`,
      href: `moons.html#${m.name.toLowerCase()}`,
      keywords: `${m.name} moon ${m.planet} satellite`.toLowerCase()
    }));
    data.missions.forEach(m => entries.push({
      label: m.name,
      meta: `Mission · ${m.year} · ${m.agency}`,
      href: `missions.html#m-${m.year}-${m.name.replace(/\W+/g, '').toLowerCase()}`,
      keywords: `${m.name} ${m.agency} ${m.target} mission ${m.year}`.toLowerCase()
    }));
    if (data.exoplanets) data.exoplanets.forEach(e => entries.push({
      label: e.name,
      meta: `Exoplanet · ${e.type}`,
      href: `exoplanets.html`,
      keywords: `${e.name} ${e.star} ${e.type} exoplanet`.toLowerCase()
    }));
    [
      { label: 'Simulator', meta: 'Tool · interactive', href: 'simulator.html', keywords: 'simulator orbit kepler interactive solar system' },
      { label: 'Sky tonight', meta: 'Tool · live planet visibility', href: 'sky.html', keywords: 'sky tonight visible planets evening morning' },
      { label: 'Compare', meta: 'Tool · planet ratios', href: 'compare.html', keywords: 'compare comparison planets ratio' },
      { label: 'Timeline', meta: 'Reference · 4.6 Ga history', href: 'timeline.html', keywords: 'timeline history age formation past future' },
      { label: 'Exoplanets', meta: 'Reference · other systems', href: 'exoplanets.html', keywords: 'exoplanets other systems extrasolar 51 pegasi trappist' },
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
    const matches = index.filter(e => e.keywords.includes(query)).slice(0, 12);
    searchResults.innerHTML = matches.length
      ? matches.map(m => `<a class="search-result" href="${m.href}"><span>${m.label}</span><span class="meta">${m.meta}</span></a>`).join('')
      : `<div class="search-result"><span style="color: var(--star-faint);">No matches</span><span class="meta">${query.slice(0, 20)}</span></div>`;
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
      if (e.key === 'Escape') {
        searchInput.value = '';
        searchResults.classList.remove('open');
        searchInput.blur();
      } else if (e.key === 'Enter') {
        const first = searchResults.querySelector('.search-result[href]');
        if (first) location.href = first.getAttribute('href');
      } else if (e.key === 'ArrowDown') {
        const first = searchResults.querySelector('.search-result[href]');
        if (first) first.focus();
      }
    });
  }

  /* ============= Canvas starfield ============= */
  const bg = document.querySelector('canvas.bg-canvas');
  const bgCtx = bg && typeof bg.getContext === 'function' ? bg.getContext('2d') : null;
  if (bg && bgCtx && !reduceMotion) {
    const ctx = bgCtx;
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

  /* ============= Glossary live filter ============= */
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

  /* ============= Moons filter ============= */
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

  /* ============= Missions filter ============= */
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

  /* ============= Live UTC clock ============= */
  document.querySelectorAll('[data-utc-clock]').forEach(el => {
    const tick = () => {
      const d = new Date();
      el.textContent = `${d.toISOString().slice(11, 19)} UTC`;
    };
    tick(); setInterval(tick, 1000);
  });

  /* ============= Live ephemeris bar ============= */
  const ephemerisHost = document.querySelector('[data-ephemeris]');
  if (ephemerisHost && window.ORBITA_DATA) {
    const J2000 = Date.UTC(2000, 0, 1, 12);
    function meanLongNow(p) {
      const days = (Date.now() - J2000) / 86400000;
      const L = ((p.orbit.meanLongJ2000 || 0) + 360 * days / p.orbit.period) % 360;
      return (L + 360) % 360;
    }
    ephemerisHost.innerHTML = window.ORBITA_DATA.planets.map(p => `
      <div class="control-cell">
        <div class="label">— ${p.name}</div>
        <div class="value"><span class="accent">${meanLongNow(p).toFixed(1)}°</span></div>
        <div class="delta">L · mean longitude</div>
      </div>
    `).join('');
  }

  /* ============= Help overlay ============= */
  function buildHelpOverlay() {
    if (document.querySelector('.help-overlay')) return;
    const div = document.createElement('div');
    div.className = 'help-overlay';
    div.innerHTML = `
      <div class="help-panel">
        <button class="help-close" aria-label="Close help">✕</button>
        <h2>Keyboard <span class="italic">shortcuts</span></h2>
        <div class="sub">— Press ? again or Esc to close</div>
        <div class="help-grid">
          <div>
            <h3>— Navigation</h3>
            <ul class="help-keys">
              <li><span>Home</span><span class="kbd">h</span></li>
              <li><span>Simulator</span><span class="kbd">o</span></li>
              <li><span>Sky tonight</span><span class="kbd">y</span></li>
              <li><span>Search</span><span class="kbd">/</span></li>
              <li><span>Close · escape</span><span class="kbd">esc</span></li>
              <li><span>Toggle help</span><span class="kbd">?</span></li>
            </ul>
          </div>
          <div>
            <h3>— Planets</h3>
            <ul class="help-keys">
              <li><span>Mercury</span><span class="kbd">1</span></li>
              <li><span>Venus</span><span class="kbd">2</span></li>
              <li><span>Earth</span><span class="kbd">3</span></li>
              <li><span>Mars</span><span class="kbd">4</span></li>
              <li><span>Jupiter</span><span class="kbd">5</span></li>
              <li><span>Saturn</span><span class="kbd">6</span></li>
              <li><span>Uranus</span><span class="kbd">7</span></li>
              <li><span>Neptune</span><span class="kbd">8</span></li>
              <li><span>Sun</span><span class="kbd">9</span></li>
            </ul>
          </div>
          <div>
            <h3>— In simulator</h3>
            <ul class="help-keys">
              <li><span>Play / pause</span><span class="kbd">space</span></li>
              <li><span>Reset to now</span><span class="kbd">r</span></li>
              <li><span>Cinema mode</span><span class="kbd">c</span></li>
              <li><span>Log ↔ linear</span><span class="kbd">l</span></li>
              <li><span>Trails</span><span class="kbd">t</span></li>
              <li><span>Moons</span><span class="kbd">m</span></li>
              <li><span>Spacecraft</span><span class="kbd">s</span></li>
              <li><span>Speed up · down</span><span class="kbd">↑ ↓</span></li>
              <li><span>Reverse · forward</span><span class="kbd">← →</span></li>
            </ul>
          </div>
          <div>
            <h3>— Reference</h3>
            <ul class="help-keys">
              <li><span>Glossary</span><span class="kbd">g</span></li>
              <li><span>About</span><span class="kbd">a</span></li>
              <li><span>Missions</span><span class="kbd">i</span></li>
              <li><span>Timeline</span><span class="kbd">l</span> + <span class="kbd">i</span></li>
              <li><span>Compare</span><span class="kbd">x</span></li>
              <li><span>Dwarfs</span><span class="kbd">d</span></li>
              <li><span>Exoplanets</span><span class="kbd">e</span></li>
            </ul>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(div);
    div.querySelector('.help-close').addEventListener('click', closeHelp);
    div.addEventListener('click', (e) => { if (e.target === div) closeHelp(); });
  }

  function openHelp() {
    buildHelpOverlay();
    document.querySelector('.help-overlay').classList.add('open');
  }
  function closeHelp() {
    const o = document.querySelector('.help-overlay');
    if (o) o.classList.remove('open');
  }

  /* ============= Keyboard shortcuts ============= */
  const navMap = {
    h: 'index.html', o: 'simulator.html', y: 'sky.html',
    g: 'glossary.html', a: 'about.html', i: 'missions.html',
    x: 'compare.html', d: 'dwarfs.html', e: 'exoplanets.html',
    '9': 'sun.html',
    '1': 'mercury.html', '2': 'venus.html', '3': 'earth.html', '4': 'mars.html',
    '5': 'jupiter.html', '6': 'saturn.html', '7': 'uranus.html', '8': 'neptune.html'
  };

  /* simulator page overrides 1-8 (focus planet). detect by URL */
  const isSimulator = path === 'simulator.html';

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === '?' || (e.shiftKey && e.key === '/')) {
      e.preventDefault();
      const o = document.querySelector('.help-overlay');
      if (o && o.classList.contains('open')) closeHelp(); else openHelp();
      return;
    }
    if (e.key === 'Escape') { closeHelp(); return; }
    if (e.key === '/') {
      e.preventDefault();
      if (searchInput) searchInput.focus();
      return;
    }

    /* on simulator page, planet number keys focus rather than navigate */
    if (isSimulator && /^[1-8]$/.test(e.key)) return;

    const target = navMap[e.key.toLowerCase()];
    if (target && target !== path) location.href = target;
  });

  /* ============= Toast helper ============= */
  window.orbitaToast = function (text, ms) {
    let t = document.querySelector('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(window._orbitaToastTimer);
    window._orbitaToastTimer = setTimeout(() => t.classList.remove('show'), ms || 2200);
  };

  /* ============= Hint at help on first visit ============= */
  try {
    if (!localStorage.getItem('orbita-help-shown')) {
      setTimeout(() => {
        if (!isMobile && window.orbitaToast) {
          window.orbitaToast('Press ? for keyboard shortcuts', 4000);
          localStorage.setItem('orbita-help-shown', '1');
        }
      }, 2500);
    }
  } catch (e) { /* localStorage blocked */ }

  /* ============= Parallax stars on hero (very subtle) ============= */
  if (!reduceMotion && !isMobile) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = window.scrollY;
          document.body.style.setProperty('--stars-y', `${y * 0.1}px`);
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }
})();
