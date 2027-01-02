window.DECK = window.DECK || [];
(function () {
  const C = '#92400e';

  const RED = '#be123c', GRN = '#065f46', BLU = '#1e40af', VIO = '#6d28d9', AMB = '#92400e';
  const INK = '#0b1220', GREY = '#475569', LINE = '#94a3b8', XO_BAD = '#e0849b', XO_GOOD = '#5fb28e';

  function svg(vb, inner) {
    return `<div style="width:100%;text-align:center"><svg viewBox="${vb}" style="max-width:100%">${inner}</svg></div>`;
  }

  const TX = (x, y, s, o = {}) =>
    `<text x="${x}" y="${y}" ${o.anchor ? `text-anchor="${o.anchor}"` : ''} font-size="${o.fs || 15}" font-weight="${o.fw || 800}" fill="${o.c || INK}"${o.op !== undefined ? ` opacity="${o.op}"` : ''}>${s}</text>`;

  const BOX = (x, y, w, h, o = {}) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 12}" fill="${o.fill || '#fff'}" stroke="${o.stroke || LINE}" stroke-width="${o.sw || 1.8}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op !== undefined ? ` opacity="${o.op}"` : ''}/>`;

  const SQFRAME = (x, y, w, h, col, sw) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="0" fill="none" stroke="${col}" stroke-width="${sw || 2.2}"/>`;

  function xoRows(rows) {
    return `<div class="xo-wrap" style="width:97%;margin:0 auto;display:flex;flex-direction:column;gap:10px">` +
      rows.map(r => `<div class="xo-row" style="display:flex;gap:8px;align-items:stretch">
        <div class="xo-cell" style="flex:1;background:#fdeef2;border:1.5px solid ${XO_BAD};border-radius:12px;padding:9px 12px">
          <div class="xo-tag" style="font-size:11.5px;font-weight:900;color:${RED};margin-bottom:4px">✗ ${r.tag || '常見錯誤'}</div>
          <div class="xo-body" style="font-size:13.5px;color:${INK};line-height:1.7;overflow-wrap:anywhere">${r.bad}</div></div>
        <div class="xo-cell" style="flex:1;background:#eef7f2;border:1.5px solid ${XO_GOOD};border-radius:12px;padding:9px 12px">
          <div class="xo-tag" style="font-size:11.5px;font-weight:900;color:${GRN};margin-bottom:4px">✓ 正確</div>
          <div class="xo-body" style="font-size:13.5px;color:${INK};line-height:1.7;overflow-wrap:anywhere">${r.good}</div></div>
      </div>`).join('') + `</div>`;
  }

  const RT = (n) => `<tspan class="radsign">√</tspan><tspan class="rad">${n}</tspan>`;
  const radBars = (h) => {
    if (typeof document === 'undefined') return;
    h.querySelectorAll('svg').forEach(sv => {
      sv.querySelectorAll('.radmark').forEach(l => l.remove());
      sv.querySelectorAll('tspan.rad').forEach(t => {
        const sign = t.previousElementSibling;
        if (!sign || !sign.classList.contains('radsign') || !t.getBBox) return;
        let b, sb;
        try { b = t.getBBox(); sb = sign.getBBox(); } catch (e) { return; }
        if (!b || !b.width || !sb || !sb.width) return;
        const cs = getComputedStyle(t.parentNode);
        const fill = cs.fill || INK;
        const fs = parseFloat(cs.fontSize) || 16;
        const baseY = parseFloat(t.parentNode.getAttribute('y')) || (b.y + b.height * 0.8);
        sign.setAttribute('fill', 'transparent');
        const top = baseY - fs * (/²/.test(t.textContent) ? 1.0 : 0.80);
        const x0 = sb.x + sb.width * 0.10;
        const x1 = sb.x + sb.width * 0.42;
        const x2 = sb.x + sb.width * 0.86;
        const x3 = b.x + b.width + fs * 0.06;
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        p.setAttribute('class', 'radmark');
        p.setAttribute('points',
          `${x0},${baseY - fs * 0.40} ${x1},${baseY - fs * 0.03} ${x2},${top} ${x3},${top}`);
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', fill);
        p.setAttribute('stroke-width', Math.max(1.6, fs * 0.085));
        p.setAttribute('stroke-linecap', 'round');
        p.setAttribute('stroke-linejoin', 'round');
        t.parentNode.parentNode.appendChild(p);
      });
    });
  };

  window.FIGURES_LOCAL = window.FIGURES_LOCAL || {};
  window.FIGURES_LOCAL['hexagon-two-rects-two-triangles'] = (() => {
    const T = (x, y, t, fs) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="#17212B">${t}</text>`;
    let g = `<path d="M42,176.35 L6,140.35 L140.35,6 L212.35,6 L346.7,140.35 L310.7,176.35 Z" fill="#FFFFFF" stroke="#17212B" stroke-width="2.6" stroke-linejoin="round"/>`
      + `<path d="M140.35,6 L310.7,176.35 M212.35,6 L42,176.35 M42,176.35 L310.7,176.35" fill="none" stroke="#17212B" stroke-width="2.2"/>`;
    g += T(91, 102, '甲', 30) + T(261, 102, '乙', 30) + T(176.35, 146, '丙', 30) + T(176.35, 34, '丁', 24);
    return `<svg viewBox="-8 -8 368.7 198.35" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;height:100%" font-family="'Noto Sans TC','PingFang TC',sans-serif">${g}</svg>`;
  })();

  Object.assign(window.FIGURES_LOCAL, (() => {
    const T = (x, y, t, a = 'middle', i = 1) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="28" font-weight="700" ${i ? 'font-style="italic" ' : ''}fill="#17212B">${t}</text>`;
    const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="#17212B" stroke-width="2.4"/>`;
    const W = (vb, g) => `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;height:100%" font-family="'Noto Sans TC','PingFang TC',sans-serif">${g}</svg>`;
    return {
      'lawn-edge-roads-15': W('-92 -58 368 336', R(0, 0, 240, 240, '#FFFFFF') + R(0, 0, 178, 178, '#CFE6F5')
        + T(-46, 116, '15', 'middle', 0) + T(-46, 148, '公尺', 'middle', 0) + T(209, 268, 'x') + T(258, 218, 'x')),
      'square-rect-abfe-8': W('-32 -84 324 230', R(0, 0, 110, 110, '#EAF3FB') + R(110, 0, 150, 110, '#FFFFFF')
        + T(-12, -10, 'A') + T(110, -10, 'D') + T(272, -10, 'E') + T(-12, 138, 'B') + T(110, 138, 'C') + T(272, 138, 'F') + T(190, 138, '8', 'middle', 0)),
      'lawn-two-roads-8-6': W('-40 -88 388 312', R(0, 0, 250, 188, '#CFE6F5') + R(75, 0, 44, 188, '#FFFFFF') + R(0, 79, 250, 22, '#FFFFFF')
        + '<path d="M76.2,80.2 H117.8 V99.8 H76.2 Z" fill="#FFFFFF"/>'
        + T(125, -12, '8 公尺', 'middle', 0) + T(258, 104, '6 公尺', 'start', 0) + T(-20, 82, 'C') + T(-20, 116, 'D') + T(72, 216, 'A') + T(122, 216, 'B'))
    };
  })());

  Object.assign(window.FIGURES_LOCAL, (() => {
    const K = '#17212B';
    const T = (x, y, t, a = 'middle', i = 0, fs = 28) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${fs}" font-weight="700" ${i ? 'font-style="italic" ' : ''}fill="${K}">${t}</text>`;
    const R = (x, y, w, h, f, sw = 2.4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${K}" stroke-width="${sw}"/>`;

    const D = (x1, y1, x2, y2) => { const v = x1 === x2; const e = (x, y) => v ? `M${x - 6},${y} H${x + 6}` : `M${x},${y - 6} V${y + 6}`;
      return `<path d="M${x1},${y1} L${x2},${y2} ${e(x1, y1)} ${e(x2, y2)}" fill="none" stroke="#64748b" stroke-width="2"/>`; };
    const W = (vb, g) => `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;height:100%" font-family="'Noto Sans TC','PingFang TC',sans-serif">${g}</svg>`;
    return {

      'farmland-cross-40-25': W('-14 -92 352 282', R(0, 0, 280, 175, '#DDEFD5') + R(142, 0, 30, 175, '#FFFFFF') + R(0, 76, 280, 30, '#FFFFFF')
        + '<path d="M143.2,77.2 H170.8 V104.8 H143.2 Z" fill="#FFFFFF"/>' + D(0, -14, 280, -14) + T(140, -24, '40') + D(294, 0, 294, 175) + T(304, 98, '25', 'start')),

      'concentric-rings-2': W('-8 -66 246 304', `<circle cx="115" cy="115" r="115" fill="#EAF3FB" stroke="${K}" stroke-width="2.4"/><circle cx="115" cy="115" r="80" fill="#FFFFFF" stroke="${K}" stroke-width="2.4"/>`
        + D(196, 115, 229, 115) + T(212, 104, '2')),

      'rect-cut-corners-15-12': W('-14 -92 326 304', R(0, 0, 250, 200, '#FFFFFF') + [[0, 0], [200, 0], [0, 150], [200, 150]].map(([x, y]) => R(x, y, 50, 50, '#BFBFBF')).join('')
        + D(0, -14, 250, -14) + T(125, -24, '15') + D(264, 0, 264, 200) + T(272, 110, '12', 'start')),

      'venue-carpet-1': W('-52 -62 252 322', R(0, 0, 180, 250, '#FFFFFF') + R(42, 42, 96, 166, '#E5E7EB')
        + D(-14, 0, -14, 250) + T(-34, 134, 'x', 'middle', 1) + D(90, 1, 90, 41) + T(106, 31, '1') + D(90, 209, 90, 249) + T(106, 239, '1')
        + D(1, 125, 41, 125) + T(21, 115, '1') + D(139, 125, 179, 125) + T(159, 115, '1')),

      'square-strip-cut': W('-8 -112 236 340', R(0, 0, 220, 220, '#FFFFFF') + R(0, 0, 186, 186, '#C9CDD3') + R(186, 0, 34, 220, '#EEF0F3')
        + D(186, -14, 220, -14) + T(203, -26, '1') + T(203, 120, '甲', 'middle', 0, 26) + T(93, 103, '乙', 'middle', 0, 30)),

      'square-to-octagon-2': (() => { const n = 220, c = n * (2 - Math.SQRT2) / 2;
        const P = [[c, 0], [n - c, 0], [n, c], [n, n - c], [n - c, n], [c, n], [0, n - c], [0, c]].map((q) => q.map((t) => +t.toFixed(2)).join(',')).join(' ');
        return W('-8 -92 236 320', R(0, 0, n, n, '#FFFFFF', 1.8) + `<polygon points="${P}" fill="#EAF3FB" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>` + D(0, -14, n, -14) + T(n / 2, -24, '2')); })(),

      'overlap-rect-pool': W('-10 -52 320 330', R(0, 0, 180, 118, '#FFFFFF') + R(126, 64, 154, 140, 'none') + R(126, 64, 54, 54, '#BFBFBF')
        + D(192, 0, 192, 60) + T(202, 40, '9', 'start') + D(0, 132, 122, 132) + T(61, 164, '14')
        + D(184, 78, 278, 78) + T(232, 108, '15') + D(140, 122, 140, 202) + T(150, 172, '13', 'start') + T(203, 240, '單位：公尺', 'middle', 0, 24))
    };
  })());

  const mapCards = (rows) => svg('0 0 440 250', rows.map(([n, q, a, col], i) => {
    const y = 6 + i * 82;
    return BOX(20, y, 400, 68, { r: 14, fill: '#fff', stroke: col, sw: 2 }) +
      `<circle cx="52" cy="${y + 34}" r="16" fill="${col}" opacity=".14"/>` +
      TX(52, y + 40, n, { anchor: 'middle', fs: 18, c: col }) +
      TX(80, y + 28, q, { fs: 15.5, c: INK }) +
      TX(80, y + 52, a, { fs: 14, c: GREY });
  }).join(''));

  function drillList(items, keys) {
    const row = (it, i) => `<div style="display:flex;gap:12px;align-items:baseline;padding:8px 4px;border-bottom:1px dashed #cbd5e1">
        <span style="flex:0 0 1.6em;text-align:right;font-size:22px;font-weight:900;color:${C}">${it[0]}</span>
        <span style="flex:1;min-width:0;font-size:21px;color:${INK}">${it[1]}${keys ? `<div style="color:${GRN};font-weight:800;margin-top:4px">${keys[i]}</div>` : ''}</span></div>`;
    return `<div style="width:99.5%;margin:0 auto">
      <div style="border:1.5px solid ${LINE};border-radius:12px;background:#fff;padding:6px 16px">${items.map(row).join('')}</div></div>`;
  }
  function workCards(cards) {
    const card = ([n, q, steps, ans]) => `<div style="flex:1;min-width:0;border:1.5px solid ${LINE};border-radius:12px;background:#fff;padding:10px 14px">
        <div style="font-size:19px;color:${INK};padding-bottom:6px;border-bottom:1px dashed #cbd5e1"><b style="color:${C};margin-right:6px">${n}</b>${q}</div>
        ${steps.map((s) => `<div style="font-size:19px;color:${INK};padding:7px 0 9px">${s}</div>`).join('')}
        <div style="font-size:19px;color:${GRN};font-weight:800;padding-top:4px">${ans}</div></div>`;
    return `<div style="width:640px;max-width:100%;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:stretch">${cards.map(card).join('')}</div>`;
  }

  const DRILL42 = [
    ['①', '\\(x^2+8x+\\square=(x+\\triangle)^2\\)'],
    ['②', '\\(x^2-\\dfrac{1}{4}x+\\square=(x-\\triangle)^2\\)'],
    ['③', '解 \\(x^2+2x-1599=0\\)'],
    ['④', '解 \\(x^2-10x+8=0\\)'],
    ['⑤', '解 \\(x^2-7x+4=0\\)'],
    ['⑥', '一元二次方程式 \\(x^2-8x=48\\) 可表示為 \\((x-a)^2=48+b\\)，其中 \\(a\\)、\\(b\\) 為整數，求 \\(a+b\\)。（106 會考）']
  ];
  const DRILL42_KEY = [
    '\\(\\square=16\\)，\\(\\triangle=4\\)',
    '\\(\\square=\\dfrac{1}{64}\\)，\\(\\triangle=\\dfrac{1}{8}\\)',
    '\\(x=39\\) 和 \\(x=-41\\)',
    '\\(x=5\\pm\\sqrt{17}\\)',
    '\\(x=\\dfrac{7\\pm\\sqrt{33}}{2}\\)',
    '\\(a+b=20\\)'
  ];

  const DRILL42B = [
    ['①', '若 \\(x^2+bx+4\\) 為完全平方式，則 \\(b=\\)？'],
    ['②', '若 \\(x^2-2ax-5=0\\) 可配成 \\((x-4)^2=b\\)，則 \\(a+b=\\)？'],
    ['④', '已知 \\(x^2-5329=0\\) 的兩個解為 \\(\\pm 73\\)，則 \\(x^2+6x-5320=0\\) 的解為何？'],
    ['⑤', '判斷：\\(3x^2-2\\sqrt{6}\\,x+2=0\\) 的兩根相等。（〇 或 ✕）']
  ];
  const DRILL42B_KEY = [
    '\\(b=4\\) 或 \\(b=-4\\)',
    '\\(a+b=25\\)',
    '\\(x=70\\) 和 \\(x=-76\\)',
    '〇'
  ];

  const BONUS42 = [
    ['1', '若 \\(x^2-7x+a\\) 與 \\(9x^2+bx+16\\) 均為完全平方式，則 \\(4a+b=\\)？'],
    ['2', '老師在黑板上用配方法解一元二次方程式，值日生擦到只剩兩行：第一行是 \\(x^2+☆x+1=0\\)，最後一行是 \\(x=\\dfrac{-7\\pm\\sqrt{33}}{4}\\)。老師第一行的 ☆ 是多少？'],
    ['3', '設 \\(a\\)、\\(b\\) 為 \\(x^2-6x+4=0\\) 的兩個解，且 \\(a>b\\)，則 \\(|a-7|+|b-3|=\\)？'],
    ['4', '已知長方形的周長為 \\(80\\) 公分，且對角線為 \\(\\sqrt{928}\\) 公分，求此長方形的長與寬。']
  ];
  const BONUS42_KEY = [
    '\\(4a+b=73\\) 或 \\(4a+b=25\\)（兩個都要寫）',
    '\\(☆=\\dfrac{7}{2}\\)',
    '\\(4\\)',
    '長 \\(28\\) 公分，寬 \\(12\\) 公分'
  ];

  function lineSteps(h, lines) {
    const N = lines.length;
    h.innerHTML = `<div style="width:100%">
      <div style="border:1.5px solid ${LINE};border-radius:12px;background:#fff;padding:4px 16px">${lines.map(([t, m, c], i) =>
        `<div class="ln" style="display:flex;gap:12px;align-items:baseline;padding:8px 2px;${i ? 'border-top:1px dashed #cbd5e1;' : ''}visibility:${i ? 'hidden' : 'visible'}">
          <span style="flex:0 0 5em;white-space:nowrap;font-size:15px;font-weight:800;color:${GREY}">${t}</span>
          <span style="flex:1;min-width:0;font-size:20px;line-height:1.5;color:${c || INK};${c ? 'font-weight:800' : ''}">${m}</span></div>`).join('')}</div>
      <div class="ictrl"><label>步驟 <span class="ival lv">1</span> / ${N}</label>
        <input class="lr" type="range" min="1" max="${N}" step="1" value="1"></div></div>`;
    const r = h.querySelector('.lr');
    const draw = () => {
      h.querySelector('.lv').textContent = r.value;
      h.querySelectorAll('.ln').forEach((e, i) => { e.style.visibility = i < +r.value ? 'visible' : 'hidden'; });
    };
    r.oninput = draw;
  }

  function priceTable(h, head, rows, tips, eq) {
    const row = (i, a, b, o) => BOX(20, 10 + i * 40, 190, 40, { r: 0, fill: o.f || '#fff', op: o.op }) + BOX(210, 10 + i * 40, 210, 40, { r: 0, fill: o.f || '#fff', op: o.op })
      + TX(115, 36 + i * 40, a, { anchor: 'middle', fs: o.fs || 18, c: o.c, op: o.op }) + TX(315, 36 + i * 40, b, { anchor: 'middle', fs: o.fs || 18, c: o.c, op: o.op });
    const last = rows.length - 1;
    SV.stepper(h, '0 0 440 290', [
      { t: tips[0], d: k => row(0, head[0], head[1], { f: '#eef2f8', fs: 16 }) + row(1, rows[0][0], rows[0][1], { op: k }) },
      { t: tips[1], d: k => rows.slice(1, last).map((r, i) => row(i + 2, r[0], r[1], { op: k })).join('') },
      { t: tips[2], d: k => row(last + 1, rows[last][0], rows[last][1], { op: k, c: BLU, fs: 20, f: '#eef3ff' }) },
      { t: tips[3], d: k => TX(220, 240, eq[0], { anchor: 'middle', fs: 17, c: GREY, op: k }) + TX(220, 274, eq[1], { anchor: 'middle', fs: 21, c: GRN, op: k }) }
    ]);
  }

  const crossGarden = (X, Y, S, t, k, fs) => {
    const m = S / 2, tri = [[[t, 0], [S - t, 0], [m, m - t]], [[S, t], [S, S - t], [m + t, m]], [[S - t, S], [t, S], [m, m + t]], [[0, S - t], [0, t], [m - t, m]]];
    const lab = [[m, (m - t) * 0.42], [S - (m - t) * 0.4, m], [m, S - (m - t) * 0.26], [(m - t) * 0.4, m]];
    return `<g opacity="${k}"><rect x="${X}" y="${Y}" width="${S}" height="${S}" fill="#e2e8f0" stroke="${INK}" stroke-width="2.5"/>`
      + tri.map(q => `<polygon points="${q.map(([a, b]) => (X + a) + ',' + (Y + b)).join(' ')}" fill="#d7ebe2" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`).join('')
      + lab.map(([a, b]) => TX(X + a, Y + b + 5, '花圃', { anchor: 'middle', fs, c: GRN })).join('') + '</g>';
  };

  const dimLine = (x1, y1, x2, y2, c = INK) => SV.seg(x1, y1, x2, y2, c, 2) + (x1 === x2 ? [y1, y2].map(y => SV.seg(x1 - 6, y, x1 + 6, y, c, 2)) : [x1, x2].map(x => SV.seg(x, y1 - 6, x, y1 + 6, c, 2))).join('');

  const overlapPapers = (X, Y, u, k, fs) => {
    const p = (a, b) => [X + a * u, Y + b * u], R = (a, b, w, hh, f, ex = '') => { const [x, y] = p(a, b); return `<rect x="${x}" y="${y}" width="${w * u}" height="${hh * u}" fill="${f}" stroke="${INK}" stroke-width="2.2"${ex}/>`; };
    const T = (a, b, dx, dy, t, an) => { const [x, y] = p(a, b); return TX(x + dx, y + dy, t, { anchor: an, fs, c: INK }); };
    const D = (a1, b1, a2, b2, dx, dy) => { const [x1, y1] = p(a1, b1), [x2, y2] = p(a2, b2); return dimLine(x1 + dx, y1 + dy, x2 + dx, y2 + dy, GREY); };
    return `<g opacity="${k}">` + R(0, 0, 25, 20, '#e3ecfa') + R(14, 9, 26, 24, '#fbf0dc') + R(14, 9, 11, 11, '#c3c8d0', ' stroke-dasharray="6 4"')
      + D(25, 0, 25, 9, 12, 0) + T(25, 4.5, 22, fs * 0.36, '9', 'start') + D(0, 20, 14, 20, 0, 12) + T(7, 20, 0, 18 + fs, '14', 'middle')
      + D(25, 9, 40, 9, 0, 12) + T(32.5, 9, 0, 18 + fs, '15', 'middle') + D(14, 20, 14, 33, 12, 0) + T(14, 26.5, 22, fs * 0.36, '13', 'start') + '</g>';
  };

  const condCards = (rows) => {
    let y = 6;
    return svg('0 0 440 280', rows.map(([a, b, col]) => {
      const H = 52 + b.length * 30, y0 = y; y += H + 14;
      return BOX(16, y0, 408, H, { r: 12, stroke: col, sw: 2 }) + TX(36, y0 + 30, a, { fs: 17, c: col }) + b.map((t, j) => TX(36, y0 + 62 + j * 30, t, { fs: 20 })).join('');
    }).join(''));
  };

  const feeTable = (rows) => svg('0 0 440 250', BOX(40, 12, 360, 46, { r: 10, fill: '#f1f5f9' }) + TX(130, 42, '人數', { anchor: 'middle', fs: 20 }) + TX(300, 42, '每人收費', { anchor: 'middle', fs: 20 })
    + rows.map(([a, b], i) => TX(130, 94 + i * 46, a, { anchor: 'middle', fs: 22 }) + TX(300, 94 + i * 46, b, { anchor: 'middle', fs: 22, c: i ? RED : INK }) + SV.seg(40, 110 + i * 46, 400, 110 + i * 46, '#cbd5e1', 1.4)).join('')
    + TX(130, 232, '⋮', { anchor: 'middle', fs: 22, c: GREY }) + TX(300, 232, '⋮', { anchor: 'middle', fs: 22, c: GREY }));

  window.DECK.push({
    ch: 4,
    title: '一元二次方程式',
    color: C,
    sections: ['4-1 因式分解法解一元二次方程式', '4-2 配方法與一元二次方程式的公式解', '4-3 一元二次方程式的應用', '總習題 習作（4-1～4-3）', '會考練習 試卷（4-1～4-3）'],
    slides: [

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '這一節在做三件事',
        points: [
          '<b>是什麼</b>：只有一個未知數 \\(x\\)、最高是 \\(x^2\\) 的<span class="k">方程式</span>。',
          '<b>解是什麼</b>：代進去能讓等號成立的數，叫做<span class="k">解</span>（也叫根）。',
          '<b>怎麼解</b>：拆成兩個括號相乘等於 \\(0\\)，再讓其中一個括號等於 \\(0\\)。'
        ],
        formula: { label: '這一節的地圖<span class="pgref">課本 印 156–167</span>', tex: 'x^2+5x-14=0\\;\\Rightarrow\\;(x-2)(x+7)=0' },
        visual: (h) => {
          h.innerHTML = mapCards([
            ['1', '什麼是一元二次方程式？', '一個未知數、最高次數是 2、有等號', VIO],
            ['2', '什麼叫做解？', '代進去，等號兩邊一樣大', BLU],
            ['3', '怎麼解？', '拆成兩個括號相乘＝0，一個一個讓它等於 0', GRN]
          ]);
        },
        caption: '第 3 章把式子拆成兩個括號就結束了；這一章<b>拆完還要再走一步</b>。',
        example: {
          q: '課本溫故啟思：\\(x+5=0\\)，\\(x=\\)？',
          steps: ['兩邊同減 \\(5\\)'],
          ans: '\\(x=-5\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '巴比倫田地：x(x＋6)＝55',
        points: [
          '長方形田地面積 \\(55\\)，長比寬多 \\(6\\)。設寬 \\(x\\)，長是 \\(x+6\\)，列式 \\(x(x+6)=55\\)',
          '展開、移項：\\(x^2+6x-55=0\\)；因式分解：\\((x+11)(x-5)=0\\)。',
          '\\(x=-11\\) 或 \\(x=5\\)；寬不能是負的，\\(-11\\) 不合，寬是 \\(5\\)。'
        ],
        formula: { label: '巴比倫田地<span class="pgref">課本 印 156</span>', tex: 'x(x+6)=55' },
        visual: (h) => {
          const u = 30, W = 11 * u, Hh = 5 * u, x0 = 220 - W / 2, y0 = 50;
          let s = `<rect x="${x0}" y="${y0}" width="${W}" height="${Hh}" fill="${GRN}" opacity=".14" stroke="${GRN}" stroke-width="2.2"/>`;
          s += `<line x1="${x0 + 5 * u}" y1="${y0}" x2="${x0 + 5 * u}" y2="${y0 + Hh}" stroke="${GREY}" stroke-width="1.4" stroke-dasharray="5 4"/>`;
          s += TX(x0 + 2.5 * u, y0 - 10, 'x', { anchor: 'middle', fs: 17, c: BLU });
          s += TX(x0 + 8 * u, y0 - 10, '6', { anchor: 'middle', fs: 17, c: AMB });
          s += TX(x0 - 10, y0 + Hh / 2 + 6, 'x', { anchor: 'end', fs: 17, c: BLU });
          s += TX(220, y0 + Hh / 2 + 9, '面積 55', { anchor: 'middle', fs: 24, c: GRN });
          s += TX(220, 242, '長 x ＋ 6，寬 x', { anchor: 'middle', fs: 17, c: INK });
          s += TX(220, 270, 'x ＝ 5：5 × 11 ＝ 55', { anchor: 'middle', fs: 17, c: GRN });
          h.innerHTML = svg('0 0 440 284', s);
        },
        caption: '解出來有兩個，要回去看題目：邊長一定是正的。',
        example: {
          q: '解 \\(x(x+6)=55\\)。',
          steps: ['\\(x^2+6x-55=0\\)', '\\((x+11)(x-5)=0\\)', '\\(x=-11\\) 或 \\(x=5\\)'],
          ans: '寬 \\(5\\)（\\(-11\\) 不合）'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '對答案｜習作 ①（基礎 1～3）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁，老師唸題號，學生照著改同學的習作。',
          '改完再往後翻，後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-1', [
            { label: '基礎 1、2（印 49）', cols: 3, items: [['1', '基礎1'], ['2', '基礎2']] },
            { label: '基礎 3（印 50）', cols: 3, items: [['3 ①', '基礎3 ①'], ['3 ②', '基礎3 ②'], ['3 ③', '基礎3 ③'], ['3 ④', '基礎3 ④'], ['3 ⑤', '基礎3 ⑤'], ['3 ⑥', '基礎3 ⑥']] }
          ]);
        },
        caption: '先改完，再看詳解。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '對答案｜習作 ②（基礎 4～6、精熟）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁，老師唸題號，學生照著改同學的習作。',
          '改完再往後翻，後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-1', [
            { label: '基礎 4～6（印 51）', cols: 3, items: [['4', '基礎4'], ['5 ①', '基礎5 ①'], ['5 ②', '基礎5 ②'], ['6 ①', '基礎6 ①'], ['6 ②', '基礎6 ②']] },
            { label: '精熟（印 52）', cols: 3, items: [['精 1', '精熟1'], ['精 2', '精熟2']] }
          ]);
        },
        caption: '先改完，再看詳解。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '檢討｜習作 ①（基礎 1～3）',
        points: [
          '題號跟習作一樣：老師唸題號，學生翻習作。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'AB=0\\;\\Rightarrow\\;A=0\\ \\text{或}\\ B=0' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-1', [
            { src: '習作・基礎練習', page: '印 49–50', sub: '基礎 1～3', tags: ['基礎1', '基礎2', '基礎3'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '檢討｜習作 ②（基礎 4～6）',
        points: [
          '題號跟習作一樣：老師唸題號，學生翻習作。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'AB=0\\;\\Rightarrow\\;A=0\\ \\text{或}\\ B=0' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-1', [
            { src: '習作・基礎練習', page: '印 51', sub: '基礎 4～6', tags: ['基礎4', '基礎5', '基礎6'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '檢討｜習作 ③（精熟 1、2）',
        points: [
          '題號跟習作一樣：老師唸題號，學生翻習作。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'AB=0\\;\\Rightarrow\\;A=0\\ \\text{或}\\ B=0' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-1', [
            { src: '習作・基礎練習', page: '印 52', sub: '精熟 1、2', tags: ['精熟1', '精熟2'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '對答案｜課堂評量 ①（選擇 1～10）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-1', [
            { label: '選擇 1～10（印 31–32）', cols: 4, items: [
              ['1', '評選1'], ['2', '評選2'], ['3', '評選3'], ['4', '評選4'], ['5', '評選5'], ['6', '評選6'], ['7', '評選7'], ['8', '評選8'], ['9', '評選9'], ['10', '評選10']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '對答案｜課堂評量 ②（填充、計算）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-1', [
            { label: '填充（印 32）', cols: 2, items: [
              ['填 1(1)(2)', '評填1 ①'], ['填 1(3)(4)', '評填1 ②'], ['填 1(5)(6)', '評填1 ③'],
              ['填 1(7)', '評填1 ④'], ['填 1(8)', '評填1 ⑤'], ['填 2', '評填2'], ['填 3', '評填3']
            ] },
            { label: '計算（印 33）', cols: 2, items: [
              ['計 1', '評計1'], ['計 2(1)', '評計2 ①'], ['計 2(2)', '評計2 ②']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '檢討｜課堂評量 ①（選擇 1～4）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'AB=0\\;\\Rightarrow\\;A=0\\ \\text{或}\\ B=0' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-1', [
            { src: '試卷・課堂評量', page: '印 31', sub: '選擇 1～4', tags: ['評選1', '評選2', '評選3', '評選4'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '檢討｜課堂評量 ②（選擇 5～7）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'AB=0\\;\\Rightarrow\\;A=0\\ \\text{或}\\ B=0' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-1', [
            { src: '試卷・課堂評量', page: '印 31', sub: '選擇 5～7', tags: ['評選5', '評選6', '評選7'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '檢討｜課堂評量 ③（選擇 8～10）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'AB=0\\;\\Rightarrow\\;A=0\\ \\text{或}\\ B=0' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-1', [
            { src: '試卷・課堂評量', page: '印 32', sub: '選擇 8～10', tags: ['評選8', '評選9', '評選10'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '檢討｜課堂評量 ④（填充 1）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'AB=0\\;\\Rightarrow\\;A=0\\ \\text{或}\\ B=0' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-1', [
            { src: '試卷・課堂評量', page: '印 32', sub: '填充 1（八小題）', tags: ['評填1'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '檢討｜課堂評量 ⑤（填充 2、3）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'AB=0\\;\\Rightarrow\\;A=0\\ \\text{或}\\ B=0' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-1', [
            { src: '試卷・課堂評量', page: '印 32', sub: '填充 2、3', tags: ['評填2', '評填3'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '檢討｜課堂評量 ⑥（計算 1、2）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'AB=0\\;\\Rightarrow\\;A=0\\ \\text{或}\\ B=0' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-1', [
            { src: '試卷・課堂評量', page: '印 33', sub: '計算 1、2', tags: ['評計1', '評計2'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '巴比倫人怎麼解：切一半、補一角',
        points: [
          '把 \\(6x\\) 那條切成兩條 \\(3x\\)，貼在 \\(x^2\\) 的右邊和下面。',
          '右下角缺一塊 \\(3\\times3=9\\)，補上再扣掉：\\(\\left(x+\\frac{6}{2}\\right)^2-9-55=0\\)',
          '\\((x+3)^2-64=0\\)，\\(64=8^2\\)，用平方差：\\((x+3+8)(x+3-8)=0\\)'
        ],
        formula: { label: '補一角<span class="pgref">課本 印 156、173 圖(二)</span>', tex: '(x+3)^2-64=0' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>步驟 <span class="ival sv">1</span> / 3</label>
              <input type="range" class="ss" min="1" max="3" step="1" value="1">
            </div></div>`;
          const draw = () => {
            const st = +h.querySelector('.ss').value, X = 120, d = 36, x0 = 40, y0 = 40;
            h.querySelector('.sv').textContent = st;
            const sq = `<rect x="${x0}" y="${y0}" width="${X}" height="${X}" fill="${BLU}" opacity=".16" stroke="${BLU}" stroke-width="2"/>`
              + TX(x0 + X / 2, y0 + X / 2 + 7, 'x²', { anchor: 'middle', fs: 20, c: BLU })
              + TX(x0 + X / 2, y0 - 8, 'x', { anchor: 'middle', fs: 15, c: GREY })
              + TX(x0 - 8, y0 + X / 2 + 5, 'x', { anchor: 'end', fs: 15, c: GREY });
            const strip = (x, y, w, hh, lab, lx, ly) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${AMB}" opacity=".2" stroke="${AMB}" stroke-width="2"/>`
              + TX(lx, ly, lab, { anchor: 'middle', fs: 15, c: AMB });
            let s = sq, R = [];
            if (st === 1) {
              const sx = x0 + X + 16;
              s += strip(sx, y0, 2 * d, X, '6x', sx + d, y0 + X / 2 + 5);
              s += TX(sx + d, y0 - 8, '6', { anchor: 'middle', fs: 15, c: GREY });
              R = [['x² ＋ 6x ＝ 55', INK, 20], ['正方形加一條長條', GREY, 15]];
            } else {
              s += strip(x0 + X, y0, d, X, '3x', x0 + X + d / 2, y0 + X / 2 + 5);
              s += strip(x0, y0 + X, X, d, '3x', x0 + X / 2, y0 + X + d / 2 + 5);
              s += TX(x0 + X + d / 2, y0 - 8, '3', { anchor: 'middle', fs: 15, c: GREY });
              s += TX(x0 - 8, y0 + X + d / 2 + 5, '3', { anchor: 'end', fs: 15, c: GREY });
              const full = st === 3;
              s += `<rect x="${x0 + X}" y="${y0 + X}" width="${d}" height="${d}" fill="${full ? GRN : '#fff'}" opacity="${full ? '.3' : '1'}" stroke="${GRN}" stroke-width="2" stroke-dasharray="5 4"/>`;
              s += TX(x0 + X + d / 2, y0 + X + d / 2 + 6, full ? '9' : '?', { anchor: 'middle', fs: 16, c: GRN });
              if (full) {
                s += `<rect x="${x0}" y="${y0}" width="${X + d}" height="${X + d}" fill="none" stroke="${GRN}" stroke-width="3"/>`;
                s += TX(x0 + (X + d) / 2, y0 + X + d + 24, '邊長 x ＋ 3', { anchor: 'middle', fs: 15, c: GRN });
                R = [['(x ＋ 3)² − 9 − 55 ＝ 0', INK, 17], ['(x ＋ 3)² − 64 ＝ 0', GRN, 19], ['(x＋3＋8)(x＋3−8) ＝ 0', BLU, 16]];
              } else {
                R = [['x² ＋ 3x ＋ 3x ＝ 55', INK, 19], ['6x 切成兩條 3x', AMB, 15], ['右下角缺 3 × 3', GRN, 15]];
              }
            }
            R.forEach(([t, c, fs], i) => { s += TX(330, 86 + i * 40, t, { anchor: 'middle', fs, c }); });
            h.querySelector('.fig').innerHTML = svg('0 0 440 250', s);
          };
          h.querySelector('.ss').oninput = draw;
          draw();
        },
        caption: '補上那一角，\\(x^2+6x\\) 就拼成邊長 \\(x+3\\) 的正方形。',
        example: {
          q: '接著解 \\((x+3+8)(x+3-8)=0\\)。',
          steps: ['\\((x+11)(x-5)=0\\)', '\\(x=-11\\) 或 \\(x=5\\)'],
          ans: '\\(x=5\\)（\\(-11\\) 不合），和 4-1 巴比倫田地一樣'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: 'x² ＋ mx：m 砍一半，平方補上去',
        points: [
          '\\(x^2+mx\\) 加上 \\(\\left(\\frac{m}{2}\\right)^2\\)，可配成完全平方式 \\(\\left(x+\\frac{m}{2}\\right)^2\\)。',
          '\\(x^2-mx\\) 加上 \\(\\left(\\frac{m}{2}\\right)^2\\)，可配成完全平方式 \\(\\left(x-\\frac{m}{2}\\right)^2\\)。',
          '當 \\(x^2\\) 項係數為 \\(1\\) 時，只要加上 <b>\\(x\\) 項係數一半的平方</b>，就配成一個完全平方式。'
        ],
        formula: { label: '配成完全平方式<span class="pgref">課本 印 174</span>', tex: 'x^2+mx+\\left(\\frac{m}{2}\\right)^2=\\left(x+\\frac{m}{2}\\right)^2' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>x 項係數 m ＝ <span class="ival mv">6</span></label>
              <input type="range" class="ms" min="1" max="10" step="1" value="6">
            </div></div>`;
          const draw = () => {
            const m = +h.querySelector('.ms').value, X = 120, d = m * 6, x0 = 34, y0 = 34;
            h.querySelector('.mv').textContent = m;
            const half = m % 2 ? `${m}/2` : `${m / 2}`, sq = m % 2 ? `${m * m}/4` : `${m * m / 4}`;
            const hp = m % 2 ? `(${half})` : half;
            let s = `<rect x="${x0}" y="${y0}" width="${X}" height="${X}" fill="${BLU}" opacity=".16" stroke="${BLU}" stroke-width="2"/>`
              + TX(x0 + X / 2, y0 + X / 2 + 7, 'x²', { anchor: 'middle', fs: 20, c: BLU })
              + TX(x0 + X / 2, y0 - 8, 'x', { anchor: 'middle', fs: 15, c: GREY })
              + TX(x0 - 8, y0 + X / 2 + 5, 'x', { anchor: 'end', fs: 15, c: GREY });
            s += `<rect x="${x0 + X}" y="${y0}" width="${d}" height="${X}" fill="${AMB}" opacity=".2" stroke="${AMB}" stroke-width="2"/>`;
            s += `<rect x="${x0}" y="${y0 + X}" width="${X}" height="${d}" fill="${AMB}" opacity=".2" stroke="${AMB}" stroke-width="2"/>`;
            s += `<rect x="${x0 + X}" y="${y0 + X}" width="${d}" height="${d}" fill="${GRN}" opacity=".3" stroke="${GRN}" stroke-width="2" stroke-dasharray="5 4"/>`;
            s += TX(x0 + X + d / 2, y0 - 8, half, { anchor: 'middle', fs: 15, c: AMB });
            s += TX(x0 - 8, y0 + X + d / 2 + 5, half, { anchor: 'end', fs: 15, c: AMB });
            s += `<rect x="${x0}" y="${y0}" width="${X + d}" height="${X + d}" fill="none" stroke="${GRN}" stroke-width="3"/>`;
            s += TX(x0 + (X + d) / 2, y0 + X + d + 22, `邊長 x ＋ ${half}`, { anchor: 'middle', fs: 15, c: GRN });
            const R = [[`m ＝ ${m}，一半是 ${half}`, AMB, 17], [`補一角：${hp}² ＝ ${sq}`, GRN, 17],
              [`x² ＋ ${m}x ＋ ${sq}`, INK, 19], [`＝ (x ＋ ${half})²`, GRN, 20]];
            R.forEach(([t, c, fs], i) => { s += TX(335, 70 + i * 40, t, { anchor: 'middle', fs, c }); });
            h.querySelector('.fig').innerHTML = svg('0 0 440 250', s);
          };
          h.querySelector('.ms').oninput = draw;
          draw();
        },
        caption: '\\(mx\\) 切成兩條 \\(\\frac{m}{2}x\\) 貼兩邊，缺的那一角就是 \\(\\left(\\frac{m}{2}\\right)^2\\)。',
        example: {
          q: '\\(x^2+\\frac{1}{5}x+\\square=(x+\\triangle)^2\\)',
          steps: ['\\(\\frac{1}{5}\\) 的一半是 \\(\\frac{1}{10}\\)', '\\(\\square=\\left(\\frac{1}{10}\\right)^2=\\frac{1}{100}\\)'],
          ans: '\\(\\square=\\frac{1}{100}\\)，\\(\\triangle=\\frac{1}{10}\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '這就是配方法',
        points: [
          '常數項移到右邊：\\(x^2+6x=55\\)。',
          '兩邊同加 \\(\\left(\\frac{6}{2}\\right)^2=9\\)，左邊配成 \\((x+3)^2\\)，再開平方。',
          '像這樣把一邊配成完全平方式再開平方求解，這種方法叫做<span class="k">配方法</span>。'
        ],
        formula: { label: '配方法<span class="pgref">課本 印 175</span>', tex: '(x+3)^2=64\\;\\Rightarrow\\;x+3=\\pm 8' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>步驟 <span class="ival sv">1</span> / 5</label>
              <input type="range" class="ss" min="1" max="5" step="1" value="1">
            </div></div>`;
          const L = [
            ['x² ＋ 6x − 55 ＝ 0', '巴比倫田地'],
            ['x² ＋ 6x ＝ 55', '常數項移到右邊'],
            ['x² ＋ 6x ＋ 9 ＝ 55 ＋ 9', '兩邊同加 (6/2)² ＝ 9'],
            ['(x ＋ 3)² ＝ 64', '左邊收成平方'],
            ['x ＋ 3 ＝ 8 或 x ＋ 3 ＝ −8', '開平方，正負都要']
          ];
          const draw = () => {
            const st = +h.querySelector('.ss').value;
            h.querySelector('.sv').textContent = st;
            let s = '';
            L.slice(0, st).forEach(([eq, note], i) => {
              const y = 34 + i * 42, last = i === st - 1;
              s += TX(150, y, note, { anchor: 'end', fs: 14, c: last ? AMB : GREY, fw: 700 });
              s += TX(166, y, eq, { fs: 19, c: last ? INK : GREY });
            });
            if (st === 5) s += TX(220, 244, 'x ＝ 5 和 x ＝ −11', { anchor: 'middle', fs: 21, c: GRN });
            h.querySelector('.fig').innerHTML = svg('0 0 440 250', s);
          };
          h.querySelector('.ss').oninput = draw;
          draw();
        },
        caption: '補上的 \\(9\\) 就是巴比倫人缺的那一角，<b>兩邊都要加</b>。',
        example: {
          q: '用配方法解 \\(x^2+4x-5=0\\)。',
          steps: ['\\(x^2+4x=5\\)', '兩邊同加 \\(\\left(\\frac{4}{2}\\right)^2=4\\)：\\((x+2)^2=9\\)', '\\(x+2=3\\) 或 \\(x+2=-3\\)'],
          ans: '\\(x=1\\) 和 \\(x=-5\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '練習｜配方與配方法',
        points: [
          '①② 填出 \\(\\square\\) 和 \\(\\triangle\\)；③④⑤ 用配方法解，寫在紙上。',
          '按右上角 <b>🔍 放大</b> 投成整頁。'
        ],
        visual: (h) => { h.innerHTML = drillList(DRILL42); },
        caption: '共 6 題。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '對答案｜練習（配方與配方法）',
        points: [
          '交換改：照題號改同學的紙。',
          '答案不一樣的，往後翻看詳解。'
        ],
        visual: (h) => { h.innerHTML = drillList(DRILL42, DRILL42_KEY); },
        caption: '③ 的兩個解前後對調也對。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '詳解｜練習 ①②',
        points: ['\\(x\\) 項係數砍一半是 \\(\\triangle\\)，再平方是 \\(\\square\\)。', '② 是減號，括號裡也是減號。'],
        visual: (h) => {
          h.innerHTML = workCards([
            ['①', '\\(x^2+8x+\\square=(x+\\triangle)^2\\)',
              ['\\(8\\) 的一半是 \\(4\\)', '\\(4^2=16\\)', '\\(x^2+8x+16=(x+4)^2\\)'],
              '\\(\\square=16\\)，\\(\\triangle=4\\)'],
            ['②', '\\(x^2-\\dfrac{1}{4}x+\\square=(x-\\triangle)^2\\)',
              ['\\(\\dfrac{1}{4}\\) 的一半是 \\(\\dfrac{1}{8}\\)', '\\(\\left(\\dfrac{1}{8}\\right)^2=\\dfrac{1}{64}\\)', '\\(x^2-\\dfrac{1}{4}x+\\dfrac{1}{64}=\\left(x-\\dfrac{1}{8}\\right)^2\\)'],
              '\\(\\square=\\dfrac{1}{64}\\)，\\(\\triangle=\\dfrac{1}{8}\\)']
          ]);
        },
        caption: '一半的一半要小心：\\(\\dfrac{1}{4}\\div 2=\\dfrac{1}{8}\\)。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '詳解｜練習 ③④',
        points: ['常數項先移到右邊，再兩邊同加。', '開平方，正負都要。'],
        visual: (h) => {
          h.innerHTML = workCards([
            ['③', '\\(x^2+2x-1599=0\\)',
              ['\\(x^2+2x=1599\\)', '兩邊同加 \\(\\left(\\dfrac{2}{2}\\right)^2=1\\)', '\\((x+1)^2=1600\\)', '\\(x+1=40\\) 或 \\(x+1=-40\\)'],
              '\\(x=39\\) 和 \\(x=-41\\)'],
            ['④', '\\(x^2-10x+8=0\\)',
              ['\\(x^2-10x=-8\\)', '兩邊同加 \\(\\left(\\dfrac{10}{2}\\right)^2=25\\)', '\\((x-5)^2=17\\)', '\\(x-5=\\pm\\sqrt{17}\\)'],
              '\\(x=5\\pm\\sqrt{17}\\)']
          ]);
        },
        caption: '\\(1600=40^2\\)；\\(17\\) 不是完全平方數，答案留根號。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '詳解｜練習 ⑤⑥',
        points: ['⑤ 的 \\(7\\) 砍一半是 \\(\\dfrac{7}{2}\\)，照樣平方再加。', '⑥ 配方後，對照 \\((x-a)^2=48+b\\) 找 \\(a\\)、\\(b\\)。'],
        visual: (h) => {
          h.innerHTML = workCards([
            ['⑤', '\\(x^2-7x+4=0\\)',
              ['\\(x^2-7x=-4\\)', '兩邊同加 \\(\\left(\\dfrac{7}{2}\\right)^2=\\dfrac{49}{4}\\)', '\\(\\left(x-\\dfrac{7}{2}\\right)^2=\\dfrac{33}{4}\\)', '\\(x-\\dfrac{7}{2}=\\pm\\dfrac{\\sqrt{33}}{2}\\)'],
              '\\(x=\\dfrac{7\\pm\\sqrt{33}}{2}\\)'],
            ['⑥', '\\(x^2-8x=48\\)',
              ['兩邊同加 \\(\\left(\\dfrac{8}{2}\\right)^2=16\\)', '\\(x^2-8x+16=48+16\\)', '\\((x-4)^2=48+16\\)', '\\(a=4\\)，\\(b=16\\)'],
              '\\(a+b=20\\)']
          ]);
        },
        caption: '⑤ 右邊 \\(-4+\\dfrac{49}{4}=\\dfrac{-16+49}{4}=\\dfrac{33}{4}\\)。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '隨堂練習｜手寫卷 ①②④⑤',
        points: [
          '取手寫卷第 <b>1、2、4、5</b> 題，題號照卷子。',
          '寫在紙上；⑤ 判斷〇或✕，並寫出理由。',
          '按右上角 <b>🔍 放大</b> 投成整頁。'
        ],
        visual: (h) => { h.innerHTML = drillList(DRILL42B); },
        caption: '共 4 題。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '對答案｜隨堂練習（手寫卷 ①②④⑤）',
        points: [
          '交換改：照題號改同學的紙。',
          '答案不一樣的，往後翻看詳解。'
        ],
        visual: (h) => { h.innerHTML = drillList(DRILL42B, DRILL42B_KEY); },
        caption: '① 兩個答案都要寫；④ 的兩個解前後對調也對。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '詳解｜隨堂練習 ①②',
        points: ['① 完全平方式：常數項是一半的平方。', '② 把 \\((x-4)^2=b\\) 展開、移項，再和原式逐項比。'],
        visual: (h) => {
          h.innerHTML = workCards([
            ['①', '\\(x^2+bx+4\\) 為完全平方式',
              ['\\(4=2^2\\)', '\\(x^2+4x+4=(x+2)^2\\)', '\\(x^2-4x+4=(x-2)^2\\)'],
              '\\(b=4\\) 或 \\(b=-4\\)'],
            ['②', '\\(x^2-2ax-5=0\\) 配成 \\((x-4)^2=b\\)',
              ['\\(x^2-8x+16-b=0\\)', '\\(-2a=-8\\)，\\(a=4\\)', '\\(16-b=-5\\)，\\(b=21\\)'],
              '\\(a+b=4+21=25\\)']
          ]);
        },
        caption: '② 驗算：\\(x^2-8x-5=0\\) → \\(x^2-8x+16=21\\) → \\((x-4)^2=21\\)。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '詳解｜隨堂練習 ④⑤',
        points: ['④ 配方後右邊正好是 \\(5329=73^2\\)。', '⑤ 看判別式 \\(b^2-4ac\\)：等於 \\(0\\) 就是兩根相等。'],
        visual: (h) => {
          h.innerHTML = workCards([
            ['④', '\\(x^2+6x-5320=0\\)',
              ['\\(x^2+6x=5320\\)', '兩邊同加 \\(3^2=9\\)：\\((x+3)^2=5329\\)', '\\(x+3=73\\) 或 \\(x+3=-73\\)'],
              '\\(x=70\\) 和 \\(x=-76\\)'],
            ['⑤', '\\(3x^2-2\\sqrt{6}\\,x+2=0\\)',
              ['\\(a=3\\)，\\(b=-2\\sqrt{6}\\)，\\(c=2\\)', '\\(b^2-4ac=24-24=0\\)', '兩根相等：\\(x=\\dfrac{2\\sqrt{6}}{6}=\\dfrac{\\sqrt{6}}{3}\\)'],
              '〇']
          ]);
        },
        caption: '⑤ 也可以看成 \\((\\sqrt{3}\\,x-\\sqrt{2})^2=0\\)。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '對答案｜習作 ①（基礎 1～3）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁，老師唸題號，學生照著改同學的習作。',
          '改完再往後翻，後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-2', [
            { label: '基礎 1（印 53）', cols: 1, items: [['1 ①', '基礎1 ①'], ['1 ②', '基礎1 ②']] },
            { label: '基礎 2（印 53）', cols: 3, items: [['2 ①', '基礎2 ①'], ['2 ②', '基礎2 ②'], ['2 ③', '基礎2 ③']] },
            { label: '基礎 3（印 54）', cols: 3, items: [['3 ①', '基礎3 ①'], ['3 ②', '基礎3 ②'], ['3 ③', '基礎3 ③'], ['3 ④', '基礎3 ④']] }
          ]);
        },
        caption: '先改完，再看詳解。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '對答案｜習作 ②（基礎 4～6、精熟）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁，老師唸題號，學生照著改同學的習作。',
          '改完再往後翻，後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-2', [
            { label: '基礎 4、5（印 55、56）', cols: 2, items: [['4', '基礎4'], ['5 ①', '基礎5 ①'], ['5 ②', '基礎5 ②'], ['5 ③', '基礎5 ③']] },
            { label: '基礎 6、精熟（印 56）', cols: 2, items: [['6', '基礎6'], ['精 1', '精熟1'], ['精 2', '精熟2']] }
          ]);
        },
        caption: '先改完，再看詳解。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜習作 ①（基礎 1～3）',
        points: [
          '題號跟習作一樣：老師唸題號，學生翻習作。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '習作・基礎練習', page: '印 53–54', sub: '基礎 1～3', tags: ['基礎1', '基礎2', '基礎3'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜習作 ②（基礎 4～6）',
        points: [
          '題號跟習作一樣：老師唸題號，學生翻習作。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '習作・基礎練習', page: '印 55–56', sub: '基礎 4～6', tags: ['基礎4', '基礎5', '基礎6'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜習作 ③（精熟 1、2）',
        points: [
          '題號跟習作一樣：老師唸題號，學生翻習作。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '習作・基礎練習', page: '印 56', sub: '精熟 1、2', tags: ['精熟1', '精熟2'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '對答案｜課堂評量 ①（選擇 1～10）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-2', [
            { label: '選擇 1～10（印 34–35）', cols: 4, items: [
              ['1', '評選1'], ['2', '評選2'], ['3', '評選3'], ['4', '評選4'], ['5', '評選5'], ['6', '評選6'], ['7', '評選7'], ['8', '評選8'], ['9', '評選9'], ['10', '評選10']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '對答案｜課堂評量 ②（填充、計算）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-2', [
            { label: '填充（印 35）', cols: 2, items: [
              ['填 1(1)(2)', '評填1 ①'], ['填 1(3)(4)', '評填1 ②'], ['填 1(5)(6)', '評填1 ③'], ['填 1(7)', '評填1 ④'], ['填 1(8)', '評填1 ⑤'], ['填 2', '評填2'], ['填 3', '評填3']
            ] },
            { label: '計算（印 36）', cols: 2, items: [
              ['計 1', '評計1'], ['計 2', '評計2']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜課堂評量 ①（選擇 1～4）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '試卷・課堂評量', page: '印 34', sub: '選擇 1～4', tags: ['評選1', '評選2', '評選3', '評選4'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜課堂評量 ②（選擇 5～8）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '試卷・課堂評量', page: '印 34', sub: '選擇 5～8', tags: ['評選5', '評選6', '評選7', '評選8'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜課堂評量 ③（選擇 9、10）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '試卷・課堂評量', page: '印 35', sub: '選擇 9、10', tags: ['評選9', '評選10'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜課堂評量 ④（填充 1）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '試卷・課堂評量', page: '印 35', sub: '填充 1（八小題）', tags: ['評填1'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜課堂評量 ⑤（填充 2、3）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '試卷・課堂評量', page: '印 35', sub: '填充 2、3', tags: ['評填2', '評填3'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜課堂評量 ⑥（計算 1、2）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '試卷・課堂評量', page: '印 36', sub: '計算 1、2', tags: ['評計1', '評計2'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '對答案｜平時練習卷 ①（選擇 1～10）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-2', [
            { label: '選擇 1～10（印 1）', cols: 3, items: [
              ['1', '平選1'], ['2', '平選2'], ['3', '平選3'],
              ['4', '平選4'], ['5', '平選5'], ['6', '平選6'],
              ['7', '平選7'], ['8', '平選8'], ['9', '平選9'],
              ['10', '平選10']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '對答案｜平時練習卷 ②（填充、計算）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-2', [
            { label: '填充 1～3（印 1）', cols: 3, items: [
              ['填 1', '平填1'], ['填 2', '平填2'], ['填 3', '平填3']
            ] },
            { label: '填充 4～6（印 2）', cols: 2, items: [
              ['填 4', '平填4'], ['填 5', '平填5'], ['填 6', '平填6']
            ] },
            { label: '計算（印 2）', cols: 2, items: [
              ['計 1', '平計1'], ['計 2', '平計2']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜平時練習卷 ①（選擇 1～4）',
        points: [
          '這是<b>平時練習卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '試卷・平時練習卷', page: '印 1', sub: '選擇 1～4', tags: ['平選1', '平選2', '平選3', '平選4'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜平時練習卷 ②（選擇 5～7）',
        points: [
          '這是<b>平時練習卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '試卷・平時練習卷', page: '印 1', sub: '選擇 5～7', tags: ['平選5', '平選6', '平選7'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜平時練習卷 ③（選擇 8～10）',
        points: [
          '這是<b>平時練習卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '試卷・平時練習卷', page: '印 1', sub: '選擇 8～10', tags: ['平選8', '平選9', '平選10'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜平時練習卷 ④（填充 1～3）',
        points: [
          '這是<b>平時練習卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '試卷・平時練習卷', page: '印 1', sub: '填充 1～3', tags: ['平填1', '平填2', '平填3'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜平時練習卷 ⑤（填充 4～6）',
        points: [
          '這是<b>平時練習卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '試卷・平時練習卷', page: '印 2', sub: '填充 4～6', tags: ['平填4', '平填5', '平填6'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜平時練習卷 ⑥（計算 1、2）',
        points: [
          '這是<b>平時練習卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-2', [
            { src: '試卷・平時練習卷', page: '印 2', sub: '計算 1、2', tags: ['平計1', '平計2'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '平時練習卷｜補充與加分題 1、2',
        points: [
          '寫在紙上。',
          '按右上角 <b>🔍 放大</b> 投成整頁。'
        ],
        visual: (h) => { h.innerHTML = drillList(BONUS42.slice(0, 2)); },
        caption: '第 1、2 題。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '平時練習卷｜補充與加分題 3、4',
        points: [
          '寫在紙上。',
          '按右上角 <b>🔍 放大</b> 投成整頁。'
        ],
        visual: (h) => { h.innerHTML = drillList(BONUS42.slice(2)); },
        caption: '第 3、4 題。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '對答案｜補充與加分題',
        points: [
          '交換改：照題號改同學的紙。',
          '答案不一樣的，往後翻看詳解。'
        ],
        visual: (h) => { h.innerHTML = drillList(BONUS42, BONUS42_KEY); },
        caption: '第 4 題驗算：\\(28+12=40\\)，\\(28^2+12^2=784+144=928\\)。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '詳解｜補充與加分題 1、2',
        points: ['1：完全平方式的常數項是「一半的平方」；\\(9x^2\\) 是 \\((3x)^2\\)。', '2：從最後一行往回推，把兩個解寫回方程式。'],
        visual: (h) => {
          h.innerHTML = workCards([
            ['1', '求 \\(4a+b\\)',
              ['\\(a=\\left(\\dfrac{7}{2}\\right)^2=\\dfrac{49}{4}\\)', '\\(9x^2+bx+16=(3x\\pm4)^2\\)', '\\(b=24\\) 或 \\(b=-24\\)', '\\(4a=49\\)'],
              '\\(4a+b=73\\) 或 \\(25\\)'],
            ['2', '\\(x=\\dfrac{-7\\pm\\sqrt{33}}{4}\\)',
              ['\\(4x+7=\\pm\\sqrt{33}\\)', '\\((4x+7)^2=33\\)', '\\(16x^2+56x+49=33\\)', '\\(16x^2+56x+16=0\\)', '同除以 \\(16\\)：\\(x^2+\\dfrac{7}{2}x+1=0\\)'],
              '\\(☆=\\dfrac{7}{2}\\)']
          ]);
        },
        caption: '2 的第一行常數項是 \\(1\\)，所以要同除以 \\(16\\)。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '詳解｜補充與加分題 3、4',
        points: ['3：先解出 \\(a\\)、\\(b\\)，再看絕對值裡面是正還是負。', '4：周長 \\(80\\)，長＋寬＝\\(40\\)；對角線用畢氏定理。'],
        visual: (h) => {
          h.innerHTML = workCards([
            ['3', '\\(x^2-6x+4=0\\)',
              ['\\((x-3)^2=5\\)，\\(a=3+\\sqrt{5}\\)，\\(b=3-\\sqrt{5}\\)', '\\(a-7=\\sqrt{5}-4<0\\)，\\(|a-7|=4-\\sqrt{5}\\)', '\\(b-3=-\\sqrt{5}\\)，\\(|b-3|=\\sqrt{5}\\)'],
              '\\((4-\\sqrt{5})+\\sqrt{5}=4\\)'],
            ['4', '設長 \\(x\\)，寬 \\(40-x\\)',
              ['\\(x^2+(40-x)^2=928\\)', '\\(2x^2-80x+672=0\\)', '同除以 \\(2\\)：\\(x^2-40x+336=0\\)', '\\((x-20)^2=64\\)', '\\(x=28\\) 或 \\(x=12\\)'],
              '長 \\(28\\)，寬 \\(12\\)（公分）']
          ]);
        },
        caption: '4 的 \\(x=12\\) 時寬是 \\(28\\)，長寬對調，是同一個長方形；驗算 \\(28^2+12^2=928\\)。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '對答案｜小考卷 ①（填充、解方程式）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），唸題號，照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '小考2', [
            { label: '填充 1～4（p.1）', cols: 2, items: [['填 1', '填1'], ['填 2', '填2'], ['填 3', '填3'], ['填 4', '填4']] },
            { label: '解方程式 1～10（p.1、p.2）', cols: 2, items: [['解 1', '解1'], ['解 2', '解2'], ['解 3', '解3'], ['解 4', '解4'], ['解 5', '解5'], ['解 6', '解6'], ['解 7', '解7'], ['解 8', '解8'], ['解 9', '解9'], ['解 10', '解10']] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '對答案｜小考卷 ②（回答問題、加分題）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），唸題號，照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '小考2', [
            { label: '回答問題 1～6（p.2）', cols: 2, items: [['答 1', '答1'], ['答 2', '答2'], ['答 3', '答3'], ['答 4', '答4'], ['答 5', '答5'], ['答 6', '答6']] },
            { label: '加分題（p.2）', cols: 2, items: [['加分 1', '加1'], ['加分 2', '加2']] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜小考卷 ③（填充 1～4）',
        points: [
          '這是 <b>4-2 小考卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟卷面一樣（填 / 解 / 答 / 加分），唸題號、翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x^2+bx+\\left(\\dfrac{b}{2}\\right)^2=\\left(x+\\dfrac{b}{2}\\right)^2' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '小考2', [
            { src: '試卷・小考卷', page: 'p.1', sub: '填充 1～4', tags: ['填1', '填2', '填3', '填4'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜小考卷 ④（解方程式 1～3）',
        points: [
          '這是 <b>4-2 小考卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟卷面一樣（填 / 解 / 答 / 加分），唸題號、翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '小考2', [
            { src: '試卷・小考卷', page: 'p.1', sub: '解方程式 1～3', tags: ['解1', '解2', '解3'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜小考卷 ⑤（解方程式 4～6）',
        points: [
          '這是 <b>4-2 小考卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟卷面一樣（填 / 解 / 答 / 加分），唸題號、翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '小考2', [
            { src: '試卷・小考卷', page: 'p.1', sub: '解方程式 4～6', tags: ['解4', '解5', '解6'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜小考卷 ⑥（解方程式 7～9）',
        points: [
          '這是 <b>4-2 小考卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟卷面一樣（填 / 解 / 答 / 加分），唸題號、翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '小考2', [
            { src: '試卷・小考卷', page: 'p.1', sub: '解方程式 7～9', tags: ['解7', '解8', '解9'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜小考卷 ⑦（解方程式 10，回答問題 1～3）',
        points: [
          '這是 <b>4-2 小考卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟卷面一樣（填 / 解 / 答 / 加分），唸題號、翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '小考2', [
            { src: '試卷・小考卷', page: 'p.2', sub: '解方程式 10，回答問題 1～3', tags: ['解10', '答1', '答2', '答3'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜小考卷 ⑧（回答問題 4～6）',
        points: [
          '這是 <b>4-2 小考卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟卷面一樣（填 / 解 / 答 / 加分），唸題號、翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '小考2', [
            { src: '試卷・小考卷', page: 'p.2', sub: '回答問題 4～6', tags: ['答4', '答5', '答6'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '檢討｜小考卷 ⑨（加分題 1、2）',
        points: [
          '這是 <b>4-2 小考卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟卷面一樣（填 / 解 / 答 / 加分），唸題號、翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '小考2', [
            { src: '試卷・小考卷', page: 'p.2', sub: '加分題 1、2', tags: ['加1', '加2'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '配方法｜重點提示（9 頁 PDF）',
        points: [
          '配方法的重點整理成 <b>9 頁</b>，點「開啟 PDF」按鈕，在新分頁打開。',
          '一次項係數<b>砍一半、再平方</b>，兩邊都加上去。',
          '開根號記得 <b>±</b>，再看右邊是正、0 還是負。'
        ],
        formula: { label: '配方', tex: 'x^2+bx+\\left(\\dfrac{b}{2}\\right)^2=\\left(x+\\dfrac{b}{2}\\right)^2' },
        visual: (h) => {
          const ITEMS = [
            '0　目標：變成 (x＋□)² ＝ 數',
            '1　配方：砍一半、再平方、加上去',
            '2　用配方法解方程式',
            '3　x² 項係數不是 1：先變成 1',
            '4　看右邊：兩個解、重根、無解',
            '5　反推：知道解，找方程式',
            '✓　配方法三步'
          ];
          h.innerHTML = `<div style="border:1.6px solid ${LINE};border-radius:12px;padding:12px 16px;background:#fff">`
            + `<div style="font-size:15px;color:${GREY};margin-bottom:6px">PDF 裡有這些</div>`
            + ITEMS.map((t) => `<div style="font-size:18px;color:${INK};padding:5px 0;border-top:1px solid #e2e8f0">${t}</div>`).join('')
            + `</div>`
            + `<a href="https://drive.google.com/file/d/1NT94sMXnxFdBxJYhiJf7y7kMw1H0ENm5/view?usp=sharing" target="_blank" rel="noopener"`
            + ` style="display:block;margin-top:10px;padding:12px 14px;border:1.6px solid ${BLU};border-radius:11px;background:#f5f8ff;`
            + `color:${BLU};font-size:18px;font-weight:800;text-decoration:none;text-align:center">開啟 PDF：配方法重點提示 ↗</a>`;
        },
        caption: '要連網路才打得開；PDF 在新分頁，看完關掉分頁就回到這裡。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '網路資源',
        points: [
          '影片：一元二次方程式整章、4-2 配方法。',
          '練習：一元二次方程式類題演練本。',
          '點右邊的按鈕，在新分頁打開。'
        ],
        visual: (h) => {
          const LINKS = [
            ['影片清單', '八年級｜一元二次方程式', 'https://www.youtube.com/playlist?list=PLW5DAeHkr0mg'],
            ['網頁', '一元二次方程式類題演練本', 'https://yuanjaymath.github.io/quadratic-equations/'],
            ['影片清單', '八年級 4-2 配方法播放清單', 'https://www.youtube.com/playlist?list=PLZGxnr9NDWq8']
          ];
          h.innerHTML = `<div style="width:100%">` + LINKS.map(([kind, name, url]) =>
            `<a href="${url}" target="_blank" rel="noopener"`
            + ` style="display:block;margin-bottom:12px;padding:12px 16px;border:1.6px solid ${BLU};border-radius:11px;background:#f5f8ff;text-decoration:none">`
            + `<div style="font-size:14px;color:${GREY}">${kind}</div>`
            + `<div style="font-size:19px;font-weight:800;color:${BLU};margin:2px 0">${name} ↗</div>`
            + `<div style="font-size:13px;color:${GREY};word-break:break-all">${url}</div>`
            + `</a>`).join('') + `</div>`;
        },
        caption: '要連網路才打得開；看完關掉分頁就回到這裡。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '熱身 1｜直角三角形（一）列⁠式',
        points: [
          '<span style="font-size:1.25em">直角三角形的三個邊是<b>連續整數</b>，三邊分別是多少？</span>'
        ],
        formula: { label: '等量關係<span class="pgref">2-3 畢氏定理</span>', tex: '\\text{股}^2+\\text{股}^2=\\text{斜邊}^2' },
        visual: (h) => {
          const M = { anchor: 'middle' }, ax = 110, ay = 206, by = 62, cx = 302;
          SV.stepper(h, '0 0 440 300', [
            { t: '最短的邊設為 x', d: k => `<path d="M${ax},${by} V${ay} H${cx} Z" fill="${BLU}" fill-opacity=".1" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${ax},${ay - 16} h16 v16" fill="none" stroke="${INK}" stroke-width="2"/>`
              + TX(ax - 14, (ay + by) / 2 + 7, 'x', { anchor: 'end', fs: 22, c: BLU, op: k }) },
            { t: '連續整數：另外兩邊是 x ＋ 1、x ＋ 2', d: k => TX((ax + cx) / 2, ay + 28, 'x ＋ 1', { ...M, fs: 21, c: BLU, op: k }) },
            { t: '最長的邊 x ＋ 2 是<b>斜邊</b>', d: k => `<g opacity="${k}">` + SV.seg(ax, by, cx, ay, RED, 4) + '</g>' + TX(222, 122, 'x ＋ 2', { fs: 21, c: RED, op: k }) },
            { t: '畢氏定理：兩股的平方和 ＝ 斜邊的平方', d: k => TX(220, 280, 'x² ＋ (x ＋ 1)² ＝ (x ＋ 2)²', { ...M, fs: 24, c: GRN, op: k }) }
          ]);
        },
        caption: '斜邊一定是最長的那一邊。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '熱身 1｜直角三角形（二）求⁠解',
        points: [
          '<span style="font-size:1.25em">先把三個平方都<b>展開</b>，再整理成 \\(=0\\)。</span>',
          '<span style="font-size:1.25em">邊長一定是<b>正數</b>。</span>',
          '<span style="font-size:1.25em">算出 \\(x\\) 之後，三個邊都要寫。</span>'
        ],
        formula: { label: '列出來的方程式', tex: 'x^2+(x+1)^2=(x+2)^2' },
        visual: (h) => {
          lineSteps(h, [
            ['展開', '\\(x^2+x^2+2x+1=x^2+4x+4\\)'],
            ['整理', '\\(x^2-2x-3=0\\)'],
            ['因式分解', '\\((x-3)(x+1)=0\\)'],
            ['兩個解', '\\(x=3\\) 或 \\(x=-1\\)'],
            ['選答案', '邊長不能是負的，\\(x=-1\\) 不合', RED],
            ['答', '三邊是 \\(3\\)、\\(4\\)、\\(5\\)', GRN],
            ['驗算', '\\(3^2+4^2=9+16=25=5^2\\)']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '熱身 2｜兩個連續正整數',
        points: [
          '<span style="font-size:1.25em">兩個<b>連續正整數</b>的乘積是 \\(240\\)，求這兩個數。</span>'
        ],
        formula: { label: '等量關係', tex: '\\text{小的數}\\times\\text{大的數}=240' },
        visual: (h) => {
          lineSteps(h, [
            ['設', '小的數是 \\(x\\)，大的數是 \\(x+1\\)'],
            ['列式', '\\(x(x+1)=240\\)'],
            ['整理', '\\(x^2+x-240=0\\)'],
            ['因式分解', '\\((x+16)(x-15)=0\\)，\\(x=-16\\) 或 \\(15\\)'],
            ['選答案', '題目說正整數，\\(x=-16\\) 不合', RED],
            ['答', '這兩個數是 \\(15\\)、\\(16\\)', GRN],
            ['驗算', '\\(15\\times16=240\\)']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 1｜新生編班',
        points: [
          '<span style="font-size:1.25em">七年級新生 \\(225\\) 人，每班人數一樣。</span>',
          '<span style="font-size:1.25em">每班人數恰好是<b>班級數的 \\(3\\) 倍少 \\(2\\) 人</b>。</span>',
          '<span style="font-size:1.25em">每班有多少人？</span>'
        ],
        formula: { label: '等量關係<span class="pgref">課本 印 186</span>', tex: '\\text{班級數}\\times\\text{每班人數}=225' },
        visual: (h) => {
          lineSteps(h, [
            ['設未知數', '有 \\(x\\) 班，每班 \\((3x-2)\\) 人'],
            ['列方程式', '\\(x(3x-2)=225\\)'],
            ['解方程式', '\\(3x^2-2x-225=0\\)'],
            ['', '\\((3x+25)(x-9)=0\\)，\\(x=-\\dfrac{25}{3}\\) 或 \\(9\\)'],
            ['選答案', '班級數是正整數，\\(x=-\\dfrac{25}{3}\\) 不合', RED],
            ['答', '每班 \\(3\\times9-2=25\\) 人', GRN],
            ['驗算', '\\(9\\) 班，每班 \\(25\\) 人，\\(9\\times25=225\\)']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 1 隨堂｜甲、乙兩數',
        points: [
          '<span style="font-size:1.25em">甲、乙兩數都是<b>整數</b>，乙數是甲數的 \\(2\\) 倍多 \\(3\\)。</span>',
          '<span style="font-size:1.25em">兩數的乘積是 \\(44\\)，求甲、乙兩數。</span>'
        ],
        formula: { label: '等量關係<span class="pgref">課本 印 186</span>', tex: '\\text{甲數}\\times\\text{乙數}=44' },
        visual: (h) => {
          lineSteps(h, [
            ['設未知數', '甲數是 \\(x\\)，乙數是 \\(2x+3\\)'],
            ['列方程式', '\\(x(2x+3)=44\\)'],
            ['解方程式', '\\(2x^2+3x-44=0\\)'],
            ['', '\\((x-4)(2x+11)=0\\)，\\(x=4\\) 或 \\(-\\dfrac{11}{2}\\)'],
            ['選答案', '甲數是整數，\\(x=-\\dfrac{11}{2}\\) 不合', RED],
            ['答', '甲數 \\(4\\)，乙數 \\(2\\times4+3=11\\)', GRN],
            ['驗算', '\\(4\\times11=44\\)']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 2｜戶外用餐區（一）列⁠式',
        points: [
          '<span style="font-size:1.25em">餐廳外圍一塊長方形用餐區，<b>靠餐廳的一邊不用柵欄</b>，柵欄共 \\(30\\) 公尺。</span>',
          '<span style="font-size:1.25em">垂直餐廳的邊長是 \\(x\\) 公尺，\\(x\\) 是多少時，面積恰好是 \\(100\\) 平方公尺？</span>'
        ],
        formula: { label: '等量關係<span class="pgref">課本 印 187</span>', tex: '\\text{長}\\times\\text{寬}=100' },
        visual: (h) => {
          const M = { anchor: 'middle' }, X = 126, Y = 52, W = 188, H = 118;
          SV.stepper(h, '0 0 440 300', [
            { t: '一邊靠餐廳，柵欄只圍<b>三邊</b>', d: k => `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="${AMB}" fill-opacity=".12"/>` + BOX(60, 22, 320, 30, { r: 0, fill: '#dbe6f5', stroke: INK, sw: 2 }) + TX(220, 43, '餐廳', { ...M, fs: 17 })
              + `<path d="M${X},${Y} v${H} h${W} v${-H}" fill="none" stroke="${AMB}" stroke-width="5" opacity="${k}"/>` + TX(220, Y + H / 2 + 7, '用餐區', { ...M, fs: 19, c: AMB }) },
            { t: '垂直餐廳的兩邊都是 x', d: k => TX(X - 14, Y + H / 2 + 7, 'x', { anchor: 'end', fs: 23, c: BLU, op: k }) + TX(X + W + 14, Y + H / 2 + 7, 'x', { fs: 23, c: BLU, op: k }) },
            { t: '柵欄 30 扣掉兩段 x，剩下的是另一邊', d: k => TX(220, Y + H + 28, '30 − 2x', { ...M, fs: 22, c: RED, op: k }) },
            { t: '長 × 寬 ＝ 100', d: k => TX(220, 232, '面積 ＝ 100', { ...M, fs: 18, c: GREY, op: k }) + TX(220, 274, 'x(30 − 2x) ＝ 100', { ...M, fs: 25, c: GRN, op: k }) }
          ]);
        },
        caption: '柵欄圍三邊：另一邊還剩多長？'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 2｜戶外用餐區（二）求⁠解',
        points: [
          '<span style="font-size:1.25em">展開、移項，再同除以 \\(-2\\)。</span>',
          '<span style="font-size:1.25em">兩個解都要<b>代回去</b>看另一邊的長度。</span>'
        ],
        formula: { label: '列出來的方程式<span class="pgref">課本 印 187</span>', tex: 'x(30-2x)=100' },
        visual: (h) => {
          lineSteps(h, [
            ['展開', '\\(30x-2x^2=100\\)'],
            ['整理', '\\(x^2-15x+50=0\\)'],
            ['因式分解', '\\((x-10)(x-5)=0\\)，\\(x=10\\) 或 \\(5\\)'],
            ['檢查 10', '另一邊 \\(30-2\\times10=10\\)，\\(10\\times10=100\\)，合'],
            ['檢查 5', '另一邊 \\(30-2\\times5=20\\)，\\(5\\times20=100\\)，合'],
            ['答', '\\(x\\) 可以是 \\(10\\) 或 \\(5\\)', GRN]
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '會考題（105）｜六邊形（一）列⁠式',
        points: [
          '<span style="font-size:1.25em">甲、乙是長方形，丙、丁是<b>等腰直角三角形</b>。甲、乙的面積和＝丙、丁的面積和。</span>',
          '<span style="font-size:1.25em">丙的一股長 \\(2\\)，丁的面積比丙小，丁的一股長是多少？</span>',
          '<span style="font-size:1.25em"><span style="white-space:nowrap">(A) \\(\\frac{1}{2}\\)</span>　 <span style="white-space:nowrap">(B) \\(\\frac{3}{5}\\)</span>　 <span style="white-space:nowrap">(C) \\(2-\\sqrt{3}\\)</span>　 <span style="white-space:nowrap">(D) \\(4-2\\sqrt{3}\\)</span></span>'
        ],
        formula: { label: '等量關係<span class="pgref">105 會考</span>', tex: '\\text{甲}+\\text{乙}=\\text{丙}+\\text{丁}' },
        visual: (h) => {
          const M = { anchor: 'middle' };
          const P = (pts, c, o = .16) => `<polygon points="${pts}" fill="${c}" fill-opacity="${o}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
          SV.stepper(h, '0 0 440 300', [
            { t: '兩個長方形、兩個等腰直角三角形', d: () => P('65,205 24,163 178,9 220,50', GRN) + P('375,205 416,163 262,9 220,50', GRN) + P('65,205 220,50 375,205', BLU) + P('178,9 262,9 220,50', VIO)
              + TX(130, 102, '甲', { ...M, fs: 21, c: GRN }) + TX(310, 102, '乙', { ...M, fs: 21, c: GRN }) + TX(220, 172, '丙', { ...M, fs: 24, c: BLU }) + TX(220, 28, '丁', { ...M, fs: 17, c: VIO }) },
            { t: '丙的兩股都是 2；丁的一股設為 x，兩股都是 x', d: k => `<g opacity="${k}">` + SV.seg(65, 205, 220, 50, BLU, 4) + SV.seg(375, 205, 220, 50, BLU, 4) + SV.seg(178, 9, 220, 50, RED, 4) + SV.seg(262, 9, 220, 50, RED, 4) + '</g>'
              + TX(164, 140, '2', { ...M, fs: 21, c: BLU, op: k }) + TX(276, 140, '2', { ...M, fs: 21, c: BLU, op: k }) + TX(184, 45, 'x', { ...M, fs: 20, c: RED, op: k }) + TX(256, 45, 'x', { ...M, fs: 20, c: RED, op: k }) },
            { t: '甲、乙的長是 2、寬是 x，面積都是 2x', d: k => TX(92, 142, '2x', { ...M, fs: 21, c: GRN, op: k }) + TX(348, 142, '2x', { ...M, fs: 21, c: GRN, op: k }) },
            { t: '面積和相等', d: k => TX(220, 238, '丙 ＝ ½ × 2 × 2 ＝ 2，丁 ＝ ½ × x × x', { ...M, fs: 18, c: GREY, op: k }) + TX(220, 280, '2x ＋ 2x ＝ 2 ＋ ½x²', { ...M, fs: 25, c: GRN, op: k }) }
          ]);
        },
        caption: '甲、乙的邊，就是丙、丁的股。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '會考題（105）｜六邊形（二）求⁠解',
        points: [
          '<span style="font-size:1.25em">兩邊同乘以 \\(2\\)，先把 \\(\\frac{1}{2}\\) 去掉。</span>',
          '<span style="font-size:1.25em">不能用整數分解，用<b>公式解</b>或<b>配方法</b>。</span>',
          '<span style="font-size:1.25em">丁比丙小，所以 \\(x\\) 要比 \\(2\\) 小。</span>'
        ],
        formula: { label: '列出來的方程式<span class="pgref">105 會考</span>', tex: '2x+2x=2+\\tfrac{1}{2}x^2' },
        visual: (h) => {
          lineSteps(h, [
            ['同乘 2', '\\(8x=4+x^2\\)'],
            ['整理', '\\(x^2-8x+4=0\\)'],
            ['公式解', '\\(x=\\dfrac{8\\pm\\sqrt{64-16}}{2}=\\dfrac{8\\pm4\\sqrt{3}}{2}\\)'],
            ['化簡', '\\(x=4\\pm2\\sqrt{3}\\)'],
            ['選答案', '\\(4+2\\sqrt{3}\\) 比 \\(2\\) 大，不合', RED],
            ['答', '\\(x=4-2\\sqrt{3}\\)，選 (D)', GRN],
            ['計算機', '\\(4-2\\sqrt{3}\\) 約等於 \\(0.54\\)，比 \\(2\\) 小']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 3｜護城河（一）列式',
        points: [
          '<span style="font-size:1.25em">邊長 \\(100\\) 公尺的正方形城堡，外圍挖一圈<b>等寬</b>的護城河。</span>',
          '<span style="font-size:1.25em">護城河的面積要和城堡的面積<b>相等</b>，河要挖多寬？</span>'
        ],
        formula: { label: '等量關係<span class="pgref">課本 印 188</span>', tex: '\\text{護城河面積}=\\text{城堡面積}' },
        visual: (h) => {
          const M = { anchor: 'middle' }, X0 = 46, Y0 = 58, A = 130, R = 27, B = A + 2 * R;
          const river = `M${X0},${Y0} h${B} v${B} h${-B} z M${X0 + R},${Y0 + R} v${A} h${A} v${-A} z`;
          SV.stepper(h, '0 0 440 300', [
            { t: '先畫城堡：邊長 100', d: k => `<rect x="${X0 + R}" y="${Y0 + R}" width="${A}" height="${A}" fill="#fbdcd0" stroke="${AMB}" stroke-width="2" opacity="${k}"/>`
              + TX(X0 + B / 2, Y0 + B / 2 + 8, '城堡', { ...M, fs: 20, c: AMB, op: k }) + TX(X0 + B / 2, Y0 + R + 22, '100', { ...M, fs: 18, op: k }) },
            { t: '外圍挖一圈河，寬設為 x', d: k => `<path d="${river}" fill="${BLU}" fill-opacity=".2" stroke="${BLU}" stroke-width="2" opacity="${k}"/>`
              + [[X0 + R / 2, Y0 + B / 2 + 6], [X0 + B - R / 2, Y0 + B / 2 + 6], [X0 + B / 2, Y0 + R / 2 + 6], [X0 + B / 2, Y0 + B - R / 2 + 6]].map(([x, y]) => TX(x, y, 'x', { ...M, fs: 19, c: BLU, op: k })).join('') },
            { t: '大正方形的邊長：左右<b>各多一段 x</b>', d: k => `<g opacity="${k}">` + SV.seg(X0, 46, X0 + B, 46, RED, 2.5) + SV.seg(X0, 40, X0, 52, RED, 2.5) + SV.seg(X0 + B, 40, X0 + B, 52, RED, 2.5) + '</g>'
              + TX(X0 + B / 2, 34, '100 ＋ 2x', { ...M, fs: 20, c: RED, op: k }) + TX(336, 92, 'x ＋ 100 ＋ x', { ...M, fs: 19, c: RED, op: k }) + TX(336, 120, '＝ 100 ＋ 2x', { ...M, fs: 19, c: RED, op: k }) },
            { t: '護城河 ＝ 大正方形 − 城堡，和城堡相等', d: k => TX(336, 172, '大正方形 − 城堡', { ...M, fs: 18, c: BLU, op: k }) + TX(336, 200, '＝ 城堡', { ...M, fs: 18, c: AMB, op: k })
              + TX(220, 284, '(100 ＋ 2x)² − 100² ＝ 100²', { ...M, fs: 23, c: GRN, op: k }) }
          ]);
        },
        caption: '邊長要加<b>兩段</b> \\(x\\)，不是一段。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 3｜護城河（二）求解',
        points: [
          '<span style="font-size:1.25em">把 \\(100^2\\) 移到右邊，變成「平方＝一個數」，直接開平方。</span>',
          '<span style="font-size:1.25em">開平方，正負都要寫。</span>',
          '<span style="font-size:1.25em">河的寬度一定是<b>正數</b>。</span>'
        ],
        formula: { label: '列出來的方程式<span class="pgref">課本 印 188</span>', tex: '(100+2x)^2-100^2=100^2' },
        visual: (h) => {
          lineSteps(h, [
            ['移項', '\\((100+2x)^2=2\\times100^2\\)'],
            ['開平方', '\\(100+2x=\\pm100\\sqrt{2}\\)'],
            ['移項', '\\(2x=-100\\pm100\\sqrt{2}\\)'],
            ['同除以 2', '\\(x=-50\\pm50\\sqrt{2}\\)'],
            ['選答案', '\\(x=-50-50\\sqrt{2}\\lt 0\\)（不合）', RED],
            ['答', '河寬 \\((-50+50\\sqrt{2})\\) 公尺', GRN],
            ['計算機', '\\(-50+50\\sqrt{2}\\) 約等於 \\(20.71\\)']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 3 隨堂｜黃色條紋（一）列式',
        points: [
          '<span style="font-size:1.25em">畫布長 \\(40\\)、寬 \\(30\\) 公分，畫兩條互相垂直的<b>等寬</b>黃色條紋。</span>',
          '<span style="font-size:1.25em">藍色面積要<b>等於</b>黃色面積，條紋寬幾公分？</span>'
        ],
        formula: { label: '等量關係<span class="pgref">課本 印 188</span>', tex: '\\text{藍色面積}=\\text{黃色面積}' },
        visual: (h) => {
          const M = { anchor: 'middle' }, X = 40, Y = 38, W = 256, H = 192, w = 34;
          const flag = (t) => {
            const vx = X + 80 * (1 - t), hy = Y + 76 * (1 - t);
            return `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#8ec5f0"/><rect x="${vx}" y="${Y}" width="${w}" height="${H}" fill="#ffe14d"/><rect x="${X}" y="${hy}" width="${W}" height="${w}" fill="#ffe14d"/>`
              + `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="none" stroke="${INK}" stroke-width="2"/>`
              + TX(X + W / 2, Y - 10, '40', { ...M, fs: 19 }) + TX(X - 8, Y + H / 2 + 7, '30', { anchor: 'end', fs: 19 })
              + TX(vx + w / 2, Y + H - 12, 'x', { ...M, fs: 20, c: RED }) + TX(X + W - 16, hy + w / 2 + 7, 'x', { ...M, fs: 20, c: RED });
          };
          const cut = (k) => `<rect x="${X + w}" y="${Y + w}" width="${W - w}" height="${H - w}" fill="none" stroke="${BLU}" stroke-width="3.5" opacity="${k}"/>`
            + TX(X + w + (W - w) / 2, Y + H - 14, '40 − x', { ...M, fs: 20, c: BLU, op: k }) + TX(X + W - 10, Y + w + (H - w) / 2 + 7, '30 − x', { anchor: 'end', fs: 20, c: BLU, op: k });
          const side = (k) => TX(368, 104, '藍 ＝ 黃', { ...M, fs: 19, op: k }) + TX(368, 134, '藍色是整張', { ...M, fs: 18, c: BLU, op: k }) + TX(368, 160, '的一半', { ...M, fs: 18, c: BLU, op: k });
          SV.stepper(h, '0 0 440 300', [
            { t: '條紋寬設為 x', d: () => flag(0) },
            { t: '兩條條紋<b>推到邊上</b>，面積不變', d: k => flag(k) },
            { t: '四塊藍色拼成一個長方形', d: k => flag(1) + cut(k) },
            { t: '藍色是整張的一半', d: k => flag(1) + cut(1) + side(k) + TX(220, 280, '(40 − x)(30 − x) ＝ ½ × 40 × 30', { ...M, fs: 22, c: GRN, op: k }) }
          ], { acc: false });
        },
        caption: '推之前藍色有四塊；推到邊上，只要算一塊。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 3 隨堂｜黃色條紋（二）求解',
        points: [
          '<span style="font-size:1.25em">右邊先算出來：\\(\\frac{1}{2}\\times40\\times30=600\\)。</span>',
          '<span style="font-size:1.25em">展開、移項，整理成 \\(=0\\)，再因式分解。</span>',
          '<span style="font-size:1.25em">條紋不能比畫布還寬。</span>'
        ],
        formula: { label: '列出來的方程式<span class="pgref">課本 印 188</span>', tex: '(40-x)(30-x)=\\tfrac{1}{2}\\times40\\times30' },
        visual: (h) => {
          lineSteps(h, [
            ['展開', '\\(1200-70x+x^2=600\\)'],
            ['整理', '\\(x^2-70x+600=0\\)'],
            ['因式分解', '\\((x-60)(x-10)=0\\)'],
            ['兩個解', '\\(x=60\\) 或 \\(x=10\\)'],
            ['選答案', '畫布寬只有 \\(30\\)，\\(x=60\\) 不合', RED],
            ['答', '條紋寬 \\(10\\) 公分', GRN],
            ['驗算', '藍色 \\(30\\times20=600\\)，是 \\(1200\\) 的一半']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 3 類題｜往外、往內挖',
        points: [
          '<span style="font-size:1.25em">先找<b>原來那一塊</b>：題目給邊長的是哪一塊？</span>',
          '<span style="font-size:1.25em"><b>往外挖</b>：原來的在裡面，外圍變大，邊長<b>加兩段</b>。</span>',
          '<span style="font-size:1.25em"><b>往內挖</b>：原來的在外面，剩下的變小，邊長<b>減兩段</b>。</span>'
        ],
        formula: { label: '挖一圈，左右各一段<span class="pgref">配合例題 3</span>', tex: '\\text{往外：}+2\\text{ 段}\\qquad\\text{往內：}-2\\text{ 段}' },
        visual: (h) => {
          const M = { anchor: 'middle' }, A = 108, r = 22, Y = 80, XL = 56, XR = 276;
          const ring = (x, y, w, c, k) => `<path d="M${x},${y} h${w} v${w} h${-w} z M${x + r},${y + r} v${w - 2 * r} h${w - 2 * r} v${-(w - 2 * r)} z" fill="${c}" fill-opacity=".3" stroke="${c}" stroke-width="2" opacity="${k}"/>`;
          const base = (x) => `<rect x="${x}" y="${Y}" width="${A}" height="${A}" fill="#fbf3dc" stroke="${INK}" stroke-width="2.5"/>`;
          const ones = (x1, x2, k) => [x1, x2].map(x => TX(x, Y + A / 2 + 6, '1', { ...M, fs: 18, c: RED, op: k })).join('');
          SV.stepper(h, '0 0 440 300', [
            { t: '兩塊地一樣大，邊長都是 10', d: k => base(XL) + base(XR) + [XL, XR].map(x => `<g opacity="${k}">` + SV.seg(x, 43, x + 36, 43, INK, 2) + SV.seg(x + A - 36, 43, x + A, 43, INK, 2) + SV.seg(x, 37, x, 49, INK, 2) + SV.seg(x + A, 37, x + A, 49, INK, 2) + '</g>' + TX(x + A / 2, 50, '10', { ...M, fs: 20, op: k }) + TX(x + A / 2, Y + A / 2 + 7, x === XL ? '原來' : '', { ...M, fs: 18, op: k })).join('')
              + TX(XL + A / 2, 22, '往外挖', { ...M, fs: 21, c: BLU, op: k }) + TX(XR + A / 2, 22, '往內挖', { ...M, fs: 21, c: GRN, op: k }) },
            { t: '各挖一圈，寬都是 1', d: k => ring(XL - r, Y - r, A + 2 * r, BLU, k) + ones(XL - r / 2, XL + A + r / 2, k) + ring(XR, Y, A, GREY, k) + ones(XR + r / 2, XR + A - r / 2, k) },
            { t: '往外：外圍變大；往內：剩下的變小', d: k => TX(XL + A / 2, 238, '10 ＋ 1 ＋ 1 ＝ 12', { ...M, fs: 20, c: BLU, op: k }) + TX(XR + A / 2, 238, '10 − 1 − 1 ＝ 8', { ...M, fs: 20, c: GRN, op: k }) + TX(XR + A / 2, Y + A / 2 + 7, '剩 8', { ...M, fs: 18, c: GRN, op: k }) },
            { t: '換成題目的數字，也是左右各一段', d: k => TX(XL + A / 2, 268, '護城河外圍', { ...M, fs: 17, op: k }) + TX(XL + A / 2, 292, '100 ＋ 2x', { ...M, fs: 20, c: BLU, op: k })
              + TX(XR + A / 2, 268, '菜園的寬（路寬 2）', { ...M, fs: 17, op: k }) + TX(XR + A / 2, 292, 'x − 2 − 2 ＝ x − 4', { ...M, fs: 20, c: GRN, op: k }) }
          ]);
        },
        caption: '看題目的字：「<b>外圍</b>挖一圈」是往外，「<b>內部</b>周圍開一條路」是往內。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 3 類題｜菜園是農地的四分之三',
        points: [
          '<span style="font-size:1.25em">「道路是菜園的 \\(\\frac{1}{3}\\)」：菜園分 \\(3\\) 份，道路就是 \\(1\\) 份。</span>',
          '<span style="font-size:1.25em">農地＝菜園＋道路，一共 \\(3+1=4\\) 份。</span>',
          '<span style="font-size:1.25em">菜園占 \\(4\\) 份裡的 \\(3\\) 份，就是農地的 \\(\\frac{3}{4}\\)。</span>'
        ],
        formula: { label: '用份數看<span class="pgref">配合例題 3</span>', tex: '\\text{菜園面積}=\\tfrac{3}{4}\\times\\text{農地面積}' },
        visual: (h) => {

          const M = { anchor: 'middle' }, s = 5.4, X = 24, Y = 16, W = 32 * s, H = 28 * s, r = 2 * s, gw = (W - 2 * r) / 3, ROAD = '#94a3b8', GAR = '#d7ebe2';
          const road = `M${X},${Y} h${W} v${H} h${-W} z M${X + r},${Y + r} v${H - 2 * r} h${W - 2 * r} v${-(H - 2 * r)} z`;
          const bx = (i) => 62 + i * 79;
          const cell = (i, c, t, k) => BOX(bx(i), 192, 79, 34, { r: 0, fill: c, stroke: INK, sw: 1.8, op: k }) + TX(bx(i) + 39.5, 215, t, { ...M, fs: 17, op: k });
          SV.stepper(h, '0 0 440 300', [
            { t: '農地 ＝ 菜園 ＋ 道路', d: k => `<rect x="${X + r}" y="${Y + r}" width="${W - 2 * r}" height="${H - 2 * r}" fill="${GAR}" opacity="${k}"/><path d="${road}" fill="${ROAD}" stroke="${INK}" stroke-width="1.5" opacity="${k}"/>`
              + BOX(228, 24, 22, 22, { r: 3, fill: GAR, stroke: INK, sw: 1.2, op: k }) + TX(258, 42, '菜園', { fs: 18, op: k }) + BOX(320, 24, 22, 22, { r: 3, fill: ROAD, stroke: INK, sw: 1.2, op: k }) + TX(350, 42, '道路', { fs: 18, op: k }) },
            { t: '菜園分成 3 份，每一份都和道路<b>一樣大</b>', d: k => [1, 2].map(i => `<line x1="${X + r + gw * i}" y1="${Y + r}" x2="${X + r + gw * i}" y2="${Y + H - r}" stroke="${GRN}" stroke-width="2.5" stroke-dasharray="6 4" opacity="${k}"/>`).join('')
              + [0, 1, 2].map(i => TX(X + r + gw * (i + 0.5), Y + H / 2 + 6, '1 份', { ...M, fs: 17, c: GRN, op: k })).join('')
              + TX(228, 84, '道路 ＝ ⅓ × 菜園', { fs: 19, op: k }) + TX(228, 114, '道路 1 份，菜園 3 份', { fs: 18, c: GRN, op: k }) },
            { t: '排成一排：農地一共 4 份', d: k => [0, 1, 2].map(i => cell(i, GAR, '菜園', k)).join('') + cell(3, ROAD, '道路', k) + TX(228, 146, '農地 ＝ 3 ＋ 1 ＝ 4 份', { fs: 18, c: RED, op: k }) },
            { t: '4 份裡，菜園占 3 份', d: k => `<g opacity="${k}">` + SV.seg(bx(0), 238, bx(3), 238, GRN, 2.5) + SV.seg(bx(0), 232, bx(0), 244, GRN, 2.5) + SV.seg(bx(3), 232, bx(3), 244, GRN, 2.5) + '</g>'
              + TX(220, 280, '菜園 ＝ ¾ × 農地', { ...M, fs: 24, c: GRN, op: k }) }
          ]);
        },
        caption: '道路是<b>菜園</b>的 \\(\\frac{1}{3}\\)，但是只占<b>農地</b>的 \\(\\frac{1}{4}\\)。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 3 類題｜農地和菜園（一）列式',
        points: [
          '<span style="font-size:1.25em">長方形農地，長比寬多 \\(4\\) 公尺。在農地<b>內部</b>周圍開一條寬 \\(2\\) 公尺的道路，剩下的做菜園。</span>',
          '<span style="font-size:1.25em">道路面積是菜園面積的<b>三分之一</b>，農地的長、寬各是多少公尺？</span>'
        ],
        formula: { label: '等量關係<span class="pgref">配合例題 3</span>', tex: '\\text{道路面積}=\\tfrac{1}{3}\\times\\text{菜園面積}' },
        visual: (h) => {
          const M = { anchor: 'middle' }, X = 50, Y = 40, W = 208, H = 182, r = 24;
          const road = `M${X},${Y} h${W} v${H} h${-W} z M${X + r},${Y + r} v${H - 2 * r} h${W - 2 * r} v${-(H - 2 * r)} z`;
          const part = (i, c, t, k) => BOX(282 + i * 37, 170, 37, 32, { r: 0, fill: c, stroke: INK, sw: 1.5, op: k }) + (t ? TX(300.5 + i * 37, 192, t, { ...M, fs: 16, op: k }) : '');
          SV.stepper(h, '0 0 440 300', [
            { t: '寬設為 x，長就是 x ＋ 4', d: k => `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`
              + TX(X + W / 2, Y - 12, 'x ＋ 4', { ...M, fs: 20, op: k }) + TX(X - 10, Y + H / 2 + 7, 'x', { anchor: 'end', fs: 20, op: k }) },
            { t: '路在<b>裡面</b>：左右各 2、上下各 2', d: k => `<path d="${road}" fill="#94a3b8" fill-opacity=".55" stroke="${INK}" stroke-width="1.5" opacity="${k}"/>`
              + [[X + r / 2, Y + H / 2 + 6], [X + W - r / 2, Y + H / 2 + 6], [X + W / 2, Y + r / 2 + 6], [X + W / 2, Y + H - r / 2 + 6]].map(([x, y]) => TX(x, y, '2', { ...M, fs: 18, c: RED, op: k })).join('') },
            { t: '菜園的長、寬都要扣<b>兩段</b> 2', d: k => `<rect x="${X + r}" y="${Y + r}" width="${W - 2 * r}" height="${H - 2 * r}" fill="${GRN}" fill-opacity=".14" opacity="${k}"/>` + TX(X + W / 2, Y + H / 2 - 8, '菜園', { ...M, fs: 19, c: GRN, op: k }) + TX(X + W / 2, Y + H / 2 + 20, 'x(x − 4)', { ...M, fs: 20, c: GRN, op: k })
              + TX(355, 66, '長：x ＋ 4 − 4', { ...M, fs: 18, c: GRN, op: k }) + TX(355, 92, '＝ x', { ...M, fs: 18, c: GRN, op: k }) + TX(355, 124, '寬：x − 4', { ...M, fs: 18, c: GRN, op: k }) },
            { t: '道路 1 份、菜園 3 份，農地就是 4 份', d: k => part(0, '#cbd5e1', '路', k) + [1, 2, 3].map(i => part(i, '#d7ebe2', i === 2 ? '菜園' : '', k)).join('')
              + TX(220, 254, '農地 × 3 ＝ 菜園 × 4', { ...M, fs: 18, c: GREY, op: k }) + TX(220, 288, '3x(x ＋ 4) ＝ 4x(x − 4)', { ...M, fs: 23, c: GRN, op: k }) }
          ]);
        },
        caption: '例題 3 的河在<b>外面</b>，兩段要加；這一題的路在<b>裡面</b>，兩段要扣。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 3 類題｜農地和菜園（二）求解',
        points: [
          '<span style="font-size:1.25em">展開、移項，整理成 \\(=0\\)。</span>',
          '<span style="font-size:1.25em">不要兩邊同除以 \\(x\\)，用<b>提公因式</b>。</span>',
          '<span style="font-size:1.25em">農地的寬不能是 \\(0\\)。</span>'
        ],
        formula: { label: '列出來的方程式<span class="pgref">配合例題 3</span>', tex: '3x(x+4)=4x(x-4)' },
        visual: (h) => {
          lineSteps(h, [
            ['展開', '\\(3x^2+12x=4x^2-16x\\)'],
            ['整理', '\\(x^2-28x=0\\)'],
            ['提公因式', '\\(x(x-28)=0\\)'],
            ['兩個解', '\\(x=0\\) 或 \\(x=28\\)'],
            ['選答案', '寬不能是 \\(0\\)，\\(x=0\\) 不合', RED],
            ['答', '寬 \\(28\\) 公尺，長 \\(28+4=32\\) 公尺', GRN],
            ['驗算', '菜園 \\(28\\times24=672\\)，道路 \\(896-672=224=\\frac{1}{3}\\times672\\)']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 4｜團購餐券（一）列式',
        points: [
          '<span style="font-size:1.25em">網路團購餐券：基本 \\(10\\) 張，每張 \\(700\\) 元。</span>',
          '<span style="font-size:1.25em">超過 \\(10\\) 張時，每增加 \\(1\\) 張，<b>每一張都</b>便宜 \\(10\\) 元（含基本的 \\(10\\) 張）。</span>',
          '<span style="font-size:1.25em">每筆<b>限購 \\(40\\) 張</b>。</span>',
          '<span style="font-size:1.25em">(1) 花了 \\(15000\\) 元，買了幾張？</span>'
        ],
        formula: { label: '等量關係<span class="pgref">課本 印 189</span>', tex: '\\text{張數}\\times\\text{單價}=\\text{總價}' },
        visual: (h) => {
          priceTable(h, ['張數', '單價（元）'], [['10', '700'], ['11', '690'], ['12', '680'], ['10 ＋ x', '700 − 10x']],
            ['基本張數：10 張，每張 700 元', '多買 1 張、2 張，看單價怎麼變', '多買 x 張：張數加 x，單價少 10x', '張數 × 單價 ＝ 總價'],
            ['張數 × 單價 ＝ 15000', '(10 ＋ x)(700 − 10x) ＝ 15000']);
        },
        caption: '\\(x\\) 是<b>多買</b>的張數，不是全部的張數。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 4｜團購餐券（二）求解',
        points: [
          '<span style="font-size:1.25em">先展開，移項整理成 \\(=0\\)，再同除以 \\(-10\\)。</span>',
          '<span style="font-size:1.25em">算出 \\(x\\) 之後，張數是 \\(10+x\\)。</span>',
          '<span style="font-size:1.25em">回頭看廣告：<b>限購 \\(40\\) 張</b>。</span>'
        ],
        formula: { label: '列出來的方程式<span class="pgref">課本 印 189</span>', tex: '(10+x)(700-10x)=15000' },
        visual: (h) => {
          lineSteps(h, [
            ['展開', '\\(7000+600x-10x^2=15000\\)'],
            ['整理', '\\(-10x^2+600x-8000=0\\)'],
            ['同除 −10', '\\(x^2-60x+800=0\\)'],
            ['因式分解', '\\((x-20)(x-40)=0\\)，\\(x=20\\) 或 \\(40\\)'],
            ['選答案', '\\(10+40=50\\) 張，超過限購（不合）', RED],
            ['答', '\\(10+20=30\\) 張', GRN],
            ['驗算', '\\(30\\) 張，每張 \\(700-200=500\\) 元，\\(30\\times500=15000\\)']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 4｜團購餐券（三）20000 元？',
        points: [
          '<span style="font-size:1.25em">(2) 某公司負責購買的人，算出需要 \\(20000\\) 元，計畫買幾張？</span>',
          '<span style="font-size:1.25em">列式的方法一樣，只換總價。</span>',
          '<span style="font-size:1.25em">數字不好分解，先看<b>判別式</b> \\(b^2-4ac\\)。</span>'
        ],
        formula: { label: '列出來的方程式<span class="pgref">課本 印 189</span>', tex: '(10+x)(700-10x)=20000' },
        visual: (h) => {
          lineSteps(h, [
            ['展開', '\\(7000+600x-10x^2=20000\\)'],
            ['整理', '\\(x^2-60x+1300=0\\)'],
            ['判別式', '\\(b^2-4ac=(-60)^2-4\\times1\\times1300\\)'],
            ['', '\\(=3600-5200=-1600\\lt 0\\)', RED],
            ['無解', '沒有任何張數的總價是 \\(20000\\) 元'],
            ['答', '負責購買的人<b>算錯了</b>，無法得知要買幾張', GRN]
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 4 隨堂｜花了 16000 元',
        points: [
          '<span style="font-size:1.25em">同一則廣告：基本 \\(10\\) 張、每張 \\(700\\) 元；每多 \\(1\\) 張，每張便宜 \\(10\\) 元；限購 \\(40\\) 張。</span>',
          '<span style="font-size:1.25em">校友會花了 \\(16000\\) 元，買了幾張？</span>'
        ],
        formula: { label: '等量關係<span class="pgref">課本 印 189</span>', tex: '\\text{張數}\\times\\text{單價}=\\text{總價}' },
        visual: (h) => {
          lineSteps(h, [
            ['設', '多買 \\(x\\) 張：\\((10+x)\\) 張，每張 \\((700-10x)\\) 元'],
            ['列式', '\\((10+x)(700-10x)=16000\\)'],
            ['整理', '\\(x^2-60x+900=0\\)'],
            ['因式分解', '\\((x-30)^2=0\\)，\\(x=30\\)（重根）'],
            ['檢查', '\\(10+30=40\\) 張，剛好是限購的張數，可以'],
            ['答', '買了 \\(40\\) 張', GRN],
            ['驗算', '\\(40\\) 張，每張 \\(700-300=400\\) 元，\\(40\\times400=16000\\)']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 4 類題｜多 1 人，每個人都便宜',
        points: [
          '<span style="font-size:1.25em">總收入＝人數 × 每人團費，就像長方形的<b>面積</b>。</span>',
          '<span style="font-size:1.25em">多 \\(1\\) 人：人數多 \\(1\\)，圖形變<b>寬</b>。</span>',
          '<span style="font-size:1.25em">同時<b>每個人</b>都少付 \\(1000\\) 元，圖形變<b>矮</b>。</span>'
        ],
        formula: { label: '兩個數一起變<span class="pgref">配合例題 4</span>', tex: '\\text{人數變多，每人團費變少}' },
        visual: (h) => {
          const M = { anchor: 'middle' }, X = 84, YB = 214, W = 180, H = 160;
          const pic = (dw, dh, k, lw, lh) => `<rect x="${X}" y="${YB - H}" width="${W}" height="${H}" fill="none" stroke="${GREY}" stroke-width="1.5" stroke-dasharray="5 4"/>`
            + `<rect x="${X}" y="${YB - H + dh * k}" width="${W}" height="${H - dh * k}" fill="#dbe7fb"/>`
            + (dw ? `<rect x="${X + W}" y="${YB - H + dh * k}" width="${dw * (dh ? 1 : k)}" height="${H - dh * k}" fill="#f8d9a8"/>` : '')
            + (dh ? `<rect x="${X}" y="${YB - H}" width="${W + dw}" height="${dh * k}" fill="${RED}" fill-opacity=".16" stroke="${RED}" stroke-width="1.5" stroke-dasharray="5 4"/>` + TX(X + W / 2, YB - H + dh / 2 + 7, lh, { ...M, fs: 18, c: RED, op: k }) : '')
            + `<rect x="${X}" y="${YB - H + dh * k}" width="${W + dw * (dh ? 1 : k)}" height="${H - dh * k}" fill="none" stroke="${INK}" stroke-width="2.2"/>`
            + TX(X + W / 2, YB + 24, '20 人', { ...M, fs: 19 }) + (dw ? TX(X + W + dw / 2 + 4, YB + 24, lw, { ...M, fs: 19, c: AMB, op: dh ? 1 : k }) : '');
          const left = (t, c) => TX(X - 8, YB - 58, t, { anchor: 'end', fs: 19, c: c || INK }) + TX(X - 8, YB - 34, '元', { anchor: 'end', fs: 17, c: c || INK });
          const side = (a, k) => a.map(([t, c], i) => TX(338, 92 + i * 30, t, { fs: 18, c: c || INK, op: k })).join('');
          SV.stepper(h, '0 0 440 300', [
            { t: '基本：20 人，每人 35000 元', d: k => pic(0, 0, k) + left('35000') + TX(X + W / 2, YB - 74, '總收入', { ...M, fs: 20, c: BLU }) + TX(220, 284, '20 × 35000', { ...M, fs: 23, c: GRN, op: k }) },
            { t: '先看人數：多 1 人，變<b>寬</b>', d: k => pic(36, 0, k, '＋1') + left('35000') + side([['20 ＋ 1', AMB], ['＝ 21 人', AMB]], k) },
            { t: '優惠：21 個人，<b>每個人</b>都少 1000', d: k => pic(36, 28, k, '＋1', '每個人都 −1000') + left('34000') + side([['20 ＋ 1', AMB], ['＝ 21 人', AMB], ['每人', RED], ['34000 元', RED]], k) + TX(220, 284, '21 × 34000', { ...M, fs: 23, c: GRN, op: k }) },
            { t: '多 x 人：人數多 x，每個人都少 1000x', d: k => pic(62, 50, k, '＋x', '每個人都 −1000x') + side([['人數', AMB], ['20 ＋ x', AMB]], k) + TX(220, 284, '(20 ＋ x)(35000 − 1000x)', { ...M, fs: 23, c: GRN, op: k }) }
          ], { acc: false });
        },
        caption: '不是只有新來的那個人便宜，<b>原來的 \\(20\\) 個人也一起便宜</b>。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 4 類題｜團購和旅行團，同一個句型',
        points: [
          '<span style="font-size:1.25em">讀題先圈三個數：<b>基本人數</b>、<b>基本費用</b>、<b>每多 1 人便宜多少</b>。</span>',
          '<span style="font-size:1.25em">設多了 \\(x\\) 人，每人就便宜「優惠 × \\(x\\)」。</span>',
          '<span style="font-size:1.25em">套進句型，最後等於<b>總收入</b>（總價）。</span>'
        ],
        formula: { label: '句型<span class="pgref">配合例題 4</span>', tex: '\\begin{aligned}&(\\text{基本人數}+x)\\\\&\\times(\\text{基本費用}-\\text{優惠}\\times x)\\end{aligned}' },
        visual: (h) => {
          const M = { anchor: 'middle' }, C = [88, 226, 358], y0 = 78, rh = 34;
          const row = (i, a, col, k) => (i % 2 ? '' : `<rect x="8" y="${y0 + i * rh}" width="424" height="${rh}" fill="#f4f6fa" opacity="${k}"/>`)
            + a.map((t, j) => TX(C[j], y0 + i * rh + 24, t, { ...M, fs: j ? 19 : 17, c: j ? col : INK, op: k })).join('');
          SV.stepper(h, '0 0 440 300', [
            { t: '先記句型：<b>人數變多</b>，<b>每人變便宜</b>', d: k => TX(220, 24, '(基本人數 ＋ 多的人數)', { ...M, fs: 19, c: AMB, op: k }) + TX(220, 52, '× (基本費用 − 每人便宜的錢)', { ...M, fs: 19, c: RED, op: k }) },
            { t: '圈出基本人數、基本費用', d: k => row(0, ['', '團購餐券', '旅行團'], BLU, k) + row(1, ['基本人數（張數）', '10 張', '20 人'], AMB, k) + row(2, ['基本費用', '700 元', '35000 元'], INK, k) },
            { t: '圈出優惠：多 1 個便宜多少，多 x 個就乘 x', d: k => row(3, ['每多 1 個，便宜', '10 元', '1000 元'], RED, k) + row(4, ['多 x 個，便宜', '10x 元', '1000x 元'], RED, k) },
            { t: '套進句型', d: k => TX(40, 272, '餐券', { fs: 17, c: BLU, op: k }) + TX(250, 272, '(10 ＋ x)(700 − 10x)', { ...M, fs: 20, c: GRN, op: k }) + TX(40, 297, '旅行團', { fs: 17, c: BLU, op: k }) + TX(250, 297, '(20 ＋ x)(35000 − 1000x)', { ...M, fs: 20, c: GRN, op: k }) }
          ]);
        },
        caption: '\\(x\\) 是<b>多出來</b>的人數；最後的人數是「基本人數＋\\(x\\)」。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 4 類題｜賞櫻旅行團（一）列式',
        points: [
          '<span style="font-size:1.25em">賞櫻旅行團招 \\(20\\sim30\\) 名，每名團費 \\(35000\\) 元。</span>',
          '<span style="font-size:1.25em">超過 \\(20\\) 名時，每增加 \\(1\\) 名，<b>每名都</b>優惠 \\(1000\\) 元。</span>',
          '<span style="font-size:1.25em">1. 旅行社共收入 \\(756000\\) 元，團員有多少人？</span>'
        ],
        formula: { label: '等量關係<span class="pgref">配合例題 4</span>', tex: '\\text{人數}\\times\\text{團費}=\\text{總收入}' },
        visual: (h) => {
          priceTable(h, ['人數', '每人團費（元）'], [['20', '35000'], ['21', '34000'], ['22', '33000'], ['20 ＋ x', '35000 − 1000x']],
            ['20 人：每人 35000 元', '多 1 人、2 人，看團費怎麼變', '多 x 人：人數加 x，團費少 1000x', '人數 × 團費 ＝ 總收入'],
            ['人數 × 團費 ＝ 756000', '(20 ＋ x)(35000 − 1000x) ＝ 756000']);
        },
        caption: '和例題 4 同一種表：一欄加 \\(x\\)，一欄減 \\(1000x\\)。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 4 類題｜賞櫻旅行團（二）求解',
        points: [
          '<span style="font-size:1.25em">兩邊先<b>同除以 \\(1000\\)</b>，數字小很多。</span>',
          '<span style="font-size:1.25em">算出 \\(x\\) 之後，人數是 \\(20+x\\)。</span>',
          '<span style="font-size:1.25em">招 \\(20\\sim30\\) 名，兩個答案都要檢查。</span>'
        ],
        formula: { label: '列出來的方程式<span class="pgref">配合例題 4</span>', tex: '(20+x)(35000-1000x)=756000' },
        visual: (h) => {
          lineSteps(h, [
            ['同除 1000', '\\((20+x)(35-x)=756\\)'],
            ['展開', '\\(700+15x-x^2=756\\)'],
            ['整理', '\\(x^2-15x+56=0\\)'],
            ['因式分解', '\\((x-7)(x-8)=0\\)，\\(x=7\\) 或 \\(8\\)'],
            ['檢查', '\\(27\\) 人、\\(28\\) 人都在 \\(20\\sim30\\) 之間，都合'],
            ['答', '團員有 \\(27\\) 人或 \\(28\\) 人', GRN],
            ['驗算', '\\(27\\times28000=756000\\)，\\(28\\times27000=756000\\)']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '例題 4 類題｜賞櫻旅行團（三）800000 元？',
        points: [
          '<span style="font-size:1.25em">2. 承上題，總收入可能<b>剛好</b>是 \\(800000\\) 元嗎？</span>',
          '<span style="font-size:1.25em">只換總收入，其他照抄。</span>',
          '<span style="font-size:1.25em">看判別式 \\(b^2-4ac\\)。</span>'
        ],
        formula: { label: '列出來的方程式<span class="pgref">配合例題 4</span>', tex: '(20+x)(35000-1000x)=800000' },
        visual: (h) => {
          lineSteps(h, [
            ['同除 1000', '\\((20+x)(35-x)=800\\)'],
            ['整理', '\\(x^2-15x+100=0\\)'],
            ['判別式', '\\(b^2-4ac=(-15)^2-4\\times1\\times100\\)'],
            ['', '\\(=225-400=-175\\lt 0\\)，無解', RED],
            ['答', '不可能剛好是 \\(800000\\) 元', GRN]
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 1｜交叉道路（題目）',
        ask: true,
        points: [
          '<span style="font-size:1.25em">正方形花園每邊長 \\(70\\) 公尺，在園內開闢兩條<b>同寬</b>的交叉道路，其餘空地做為花圃。</span>',
          '<span style="font-size:1.25em">已知花圃的面積為 \\(3600\\) 平方公尺，則：</span>',
          '<span style="font-size:1.25em">(1) \\(x\\) 的值為多少？</span>',
          '<span style="font-size:1.25em">(2) 道路寬為多少公尺？</span>'
        ],
        visual: (h) => {
          const X = 120, Y = 34, S = 210, t = 24;
          h.innerHTML = svg('0 0 440 300', crossGarden(X, Y, S, t, 1, 20)
            + dimLine(X - 18, Y, X - 18, Y + S) + TX(X - 30, Y + S / 2 + 7, '70', { anchor: 'end', fs: 21 }) + dimLine(X, Y + S + 18, X + S, Y + S + 18) + TX(X + S / 2, Y + S + 44, '70', { anchor: 'middle', fs: 21 })
            + SV.seg(X + S - t, Y, X + S, Y, RED, 5) + SV.seg(X + S, Y, X + S, Y + t, RED, 5) + TX(X + S - t / 2, Y - 10, 'x', { anchor: 'middle', fs: 22, c: RED }) + TX(X + S + 10, Y + t / 2 + 7, 'x', { fs: 22, c: RED }));
        },
        caption: '四個角都一樣，\\(x\\) 是角上留給道路的那一小段。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 1｜交叉道路（解答）',
        points: [
          '<span style="font-size:1.25em">四塊花圃都是<b>等腰直角三角形</b>，最長邊是 \\(70-2x\\)。</span>',
          '<span style="font-size:1.25em">把道路拿掉，四塊往中間靠，拼成一個<b>正方形</b>。</span>',
          '<span style="font-size:1.25em">兩個解都寫出來，再檢查<b>合不合</b>。</span>',
          '<span style="font-size:1.25em">(2) 角上兩段 \\(x\\) 夾直角，道路寬就是<b>斜邊</b>。</span>'
        ],
        formula: { label: '等量關係', tex: '(70-2x)^2=3600' },
        visual: (h) => {
          const M = { anchor: 'middle' }, X = 22, Y = 30, S = 150, t = 18, w = S - 2 * t, X2 = 278, Y2 = Y + t;
          const Q = [[288, 30], [362, 30], [362, 104]], line = (a, c, k, w) => `<g opacity="${k}">` + SV.seg(a[0], a[1], c[0], c[1], RED, w) + '</g>';

          const P = [
            { t: '花圃最長邊：70 扣掉兩段 x', d: k => crossGarden(X, Y, S, t, k, 15) + `<g opacity="${k}">` + SV.seg(X + t, Y, X + S - t, Y, RED, 4) + '</g>' + TX(X + S / 2, Y - 10, '70 − 2x', { ...M, fs: 18, c: RED, op: k }) },
            { t: '四塊靠在一起，拼成正方形', d: (k, out) => `<g opacity="${1 - out}">` + TX(225, Y + S / 2 + 8, '→', { ...M, fs: 30, c: GREY, op: k }) + `<g opacity="${k}"><rect x="${X2}" y="${Y2}" width="${w}" height="${w}" fill="#d7ebe2" stroke="${INK}" stroke-width="2.2"/>` + SV.seg(X2, Y2, X2 + w, Y2 + w, INK, 1.6) + SV.seg(X2 + w, Y2, X2, Y2 + w, INK, 1.6) + '</g>'
              + TX(X2 + w / 2, Y2 - 10, '70 − 2x', { ...M, fs: 18, c: RED, op: k }) + TX(X2 + w / 2, Y2 + w + 24, '面積 3600', { ...M, fs: 18, c: GRN, op: k }) + '</g>' },
            { t: '用面積列式', d: k => TX(220, 212, '(70 − 2x)² ＝ 3600', { ...M, fs: 20, op: k }) },
            { t: '平方開回去，正負都要寫', d: k => TX(220, 238, '70 − 2x ＝ 60 或 70 − 2x ＝ −60', { ...M, fs: 18, op: k }) },
            { t: '兩個解都寫出來', d: k => TX(220, 264, 'x ＝ 5 或 x ＝ 65', { ...M, fs: 20, op: k }) },
            { t: '檢查：花園一邊只有 70', d: k => TX(220, 290, '兩段 65 是 130，比 70 長，65 不合', { ...M, fs: 17, c: RED, op: k }) },
            { t: '(1) 的答案', d: k => TX(220, 318, '(1) x ＝ 5', { ...M, fs: 23, c: GRN, op: k }) },
            { t: '(2) 角上兩段都是 5，夾直角；道路寬是斜邊', d: k => line([X + S - t, Y], [X + S, Y], k, 4) + line([X + S, Y], [X + S, Y + t], k, 4) + line([X + S - t, Y], [X + S, Y + t], k, 4)
              + `<g opacity="${k}"><polygon points="${Q.join(' ')}" fill="#e2e8f0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M348,30 L348,44 L362,44" fill="none" stroke="${GREY}" stroke-width="2"/></g>` + line(Q[0], Q[2], k, 4.5)
              + TX(325, 20, '5', { ...M, fs: 20, op: k }) + TX(372, 74, '5', { fs: 20, op: k }) + TX(314, 86, '道路寬', { anchor: 'end', fs: 18, c: RED, op: k }) },
            { t: '用畢氏定理', d: k => TX(330, 136, '寬² ＝ 5² ＋ 5² ＝ 50', { ...M, fs: 18, op: k }) },
            { t: '(2) 的答案：道路寬 5 根號 2 公尺', d: k => TX(330, 168, `(2) 寬 ＝ ${RT('50')} ＝ 5${RT('2')}`, { ...M, fs: 21, c: GRN, op: k }) }
          ];
          SV.stepper(h, '0 0 440 326', P.map((p, i) => ({ t: p.t, d: k => P.slice(0, i + 1).map((q, n) => q.d(n < i ? 1 : k, i < 7 ? 0 : i > 7 ? 1 : k)).join('') })), { acc: false });
          h.querySelector('.steps-r').addEventListener('input', () => radBars(h));
        },
        caption: '先求 \\(x\\)，再用畢氏定理求道路寬。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 2｜農地涼亭（題目）',
        ask: true,
        points: [
          '<span style="font-size:1.25em">阿土伯有一塊農地，長比寬多 \\(10\\) 公尺。</span>',
          '<span style="font-size:1.25em">在農地內部建一座涼亭，涼亭與農地四周的垂直距離都是 \\(5\\) 公尺，剩下的農地作為菜園。</span>',
          '<span style="font-size:1.25em">若菜園面積是涼亭面積的 \\(2\\) 倍，則原來農地的長、寬各是多少公尺？</span>'
        ],
        visual: (h) => {
          const M = { anchor: 'middle' }, X = 50, Y = 36, W = 340, H = 220, r = 52;
          h.innerHTML = svg('0 0 440 290', `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#d7ebe2" stroke="${INK}" stroke-width="2.5"/><rect x="${X + r}" y="${Y + r}" width="${W - 2 * r}" height="${H - 2 * r}" fill="#d4d8de" stroke="${INK}" stroke-width="2.2"/>`
            + TX(X + W / 2, Y + H / 2 + 8, '涼亭', { ...M, fs: 24 }) + TX(X + W / 2, Y + H - 18, '菜園', { ...M, fs: 22, c: GRN })
            + dimLine(X + W / 2, Y + 3, X + W / 2, Y + r - 3, RED) + TX(X + W / 2 + 12, Y + r / 2 + 8, '5', { fs: 22, c: RED }) + dimLine(X + 3, Y + H / 2, X + r - 3, Y + H / 2, RED) + TX(X + r / 2, Y + H / 2 - 10, '5', { ...M, fs: 22, c: RED }));
        },
        caption: '上、下、左、右，涼亭到農地邊都是 \\(5\\) 公尺。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 2｜農地涼亭（解答）',
        points: [
          '<span style="font-size:1.25em">左右各 \\(5\\)、上下各 \\(5\\)：涼亭的長、寬都要扣 \\(10\\)。</span>',
          '<span style="font-size:1.25em">菜園 \\(2\\) 份、涼亭 \\(1\\) 份，農地就是 \\(3\\) 份。</span>',
          '<span style="font-size:1.25em">不要兩邊同除以 \\(x\\)，用<b>提公因式</b>。</span>'
        ],
        formula: { label: '等量關係', tex: '\\text{農地面積}=3\\times\\text{涼亭面積}' },
        visual: (h) => {
          const M = { anchor: 'middle' }, X = 46, Y = 32, W = 186, H = 124, r = 31;
          SV.stepper(h, '0 0 440 300', [
            { t: '農地的寬設為 x，長就是 x ＋ 10', d: k => `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#d7ebe2" stroke="${INK}" stroke-width="2.5" opacity="${k}"/>` + TX(X + W / 2, Y - 10, 'x ＋ 10', { ...M, fs: 19, op: k }) + TX(X - 10, Y + H / 2 + 6, 'x', { anchor: 'end', fs: 19, op: k }) },
            { t: '涼亭的長、寬各扣<b>兩段</b> 5', d: k => `<rect x="${X + r}" y="${Y + r}" width="${W - 2 * r}" height="${H - 2 * r}" fill="#d4d8de" stroke="${INK}" stroke-width="2" opacity="${k}"/>` + TX(X + W / 2, Y + H / 2 + 6, '涼亭', { ...M, fs: 18, op: k })
              + [[X + r / 2, Y + H / 2 + 6], [X + W - r / 2, Y + H / 2 + 6], [X + W / 2, Y + 22], [X + W / 2, Y + H - 9]].map(([a, b]) => TX(a, b, '5', { ...M, fs: 17, c: RED, op: k })).join('')
              + TX(256, 60, '涼亭長：x ＋ 10 − 10', { fs: 17, op: k }) + TX(312, 86, '＝ x', { fs: 17, op: k }) + TX(256, 118, '涼亭寬：x − 10', { fs: 17, op: k }) },
            { t: '農地 ＝ 3 × 涼亭', d: k => TX(220, 190, 'x(x ＋ 10) ＝ 3x(x − 10)', { ...M, fs: 21, op: k }) },
            { t: '整理成 ＝ 0，提公因式', d: k => TX(220, 220, '2x² − 40x ＝ 0，2x(x − 20) ＝ 0', { ...M, fs: 19, op: k }) },
            { t: '寬不能是 0', d: k => TX(220, 249, 'x ＝ 0（不合）或 x ＝ 20', { ...M, fs: 19, c: RED, op: k }) },
            { t: '答案', d: k => TX(220, 284, '長 30 公尺，寬 20 公尺', { ...M, fs: 23, c: GRN, op: k }) }
          ]);
        },
        caption: '驗算：涼亭 \\(20\\times10=200\\)，菜園 \\(600-200=400\\)，剛好 \\(2\\) 倍。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 3｜墾丁旅遊（題目）',
        ask: true,
        points: [
          '<span style="font-size:1.25em">某旅行社舉辦墾丁兩天一夜的旅遊，預定人數為 \\(20\\) 人，每人收費 \\(6000\\) 元。</span>',
          '<span style="font-size:1.25em">當人數達 \\(20\\) 人後，每增加 \\(1\\) 人，<b>每人</b>可便宜 \\(100\\) 元。</span>',
          '<span style="font-size:1.25em">若此次旅遊旅行社的總收入為 \\(160000\\) 元，則共有多少人參加？</span>'
        ],
        visual: (h) => { h.innerHTML = feeTable([['20 人', '6000 元'], ['21 人', '5900 元'], ['22 人', '5800 元']]); },
        caption: '多 \\(1\\) 人，全部的人都便宜 \\(100\\) 元。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 3｜墾丁旅遊（解答）',
        points: [
          '<span style="font-size:1.25em">設<b>多了</b> \\(x\\) 人：人數加 \\(x\\)，每人少 \\(100x\\) 元。</span>',
          '<span style="font-size:1.25em">兩邊先<b>同除以 \\(100\\)</b>。</span>',
          '<span style="font-size:1.25em">\\(x\\) 是多出來的人，最後要加 \\(20\\)。</span>'
        ],
        formula: { label: '人數 × 每人收費 ＝ 總收入', tex: '(20+x)(6000-100x)=160000' },
        visual: (h) => {
          lineSteps(h, [
            ['同除 100', '\\((20+x)(60-x)=1600\\)'],
            ['展開', '\\(1200+40x-x^2=1600\\)'],
            ['整理', '\\(x^2-40x+400=0\\)'],
            ['因式分解', '\\((x-20)^2=0\\)，\\(x=20\\)'],
            ['加回來', '\\(20+20=40\\)'],
            ['答', '共有 \\(40\\) 人參加', GRN],
            ['驗算', '每人 \\(6000-2000=4000\\) 元，\\(40\\times4000=160000\\)']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 4｜冬令營（題目）',
        ask: true,
        points: [
          '<span style="font-size:1.25em">青山國中舉辦冬令營，預定人數為 \\(15\\) 人，每人收費 \\(2000\\) 元。</span>',
          '<span style="font-size:1.25em">當人數達 \\(15\\) 人後，每增加 \\(1\\) 人，<b>每人</b>可少收 \\(50\\) 元。</span>',
          '<span style="font-size:1.25em">若此次冬令營的總收入為 \\(33300\\) 元，則共有多少人參加？</span>'
        ],
        visual: (h) => { h.innerHTML = feeTable([['15 人', '2000 元'], ['16 人', '1950 元'], ['17 人', '1900 元']]); },
        caption: '多 \\(1\\) 人，全部的人都少收 \\(50\\) 元。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 4｜冬令營（解答）',
        points: [
          '<span style="font-size:1.25em">設<b>多了</b> \\(x\\) 人：人數加 \\(x\\)，每人少 \\(50x\\) 元。</span>',
          '<span style="font-size:1.25em">兩邊先<b>同除以 \\(50\\)</b>。</span>',
          '<span style="font-size:1.25em">題目沒有限制人數，兩個答案都要檢查。</span>'
        ],
        formula: { label: '人數 × 每人收費 ＝ 總收入', tex: '(15+x)(2000-50x)=33300' },
        visual: (h) => {
          lineSteps(h, [
            ['同除 50', '\\((15+x)(40-x)=666\\)'],
            ['展開', '\\(600+25x-x^2=666\\)'],
            ['整理', '\\(x^2-25x+66=0\\)'],
            ['因式分解', '\\((x-3)(x-22)=0\\)，\\(x=3\\) 或 \\(22\\)'],
            ['加回來', '\\(15+3=18\\)，\\(15+22=37\\)，都合'],
            ['答', '共有 \\(18\\) 人或 \\(37\\) 人參加', GRN],
            ['驗算', '\\(18\\times1850=33300\\)，\\(37\\times900=33300\\)']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 5｜買明信片（題目）',
        ask: true,
        points: [
          '<span style="font-size:1.25em">阿和購買明信片，已知每張價格為購買張數的 \\(2\\) 倍。</span>',
          '<span style="font-size:1.25em">結帳時，店員說：「若再多買 \\(6\\) 張，每張可少 \\(5\\) 元，只要 \\(450\\) 元。」</span>',
          '<span style="font-size:1.25em">試問此人原購買幾張明信片？</span>'
        ],
        visual: (h) => {
          h.innerHTML = condCards([['原來', ['每張的價格 ＝ 張數的 2 倍'], BLU], ['店員說的', ['張數：多 6 張', '每張：少 5 元', '一共：450 元'], AMB]]);
        },
        caption: '\\(450\\) 元是多買 \\(6\\) 張之後，<b>全部</b>的錢。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 5｜買明信片（解答）',
        points: [
          '<span style="font-size:1.25em">設原來買 \\(x\\) 張，每張 \\(2x\\) 元。</span>',
          '<span style="font-size:1.25em">多買之後：\\(x+6\\) 張，每張 \\(2x-5\\) 元。</span>',
          '<span style="font-size:1.25em">解出來要檢查：<b>張數必須是正整數</b>。</span>'
        ],
        formula: { label: '張數 × 每張價格 ＝ 450', tex: '(x+6)(2x-5)=450' },
        visual: (h) => {
          lineSteps(h, [
            ['展開', '\\(2x^2+7x-30=450\\)'],
            ['整理', '\\(2x^2+7x-480=0\\)'],
            ['判別式', '\\(7^2-4\\times2\\times(-480)=3889\\)'],
            ['開根號', '\\(62^2=3844\\)，\\(63^2=3969\\)，\\(\\sqrt{3889}\\) 不是整數'],
            ['代公式', '\\(x=\\frac{-7\\pm\\sqrt{3889}}{4}\\)，都不是整數', RED],
            ['答', '張數要是正整數，所以此題無解', GRN]
          ]);
        },
        caption: '方程式有解，但是<b>不合題意</b>，所以這一題無解。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 6｜蘋果禮盒（題目）',
        ask: true,
        points: [
          '<span style="font-size:1.25em">某水果批發商將一批蘋果分裝成數個禮盒，已知每盒的蘋果顆數比總禮盒數少 \\(6\\)。</span>',
          '<span style="font-size:1.25em">若賣出 \\(8\\) 盒後，蘋果總數剩下 \\(16\\) 顆。</span>',
          '<span style="font-size:1.25em">試問每盒有幾顆蘋果？</span>'
        ],
        visual: (h) => {
          h.innerHTML = condCards([['原來', ['每盒的顆數 ＝ 總盒數 − 6'], BLU], ['賣出 8 盒後', ['盒數：少 8 盒', '每盒的顆數：不變', '剩下：16 顆'], AMB]]);
        },
        caption: '問的是<b>每盒幾顆</b>，不是幾盒。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 6｜蘋果禮盒（解答）',
        points: [
          '<span style="font-size:1.25em">設每盒 \\(x\\) 顆，總共 \\(x+6\\) 盒。</span>',
          '<span style="font-size:1.25em">賣出 \\(8\\) 盒，剩 \\(x+6-8=x-2\\) 盒。</span>',
          '<span style="font-size:1.25em">解出來要檢查：<b>顆數必須是正整數</b>。</span>'
        ],
        formula: { label: '每盒顆數 × 剩下盒數 ＝ 16', tex: 'x(x-2)=16' },
        visual: (h) => {
          lineSteps(h, [
            ['整理', '\\(x^2-2x-16=0\\)'],
            ['判別式', '\\((-2)^2-4\\times1\\times(-16)=68\\)'],
            ['代公式', '\\(x=\\frac{2\\pm\\sqrt{68}}{2}=\\frac{2\\pm2\\sqrt{17}}{2}=1\\pm\\sqrt{17}\\)'],
            ['檢查', '\\(\\sqrt{17}\\) 不是整數，兩個解都不是整數', RED],
            ['答', '顆數要是正整數，所以此題無解', GRN]
          ]);
        },
        caption: '方程式有解，但是<b>不合題意</b>，所以這一題無解。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 7｜重疊的紙（題目）',
        ask: true,
        points: [
          '<span style="font-size:1.25em">桌面上有兩張長方形紙張重疊，重疊的部分（圖中陰影）為<b>正方形</b>。</span>',
          '<span style="font-size:1.25em">已知兩張紙重疊後的總面積是 \\(1003\\) 平方公分，那麼陰影部分的正方形邊長是多少公分？</span>',
          '<span style="font-size:1.25em">(A) \\(10\\)　(B) \\(11\\)<br>(C) \\(12\\)　(D) \\(13\\)</span>'
        ],
        visual: (h) => { h.innerHTML = svg('0 0 440 300', overlapPapers(80, 40, 6.6, 1, 20) + TX(376, 290, '單位：公分', { anchor: 'middle', fs: 17, c: GREY })); },
        caption: '總面積是兩張紙<b>蓋住的範圍</b>，陰影只算一次。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加練 7｜重疊的紙（解答）',
        points: [
          '<span style="font-size:1.25em">設陰影正方形的邊長是 \\(x\\) 公分。</span>',
          '<span style="font-size:1.25em">兩張紙相加，陰影<b>算了兩次</b>，要扣掉一次 \\(x^2\\)。</span>',
          '<span style="font-size:1.25em">兩個解都寫出來，再檢查<b>合不合</b>。</span>'
        ],
        formula: { label: '等量關係', tex: '\\text{兩張紙的面積和}-\\text{陰影}=1003' },
        visual: (h) => {
          const M = { anchor: 'middle' }, X = 24, Y = 20, u = 4.4;
          SV.stepper(h, '0 0 440 326', [
            { t: '陰影的邊長設為 x', d: k => overlapPapers(X, Y, u, k, 16) + TX(X + 19.5 * u, Y + 14.5 * u + 7, 'x', { ...M, fs: 20, c: RED, op: k }) },
            { t: '兩張紙的長、寬都是「多出來的 ＋ x」', d: k => TX(228, 40, '左上：(x ＋ 14)(x ＋ 9)', { fs: 18, c: BLU, op: k }) + TX(228, 72, '右下：(x ＋ 15)(x ＋ 13)', { fs: 18, c: AMB, op: k }) },
            { t: '相加，扣掉重複的一次 x²', d: k => TX(220, 196, '(x ＋ 14)(x ＋ 9) ＋ (x ＋ 15)(x ＋ 13) − x² ＝ 1003', { ...M, fs: 16.5, op: k }) },
            { t: '展開、整理', d: k => TX(220, 222, 'x² ＋ 51x ＋ 321 ＝ 1003，x² ＋ 51x − 682 ＝ 0', { ...M, fs: 16.5, op: k }) },
            { t: '十字交乘，兩個解都寫出來', d: k => TX(220, 248, '(x − 11)(x ＋ 62) ＝ 0，x ＝ 11 或 x ＝ −62', { ...M, fs: 17, op: k }) },
            { t: '檢查', d: k => TX(220, 276, '邊長不能是負的，−62 不合', { ...M, fs: 18, c: RED, op: k }) },
            { t: '答案', d: k => TX(220, 310, 'x ＝ 11（公分）', { ...M, fs: 23, c: GRN, op: k }) }
          ]);
        },
        caption: '驗算：\\(25\\times20+26\\times24-11^2=500+624-121=1003\\)。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '對答案｜習作（基礎 1～5、精熟）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁，老師唸題號，學生照著改同學的習作。',
          '改完再往後翻，後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-3', [
            { label: '基礎 1～5（印 57～59）', cols: 3, items: [['1', '基礎1'], ['2', '基礎2'], ['3', '基礎3'], ['4', '基礎4'], ['5', '基礎5']] },
            { label: '精熟（印 59）', cols: 3, items: [['精 1 ①', '精熟1 ①'], ['精 1 ②', '精熟1 ②']] }
          ]);
        },
        caption: '先改完，再看詳解。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜習作 ①（基礎 1、2）',
        points: [
          '題號跟習作一樣：老師唸題號，學生翻習作。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '習作・基礎練習', page: '印 57', sub: '基礎 1、2', tags: ['基礎1', '基礎2'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜習作 ②（基礎 3、4）',
        points: [
          '題號跟習作一樣：老師唸題號，學生翻習作。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '習作・基礎練習', page: '印 58', sub: '基礎 3、4', tags: ['基礎3', '基礎4'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜習作 ③（基礎 5、精熟 1）',
        points: [
          '題號跟習作一樣：老師唸題號，學生翻習作。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '習作・基礎練習', page: '印 59', sub: '基礎 5、精熟 1', tags: ['基礎5', '精熟1'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜自我評量 ①（第 1、2 題）',
        points: [
          '題號跟課本一樣：老師唸題號，學生翻課本。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '課本・自我評量', page: '印 191', sub: '第 1、2 題', tags: ['自評1', '自評2'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜自我評量 ②（第 3、4 題）',
        points: [
          '題號跟課本一樣：老師唸題號，學生翻課本。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '課本・自我評量', page: '印 192', sub: '第 3、4 題', tags: ['自評3', '自評4'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '數養花路米｜理想體重（一）身高多少',
        points: [
          '<span style="font-size:1.25em">成年人用身高（公尺）算理想體重（公斤），有兩種算法：</span>',
          '<span style="font-size:1.25em">算法 1：身高 × 身高 × \\(22\\)</span>',
          '<span style="font-size:1.25em">算法 2：（\\(100\\) × 身高 − \\(70\\)）× \\(0.6\\)</span>',
          '<span style="font-size:1.25em">1. 小文用算法 1，得到 \\(56.32\\) 公斤。小文的身高是多少公尺？</span>'
        ],
        formula: { label: '算法 1<span class="pgref">課本 印 193</span>', tex: '\\text{身高}\\times\\text{身高}\\times22=\\text{理想體重}' },
        visual: (h) => {
          lineSteps(h, [
            ['設', '小文的身高是 \\(x\\) 公尺'],
            ['列式', '\\(22x^2=56.32\\)'],
            ['同除 22', '\\(x^2=2.56\\)'],
            ['開平方', '\\(x=\\pm1.6\\)'],
            ['選答案', '身高是正數，\\(x=-1.6\\) 不合', RED],
            ['答', '小文的身高是 \\(1.6\\) 公尺', GRN],
            ['驗算', '\\(1.6\\times1.6\\times22=56.32\\)']
          ]);
        },
        caption: '這兩種算法，醫院的衛教資料裡也有；給成年人參考，不適用國中生。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '數養花路米｜理想體重（二）兩種算法列式',
        points: [
          '<span style="font-size:1.25em">算法 1：身高 × 身高 × \\(22\\)</span>',
          '<span style="font-size:1.25em">算法 2：（\\(100\\) × 身高 − \\(70\\)）× \\(0.6\\)</span>',
          '<span style="font-size:1.25em">2. 阿慧說：「我的理想體重用算法 1 和算法 2 得到的結果是<b>相同的</b>。」阿慧的說法正確嗎？說明理由。</span>'
        ],
        formula: { label: '等量關係<span class="pgref">課本 印 193</span>', tex: '\\text{算法 1 的結果}=\\text{算法 2 的結果}' },
        visual: (h) => {
          lineSteps(h, [
            ['設', '阿慧的身高是 \\(x\\) 公尺'],
            ['算法 1', '\\(22x^2\\)'],
            ['算法 2', '\\((100x-70)\\times0.6\\)'],
            ['列式', '\\(22x^2=(100x-70)\\times0.6\\)', BLU],
            ['展開', '\\(22x^2=60x-42\\)'],
            ['整理', '\\(22x^2-60x+42=0\\)'],
            ['同除 2', '\\(11x^2-30x+21=0\\)']
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '數養花路米｜理想體重（三）阿慧說的對嗎',
        points: [
          '<span style="font-size:1.25em">如果阿慧說的對，身高 \\(x\\) 要符合這個方程式。</span>',
          '<span style="font-size:1.25em">先看方程式<b>有沒有解</b>：算判別式 \\(b^2-4ac\\)。</span>'
        ],
        formula: { label: '列出來的方程式<span class="pgref">課本 印 193</span>', tex: '11x^2-30x+21=0' },
        visual: (h) => {
          lineSteps(h, [
            ['找係數', '\\(a=11\\)，\\(b=-30\\)，\\(c=21\\)'],
            ['判別式', '\\(b^2-4ac=(-30)^2-4\\times11\\times21\\)'],
            ['', '\\(=900-924=-24\\lt 0\\)'],
            ['判斷', '方程式無解，找不到這樣的身高', RED],
            ['答', '阿慧的說法不正確', GRN]
          ]);
        },
        caption: '按「下一步」，一次出現一行。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '對答案｜課堂評量 ①（選擇 1～10）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-3', [
            { label: '選擇 1～10（印 37–38）', cols: 4, items: [
              ['1', '評選1'], ['2', '評選2'], ['3', '評選3'], ['4', '評選4'], ['5', '評選5'], ['6', '評選6'], ['7', '評選7'], ['8', '評選8'], ['9', '評選9'], ['10', '評選10']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '對答案｜課堂評量 ②（填充、計算）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-3', [
            { label: '填充（印 38–39）', cols: 3, items: [
              ['填 1', '評填1'], ['填 2', '評填2'], ['填 3', '評填3'], ['填 4', '評填4'], ['填 5', '評填5'], ['填 6', '評填6'], ['填 7', '評填7'], ['填 8', '評填8'], ['填 9', '評填9']
            ] },
            { label: '計算（印 39）', cols: 3, items: [
              ['計 1', '評計1'], ['計 2', '評計2']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜課堂評量 ①（選擇 1～4）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '試卷・課堂評量', page: '印 37', sub: '選擇 1～4', tags: ['評選1', '評選2', '評選3', '評選4'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜課堂評量 ②（選擇 5～7）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '試卷・課堂評量', page: '印 37', sub: '選擇 5～7', tags: ['評選5', '評選6', '評選7'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜課堂評量 ③（選擇 8～10）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '試卷・課堂評量', page: '印 38', sub: '選擇 8～10', tags: ['評選8', '評選9', '評選10'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜課堂評量 選擇 10：x 的兩種設法',
        points: [
          '小籠湯包一籠 \\(200\\) 元，一天賣 \\(1000\\) 籠；每漲 \\(10\\) 元少賣 \\(20\\) 籠，一籠不超過 \\(300\\) 元。要賣出 \\(220800\\) 元，應漲價多少元？',
          '<b>設漲價 \\(x\\) 元</b>：算出的 \\(x\\) 就是答案，但數字比較大。',
          '<b>設漲 \\(x\\) 個 \\(10\\) 元</b>：數字比較小，但算完要<b>再乘 \\(10\\)</b>。'
        ],
        formula: { label: '等量關係<span class="pgref">印 38</span>', tex: '\\text{一籠的價錢}\\times\\text{籠數}=220800' },
        visual: (h) => {
          const M = { anchor: 'middle' }, L = 140, R = 340, y0 = 34, rh = 33;
          const row = (i, n, a, b, k, c) => (i % 2 ? '' : `<rect x="2" y="${y0 + i * rh}" width="436" height="${rh}" fill="#f4f6fa" opacity="${k}"/>`)
            + TX(20, y0 + i * rh + 23, n, { ...M, fs: 16, c: GREY, op: k })
            + TX(L, y0 + i * rh + 23, a, { ...M, fs: 17, c: c || INK, op: k }) + TX(R, y0 + i * rh + 23, b, { ...M, fs: 17, c: c || INK, op: k });
          SV.stepper(h, '0 0 440 300', [
            { t: '兩種設法，x 的意思不一樣', d: k => TX(L, 24, '設漲價 x 元', { ...M, fs: 20, c: BLU, op: k }) + TX(R, 24, '設漲 x 個 10 元', { ...M, fs: 20, c: AMB, op: k }) + `<g opacity="${k}">` + SV.seg(238, 4, 238, 298, GREY, 1.5) + '</g>' },
            { t: '一籠：左邊多 x 元，右邊多 10x 元', d: k => row(0, '價錢', '200 ＋ x', '200 ＋ 10x', k) },
            { t: '漲 10 元少 20 籠，漲 1 元少 2 籠', d: k => row(1, '籠數', '1000 − 2x', '1000 − 20x', k) },
            { t: '價錢 × 籠數 ＝ 220800', d: k => row(2, '相乘', '(200+x)(1000−2x)', '(200+10x)(1000−20x)', k) },
            { t: '展開、移項，再除以 x² 的係數', d: k => row(3, '整理', 'x² − 300x + 10400 = 0', 'x² − 30x + 104 = 0', k) },
            { t: '4 和 26 各乘 10，就是 40 和 260', d: k => row(4, '分解', '(x − 40)(x − 260) = 0', '(x − 4)(x − 26) = 0', k) },
            { t: '兩個解都寫出來', d: k => row(5, '解', 'x ＝ 40 或 260', 'x ＝ 4 或 26', k) },
            { t: '檢查：一籠不能超過 300 元', d: k => row(6, '不合', '200 ＋ 260 ＝ 460', '200 ＋ 10×26 ＝ 460', k, RED) },
            { t: '4 個 10 元是 40 元，選 (C)', d: k => row(7, '答', '漲價 40 元', '漲價 10×4 ＝ 40 元', k, GRN) }
          ]);
        },
        caption: '算完先看 \\(x\\) 代表什麼：是漲了幾元，還是漲了幾個 \\(10\\) 元？'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜課堂評量 ④（填充 1～4）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '試卷・課堂評量', page: '印 38', sub: '填充 1～4', tags: ['評填1', '評填2', '評填3', '評填4'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜課堂評量 填充 3：x 的兩種設法',
        points: [
          'A 餐一份 \\(100\\) 元，一天可賣 \\(400\\) 份；每加價 \\(10\\) 元少賣 \\(20\\) 份。今天共賣得 \\(45000\\) 元，售價一份多少元？',
          '<b>設加價 \\(x\\) 元</b>：加上 \\(x\\) 就是售價，但數字比較大。',
          '<b>設加 \\(x\\) 個 \\(10\\) 元</b>：數字比較小，但要<b>先乘 \\(10\\)</b> 再加。'
        ],
        formula: { label: '等量關係<span class="pgref">印 38</span>', tex: '\\text{一份的價錢}\\times\\text{份數}=45000' },
        visual: (h) => {
          const M = { anchor: 'middle' }, L = 140, R = 340, y0 = 36, rh = 36;
          const row = (i, n, a, b, k, c) => (i % 2 ? '' : `<rect x="2" y="${y0 + i * rh}" width="436" height="${rh}" fill="#f4f6fa" opacity="${k}"/>`)
            + TX(20, y0 + i * rh + 24, n, { ...M, fs: 16, c: GREY, op: k })
            + TX(L, y0 + i * rh + 24, a, { ...M, fs: 17, c: c || INK, op: k }) + TX(R, y0 + i * rh + 24, b, { ...M, fs: 17, c: c || INK, op: k });
          SV.stepper(h, '0 0 440 300', [
            { t: '兩種設法，x 的意思不一樣', d: k => TX(L, 24, '設加價 x 元', { ...M, fs: 20, c: BLU, op: k }) + TX(R, 24, '設加 x 個 10 元', { ...M, fs: 20, c: AMB, op: k }) + `<g opacity="${k}">` + SV.seg(238, 4, 238, 298, GREY, 1.5) + '</g>' },
            { t: '一份：左邊多 x 元，右邊多 10x 元', d: k => row(0, '價錢', '100 ＋ x', '100 ＋ 10x', k) },
            { t: '加 10 元少 20 份，加 1 元少 2 份', d: k => row(1, '份數', '400 − 2x', '400 − 20x', k) },
            { t: '價錢 × 份數 ＝ 45000', d: k => row(2, '相乘', '(100+x)(400−2x)', '(100+10x)(400−20x)', k) },
            { t: '展開、移項，再除以 x² 的係數', d: k => row(3, '整理', 'x² − 100x + 2500 = 0', 'x² − 10x + 25 = 0', k) },
            { t: '兩邊都是完全平方', d: k => row(4, '分解', '(x − 50)² = 0', '(x − 5)² = 0', k) },
            { t: '兩個解一樣，只有一個答案', d: k => row(5, '解', 'x ＝ 50（重根）', 'x ＝ 5（重根）', k) },
            { t: '題目問售價：原價 100 元要加回去', d: k => row(6, '答', '100 ＋ 50 ＝ 150 元', '100 ＋ 10×5 ＝ 150 元', k, GRN) }
          ]);
        },
        caption: '算完先看題目問什麼：是加價多少元，還是售價多少元？'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜課堂評量 ⑤（填充 5～7）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '試卷・課堂評量', page: '印 38', sub: '填充 5～7', tags: ['評填5', '評填6', '評填7'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜課堂評量 ⑥（填充 8、9）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '試卷・課堂評量', page: '印 39', sub: '填充 8、9', tags: ['評填8', '評填9'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜課堂評量 ⑦（計算 1、2）',
        points: [
          '這是<b>課堂評量卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '試卷・課堂評量', page: '印 39', sub: '計算 1、2', tags: ['評計1', '評計2'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '對答案｜平時練習卷 ①（選擇 1～10）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-3', [
            { label: '選擇 1～10（印 1）', cols: 4, items: [
              ['1', '平選1'], ['2', '平選2'], ['3', '平選3'], ['4', '平選4'], ['5', '平選5'], ['6', '平選6'], ['7', '平選7'], ['8', '平選8'], ['9', '平選9'], ['10', '平選10']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '對答案｜平時練習卷 ②（填充、計算）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '4-3', [
            { label: '填充（印 1–2）', cols: 3, items: [
              ['1', '平填1'], ['2', '平填2'], ['3', '平填3'], ['4', '平填4'], ['5', '平填5'], ['6', '平填6'], ['7', '平填7'], ['8', '平填8']
            ] },
            { label: '計算（印 2）', cols: 2, items: [
              ['1', '平計1'], ['2', '平計2']
            ] }
          ]);

          h.querySelectorAll('.ak-grid').forEach(g => { g.dataset.cols = 2; g.dataset.max = 3; });
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜平時練習卷 ①（選擇 1～4）',
        points: [
          '這是<b>平時練習卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '試卷・平時練習卷', page: '印 1', sub: '選擇 1～4', tags: ['平選1', '平選2', '平選3', '平選4'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜平時練習卷 ②（選擇 5～7）',
        points: [
          '這是<b>平時練習卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '試卷・平時練習卷', page: '印 1', sub: '選擇 5～7', tags: ['平選5', '平選6', '平選7'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜平時練習卷 ③（選擇 8～10）',
        points: [
          '這是<b>平時練習卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '試卷・平時練習卷', page: '印 1', sub: '選擇 8～10', tags: ['平選8', '平選9', '平選10'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜平時練習卷 ④（填充 1～4）',
        points: [
          '這是<b>平時練習卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '試卷・平時練習卷', page: '印 1–2', sub: '填充 1～4', tags: ['平填1', '平填2', '平填3', '平填4'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜平時練習卷 ⑤（填充 5～8）',
        points: [
          '這是<b>平時練習卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '試卷・平時練習卷', page: '印 2', sub: '填充 5～8', tags: ['平填5', '平填6', '平填7', '平填8'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '檢討｜平時練習卷 ⑥（計算 1、2）',
        points: [
          '這是<b>平時練習卷</b>：改完卷子就用這裡逐題檢討。',
          '題號跟紙本一樣（選 / 填 / 計），老師唸題號、學生翻卷子。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選答案}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '4-3', [
            { src: '試卷・平時練習卷', page: '印 2', sub: '計算 1、2', tags: ['平計1', '平計2'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '總習題', secName: '習作（4-1～4-3）',
        title: '對答案｜習作總習題 ①（選擇、填充 1）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的本子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '第4章', [
            { label: '選擇 1～4（印 60）', cols: 4, items: [['選 1', '總選1'], ['選 2', '總選2'], ['選 3', '總選3'], ['選 4', '總選4']] },
            { label: '填充 1（印 61）', cols: 2, items: [['填 1 ①', '總填1 ①'], ['填 1 ②', '總填1 ②'], ['填 1 ③', '總填1 ③'], ['填 1 ④', '總填1 ④'], ['填 1 ⑤', '總填1 ⑤']] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },
      {
        sec: '總習題', secName: '習作（4-1～4-3）',
        title: '對答案｜習作總習題 ②（填充 2～4、計算、素養選學）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的本子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '第4章', [
            { label: '填充 2～4（印 62）', cols: 1, items: [['填 2', '總填2'], ['填 3', '總填3'], ['填 4', '總填4']] },
            { label: '計算（印 63）', cols: 1, items: [['計 1', '總計1'], ['計 2', '總計2']] },
            { label: '素養選學（印 64）', cols: 1, items: [['素 1', '總素1'], ['素 2', '總素2']] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },
      {
        sec: '總習題', secName: '習作（4-1～4-3）',
        title: '檢討｜習作總習題 ①（選擇 1～4）',
        points: [
          '這是<b>第 4 章的習作總習題</b>，範圍 4-1～4-3。',
          '題號跟紙本一樣，老師唸題號、學生翻習作；<b>錯的人多的先講</b>。',
          '選 1：步驟一～三是<b>弘宇的寫法</b>，後面三行是正確作法：展開後移項。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '第4章', [
            { src: '習作・總習題', page: '印 60', sub: '選擇 1～4', tags: ['總選1', '總選2', '總選3', '總選4'] }
          ]);
        },
        caption: '一頁最多四題；為什麼錯，點題號一行一行看。'
      },
      {
        sec: '總習題', secName: '習作（4-1～4-3）',
        title: '檢討｜習作總習題 ②（填充 1～4）',
        points: [
          '這是<b>第 4 章的習作總習題</b>，範圍 4-1～4-3。',
          '題號跟紙本一樣，老師唸題號、學生翻習作；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '第4章', [
            { src: '習作・總習題', page: '印 61–62', sub: '填充 1～4', tags: ['總填1', '總填2', '總填3', '總填4'] }
          ]);
        },
        caption: '一頁最多四題；為什麼錯，點題號一行一行看。'
      },
      {
        sec: '總習題', secName: '習作（4-1～4-3）',
        title: '檢討｜習作總習題 ③（計算 1～2）',
        points: [
          '這是<b>第 4 章的習作總習題</b>，範圍 4-1～4-3。',
          '題號跟紙本一樣，老師唸題號、學生翻習作；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '第4章', [
            { src: '習作・總習題', page: '印 63', sub: '計算 1～2', tags: ['總計1', '總計2'] }
          ]);
        },
        caption: '一頁最多四題；為什麼錯，點題號一行一行看。'
      },
      {
        sec: '總習題', secName: '習作（4-1～4-3）',
        title: '檢討｜習作總習題 ④（素養選學）',
        points: [
          '這是<b>第 4 章的習作總習題</b>，範圍 4-1～4-3。',
          '題號跟紙本一樣，老師唸題號、學生翻習作；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '第4章', [
            { src: '習作・總習題', page: '印 64', sub: '素養選學 1～2', tags: ['總素1', '總素2'] }
          ]);
        },
        caption: '一頁最多四題；為什麼錯，點題號一行一行看。'
      },

      {
        sec: '會考練習', secName: '試卷（4-1～4-3）',
        title: '對答案｜會考試題練習卷',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁，老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '第4章', [
            { label: '4-1 第 1～3 題（印 1）', cols: 3, items: [
              ['1', '會1'], ['2', '會2'], ['3', '會3']
            ] },
            { label: '4-2 第 4～7 題（印 2–3）', cols: 4, items: [
              ['4', '會4'], ['5', '會5'], ['6', '會6'], ['7', '會7']
            ] },
            { label: '4-3 第 8～9 題（印 4–5）', cols: 2, items: [
              ['8', '會8'], ['9', '會9']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },
      {
        sec: '會考練習', secName: '試卷（4-1～4-3）',
        title: '檢討｜會考試題練習卷 ①（第 1～3 題）',
        points: [
          '這是<b>第 4 章的會考試題練習卷</b>：9 題都是歷屆會考的選擇題，題首標著哪一年。',
          '題號跟卷子一樣，老師唸題號、學生看卷子；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '第4章', [
            { src: '試卷・會考試題練習卷', page: '印 1', sub: '4-1 第 1～3 題', tags: ['會1', '會2', '會3'] }
          ]);
        },
        caption: '一頁最多四題；為什麼錯，點題號一行一行看。'
      },
      {
        sec: '會考練習', secName: '試卷（4-1～4-3）',
        title: '檢討｜會考試題練習卷 ②（第 4～7 題）',
        points: [
          '這是<b>第 4 章的會考試題練習卷</b>：9 題都是歷屆會考的選擇題，題首標著哪一年。',
          '題號跟卷子一樣，老師唸題號、學生看卷子；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '第4章', [
            { src: '試卷・會考試題練習卷', page: '印 2–3', sub: '4-2 第 4～7 題', tags: ['會4', '會5', '會6', '會7'] }
          ]);
        },
        caption: '一頁最多四題；為什麼錯，點題號一行一行看。'
      },
      {
        sec: '會考練習', secName: '試卷（4-1～4-3）',
        title: '檢討｜會考試題練習卷 ③（第 8～9 題）',
        points: [
          '這是<b>第 4 章的會考試題練習卷</b>：9 題都是歷屆會考的選擇題，題首標著哪一年。',
          '題號跟卷子一樣，老師唸題號、學生看卷子；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '第4章', [
            { src: '試卷・會考試題練習卷', page: '印 4–5', sub: '4-3 第 8～9 題', tags: ['會8', '會9'] }
          ]);
        },
        caption: '一頁最多四題；為什麼錯，點題號一行一行看。'
      },
    ]
  });
})();
