/* ORBITA — planet-data.js
   Shared planetary data, used by simulator, comparison tool, search,
   sky-tonight, and timeline.

   Sources: NASA Planetary Fact Sheet, IAU, JPL Horizons (cross-checked).
   Distances in AU unless noted. Masses in Earth masses. Radii in km.
   Orbital angles in degrees. Epoch: J2000.0 (1 Jan 2000, 12:00 TT).
*/

window.ORBITA_DATA = {

  sun: {
    name: 'Sun',
    type: 'G2V main-sequence star',
    spectralClass: 'G2V',
    radius: 695700,                  // km
    mass: 333000,                    // Earth masses
    massKg: 1.989e30,
    surfaceTemp: 5778,               // K
    coreTemp: 1.57e7,                // K
    luminosity: 3.828e26,            // W
    age: 4.603e9,                    // years
    rotationPeriodEquator: 24.47,    // days (sidereal)
    rotationPeriodPole: 38,
    color: '#f0c14a',
    glow: '#ff7a45',
    composition: '73.46% H, 24.85% He, 0.77% O, 0.29% C, 0.12% Fe, 0.09% Ne, 0.07% N, 0.05% Si, 0.04% Mg, 0.04% S',
    description: 'A G-type main-sequence star fusing hydrogen into helium at 600 million tonnes per second. Contains 99.86% of the Solar System\'s mass. Currently at the midpoint of its main-sequence life.',
    layers: [
      { name: 'Core',         r: '0–0.25 R☉',  t: '15.7 million K',  note: 'Where fusion happens. Density 150 g/cm³.' },
      { name: 'Radiative zone',r: '0.25–0.7',  t: '7 → 2 M K',       note: 'Energy escapes by photon scattering. Takes 170,000 years on average for a photon to traverse it.' },
      { name: 'Tachocline',   r: '~0.7',       t: '~2 M K',          note: 'Thin shear layer; site of the solar dynamo.' },
      { name: 'Convective zone',r: '0.7–1.0',  t: '2 M K → 5,778 K', note: 'Convection cells like a pot of boiling soup. Granules cover the surface.' },
      { name: 'Photosphere',  r: '~1.0',       t: '5,778 K',         note: 'The visible surface. Where photons finally escape to space.' },
      { name: 'Chromosphere', r: '1.0–1.005',  t: '6,000–20,000 K',  note: 'Reddish layer visible during total eclipses.' },
      { name: 'Transition',   r: '~1.005',     t: '20,000 → 1 M K',  note: 'Temperature jumps four orders of magnitude in 100 km. The "coronal heating problem".' },
      { name: 'Corona',       r: '1.005 → ∞',  t: '1–3 million K',   note: 'Diffuse outer atmosphere. Becomes the solar wind.' }
    ]
  },

  /* Each planet:
     id, name, symbol, number, type, group, etc.
     orbit: a, e, i (deg), Ω (deg, long. of asc. node J2000),
            ϖ (deg, longitude of perihelion), L (deg, mean longitude at J2000),
            period (days), velocity (km/s)
  */
  planets: [
    {
      id: 'mercury', name: 'Mercury', symbol: '☿', number: 1,
      type: 'Terrestrial', group: 'Inner',
      discovered: 'Prehistoric', namedAfter: 'Roman messenger god',
      color: '#b8a98e', bodyClass: 'body-mercury',
      orbit: {
        semiMajorAxis: 0.387098, eccentricity: 0.205630,
        inclination: 7.005, ascendingNode: 48.331,
        perihelionLong: 77.456, meanLongJ2000: 252.251,
        period: 87.9691, velocity: 47.36,
        perihelion: 0.307499, aphelion: 0.466697
      },
      physical: {
        radius: 2439.7, mass: 0.0553, density: 5.427,
        gravity: 3.7, escapeVelocity: 4.25,
        rotationPeriod: 1407.6, axialTilt: 0.034,
        albedo: 0.142,
        surfaceTempMin: -173, surfaceTempMax: 427, surfaceTempMean: 167,
        atmosphericPressure: 5e-15, magneticField: 0.0033
      },
      moons: 0, rings: false,
      atmosphere: 'Trace exosphere: O₂, Na, H₂, He, K',
      tagline: 'A year here is 88 days. A day is two years.',
      lede: 'The smallest planet, closest to the Sun, with no atmosphere to speak of and the most cratered surface this side of the Moon. Mercury\'s day lasts 176 Earth days — twice its year.',
      highlights: [
        'Largest day-night temperature swing in the Solar System: 600°C',
        'Iron core takes up 75% of its radius',
        'Caloris Basin: a 1,550 km impact scar — the antipode is a "chaotic terrain"',
        '3:2 spin-orbit resonance — locked by tidal forces, but unusually'
      ],
      missions: ['Mariner 10 (1974–75)', 'MESSENGER (2011–15)', 'BepiColombo (arr. 2026)']
    },
    {
      id: 'venus', name: 'Venus', symbol: '♀', number: 2,
      type: 'Terrestrial', group: 'Inner',
      discovered: 'Prehistoric', namedAfter: 'Roman goddess of love',
      color: '#e8b15e', bodyClass: 'body-venus',
      orbit: {
        semiMajorAxis: 0.723332, eccentricity: 0.006772,
        inclination: 3.39458, ascendingNode: 76.680,
        perihelionLong: 131.564, meanLongJ2000: 181.979,
        period: 224.701, velocity: 35.02,
        perihelion: 0.71843, aphelion: 0.72823
      },
      physical: {
        radius: 6051.8, mass: 0.815, density: 5.243,
        gravity: 8.87, escapeVelocity: 10.36,
        rotationPeriod: -5832.5, axialTilt: 177.36,
        albedo: 0.689,
        surfaceTempMin: 462, surfaceTempMax: 462, surfaceTempMean: 464,
        atmosphericPressure: 92, magneticField: 0
      },
      moons: 0, rings: false,
      atmosphere: '96.5% CO₂, 3.5% N₂, traces SO₂, H₂SO₄ clouds',
      tagline: 'A pressure cooker with sulphuric clouds. Hotter than Mercury.',
      lede: 'Venus is what happens when a planet\'s greenhouse effect runs away. Surface temperature: 464°C. Surface pressure: equivalent to a kilometre underwater. The atmosphere rotates 60× faster than the planet does.',
      highlights: [
        'Spins backwards (retrograde) — the Sun rises in the west',
        'A day on Venus (243 Earth days) is longer than its year (225 days)',
        'Cloud-top winds reach 360 km/h in the equatorial jets',
        'Likely had liquid oceans for 2+ billion years before the runaway'
      ],
      missions: ['Venera series (1961–84)', 'Magellan (1989–94)', 'Akatsuki (2015–)', 'VERITAS · DAVINCI · EnVision (2030s)']
    },
    {
      id: 'earth', name: 'Earth', symbol: '⊕', number: 3,
      type: 'Terrestrial', group: 'Inner',
      discovered: '—', namedAfter: 'Old English: ground',
      color: '#4a78c0', bodyClass: 'body-earth',
      orbit: {
        semiMajorAxis: 1.00000, eccentricity: 0.0167086,
        inclination: 0.00005, ascendingNode: -11.26064,
        perihelionLong: 102.94719, meanLongJ2000: 100.46435,
        period: 365.256, velocity: 29.78,
        perihelion: 0.98329, aphelion: 1.01671
      },
      physical: {
        radius: 6371.0, mass: 1.0, density: 5.514,
        gravity: 9.807, escapeVelocity: 11.186,
        rotationPeriod: 23.9345, axialTilt: 23.4392811,
        albedo: 0.306,
        surfaceTempMin: -89.2, surfaceTempMax: 56.7, surfaceTempMean: 15,
        atmosphericPressure: 1.0, magneticField: 1.0
      },
      moons: 1, rings: false,
      atmosphere: '78.08% N₂, 20.95% O₂, 0.93% Ar, 0.04% CO₂, H₂O',
      tagline: 'The only one with bookshops, oat milk, and a magnetic field that holds.',
      lede: 'The pale blue dot. The only known place where chemistry got complicated enough to ask itself questions. 71% liquid water surface, a magnetic field generated by a churning iron core, and an atmosphere that has been actively cultivated by life for 2.4 billion years.',
      highlights: [
        '4.54 ± 0.05 Ga old, formed by accretion in ~50 million years',
        'Magnetic field deflects the solar wind — without it, the atmosphere would be stripped',
        'One large moon, anomalously large — 27% of Earth\'s radius — likely from a giant impact',
        'Plate tectonics: the only confirmed active example in the Solar System'
      ],
      missions: ['Continuous observation since 1957 (~5,500 active satellites)', 'ISS (2000–)', 'Sentinel · Landsat · GOES · Himawari']
    },
    {
      id: 'mars', name: 'Mars', symbol: '♂', number: 4,
      type: 'Terrestrial', group: 'Inner',
      discovered: 'Prehistoric', namedAfter: 'Roman god of war',
      color: '#c54a2c', bodyClass: 'body-mars',
      orbit: {
        semiMajorAxis: 1.52366, eccentricity: 0.0934,
        inclination: 1.85, ascendingNode: 49.578,
        perihelionLong: 336.041, meanLongJ2000: 355.453,
        period: 686.971, velocity: 24.07,
        perihelion: 1.3814, aphelion: 1.6660
      },
      physical: {
        radius: 3389.5, mass: 0.107, density: 3.9335,
        gravity: 3.721, escapeVelocity: 5.027,
        rotationPeriod: 24.6229, axialTilt: 25.19,
        albedo: 0.250,
        surfaceTempMin: -143, surfaceTempMax: 35, surfaceTempMean: -65,
        atmosphericPressure: 0.00636, magneticField: 0
      },
      moons: 2, rings: false,
      atmosphere: '95.3% CO₂, 2.7% N₂, 1.6% Ar, traces O₂, H₂O',
      tagline: 'Rust-coloured iron oxide. Tallest mountain in the Solar System.',
      lede: 'Mars is half the size of Earth, with a third the gravity and one one-hundredth the atmospheric pressure. It is geologically frozen, biologically silent (so far), and the only other place humans have driven cars.',
      highlights: [
        'Olympus Mons: a shield volcano 22 km high, 600 km wide — three times Everest',
        'Valles Marineris: a canyon system 4,000 km long, 7 km deep',
        'Two small moons — Phobos (orbits in 7.6 h, will impact in ~50 My) and Deimos',
        'Subsurface water ice confirmed at both poles and underlying mid-latitudes'
      ],
      missions: ['Viking 1 & 2 (1976)', 'Pathfinder (1997)', 'Spirit/Opportunity (2004)', 'Curiosity (2012–)', 'Perseverance/Ingenuity (2021–)', 'Tianwen-1 (2021–)']
    },
    {
      id: 'jupiter', name: 'Jupiter', symbol: '♃', number: 5,
      type: 'Gas giant', group: 'Outer',
      discovered: 'Prehistoric', namedAfter: 'Roman king of the gods',
      color: '#d4a268', bodyClass: 'body-jupiter',
      orbit: {
        semiMajorAxis: 5.2038, eccentricity: 0.0489,
        inclination: 1.303, ascendingNode: 100.464,
        perihelionLong: 14.728, meanLongJ2000: 34.404,
        period: 4332.59, velocity: 13.07,
        perihelion: 4.950, aphelion: 5.458
      },
      physical: {
        radius: 69911, mass: 317.8, density: 1.326,
        gravity: 24.79, escapeVelocity: 59.5,
        rotationPeriod: 9.9258, axialTilt: 3.13,
        albedo: 0.503,
        surfaceTempMin: -145, surfaceTempMax: -108, surfaceTempMean: -110,
        atmosphericPressure: null, magneticField: 19500
      },
      moons: 95, rings: true,
      atmosphere: '89.8% H₂, 10.2% He, traces CH₄, NH₃, H₂O, HD',
      tagline: 'Twice the mass of every other planet combined. A storm that has lasted three centuries.',
      lede: 'Jupiter is what the Solar System might have been if it had captured a bit more material in the protoplanetary disk. With a mass 2.5× that of all other planets combined, it shepherds asteroids, hurls comets at us, and provides a magnetic field 20,000× stronger than Earth\'s.',
      highlights: [
        'Great Red Spot: an anticyclone wider than Earth, observed continuously since 1830',
        '95 confirmed moons including the four Galileans: Io, Europa, Ganymede, Callisto',
        'Europa harbours a subsurface ocean estimated at 2–3× Earth\'s water volume',
        'Magnetosphere extends 7M km sunward, sometimes engulfing Saturn',
        'Radiates 1.6× as much energy as it receives from the Sun (residual heat of formation)'
      ],
      missions: ['Pioneer 10/11 (1973–74)', 'Voyager 1/2 (1979)', 'Galileo (1995–2003)', 'Juno (2016–)', 'JUICE (arr. 2031)', 'Europa Clipper (arr. 2030)']
    },
    {
      id: 'saturn', name: 'Saturn', symbol: '♄', number: 6,
      type: 'Gas giant', group: 'Outer',
      discovered: 'Prehistoric', namedAfter: 'Roman god of agriculture',
      color: '#e8c888', bodyClass: 'body-saturn',
      orbit: {
        semiMajorAxis: 9.5826, eccentricity: 0.0565,
        inclination: 2.485, ascendingNode: 113.665,
        perihelionLong: 92.432, meanLongJ2000: 49.944,
        period: 10759.22, velocity: 9.68,
        perihelion: 9.041, aphelion: 10.124
      },
      physical: {
        radius: 58232, mass: 95.16, density: 0.687,
        gravity: 10.44, escapeVelocity: 35.5,
        rotationPeriod: 10.656, axialTilt: 26.73,
        albedo: 0.342,
        surfaceTempMin: -191, surfaceTempMax: -130, surfaceTempMean: -140,
        atmosphericPressure: null, magneticField: 580
      },
      moons: 146, rings: true,
      atmosphere: '96.3% H₂, 3.25% He, traces CH₄, NH₃',
      tagline: 'The rings are ice and rock, only metres thick. They may disappear in 100 million years.',
      lede: 'Saturn is the least dense planet — less dense than water, technically buoyant if you had a bathtub big enough. The rings, spanning 282,000 km but only ~10 m thick, are made of 99% water ice and weigh as much as a small moon.',
      highlights: [
        'Rings span 282,000 km but average only 10 m thick — the flattest object in the Solar System',
        'Hexagonal jet stream at the north pole — a stable, six-sided cloud pattern',
        '146 confirmed moons, most numerous in the Solar System (since 2023)',
        'Titan: thicker atmosphere than Earth\'s, hydrocarbon lakes, only moon with weather',
        'Enceladus: water vapour plumes from "tiger stripes" — a habitable subsurface ocean'
      ],
      missions: ['Pioneer 11 (1979)', 'Voyager 1/2 (1980–81)', 'Cassini–Huygens (2004–17)', 'Dragonfly to Titan (arr. 2034)']
    },
    {
      id: 'uranus', name: 'Uranus', symbol: '♅', number: 7,
      type: 'Ice giant', group: 'Outer',
      discovered: '1781 — William Herschel', namedAfter: 'Greek god of the sky',
      color: '#68b0c8', bodyClass: 'body-uranus',
      orbit: {
        semiMajorAxis: 19.2184, eccentricity: 0.046381,
        inclination: 0.773, ascendingNode: 74.006,
        perihelionLong: 170.954, meanLongJ2000: 313.232,
        period: 30688.5, velocity: 6.80,
        perihelion: 18.295, aphelion: 20.142
      },
      physical: {
        radius: 25362, mass: 14.54, density: 1.27,
        gravity: 8.69, escapeVelocity: 21.3,
        rotationPeriod: -17.24, axialTilt: 97.77,
        albedo: 0.300,
        surfaceTempMin: -224, surfaceTempMax: -216, surfaceTempMean: -195,
        atmosphericPressure: null, magneticField: 50
      },
      moons: 28, rings: true,
      atmosphere: '82.5% H₂, 15.2% He, 2.3% CH₄ (gives the cyan colour)',
      tagline: 'Tilted 98° on its axis. Each pole spends 42 years in sunlight, then 42 in dark.',
      lede: 'Uranus rolls along its orbit, axis nearly horizontal, probably the result of a colossal impact early in its history. Its 13 rings are dark and narrow. Its 28 moons are named not after gods but after Shakespearean and Pope characters.',
      highlights: [
        'Axial tilt of 97.77° — likely from an Earth-sized impact during formation',
        'Coldest planetary atmosphere recorded: −224°C',
        '27-year-long seasons: each pole faces the Sun for 42 Earth years',
        'Visited just once — Voyager 2, January 1986. We are overdue.',
        'Magnetic field offset 59° from rotation axis and 1/3 of the planet\'s radius from centre'
      ],
      missions: ['Voyager 2 (1986)', 'Uranus Orbiter & Probe (NASA decadal priority, ~2031 launch)']
    },
    {
      id: 'neptune', name: 'Neptune', symbol: '♆', number: 8,
      type: 'Ice giant', group: 'Outer',
      discovered: '1846 — Le Verrier (math); Galle (telescope)', namedAfter: 'Roman god of the sea',
      color: '#3858b5', bodyClass: 'body-neptune',
      orbit: {
        semiMajorAxis: 30.110, eccentricity: 0.009456,
        inclination: 1.770, ascendingNode: 131.784,
        perihelionLong: 44.964, meanLongJ2000: 304.880,
        period: 60182, velocity: 5.43,
        perihelion: 29.81, aphelion: 30.33
      },
      physical: {
        radius: 24622, mass: 17.15, density: 1.638,
        gravity: 11.15, escapeVelocity: 23.5,
        rotationPeriod: 16.11, axialTilt: 28.32,
        albedo: 0.290,
        surfaceTempMin: -218, surfaceTempMax: -200, surfaceTempMean: -200,
        atmosphericPressure: null, magneticField: 27
      },
      moons: 16, rings: true,
      atmosphere: '80% H₂, 19% He, 1.5% CH₄',
      tagline: 'The furthest, the windiest. Predicted by mathematics before it was seen.',
      lede: 'Neptune was predicted before it was found. Anomalies in Uranus\'s orbit were used by Urbain Le Verrier to calculate where another planet must lie. Johann Galle pointed a telescope and found it within 1° on the same night.',
      highlights: [
        'Wind speeds up to 2,100 km/h — the fastest in the Solar System',
        'Discovered through mathematical prediction, 23 September 1846',
        'Triton, its largest moon, orbits retrograde — almost certainly a captured KBO',
        'A single Neptunian year takes 165 Earth years — completed one orbit since discovery in 2011',
        'Internal heat: emits 2.6× more energy than it receives'
      ],
      missions: ['Voyager 2 (1989) — only spacecraft to visit', 'Trident proposal · Neptune Odyssey concept']
    }
  ],

  /* Moons of each planet for sub-system visualisation.
     a is in planet radii (so it scales nicely when planet zoomed-in).
     period is in Earth days.
  */
  planetMoons: {
    earth: [
      { name: 'Luna', a: 60.3, e: 0.0549, period: 27.32, radius: 1737, color: '#d8d0c0' }
    ],
    mars: [
      { name: 'Phobos', a: 2.76, e: 0.0151, period: 0.3189, radius: 11.27, color: '#888070' },
      { name: 'Deimos', a: 6.92, e: 0.0002, period: 1.262, radius: 6.20, color: '#aca088' }
    ],
    jupiter: [
      { name: 'Io',       a: 5.91,  e: 0.0041, period: 1.769,  radius: 1821, color: '#ffe890' },
      { name: 'Europa',   a: 9.40,  e: 0.0094, period: 3.551,  radius: 1561, color: '#e8e0d0' },
      { name: 'Ganymede', a: 15.00, e: 0.0013, period: 7.155,  radius: 2634, color: '#a89c8c' },
      { name: 'Callisto', a: 26.34, e: 0.0074, period: 16.689, radius: 2410, color: '#605448' }
    ],
    saturn: [
      { name: 'Mimas',     a: 3.18,  e: 0.020, period: 0.942,  radius: 198,  color: '#d8d8e0' },
      { name: 'Enceladus', a: 4.09,  e: 0.005, period: 1.370,  radius: 252,  color: '#ffffff' },
      { name: 'Tethys',    a: 5.06,  e: 0.000, period: 1.888,  radius: 533,  color: '#d0c8c0' },
      { name: 'Dione',     a: 6.48,  e: 0.002, period: 2.737,  radius: 561,  color: '#c8c0a8' },
      { name: 'Rhea',      a: 9.05,  e: 0.001, period: 4.518,  radius: 764,  color: '#b8b0a8' },
      { name: 'Titan',     a: 20.97, e: 0.029, period: 15.945, radius: 2575, color: '#f8c068' },
      { name: 'Iapetus',   a: 61.16, e: 0.029, period: 79.32,  radius: 735,  color: '#888078' }
    ],
    uranus: [
      { name: 'Miranda',  a: 5.08,  e: 0.001, period: 1.413,  radius: 236,  color: '#c0b8b0' },
      { name: 'Ariel',    a: 7.47,  e: 0.001, period: 2.520,  radius: 579,  color: '#c8c0b8' },
      { name: 'Umbriel',  a: 10.41, e: 0.004, period: 4.144,  radius: 585,  color: '#807870' },
      { name: 'Titania',  a: 17.07, e: 0.001, period: 8.706,  radius: 789,  color: '#a89c98' },
      { name: 'Oberon',   a: 22.83, e: 0.001, period: 13.463, radius: 761,  color: '#988880' }
    ],
    neptune: [
      { name: 'Triton',   a: 14.33, e: 0.000, period: -5.877, radius: 1353, color: '#f0c0d8' },
      { name: 'Nereid',   a: 222.6, e: 0.751, period: 360.13, radius: 170,  color: '#a0a0a8' },
      { name: 'Proteus',  a: 4.75,  e: 0.000, period: 1.122,  radius: 210,  color: '#888880' }
    ]
  },

  /* Spacecraft currently in flight or operating beyond Earth.
     Positions are approximations. For the simulator we treat them
     as having a known position vector that drifts at known velocity.
   */
  spacecraft: [
    { id: 'voyager1',  name: 'Voyager 1',  type: 'flyby/interstellar',
      x: 124.5, y: 99.3, z: 25.2,    // approx 163 AU in direction RA 17.1h, Dec +12.2°
      vx: 13.6, vy: 10.8, vz: 2.6,   // AU/yr (component); 17 km/s total
      launched: 1977, status: 'interstellar' },
    { id: 'voyager2',  name: 'Voyager 2',  type: 'flyby/interstellar',
      x: 79, y: -55, z: -100,        // approx 138 AU, RA 19h, Dec -55°
      vx: 6.3, vy: -4.4, vz: -8.0,
      launched: 1977, status: 'interstellar' },
    { id: 'pioneer10', name: 'Pioneer 10', type: 'silent/interstellar',
      x: -85, y: 110, z: 13,
      vx: -5.0, vy: 6.3, vz: 0.7,
      launched: 1972, status: 'silent' },
    { id: 'pioneer11', name: 'Pioneer 11', type: 'silent/interstellar',
      x: 49, y: -85, z: 5,
      vx: 3.5, vy: -5.7, vz: 0.4,
      launched: 1973, status: 'silent' },
    { id: 'newhorizons', name: 'New Horizons', type: 'extended mission',
      x: 49, y: -38, z: -1,          // approx 62 AU
      vx: 1.8, vy: -1.4, vz: -0.05,
      launched: 2006, status: 'operating' },
    { id: 'jwst',       name: 'JWST', type: 'L2 observatory',
      orbitParent: 'earth-l2',       // anchored to Earth-Sun L2 (1.5M km past Earth)
      launched: 2021, status: 'operating' },
    { id: 'parker',     name: 'Parker Solar Probe', type: 'solar orbiter',
      orbitElements: { a: 0.388, e: 0.881, i: 3.4, period: 88, perihelion: 0.046 },
      launched: 2018, status: 'operating' },
    { id: 'juice',      name: 'JUICE', type: 'en route',
      orbitElements: { a: 3.6, e: 0.55, i: 1.5, period: 1300, perihelion: 0.95 },
      launched: 2023, status: 'en-route' },
    { id: 'europaclipper', name: 'Europa Clipper', type: 'en route',
      orbitElements: { a: 3.4, e: 0.56, i: 1.0, period: 1100, perihelion: 0.85 },
      launched: 2024, status: 'en-route' },
    { id: 'bepi',       name: 'BepiColombo', type: 'en route',
      orbitElements: { a: 0.72, e: 0.5, i: 5, period: 230, perihelion: 0.36 },
      launched: 2018, status: 'en-route' }
  ],

  dwarfPlanets: [
    { name: 'Ceres',    location: 'Asteroid Belt',     diameter: 940,  discoveredYear: 1801, note: 'Largest object in the asteroid belt. Has a thin water-vapour atmosphere.' },
    { name: 'Pluto',    location: 'Kuiper Belt',       diameter: 2376, discoveredYear: 1930, note: 'Heart-shaped Sputnik Planitia. Five moons. Has an atmosphere when near perihelion.' },
    { name: 'Haumea',   location: 'Kuiper Belt',       diameter: 1632, discoveredYear: 2004, note: 'Egg-shaped, spins once every 4 hours. Has a ring system.' },
    { name: 'Makemake', location: 'Kuiper Belt',       diameter: 1430, discoveredYear: 2005, note: 'Red methane-frost surface. One known moon (MK2).' },
    { name: 'Eris',     location: 'Scattered Disc',    diameter: 2326, discoveredYear: 2005, note: 'Triggered Pluto\'s reclassification. More massive than Pluto.' },
    { name: 'Gonggong', location: 'Scattered Disc',    diameter: 1230, discoveredYear: 2007, note: 'Candidate dwarf planet. Highly elliptical orbit, currently near aphelion.' },
    { name: 'Quaoar',   location: 'Kuiper Belt',       diameter: 1110, discoveredYear: 2002, note: 'First KBO found to have a ring system (2023). Defies Roche limit theory.' },
    { name: 'Sedna',    location: 'Inner Oort Cloud',  diameter: 1000, discoveredYear: 2003, note: 'Reddest object known after Mars. 11,400-year orbit. Currently near perihelion.' }
  ],

  notableMoons: [
    { name: 'Luna',     planet: 'Earth',   diameter: 3474, note: 'Tidally locked. Stabilises Earth\'s axial tilt. Receding at 3.8 cm/year.' },
    { name: 'Phobos',   planet: 'Mars',    diameter: 22.4, note: 'Orbits below synchronous altitude — will impact Mars in ~50 My.' },
    { name: 'Deimos',   planet: 'Mars',    diameter: 12.4, note: 'The smaller, outer Martian moon. Likely a captured asteroid.' },
    { name: 'Io',       planet: 'Jupiter', diameter: 3643, note: 'Most volcanically active body in the Solar System. 400+ active volcanoes.' },
    { name: 'Europa',   planet: 'Jupiter', diameter: 3122, note: 'Smooth icy crust over a 100-km deep subsurface ocean. High astrobiology priority.' },
    { name: 'Ganymede', planet: 'Jupiter', diameter: 5268, note: 'Largest moon in the Solar System. Only moon with its own magnetic field.' },
    { name: 'Callisto', planet: 'Jupiter', diameter: 4821, note: 'Most heavily cratered object in the Solar System. Possible subsurface ocean.' },
    { name: 'Titan',    planet: 'Saturn',  diameter: 5149, note: 'Thicker atmosphere than Earth\'s. Methane rivers and lakes. Dragonfly mission target.' },
    { name: 'Enceladus',planet: 'Saturn',  diameter: 504,  note: 'Cryovolcanic plumes from "tiger stripes". Subsurface ocean. Organic molecules detected.' },
    { name: 'Mimas',    planet: 'Saturn',  diameter: 396,  note: 'Looks like the Death Star (Herschel crater). Recently confirmed subsurface ocean.' },
    { name: 'Iapetus',  planet: 'Saturn',  diameter: 1469, note: 'Two-toned: one hemisphere bright ice, the other dark dust. Equatorial ridge.' },
    { name: 'Rhea',     planet: 'Saturn',  diameter: 1527, note: 'Second-largest Saturnian moon. May have a tenuous ring system.' },
    { name: 'Miranda',  planet: 'Uranus',  diameter: 471,  note: '20-km cliffs (Verona Rupes) — tallest in the Solar System. Frankenstein-stitched terrain.' },
    { name: 'Titania',  planet: 'Uranus',  diameter: 1578, note: 'Largest Uranian moon. Canyon systems suggest past geological activity.' },
    { name: 'Oberon',   planet: 'Uranus',  diameter: 1523, note: 'Outermost major Uranian moon. Heavily cratered, ancient.' },
    { name: 'Triton',   planet: 'Neptune', diameter: 2706, note: 'Retrograde orbit — a captured KBO. Active cryovolcanism. Pink nitrogen frost.' },
    { name: 'Charon',   planet: 'Pluto',   diameter: 1212, note: 'Barycentre lies outside Pluto — a true binary system.' }
  ],

  /* Notable exoplanets, hand-picked. */
  exoplanets: [
    { name: '51 Pegasi b',    star: '51 Pegasi',        distance: 50.9,   discovered: 1995, type: 'Hot Jupiter',   note: 'First confirmed exoplanet around a Sun-like star. Mayor & Queloz, Nobel Prize 2019.' },
    { name: 'HD 209458 b',    star: 'HD 209458',        distance: 159,    discovered: 1999, type: 'Hot Jupiter',   note: 'First transiting exoplanet. First with detected atmospheric composition.' },
    { name: 'Gliese 581 c',   star: 'Gliese 581',       distance: 20.4,   discovered: 2007, type: 'Super-Earth',   note: 'Early candidate for habitable zone — later considered too hot.' },
    { name: 'Kepler-22 b',    star: 'Kepler-22',        distance: 638,    discovered: 2011, type: 'Super-Earth',   note: 'First confirmed habitable-zone planet (around a Sun-like star).' },
    { name: 'Kepler-186 f',   star: 'Kepler-186',       distance: 580,    discovered: 2014, type: 'Earth-size',    note: 'First Earth-sized planet in another star\'s habitable zone.' },
    { name: 'Proxima Centauri b', star: 'Proxima Centauri', distance: 4.24, discovered: 2016, type: 'Terrestrial', note: 'Closest known exoplanet to Earth. Around a red dwarf with frequent flares.' },
    { name: 'TRAPPIST-1 e',   star: 'TRAPPIST-1',       distance: 40.7,   discovered: 2017, type: 'Earth-size',    note: 'One of seven planets in this system, three in the habitable zone. JWST is studying their atmospheres.' },
    { name: 'TOI-700 d',      star: 'TOI-700',          distance: 101.5,  discovered: 2020, type: 'Earth-size',    note: 'First Earth-size habitable-zone planet found by TESS.' },
    { name: 'WASP-12 b',      star: 'WASP-12',          distance: 1411,   discovered: 2008, type: 'Hot Jupiter',   note: 'Being eaten by its star. Tear-drop shaped from tidal forces. <10 My to disintegration.' },
    { name: 'HD 189733 b',    star: 'HD 189733',        distance: 64.5,   discovered: 2005, type: 'Hot Jupiter',   note: 'Deep blue from silicate cloud scattering. Rains molten glass sideways at 7,000 km/h.' },
    { name: 'GJ 1214 b',      star: 'Gliese 1214',      distance: 47.5,   discovered: 2009, type: 'Mini-Neptune',  note: 'Water-world candidate. JWST detected its atmosphere in 2023.' },
    { name: 'PSR B1257+12 b', star: 'PSR B1257+12',     distance: 2300,   discovered: 1992, type: 'Pulsar planet', note: 'First confirmed exoplanet of any kind — found around a pulsar.' }
  ],

  missions: [
    { year: 1957, name: 'Sputnik 1', agency: 'USSR', target: 'Earth orbit', status: 'Re-entered', note: 'First artificial satellite. Signalled the start of the Space Age.' },
    { year: 1959, name: 'Luna 2', agency: 'USSR', target: 'Moon', status: 'Impacted', note: 'First spacecraft to reach another celestial body.' },
    { year: 1962, name: 'Mariner 2', agency: 'NASA', target: 'Venus', status: 'Heliocentric', note: 'First successful interplanetary flyby.' },
    { year: 1965, name: 'Mariner 4', agency: 'NASA', target: 'Mars', status: 'Heliocentric', note: 'First photos from Mars. Showed it was cratered and apparently dead.' },
    { year: 1969, name: 'Apollo 11', agency: 'NASA', target: 'Moon', status: 'Returned', note: 'First crewed landing on another world. 21h 36m on the surface.' },
    { year: 1972, name: 'Pioneer 10', agency: 'NASA', target: 'Jupiter', status: 'Interstellar', note: 'First spacecraft to traverse the asteroid belt; first Jupiter flyby (1973).' },
    { year: 1973, name: 'Mariner 10', agency: 'NASA', target: 'Mercury · Venus', status: 'Inert', note: 'First gravity assist. Three Mercury flybys.' },
    { year: 1975, name: 'Venera 9', agency: 'USSR', target: 'Venus', status: 'Surface', note: 'First image from the surface of another planet.' },
    { year: 1976, name: 'Viking 1 & 2', agency: 'NASA', target: 'Mars', status: 'Surface', note: 'First successful Mars landers. Searched for biology (results ambiguous).' },
    { year: 1977, name: 'Voyager 1 & 2', agency: 'NASA · JPL', target: 'Outer planets · interstellar', status: 'Operating', note: 'Grand Tour of the outer planets. Both crossed the heliopause. Carrying the Golden Record.' },
    { year: 1989, name: 'Galileo', agency: 'NASA', target: 'Jupiter', status: 'Disposed', note: 'First Jupiter orbiter. Released atmospheric probe in 1995. Discovered Europa\'s ocean.' },
    { year: 1989, name: 'Magellan', agency: 'NASA', target: 'Venus', status: 'Disposed', note: 'Mapped 98% of Venus by radar through the clouds.' },
    { year: 1990, name: 'Hubble Space Telescope', agency: 'NASA · ESA', target: 'Earth orbit', status: 'Operating', note: 'Has imaged every planet. Tracks atmospheric changes on Jupiter and Neptune annually.' },
    { year: 1997, name: 'Cassini–Huygens', agency: 'NASA · ESA · ASI', target: 'Saturn · Titan', status: 'Disposed', note: '13 years in the Saturn system. Huygens probe landed on Titan in 2005. Mission ended in atmospheric entry, 2017.' },
    { year: 1997, name: 'Mars Pathfinder', agency: 'NASA', target: 'Mars', status: 'Surface', note: 'First Mars rover (Sojourner). Airbag landing system proved.' },
    { year: 2003, name: 'Mars Express', agency: 'ESA', target: 'Mars', status: 'Operating', note: 'Discovered methane plumes, subsurface lakes (radar evidence).' },
    { year: 2003, name: 'Spirit & Opportunity', agency: 'NASA', target: 'Mars', status: 'Inert', note: 'Designed for 90 days; lasted 6 and 15 years respectively.' },
    { year: 2004, name: 'MESSENGER', agency: 'NASA', target: 'Mercury', status: 'Impacted', note: 'First Mercury orbiter. Confirmed water ice at the poles.' },
    { year: 2004, name: 'Rosetta', agency: 'ESA', target: 'Comet 67P/Churyumov–Gerasimenko', status: 'Disposed', note: 'First spacecraft to orbit a comet; Philae lander touched down in 2014.' },
    { year: 2006, name: 'New Horizons', agency: 'NASA', target: 'Pluto · KBO Arrokoth', status: 'Operating', note: 'First (and so far only) Pluto flyby. Continues into the Kuiper Belt.' },
    { year: 2009, name: 'Kepler', agency: 'NASA', target: 'Exoplanets', status: 'Inert', note: 'Discovered 2,600+ exoplanets via transit photometry.' },
    { year: 2011, name: 'Juno', agency: 'NASA', target: 'Jupiter', status: 'Operating', note: 'Polar orbit measuring gravity, magnetic field, internal structure.' },
    { year: 2011, name: 'Curiosity', agency: 'NASA', target: 'Mars', status: 'Surface', note: 'Car-sized rover. Confirmed Mars once had habitable conditions.' },
    { year: 2014, name: 'Hayabusa 2', agency: 'JAXA', target: 'Asteroid Ryugu', status: 'Returned', note: 'Returned 5.4 g of asteroid material to Earth in 2020.' },
    { year: 2016, name: 'OSIRIS-REx', agency: 'NASA', target: 'Asteroid Bennu', status: 'Operating', note: 'Returned 121.6 g of Bennu in 2023. Now en route to Apophis.' },
    { year: 2018, name: 'Parker Solar Probe', agency: 'NASA', target: 'Solar corona', status: 'Operating', note: 'Closest any object has come to the Sun: 6.9 million km in Dec 2024.' },
    { year: 2018, name: 'BepiColombo', agency: 'ESA · JAXA', target: 'Mercury', status: 'En route', note: 'Two orbiters arriving 2026.' },
    { year: 2018, name: 'InSight', agency: 'NASA', target: 'Mars', status: 'Inert', note: 'Detected 1,300+ marsquakes; revealed Mars\'s liquid outer core.' },
    { year: 2020, name: 'Perseverance / Ingenuity', agency: 'NASA', target: 'Mars · Jezero', status: 'Surface', note: 'Caching samples for return. Ingenuity flew 72 times before retirement.' },
    { year: 2020, name: 'Tianwen-1 / Zhurong', agency: 'CNSA', target: 'Mars', status: 'Surface', note: 'China\'s first Mars orbiter, lander, and rover — all on one mission.' },
    { year: 2021, name: 'JWST', agency: 'NASA · ESA · CSA', target: 'L2', status: 'Operating', note: 'Has imaged every planet from Mars outward; spectra of Mars, Jupiter, Saturn, exoplanets.' },
    { year: 2021, name: 'Lucy', agency: 'NASA', target: 'Jupiter Trojans', status: 'Operating', note: 'Will fly past 11 asteroids over 12 years.' },
    { year: 2022, name: 'DART', agency: 'NASA · APL', target: 'Dimorphos', status: 'Impacted', note: 'First demonstration of asteroid deflection. Shortened Dimorphos\'s orbital period by 33 min.' },
    { year: 2022, name: 'Artemis I', agency: 'NASA', target: 'Lunar flyby', status: 'Returned', note: 'Uncrewed test of SLS/Orion. Artemis II to follow.' },
    { year: 2023, name: 'JUICE', agency: 'ESA', target: 'Jupiter / icy moons', status: 'En route', note: 'Will tour Europa, Callisto, Ganymede. Arrival 2031.' },
    { year: 2023, name: 'Aditya-L1', agency: 'ISRO', target: 'Sun · L1', status: 'Operating', note: 'India\'s first solar observatory at the L1 Lagrange point.' },
    { year: 2024, name: 'Europa Clipper', agency: 'NASA', target: 'Europa', status: 'En route', note: 'Will perform 49 flybys of Europa, characterising the ice shell and ocean. Arrival 2030.' },
    { year: 2024, name: 'Hera', agency: 'ESA', target: 'Didymos · Dimorphos', status: 'En route', note: 'Follow-up to DART. Will measure crater geometry. Arrival 2026.' }
  ],

  /* Solar system timeline. Events scaled in log10(years before/since now). */
  timeline: [
    { era: 'Formation', t: -4.567e9, label: '4.567 Ga ago', name: 'Calcium-aluminium inclusions form', desc: 'The oldest dated objects in the Solar System. CAIs in the Allende meteorite mark t=0 for the proto-planetary disk.' },
    { era: 'Formation', t: -4.567e9, label: '4.567 Ga', name: 'Solar nebula collapse', desc: 'A molecular cloud, possibly triggered by a nearby supernova, begins gravitational collapse.' },
    { era: 'Formation', t: -4.566e9, label: '4.566 Ga', name: 'Protosun ignites', desc: 'Deuterium fusion starts. The young Sun is a T Tauri star with a powerful bipolar outflow.' },
    { era: 'Formation', t: -4.56e9,  label: '4.56 Ga',  name: 'Planetesimal accretion', desc: 'Dust grains accrete into kilometre-scale planetesimals throughout the protoplanetary disk.' },
    { era: 'Formation', t: -4.55e9,  label: '4.55 Ga',  name: 'Jupiter forms', desc: 'Jupiter\'s core reaches the threshold for rapid hydrogen accretion. Its gravity sculpts the inner disk.' },
    { era: 'Formation', t: -4.54e9,  label: '4.54 Ga',  name: 'Earth differentiates', desc: 'Iron sinks to form the core. The silicate mantle and primordial crust separate.' },
    { era: 'Formation', t: -4.51e9,  label: '4.51 Ga',  name: 'Moon-forming impact', desc: 'A Mars-sized body, Theia, collides with proto-Earth. Debris coalesces into the Moon within years.' },
    { era: 'Early', t: -4.1e9,    label: '4.1 Ga',    name: 'Late Heavy Bombardment begins', desc: 'A wave of impacts sweeps the inner Solar System. The lunar maria are formed.' },
    { era: 'Early', t: -4.0e9,    label: '4.0 Ga',    name: 'Earth\'s oceans condense', desc: 'Atmosphere cools enough for liquid water to persist on the surface.' },
    { era: 'Early', t: -3.9e9,    label: '3.9 Ga',    name: 'First life on Earth?', desc: 'Earliest claimed biosignatures. Single-celled prokaryotes in hydrothermal environments.' },
    { era: 'Early', t: -3.8e9,    label: '3.8 Ga',    name: 'Mars wet phase', desc: 'Liquid water flows on Mars. River valleys, deltas, lakebeds preserved today.' },
    { era: 'Middle', t: -2.4e9,    label: '2.4 Ga',    name: 'Great Oxidation Event', desc: 'Photosynthetic cyanobacteria flood Earth\'s atmosphere with oxygen. Snowball Earth follows.' },
    { era: 'Middle', t: -1.0e9,    label: '1.0 Ga',    name: 'Saturn\'s rings form?', desc: 'Best estimate (from Cassini data) for the formation of Saturn\'s rings. Geologically recent.' },
    { era: 'Modern', t: -541e6,    label: '541 Ma',    name: 'Cambrian explosion', desc: 'Complex multicellular life appears in Earth\'s oceans. Phanerozoic eon begins.' },
    { era: 'Modern', t: -66e6,     label: '66 Ma',     name: 'Chicxulub impact', desc: 'A 10-km asteroid impacts Yucatán. Mass extinction including the non-avian dinosaurs.' },
    { era: 'Modern', t: -300000,   label: '300 ka',    name: 'Homo sapiens', desc: 'Anatomically modern humans appear in Africa.' },
    { era: 'Modern', t: -12000,    label: '12 ka',     name: 'Holocene begins', desc: 'Younger Dryas ends. Stable climate enables agriculture.' },
    { era: 'Modern', t: -350,      label: '1610 CE',   name: 'Galilean moons discovered', desc: 'Galileo points a telescope at Jupiter and sees four moons in orbit. The Ptolemaic model dies.' },
    { era: 'Modern', t: -180,      label: '1846 CE',   name: 'Neptune discovered', desc: 'Le Verrier predicts. Galle observes. Newton confirmed.' },
    { era: 'Modern', t: -69,       label: '1957 CE',   name: 'Sputnik 1', desc: 'First artificial satellite. Space Age begins.' },
    { era: 'Modern', t: -57,       label: '1969 CE',   name: 'Apollo 11', desc: 'First humans walk on another world.' },
    { era: 'Modern', t: -49,       label: '1977 CE',   name: 'Voyager 1 & 2 launched', desc: 'The Grand Tour of the outer Solar System. Both spacecraft still operational in 2026.' },
    { era: 'Modern', t: 0,         label: 'Today',     name: 'Present', desc: 'You are here. 4,567,000,000 years after CAIs.' },
    { era: 'Future', t: 50e3,      label: '50 ka',     name: 'Voyager 1 reaches Oort Cloud',  desc: 'Earliest portion. Continues outward at 17 km/s.' },
    { era: 'Future', t: 50e6,      label: '50 Ma',     name: 'Phobos impact', desc: 'Mars\'s inner moon spirals in and either impacts Mars or breaks into a ring.' },
    { era: 'Future', t: 100e6,     label: '100 Ma',    name: 'Saturn\'s rings dissipate', desc: 'Best estimate for when "ring rain" depletes the system.' },
    { era: 'Future', t: 600e6,     label: '600 Ma',    name: 'End of plate tectonics', desc: 'Earth\'s interior cools enough that plate motion halts. Mountains stop forming.' },
    { era: 'Future', t: 1.1e9,     label: '1.1 Ga',    name: 'Earth uninhabitable', desc: 'Sun brightens 10%; oceans evaporate. Earth becomes Venus-like.' },
    { era: 'Future', t: 5e9,       label: '5 Ga',      name: 'Sun becomes red giant', desc: 'Hydrogen exhausts in the core. Sun swells beyond Earth\'s orbit. Mercury and Venus engulfed.' },
    { era: 'Future', t: 5.4e9,     label: '5.4 Ga',    name: 'Sun → white dwarf', desc: 'Outer layers blown off as planetary nebula. Sun becomes Earth-sized white dwarf, slowly cooling.' },
    { era: 'Future', t: 1e14,      label: '100 Tyr',   name: 'Last stars die', desc: 'Stellar era ends. Only white dwarfs, neutron stars, and black holes remain.' }
  ]
};
