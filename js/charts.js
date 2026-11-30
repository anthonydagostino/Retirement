/* Small inline-SVG charts. Single-series line/area for savings over time, and a segmented bar. */
const Charts = (() => {
  const fmtK = (v) => v >= 1e6 ? '$' + (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M' : v >= 1e3 ? '$' + Math.round(v / 1e3) + 'K' : '$' + Math.round(v);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // points: [{x: label, y: value, sub: tooltip text}]
  function line(container, points, opts = {}) {
    const W = Math.max(320, container.clientWidth || 600), H = opts.height || 260;
    const padL = 54, padR = 14, padT = 16, padB = 34;
    const maxY = Math.max(1, ...points.map(p => p.y)) * 1.08;
    const n = points.length;
    const xs = (i) => padL + (n > 1 ? (i / (n - 1)) : 0) * (W - padL - padR);
    const ys = (v) => padT + (1 - Math.max(0, v) / maxY) * (H - padT - padB);
    const zeroY = ys(0);
    let path = '', area = '';
    points.forEach((p, i) => { const c = `${xs(i).toFixed(1)} ${ys(p.y).toFixed(1)}`; path += (i ? ' L ' : 'M ') + c; });
    area = path + ` L ${xs(n - 1).toFixed(1)} ${zeroY.toFixed(1)} L ${xs(0).toFixed(1)} ${zeroY.toFixed(1)} Z`;
    // gridlines: 4 steps
    let grid = '';
    for (let k = 0; k <= 4; k++) {
      const v = maxY * k / 4, y = ys(v);
      grid += `<line x1="${padL}" x2="${W - padR}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--grid)" stroke-width="1"/>`;
      grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="12" fill="var(--text-3)">${fmtK(v)}</text>`;
    }
    // x labels: ~6
    const step = Math.max(1, Math.round(n / 6));
    let xl = '';
    for (let i = 0; i < n; i += step) xl += `<text x="${xs(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="12" fill="var(--text-3)">${esc(points[i].x)}</text>`;
    const marker = opts.markerIndex != null && opts.markerIndex < n ? `<line x1="${xs(opts.markerIndex)}" x2="${xs(opts.markerIndex)}" y1="${padT}" y2="${zeroY}" stroke="var(--bad)" stroke-width="2" stroke-dasharray="4 4"/>` : '';
    container.innerHTML = `<div style="position:relative">
      <svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(opts.label || 'Chart')}">
        ${grid}
        <line x1="${padL}" x2="${W - padR}" y1="${zeroY}" y2="${zeroY}" stroke="var(--axis)" stroke-width="1"/>
        <path d="${area}" fill="var(--series-1)" fill-opacity="0.12"/>
        <path d="${path}" fill="none" stroke="var(--series-1)" stroke-width="2.5" stroke-linejoin="round"/>
        ${marker}
        <line class="xh" x1="0" x2="0" y1="${padT}" y2="${zeroY}" stroke="var(--text-3)" stroke-width="1" style="display:none"/>
        <circle class="dotp" r="6" fill="var(--series-1)" stroke="var(--surface)" stroke-width="2" style="display:none"/>
        ${xl}
        <rect class="hit" x="${padL}" y="0" width="${W - padL - padR}" height="${H}" fill="transparent"/>
      </svg><div class="tooltip" style="display:none"></div></div>`;
    const svg = container.querySelector('svg'), tip = container.querySelector('.tooltip');
    const xh = svg.querySelector('.xh'), dot = svg.querySelector('.dotp');
    const show = (ev) => {
      const r = svg.getBoundingClientRect();
      const px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      const fx = px / r.width * W;
      let i = Math.round((fx - padL) / (W - padL - padR) * (n - 1));
      i = Math.max(0, Math.min(n - 1, i));
      const p = points[i];
      xh.setAttribute('x1', xs(i)); xh.setAttribute('x2', xs(i)); xh.style.display = '';
      dot.setAttribute('cx', xs(i)); dot.setAttribute('cy', ys(p.y)); dot.style.display = '';
      tip.innerHTML = `<b>${esc(p.x)}</b><br>${esc(p.sub || fmtK(p.y))}`;
      tip.style.display = '';
      const left = xs(i) / W * r.width;
      tip.style.left = Math.min(Math.max(0, left - 70), r.width - 160) + 'px';
      tip.style.top = (ys(p.y) / H * r.height - 60) + 'px';
    };
    const hide = () => { xh.style.display = 'none'; dot.style.display = 'none'; tip.style.display = 'none'; };
    svg.addEventListener('mousemove', show); svg.addEventListener('mouseleave', hide);
    svg.addEventListener('touchstart', show, { passive: true }); svg.addEventListener('touchmove', show, { passive: true }); svg.addEventListener('touchend', hide);
  }

  // segments: [{label, value, color}]
  function segbar(segments) {
    const total = segments.reduce((s, x) => s + Math.max(0, x.value), 0) || 1;
    let html = '<div class="segbar">';
    for (const s of segments) {
      if (s.value <= 0) continue;
      const pct = s.value / total * 100;
      html += `<i style="width:${pct}%;background:${s.color}" title="${esc(s.label)}">${pct > 14 ? Math.round(pct) + '%' : ''}</i>`;
    }
    html += '</div><div class="legend">';
    for (const s of segments) if (s.value > 0) html += `<span><i style="background:${s.color}"></i>${esc(s.label)}</span>`;
    return html + '</div>';
  }

  return { line, segbar, fmtK };
})();
