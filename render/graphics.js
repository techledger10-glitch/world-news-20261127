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
    const cx = 190, cy = 232;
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
    // caption lives in the HTML label under this svg (see page.html), not in the svg,
    // so it can use the full panel width on one line and never clip.
  })();

  /* ---- Footer band line 1: six region dots with story counts ---- */
  (function regions() {
    const host = document.getElementById('regions');
    if (!host) return;
    const counts = [
      ['OCEANIA', 1], ['EUROPE', 2], ['SOUTH ASIA', 2],
      ['SOUTHEAST ASIA', 1], ['AMERICAS', 1], ['ASIA', 1],
    ];
    counts.forEach(([name, n]) => {
      const dot = document.createElement('span');
      dot.className = 'rdot';
      const nm = document.createElement('span');
      nm.className = 'rname';
      nm.textContent = name;
      const ct = document.createElement('span');
      ct.className = 'rcount';
      ct.textContent = ' (' + n + ')';
      host.appendChild(dot); host.appendChild(nm); host.appendChild(ct);
      host.appendChild(document.createTextNode(' · '));
    });
    // trim trailing separator
    if (host.lastChild) host.removeChild(host.lastChild);
  })();
})();
