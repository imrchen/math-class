window.DECK = window.DECK || [];
(function () {
  const C = '#d97706';

  const RED = '#e11d48', GRN = '#059669', BLU = '#2563eb', VIO = '#7c3aed', AMB = '#d97706';
  const INK = '#172033', GREY = '#8a94a6', LINE = '#dce3ee', XO_BAD = '#f3c4d0', XO_GOOD = '#bfe0d1';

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

  const SECVB = '0 0 440 286';
  const SECBG = `<rect x="0" y="0" width="440" height="286" fill="#fff"/>`;

  const secKey = (y, col, name, k, arc) =>
    (arc
      ? `<path d="M316,${y + 13} Q327,${y - 4} 338,${y + 13}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round" opacity="${k}"/>`
      : BOX(316, y, 22, 12, { r: 3, fill: col, stroke: col, sw: 1, op: k }))
    + TX(346, y + 12, name, { fs: 16, c: INK });

  const secCards = (cards, showTag, star) => {
    const n = cards.length, top = 52 + (4 - n) * 26;
    return cards.map((c, i) => {
      const y = top + i * 52, on = showTag && i === star;
      return BOX(14, y, 214, 42, { r: 11, fill: on ? 'rgba(5,150,105,.09)' : '#fbfcfe',
        stroke: on ? GRN : '#dce3ee', sw: on ? 2.2 : 1.6 })
        + TX(28, y + 27, c[0], { fs: 16, c: INK })
        + (showTag ? TX(244, y + 27, c[1], { fs: 14.5, c: c[2] || GREY }) : '');
    }).join('');
  };

  const secActOne = (lines, k, col) => {
    const c = col || GRN, hh = 16 + lines.length * 34, y = 274 - hh;
    return BOX(16, y, 408, hh, { r: 12, fill: 'rgba(5,150,105,.07)', stroke: c, sw: 2, op: k })
      + lines.map((t, i) => TX(220, y + 30 + i * 34, t, { anchor: 'middle', fs: 16, c: INK })).join('');
  };

  const secActTwo = (rows, notes) =>
    rows.map((r, i) => {
      const y = 50 + i * 76;
      return BOX(16, y, 408, 66, { r: 12,
        fill: r[2] === BLU ? 'rgba(37,99,235,.07)' : 'rgba(5,150,105,.07)', stroke: r[2], sw: 2 })
        + TX(220, y + 28, r[0], { anchor: 'middle', fs: 17, c: r[2] })
        + TX(220, y + 54, r[1], { anchor: 'middle', fs: 15, c: INK });
    }).join('')
    + (notes || []).map((t, i) =>
      TX(220, 224 + i * 26, t, { anchor: 'middle', fs: i ? 14 : 15, c: GREY })).join('');

  const SEC = '九下1-1';
  const PRAC = (h) => { if (typeof PRACTICE === 'undefined') { h.innerHTML = '<div>練習題目列表（需 practice.js）</div>'; return false; } return true; };
  const f1 = (v) => (+v).toFixed(1);

  const N = (v) => String(v).replace('-', '−');

  const PL = (o) => Object.assign({}, o, { X: (v) => o.ox + v * o.u, Y: (v) => o.oy - v * o.u });

  const AXES = (P, o = {}) => {
    const [xa, xb] = P.x, [ya, yb] = P.y;
    let g = '';
    for (let i = Math.ceil(xa); i <= xb; i++) g += SV.seg(f1(P.X(i)), f1(P.Y(ya)), f1(P.X(i)), f1(P.Y(yb)), '#dde4ee', 1);
    for (let j = Math.ceil(ya); j <= yb; j++) g += SV.seg(f1(P.X(xa)), f1(P.Y(j)), f1(P.X(xb)), f1(P.Y(j)), '#dde4ee', 1);
    const ax = '#5b6478', ex = P.X(xb), ey = P.Y(yb);
    g += SV.seg(f1(P.X(xa)), P.oy, f1(ex), P.oy, ax, 2) + SV.seg(P.ox, f1(P.Y(ya)), P.ox, f1(ey), ax, 2);
    g += `<polygon points="${f1(ex)},${P.oy - 4.5} ${f1(ex + 9)},${P.oy} ${f1(ex)},${P.oy + 4.5}" fill="${ax}"/><polygon points="${P.ox - 4.5},${f1(ey)} ${P.ox},${f1(ey - 9)} ${P.ox + 4.5},${f1(ey)}" fill="${ax}"/>`;
    g += TX(f1(ex + 12), P.oy + 5, 'x', { fs: 14, c: ax }) + TX(P.ox + 8, f1(ey - 1), 'y', { fs: 14, c: ax });
    (o.xt || []).forEach(v => { g += TX(f1(P.X(v)), P.oy + (o.xUp ? -6 : 15), N(v), { anchor: 'middle', fs: 12, c: ax }); });
    (o.yt || []).forEach(v => { g += TX(P.ox - 6, f1(P.Y(v) + 4), N(v), { anchor: 'end', fs: 12, c: ax }); });
    return g;
  };

  const CV = (P, a, from, to, col, o = {}) => {
    const sx = o.sx === undefined ? 1 : o.sx, sy = o.sy === undefined ? 1 : o.sy;
    const p = (x, y) => f1(P.X(x * sx)) + ',' + f1(P.Y(y * sy));
    return `<path d="M${p(from, a * from * from)} Q${p((from + to) / 2, a * from * to)} ${p(to, a * to * to)}" fill="none" stroke="${col}" stroke-width="${o.w || 3}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op !== undefined ? ` opacity="${o.op}"` : ''} stroke-linecap="round"/>`;
  };

  const FULL = (P, a, col, o) => {
    const top = a > 0 ? P.y[1] : -P.y[0], r = Math.min(P.x[1], -P.x[0], Math.sqrt(top / Math.abs(a)));
    return CV(P, a, -r, r, col, o);
  };
  const PT = (P, x, y, col, r) => SV.dot(f1(P.X(x)), f1(P.Y(y)), col || RED, r || 4.6);
  const PLAB = (P, x, y, t, dx, dy, col, anchor) => TX(f1(P.X(x) + dx), f1(P.Y(y) + dy), t, { anchor: anchor || 'middle', fs: 14, c: col || INK });

  const TBL = (cols, rows, o) => {
    const rh = o.rh || 27, W = o.w * cols.length, H = rh * (rows.length + 1);
    let g = BOX(o.x, o.y, W, H, { r: 0, sw: 1.6, stroke: '#aab6c8' })
      + `<rect x="${o.x}" y="${o.y}" width="${W}" height="${rh}" fill="#f1f5fb"/>`;
    if (o.hi !== undefined && o.hi >= 0 && o.hi < rows.length) g += `<rect x="${o.x}" y="${o.y + rh * (o.hi + 1)}" width="${W}" height="${rh}" fill="#fff4d6"/>`;
    for (let i = 1; i <= rows.length; i++) g += SV.seg(o.x, o.y + rh * i, o.x + W, o.y + rh * i, '#cfd8e5', 1);
    for (let j = 1; j < cols.length; j++) g += SV.seg(o.x + o.w * j, o.y, o.x + o.w * j, o.y + H, '#cfd8e5', 1);
    const cc = o.cc || [];
    cols.forEach((c, j) => { g += TX(o.x + o.w * (j + 0.5), o.y + rh * 0.7, c, { anchor: 'middle', fs: 15, c: cc[j] || INK }); });
    rows.forEach((r, i) => r.forEach((v, j) => {
      if (j > 0 && o.show !== undefined && i >= o.show) return;
      g += TX(o.x + o.w * (j + 0.5), o.y + rh * (i + 1.7), N(v), { anchor: 'middle', fs: 15.5, c: cc[j] || INK });
    }));
    return g;
  };

  const SLIDE = (h, vb, n, init, label, draw) => {
    h.innerHTML = `<div style="width:100%"><div id="fig"></div><div class="ictrl"><div class="step-txt" id="tx"></div>
      <label>${label} <span class="ival" id="kv"></span>　<span class="step-hint">→ 拖滑桿</span></label>
      <input type="range" id="ks" min="0" max="${n}" step="1" value="${init}"></div></div>`;
    const sl = h.querySelector('#ks');
    const go = () => {
      const i = Math.max(0, Math.min(n, Math.round(+sl.value) || 0)), r = draw(i);
      h.querySelector('#fig').innerHTML = svg(vb, SECBG + r.fig);
      h.querySelector('#tx').innerHTML = r.txt;
      h.querySelector('#kv').textContent = r.val;
    };
    sl.oninput = go; go();
  };

  const NAME = '基本二次函數圖形';

  window.DECK.push({
    ch: 4,
    title: '二次函數',
    color: C,
    sections: ['1-1 基本二次函數圖形', '段考 第三次（3-1～3-2、第 6 冊 1-1）'],
    slides: [

      {
        sec: '1-1', secName: NAME,
        title: '這一節學什麼',
        points: [
          '<b>是什麼</b>：\\(x\\) 的最高次是 2，就是<span class="k">二次函數</span>。',
          '<b>長什麼樣</b>：圖形是一條彎彎的曲線，叫<span class="k">拋物線</span>。',
          '<b>做什麼</b>：先算 \\(y\\)、再畫圖，最後看圖說三句話。'
        ],
        formula: { label: '這一節的主角<span class="pgref">九下課本 印 8–22</span>', tex: 'y=ax^2\\quad(a\\neq0)' },
        visual: (h) => {
          const U = PL({ ox: 110, oy: 176, u: 26, x: [-2.8, 2.8], y: [-0.6, 5] }), D = PL({ ox: 330, oy: 72, u: 26, x: [-2.8, 2.8], y: [-5, 0.6] });
          const row = (y, t1, t2, t3, col) => BOX(16, y, 408, 60, { r: 12, stroke: col, sw: 2 })
            + TX(34, y + 38, t1, { fs: 20, c: INK }) + TX(190, y + 38, t2, { fs: 16, c: GREY }) + TX(404, y + 38, t3, { anchor: 'end', fs: 17, c: col });
          SV.stepper(h, SECVB, [
            { t: '看 <b>x 的最高次</b>：1 次是一次函數，2 次是二次函數。',
              d: () => SECBG + TX(220, 40, '是哪一種函數？看 x 的最高次', { anchor: 'middle', fs: 16, c: GREY })
                + row(66, 'y ＝ 3x ＋ 1', '最高次是 1', '一次函數', BLU) + row(144, 'y ＝ x² ＋ 1', '最高次是 2', '二次函數', C)
                + TX(220, 244, '這一節學的是下面這一種', { anchor: 'middle', fs: 16, c: INK }) },
            { t: '畫出來是一條<b>拋物線</b>：有的開口向上，有的開口向下。',
              d: () => SECBG + AXES(U) + FULL(U, 1, BLU) + AXES(D) + FULL(D, -1, RED)
                + TX(110, 226, 'y ＝ x²', { anchor: 'middle', fs: 17, c: BLU }) + TX(110, 252, '開口向上', { anchor: 'middle', fs: 16, c: INK })
                + TX(330, 226, 'y ＝ −x²', { anchor: 'middle', fs: 17, c: RED }) + TX(330, 252, '開口向下', { anchor: 'middle', fs: 16, c: INK }) },
            { t: '整節只有兩個動作。',
              d: k => SECBG + TX(220, 44, '整節只做兩件事', { anchor: 'middle', fs: 16, c: GREY })
                + TX(220, 104, '算 y → 描點 → 連線', { anchor: 'middle', fs: 24, c: INK })
                + TX(220, 152, '開口、對稱軸、頂點', { anchor: 'middle', fs: 24, c: C })
                + secActOne(['① 代 x 算 y，把圖畫出來', '② 看圖說出三句話'], k) }
          ], { acc: false });
        },
        caption: '八年級學過的一次函數，圖形是直線；二次函數的圖形是<b>曲線</b>。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '每邊 x 塊，一共幾塊？',
        points: [
          '用小方塊排正方形：每邊 3 塊，一共 \\(3\\times3=9\\) 塊。',
          '每邊 \\(x\\) 塊，一共 \\(x\\times x=x^2\\) 塊。',
          '給一個 \\(x\\)，剛好算出一個 \\(y\\)，所以 \\(y\\) 是 \\(x\\) 的函數。'
        ],
        formula: { label: '塊數 ＝ 邊 × 邊<span class="pgref">課本 印 8</span>', tex: 'y=x^2' },
        visual: (h) => {
          SLIDE(h, SECVB, 9, 2, '每邊', (i) => {
            const x = i + 1, s = 23, x0 = 139 - x * s / 2, y0 = 143 - x * s / 2;
            let g = '';
            for (let r = 0; r < x; r++) for (let c = 0; c < x; c++)
              g += `<rect x="${x0 + c * s}" y="${y0 + r * s}" width="${s - 2}" height="${s - 2}" rx="3" fill="${(r + c) % 2 ? '#fde9c8' : '#f8d49a'}" stroke="${C}" stroke-width="1"/>`;
            g += TX(280, 78, `每邊 x ＝ ${x}`, { fs: 20, c: INK })
              + TX(280, 128, `${x} × ${x} ＝ ${x * x}`, { fs: 21, c: C })
              + TX(280, 172, `一共 y ＝ ${x * x}`, { fs: 20, c: INK })
              + BOX(274, 200, 140, 46, { r: 11, stroke: GRN, sw: 2 }) + TX(344, 230, 'y ＝ x²', { anchor: 'middle', fs: 21, c: GRN });
            return { fig: g, val: x + ' 塊', txt: `每邊 <b>${x}</b> 塊，一共 <b>${x * x}</b> 塊。` };
          });
        },
        caption: '先自己算「邊 × 邊」，再拖滑桿對答案。',
        example: {
          q: '每邊排 12 塊的正方形，一共用幾塊？',
          steps: ['\\(x=12\\)，代入 \\(y=x^2\\)。', '\\(y=12^2=12\\times12=144\\)。'],
          ans: '144 塊'
        }
      },

      {
        sec: '1-1', secName: NAME,
        title: '最高次是 2：二次函數',
        points: [
          '沒有 \\(x\\)：<b>常數函數</b>；最高 1 次：<b>一次函數</b>；最高 2 次：<b>二次函數</b>。',
          '有括號的先<b>乘開</b>，再看最高次。',
          '只有 \\(x^2\\) 項不能少；後面兩項沒有也可以，\\(y=-x^2\\) 也是。'
        ],
        formula: { label: '二次函數的樣子<span class="pgref">課本 印 9</span>', tex: 'y=ax^2+bx+c\\quad(a\\neq0)' },
        visual: (h) => {
          const Q = [['y ＝ 5', '沒有 x', '常數函數', GREY], ['y ＝ 3x ＋ 1', '最高 1 次', '一次函數', BLU], ['y ＝ x² ＋ 4', '最高 2 次', '二次函數', C],
            ['y ＝ −x²', '最高 2 次', '二次函數', C], ['y ＝ 2x − x²', '最高 2 次', '二次函數', C], ['y ＝ (x＋1)(x＋3)', '乘開：x² ＋ 4x ＋ 3', '二次函數', C]];
          const all = (lv) => SECBG + Q.map((q, i) => {
            const y = 12 + i * 44, late = i === 5;
            const s2 = lv >= 2 || (lv === 1 && !late);
            return BOX(12, y, 416, 38, { r: 9, stroke: s2 ? q[3] : LINE, sw: s2 ? 2 : 1.6 })
              + TX(26, y + 25, q[0], { fs: 17, c: INK })
              + (s2 ? TX(184, y + 25, q[1], { fs: 15, c: GREY }) + TX(416, y + 25, q[2], { anchor: 'end', fs: 16, c: q[3] }) : '');
          }).join('');
          SV.stepper(h, SECVB, [
            { t: '六個式子，先自己分：常數、一次、二次。', d: () => all(0) },
            { t: '找 <b>x 的最高次</b>。最後一個有括號，還看不出來。', d: () => all(1) },
            { t: '括號<b>乘開</b>：最高次是 2，也是二次函數。', d: () => all(2) }
          ], { acc: false });
        },
        caption: '\\(y=2x-x^2\\) 的 \\(x^2\\) 寫在後面，<b>最高次還是 2</b>。',
        example: {
          q: '\\(y=x^2+1\\) 和 \\(y=3x+1\\)，哪一個是二次函數？',
          steps: ['\\(y=x^2+1\\)：最高次是 2。', '\\(y=3x+1\\)：最高次是 1，是一次函數。'],
          ans: '\\(y=x^2+1\\)'
        }
      },

      {
        sec: '1-1', secName: NAME,
        title: '把 x 代進去，算出 y',
        points: [
          '<b>函數值</b>就是代入之後算出來的 \\(y\\)。',
          '每一個 \\(x\\) 都換成那個數；<b>負數要加括號</b>。',
          '順序：先算平方，再算乘，最後加減。'
        ],
        formula: { label: '例 1<span class="pgref">課本 印 10 例 1</span>', tex: 'y=x^2+3x+2' },
        visual: (h) => {
          const st = (v, l1, l2, ans) => () => SECBG
            + BOX(16, 14, 408, 46, { r: 12, stroke: C, sw: 2 }) + TX(220, 45, 'y ＝ x² ＋ 3x ＋ 2', { anchor: 'middle', fs: 21, c: INK })
            + TX(36, 100, `x ＝ ${v}`, { fs: 20, c: BLU })
            + TX(36, 146, l1, { fs: 20, c: INK }) + TX(36, 190, l2, { fs: 20, c: INK })
            + BOX(36, 216, 180, 48, { r: 11, stroke: GRN, sw: 2.2 }) + TX(126, 248, `y ＝ ${ans}`, { anchor: 'middle', fs: 22, c: GRN });
          SV.stepper(h, SECVB, [
            { t: 'x 換成 <b>0</b>。', d: st('0', 'y ＝ 0² ＋ 3 × 0 ＋ 2', '　＝ 0 ＋ 0 ＋ 2', '2') },
            { t: 'x 換成 <b>2</b>。', d: st('2', 'y ＝ 2² ＋ 3 × 2 ＋ 2', '　＝ 4 ＋ 6 ＋ 2', '12') },
            { t: 'x 換成 <b>−2</b>，記得加括號。', d: st('−2', 'y ＝ (−2)² ＋ 3 × (−2) ＋ 2', '　＝ 4 − 6 ＋ 2', '0') }
          ], { acc: false });
        },
        caption: '\\((-2)^2=(-2)\\times(-2)=4\\)，負數的平方是<b>正數</b>。',
        example: {
          q: '\\(y=x^2+1\\)，求 \\(x=3\\) 和 \\(x=-2\\) 時的函數值。',
          steps: ['\\(x=3\\)：\\(y=3^2+1=10\\)。', '\\(x=-2\\)：\\(y=(-2)^2+1=4+1=5\\)。'],
          ans: '10、5'
        }
      },

      {
        sec: '1-1', secName: NAME,
        title: '先平方，再乘前面的數',
        points: [
          '\\(-2x^2\\) 是 \\(-2\\) 乘以 \\(x^2\\)：平方<b>只管 \\(x\\)</b>。',
          '所以先算 \\(x^2\\)，再乘 \\(-2\\)，最後加 5。',
          '寫完跟右邊對照：有沒有犯一樣的錯？'
        ],
        formula: { label: '三個步驟<span class="pgref">課本 印 10</span>', tex: 'x\\;\\to\\;x^2\\;\\to\\;-2x^2\\;\\to\\;-2x^2+5' },
        visual: (h) => {
          h.innerHTML = `<div style="width:97%;margin:0 auto 10px;text-align:center;font-size:18px;font-weight:800;color:${INK}">\\(y=-2x^2+5\\)，\\(x=-3\\) 時，\\(y=\\)？</div>`
            + xoRows([
              { tag: '先乘再平方', bad: '\\([(-2)\\times(-3)]^2+5\\)<br>\\(=6^2+5=41\\)', good: '先平方：\\((-3)^2=9\\)<br>再乘：\\(-2\\times9=-18\\)' },
              { tag: '負數平方還是負', bad: '\\(-2\\times(-9)+5\\)<br>\\(=18+5=23\\)', good: '\\((-3)\\times(-3)=+9\\)<br>\\(-2\\times9+5=-13\\)' }
            ]);
          MJ(h);
        },
        caption: '寫成三行最不會錯：<b>平方一行、乘一行、加減一行</b>。',
        example: {
          q: '\\(y=-4x^2+1\\)，求 \\(x=-2\\) 時的函數值。',
          steps: ['先平方：\\((-2)^2=4\\)。', '再乘：\\(-4\\times4=-16\\)。', '最後加：\\(-16+1=-15\\)。'],
          ans: '\\(-15\\)'
        }
      },

      {
        sec: '1-1', secName: NAME,
        title: '練習｜分辨函數、算函數值',
        points: [
          '印 9 上面那題：先寫出大長方形的長和寬，再相乘。',
          '印 9 下面那題：看 \\(x\\) 的最高次，有括號先乘開。',
          '印 10 和習作印 3：<b>先平方，再乘</b>。'
        ],
        formula: { label: '算函數值', tex: 'x\\;\\to\\;x^2\\;\\to\\;ax^2\\;\\to\\;ax^2+c' },
        visual: (h) => {
          if (!PRAC(h)) return;
          PRACTICE.page(h, '九下1-1', [
            { src: '課本', page: '印 9、10', sub: '寫關係式、分辨函數、算函數值', tags: ['課P9', '課P9下', '課P10'] },
            { src: '習作', page: '印 3', sub: '暖身題', tags: ['暖身1'] }
          ]);
        },
        caption: '\\(x\\) 是負數時，先寫<b>括號</b>再平方。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '畫 y ＝ x²：先列表，再描點',
        points: [
          '\\(x\\) 從 \\(-3\\) 到 3，一個一個代進去算 \\(y\\)。',
          '算出一組，就在圖上<b>點一個點</b>：先左右，再上下。',
          '看表格：\\(x=2\\) 和 \\(x=-2\\)，\\(y\\) 一樣。'
        ],
        formula: { label: '列表、描點<span class="pgref">課本 印 11</span>', tex: 'y=x^2' },
        visual: (h) => {
          const P = PL({ ox: 112, oy: 254, u: 24, x: [-3.7, 3.7], y: [-0.9, 9.8] }), xs = [-3, -2, -1, 0, 1, 2, 3];
          SLIDE(h, SECVB, 7, 0, '描了', (n) => ({
            fig: AXES(P, { xt: [-3, -2, -1, 1, 2, 3], yt: [1, 4, 9] })
              + (n ? SV.seg(f1(P.X(xs[n - 1])), P.oy, f1(P.X(xs[n - 1])), f1(P.Y(xs[n - 1] ** 2)), AMB, 2, '4 4') : '')
              + xs.slice(0, n).map((x, i) => PT(P, x, x * x, i === n - 1 ? RED : BLU, i === n - 1 ? 6 : 4.6)).join('')
              + TBL(['x', 'y ＝ x²'], xs.map(x => [x, x * x]), { x: 244, y: 22, w: 88, rh: 30, show: n, hi: n - 1 }),
            val: n + ' 個點',
            txt: n ? `x ＝ ${N(xs[n - 1])}，y ＝ ${xs[n - 1] < 0 ? '(' + N(xs[n - 1]) + ')' : xs[n - 1]}² ＝ <b>${xs[n - 1] ** 2}</b>，點在 (${N(xs[n - 1])}, ${xs[n - 1] ** 2})。` : '先自己算右邊的 y，再拖滑桿描點。'
          }));
        },
        caption: '七個點都描好，<b>先不要急著連線</b>，看看它們排成什麼樣子。',
        example: {
          q: '點 \\((4,16)\\) 在 \\(y=x^2\\) 的圖形上嗎？',
          steps: ['把 \\(x=4\\) 代入：\\(y=4^2=16\\)。', '算出來和 16 一樣。'],
          ans: '在圖形上'
        }
      },

      {
        sec: '1-1', secName: NAME,
        title: '點愈多，愈像一條平滑的曲線',
        points: [
          '只用 3 個點、拿直線連，會變成尖尖的 V 字。',
          '中間多補幾個點，尖角不見了：要用<b>平滑的曲線</b>連。',
          '這條曲線叫<span class="k">拋物線</span>，像拋球的路線。'
        ],
        formula: { label: '拋物線<span class="pgref">課本 印 12、20</span>', tex: 'y=x^2\\text{ 的圖形是拋物線}' },
        visual: (h) => {
          const P = PL({ ox: 142, oy: 258, u: 50, x: [-2.5, 2.5], y: [-0.4, 4.7] });
          const base = SECBG + AXES(P, { xt: [-2, -1, 1, 2], yt: [1, 4] });
          const step = (d) => { const a = []; for (let x = -2; x <= 2.001; x += d) a.push(x); return a; };
          const dots = (xs) => xs.map(x => PT(P, x, x * x, BLU, 4.6)).join('');
          const poly = (xs, col, dash) => `<polyline points="${xs.map(x => f1(P.X(x)) + ',' + f1(P.Y(x * x))).join(' ')}" fill="none" stroke="${col}" stroke-width="2.6"${dash ? ' stroke-dasharray="6 5"' : ''}/>`;
          const say = (a, b, col) => TX(296, 96, a, { fs: 18, c: col || INK }) + TX(296, 126, b, { fs: 16, c: col || INK });
          SV.stepper(h, SECVB, [
            { t: '3 個點，用<b>直線</b>連：變成 V 字。', d: () => base + poly(step(2), RED, 1) + dots(step(2)) + say('✗ 3 個點', '尖尖的 V 字', RED) },
            { t: '補上 x ＝ 1、−1：真正的點在 V 字的<b>下面</b>。', d: () => base + poly(step(2), '#f3b6c4', 1) + poly(step(1), RED, 1) + dots(step(1)) + say('✗ 5 個點', '還是有角', RED) },
            { t: '再補更多點，角愈來愈不明顯。', d: () => base + dots(step(0.25)) + say('17 個點', '已經看得出彎') },
            { t: '用一條<b>平滑的曲線</b>連起來，就是拋物線。', d: () => base + FULL(P, 1, BLU, { w: 3.4 }) + dots(step(1)) + say('✓ 拋物線', '兩邊一直張開', GRN) }
          ], { acc: false });
        },
        caption: '兩端繼續往上、往外張開，<b>不會變成直直的線</b>。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '沿著 y 軸對摺，兩邊疊在一起',
        points: [
          '\\(3^2=9\\)，\\((-3)^2=9\\)：\\(x\\) 差一個負號，\\(y\\) 一樣。',
          '所以左右兩邊一樣高，是<b>線對稱</b>圖形。',
          '摺線就是<span class="k">對稱軸</span>，這裡是 \\(y\\) 軸。'
        ],
        formula: { label: '一對對稱點<span class="pgref">課本 印 12</span>', tex: '(3,9)\\;\\leftrightarrow\\;(-3,9)' },
        visual: (h) => {
          const P = PL({ ox: 128, oy: 254, u: 24, x: [-3.7, 3.7], y: [-0.9, 9.8] });
          const base = SECBG + AXES(P, { xt: [-3, 3] }), R = Math.sqrt(9.8);
          const fold = (k) => { const sx = Math.cos(Math.PI * k);
            return CV(P, 1, 0, R, BLU) + CV(P, 1, -R, 0, RED, { sx }) + PT(P, 3, 9, BLU) + PT(P, -3 * sx, 9, RED) + PT(P, 2, 4, BLU) + PT(P, -2 * sx, 4, RED); };
          const axis = SV.seg(P.ox, 14, P.ox, 276, GRN, 3, '8 5');
          SV.stepper(h, SECVB, [
            { t: '左邊紅色、右邊藍色，一樣高的點各找一對。',
              d: () => base + fold(0) + SV.seg(f1(P.X(-3)), f1(P.Y(9)), f1(P.X(3)), f1(P.Y(9)), GREY, 1.6, '4 4') + SV.seg(f1(P.X(-2)), f1(P.Y(4)), f1(P.X(2)), f1(P.Y(4)), GREY, 1.6, '4 4')
                + TX(250, 90, '(−3, 9) 和 (3, 9)', { fs: 18, c: INK }) + TX(250, 126, '(−2, 4) 和 (2, 4)', { fs: 18, c: INK }) + TX(250, 168, 'y 一樣，x 差負號', { fs: 17, c: C }) },
            { t: '沿著 y 軸把左邊<b>摺過去</b>。', d: k => base + axis + fold(k) + TX(250, 110, k < 0.98 ? '摺過去……' : '完全疊在一起', { fs: 19, c: k < 0.98 ? GREY : GRN }) },
            { t: '摺線就是<b>對稱軸</b>。', d: () => base + fold(0) + axis + TX(250, 100, '對稱軸：y 軸', { fs: 20, c: GRN }) + TX(250, 140, '左右兩邊一樣', { fs: 17, c: INK }) }
          ], { acc: false });
        },
        caption: '畫圖時只要算<b>右邊</b>的點，左邊照著對稱點上去。',
        example: {
          q: '\\((4,16)\\) 在 \\(y=x^2\\) 的圖形上，它的對稱點是哪一點？',
          steps: ['\\(y\\) 一樣，還是 16。', '\\(x\\) 差一個負號：4 變成 \\(-4\\)。'],
          ans: '\\((-4,16)\\)'
        }
      },

      {
        sec: '1-1', secName: NAME,
        title: '看圖說三句話：開口、對稱軸、頂點',
        points: [
          '第一句：開口<b>向上</b>。',
          '第二句：對稱軸是 \\(y\\) 軸，方程式寫 <b>\\(x=0\\)</b>。',
          '第三句：<span class="k">頂點</span>是 \\((0,0)\\)，也是<b>最低點</b>。'
        ],
        formula: { label: '對稱軸的方程式<span class="pgref">課本 印 13</span>', tex: 'x=0' },
        visual: (h) => {
          const P = PL({ ox: 118, oy: 226, u: 30, x: [-3, 3], y: [-1.4, 6.4] });
          const base = SECBG + AXES(P) + FULL(P, 1, BLU);
          const line = (i, t, col, on) => BOX(236, 32 + i * 66, 194, 52, { r: 11, stroke: on ? col : LINE, sw: on ? 2.4 : 1.6 }) + TX(333, 65 + i * 66, t, { anchor: 'middle', fs: 17, c: on ? col : GREY });
          const all = (n) => line(0, '開口向上', BLU, n >= 0) + (n >= 1 ? line(1, '對稱軸 x ＝ 0', GRN, true) : '') + (n >= 2 ? line(2, '頂點 (0, 0)，最低', RED, true) : '');
          const up = [-1.2, 1.2].map(x => SV.seg(f1(P.X(x)), f1(P.Y(3.4)), f1(P.X(x)), f1(P.Y(4.9)), C, 4) + `<polygon points="${f1(P.X(x) - 8)},${f1(P.Y(4.9))} ${f1(P.X(x))},${f1(P.Y(5.5))} ${f1(P.X(x) + 8)},${f1(P.Y(4.9))}" fill="${C}"/>`).join('');
          const axis = SV.seg(P.ox, 24, P.ox, 270, GRN, 3.4, '8 5');
          SV.stepper(h, SECVB, [
            { t: '開口朝哪邊？朝<b>上</b>。', d: () => base + up + all(0) },
            { t: 'y 軸上每一點的 x 都是 0，所以寫 <b>x ＝ 0</b>。', d: () => base + axis + all(1) + TX(333, 262, 'y ＝ 0 是 x 軸，不是它', { anchor: 'middle', fs: 14.5, c: RED }) },
            { t: '對稱軸和拋物線的交點，就是<b>頂點</b>。', d: () => base + axis + PT(P, 0, 0, RED, 7) + all(2) }
          ], { acc: false });
        },
        caption: '之後每一個圖都說這三句：<b>開口、對稱軸、頂點</b>。'
      },

      {
        sec: '1-1', secName: NAME,
        title: 'y ＝ −x²：每個 y 都變號，圖翻下來',
        points: [
          '\\(-x^2\\)：先算 \\(x^2\\)，再加負號。',
          '表格裡每個 \\(y\\) 都<b>變號</b>，圖就翻到下面。',
          '開口向下、對稱軸還是 \\(x=0\\)、頂點 \\((0,0)\\) 變成<b>最高點</b>。'
        ],
        formula: { label: '例 2<span class="pgref">課本 印 13–14 例 2</span>', tex: 'y=-x^2' },
        visual: (h) => {
          const P = PL({ ox: 98, oy: 143, u: 25, x: [-2.9, 2.9], y: [-5.1, 5.1] }), xs = [-2, -1, 0, 1, 2];
          const base = SECBG + AXES(P);
          const tb = (n) => TBL(['x', 'x²', '−x²'], xs.map(x => [x, x * x, x ? -x * x : 0]).map(r => n ? r : [r[0], r[1], '']), { x: 212, y: 20, w: 70, rh: 30, cc: [INK, BLU, RED] });
          const say = (a, b, col) => TX(317, 230, a, { anchor: 'middle', fs: 17, c: col }) + TX(317, 260, b, { anchor: 'middle', fs: 16, c: INK });
          SV.stepper(h, SECVB, [
            { t: '先看 y ＝ x² 的表和圖。', d: () => base + FULL(P, 1, BLU) + xs.map(x => PT(P, x, x * x, BLU)).join('') + tb(0) },
            { t: '每個 y 都加負號，圖跟著<b>翻下來</b>。', d: k => { const sy = Math.cos(Math.PI * k), R = Math.sqrt(5.1);
                return base + FULL(P, 1, BLU, { op: 0.35 }) + CV(P, 1, -R, R, RED, { sy }) + xs.map(x => PT(P, x, x * x * sy, RED)).join('') + tb(1) + say('4 變 −4，1 變 −1', '0 還是 0', RED); } },
            { t: '再說一次三句話。', d: () => base + FULL(P, -1, RED) + PT(P, 0, 0, RED, 6.5) + tb(1) + say('開口向下', '頂點 (0, 0) 是最高點', RED) }
          ], { acc: false });
        },
        caption: '\\(-x^2\\) 和 \\((-x)^2\\) 不一樣：\\(-2^2=-4\\)，\\((-2)^2=4\\)。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '拖拖看：a 是正的，還是負的？',
        points: [
          '\\(a\\) 是 \\(x^2\\) 前面的數。',
          '\\(a\\) 是<b>正數</b>，開口向上；\\(a\\) 是<b>負數</b>，開口向下。',
          '不管 \\(a\\) 是多少，頂點都在 \\((0,0)\\)。'
        ],
        formula: { label: '看 a 的正負', tex: 'a\\gt0:\\text{向上}\\qquad a\\lt0:\\text{向下}' },
        visual: (h) => {
          const P = PL({ ox: 110, oy: 143, u: 25, x: [-3.4, 3.4], y: [-5.1, 5.1] }), A = [2, 1.5, 1, 0.5, -0.5, -1, -1.5, -2];
          SLIDE(h, SECVB, A.length - 1, 0, 'a ＝', (i) => {
            const a = A[i], up = a > 0, col = up ? BLU : RED;
            return {
              fig: AXES(P) + FULL(P, a, col, { w: 3.4 }) + PT(P, 0, 0, INK, 5)
                + TX(330, 82, `a ＝ ${N(a)}`, { anchor: 'middle', fs: 26, c: INK }) + TX(330, 122, up ? '正數' : '負數', { anchor: 'middle', fs: 20, c: col })
                + BOX(250, 150, 160, 56, { r: 12, stroke: col, sw: 2.4 }) + TX(330, 185, up ? '開口向上' : '開口向下', { anchor: 'middle', fs: 21, c: col }),
              val: N(a), txt: `y ＝ ${a === 1 ? '' : a === -1 ? '−' : N(a)}x²，a 是${up ? '正' : '負'}數，開口向<b>${up ? '上' : '下'}</b>。`
            };
          });
        },
        caption: '拖之前先猜：開口會向上，還是向下？',
        example: {
          q: '\\(y=-7x^2\\) 的開口向上還是向下？頂點在哪裡？',
          steps: ['\\(a=-7\\) 是負數，開口向下。', '\\(y=ax^2\\) 的頂點都是 \\((0,0)\\)。'],
          ans: '向下；\\((0,0)\\)'
        }
      },

      {
        sec: '1-1', secName: NAME,
        title: '練習｜找對稱點',
        points: [
          '先讀「概念提示」：畫一條拋物線的五個步驟。',
          '對稱點：\\(y\\) 一樣，\\(x\\) 差一個負號。',
          '把 \\(x=2\\) 代進去，看 \\(y\\) 是多少。'
        ],
        formula: { label: '一對對稱點', tex: '(m,n)\\;\\leftrightarrow\\;(-m,n)' },
        visual: (h) => {
          if (!PRAC(h)) return;
          PRACTICE.page(h, '九下1-1', [
            { src: '習作', page: '印 3', sub: '暖身題', tags: ['暖身2'] }
          ]);
        },
        caption: '兩個選項的左右都對稱，要<b>代進去算</b>才知道在不在圖上。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '畫 y ＝ 2x² 和 y ＝ −2x²',
        points: [
          '\\(2x^2\\)：先平方，再乘 2。',
          '描 5 個點：頂點，左右各兩個，再連成平滑曲線。',
          '\\(-2x^2\\) 不必重算，把 \\(y\\) 全部<b>變號</b>。'
        ],
        formula: { label: '例 3<span class="pgref">課本 印 15 例 3</span>', tex: 'y=2x^2\\qquad y=-2x^2' },
        visual: (h) => {
          const U = PL({ ox: 78, oy: 256, u: 24, x: [-2.7, 2.7], y: [-0.7, 9.2] }), D = PL({ ox: 354, oy: 42, u: 24, x: [-2.7, 2.7], y: [-9.2, 0.7] }), xs = [-2, -1, 0, 1, 2];
          const tb = (n) => TBL(['x', '2x²', '−2x²'], xs.map(x => [x, n >= 1 ? 2 * x * x : '', n >= 3 ? (x ? -2 * x * x : 0) : '']), { x: 156, y: 56, w: 42, rh: 30, cc: [INK, BLU, RED] });
          const dU = xs.map(x => PT(U, x, 2 * x * x, BLU)).join(''), dD = xs.map(x => PT(D, x, -2 * x * x, RED)).join('');
          const base = SECBG + AXES(U, { yt: [2, 8] });
          SV.stepper(h, SECVB, [
            { t: '先算 y ＝ 2x² 的五個 y，再描點。', d: () => base + dU + tb(1) },
            { t: '用平滑的曲線連起來，開口向上。', d: () => base + FULL(U, 2, BLU) + dU + tb(1) },
            { t: 'y 全部變號，就是 y ＝ −2x²，開口向下。', d: () => base + FULL(U, 2, BLU) + dU + AXES(D, { yt: [-2, -8] }) + FULL(D, -2, RED) + dD + tb(3) }
          ], { acc: false });
        },
        caption: '選<b>好算的 x</b>：0、1、2，再加上左邊的 −1、−2。',
        example: {
          q: '\\(y=3x^2\\)，求 \\(x=2\\) 和 \\(x=-2\\) 時的 \\(y\\)。',
          steps: ['先平方：\\(2^2=4\\)，\\((-2)^2=4\\)。', '再乘 3：都是 \\(3\\times4=12\\)。'],
          ans: '都是 12'
        }
      },

      {
        sec: '1-1', secName: NAME,
        title: '三句話整理成一張表',
        points: [
          '只有<b>開口方向</b>要看 \\(a\\) 的正負。',
          '對稱軸都是 \\(x=0\\)，頂點都是 \\((0,0)\\)。',
          '開口向上，頂點最低；開口向下，頂點最高。'
        ],
        formula: { label: 'y ＝ ax² 的圖形<span class="pgref">課本 印 16</span>', tex: '\\text{對稱軸 }x=0\\qquad\\text{頂點 }(0,0)' },
        visual: (h) => {
          const U = PL({ ox: 178, oy: 122, u: 15, x: [-3, 3], y: [-0.4, 4.4] }), D = PL({ ox: 348, oy: 62, u: 15, x: [-3, 3], y: [-4.4, 0.4] });
          const rows = [['開口', '向上', '向下'], ['對稱軸', 'x ＝ 0', 'x ＝ 0'], ['頂點', '(0, 0)', '(0, 0)'], ['頂點是', '最低點', '最高點']];
          const tab = (n) => SECBG + BOX(94, 6, 168, 274, { r: 12, stroke: BLU, sw: 2 }) + BOX(268, 6, 164, 274, { r: 12, stroke: RED, sw: 2 })
            + TX(178, 30, 'a 是正數', { anchor: 'middle', fs: 17, c: BLU }) + TX(350, 30, 'a 是負數', { anchor: 'middle', fs: 17, c: RED })
            + AXES(U) + FULL(U, 1, BLU) + AXES(D) + FULL(D, -1, RED)
            + rows.slice(0, n).map((r, i) => { const y = 164 + i * 34; return SV.seg(8, y - 23, 432, y - 23, '#e3e9f2', 1.2)
              + TX(12, y, r[0], { fs: 16, c: GREY }) + TX(178, y, r[1], { anchor: 'middle', fs: 18, c: INK }) + TX(350, y, r[2], { anchor: 'middle', fs: 18, c: INK }); }).join('');
          SV.stepper(h, SECVB, [
            { t: '看 a 的正負：<b>開口方向</b>。', d: () => tab(1) },
            { t: '<b>對稱軸</b>和<b>頂點</b>，兩邊都一樣。', d: () => tab(3) },
            { t: '向上最低，向下最高。', d: () => tab(4) }
          ], { acc: false });
        },
        caption: '看到 \\(y=ax^2\\)，後兩句可以<b>直接寫</b>，不必畫圖。',
        example: {
          q: '寫出 \\(y=-6x^2\\) 的開口方向、對稱軸方程式、頂點坐標。',
          steps: ['\\(-6\\) 是負數，開口向下。', '對稱軸和頂點是固定的。'],
          ans: '向下、\\(x=0\\)、\\((0,0)\\)'
        }
      },

      {
        sec: '1-1', secName: NAME,
        title: '練習｜寫三句話、選圖形',
        points: [
          '基礎 5：甲、乙、丙各寫三句話。',
          '基礎 2：先看<b>開口方向</b>，刪掉兩個圖。',
          '剩下兩個，把 \\(x=-1\\) 代進去，看 \\(y\\) 是多少。'
        ],
        formula: { label: '三句話', tex: '\\text{開口方向、對稱軸、頂點}' },
        visual: (h) => {
          if (!PRAC(h)) return;
          PRACTICE.page(h, '九下1-1', [
            { src: '習作', page: '印 6', sub: '基礎題', tags: ['基礎5'] },
            { src: '習作', page: '印 4', sub: '基礎題', tags: ['基礎2'] }
          ]);
        },
        caption: '對稱軸要寫成方程式 \\(x=0\\)，不要只寫「\\(y\\) 軸」。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '練習｜自己畫一條拋物線',
        points: [
          '先算 \\(x=0\\)、\\(3\\)、\\(6\\) 的 \\(y\\)，左邊照著對稱寫。',
          '先平方，再乘 \\(-\\frac{1}{6}\\)：\\(6^2=36\\)，\\(3^2=9\\)。',
          '描 5 個點，連成<b>平滑</b>的曲線，再寫三句話。'
        ],
        formula: { label: '分數係數：先平方再約分', tex: '-\\dfrac{1}{6}\\times9=-\\dfrac{9}{6}=-\\dfrac{3}{2}' },
        visual: (h) => {
          if (!PRAC(h)) return;
          PRACTICE.page(h, '九下1-1', [
            { src: '習作', page: '印 4', sub: '基礎題', tags: ['基礎1'] }
          ]);
        },
        caption: '\\(-\\frac{3}{2}\\) 就是 \\(-1.5\\)，點在 \\(-1\\) 和 \\(-2\\) 的正中間。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '畫一條水平線，比開口大小',
        points: [
          '紅色線段愈<b>長</b>，開口愈<b>大</b>。',
          '\\(a\\) 從 1 變成 4，開口變<b>小</b>。',
          '負的也一樣：不看正負號，數字愈大，開口愈小。'
        ],
        formula: { label: '比開口，看絕對值<span class="pgref">課本 印 17–18</span>', tex: '|a|\\text{ 愈大}\\;\\Rightarrow\\;\\text{開口愈小}' },
        visual: (h) => {
          const P = PL({ ox: 116, oy: 143, u: 26, x: [-3.6, 3.6], y: [-5, 5] }), A = [0.5, 1, 2, 4, -4, -2, -1, -0.5];
          SLIDE(h, SECVB, A.length - 1, 1, 'a ＝', (i) => {
            const a = A[i], s = Math.sign(a), m = Math.abs(a), r = Math.sqrt(4 / m), y = f1(P.Y(4 * s));
            const word = m === 1 ? '拿它當標準' : m > 1 ? '線段短，開口小' : '線段長，開口大';
            return {
              fig: AXES(P) + (m === 1 ? '' : FULL(P, s, '#aab6c8', { w: 2.2, dash: '6 5' })) + SV.seg(f1(P.X(-3.6)), y, f1(P.X(3.6)), y, GREY, 1.6)
                + FULL(P, a, BLU, { w: 3.4 }) + SV.seg(f1(P.X(-r)), y, f1(P.X(r)), y, RED, 5) + PT(P, -r, 4 * s, RED, 5) + PT(P, r, 4 * s, RED, 5)
                + TX(336, 74, `a ＝ ${N(a)}`, { anchor: 'middle', fs: 25, c: BLU }) + TX(336, 112, `|a| ＝ ${m}`, { anchor: 'middle', fs: 20, c: INK })
                + BOX(246, 138, 180, 54, { r: 12, stroke: RED, sw: 2.2 }) + TX(336, 171, word, { anchor: 'middle', fs: 18, c: RED })
                + (m === 1 ? '' : TX(336, 226, `灰色虛線是 y ＝ ${s < 0 ? '−' : ''}x²`, { anchor: 'middle', fs: 14.5, c: GREY })),
              val: N(a), txt: `y ＝ ${m === 1 ? (s < 0 ? '−' : '') : N(a)}x²：看紅色線段的<b>長短</b>。`
            };
          });
        },
        caption: '\\(a=4\\) 和 \\(a=-4\\) 方向相反，<b>開口一樣大</b>。',
        example: {
          q: '\\(y=3x^2\\) 和 \\(y=-4x^2\\)，哪一個的開口比較大？',
          steps: ['不看正負號：\\(|3|=3\\)，\\(|-4|=4\\)。', '\\(3\\) 比較小，開口比較大。'],
          ans: '\\(y=3x^2\\)'
        }
      },

      {
        sec: '1-1', secName: NAME,
        title: '練習｜比開口方向、比開口大小',
        points: [
          '基礎 4 的 ①、②：看<b>正負</b>分成兩組。',
          '基礎 4 的 ③：不看正負號，比誰最小、誰最大。',
          '基礎 3：看水平線被截到的線段，<b>不用算長度</b>。'
        ],
        formula: { label: '分數先換成小數再比', tex: '\\tfrac{9}{2}=4.5\\quad\\tfrac{1}{2}=0.5\\quad\\tfrac{1}{3}=0.33\\ldots' },
        visual: (h) => {
          if (!PRAC(h)) return;
          PRACTICE.page(h, '九下1-1', [
            { src: '習作', page: '印 5', sub: '基礎題', tags: ['基礎4', '基礎3'] }
          ]);
        },
        caption: '方向看<b>正負</b>，大小看<b>絕對值</b>，分兩次看就不會亂。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '知道一個點，就能求出 a',
        points: [
          '頂點在 \\((0,0)\\)，式子就寫成 \\(y=ax^2\\)，只差 \\(a\\)。',
          '把那個點的 \\(x\\)、\\(y\\) <b>代進去</b>，解出 \\(a\\)。',
          '式子求出來了，換別的 \\(x\\) 也能算 \\(y\\)。'
        ],
        formula: { label: '代點求 a<span class="pgref">課本 印 21 例 5 同型</span>', tex: 'y=ax^2,\\ (2,12)\\;\\Rightarrow\\;12=a\\times2^2' },
        visual: (h) => {
          const P = PL({ ox: 82, oy: 260, u: 18.5, x: [-3.2, 3.2], y: [-0.8, 12.9] });
          const base = (n) => SECBG + AXES(P) + FULL(P, 3, BLU) + PT(P, 0, 0, INK, 4.6) + PT(P, 2, 12, RED, 5.6) + TX(f1(P.X(2) + 9), f1(P.Y(12) + 5), '(2, 12)', { fs: 15, c: RED })
            + (n >= 4 ? PT(P, 1, 3, GRN, 5.6) + TX(f1(P.X(1) + 10), f1(P.Y(3) + 5), '(1, 3)', { fs: 15, c: GRN }) : '');
          const T = [['y ＝ ax²', INK], ['12 ＝ a × 2²', INK], ['12 ＝ a × 4', INK], ['a ＝ 3', GRN]];
          const txt = (n) => T.slice(0, n).map((t, i) => TX(232, 56 + i * 40, t[0], { fs: 21, c: t[1] })).join('');
          SV.stepper(h, SECVB, [
            { t: '頂點在原點，先寫 <b>y ＝ ax²</b>。', d: () => base(1) + txt(1) },
            { t: '圖形通過 (2, 12)：<b>x 換成 2，y 換成 12</b>。', d: () => base(2) + txt(2) },
            { t: '多少乘以 4 等於 12？<b>a ＝ 3</b>。', d: () => base(3) + txt(4) },
            { t: '式子是 y ＝ 3x²。換 x ＝ 1，也能算 y。', d: () => base(4) + txt(4) + BOX(222, 200, 200, 68, { r: 12, stroke: GRN, sw: 2.2 })
                + TX(322, 227, 'y ＝ 3x²', { anchor: 'middle', fs: 19, c: GRN }) + TX(322, 255, 'x ＝ 1，y ＝ 3 × 1² ＝ 3', { anchor: 'middle', fs: 15, c: INK }) }
          ], { acc: false });
        },
        caption: '求出 \\(a\\) 之後驗算一次：\\(3\\times2^2=12\\)，對了。',
        example: {
          q: '\\(y=ax^2\\) 的圖形通過 \\((2,-20)\\)，求 \\(a\\)。',
          steps: ['代入：\\(-20=a\\times2^2\\)。', '\\(-20=4a\\)，兩邊除以 4。'],
          ans: '\\(a=-5\\)'
        }
      },

      {
        sec: '1-1', secName: NAME,
        title: '練習｜高腳杯：求 a',
        points: [
          '原點在杯子最低的地方，所以式子是 \\(y=ax^2\\)。',
          '杯口寬 4，從中間到右邊是<b>一半</b>。',
          '找出 \\(A\\) 點的坐標，代進去求 \\(a\\)。'
        ],
        formula: { label: '先找一個點，再代進去', tex: 'y=ax^2' },
        visual: (h) => {
          if (!PRAC(h)) return;
          PRACTICE.page(h, '九下1-1', [
            { src: '習作', page: '印 6', sub: '基礎題', tags: ['基礎6'] }
          ]);
        },
        caption: '\\(A\\) 點的 \\(x\\) 是杯口的一半，\\(y\\) 是杯身的高度。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '回頭看：a 告訴你兩件事',
        points: [
          '\\(a\\) 的<b>正負</b>：開口方向。',
          '\\(|a|\\) 的<b>大小</b>：開口大小。',
          '不會變的：對稱軸 \\(x=0\\)、頂點 \\((0,0)\\)。'
        ],
        formula: { label: '重點回顧<span class="pgref">課本 印 22 重點回顧</span>', tex: 'y=ax^2\\quad(a\\neq0)' },
        visual: (h) => {
          const CARD = [['a 的正負', '正向上、負向下', BLU], ['|a| 的大小', '愈大，開口愈小', RED], ['對稱軸', 'x ＝ 0', GRN], ['頂點', '(0, 0)', GRN]];
          SV.stepper(h, SECVB, [
            { t: '看到 y ＝ ax²，先想這四件事。', d: () => SECBG + TX(14, 34, '課本 印 22 重點回顧', { fs: 15, c: GREY }) + secCards(CARD, false, -1) },
            { t: '上面兩個看 a，下面兩個<b>固定不變</b>。', d: () => SECBG + TX(14, 34, 'y ＝ ax²，一張表', { fs: 15, c: GREY }) + secCards(CARD, true, -1) },
            { t: '整節只有<b>兩個動作</b>。', d: () => SECBG + TX(220, 34, '整節只有兩個動作', { anchor: 'middle', fs: 16, c: GREY })
                + secActTwo([['① 代 x 算 y', '先平方，再乘 a；描點連成平滑曲線', GRN], ['② 看 a 說圖形', '正負看方向，絕對值看大小', BLU]], ['反過來：知道一個點，代進去求 a']) }
          ], { acc: false });
        },
        caption: '說不出來時，自己描 5 個點畫一次，答案就在圖上。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '最常錯的三件事',
        points: [
          '第一個錯在<b>計算順序</b>：平方只管 \\(x\\)。',
          '第二個錯在<b>連線</b>：拋物線沒有尖角。',
          '第三個錯在<b>寫法</b>：\\(y=0\\) 是 \\(x\\) 軸。'
        ],
        formula: { label: '寫完檢查三件事<span class="pgref">課本 印 22 重點回顧</span>', tex: '\\text{先平方、平滑連、}x=0' },
        visual: (h) => {
          h.innerHTML = xoRows([
            { tag: '先乘再平方', bad: '\\(y=2x^2\\)，\\(x=3\\)<br>\\(y=(2\\times3)^2=36\\)', good: '先平方：\\(3^2=9\\)<br>再乘：\\(y=2\\times9=18\\)' },
            { tag: '用直線連點', bad: '點和點用尺連<br>頂點變成<b>尖角</b>', good: '用手畫平滑的曲線<br>頂點是<b>圓的</b>' },
            { tag: '對稱軸寫錯', bad: '對稱軸：\\(y=0\\)<br>（這是 \\(x\\) 軸）', good: '對稱軸：\\(x=0\\)<br>（這才是 \\(y\\) 軸）' }
          ]);
          MJ(h);
        },
        caption: '\\(y\\) 軸上的點，\\(x\\) 都是 0，所以 \\(y\\) 軸寫成 <b>\\(x=0\\)</b>。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '練習｜課本隨堂（描圖、比開口）',
        points: [
          '印 16：①、② 只差一個負號，② 的 \\(y\\) 全部變號。',
          '印 18：先判斷哪一條開口比較大，再對顏色。',
          '描點先算 \\(x=2\\)、\\(4\\)，左邊照著對稱寫。'
        ],
        formula: { label: '這一頁在練<span class="pgref">課本 印 16、18</span>', tex: '\\tfrac{1}{2}\\times4^2=8\\qquad\\tfrac{1}{2}\\times2^2=2' },
        visual: (h) => {
          if (!PRAC(h)) return;
          PRACTICE.page(h, '九下1-1', [
            { src: '課本', page: '印 16、18', sub: '描圖、比開口', tags: ['課P16', '課P18'] }
          ]);
        },
        caption: '\\(\\frac{1}{2}\\times4^2\\)：<b>先算 16，再取一半</b>。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '練習｜課本隨堂（比絕對值、噴泉）',
        points: [
          '印 19：四個都說三句話，再比絕對值。',
          '甲和丙的絕對值一樣，開口就一樣大。',
          '印 21：先求 \\(a\\)，再把 \\(x=3\\) 代進去。'
        ],
        formula: { label: '行有餘力<span class="pgref">課本 印 19、21</span>', tex: '|a|\\text{ 愈小}\\;\\Rightarrow\\;\\text{開口愈大}' },
        visual: (h) => {
          if (!PRAC(h)) return;
          PRACTICE.page(h, '九下1-1', [
            { src: '課本', page: '印 19、21', sub: '行有餘力', tags: ['課P19', '課P21'], level: '進階' }
          ]);
        },
        caption: '噴泉的最高點是原點，開口向下，\\(a\\) 一定是<b>負數</b>。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '練習｜習作精熟（行有餘力）',
        points: [
          '精熟 1：自己畫出 \\(x=-1\\)，再看線段的長短。',
          '精熟 2：先用開口方向分正負，再用開口大小比絕對值。',
          '負數比大小：絕對值愈大，數反而愈<b>小</b>。'
        ],
        formula: { label: '負數比大小', tex: '-3\\lt-2\\lt-1' },
        visual: (h) => {
          if (!PRAC(h)) return;
          PRACTICE.page(h, '九下1-1', [
            { src: '習作', page: '印 7', sub: '精熟題，行有餘力', tags: ['精熟1', '精熟2'], level: '進階' }
          ]);
        },
        caption: '精熟 1 習作上沒有圖，<b>自己先畫一張</b>，再點進來對。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '對答案｜習作 ①（暖身、基礎 1～3）',
        points: [
          '先<b>交換改</b>：只對答案，不看過程。',
          '基礎 1 的圖看三件事：點對、平滑、左右對稱。',
          '按 🔍 <b>放大</b>投成整頁，後排看得比較清楚。'
        ],
        visual: (h) => {
          if (!PRAC(h)) return;
          PRACTICE.answerKey(h, '九下1-1', [
            { label: '暖身（印 3）', cols: 2, items: [['暖 1', '暖身1'], ['暖 2', '暖身2']] },
            { label: '基礎 1～3（印 4、5）', cols: 1, items: [['1', '基礎1'], ['2', '基礎2'], ['3', '基礎3']] }
          ]);
        },
        caption: '只到「答」這一層——<b>為什麼錯，回前面的練習頁點題號看詳解</b>。'
      },
      {
        sec: '1-1', secName: NAME,
        title: '對答案｜習作 ②（基礎 4～6、精熟）',
        points: [
          '先<b>交換改</b>：只對答案，不看過程。',
          '基礎 5 的對稱軸要寫 \\(x=0\\)，寫 \\(y=0\\) 不對。',
          '按 🔍 <b>放大</b>投成整頁，後排看得比較清楚。'
        ],
        visual: (h) => {
          if (!PRAC(h)) return;
          PRACTICE.answerKey(h, '九下1-1', [
            { label: '基礎 4～6（印 5、6）', cols: 1, items: [['4', '基礎4'], ['5', '基礎5'], ['6', '基礎6']] },
            { label: '精熟（印 7）', cols: 2, items: [['精 1', '精熟1'], ['精 2', '精熟2']] }
          ]);
        },
        caption: '只到「答」這一層——<b>為什麼錯，回前面的練習頁點題號看詳解</b>。'
      },

      {
        sec: '1-1', secName: NAME,
        title: '練習｜課本自我評量',
        points: [
          '第 1、2 題：算函數值、描圖，先平方再乘。',
          '第 3 題：先看開口方向，再代一個點。',
          '第 4、5 題：方向看正負，大小看絕對值。'
        ],
        formula: { label: '自我評量<span class="pgref">課本 印 23、24</span>', tex: 'y=ax^2' },
        visual: (h) => {
          if (!PRAC(h)) return;
          PRACTICE.page(h, '九下1-1', [
            { src: '課本・自我評量', page: '印 23', sub: '算函數值、描圖', tags: ['自評1', '自評2'] },
            { src: '課本・自我評量', page: '印 24', sub: '選圖形、比開口', tags: ['自評3', '自評4', '自評5'] }
          ]);
        },
        caption: '寫完自己對一次詳解。'
      },
      {
        sec: '1-1', secName: NAME,
        title: '對答案｜課本自我評量',
        points: [
          '先<b>交換改</b>：只對答案，不看過程。',
          '第 2 題的圖看三件事：點對、平滑、左右對稱。',
          '按 🔍 <b>放大</b>投成整頁，後排看得比較清楚。'
        ],
        visual: (h) => {
          if (!PRAC(h)) return;
          PRACTICE.answerKey(h, '九下1-1', [
            { label: '自評 1、2（印 23）', cols: 1, items: [['1', '自評1'], ['2', '自評2']] },
            { label: '自評 3～5（印 24）', cols: 1, items: [['3', '自評3'], ['4', '自評4'], ['5', '自評5']] }
          ]);
        },
        caption: '只到「答」這一層——<b>為什麼錯，回前面的自我評量頁點題號看詳解</b>。'
      },

      {
        sec: '段考', secName: '第三次（3-1～3-2、第 6 冊 1-1）',
        title: '第三次段考的範圍：3-1～3-2，另含第 6 冊 1-1',
        points: [
          '日期：<b>1/19（二）–1/20（三）</b>。',
          '範圍：<b>3-1～3-2，另含第 6 冊 1-1</b>。',
          '前面三節都有<b>「最常錯的三件事」</b>，考前先翻那幾頁。'
        ],
        visual: (h) => {

          h.innerHTML = `<div style="width:100%;max-width:440px;margin:0 auto;display:flex;flex-direction:column;gap:12px">`
            + `<div style="font-size:15px;font-weight:800;color:${GREY}">第三次段考考這幾節</div>`
            + ['3-1 推理證明', '3-2 外心、內心與重心', '第 6 冊 1-1 基本二次函數圖形'].map(t => `<div style="border:1.6px solid #dce3ee;background:#fbfcfe;border-radius:11px;padding:10px 14px;font-size:17px;font-weight:800;color:${INK}">${t}</div>`).join('')
            + `</div>`;
        },
        caption: '範圍以學校公告為準。'
      }
    ]
  });
})();
