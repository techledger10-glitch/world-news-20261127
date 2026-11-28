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
    const cx = 190, cy = 226;
    const rowsDef = [14, 18, 22, 24, 26, 26]; // 130 seats
    let seat = 0;
    const r0 = 92;
    rowsDef.forEach((n, ri) => {
      const r = r0 + ri * 21;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (1 - i / (n - 1)); // 180..0 degrees
        const x = cx + r * Math.cos(a);
        const y = cy - r * Math.sin(a);
        const bloc = seat < 65 ? GOV : OPP;
        el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 6.2, fill: bloc, stroke: '#f6f1e6', 'stroke-width': 1.4 }, svg);
        seat++;
      }
    });
    // big counts above each half
    text(svg, cx - 62, 40, '65', { 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: GOV });
    text(svg, cx + 62, 40, '65', { 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: OPP });
    text(svg, cx - 62, 58, 'GOVT 40+13+12', { 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: GOV, 'letter-spacing': '0.5' });
    text(svg, cx + 62, 58, 'OPPOSITION', { 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: OPP, 'letter-spacing': '0.5' });
    // legend
    el('rect', { x: 52, y: 232, width: 10, height: 10, fill: GOV }, svg);
    text(svg, 66, 241, 'Governing bloc 65', { 'font-size': 11.5, fill: INK });
    el('rect', { x: 216, y: 232, width: 10, height: 10, fill: OPP }, svg);
    text(svg, 230, 241, 'Opposition 65', { 'font-size': 11.5, fill: INK });
    text(svg, cx, 248, 'MAJORITY = 66 SEATS', { 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: SOFT, 'letter-spacing': '1' });
  })();

  /* ---- France GDP bars ---- */
  (function france() {
    const g = document.getElementById('graphic-0');
    if (!g) return;
    const svg = el('svg', { viewBox: '0 0 440 96', preserveAspectRatio: 'none', xmlns: NS }, g);
    const data = [['Q1', -0.2], ['Q2', -0.02], ['Q3', -0.2]];
    const maxAbs = 0.25, baseY = 66, scale = 56 / maxAbs;
    el('line', { x1: 30, y1: baseY, x2: 425, y2: baseY, stroke: INK, 'stroke-width': 1.5 }, svg);
    const bw = 84, gap = (400 - 3 * bw) / 2;
    data.forEach((d, i) => {
      const x = 45 + i * (bw + gap);
      const h = Math.abs(d[1]) * scale;
      el('rect', { x, y: baseY - h, width: bw, height: h, fill: GOV }, svg);
      text(svg, x + bw / 2, baseY - h - 8, d[1].toFixed(2) + '%', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: INK });
      text(svg, x + bw / 2, baseY + 16, d[0] + ' 2026', { 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 600, fill: SOFT });
    });
    text(svg, 30, 20, 'GDP change per quarter', { 'font-size': 12, 'font-weight': 700, fill: SOFT, 'letter-spacing': '1' });
  })();

  /* ---- Norse Atlantic fuel line ---- */
  (function norse() {
    const g = document.getElementById('graphic-1');
    if (!g) return;
    const svg = el('svg', { viewBox: '0 0 440 96', preserveAspectRatio: 'none', xmlns: NS }, g);
    // stylised jet-fuel price climb to $155/bbl
    const pts = [[40, 76], [110, 70], [180, 65], [250, 50], [320, 36], [400, 16]];
    const d = 'M' + pts.map(p => p.join(' ')).join(' L ');
    el('path', { d, fill: 'none', stroke: GOV, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, svg);
    pts.forEach(p => el('circle', { cx: p[0], cy: p[1], r: 3.4, fill: INK }, svg));
    text(svg, 400, 12, '$155/bbl', { 'text-anchor': 'end', 'font-size': 18, 'font-weight': 800, fill: GOV });
    text(svg, 40, 16, 'Jet fuel, week to 20 Nov (IATA)', { 'font-size': 11.5, 'font-weight': 700, fill: SOFT, 'letter-spacing': '1' });
    text(svg, 40, 92, '+72% year on year', { 'font-size': 16, 'font-weight': 800, fill: INK });
    text(svg, 220, 92, 'shares -85% on Wednesday', { 'font-size': 12, fill: SOFT });
  })();

  /* ---- World strip: abstract dotted map with region ticks and pins ---- */
  (function world() {
    const svg = document.getElementById('world');
    if (!svg) return;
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
          el('circle', { cx: 30 + i * 16, cy: 16 + j * 11, r: 1.8, fill: 'rgba(22,19,14,0.20)' }, svg);
        }
      }
    }
    regions.forEach((r) => {
      el('line', { x1: r.x, y1: 6, x2: r.x, y2: 62, stroke: 'rgba(22,19,14,0.4)', 'stroke-width': 1 }, svg);
      el('circle', { cx: r.x, cy: 10, r: 4.5, fill: GOV }, svg);
      text(svg, r.x, 80, r.name, { 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: INK, 'letter-spacing': '0.8' });
      r.pins.forEach((p, i) => {
        text(svg, r.x - (r.pins.length - 1) * 13 + i * 26, 28, p, { 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 700, fill: GOV });
      });
    });
  })();
})();
