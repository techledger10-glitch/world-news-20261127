/* Dev-time graphics for the front page. Deterministic: no randomness. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const GOV = '#7a1420', OPP = '#1d4e89', NEUTRAL = '#b9ad97', INK = '#16130e', SOFT = '#4a4234';

  function el(name, attrs, parent) {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function text(parent, x, y, str, attrs) {
    const t = el('text', Object.assign({ x, y, 'font-family': 'Archivo, sans-serif' }, attrs), parent);
    t.textContent = str;
    return t;
  }

  /* ---- Hemicycle: 130 seats, 65 gov (accent) left/centre, 65 opp (blue) right ---- */
  (function hemicycle() {
    const svg = document.getElementById('hemicycle');
    if (!svg) return;
    const cx = 190, cy = 212;
    const rowsDef = [14, 18, 22, 24, 26, 26]; // 130 seats
    let seat = 0;
    const r0 = 64;
    rowsDef.forEach((n, ri) => {
      const r = r0 + ri * 19;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (1 - i / (n - 1)); // 180..0 degrees
        const x = cx + r * Math.cos(a);
        const y = cy - r * Math.sin(a);
        const bloc = seat < 65 ? GOV : OPP;
        el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 5.6, fill: bloc, stroke: '#f6f1e6', 'stroke-width': 1.2 }, svg);
        seat++;
      }
    });
    // one caption line under the arc + a small bloc legend; nothing overlaps the dots
    text(svg, cx, 246, '65-65: both blocs one seat short of a 66-seat majority', { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: INK });
    el('rect', { x: 88, y: 254, width: 9, height: 9, fill: GOV }, svg);
    text(svg, 101, 262, 'Govt 40+13+12 = 65', { 'font-size': 10, fill: INK });
    el('rect', { x: 222, y: 254, width: 9, height: 9, fill: OPP }, svg);
    text(svg, 235, 262, 'Opposition = 65', { 'font-size': 10, fill: INK });
  })();

  /* ---- France GDP bars ---- */
  (function france() {
    const g = document.getElementById('graphic-0');
    if (!g) return;
    const svg = el('svg', { viewBox: '0 0 440 96', preserveAspectRatio: 'none', xmlns: NS }, g);
    const data = [['Q1', -0.2], ['Q2', -0.02], ['Q3', -0.2]];
    text(svg, 30, 14, 'GDP, % CHANGE PER QUARTER', { 'font-size': 11, 'font-weight': 700, fill: SOFT, 'letter-spacing': '1' });
    const maxAbs = 0.25, baseY = 72, scale = 44 / maxAbs;
    el('line', { x1: 30, y1: baseY, x2: 425, y2: baseY, stroke: INK, 'stroke-width': 1.5 }, svg);
    const bw = 84, gap = (400 - 3 * bw) / 2;
    data.forEach((d, i) => {
      const x = 45 + i * (bw + gap);
      const h = Math.abs(d[1]) * scale;
      el('rect', { x, y: baseY - h, width: bw, height: h, fill: GOV }, svg);
      // value label ABOVE the bar with a gap; never red-on-red
      const above = h < 20;
      text(svg, x + bw / 2, above ? baseY - h - 7 : baseY - h - 7,
        d[1].toFixed(2) + '%',
        { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: INK });
      text(svg, x + bw / 2, baseY + 17, d[0] + ' 2026', { 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 600, fill: SOFT });
    });
  })();

  /* ---- Norse Atlantic fuel line ---- */
  (function norse() {
    const g = document.getElementById('graphic-1');
    if (!g) return;
    const svg = el('svg', { viewBox: '0 0 440 96', preserveAspectRatio: 'none', xmlns: NS }, g);
    // stylised jet-fuel price climb to $155/bbl
    text(svg, 30, 14, 'JET FUEL, WEEK TO 20 NOV (IATA)', { 'font-size': 11, 'font-weight': 700, fill: SOFT, 'letter-spacing': '1' });
    const pts = [[40, 70], [110, 64], [180, 59], [250, 46], [320, 34], [395, 24]];
    const d = 'M' + pts.map(p => p.join(' ')).join(' L ');
    el('path', { d, fill: 'none', stroke: GOV, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, svg);
    pts.forEach(p => el('circle', { cx: p[0], cy: p[1], r: 3.2, fill: INK }, svg));
    text(svg, 395, 14, '$155/BBL', { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 800, fill: GOV });
    text(svg, 30, 92, '+72% YEAR ON YEAR', { 'font-size': 13.5, 'font-weight': 800, fill: INK });
    text(svg, 200, 92, 'SHARES -85% ON WEDNESDAY', { 'font-size': 11, 'font-weight': 700, fill: SOFT });
  })();

  /* ---- World strip: abstract dotted map with region ticks and pins ---- */
  (function world() {
    const svg = document.getElementById('world');
    if (!svg) return;
    svg.setAttribute('viewBox', '0 0 972 40');
    const regions = [
      { name: 'AMERICAS', x: 100, pins: ['MX-US'] },
      { name: 'EUROPE', x: 380, pins: ['FR', 'NO'] },
      { name: 'SOUTH ASIA', x: 545, pins: ['BD', 'BD'] },
      { name: 'S.E. ASIA', x: 680, pins: ['ID'] },
      { name: 'ASIA', x: 795, pins: ['JP'] },
      { name: 'OCEANIA', x: 900, pins: ['NZ'] },
    ];
    // dotted backdrop suggesting a world map, drawn from a coarse land mask
    // (rows of 60 cells; 1 = land dot). Deterministic, hand-set.
    const land = [
      '..........####..............######..####################..........',
      '....###############.........#########################..#####.....',
      '..###################......##########################...###.....',
      '..####################....###########################....##.....',
      '...#################......####..####################.....#......',
    ];
    for (let j = 0; j < land.length; j++) {
      for (let i = 0; i < land[j].length; i++) {
        if (land[j][i] === '#') {
          el('circle', { cx: 30 + i * 16, cy: 4 + j * 7, r: 1.3, fill: 'rgba(22,19,14,0.20)' }, svg);
        }
      }
    }
    regions.forEach((r) => {
      el('circle', { cx: r.x, cy: 8, r: 3.6, fill: GOV }, svg);
      text(svg, r.x, 26, r.name, { 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 800, fill: INK, 'letter-spacing': '0.5' });
      r.pins.forEach((p, i) => {
        text(svg, r.x - (r.pins.length - 1) * 12 + i * 24, 37, p, { 'text-anchor': 'middle', 'font-size': 8.5, 'font-weight': 700, fill: GOV });
      });
    });
  })();
})();
