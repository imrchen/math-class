window.FIG = (function () {
  const INK = '#17212B', ANS = '#C2185B', AUX = '#9aa4b4', GRID = '#dfe5ef';

  const FRAC = { '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾' };
  function tx(s) {
    if (s == null) return '';
    let t = String(s).replace(/\$/g, '');
    t = t.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,
      (m, a, b) => FRAC[a + '/' + b] || (a + '/' + b));
    t = t.replace(/\\degree/g, '°').replace(/\\cdot/g, '·')
         .replace(/\\times/g, '×').replace(/\\sim/g, '∼').replace(/\\angle/g, '∠')
         .replace(/\\triangle/g, '△').replace(/\\parallel/g, '∥').replace(/\\perp/g, '⊥');
    t = t.replace(/\\pi/g, 'π').replace(/\\Leftrightarrow/g, '⇔');

    t = t.replace(/\\sqrt\{([^{}]+)\}/g, (m, a) => '√' + (/^[0-9A-Za-z]+$/.test(a) ? a : '(' + a + ')'));

    const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
    const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    t = t.replace(/_\{?(\d)\}?/g, (m, d) => SUB[d] || m)
         .replace(/\^\{?(\d)\}?/g, (m, d) => SUP[d] || m);

    t = t.replace(/\\(overline|overrightarrow|overleftrightarrow|overleftarrow)\{([^{}]+)\}/g, '$2');

    return t.replace(/\\([a-zA-Z]+)/g, (m, c) => '⟨' + c + '?⟩').replace(/[{}]/g, '');
  }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const T = (x, y, s, o = {}) =>
    `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${o.anchor || 'middle'}"
      font-size="${o.fs || 14}" font-weight="${o.fw || 800}" fill="${o.c || INK}">${esc(s)}</text>`;
  const L = (x1, y1, x2, y2, o = {}) =>
    `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
      stroke="${o.c || INK}" stroke-width="${o.w || 2}"${o.dash ? ' stroke-dasharray="6 5"' : ''}
      stroke-linecap="round"/>`;
  const wrap = (w, h, inner) =>
    `<div style="width:100%;text-align:center"><svg viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}"
      style="max-width:100%;max-height:100%">${inner}</svg></div>`;

  const accentEls = (o) => (o.points || []).filter(p => p.accent)
                    .concat((o.segments || []).filter(g => g.accent))
                    .concat((o.sides || []).filter(g => g.accent))
                    .concat((o.jumps || []).filter(g => g.accent));

  function accentCount(fig) {
    if (!fig || typeof fig === 'string') return 0;

    if (fig.type === 'ratio-table') return Math.max(0, (fig.rulesAfter || []).length);
    if (fig.type === 'coordinate-graph') {
      const a = cgAccents(fig), st = a.map(e => e.step).filter(v => typeof v === 'number');
      return st.length ? Math.max(...st) : a.length;
    }
    const els = accentEls(fig).concat(...(fig.shapes || []).map(accentEls));
    const steps = els.map(e => e.step).filter(v => typeof v === 'number');
    return steps.length ? Math.max(...steps) : els.length;
  }

  function gateOf(o, opt) {
    const lim = opt.accentStep;
    const pts = (o.points || []).map((p, i) => p.accent ? i : -1).filter(i => i >= 0);
    const segs = (o.segments || []).map((g, i) => g.accent ? i : -1).filter(i => i >= 0);
    const sds = (o.sides || []).map((g, i) => g.accent ? i : -1).filter(i => i >= 0);
    const jps = (o.jumps || []).map((g, i) => g.accent ? i : -1).filter(i => i >= 0);
    const ok = (el, fallbackOrder) => {
      if (lim === undefined) return true;
      return typeof el.step === 'number' ? el.step <= lim : fallbackOrder < lim;
    };
    return {
      pt: (i) => ok((o.points || [])[i] || {}, pts.indexOf(i)),
      seg: (i) => ok((o.segments || [])[i] || {}, pts.length + segs.indexOf(i)),
      side: (i) => ok((o.sides || [])[i] || {}, pts.length + segs.length + sds.indexOf(i)),
      jump: (i) => ok((o.jumps || [])[i] || {}, pts.length + segs.length + sds.length + jps.indexOf(i)),
    };
  }

  const bisect = (o, a, b) => {
    const u = (p) => { const dx = p[0] - o[0], dy = p[1] - o[1], n = Math.hypot(dx, dy) || 1; return [dx / n, dy / n]; };
    const [ax, ay] = u(a), [bx, by] = u(b);
    let vx = ax + bx, vy = ay + by, n = Math.hypot(vx, vy);
    if (n < 1e-6) { vx = -ay; vy = ax; n = 1; }
    return [vx / n, vy / n];
  };
  function angleArcs(o, a, b, count, r0) {
    const A = Math.atan2(a[1] - o[1], a[0] - o[0]), B = Math.atan2(b[1] - o[1], b[0] - o[0]);
    let d = B - A;
    while (d <= -Math.PI) d += 2 * Math.PI;
    while (d > Math.PI) d -= 2 * Math.PI;
    let g = '';
    for (let k = 0; k < Math.min(3, Math.max(1, count)); k++) {
      const r = r0 + k * 5;
      const P1 = [o[0] + r * Math.cos(A), o[1] + r * Math.sin(A)];
      const P2 = [o[0] + r * Math.cos(A + d), o[1] + r * Math.sin(A + d)];
      g += `<path d="M ${P1[0].toFixed(1)} ${P1[1].toFixed(1)} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${P2[0].toFixed(1)} ${P2[1].toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
    }
    return g;
  }
  function tickMarks(a, b, count) {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    const ux = dx / n, uy = dy / n, px = -uy, py = ux, L = 5.5;
    let g = '';
    const c = Math.min(3, Math.max(1, count));
    for (let k = 0; k < c; k++) {
      const off = (k - (c - 1) / 2) * 4.5;
      const cx2 = mx + ux * off, cy2 = my + uy * off;
      g += L2(cx2 - px * L, cy2 - py * L, cx2 + px * L, cy2 + py * L);
    }
    return g;
  }
  const L2 = (x1, y1, x2, y2) => L(x1, y1, x2, y2, { w: 1.8 });
  function rightAngleMark(o, a, b, sz) {
    const u = (p) => { const dx = p[0] - o[0], dy = p[1] - o[1], n = Math.hypot(dx, dy) || 1; return [dx / n * sz, dy / n * sz]; };
    const u1 = u(a), u2 = u(b);
    const p1 = [o[0] + u1[0], o[1] + u1[1]], p2 = [o[0] + u2[0], o[1] + u2[1]];
    const p3 = [p1[0] + u2[0], p1[1] + u2[1]];
    return `<polyline points="${[p1, p3, p2].map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
  }

  function awayDir(q, incident, base) {
    const dirs = [];
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; dirs.push([Math.cos(a), Math.sin(a)]); }
    let best = base, bestScore = -Infinity;
    dirs.forEach(d => {

      let perp = 1;
      incident.forEach(u => { perp = Math.min(perp, Math.abs(d[0] * u[1] - d[1] * u[0])); });
      const out = base ? d[0] * base[0] + d[1] * base[1] : 0;
      const score = perp + 0.35 * out;
      if (score > bestScore) { bestScore = score; best = d; }
    });
    return best;
  }

  function placeLabels(labels) {
    const placed = [];
    const boxOf = (l, d) => {
      const fs = l.fs || 14;

      let w = 0;
      for (const ch of l.text) w += (ch.charCodeAt(0) > 0x2000 ? 1 : 0.62) * fs;
      w = Math.max(w, fs * 0.62); const h = fs;
      const cx = l.x + l.ux * d, cy = l.y + l.uy * d;
      return { x: cx - w / 2, y: cy - h / 2, w, h, cx, cy };
    };
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    let out = '';
    labels.forEach(l => {
      const d0 = l.d0 || 15;
      let box = null;
      for (const d of [d0, d0 + 8, d0 + 16, d0 + 24]) {
        box = boxOf(l, d);
        if (!placed.some(q => hit(q, box))) break;
      }
      placed.push(box);
      out += T(box.cx, box.cy + (l.fs || 14) * 0.36, l.text, { fs: l.fs || 14, c: l.c, fw: l.fw });
    });

    placeLabels.boxes = placed;
    placeLabels.bounds = placed.length ? {
      x0: Math.min(...placed.map(b => b.x)), y0: Math.min(...placed.map(b => b.y)),
      x1: Math.max(...placed.map(b => b.x + b.w)), y1: Math.max(...placed.map(b => b.y + b.h)),
    } : null;
    return out;
  }

  function placeClear(labels, ob) {
    const size = (l) => { let w = 0; for (const ch of l.text) w += (ch.charCodeAt(0) > 0x2000 ? 1 : 0.68) * (l.fs || 14); return [w, (l.fs || 14) * 0.76]; };
    const cross = (b, s, m) => {
      const x0 = b.x - m, x1 = b.x + b.w + m, y0 = b.y - m, y1 = b.y + b.h + m, dx = s[2] - s[0], dy = s[3] - s[1];
      let t0 = 0, t1 = 1;
      for (const [p, q] of [[-dx, s[0] - x0], [dx, x1 - s[0]], [-dy, s[1] - y0], [dy, y1 - s[1]]]) {
        if (Math.abs(p) < 1e-9) { if (q < 0) return false; continue; }
        const t = q / p;
        if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
        if (t0 > t1) return false;
      }
      return true;
    };
    const hit = (a, b, m) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;
    const placed = (ob.boxes || []).slice();
    const at = (l, cx, cy) => { const [w, h] = size(l); return { x: cx - w / 2, y: cy - h / 2, w, h, cx, cy }; };
    const dotBox = (d) => ({ x: d[0] - 3.2, y: d[1] - 3.2, w: 6.4, h: 6.4 });
    const bad = (b, m) => {
      let n = 0;
      for (const q of placed) if (hit(q, b, m > 1.5 ? 4 : 1)) n += 6;
      for (const d of ob.dots) if (hit(dotBox(d), b, m > 1 ? 1 : 0)) n += 3;
      for (const s of ob.segs) if (cross(b, s, m)) n += 1;
      return n;
    };
    const candidates = (l) => {
      const out = [], [w, h] = size(l);
      const push = (ax, ay, ux, uy, gap, cost) => {
        const d = gap + Math.abs(ux) * w / 2 + Math.abs(uy) * h / 2;
        out.push({ b: at(l, ax + ux * d, ay + uy * d), cost });
      };
      if (l.kind === 'side') {
        const [a, b] = l.seg, n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / n, ny = (b[0] - a[0]) / n;
        const s0 = nx * l.ux + ny * l.uy >= 0 ? 1 : -1;
        for (const t of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74]) for (const sd of [s0, -s0]) for (const g of [4, 7, 11])
          push(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, nx * sd, ny * sd, g, Math.abs(t - 0.5) * 6 + (sd === s0 ? 0 : 0.8) + g * 0.08);
      } else if (l.kind === 'angle' || l.kind === 'arc') {
        for (let d = l.kind === 'arc' ? 10 : 14; d <= (l.d0 || 15) + 40; d += 3)
          out.push({ b: at(l, l.x + l.ux * d, l.y + l.uy * d), cost: Math.abs(d - (l.d0 || 15)) * 0.05 });
      } else {
        for (let k = 0; k < 24; k++) for (const g of [5, 7, 10, 14, 19, 25]) {
          const t = k * Math.PI / 12, ux = Math.cos(t), uy = Math.sin(t);
          push(l.x, l.y, ux, uy, g, (1 - (ux * l.ux + uy * l.uy)) * 0.8 + g * 0.16);
        }
      }

      if (!l.kind) out.forEach(c => {
        const gapTo = (p) => Math.hypot(Math.max(c.b.x - p[0], 0, p[0] - c.b.x - c.b.w), Math.max(c.b.y - p[1], 0, p[1] - c.b.y - c.b.h));
        const own = gapTo([l.x, l.y]);
        for (const d of ob.dots) if (Math.hypot(d[0] - l.x, d[1] - l.y) > 1 && gapTo(d) < own + 3) c.cost += 4;
      });
      return out;
    };
    let out = '';
    const order = labels.map((l, i) => [l, i]).sort((p, q) => (p[0].late || 0) - (q[0].late || 0) || p[1] - q[1]);
    for (const [l] of order) {
      let box = null;
      for (const d of [l.d0 || 15, (l.d0 || 15) + 8]) { const b = at(l, l.x + l.ux * d, l.y + l.uy * d); if (!bad(b, 1.6)) { box = b; break; } }
      if (!box) {
        let best = Infinity;
        for (const c of candidates(l)) {
          if (c.cost >= best) continue;
          const v = c.cost + bad(c.b, 2) * 3;
          if (v < best) { best = v; box = c.b; }
        }
      }
      placed.push(box);
      out += T(box.cx, box.cy + (l.fs || 14) * 0.36, l.text, { fs: l.fs || 14, c: l.c, fw: l.fw });
    }
    placeLabels.boxes = placed;
    placeLabels.bounds = placed.length ? {
      x0: Math.min(...placed.map(b => b.x)) - 2, y0: Math.min(...placed.map(b => b.y)) - 3,
      x1: Math.max(...placed.map(b => b.x + b.w)) + 2, y1: Math.max(...placed.map(b => b.y + b.h)) + 3,
    } : null;
    return out;
  }

  function growToLabels(W, H, body) {
    const b = placeLabels.bounds;
    if (!b) return wrap(W, H, body);
    const dx = Math.max(0, 3 - b.x0), dy = Math.max(0, 3 - b.y0);
    const W2 = Math.max(W, b.x1 + 3) + dx, H2 = Math.max(H, b.y1 + 3) + dy;
    return wrap(W2, H2, (dx || dy) ? `<g transform="translate(${dx.toFixed(1)},${dy.toFixed(1)})">${body}</g>` : body);
  }

  function polygonGroup(f, opt) {
    const unit = f.unit || 30, gap = f.gap || 90, PAD = 34;
    const shapes = (f.shapes || []).map(sh => {
      const pts = sh.points || [];
      const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const minY = Math.min(...ys), maxY = Math.max(...ys);
      return { sh, pts, minX, maxX, minY, maxY,
        w: (maxX - minX) * unit, h: (maxY - minY) * unit };
    });

    const hasSides = f.shapes.some(s => (s.sides || []).length);
    const capDrop = 24 + (hasSides ? 16 : 0);
    const H = Math.max(...shapes.map(s => s.h)) + PAD * 2 + (f.shapes.some(s => s.caption) ? capDrop + 2 : 0);
    let x0 = PAD, body = '', labels = [], caps = [];
    shapes.forEach(S => {
      const { sh, pts } = S;

      const dropY = f.align === 'bottom' ? Math.max(...shapes.map(s => s.h)) - S.h : 0;
      const P = pts.map(p => [x0 + (p.x - S.minX) * unit, PAD + dropY + (S.maxY - p.y) * unit]);
      const cx = P.reduce((a, p) => a + p[0], 0) / P.length;
      const cy = P.reduce((a, p) => a + p[1], 0) / P.length;

      const rings = sh.outlines || (sh.outline ? [sh.outline] : [pts.map((_, i) => i)]);

      const regions = (sh.polygons || []).map(pg => (pg.points || []).filter(i => P[i]).length >= 3 ? pg : null).filter(Boolean);
      const ringPts = (r) => r.map(i => P[i].join(',')).join(' ');
      if (regions.length) {
        if (sh.fill) rings.forEach(r => { if (r && r.length >= 3) body += `<polygon points="${ringPts(r)}" fill="${sh.fill}" stroke="none"/>`; });
        regions.forEach(pg => {
          const r = pg.points.filter(i => P[i]);
          body += `<polygon points="${r.map(i => P[i].map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${pg.fill || '#dbeafe'}" stroke="none"/>`;
        });
      }
      rings.forEach(r => {
        if (!r || r.length < 3) return;
        body += `<polygon points="${ringPts(r)}" fill="${regions.length ? 'none' : (sh.fill || 'none')}" stroke="${INK}" stroke-width="2.2"/>`;
      });
      const gate = gateOf(sh, opt);
      (sh.segments || []).forEach((g, gi) => {
        if (g.accent && !gate.seg(gi)) return;
        const a = P[g.from], b = P[g.to];
        body += L(a[0], a[1], b[0], b[1], { dash: g.dashed, c: g.accent ? ANS : INK, w: g.dashed ? 1.6 : 2 });
      });

      const sideShown = (() => {
        const best = {};
        (sh.sides || []).forEach((g, gi) => {
          if (g.accent && !gate.side(gi)) return;
          const key = [g.from, g.to].sort((x, y) => x - y).join('-');
          const rank = typeof g.step === 'number' ? g.step : (g.accent ? 0.5 : 0);
          if (!(key in best) || rank >= best[key].rank) best[key] = { gi, rank };
        });
        return new Set(Object.values(best).map(v => v.gi));
      })();

      (sh.sides || []).forEach((g, gi) => {
        if (!sideShown.has(gi)) return;
        const a = P[g.from], b = P[g.to];
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        const dx = mx - cx, dy = my - cy, n = Math.hypot(dx, dy) || 1;
        if (g.ticks) body += tickMarks(a, b, g.ticks);

        const sl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, su = [(b[0] - a[0]) / sl, (b[1] - a[1]) / sl];

        const sd = Array.isArray(g.dir) ? g.dir.map(v => v / (Math.hypot(g.dir[0], g.dir[1]) || 1))
          : Math.abs(dx / n * su[1] - dy / n * su[0]) < 0.2 ? awayDir([mx, my], [su], [dx / n, dy / n]) : [dx / n, dy / n];
        if (g.text) labels.push({ x: mx, y: my, ux: sd[0], uy: sd[1], text: tx(g.text), fs: 13.5,
                      c: g.accent ? ANS : '#3b4a5e', fw: g.accent ? 900 : undefined, d0: g.d0 || 17 });
      });

      const ring0 = rings[0] || pts.map((_, i) => i);

      (sh.angles || []).forEach(g => {
        const o = P[g.at];
        let arms;
        if (Array.isArray(g.toward) && g.toward.length === 2) arms = g.toward.map(j => P[j]);
        else {
          const k = ring0.indexOf(g.at);
          arms = (k >= 0 && ring0.length > 2)
            ? [P[ring0[(k + 1) % ring0.length]], P[ring0[(k - 1 + ring0.length) % ring0.length]]]
            : null;
        }
        let dir, reach;
        if (arms && arms[0] && arms[1]) {
          dir = bisect(o, arms[0], arms[1]);
          reach = Math.min(...arms.map(q => Math.hypot(q[0] - o[0], q[1] - o[1])));
          if (g.mark) body += angleArcs(o, arms[0], arms[1], g.mark, Math.max(13, reach * 0.2));
        } else {
          const dx = cx - o[0], dy = cy - o[1], n = Math.hypot(dx, dy) || 1;
          dir = [dx / n, dy / n]; reach = 60;
        }
        if (!g.text) return;
        const d0 = Math.max(14, reach * 0.38) + (g.mark ? 6 : 0);
        labels.push({ x: o[0], y: o[1], ux: dir[0], uy: dir[1], text: tx(g.text), fs: 13, c: '#3b4a5e', d0 });
      });
      (sh.rightAngles || []).forEach(g => {
        const o = P[g.at], a = P[(g.toward || [])[0]], b = P[(g.toward || [])[1]];
        if (o && a && b) body += rightAngleMark(o, a, b, g.size ? g.size * unit : 14);
      });
      pts.forEach((p, i) => {
        if (!p.label) return;
        const dx = P[i][0] - cx, dy = P[i][1] - cy, n = Math.hypot(dx, dy) || 1;

        const inc = [], seen = new Set();
        rings.concat((sh.segments || []).map(g => [g.from, g.to])).forEach(r => {
          if (!r || r.length < 2) return;
          r.forEach((a, k) => {
            const nb = r.length === 2 ? (k === 0 ? [r[1]] : []) : [r[(k + 1) % r.length]];
            nb.forEach(b => {
              if (a !== i && b !== i) return;
              const j = a === i ? b : a, q = P[j]; if (!q || seen.has(j)) return;
              seen.add(j);
              const ex = q[0] - P[i][0], ey = q[1] - P[i][1], en = Math.hypot(ex, ey) || 1;
              inc.push([ex / en, ey / en]);
            });
          });
        });
        const onLine = inc.length >= 4 && (n < 4 || inc.some(u => dx * u[0] + dy * u[1] > 0 && Math.abs(dx / n * u[1] - dy / n * u[0]) < 0.3));

        const vd = Array.isArray(p.dir) ? p.dir.map(v => v / (Math.hypot(p.dir[0], p.dir[1]) || 1))
          : onLine ? awayDir(P[i], inc, n < 4 ? null : [dx / n, dy / n]) : [dx / n, dy / n];

        labels.push({ x: P[i][0], y: P[i][1], ux: vd[0], uy: vd[1], text: tx(p.label), d0: p.d0 });
      });
      if (sh.caption) caps.push({ x: x0 + S.w / 2, y: PAD + Math.max(...shapes.map(s => s.h)) + capDrop, text: tx(sh.caption) });
      x0 += S.w + gap;
    });
    body += placeLabels(labels);

    const lb = placeLabels.boxes || [];
    caps.forEach(c => {
      let w = 0;
      for (const ch of c.text) w += (ch.charCodeAt(0) > 0x2000 ? 1 : 0.6) * 14;
      let y = c.y;
      const box = () => ({ x: c.x - w / 2, y: y - 14 * 0.72, w, h: 14 });
      const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      for (let k = 0; k < 4 && lb.some(q => hit(q, box())); k++) y += 8;
      body += T(c.x, y, c.text, { fs: 14, c: '#3b4a5e' });
      if (placeLabels.bounds) placeLabels.bounds.y1 = Math.max(placeLabels.bounds.y1, y + 4);
    });
    return growToLabels(x0 - gap + PAD, H, body);
  }

  function gridFigure(f, opt) {
    const u = f.unit || 40, PAD = 30;
    const W = f.cols * u, H = f.rows * u;
    let g = '';
    for (let i = 0; i <= f.cols; i++) g += L(PAD + i * u, PAD, PAD + i * u, PAD + H, { c: GRID, w: 1 });
    for (let j = 0; j <= f.rows; j++) g += L(PAD, PAD + j * u, PAD + W, PAD + j * u, { c: GRID, w: 1 });
    const P = (f.points || []).map(p => [PAD + p.x * u, PAD + (f.rows - p.y) * u]);
    const gate = gateOf(f, opt);
    (f.segments || []).forEach((s, si) => {
      if (s.accent && !gate.seg(si)) return;
      g += L(P[s.from][0], P[s.from][1], P[s.to][0], P[s.to][1],
        { c: s.accent ? ANS : INK, dash: s.dashed, w: s.dashed ? 1.6 : 2.6 });
    });
    (f.points || []).forEach((p, i) => {
      if (p.accent && !gate.pt(i)) return;
      const c = p.accent ? ANS : INK;
      g += `<circle cx="${P[i][0]}" cy="${P[i][1]}" r="4" fill="${c}"/>`;
      if (p.label) g += T(P[i][0] + 13, P[i][1] - 10, tx(p.label), { fs: 15, c });
    });
    return wrap(W + PAD * 2, H + PAD * 2, g);
  }

  function segmentLine(f) {
    const u = f.unit || 34, PAD = 40, W = f.span * u;
    const y = 60;
    let g = L(PAD, y, PAD + W, y, { w: 2.6 });
    (f.points || []).forEach(p => {
      const x = PAD + p.at * u;
      g += L(x, y - 9, x, y + 9, { w: 2.6 }) + T(x, y - 17, tx(p.label), { fs: 15 });
    });
    (f.below || []).forEach(b => {
      const a = PAD + b.from * u, c = PAD + b.to * u;
      g += L(a, y + 26, c, y + 26, { c: AUX, w: 1.8 })
        + L(a, y + 21, a, y + 31, { c: AUX, w: 1.8 })
        + L(c, y + 21, c, y + 31, { c: AUX, w: 1.8 })
        + T((a + c) / 2, y + 47, tx(b.text), { fs: 14, c: '#3b4a5e' });
    });
    let h = y + 62;
    if (f.caption) { g += T(PAD + W / 2, h + 8, tx(f.caption), { fs: 14, c: '#3b4a5e' }); h += 20; }
    return wrap(W + PAD * 2, h, g);
  }

  function numberLine(f, opt) {
    const min = f.min, max = f.max;
    const num = v => typeof v === 'number' && isFinite(v);
    if (!num(min) || !num(max) || !(min < max)) throw new Error('number-line: min/max');
    if ('ranges' in f) throw new Error('number-line: ranges 是預留名稱');
    const arrow = f.arrow || 'right';
    if (!['right', 'both', 'none'].includes(arrow)) throw new Error('number-line: arrow');
    const u = f.unit || 60, PAD = 30;
    if (!(u > 0)) throw new Error('number-line: unit');
    const inR = v => { if (!num(v) || v < min || v > max) throw new Error('number-line: 超出 min～max'); return v; };
    const points = f.points || [], jumps = f.jumps || [];
    const ticks = (f.ticks || []).map(inR), guides = (f.guides || []).map(inR);
    const minor = (f.minor || []).map(m => {
      if (!Array.isArray(m) || m.length !== 3) throw new Error('number-line: minor');
      const [a0, b0, n] = m;
      if (!(inR(a0) < inR(b0)) || !Number.isInteger(n) || n < 2) throw new Error('number-line: minor');
      return m;
    });
    points.forEach(p => {
      inR(p.at);
      if (p.dot === 'open') throw new Error('number-line: dot "open" 是預留名稱');
      if (p.dot !== undefined && typeof p.dot !== 'boolean') throw new Error('number-line: dot');
      if (!p.dot && p.above == null && p.below == null) throw new Error('number-line: 空的點');
      const r = p.row || 0;
      if (!Number.isInteger(r) || r < 0 || (r && p.below == null)) throw new Error('number-line: row');
    });
    jumps.forEach(j => {
      if (inR(j.from) === inR(j.to)) throw new Error('number-line: jumps 起訖相同');
      const lv = j.level == null ? 1 : j.level;
      if (!Number.isInteger(lv) || lv < 1) throw new Error('number-line: level');
    });
    const marks = ticks.slice();
    minor.forEach(([a0, b0, n]) => { for (let i = 0; i <= n; i++) marks.push(a0 + (b0 - a0) * i / n); });

    points.forEach(p => {
      if (!p.dot && !marks.some(m => Math.abs(m - p.at) < 1e-9)) throw new Error('number-line: 字不在刻度上');
    });

    const W = (max - min) * u + PAD * 2;
    const X = v => PAD + (v - min) * u;
    const hasAbove = points.some(p => p.above != null);
    const rows = Math.max(1, ...points.filter(p => p.below != null).map(p => (p.row || 0) + 1));
    const ROW = 34;
    let y, tickHalf, belowBase;
    if (jumps.length) {
      const levels = Math.max(...jumps.map(j => j.level || 1));
      y = 22 + levels * 30 + (hasAbove ? 26 : 0);
      tickHalf = 10; belowBase = y + 27;
    } else {
      y = 44; tickHalf = 11; belowBase = y + 29;
    }
    const aboveBase = jumps.length ? 18 : y - 16;
    const gate = gateOf(f, opt);
    const BLUE = '#0B4F9C', GUIDE = '#9AA3AE';
    let g = '';
    guides.forEach(v => { g += L(X(v), 8, X(v), y, { c: GUIDE, w: 1.5 }); });
    jumps.forEach((j, i) => {
      if (j.accent && !gate.jump(i)) return;
      const jy = y - (j.level || 1) * 30, x1 = X(j.from), x2 = X(j.to), c = j.accent ? ANS : BLUE;
      const dir = x2 > x1 ? 1 : -1, hd = 12;
      g += L(x1, jy, x2 - dir * hd, jy, { c, w: 2.2 })
        + `<polygon points="${x2.toFixed(1)},${jy} ${(x2 - dir * hd).toFixed(1)},${jy - 6} ${(x2 - dir * hd).toFixed(1)},${jy + 6}" fill="${c}"/>`;
      if (j.label != null) g += T((x1 + x2) / 2, jy - 9, tx(j.label), { fs: 17, c });
    });

    const ax0 = arrow === 'none' ? X(min) : (arrow === 'both' ? 10 : 8);
    const ax1 = arrow === 'none' ? X(max) : W - 10;
    g += L(ax0, y, ax1, y, { w: 2.4 });
    const head = (x, dir) => L(x, y, x - dir * 10, y - 6, { w: 2.4 }) + L(x, y, x - dir * 10, y + 6, { w: 2.4 });
    if (arrow !== 'none') g += head(ax1, 1);
    if (arrow === 'both') g += head(ax0, -1);
    const tick = (v, h) => L(X(v), y - h, X(v), y + h, { w: 2.4 });
    ticks.forEach(v => { g += tick(v, tickHalf); });
    minor.forEach(([a0, b0, n]) => { for (let i = 1; i < n; i++) g += tick(a0 + (b0 - a0) * i / n, 6); });
    let bottom = y + tickHalf;
    points.forEach((p, i) => {
      if (p.accent && !gate.pt(i)) return;
      const x = X(p.at), c = p.accent ? ANS : INK;
      if (p.dot) g += `<circle cx="${x.toFixed(1)}" cy="${y}" r="5" fill="${ANS}"/>`;
      if (p.above != null) g += T(x, aboveBase, tx(p.above), { fs: 16, c });
      if (p.below != null) {
        const r = p.row || 0, by = belowBase + r * ROW;
        if (r) g += L(x, y + tickHalf + 3, x, by - 17, { c: GUIDE, w: 1.5 });
        g += T(x, by, tx(p.below), { fs: 18, c });
      }
    });
    if (points.some(p => p.below != null)) bottom = belowBase + (rows - 1) * ROW + 6;
    let h = bottom + 10;
    if (f.caption) { g += T(W / 2, h + 10, tx(f.caption), { fs: 14, c: '#3b4a5e' }); h += 22; }
    return wrap(W, h, g);
  }

  function divisionConstruction(f) {
    const [m, n] = f.ratio || [1, 1], k = m + n, PAD = 40;
    const W = 300, step = 34, ang = -0.55;
    const A = [PAD, 120], B = [PAD + W, 120];
    let g = L(A[0], A[1], B[0], B[1], { w: 2.6 })
      + T(A[0] - 14, A[1] + 6, 'A', { fs: 15 }) + T(B[0] + 14, B[1] + 6, 'B', { fs: 15 });
    const marks = [];
    for (let i = 0; i <= k; i++) {
      const x = A[0] + Math.cos(ang) * step * i, y = A[1] + Math.sin(ang) * step * i;
      marks.push([x, y]);
    }
    g += L(A[0], A[1], marks[k][0], marks[k][1], { c: AUX, w: 1.8 });
    marks.forEach(([x, y], i) => { if (i) g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="${AUX}"/>`; });

    g += L(marks[k][0], marks[k][1], B[0], B[1], { c: AUX, w: 1.8 });
    const dx = B[0] - marks[k][0], dy = B[1] - marks[k][1];
    for (let i = 1; i < k; i++) g += L(marks[i][0], marks[i][1], marks[i][0] + dx, marks[i][1] + dy, { c: AUX, w: 1.4, dash: true });

    const px = A[0] + (B[0] - A[0]) * m / k;
    g += `<circle cx="${px.toFixed(1)}" cy="${A[1]}" r="4.6" fill="${ANS}"/>`
      + T(px, A[1] + 24, `${m}：${n}`, { fs: 14, c: ANS });
    return wrap(W + PAD * 2, 180, g);
  }

  function ratioTable(f, opt) {
    const head = f.header || [], rows = f.rows || [];
    const box = f.box, rules = f.rulesAfter || [];

    const lim = opt && opt.accentStep;
    const blockOf = (i) => rules.filter(r => r < i).length;
    const hidden = (i) => lim !== undefined && blockOf(i) > lim;
    const cell = (v, r, c) => {
      const inBox = box && c === box.col && r >= box.from && r <= box.to;

      return `<td style="padding:5px 10px;text-align:center;font-size:16px;color:${INK};
        ${inBox ? `background:#fdeef2;` : ''}
        ${inBox && r === box.from ? `border-top:2px solid ${ANS};` : ''}
        ${inBox && r === box.to ? `border-bottom:2px solid ${ANS};` : ''}
        ${inBox ? `border-left:2px solid ${ANS};border-right:2px solid ${ANS};` : ''}">${v == null ? '' : esc(tx(v))}</td>`;
    };
    let html = `<table style="margin:0 auto;border-collapse:collapse">
      <tr>${head.map(h => `<th style="padding:4px 10px;font-size:14px;color:#3b4a5e">${esc(tx(h))}</th>`).join('<th></th>')}</tr>`;
    rows.forEach((r, i) => {
      const tds = [];
      r.forEach((v, c) => {
        tds.push(cell(v, i, c));
        if (c < r.length - 1) {

          const both = v != null && r[c + 1] != null;
          tds.push(`<td style="padding:0 2px;font-size:16px;color:${INK}">${both ? '：' : ''}</td>`);
        }
      });
      html += `<tr style="${rules.includes(i) ? `border-bottom:2px solid ${INK};` : ''}${hidden(i) ? 'visibility:hidden;' : ''}">${tds.join('')}</tr>`;
    });
    return `<div style="width:100%;display:flex;justify-content:center">${html}</table></div>`;
  }

  function circleFigure(f, opt) {
    const unit = f.unit || 40, PAD = 34;
    const circles = f.circles || [];

    const pts = (f.points || []).map(p => {
      if (typeof p.on !== 'number') return p;
      const c = circles[p.on] || { x: 0, y: 0, r: 1 };
      const a = (p.at || 0) * Math.PI / 180;
      return Object.assign({}, p, { x: c.x + c.r * Math.cos(a), y: c.y + c.r * Math.sin(a), _on: p.on });
    });

    const arcOnly = circles.map((c, i) =>
      c.outline === false
      && !(f.sectors || []).some(s => s.circle === i)
      && !(f.arcSegments || []).some(s => s.circle === i)
      && (f.arcs || []).some(a => a.circle === i));
    const arcExtent = (c, i) => {
      const pts2 = [];
      (f.arcs || []).filter(a => a.circle === i).forEach(a => {
        const sweep = ((a.to - a.from) % 360 + 360) % 360;
        const angs = [a.from, a.to];
        for (let k = 0; k < 4; k++) {
          const q = k * 90;
          if (((q - a.from) % 360 + 360) % 360 <= sweep) angs.push(q);
        }
        angs.forEach(t => pts2.push([c.x + c.r * Math.cos(t * Math.PI / 180),
                                     c.y + c.r * Math.sin(t * Math.PI / 180)]));
      });
      return pts2;
    };
    const xs = [], ys = [];
    circles.forEach((c, i) => {
      if (arcOnly[i]) { arcExtent(c, i).forEach(q => { xs.push(q[0]); ys.push(q[1]); }); return; }
      xs.push(c.x - c.r, c.x + c.r); ys.push(c.y - c.r, c.y + c.r);
    });
    pts.forEach(p => { xs.push(p.x); ys.push(p.y); });
    if (f.axes) { const sp = f.axes.span || 1; xs.push(-sp, sp); ys.push(-sp, sp); }
    if (!xs.length) return null;
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const hasCaption = circles.some(c => /^[（(]/.test(String(c.label || '')));
    const W = (maxX - minX) * unit + PAD * 2;
    const H = (maxY - minY) * unit + PAD * 2 + (hasCaption ? 22 : 0);
    const sx = (x) => PAD + (x - minX) * unit;
    const sy = (y) => PAD + (maxY - y) * unit;
    const P = pts.map(p => [sx(p.x), sy(p.y)]);
    const onArc = (c, deg) => [sx(c.x + c.r * Math.cos(deg * Math.PI / 180)),
                              sy(c.y + c.r * Math.sin(deg * Math.PI / 180))];
    const norm = (a, b) => ((b - a) % 360 + 360) % 360;
    const arcPath = (c, from, to) => {
      const A = onArc(c, from), B = onArc(c, to), r = c.r * unit;
      return `M ${A[0].toFixed(1)} ${A[1].toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 ${norm(from, to) > 180 ? 1 : 0} 0 ${B[0].toFixed(1)} ${B[1].toFixed(1)}`;
    };
    const cxy = [P.reduce((a, q) => a + q[0], 0) / (P.length || 1),
                 P.reduce((a, q) => a + q[1], 0) / (P.length || 1)];
    const gate = gateOf({ points: pts, segments: f.segments, sides: f.sides }, opt);

    let g = '';

    circles.forEach(c => {
      if (!c.fill) return;
      g += `<circle cx="${sx(c.x).toFixed(1)}" cy="${sy(c.y).toFixed(1)}" r="${(c.r * unit).toFixed(1)}" fill="${c.fill}" stroke="none"/>`;
    });

    (f.sectors || []).forEach(s => {
      const c = circles[s.circle]; if (!c) return;
      const O = [sx(c.x), sy(c.y)];
      g += `<path d="M ${O[0].toFixed(1)} ${O[1].toFixed(1)} L ${arcPath(c, s.from, s.to).slice(2)} Z" fill="${s.fill || '#eef4fb'}" stroke="${INK}" stroke-width="2"/>`;
    });
    (f.arcSegments || []).forEach(s => {
      const c = circles[s.circle]; if (!c) return;
      g += `<path d="${arcPath(c, s.from, s.to)} Z" fill="${s.fill || '#eef4fb'}" stroke="${INK}" stroke-width="2"/>`;
    });
    (f.polygons || []).forEach(g2 => {
      const d = (g2.points || []).map(i => P[i]).filter(Boolean);
      if (d.length < 3) return;
      g += `<polygon points="${d.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${g2.fill || 'none'}" stroke="${INK}" stroke-width="2"/>`;
    });

    circles.forEach(c => {
      if (c.outline === false) return;
      g += `<circle cx="${sx(c.x).toFixed(1)}" cy="${sy(c.y).toFixed(1)}" r="${(c.r * unit).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    });

    if (f.axes) {
      const x0 = sx(minX), x1 = sx(maxX), y0 = sy(minY), y1 = sy(maxY), ox = sx(0), oy = sy(0);
      g += L(x0, oy, x1, oy, { c: AUX, w: 1.6 }) + L(ox, y0, ox, y1, { c: AUX, w: 1.6 });
      if (f.axes.xLabel) g += T(x1 - 4, oy - 8, tx(f.axes.xLabel), { fs: 13, c: AUX, anchor: 'end' });
      if (f.axes.yLabel) g += T(ox + 12, y1 + 14, tx(f.axes.yLabel), { fs: 13, c: AUX, anchor: 'start' });
    }

    (f.lines || []).forEach(ln => {
      const a = pts[ln.from], b = pts[ln.to]; if (!a || !b) return;
      const dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy) || 1, e = (ln.extend || 1);
      g += L(sx(a.x - dx / n * e), sy(a.y - dy / n * e), sx(b.x + dx / n * e), sy(b.y + dy / n * e), { w: 2 });
    });

    (f.segments || []).forEach((sg, i) => {
      if (sg.accent && !gate.seg(i)) return;
      const a = P[sg.from], b = P[sg.to]; if (!a || !b) return;
      g += L(a[0], a[1], b[0], b[1], { dash: sg.dashed, c: sg.accent ? ANS : INK, w: sg.dashed ? 1.6 : 2 });
    });

    (f.arcs || []).forEach(a => {
      const c = circles[a.circle]; if (!c) return;
      g += `<path d="${arcPath(c, a.from, a.to)}" fill="none" stroke="${INK}" stroke-width="2.4"/>`;
    });

    (f.rightAngles || []).forEach(ra => {
      const o = P[ra.at], a = P[(ra.toward || [])[0]], b = P[(ra.toward || [])[1]];
      if (o && a && b) g += rightAngleMark(o, a, b, ra.size ? ra.size * unit : 14);
    });
    const labels = [];

    const used = new Set();
    [].concat(f.segments || [], f.lines || [], f.sides || []).forEach(t => { used.add(t.from); used.add(t.to); });
    (f.polygons || []).forEach(t => (t.points || []).forEach(k => used.add(k)));
    [].concat(f.angles || [], f.rightAngles || []).forEach(t => { used.add(t.at); (t.toward || []).forEach(k => used.add(k)); });
    const textOnly = (i) => !!pts[i].label && !/^\$?[A-Z]/.test(pts[i].label) && !used.has(i);

    const ob = { segs: [], dots: P.filter((q, i) => !textOnly(i)).concat(circles.filter(c => c.label && !/^[（(]/.test(String(c.label))).map(c => [sx(c.x), sy(c.y)])), boxes: [] };
    const obLine = (a, b) => { if (a && b) ob.segs.push([a[0], a[1], b[0], b[1]]); };
    const obArc = (c, from, sweep) => {
      const n = Math.max(2, Math.ceil(sweep / 4));
      for (let k = 0; k < n; k++) obLine(onArc(c, from + sweep * k / n), onArc(c, from + sweep * (k + 1) / n));
    };
    circles.forEach(c => { if (c.outline !== false) obArc(c, 0, 360); });
    (f.sectors || []).forEach(t => { const c = circles[t.circle]; if (!c) return;
      obArc(c, t.from, norm(t.from, t.to)); [t.from, t.to].forEach(d => obLine([sx(c.x), sy(c.y)], onArc(c, d))); });
    (f.arcSegments || []).forEach(t => { const c = circles[t.circle]; if (!c) return;
      obArc(c, t.from, norm(t.from, t.to)); obLine(onArc(c, t.from), onArc(c, t.to)); });
    (f.arcs || []).forEach(t => { const c = circles[t.circle]; if (c) obArc(c, t.from, norm(t.from, t.to)); });
    (f.polygons || []).forEach(t => { const d = (t.points || []).map(k => P[k]).filter(Boolean); if (d.length > 2) d.forEach((q, k) => obLine(q, d[(k + 1) % d.length])); });
    (f.segments || []).forEach(t => obLine(P[t.from], P[t.to]));
    (f.lines || []).forEach(t => { const a = pts[t.from], b = pts[t.to]; if (!a || !b) return;
      const dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy) || 1, e = t.extend || 1;
      obLine([sx(a.x - dx / n * e), sy(a.y - dy / n * e)], [sx(b.x + dx / n * e), sy(b.y + dy / n * e)]); });
    if (f.axes) {
      obLine([sx(minX), sy(0)], [sx(maxX), sy(0)]); obLine([sx(0), sy(minY)], [sx(0), sy(maxY)]);
      if (f.axes.xLabel) ob.boxes.push({ x: sx(maxX) - 16, y: sy(0) - 18, w: 12, h: 11 });
      if (f.axes.yLabel) ob.boxes.push({ x: sx(0) + 11, y: sy(maxY) + 4, w: 12, h: 11 });
    }
    (f.rightAngles || []).forEach(ra => {
      const o = P[ra.at], a = P[(ra.toward || [])[0]], b = P[(ra.toward || [])[1]]; if (!o || !a || !b) return;
      const z = ra.size ? ra.size * unit : 14, u = (p) => { const n = Math.hypot(p[0] - o[0], p[1] - o[1]) || 1; return [(p[0] - o[0]) / n * z, (p[1] - o[1]) / n * z]; };
      const u1 = u(a), u2 = u(b), p3 = [o[0] + u1[0] + u2[0], o[1] + u1[1] + u2[1]];
      obLine([o[0] + u1[0], o[1] + u1[1]], p3); obLine(p3, [o[0] + u2[0], o[1] + u2[1]]);
    });
    (f.angles || []).forEach(an => {
      const o = P[an.at], a = P[(an.toward || [])[0]], b = P[(an.toward || [])[1]]; if (!an.mark || !o || !a || !b) return;
      const reach = Math.min(Math.hypot(a[0] - o[0], a[1] - o[1]), Math.hypot(b[0] - o[0], b[1] - o[1]));
      const A = Math.atan2(a[1] - o[1], a[0] - o[0]); let d = Math.atan2(b[1] - o[1], b[0] - o[0]) - A;
      while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
      for (let m = 0; m < Math.min(3, an.mark); m++) { const r = Math.max(13, reach * 0.2) + m * 5, q = (t) => [o[0] + r * Math.cos(A + d * t), o[1] + r * Math.sin(A + d * t)];
        for (let k = 0; k < 6; k++) obLine(q(k / 6), q((k + 1) / 6)); }
    });
    const late = (e) => e.accent ? 1 + (e.step || 0) : 0;

    (f.angles || []).forEach(an => {
      const o = P[an.at], a = P[(an.toward || [])[0]], b = P[(an.toward || [])[1]];
      if (!o || !a || !b) return;
      const reach = Math.min(Math.hypot(a[0] - o[0], a[1] - o[1]), Math.hypot(b[0] - o[0], b[1] - o[1]));
      if (an.mark) g += angleArcs(o, a, b, an.mark, Math.max(13, reach * 0.2));
      if (an.text) {
        const dir = bisect(o, a, b);
        labels.push({ x: o[0], y: o[1], ux: dir[0], uy: dir[1], text: tx(an.text),
                      fs: 13, c: '#3b4a5e', d0: Math.max(14, reach * 0.38) + (an.mark ? 6 : 0), kind: 'angle' });
      }
    });

    const tickDone = new Set();
    (f.sides || []).forEach(sd => {
      if (!sd.ticks) return;
      const key = [sd.from, sd.to].sort((x, y) => x - y).join('-');
      if (tickDone.has(key)) return;
      tickDone.add(key);
      const a = P[sd.from], b = P[sd.to];
      if (a && b) g += tickMarks(a, b, sd.ticks);
    });

    const sideShown = (() => {
      const best = {};
      (f.sides || []).forEach((sd, i) => {
        if (sd.accent && !gate.side(i)) return;
        const key = [sd.from, sd.to].sort((x, y) => x - y).join('-');
        const rank = typeof sd.step === 'number' ? sd.step : (sd.accent ? 0.5 : 0);
        if (!(key in best) || rank >= best[key].rank) best[key] = { i, rank };
      });
      return new Set(Object.values(best).map(v => v.i));
    })();
    (f.sides || []).forEach((sd, i) => {
      if (!sideShown.has(i)) return;
      const a = P[sd.from], b = P[sd.to]; if (!a || !b) return;

      const pa = pts[sd.from], pb = pts[sd.to];
      const joined = (f.segments || []).some(g =>
        (g.from === sd.from && g.to === sd.to) || (g.from === sd.to && g.to === sd.from));
      const onSame = (!joined && pa && pb) ? circles.findIndex(c => {
        const da = Math.hypot(pa.x - c.x, pa.y - c.y), db = Math.hypot(pb.x - c.x, pb.y - c.y);
        return Math.abs(da - c.r) < c.r * 0.02 && Math.abs(db - c.r) < c.r * 0.02;
      }) : -1;
      if (onSame >= 0) {
        const c = circles[onSame];
        const ang = (p) => Math.atan2(p.y - c.y, p.x - c.x) * 180 / Math.PI;
        const a1 = ang(pa), a2 = ang(pb);
        const mid = a1 + (((a2 - a1) % 360 + 540) % 360 - 180) / 2;
        const rad = mid * Math.PI / 180;
        const q = [sx(c.x + c.r * Math.cos(rad)), sy(c.y + c.r * Math.sin(rad))];
        labels.push({ x: q[0], y: q[1], ux: Math.cos(rad), uy: -Math.sin(rad), text: tx(sd.text),
                      fs: 13.5, c: sd.accent ? ANS : '#3b4a5e', fw: sd.accent ? 900 : undefined, d0: 17, kind: 'arc', late: late(sd) });
        return;
      }
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      let dx = mx - cxy[0], dy = my - cxy[1], n = Math.hypot(dx, dy);
      if (n < 1) { dx = -(b[1] - a[1]); dy = b[0] - a[0]; n = Math.hypot(dx, dy) || 1; }

      const sl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const d = awayDir([mx, my], [[(b[0] - a[0]) / sl, (b[1] - a[1]) / sl]], [dx / n, dy / n]);
      labels.push({ x: mx, y: my, ux: d[0], uy: d[1], text: tx(sd.text),
                    fs: 13.5, c: sd.accent ? ANS : '#3b4a5e', fw: sd.accent ? 900 : undefined, d0: 15, kind: 'side', seg: [a, b], late: late(sd) });
    });

    const incidentOf = (i) => {
      const out = [];
      const add = (a, b) => {
        if (a !== i && b !== i) return;
        const j = a === i ? b : a, u = P[j]; if (!u) return;
        const dx = u[0] - P[i][0], dy = u[1] - P[i][1], n = Math.hypot(dx, dy) || 1;
        out.push([dx / n, dy / n]);
      };
      (f.segments || []).forEach(sg => add(sg.from, sg.to));
      (f.lines || []).forEach(ln => add(ln.from, ln.to));
      (f.polygons || []).forEach(pg => {
        const ps = pg.points || [];
        ps.forEach((a, k) => add(a, ps[(k + 1) % ps.length]));
      });
      return out;
    };
    pts.forEach((p, i) => {
      if (p.accent && !gate.pt(i)) return;
      const q = P[i];
      if (!textOnly(i)) g += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.2" fill="${p.accent ? ANS : INK}"/>`;
      if (!p.label) return;
      let dx, dy;
      if (typeof p._on === 'number') { const c = circles[p._on]; dx = q[0] - sx(c.x); dy = q[1] - sy(c.y); }
      else { dx = q[0] - cxy[0]; dy = q[1] - cxy[1]; }
      if (textOnly(i) && /[\u4e00-\u9fff]/.test(p.label)) { dx = 0; dy = 1; }
      let n = Math.hypot(dx, dy);
      if (n < 4) { dx = -1; dy = 1; n = Math.SQRT2; }
      const d = awayDir(q, incidentOf(i), [dx / n, dy / n]);
      labels.push({ x: q[0], y: q[1], ux: d[0], uy: d[1], text: tx(p.label),
                    fs: 14, c: p.accent ? ANS : INK, d0: 16, late: late(p) });
    });

    const isCaption = (t) => /^[（(]/.test(String(t));
    const capY = H - PAD * 0.45;
    circles.forEach(c => {
      if (!c.label) return;
      const q = [sx(c.x), sy(c.y)];
      if (isCaption(c.label)) {
        g += T(q[0], capY, tx(c.label), { fs: 14, c: '#3b4a5e' });
        ob.boxes.push({ x: q[0] - 20, y: capY - 11, w: 40, h: 12 });
        return;
      }
      g += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.2" fill="${INK}"/>`;
      let dx = q[0] - cxy[0], dy = q[1] - cxy[1], n = Math.hypot(dx, dy);
      if (n < 1) { dx = -1; dy = 1; n = Math.SQRT2; }
      labels.push({ x: q[0], y: q[1], ux: dx / n, uy: dy / n, text: tx(c.label), fs: 14, c: INK, d0: 16 });
    });
    g += placeClear(labels, ob);
    return growToLabels(W, H, g);
  }

  const CG_POS = { above: [0, -1], below: [0, 1], left: [-1, 0], right: [1, 0],
    'above-left': [-1, -1], 'above-right': [1, -1], 'below-left': [-1, 1], 'below-right': [1, 1] };
  const CG_COL = { blue: '#1565C0', purple: '#7B1FA2' };
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const cgWidth = (t, fs) => { let w = 0; for (const ch of t) w += (ch.charCodeAt(0) > 0x2000 && !/[⁰-₉−]/.test(ch) ? 1 : 0.6) * fs; return w; };
  const cgMinus = (t) => t.replace(/-/g, '−');

  function cgRich(src, fs) {
    const ffs = fs * 0.82, parts = [];
    let frac = false, w = 0;
    String(src).replace(/\$/g, '').split(/(\\frac\{[^{}]+\}\{[^{}]+\})/).filter(Boolean).forEach(p => {
      const m = /^\\frac\{([^{}]+)\}\{([^{}]+)\}$/.exec(p);
      if (m) {
        const n = cgMinus(tx(m[1])), d = cgMinus(tx(m[2])), pw = Math.max(cgWidth(n, ffs), cgWidth(d, ffs)) + 5;
        parts.push({ n, d, w: pw }); w += pw; frac = true;
      } else { const t = cgMinus(tx(p)), pw = cgWidth(t, fs); parts.push({ t, w: pw }); w += pw; }
    });
    return { parts, w, h: fs * (frac ? 2.05 : 1.05), fs, ffs };
  }
  function cgDraw(r, cx, cy, col) {
    let x = cx - r.w / 2, g = '';
    r.parts.forEach(p => {
      const mx = x + p.w / 2;
      if (p.t !== undefined) g += T(mx, cy + r.fs * 0.36, p.t, { fs: r.fs, c: col });
      else g += T(mx, cy - 3.5, p.n, { fs: r.ffs, c: col }) + T(mx, cy + r.ffs * 0.72 + 3.5, p.d, { fs: r.ffs, c: col })
        + L(x + 1.5, cy, x + p.w - 1.5, cy, { c: col, w: 1.5 });
      x += p.w;
    });
    return g;
  }
  const cgNum = (v) => {
    const m = typeof v === 'string' ? /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(v) : null;
    const n = m ? m[1] / m[2] : v;
    if (typeof n !== 'number' || !isFinite(n)) throw new Error('coordinate-graph：不是數字 ' + v);
    return n;
  };

  const cgAccents = (f) => [].concat(f.parabolas || [], f.lines || [], f.points || [], f.segments || []).filter(e => e.accent);
  function cgLayout(f, opt, scale, FS) {
    const [x0, x1] = f.x, [y0, y1] = f.y;
    if (!(x0 < x1 && y0 < y1 && x0 <= 0 && x1 >= 0 && y0 <= 0 && y1 >= 0)) throw new Error('coordinate-graph：視窗要包含原點');
    const ux = (f.unit || 24) * scale, uy = (f.yUnit || f.unit || 24) * scale;
    const AR = 10, X = (x) => (x - x0) * ux, Y = (y) => (y1 - y) * uy;
    const acc = cgAccents(f), lim = opt.accentStep;
    const on = (e) => !e.accent || lim === undefined || (typeof e.step === 'number' ? e.step <= lim : acc.indexOf(e) < lim);
    const ink = (e) => {
      if (e.color !== undefined && !own(CG_COL, e.color)) throw new Error('coordinate-graph：不認得的顏色 ' + e.color);
      return e.accent ? ANS : CG_COL[e.color] || INK;
    };
    const labels = [];
    const label = (src, ax, ay, pos, col, fs) => {
      if (!src) return;
      if (!own(CG_POS, pos)) throw new Error('coordinate-graph：不認得的方向 ' + pos);
      const [hx, vy] = CG_POS[pos], r = cgRich(src, fs || FS), gap = hx && vy ? 4 : 7;
      labels.push({ r, col, x: ax + hx * (gap + r.w / 2), y: ay + vy * (gap + r.h / 2) });
    };
    let g = '';
    if (f.grid) {
      for (let k = Math.ceil(x0 / f.grid); k * f.grid <= x1 + 1e-9; k++) g += L(X(k * f.grid), Y(y0), X(k * f.grid), Y(y1), { c: '#c9d2df', w: 1 });
      for (let k = Math.ceil(y0 / f.grid); k * f.grid <= y1 + 1e-9; k++) g += L(X(x0), Y(k * f.grid), X(x1), Y(k * f.grid), { c: '#c9d2df', w: 1 });
    }
    g += L(X(x0), Y(0), X(x1), Y(0), { w: 1.8 }) + L(X(0), Y(y0), X(0), Y(y1), { w: 1.8 });
    const tri = (p) => `<polygon points="${p.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${INK}"/>`;
    g += tri([[X(x1), Y(0) - 4.5], [X(x1) + AR, Y(0)], [X(x1), Y(0) + 4.5]]) + tri([[X(0) - 4.5, Y(y1)], [X(0), Y(y1) - AR], [X(0) + 4.5, Y(y1)]]);
    const ax = Object.assign({ x: '$x$', y: '$y$', origin: '$O$' }, f.axes || {});
    label(ax.x, X(x1) + AR - 3, Y(0), 'right', INK);
    label(ax.y, X(0), Y(y1) - AR + 3, 'above', INK);
    label(ax.origin, X(0), Y(0), 'below-left', INK);
    const tk = f.ticks || {};
    (tk.x || []).forEach(v => { g += L(X(v), Y(0) - 4, X(v), Y(0) + 4); label(String(v), X(v), Y(0), 'below', INK, FS * 0.86); });
    (tk.y || []).forEach(v => { g += L(X(0) - 4, Y(v), X(0) + 4, Y(v)); label(String(v), X(0), Y(v), 'left', INK, FS * 0.86); });
    (f.parabolas || []).forEach(p => {
      const a = cgNum(p.a);
      if (!a) throw new Error('coordinate-graph：a 不能是 0');
      const gen = p.b !== undefined || p.c !== undefined;
      const b = gen ? cgNum(p.b || 0) : -2 * a * cgNum(p.h || 0);
      const c = gen ? cgNum(p.c || 0) : a * cgNum(p.h || 0) ** 2 + cgNum(p.k || 0);
      const F = (x) => a * x * x + b * x + c;

      const cuts = [x0, x1];
      [y0, y1].forEach(y => {
        const D = b * b - 4 * a * (c - y);
        if (D > 0) [-1, 1].forEach(s => { const r = (-b + s * Math.sqrt(D)) / (2 * a); if (r > x0 && r < x1) cuts.push(r); });
      });
      cuts.sort((m, n) => m - n);
      const spans = [];
      for (let k = 0; k + 1 < cuts.length; k++) {
        const [l, h] = [cuts[k], cuts[k + 1]], m = F((l + h) / 2);
        if (h - l > 1e-9 && m >= y0 && m <= y1) spans.push([l, h]);
      }
      if (!spans.length) throw new Error('coordinate-graph：曲線整條在視窗外');
      if (!on(p)) return;
      spans.forEach(([l, h]) => {
        g += `<path d="M ${X(l).toFixed(2)} ${Y(F(l)).toFixed(2)} Q ${X((l + h) / 2).toFixed(2)} ${Y(F(l) + (2 * a * l + b) * (h - l) / 2).toFixed(2)} ${X(h).toFixed(2)} ${Y(F(h)).toFixed(2)}" fill="none" stroke="${ink(p)}" stroke-width="2.6"${p.dashed ? ' stroke-dasharray="6 5"' : ''}/>`;
      });
      if (p.label) { const lx = p.labelAt !== undefined ? p.labelAt : spans[spans.length - 1][1]; label(p.label, X(lx), Y(F(lx)), p.labelPos || 'right', ink(p)); }
    });
    (f.lines || []).forEach(l => {
      if (!on(l)) return;
      const flat = l.y !== undefined;
      g += flat ? L(X(x0), Y(l.y), X(x1), Y(l.y), { c: ink(l), w: 1.8, dash: l.dashed }) : L(X(l.x), Y(y0), X(l.x), Y(y1), { c: ink(l), w: 1.8, dash: l.dashed });
      if (l.label) label(l.label, flat ? X(x1) : X(l.x), flat ? Y(l.y) : Y(y1), l.labelPos || (flat ? 'right' : 'above'), ink(l));
    });
    const P = f.points || [];
    (f.segments || []).forEach(s => { if (on(s)) g += L(X(P[s.from].x), Y(P[s.from].y), X(P[s.to].x), Y(P[s.to].y), { c: ink(s), dash: s.dashed }); });
    P.forEach(p => {
      if (!on(p)) return;
      if (p.dot) g += `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="4" fill="${ink(p)}"/>`;
      if (p.label) label(p.label, X(p.x), Y(p.y), p.pos || 'above-right', ink(p));
    });
    const PAD = 4, ex = labels.map(l => [l.x - l.r.w / 2, l.y - l.r.h / 2, l.x + l.r.w / 2, l.y + l.r.h / 2]);
    const L0 = Math.min(0, ...ex.map(e => e[0])) - PAD, T0 = Math.min(-AR, ...ex.map(e => e[1])) - PAD;
    const R0 = Math.max(X(x1) + AR, ...ex.map(e => e[2])) + PAD, B0 = Math.max(Y(y0), ...ex.map(e => e[3])) + PAD;

    const draw = (dx, dy) => `<g transform="translate(${(dx - L0).toFixed(1)},${(dy - T0).toFixed(1)})">${g}</g>`
      + labels.map(l => cgDraw(l.r, l.x + dx - L0, l.y + dy - T0, l.col)).join('');
    return { w: R0 - L0, h: B0 - T0, draw, boxes: ex.map(e => [e[0] - L0, e[1] - T0, e[2] - L0, e[3] - T0]) };
  }

  function cgFit(figs, opt, FS, bw, bh) {
    let lo = 0.05, hi = 20;
    for (let k = 0; k < 26; k++) {
      const m = (lo + hi) / 2;
      if (figs.every(f => { const r = cgLayout(f, opt, m, FS); return r.w <= bw && r.h <= bh; })) lo = m; else hi = m;
    }
    return figs.map(f => cgLayout(f, opt, lo, FS));
  }
  function coordinateGraph(f, opt) {
    const [r] = cgFit([f], opt, 15, 330, 350);

    const TOP = r.boxes.some(b => b[1] < 26 && b[2] > r.w * 0.62) ? 40 : 0;
    let h = r.h + TOP, body = r.draw(0, TOP);
    if (f.caption) { body += T(r.w / 2, h + 18, tx(f.caption), { fs: 14, c: '#3b4a5e' }); h += 26; }
    return wrap(r.w, h, body);
  }

  function optionGrid(f, opt) {
    const CW = 190, CH = 218, HEAD = 22, TOP = 24, items = f.items || [];
    const rs = cgFit(items.map(i => i.figure), opt, 14, CW - 8, CH - HEAD - 6);
    const cols = Math.min(2, items.length), rows = Math.ceil(items.length / cols);
    let g = '';
    items.forEach((it, i) => {
      const x = (i % cols) * CW, y = TOP + Math.floor(i / cols) * CH;
      g += `<rect x="${x + 2}" y="${y + 2}" width="${CW - 4}" height="${CH - 4}" rx="8" fill="none" stroke="#dce3ee" stroke-width="1.4"/>`
        + T(x + 24, y + 20, tx(it.label), { fs: 16 }) + rs[i].draw(x + (CW - rs[i].w) / 2, y + HEAD + (CH - HEAD - rs[i].h) / 2);
    });
    return wrap(cols * CW, TOP + rows * CH, g);
  }

  const TYPES = {
    'polygon-group': polygonGroup,
    'grid-figure': gridFigure,
    'segment-line': segmentLine,
    'division-construction': divisionConstruction,
    'ratio-table': ratioTable,
    'circle-figure': circleFigure,
    'number-line': numberLine,
    'coordinate-graph': coordinateGraph,
    'option-grid': optionGrid,
  };

  function render(fig, opt) {
    opt = opt || {};
    if (!fig || typeof fig === 'string') return null;
    const fn = TYPES[fig.type];
    if (!fn) return null;

    const step = opt.accentStep !== undefined ? opt.accentStep
               : (opt.showAccent === false ? 0 : undefined);
    try { return fn(fig, { accentStep: step }); }
    catch (e) { return null; }
  }
  return { render, accentCount, tx, types: Object.keys(TYPES) };
})();
