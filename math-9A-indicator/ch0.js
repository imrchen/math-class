window.DECK = window.DECK || [];
(function () {
  const C = '#0891b2';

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

  const M = (n) => {
    const a = Math.round(Math.abs(n) * 10) / 10;
    return (n < 0 && a !== 0 ? '−' : '') + a;
  };
  const SGN = (n) => (n > 0 ? '+' + M(n) : M(n));

  const FRS = (cx, cy, num, den, o = {}) => {
    const fs = o.fs || 20, hw = o.w || fs * 0.62, c = o.c || INK;
    return TX(cx, cy - fs * 0.42, num, { anchor: 'middle', fs, c })
      + SV.seg(cx - hw, cy, cx + hw, cy, c, Math.max(1.5, fs / 12))
      + TX(cx, cy + fs * 1.3, den, { anchor: 'middle', fs, c });
  };

  const MIXS = (cx, cy, lead, num, den, o = {}) => {
    const fs = o.fs || 18, c = o.c || INK;
    return TX(cx, cy + fs * 0.36, lead, { anchor: 'end', fs, c })
      + FRS(cx + fs * 0.62, cy, num, den, { fs: fs * 0.78, c });
  };

  const NL = (o) => {
    const { x0, x1, y, min, max } = o;
    const X = (v) => x0 + (v - min) / (max - min) * (x1 - x0);
    let g = SV.seg(x0 - 14, y, x1 + 12, y, INK, 2.2)
      + `<polygon points="${x1 + 24},${y} ${x1 + 11},${y - 6.5} ${x1 + 11},${y + 6.5}" fill="${INK}"/>`;
    if (o.sub) for (let v = min; v < max; v++) for (let j = 1; j < o.sub; j++) {
      const xx = X(v + j / o.sub);
      g += SV.seg(xx, y - 5, xx, y + 5, GREY, 1.4);
    }
    for (let v = min; v <= max; v++) {
      const xx = X(v);
      g += SV.seg(xx, y - 9, xx, y + 9, INK, 2);
      if (o.labels !== false) g += TX(xx, y + 30, M(v), { anchor: 'middle', fs: o.fs || 15, fw: v === 0 ? 900 : 700 });
    }
    return { g, X };
  };

  const HOP = (xa, xb, y, col, lab) => {
    const mx = (xa + xb) / 2, hgt = Math.min(46, 12 + Math.abs(xb - xa) * 0.22);
    const dir = xb > xa ? 1 : -1;
    return `<path d="M${xa},${y} Q${mx},${y - hgt * 2} ${xb},${y}" fill="none" stroke="${col}" stroke-width="2.6"/>`
      + `<polygon points="${xb},${y} ${xb - dir * 10},${y - 9} ${xb - dir * 2},${y - 13}" fill="${col}"/>`
      + (lab ? TX(mx, y - hgt - 8, lab, { anchor: 'middle', fs: 15, c: col }) : '');
  };

  const SPAN = (xa, xb, y, col, lab) => {
    const l = Math.min(xa, xb), r = Math.max(xa, xb);
    return SV.seg(l, y, r, y, col, 3) + SV.seg(l, y - 7, l, y + 7, col, 2.4) + SV.seg(r, y - 7, r, y + 7, col, 2.4)
      + (lab ? TX((l + r) / 2, y + 24, lab, { anchor: 'middle', fs: 15, c: col }) : '');
  };
  const VB = '0 0 440 286';
  const BG = `<rect x="0" y="0" width="440" height="286" fill="#fff"/>`;

  const E = (b, e) => `${b}<tspan dy="-0.6em" font-size="0.62em">${e}</tspan><tspan dy="0.372em">&#8203;</tspan>`;
  const CT = (x, y, s, fs, c, o = {}) => TX(x, y, s, { anchor: 'middle', fs, c, ...o });

  const CH = (x, y, s, op = 1, r = 17) => `<g opacity="${op}"><circle cx="${x}" cy="${y}" r="${r}" fill="${s > 0 ? BLU : RED}"/>`
    + TX(x, y + r * 0.32, s > 0 ? '+1' : '−1', { anchor: 'middle', fs: r * 0.94, c: '#fff' }) + '</g>';
  const CHS = (x0, y, n, s, gap = 44, per = 99, op = 1) => Array.from({ length: n }, (_, i) =>
    CH(x0 + (i % per) * gap, y + Math.floor(i / per) * 42, s, op)).join('');

  const SLD = (h, o, f) => {
    h.innerHTML = `<div style="width:100%"><div id="fig"></div>
      <div class="ictrl"><label><span class="ival" id="sv"></span></label>
      <input type="range" id="ss" min="${o.min}" max="${o.max}" step="1" value="${o.val}"></div></div>`;
    const draw = () => {
      const v = +h.querySelector('#ss').value;
      h.querySelector('#sv').textContent = o.txt(v);
      h.querySelector('#fig').innerHTML = svg(VB, BG + f(v));
    };
    h.querySelector('#ss').oninput = draw; draw();
  };

  const CARD3 = (rows) => BG + CT(220, 40, '這一節要做的三件事', 17, GREY) + rows.map((r, i) => {
    const y = 62 + i * 70, c = [BLU, GRN, VIO][i];
    return BOX(30, y, 380, 58, { r: 12, fill: '#fbfcfe', stroke: c, sw: 2 }) + TX(50, y + 25, r[0], { fs: 18, c }) + TX(50, y + 48, r[1], { fs: 14.5, c: GREY });
  }).join('');

  const PAN = (i, head, lines, c, o = {}) => {
    const x = i ? 226 : 14, y = o.y || 54, hh = o.h || 176;
    return BOX(x, y, 200, hh, { r: 14, fill: '#fbfcfe', stroke: c, sw: 2 }) + CT(x + 100, y + 27, head, 16, c)
      + lines.map((t, j) => CT(x + 100, y + 68 + j * (o.gap || 40), t, o.fs || 21, j && j === lines.length - 1 && !o.plain ? c : INK)).join('');
  };

  const CRD = (x, y, t, c, op = 1) => `<g opacity="${op}">` + BOX(x - 38, y - 26, 76, 52, { r: 11, stroke: c, sw: 2.4 }) + CT(x, y + 8, t, 23, c) + '</g>';

  const PAIRS = (vals, y) => {
    const n = vals.length, gap = 78, x0 = 220 - (n - 1) * gap / 2, neg = vals.filter(v => v < 0).length;
    let g = '';
    vals.forEach((v, i) => {
      const x = x0 + i * gap, left = v < 0 && neg % 2 && i === neg - 1;
      if (i) g += CT(x - gap / 2, y + 7, '×', 18, GREY);
      g += BOX(x - 25, y - 23, 50, 46, { r: 10, fill: left ? 'rgba(225,29,72,.14)' : '#fff', stroke: v < 0 ? RED : BLU, sw: left ? 3.4 : 2 }) + CT(x, y + 7, M(v), 21, v < 0 ? RED : BLU);
      if (left) g += CT(x, y + 48, '剩一個', 15, RED);
      if (v < 0 && i % 2 && i < neg) g += `<path d="M${x - gap},${y + 28} Q${x - gap / 2},${y + 56} ${x},${y + 28}" fill="none" stroke="${GRN}" stroke-width="2.6"/>` + CT(x - gap / 2, y + 64, '配成正', 15, GRN);
    });
    return g;
  };

  const TANK = (lv, day, eq) => {
    const Y = (v) => 140 - v * 14, c = lv > 0 ? BLU : lv < 0 ? RED : GRN;
    let g = `<path d="M60,${Y(lv)} L230,${Y(lv)} L230,262 L60,262 Z" fill="rgba(8,145,178,.28)"/>` + SV.seg(60, Y(lv), 230, Y(lv), '#0891b2', 3.2)
      + `<path d="M60,18 L60,262 L230,262 L230,18" fill="none" stroke="${GREY}" stroke-width="5" stroke-linejoin="round"/>`;
    for (let v = -8; v <= 8; v += 2) g += SV.seg(60, Y(v), 70, Y(v), v ? GREY : INK, 2) + TX(50, Y(v) + 5, M(v), { anchor: 'end', fs: 14, c: v ? GREY : INK, fw: v ? 700 : 900 });
    g += SV.seg(62, Y(0), 244, Y(0), GRN, 2, '6 5') + (lv ? CT(145, Y(0) + (lv > 0 ? 20 : -8), '今天的水位', 14, GRN) : '');
    return g + CT(338, 60, day, 22, INK) + CT(338, 122, eq, 23, INK) + CT(338, 176, `＝ ${M(lv)}`, 34, c, { fw: 900 })
      + CT(338, 222, lv > 0 ? `比今天高 ${lv} 公尺` : lv < 0 ? `比今天低 ${-lv} 公尺` : '和今天一樣高', 17, c);
  };

  const PVT = (heads, digs, hi, y, o = {}) => {
    const n = heads.length, w = o.w || Math.min(64, 408 / n), x0 = 220 - n * w / 2;
    return heads.map((t, i) => {
      const x = x0 + i * w, on = i === hi;
      return BOX(x, y, w, 30, { r: 0, fill: on ? 'rgba(217,119,6,.16)' : '#f1f5f9', stroke: LINE, sw: 1.5 }) + CT(x + w / 2, y + 21, t, o.hfs || 14, on ? AMB : GREY)
        + BOX(x, y + 30, w, 46, { r: 0, fill: on ? 'rgba(217,119,6,.10)' : '#fff', stroke: LINE, sw: 1.5 }) + CT(x + w / 2, y + 62, digs[i], o.fs || 25, on ? AMB : INK, { fw: on ? 900 : 800 });
    }).join('') + (o.dot === undefined ? '' : SV.dot(x0 + (o.dot + 1) * w, y + 62, INK, 4.5));
  };

  const PFR = (cx, cy, num, den, e, fs = 20, c = INK) => FRS(cx, cy, num, den, { fs: fs * 0.86, c })
    + CT(cx - fs * 0.86, cy + fs * 0.5, '(', fs * 1.7, c, { fw: 500 }) + CT(cx + fs * 0.86, cy + fs * 0.5, ')', fs * 1.7, c, { fw: 500 })
    + TX(cx + fs * 1.2, cy - fs * 0.55, e, { fs: fs * 0.72, c });

  const QZ = (h, rows, foot) => {
    const st = rows.length > 4 ? 46 : 56;
    const q = (ans) => BG + rows.map(([t, a], i) => {
      const y = 38 + i * st;
      return TX(16, y, `${i + 1}.`, { fs: 19, c: VIO }) + (typeof t === 'function' ? t(y) : TX(44, y, t, { fs: 20 }))
        + (!ans ? '' : typeof a === 'function' ? a(y) : TX(424, y, a, { anchor: 'end', fs: 21, c: RED, fw: 900 }));
    }).join('') + (ans && foot ? TX(44, 274, foot, { fs: 15, c: GRN }) : '');
    SV.stepper(h, VB, [{ t: '先在紙上寫。', d: () => q(false) }, { t: '對答案。', d: () => q(true) }], { acc: false });
  };
  const S2 = { sec: '1-2', secName: '整數的加減' }, S3 = { sec: '1-3', secName: '整數的乘除與四則' }, S4 = { sec: '1-4', secName: '指數與科學記號' };
  const NOAC = { acc: false };

  window.DECK.push({
    ch: 0,
    title: '整數的運算',
    color: C,
    sections: ['1-1 負數與數線', '1-2 整數的加減', '1-3 整數的乘除與四則', '1-4 指數與科學記號'],
    slides: [

      {
        sec: '1-1', secName: '負數與數線',
        title: '這一節做三件事：放上數線、比大小、相反數與絕對值',
        points: [
          '<span class="k">負數</span>是「比基準 0 還少」的那一邊，前面寫「−」。',
          '在數線上，0 的右邊是正數，<b>左邊是負數</b>。',
          '這一節要會：<b>放上數線</b>、<b>比大小</b>、<b>相反數與絕對值</b>。'
        ],
        formula: { label: '這一節的主角', tex: '\\cdots,\\ -3,\\ -2,\\ -1,\\ 0,\\ 1,\\ 2,\\ 3,\\ \\cdots' },
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '負數是什麼？零上 3 度記 +3，零下 3 度記 −3。',
              d: () => BG + TX(220, 40, '以 0 度為基準，相反的兩邊', { anchor: 'middle', fs: 17, c: GREY })
                + BOX(40, 70, 160, 120, { r: 14, fill: 'rgba(37,99,235,.07)', stroke: BLU, sw: 2 })
                + TX(120, 110, '零上 3 度', { anchor: 'middle', fs: 18, c: INK })
                + TX(120, 165, '+3', { anchor: 'middle', fs: 40, c: BLU, fw: 900 })
                + BOX(240, 70, 160, 120, { r: 14, fill: 'rgba(225,29,72,.07)', stroke: RED, sw: 2 })
                + TX(320, 110, '零下 3 度', { anchor: 'middle', fs: 18, c: INK })
                + TX(320, 165, '−3', { anchor: 'middle', fs: 40, c: RED, fw: 900 })
                + TX(220, 240, '0 是基準，不是「沒有」', { anchor: 'middle', fs: 18, c: GRN }) },
            { t: '它長什麼樣？放在數線上，0 的左邊全是負數。',
              d: () => {
                const L = NL({ x0: 50, x1: 380, y: 150, min: -5, max: 5 });
                return BG + `<rect x="${L.X(-5) - 14}" y="112" width="${L.X(0) - L.X(-5) + 14}" height="76" fill="rgba(225,29,72,.08)"/>`
                  + `<rect x="${L.X(0)}" y="112" width="${L.X(5) - L.X(0) + 14}" height="76" fill="rgba(37,99,235,.08)"/>`
                  + L.g + TX(L.X(-2.5), 92, '負數', { anchor: 'middle', fs: 20, c: RED })
                  + TX(L.X(2.5), 92, '正數', { anchor: 'middle', fs: 20, c: BLU })
                  + TX(L.X(0), 92, '0', { anchor: 'middle', fs: 20, c: INK, fw: 900 })
                  + TX(220, 240, '數線就是一支躺平的溫度計', { anchor: 'middle', fs: 17, c: GREY });
              } },
            { t: '要對它做什麼？三件事。',
              d: () => BG + TX(220, 40, '這一節要做的三件事', { anchor: 'middle', fs: 17, c: GREY })
                + [['① 放上數線', '整數、小數、分數都放得上去', BLU],
                   ['② 比大小', '右邊的比較大', GRN],
                   ['③ 相反數與絕對值', '一個問「在哪」，一個問「幾格」', VIO]].map((r, i) => {
                  const y = 62 + i * 70;
                  return BOX(30, y, 380, 58, { r: 12, fill: '#fbfcfe', stroke: r[2], sw: 2 })
                    + TX(50, y + 25, r[0], { fs: 18, c: r[2] })
                    + TX(50, y + 48, r[1], { fs: 14.5, c: GREY });
                }).join('') }
          ], { acc: false });
        },
        caption: '先記住一句：<b>0 是基準</b>，不是「沒有」。'
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '相反的兩個量：一個記「＋」，另一個記「−」',
        points: [
          '零上 4 度記 \\(+4\\) 度，零下 4 度記 \\(-4\\) 度。',
          '賺錢記「＋」，賠錢就記「−」；往東記「＋」，往西就記「−」。',
          '剛好 0 度就記 \\(0\\)。'
        ],
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div id="fig"></div>
            <div class="ictrl"><label>溫度 <span class="ival" id="tv"></span> 度</label>
            <input type="range" id="ts" min="-10" max="10" step="1" value="-4"></div></div>`;
          const draw = () => {
            const t = +h.querySelector('#ts').value;
            h.querySelector('#tv').textContent = SGN(t);
            const Y = (v) => 140 - v * 10;
            let g = BOX(96, 26, 28, 240, { r: 14, fill: '#f8fafc', stroke: GREY, sw: 2 });
            g += `<rect x="104" y="${Y(t)}" width="12" height="${262 - Y(t)}" fill="${RED}" opacity=".85"/>`;
            g += `<circle cx="110" cy="266" r="17" fill="${RED}" opacity=".9"/>`;
            for (let v = -10; v <= 10; v++) {
              const y = Y(v), big = v % 2 === 0;
              g += SV.seg(124, y, 124 + (big ? 14 : 8), y, v === 0 ? INK : GREY, v === 0 ? 2.6 : 1.4);
              if (big) g += TX(90, y + 5, M(v), { anchor: 'end', fs: 13.5, c: v === 0 ? INK : GREY, fw: v === 0 ? 900 : 700 });
            }
            g += SV.seg(140, Y(0), 236, Y(0), GRN, 2, '6 5') + TX(242, Y(0) + 5, '0 度', { fs: 15, c: GRN });
            const word = t > 0 ? `零上 ${t} 度` : t < 0 ? `零下 ${-t} 度` : '剛好 0 度';
            const col = t > 0 ? BLU : t < 0 ? RED : GRN;
            g += TX(330, 70, word, { anchor: 'middle', fs: 22, c: INK });
            g += TX(330, 112, '記作', { anchor: 'middle', fs: 16, c: GREY });
            g += TX(330, 190, SGN(t), { anchor: 'middle', fs: 64, c: col, fw: 900 });
            g += TX(330, 236, t > 0 ? '比 0 高，用「＋」' : t < 0 ? '比 0 低，用「−」' : '在基準上，記 0', { anchor: 'middle', fs: 16, c: col });
            h.querySelector('#fig').innerHTML = svg('0 0 440 290', g);
          };
          h.querySelector('#ts').oninput = draw; draw();
        },
        caption: '拖滑桿：溫度在 0 度上面還是下面？',
        example: {
          q: '賺 300 元記作 \\(+300\\) 元，那麼賠 150 元記作多少？',
          steps: ['賺和賠是相反的兩件事。', '賺記「＋」，賠就記「−」。'],
          ans: '\\(-150\\) 元'
        }
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '基準可以自己定：以 70 分為基準，65 分記作 −5 分',
        points: [
          '比基準<b>多</b>記「＋」，比基準<b>少</b>記「−」。',
          '剛好 70 分記作 \\(0\\) 分：這個 0 不是考 0 分，是<b>剛好在基準上</b>。'
        ],
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div id="fig"></div>
            <div class="ictrl"><label>考 <span class="ival" id="sv">65</span> 分</label>
            <input type="range" id="ss" min="60" max="80" step="1" value="65"></div></div>`;
          const draw = () => {
            const s = +h.querySelector('#ss').value, d = s - 70;
            h.querySelector('#sv').textContent = s;
            const X = (v) => 40 + (v - 60) * 18;
            let g = TX(20, 46, '分數', { fs: 15, c: GREY }) + TX(20, 156, '記作', { fs: 15, c: GREY });
            [[76, 60], [186, -10]].forEach(([y, base]) => {
              g += SV.seg(28, y, 412, y, INK, 2);
              for (let v = 60; v <= 80; v++) {
                const big = v % 5 === 0, x = X(v);
                g += SV.seg(x, y - (big ? 8 : 5), x, y + (big ? 8 : 5), v === 70 ? GRN : (big ? INK : GREY), v === 70 ? 2.6 : (big ? 2 : 1.3));
                if (big) {
                  const lab = base === 60 ? String(v) : SGN(v - 70);
                  g += TX(x, y + 28, lab, { anchor: 'middle', fs: 14, c: v === 70 ? GRN : INK });
                }
              }
            });
            g += TX(X(70), 26, '基準', { anchor: 'middle', fs: 14, c: GRN });
            const col = d > 0 ? BLU : d < 0 ? RED : GRN, x = X(s);
            g += SV.seg(x, 76, x, 186, col, 2, '5 4') + SV.dot(x, 76, col, 7) + SV.dot(x, 186, col, 7);
            const say = d > 0 ? `比 70 多 ${d}，記作 ${SGN(d)} 分` : d < 0 ? `比 70 少 ${-d}，記作 ${M(d)} 分` : '剛好在基準上，記作 0 分';
            g += TX(220, 262, `考 ${s} 分：${say}`, { anchor: 'middle', fs: 18, c: col });
            h.querySelector('#fig').innerHTML = svg('0 0 440 286', g);
          };
          h.querySelector('#ss').oninput = draw; draw();
        },
        caption: '把滑桿拖到 70：記作 <b>0 分</b>，意思是「剛好及格」。',
        example: {
          q: '以 70 分為基準，76 分記作 \\(+6\\) 分。那麼 65 分記作多少？考 70 分記作多少？',
          steps: ['65 比 70 少 5，記作 \\(-5\\) 分。', '70 剛好在基準上，記作 \\(0\\) 分。'],
          ans: '\\(-5\\) 分；\\(0\\) 分'
        }
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '0 不是正數，也不是負數',
        points: [
          '比 0 大的是<span class="k">正數</span>，比 0 小的是<span class="k">負數</span>。',
          '<b>0 是基準</b>，自己站一格：正數、負數都不放它。',
          '正數前面的「＋」可以省略：\\(+7\\) 就是 \\(7\\)。'
        ],
        visual: (h) => {
          const chip = (x, y, lab, col) => BOX(x - 34, y - 24, 68, 46, { r: 10, fill: '#fff', stroke: col || LINE, sw: 2 })
            + (lab === 'half'
              ? TX(x - 9, y + 7, '−', { anchor: 'middle', fs: 20, c: INK }) + FRS(x + 6, y, '1', '2', { fs: 14 })
              : TX(x, y + 7, lab, { anchor: 'middle', fs: 20, c: INK }));
          const bins = () => [[18, '負數', RED], [162, '0', GREY], [296, '正數', BLU]].map(([x, t, c], i) =>
            BOX(x, 92, i === 1 ? 116 : 126, 170, { r: 14, fill: i === 1 ? '#f8fafc' : (c === RED ? 'rgba(225,29,72,.05)' : 'rgba(37,99,235,.05)'), stroke: c, sw: 2 })
            + TX(x + (i === 1 ? 58 : 63), 120, i === 1 ? '都不是' : t, { anchor: 'middle', fs: 17, c })).join('');
          SV.stepper(h, VB, [
            { t: '這五個數，哪些是正數、哪些是負數？',
              d: () => BG + chip(60, 46, '−4') + chip(140, 46, '0') + chip(220, 46, '+2.5') + chip(300, 46, 'half') + chip(380, 46, '7')
                + bins() },
            { t: '比 0 小放左邊，比 0 大放右邊；0 自己站中間。',
              d: () => BG + bins()
                + chip(81, 170, '−4', RED) + chip(81, 228, 'half', RED)
                + chip(220, 190, '0', GREY)
                + chip(359, 170, '+2.5', BLU) + chip(359, 228, '7', BLU)
                + TX(220, 46, '0 兩邊都不放', { anchor: 'middle', fs: 20, c: GRN }) }
          ], { acc: false });
        },
        caption: '三格的順序跟數線一樣：<b>負數在左、0 在中間、正數在右</b>。',
        example: {
          q: '把 \\(-4,\\ 0,\\ +2.5,\\ -\\frac{1}{2},\\ 7\\) 分成正數和負數。',
          steps: ['正數：\\(+2.5\\)、\\(7\\)。', '負數：\\(-4\\)、\\(-\\frac{1}{2}\\)。', '\\(0\\) 兩邊都不放。'],
          ans: '正數 \\(+2.5,\\ 7\\)；負數 \\(-4,\\ -\\frac{1}{2}\\)'
        }
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '把溫度計躺平，就是數線',
        points: [
          '上面變右邊、下面變左邊：<b>越右邊越大</b>。',
          '數線要有三樣：<span class="k">原點</span> \\(O\\)（0 的位置）、<b>向右的箭頭</b>、<b>每格一樣長</b>。'
        ],
        visual: (h) => {
          const vert = () => {
            let g = SV.seg(220, 260, 220, 28, INK, 2.2) + `<polygon points="220,16 213.5,29 226.5,29" fill="${INK}"/>`;
            for (let v = -5; v <= 5; v++) {
              const y = 143 - v * 22;
              g += SV.seg(211, y, 229, y, INK, 2) + TX(240, y + 5, M(v), { fs: 14, fw: v === 0 ? 900 : 700 });
            }
            return g;
          };
          SV.stepper(h, VB, [
            { t: '溫度計直直的：上面比 0 高，下面比 0 低。',
              d: () => BG + vert() + TX(110, 60, '比 0 高', { anchor: 'middle', fs: 17, c: BLU }) + TX(110, 236, '比 0 低', { anchor: 'middle', fs: 17, c: RED }) },
            { t: '往右躺平：上面轉到右邊，下面轉到左邊。',
              d: (k) => {
                if (k > 0.97) return BG + NL({ x0: 80, x1: 360, y: 143, min: -5, max: 5 }).g;
                return BG + `<g transform="rotate(${90 * k} 220 143)">${vert()}</g>`;
              } },
            { t: '數線三樣：原點 O、向右的箭頭、每格一樣長。',
              d: () => {
                const L = NL({ x0: 80, x1: 360, y: 143, min: -5, max: 5 });
                return BG + L.g
                  + TX(L.X(0), 112, 'O', { anchor: 'middle', fs: 20, c: GRN, fw: 900 })
                  + TX(L.X(0), 82, '原點', { anchor: 'middle', fs: 16, c: GRN })
                  + TX(392, 118, '正向', { anchor: 'middle', fs: 16, c: BLU })
                  + SPAN(L.X(2), L.X(3), 200, VIO, '') + SPAN(L.X(3), L.X(4), 200, VIO, '')
                  + TX(L.X(3), 230, '每一格一樣長', { anchor: 'middle', fs: 15, c: VIO })
                  + TX(L.X(-3), 230, '0 的左邊是負數', { anchor: 'middle', fs: 15, c: RED });
              } }
          ], { acc: false });
        },
        caption: '畫數線時先畫這三樣，再標數字。'
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '從原點往右走幾格是正幾，往左走幾格就是負幾',
        points: [
          '點在數線上的位置叫<span class="k">坐標</span>，寫在括號裡：\\(A(3)\\)、\\(B(-4)\\)。',
          '在原點左邊 1.5 格，坐標就是 \\(-1.5\\)。'
        ],
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div id="fig"></div>
            <div class="ictrl"><label>點 A 的坐標 <span class="ival" id="av"></span></label>
            <input type="range" id="as" min="-5" max="5" step="0.5" value="-3.5"></div></div>`;
          const draw = () => {
            const a = +h.querySelector('#as').value;
            h.querySelector('#av').textContent = M(a);
            const L = NL({ x0: 40, x1: 390, y: 150, min: -5, max: 5, sub: 2 });
            const col = a > 0 ? BLU : a < 0 ? RED : GRN;
            let g = L.g;
            if (a !== 0) g += HOP(L.X(0), L.X(a), 140, col, (a > 0 ? '往右 ' : '往左 ') + M(Math.abs(a)) + ' 格');
            g += SV.dot(L.X(a), 150, col, 7.5);
            g += TX(L.X(a), 214, `A(${M(a)})`, { anchor: 'middle', fs: 20, c: col });
            g += TX(220, 262, a === 0 ? 'A 就在原點上：A(0)' : `原點${a > 0 ? '右' : '左'}邊 ${M(Math.abs(a))} 格 → 坐標 ${M(a)}`, { anchor: 'middle', fs: 17, c: INK });
            h.querySelector('#fig').innerHTML = svg('0 0 440 286', g);
          };
          h.querySelector('#as').oninput = draw; draw();
        },
        caption: '小刻度是半格：<b>先數整格，再看有沒有多半格</b>。',
        example: {
          q: '數線上，點 B 在原點左邊 4 格，點 C 在原點右邊 2.5 格。寫出 B、C 的坐標。',
          steps: ['左邊用「−」：\\(B(-4)\\)。', '右邊是正數，「＋」可以省略：\\(C(2.5)\\)。'],
          ans: '\\(B(-4)\\)、\\(C(2.5)\\)'
        }
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '標負的帶分數：先站到整數，再往「左」切',
        points: [
          '\\(-2\\frac{1}{3}\\) 是從 \\(-2\\) 再往<b>左</b>走 \\(\\frac{1}{3}\\) 格。',
          '所以它在 \\(-2\\) 和 \\(-3\\) 之間，<b>不在</b> \\(-2\\) 和 \\(-1\\) 之間。',
          '正的 \\(2\\frac{1}{3}\\) 往右切，負的往左切，左右對稱。'
        ],
        visual: (h) => {
          const L = NL({ x0: 40, x1: 390, y: 160, min: -3, max: 3 });
          const thirds = (a, b, col) => [1, 2].map(j => { const x = L.X(a + (b - a) * j / 3); return SV.seg(x, 152, x, 168, col, 2); }).join('');
          SV.stepper(h, VB, [
            { t: '先站到 −2。',
              d: () => BG + L.g + SV.dot(L.X(-2), 160, RED, 7) + TX(L.X(-2) + 10, 134, '先站在 −2', { fs: 16, c: RED }) },
            { t: '有負號，就面向左邊：答案一定在 −2 和 −3 之間。',
              d: () => `<rect x="${L.X(-3)}" y="138" width="${L.X(-2) - L.X(-3)}" height="44" fill="rgba(225,29,72,.12)"/>`
                + HOP(L.X(-2), L.X(-2.9), 150, RED, '') + TX(L.X(-2.5), 232, '在這一段', { anchor: 'middle', fs: 15, c: RED }) },
            { t: '把 −3 到 −2 切成 3 等分，從 −2 往左跨 1 格。',
              d: (k) => thirds(-2, -3, RED) + SV.dot(L.X(-2 - k / 3), 160, RED, 8)
                + (k > 0.9 ? MIXS(L.X(-2 - 1 / 3) + 4, 92, '−2', '1', '3', { fs: 20, c: RED }) : '') },
            { t: '對照正的 2 又三分之一：站到 2，往右跨 1 格。',
              d: () => thirds(2, 3, BLU) + SV.dot(L.X(2), 160, BLU, 6) + HOP(L.X(2), L.X(2 + 1 / 3), 150, BLU, '')
                + SV.dot(L.X(2 + 1 / 3), 160, BLU, 8) + MIXS(L.X(2 + 1 / 3) + 4, 92, '2', '1', '3', { fs: 20, c: BLU })
                + TX(L.X(0), 262, '左右對稱，離原點一樣遠', { anchor: 'middle', fs: 16, c: GRN }) }
          ]);
        },
        caption: '口訣：<b>先站到整數，看負號就面向左</b>，再切等分。',
        example: {
          q: '在數線上標出 \\(-2\\frac{1}{4}\\)。',
          steps: ['先站到 \\(-2\\)，有負號，面向左邊。', '把 \\(-3\\) 到 \\(-2\\) 切成 4 等分。', '從 \\(-2\\) 往左跨 1 格。'],
          ans: '在 \\(-2\\) 和 \\(-3\\) 之間，從 \\(-2\\) 往左第 1 格'
        }
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '數線上，越右邊的數越大',
        points: [
          '兩個數比大小：先放上數線，<b>右邊的比較大</b>。',
          '負數都比 0 小，0 比正數小。'
        ],
        formula: { label: '數線上從左到右', tex: '\\cdots\\lt -2\\lt -1\\lt 0\\lt 1\\lt 2\\lt\\cdots' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div id="fig"></div>
            <div class="ictrl"><label>a ＝ <span class="ival" id="av"></span></label>
            <input type="range" id="as" min="-7" max="7" step="1" value="-2">
            <label>b ＝ <span class="ival" id="bv"></span></label>
            <input type="range" id="bs" min="-7" max="7" step="1" value="-7"></div></div>`;
          const draw = () => {
            const a = +h.querySelector('#as').value, b = +h.querySelector('#bs').value;
            h.querySelector('#av').textContent = M(a); h.querySelector('#bv').textContent = M(b);
            const L = NL({ x0: 30, x1: 396, y: 130, min: -7, max: 7, fs: 13 });
            let g = L.g + SV.dot(L.X(a), 130, BLU, 8) + TX(L.X(a), 100, 'a', { anchor: 'middle', fs: 18, c: BLU })
              + SV.dot(L.X(b), 130, VIO, 8) + TX(L.X(b), a === b ? 80 : 100, 'b', { anchor: 'middle', fs: 18, c: VIO });
            const rel = a > b ? '＞' : a < b ? '＜' : '＝';
            g += TX(220, 220, `${M(a)}  ${rel}  ${M(b)}`, { anchor: 'middle', fs: 34, c: INK, fw: 900 });
            g += TX(220, 258, a === b ? '同一個點，一樣大' : `${M(Math.max(a, b))} 在右邊，比較大`, { anchor: 'middle', fs: 17, c: GRN });
            h.querySelector('#fig').innerHTML = svg('0 0 440 280', g);
          };
          h.querySelector('#as').oninput = draw; h.querySelector('#bs').oninput = draw; draw();
        },
        caption: '開口朝向大的那一邊：\\(-2\\gt -7\\)。',
        example: {
          q: '填 ＞ 或 ＜：\\(-4\\ \\square\\ 2\\)、\\(0\\ \\square\\ -3\\)、\\(-2\\ \\square\\ -7\\)',
          steps: ['\\(-4\\) 在 \\(2\\) 的左邊：\\(-4\\lt 2\\)。', '\\(0\\) 在 \\(-3\\) 的右邊：\\(0\\gt -3\\)。', '\\(-2\\) 在 \\(-7\\) 的右邊：\\(-2\\gt -7\\)。'],
          ans: '＜、＞、＞'
        }
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '兩個負數：離 0 越遠，反而越小',
        points: [
          '負數在 0 的左邊，<b>越往左越小</b>。',
          '冷凍庫 \\(-18\\) 度比冷藏室 \\(-4\\) 度冷，所以 \\(-18\\lt -4\\)。'
        ],
        visual: (h) => {
          h.innerHTML = xoRows([
            { tag: '只看數字', bad: '\\(-5\\gt -3\\)<br>（因為 5 比 3 大）', good: '\\(-5\\lt -3\\)<br>\\(-5\\) 在 \\(-3\\) 的左邊' },
            { tag: '小數也一樣', bad: '\\(-1.8\\gt -1.5\\)', good: '\\(-1.8\\lt -1.5\\)<br>\\(-1.8\\) 離 0 比較遠' },
            { tag: '想想溫度', bad: '\\(-18\\) 度比 \\(-4\\) 度熱', good: '\\(-18\\) 度比較冷<br>\\(-18\\lt -4\\)' }
          ]);
        },
        caption: '比兩個負數：<b>誰離 0 遠，誰就小</b>。',
        example: {
          q: '填 ＞ 或 ＜：\\(-1.5\\ \\square\\ -1.8\\)',
          steps: ['\\(-1.8\\) 離 0 比較遠，在比較左邊。', '右邊的大：\\(-1.5\\gt -1.8\\)。'],
          ans: '＞'
        }
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '算算看：正負數、標點、比大小',
        points: [
          '先自己寫，再拖滑桿對答案。',
          '第 2 題：先站到哪個整數？往哪一邊切？'
        ],
        visual: (h) => {
          const L = NL({ x0: 60, x1: 380, y: 160, min: -3, max: 1, sub: 4 });
          const q = (ans) => BG
            + TX(16, 38, '1.', { fs: 18, c: VIO }) + TX(40, 38, '以 60 分為基準，54 分記作 ____ 分；', { fs: 17 })
            + TX(40, 66, '60 分記作 ____ 分。', { fs: 17 })
            + TX(16, 106, '2.', { fs: 18, c: VIO }) + TX(40, 106, '在數線上標出', { fs: 17 }) + MIXS(184, 100, '−1', '3', '4', { fs: 18 })
            + L.g
            + TX(16, 236, '3.', { fs: 18, c: VIO }) + TX(40, 236, '−5 ___ −2　　0 ___ −0.8', { fs: 19 })
            + (ans
              ? TX(424, 66, '答：−6；0', { anchor: 'end', fs: 19, c: RED })
                + SV.dot(L.X(-1.75), 160, RED, 8) + TX(L.X(-1.75), 136, '這裡', { anchor: 'middle', fs: 15, c: RED })
                + TX(424, 236, '答：＜；＞', { anchor: 'end', fs: 19, c: RED })
                + TX(40, 272, '−1 往左跨 3 格；−5 在左邊所以比較小', { fs: 14.5, c: GRN })
              : '');
          SV.stepper(h, VB, [
            { t: '先在紙上寫。', d: () => q(false) },
            { t: '對答案。', d: () => q(true) }
          ], { acc: false });
        },
        caption: '第 2 題的點要落在 <b>−1 和 −2 之間</b>，不是 −1 和 0 之間。'
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '相反數：離 0 一樣遠、方向相反',
        points: [
          '\\(4\\) 和 \\(-4\\) 到原點都是 4 格，一個在右、一個在左。',
          '這樣的兩個數，互為<span class="k">相反數</span>。',
          '找相反數：<b>只把正負號換掉</b>，數字不變。'
        ],
        formula: { label: '相反數', tex: '6\\ \\text{的相反數是}\\ -6\\qquad -8\\ \\text{的相反數是}\\ 8' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div id="fig"></div>
            <div class="ictrl"><label>這個數 <span class="ival" id="av"></span></label>
            <input type="range" id="as" min="-6" max="6" step="0.5" value="4"></div></div>`;
          const draw = () => {
            const a = +h.querySelector('#as').value;
            h.querySelector('#av').textContent = M(a);
            const L = NL({ x0: 40, x1: 390, y: 140, min: -6, max: 6 });
            let g = L.g;
            if (a === 0) {
              g += SV.dot(L.X(0), 140, GRN, 8) + TX(220, 250, '0 的相反數就是 0 自己', { anchor: 'middle', fs: 18, c: GRN });
            } else {
              const cA = a > 0 ? BLU : RED, cB = a > 0 ? RED : BLU;
              g += SPAN(L.X(0), L.X(a), 200, cA, M(Math.abs(a)) + ' 格') + SPAN(L.X(0), L.X(-a), 200, cB, M(Math.abs(a)) + ' 格');
              g += SV.dot(L.X(a), 140, cA, 8) + TX(L.X(a), 108, M(a), { anchor: 'middle', fs: 20, c: cA });
              g += SV.dot(L.X(-a), 140, cB, 8) + TX(L.X(-a), 108, M(-a), { anchor: 'middle', fs: 20, c: cB });
              g += TX(220, 268, `${M(a)} 和 ${M(-a)} 互為相反數`, { anchor: 'middle', fs: 18, c: INK });
            }
            g += TX(L.X(0), 76, '0 在正中間', { anchor: 'middle', fs: 14, c: GRN });
            h.querySelector('#fig').innerHTML = svg('0 0 440 286', g);
          };
          h.querySelector('#as').oninput = draw; draw();
        },
        caption: '兩個點以 <b>0</b> 為中心，左右對稱。',
        example: {
          q: '寫出 \\(6\\)、\\(-8\\)、\\(-2.5\\)、\\(\\frac{1}{3}\\) 的相反數。',
          steps: ['只換正負號：\\(6\\to -6\\)、\\(-8\\to 8\\)。', '\\(-2.5\\to 2.5\\)、\\(\\frac{1}{3}\\to -\\frac{1}{3}\\)。'],
          ans: '\\(-6\\)、\\(8\\)、\\(2.5\\)、\\(-\\frac{1}{3}\\)'
        }
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '相反數要從「0」量，不是從隨便哪一點',
        points: [
          '\\(2\\) 和 \\(-4\\) 到 \\(-1\\) 一樣遠，但它們<b>不是</b>相反數。',
          '要量的是<b>到原點的距離</b>：2 格對 4 格，不一樣。',
          '\\(2\\) 的相反數是 \\(-2\\)。'
        ],
        visual: (h) => {
          const L = NL({ x0: 40, x1: 390, y: 150, min: -5, max: 3 });
          const pts = () => SV.dot(L.X(2), 150, BLU, 7) + TX(L.X(2), 120, 'A(2)', { anchor: 'middle', fs: 16, c: BLU })
            + SV.dot(L.X(-4), 150, RED, 7) + TX(L.X(-4), 120, 'B(−4)', { anchor: 'middle', fs: 16, c: RED });
          SV.stepper(h, VB, [
            { t: 'A 和 B 到 C(−1) 都是 3 格，左右一樣遠……',
              d: () => BG + L.g + pts() + SV.dot(L.X(-1), 150, GREY, 7) + TX(L.X(-1), 120, 'C(−1)', { anchor: 'middle', fs: 16, c: GREY })
                + SPAN(L.X(-1), L.X(2), 208, GREY, '3 格') + SPAN(L.X(-4), L.X(-1), 208, GREY, '3 格')
                + TX(220, 40, '2 和 −4 是相反數嗎？', { anchor: 'middle', fs: 19, c: INK }) },
            { t: '改從原點量：A 是 2 格，B 是 4 格，不一樣遠。',
              d: () => BG + L.g + pts()
                + SPAN(L.X(0), L.X(2), 208, BLU, '2 格') + SPAN(L.X(-4), L.X(0), 208, RED, '4 格')
                + TX(L.X(0), 98, 'O', { anchor: 'middle', fs: 18, c: GRN, fw: 900 })
                + TX(220, 40, '不是。中心要是 0', { anchor: 'middle', fs: 19, c: RED }) },
            { t: '2 的相反數在原點左邊 2 格：−2。',
              d: () => BG + L.g + pts() + SV.dot(L.X(-2), 150, GRN, 8) + TX(L.X(-2), 120, '−2', { anchor: 'middle', fs: 18, c: GRN })
                + SPAN(L.X(-2), L.X(0), 208, GRN, '2 格') + SPAN(L.X(0), L.X(2), 208, BLU, '2 格')
                + TX(220, 40, '2 的相反數是 −2', { anchor: 'middle', fs: 19, c: GRN }) }
          ], { acc: false });
        },
        caption: '找相反數，一定<b>從 0 開始量</b>。'
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '−(−5) 讀作「−5 的相反數」，等於 5',
        points: [
          '前面多一個「−」，就是<b>取相反數</b>：翻到 0 的另一邊。',
          '所以前面有「−」的，<b>不一定是負數</b>。',
          '\\(a=5\\) 時，\\(-a=-5\\)；\\(a=-5\\) 時，\\(-a=-(-5)=5\\)。'
        ],
        visual: (h) => {
          const L = NL({ x0: 40, x1: 390, y: 170, min: -6, max: 6 });
          SV.stepper(h, VB, [
            { t: '−5 在原點左邊 5 格。',
              d: () => BG + L.g + SV.dot(L.X(-5), 170, RED, 8) + TX(L.X(-5), 140, '−5', { anchor: 'middle', fs: 20, c: RED }) },
            { t: '−(−5) 是「−5 的相反數」：翻到 0 的另一邊。',
              d: (k) => {
                const r = L.X(5) - L.X(0);
                const cx = L.X(0) - r * Math.cos(Math.PI * k), cy = 170 - r * 0.55 * Math.sin(Math.PI * k);
                return `<path d="M${L.X(-5)},170 A${r},${r * 0.55} 0 0 1 ${L.X(5)},170" fill="none" stroke="${GRN}" stroke-width="2" stroke-dasharray="6 5"/>`
                  + TX(L.X(0), 170 - r * 0.55 - 12, '翻到另一邊，一樣 5 格', { anchor: 'middle', fs: 15, c: GRN })
                  + SV.dot(cx, cy, GRN, 8);
              } },
            { t: '所以 −(−5) ＝ 5，是正數。',
              d: () => SV.dot(L.X(5), 170, BLU, 8) + TX(L.X(5), 140, '5', { anchor: 'middle', fs: 20, c: BLU })
                + TX(220, 262, '−(−5) ＝ 5', { anchor: 'middle', fs: 26, c: BLU, fw: 900 }) }
          ]);
        },
        caption: '讀法換一下就不會錯：<b>「−」＝「…的相反數」</b>。',
        example: {
          q: '\\(-(-4)=?\\)；若 \\(a=-3\\)，\\(-a=?\\)',
          steps: ['\\(-(-4)\\) 是 \\(-4\\) 的相反數，等於 \\(4\\)。', '\\(-a=-(-3)\\)，是 \\(-3\\) 的相反數，等於 \\(3\\)。'],
          ans: '\\(4\\)；\\(3\\)（正數）'
        }
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '一個數加上它的相反數，等於 0',
        points: [
          '往右走 5 格，再往左走 5 格，回到 0。',
          '\\(5+(-5)=0\\)，\\((-7)+7=0\\)。'
        ],
        formula: { label: '相反數加起來', tex: '5+(-5)=0' },
        visual: (h) => {
          const L = NL({ x0: 40, x1: 390, y: 180, min: -6, max: 6 });
          SV.stepper(h, VB, [
            { t: '從 0 出發，往右走 5 格（＋5）。',
              d: (k) => BG + L.g + HOP(L.X(0), L.X(5 * Math.max(k, 0.02)), 170, BLU, k > 0.9 ? '＋5' : '')
                + SV.dot(L.X(5 * k), 180, BLU, 7) },
            { t: '再往左走 5 格（−5）。',
              d: (k) => `<g transform="translate(0,-60)">${HOP(L.X(5), L.X(5 - 5 * Math.max(k, 0.02)), 170, RED, k > 0.9 ? '−5' : '')}</g>`
                + SV.dot(L.X(5 - 5 * k), 180, RED, 7) },
            { t: '回到原點：5 ＋（−5）＝ 0。',
              d: () => SV.dot(L.X(0), 180, GRN, 9) + TX(220, 262, '5 ＋（−5）＝ 0', { anchor: 'middle', fs: 24, c: GRN, fw: 900 }) }
          ]);
        },
        caption: '走過去、走回來，<b>剛好抵消</b>。',
        example: {
          q: '\\((-7)+7=?\\)',
          steps: ['先往左走 7 格，再往右走 7 格。', '回到原點。'],
          ans: '\\(0\\)'
        }
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '絕對值：一個數到原點有幾格',
        points: [
          '\\(|-6|\\) 讀作「\\(-6\\) 的<span class="k">絕對值</span>」，問的是<b>到原點有幾格</b>。',
          '距離沒有負的，所以絕對值<b>不會是負數</b>。',
          '\\(|-6|=6\\)，\\(|4|=4\\)，\\(|0|=0\\)。'
        ],
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div id="fig"></div>
            <div class="ictrl"><label>這個數 <span class="ival" id="av"></span></label>
            <input type="range" id="as" min="-8" max="8" step="0.5" value="-6"></div></div>`;
          const draw = () => {
            const a = +h.querySelector('#as').value;
            h.querySelector('#av').textContent = M(a);
            const L = NL({ x0: 30, x1: 396, y: 120, min: -8, max: 8, fs: 13 });
            const col = a > 0 ? BLU : a < 0 ? RED : GRN;
            let g = L.g + SV.dot(L.X(a), 120, col, 8) + TX(L.X(a), 92, M(a), { anchor: 'middle', fs: 18, c: col });
            if (a !== 0) g += SPAN(L.X(0), L.X(a), 180, VIO, M(Math.abs(a)) + ' 格');
            g += TX(220, 262, `|${M(a)}| ＝ ${M(Math.abs(a))}`, { anchor: 'middle', fs: 30, c: VIO, fw: 900 });
            h.querySelector('#fig').innerHTML = svg('0 0 440 286', g);
          };
          h.querySelector('#as').oninput = draw; draw();
        },
        caption: '不管往左還是往右，<b>只問走了幾格</b>。',
        example: {
          q: '計算 \\(|-9|\\)、\\(|+3.5|\\)、\\(\\left|-\\frac{1}{4}\\right|\\)、\\(|0|\\)。',
          steps: ['到原點的格數：\\(|-9|=9\\)、\\(|+3.5|=3.5\\)。', '\\(\\left|-\\frac{1}{4}\\right|=\\frac{1}{4}\\)；\\(0\\) 就在原點上，\\(|0|=0\\)。'],
          ans: '\\(9\\)、\\(3.5\\)、\\(\\frac{1}{4}\\)、\\(0\\)'
        }
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '離原點越遠，絕對值越大',
        points: [
          '\\(-8\\) 比 \\(-3\\) 離原點遠，所以 \\(|-8|\\gt |-3|\\)。',
          '注意：\\(-8\\lt -3\\)，但 \\(|-8|\\gt |-3|\\)——<b>比的東西不一樣</b>。'
        ],
        visual: (h) => {
          const L = NL({ x0: 40, x1: 390, y: 120, min: -9, max: 1, fs: 14 });
          SV.stepper(h, VB, [
            { t: '−3 到原點 3 格。',
              d: () => BG + L.g + SV.dot(L.X(-3), 120, BLU, 8) + TX(L.X(-3), 92, '−3', { anchor: 'middle', fs: 18, c: BLU })
                + SPAN(L.X(-3), L.X(0), 176, BLU, '3 格') },
            { t: '−8 到原點 8 格，比較遠。',
              d: () => SV.dot(L.X(-8), 120, RED, 8) + TX(L.X(-8), 92, '−8', { anchor: 'middle', fs: 18, c: RED })
                + SPAN(L.X(-8), L.X(0), 216, RED, '8 格') },
            { t: '比位置：−8 比較小；比格數：|−8| 比較大。',
              d: () => TX(130, 272, '−8 ＜ −3', { anchor: 'middle', fs: 22, c: INK }) + TX(310, 272, '|−8| ＞ |−3|', { anchor: 'middle', fs: 22, c: VIO }) }
          ]);
        },
        caption: '絕對值比大小：<b>誰離 0 遠，誰的絕對值大</b>。',
        example: {
          q: '填 ＞ 或 ＜：\\(|-9|\\ \\square\\ |-4|\\)',
          steps: ['\\(-9\\) 離原點 9 格，\\(-4\\) 離原點 4 格。', '9 格比較遠：\\(|-9|\\gt |-4|\\)。'],
          ans: '＞'
        }
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '−|−5|：先算絕對值，再看外面的「−」',
        points: [
          '先算框框裡面：\\(|-5|=5\\)。',
          '外面的「−」再取相反數：\\(-|-5|=-5\\)。'
        ],
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '先看框框裡面：|−5| 是 −5 到原點的格數。',
              d: () => BG + TX(220, 90, '−|−5|', { anchor: 'middle', fs: 48, c: INK, fw: 900 })
                + `<rect x="196" y="44" width="92" height="64" rx="10" fill="none" stroke="${VIO}" stroke-width="2.6"/>`
                + TX(242, 140, '|−5| ＝ 5', { anchor: 'middle', fs: 22, c: VIO }) },
            { t: '外面的「−」：5 的相反數是 −5。',
              d: () => TX(220, 196, '−|−5| ＝ −5', { anchor: 'middle', fs: 30, c: RED, fw: 900 }) },
            { t: '同樣的做法：−|6| ＝ −6。',
              d: () => TX(220, 252, '−|6| ＝ −6', { anchor: 'middle', fs: 24, c: GRN, fw: 800 }) }
          ]);
        },
        caption: '絕對值算出來一定不是負的；<b>是外面的「−」讓它變負</b>。',
        example: {
          q: '計算 \\(-|-3|\\)、\\(-|7|\\)。',
          steps: ['\\(|-3|=3\\)，外面取相反數：\\(-3\\)。', '\\(|7|=7\\)，外面取相反數：\\(-7\\)。'],
          ans: '\\(-3\\)、\\(-7\\)'
        }
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '整節收成一句：相反數問「在哪」，絕對值問「幾格」',
        points: [
          '<b>相反數</b>：翻到 0 的另一邊，答案帶正負號。',
          '<b>絕對值</b>：到 0 有幾格，答案不會是負的。'
        ],
        visual: (h) => {
          const cards = [['正數和負數', '以 0 為基準，記＋或−'], ['數線', '右邊的比較大'],
            ['相反數', '問位置：翻到另一邊', BLU], ['絕對值', '問格數：到 0 幾格', VIO]];
          SV.stepper(h, SECVB, [
            { t: '這一節學了四個名字。', d: () => SECBG + TX(220, 30, '這一節的四個名字', { anchor: 'middle', fs: 16, c: GREY }) + secCards(cards, false, -1) },
            { t: '每個名字一句話；最後兩個不要搞混。', d: () => SECBG + TX(220, 30, '每個名字一句話', { anchor: 'middle', fs: 16, c: GREY }) + secCards(cards, true, -1) }
          ], { acc: false });
        },
        caption: '\\(-7\\) 的相反數是 \\(7\\)；\\(7\\) 的相反數是 \\(-7\\)；\\(|-7|=7\\)。'
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '最常錯的四件事',
        points: [
          '先看左邊錯在哪，再對右邊。',
          '負數比大小、相反數、絕對值，各有一個陷阱。'
        ],
        visual: (h) => {
          h.innerHTML = xoRows([
            { tag: '相反數當成絕對值', bad: '\\(5\\) 的相反數是 \\(5\\)', good: '\\(5\\) 的相反數是 \\(-5\\)' },
            { tag: '絕對值寫成負的', bad: '\\(|-5|=-5\\)', good: '\\(|-5|=5\\)：格數沒有負的' },
            { tag: '負數只看數字', bad: '\\(-7\\gt -2\\)', good: '\\(-7\\lt -2\\)：\\(-7\\) 在左邊' },
            { tag: '負分數標錯邊', bad: '\\(-2\\frac{1}{3}\\) 在 \\(-2\\) 和 \\(-1\\) 之間', good: '在 \\(-2\\) 和 \\(-3\\) 之間' }
          ]);
        },
        caption: '每一條都可以畫數線檢查。'
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '算算看：相反數與絕對值',
        points: [
          '先自己寫，再拖滑桿對答案。',
          '第 1 題三格都要對。'
        ],
        visual: (h) => {
          const q = (ans) => BG
            + TX(16, 38, '1.', { fs: 18, c: VIO }) + TX(40, 38, '−7 的相反數是 ____', { fs: 17 })
            + TX(40, 66, '7 的相反數是 ____', { fs: 17 }) + TX(40, 94, '|−7| ＝ ____', { fs: 17 })
            + TX(16, 136, '2.', { fs: 18, c: VIO }) + TX(40, 136, '−(−4) ＝ ____', { fs: 17 })
            + TX(40, 164, '（−6）＋ 6 ＝ ____', { fs: 17 })
            + TX(16, 206, '3.', { fs: 18, c: VIO }) + TX(40, 206, '|−9| ___ |−4|', { fs: 17 })
            + TX(40, 234, '因為 −9 離原點比較（遠／近）', { fs: 17 })
            + (ans
              ? [[38, '7'], [66, '−7'], [94, '7'], [136, '4'], [164, '0'], [206, '＞'], [234, '遠']]
                .map(([y, t]) => TX(410, y, t, { anchor: 'end', fs: 20, c: RED })).join('')
                + TX(40, 272, '相反數帶正負號；絕對值是格數', { fs: 15, c: GRN })
              : '');
          SV.stepper(h, VB, [
            { t: '先在紙上寫。', d: () => q(false) },
            { t: '對答案。', d: () => q(true) }
          ], { acc: false });
        },
        caption: '−(−4)：讀成「−4 的相反數」。'
      },

      {
        sec: '1-1', secName: '負數與數線',
        title: '行有餘力：離原點 5 格的點，左右各一個',
        points: [
          '離原點 5 格：往右是 \\(5\\)，往左是 \\(-5\\)，<b>有兩個</b>。',
          '離原點不到 3.5 格的整數：從 \\(-3\\) 到 \\(3\\)，共 7 個。'
        ],
        visual: (h) => {
          const L = NL({ x0: 40, x1: 390, y: 130, min: -6, max: 6 });
          SV.stepper(h, VB, [
            { t: '離原點剛好 5 格的點有哪些？',
              d: () => BG + L.g + SPAN(L.X(0), L.X(5), 186, BLU, '5 格') + SPAN(L.X(-5), L.X(0), 186, RED, '5 格')
                + SV.dot(L.X(5), 130, BLU, 8) + SV.dot(L.X(-5), 130, RED, 8)
                + TX(L.X(5), 100, '5', { anchor: 'middle', fs: 18, c: BLU }) + TX(L.X(-5), 100, '−5', { anchor: 'middle', fs: 18, c: RED }) },
            { t: '離原點不到 3.5 格的整數有哪些？',
              d: () => BG + L.g
                + `<rect x="${L.X(-3.5)}" y="112" width="${L.X(3.5) - L.X(-3.5)}" height="36" fill="rgba(5,150,105,.12)"/>`
                + [-3, -2, -1, 0, 1, 2, 3].map(v => SV.dot(L.X(v), 130, GRN, 7)).join('')
                + TX(220, 92, '−3、−2、−1、0、1、2、3', { anchor: 'middle', fs: 18, c: GRN })
                + TX(220, 240, '−3.5 和 3.5 本身不算（「不到」）', { anchor: 'middle', fs: 15, c: GREY }) }
          ], { acc: false });
        },
        caption: '想不出來就<b>畫數線，從原點往兩邊數</b>。'
      },

      {
        ...S2, title: '這一節做三件事：加、減、算距離',
        points: ['<b>加法</b>是把兩堆合在一起。', '<b>減法</b>是拿走一堆。', '兩點的<b>距離</b>，也用減法算。'],
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '一個 +1 和一個 −1 碰在一起，變成 0。',
              d: (k) => BG + CT(220, 44, '一個 +1，一個 −1', 18, GREY)
                + CH(90 + 94 * k, 120, 1, k > 0.9 ? 0.45 : 1, 34) + CH(350 - 94 * k, 120, -1, k > 0.9 ? 0.45 : 1, 34)
                + (k > 0.9 ? CT(220, 224, '合起來是 0', 32, GRN, { fw: 900 }) : '') },
            { t: '3 個 +1 和 2 個 −1：圈掉兩對，剩 1 個 +1。',
              d: (k) => BG + CHS(150, 76, 2, 1, 70, 9, 1 - 0.65 * k) + CH(290, 76, 1) + CHS(150, 130, 2, -1, 70, 9, 1 - 0.65 * k)
                + [150, 220].map(x => `<rect x="${x - 25}" y="50" width="50" height="106" rx="25" fill="none" stroke="${GRN}" stroke-width="2.6" opacity="${k}"/>`).join('')
                + CT(220, 224, '3＋(−2)＝1', 34, BLU, { fw: 900 }) },
            { t: '要對它做什麼？三件事。',
              d: () => CARD3([['① 加法', '兩堆合在一起'], ['② 減法', '拿走一堆'], ['③ 距離', '數線上兩點相差幾格']]) }
          ], NOAC);
        },
        caption: '一個 +1 和一個 −1，合起來是 <b>0</b>。'
      },

      {
        ...S2, title: '同號相加：數字相加，符號不變',
        points: ['兩堆都是負的，合起來<b>還是負的</b>。', '數字用加的，負號留著。', '拖滑桿：右堆越多，答案往哪邊走？'],
        visual: (h) => SLD(h, { min: 1, max: 6, val: 4, txt: v => `右堆 ${v} 個 −1` }, (n) => {
          const L = NL({ x0: 40, x1: 390, y: 232, min: -10, max: 0 });
          return BOX(16, 12, 180, 100, { r: 14, stroke: RED }) + CHS(62, 62, 3, -1) + CT(220, 72, '＋', 26, INK)
            + BOX(244, 12, 180, 100, { r: 14, stroke: RED }) + CHS(290, n > 3 ? 41 : 62, n, -1, 44, 3)
            + CT(220, 150, `(−3)＋(−${n})＝−${3 + n}`, 29, RED, { fw: 900 })
            + L.g + SV.dot(L.X(-3), 232, GREY, 6) + HOP(L.X(-3), L.X(-3 - n), 222, RED, '') + SV.dot(L.X(-3 - n), 232, RED, 8);
        }),
        caption: '兩個都負，愈加愈負。',
        example: { q: '計算 \\((-3)+(-4)\\)。', steps: ['3 個負的，加 4 個負的。', '共 7 個負的。'], ans: '\\(-7\\)' }
      },

      {
        ...S2, title: '異號相加：先抵銷，看剩下哪一種',
        points: ['一正一負，<b>抵銷成 0</b>。', '剩下什麼顏色，答案就是什麼符號。'],
        visual: (h) => {
          const f = (op, ring, tail) => BG + CT(220, 40, '2＋(−7)', 30, INK, { fw: 900 }) + CHS(76, 92, 2, 1, 48, 9, op) + CHS(76, 148, 2, -1, 48, 9, op) + CHS(172, 148, 5, -1, 48)
            + (ring ? [76, 124].map(x => `<rect x="${x - 22}" y="66" width="44" height="108" rx="22" fill="none" stroke="${GRN}" stroke-width="2.6" opacity="${ring}"/>`).join('') : '') + (tail || '');
          SV.stepper(h, VB, [
            { t: '2 個 +1，7 個 −1。', d: () => f(1, 0) },
            { t: '一正一負圈起來，抵銷兩對。', d: (k) => f(1 - 0.72 * k, k) },
            { t: '剩 5 個 −1，答案是 −5。', d: () => f(0.2, 0.3, CT(220, 236, '剩 5 個負的：−5', 28, RED, { fw: 900 })) }
          ], NOAC);
        },
        caption: '答案的符號看「<b>誰比較多</b>」，不是看第一個數。',
        example: { q: '計算 \\(2+(-7)\\)。', steps: ['抵銷 2 對。', '剩 5 個負的。'], ans: '\\(-5\\)' }
      },

      {
        ...S2, title: '加上一個數，不一定變大',
        points: ['加正數往<b>右</b>走，加負數往<b>左</b>走。', '加相反數，回到 0。', '拖滑桿：加多少會變小？加多少剛好到 0？'],
        visual: (h) => SLD(h, { min: -6, max: 6, val: -2, txt: v => `加 ${M(v)}` }, (d) => {
          const L = NL({ x0: 40, x1: 390, y: 180, min: -2, max: 12, fs: 14 }), c = d > 0 ? BLU : d < 0 ? RED : GREY, r = 5 + d;
          return CT(220, 52, `5＋${d < 0 ? `(${M(d)})` : d}＝${M(r)}`, 33, c, { fw: 900 }) + L.g
            + (d ? HOP(L.X(5), L.X(r), 168, c, '') : '') + SV.dot(L.X(5), 180, INK, 7) + (d ? SV.dot(L.X(r), 180, c, 8) : '')
            + CT(220, 256, d > 0 ? `往右 ${d} 格，比 5 大` : d === 0 ? '留在原地，還是 5' : `往左 ${-d} 格，比 5 小${r === 0 ? '，剛好到 0' : ''}`, 19, c);
        }),
        caption: '\\(5+(-5)=0\\)；加 0 就留在原地。',
        example: { q: '\\(5+(-2)\\) 比 5 大還是小？', steps: ['從 5 往左 2 格。', '到 3。'], ans: '比 5 小' }
      },

      {
        ...S2, title: '減法是拿走：夠拿就直接拿',
        points: ['有 5 個負的，拿走 3 個負的。', '拿走之後，數<b>剩下的</b>。'],
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '有 5 個 −1。', d: () => BG + CT(220, 44, '(−5)−(−3)', 31, INK, { fw: 900 }) + CHS(100, 116, 5, -1, 60) },
            { t: '拿走 3 個，剩 2 個。',
              d: (k) => BG + CT(220, 44, '(−5)−(−3)＝−2', 31, RED, { fw: 900 }) + CHS(100, 116, 2, -1, 60) + CHS(220, 116 + 78 * k, 3, -1, 60, 9, 1 - 0.65 * k)
                + (k > 0.6 ? CT(280, 246, '拿走 3 個', 18, GREY) + CT(130, 170, '剩 2 個', 19, RED) : '') }
          ], NOAC);
        },
        caption: '減負數，就是<b>拿走負的</b>。',
        example: { q: '計算 \\((-5)-(-3)\\)。', steps: ['5 個負的，拿走 3 個。', '剩 2 個負的。'], ans: '\\(-2\\)' }
      },

      {
        ...S2, title: '不夠拿：先補一藍一紅',
        points: ['補一對等於<b>補 0</b>，數值沒有變。', '補到夠拿，再拿走。', '想一想：補了之後，總數有變嗎？'],
        visual: (h) => {
          const top = (s, c) => BG + CT(220, 44, s, 31, c || INK, { fw: 900 }) + CHS(90, 120, 3, 1, 56);
          SV.stepper(h, VB, [
            { t: '3 個 +1，要拿走 1 個 −1：沒有 −1 可以拿。', d: () => top('3−(−1)') + BOX(292, 92, 58, 56, { r: 28, stroke: RED, dash: '6 5', sw: 2.4 }) + CT(321, 130, '？', 24, RED) + CT(321, 178, '沒有 −1', 17, RED) },
            { t: '補一對：一個 +1、一個 −1。', d: (k) => top('3−(−1)') + `<g opacity="${k}">` + BOX(268, 88, 124, 64, { r: 32, stroke: GRN, dash: '6 5', sw: 2.4 }) + CH(300, 120, 1) + CH(358, 120, -1) + CT(330, 182, '補一對，等於補 0', 17, GRN) + '</g>' },
            { t: '拿走那個 −1。', d: (k) => top('3−(−1)') + CH(300 - 42 * k, 120, 1) + CH(358, 120 + 84 * k, -1, 1 - 0.65 * k) + (k > 0.6 ? CT(358, 250, '拿走', 17, GREY) : '') },
            { t: '剩下 4 個 +1。', d: () => top('3−(−1)＝4', BLU) + CH(258, 120, 1) + CT(174, 190, '剩 4 個正的', 21, BLU) }
          ], NOAC);
        },
        caption: '拿走一個負的，剩下的<b>變多了</b>。',
        example: { q: '計算 \\(2-3\\)。', steps: ['2 個正的，不夠拿 3 個。', '補一對，變成 3 個正的、1 個負的。', '拿走 3 個正的，剩 1 個負的。'], ans: '\\(-1\\)' }
      },

      {
        ...S2, title: '減一個數，等於加它的相反數',
        points: ['減號改成<b>加號</b>。', '後面那個數變成<b>相反數</b>。', '兩個動作都要做。'],
        formula: { label: '減法改成加法', tex: '3-(-1)=3+1' },
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '先看後面的數：−7。', d: () => BG + CT(110, 78, '4', 42) + CT(190, 78, '−', 42) + CT(296, 78, '(−7)', 42) + `<rect x="242" y="34" width="108" height="62" rx="16" fill="none" stroke="${VIO}" stroke-width="3"/>` },
            { t: '「−」改成「＋」，「−7」改成「7」。',
              d: (k) => `<g opacity="${k}">` + CT(110, 178, '4', 42) + CT(190, 178, '＋', 42, AMB) + CT(296, 178, '7', 42, VIO)
                + [[190, AMB], [296, VIO]].map(([x, c]) => SV.seg(x, 102, x, 128, c, 3) + `<polygon points="${x},140 ${x - 7},126 ${x + 7},126" fill="${c}"/>`).join('') + '</g>' },
            { t: '4＋7＝11。', d: () => CT(220, 252, '4＋7＝11', 34, BLU, { fw: 900 }) }
          ]);
        },
        caption: '前面那個數<b>不動</b>。',
        example: { q: '計算 \\((-17)-8\\)。', steps: ['改成 \\((-17)+(-8)\\)。', '同號相加：\\(17+8=25\\)，負號留著。'], ans: '\\(-25\\)' }
      },

      {
        ...S2, title: '算算看：加法和減法',
        points: ['先自己寫，再拖滑桿對答案。', '先看是<b>加</b>還是<b>減</b>；減法先改成加法。'],
        visual: (h) => QZ(h, [['(−7)＋(−5) ＝ ____', '−12'], ['(−7)＋5 ＝ ____', '−2'], ['(−6)−6 ＝ ____', '−12'], ['4−(−6) ＝ ____', '10'], ['3−8 ＝ ____', '−5']]),
        caption: '第 3 題是 \\(-12\\)，不是 \\(0\\)。'
      },

      {
        ...S2, title: '全部改成加法，再挑好算的先算',
        points: ['改成加法之後，<b>順序可以換</b>。', '先找加起來是 0 的。'],
        visual: (h) => {
          const top = BG + CT(220, 46, '9＋5−9 ＝ 9＋5＋(−9)', 27, INK, { fw: 900 });
          const row = (k, op = 1) => CRD(100, 130, '9', BLU, op) + CT(160, 138, '＋', 22, GREY) + CRD(220 + 120 * k, 130 - 46 * Math.sin(Math.PI * k) * 0.9, '5', INK) + CT(280, 138, '＋', 22, GREY) + CRD(340 - 120 * k, 130 + 46 * Math.sin(Math.PI * k) * 0.9, '−9', RED, op);
          SV.stepper(h, VB, [
            { t: '減 9，改成加 −9。', d: () => top + row(0) },
            { t: '把 9 和 −9 換到一起，加起來是 0。', d: (k) => top + row(k) + (k > 0.95 ? `<rect x="52" y="94" width="216" height="72" rx="16" fill="none" stroke="${GRN}" stroke-width="2.8"/>` + CT(160, 196, '合起來是 0', 19, GRN) : '') },
            { t: '剩下 5。', d: () => top + row(1, 0.25) + CT(160, 196, '0', 24, GRN) + CT(220, 252, '9＋5−9＝5', 32, BLU, { fw: 900 }) }
          ], NOAC);
        },
        caption: '換位置時，負號<b>跟著數字一起走</b>。',
        example: { q: '計算 \\((-2)+5+2\\)。', steps: ['先算 \\((-2)+2=0\\)。', '再加 5。'], ans: '\\(5\\)' }
      },

      {
        ...S2, title: '括號前面是減號：裡面每一個都要減',
        points: ['\\(-(3+4)\\) 是把 3 和 4 <b>都減掉</b>。', '\\(-(2-5)\\) 去掉括號，變成 \\(-2+5\\)。', '想一想：兩種算法，答案一樣嗎？'],
        visual: (h) => {
          const f = (t, a, b, n) => BG + CT(220, 38, t, 30, INK, { fw: 900 }) + PAN(0, '先算括號', a, BLU, { fs: 27, gap: 52, h: 158 }) + PAN(1, '去掉括號', b, VIO, { fs: 27, gap: 52, h: 158 }) + CT(220, 254, `兩邊都是 ${n}`, 20, GRN);
          SV.stepper(h, VB, [
            { t: '10−(3＋4)：3 要減，4 也要減。', d: () => f('10−(3＋4)', ['＝10−7', '＝3'], ['＝10−3−4', '＝3'], 3) },
            { t: '6−(2−5)：減 2，再加 5。', d: () => f('6−(2−5)', ['＝6−(−3)', '＝9'], ['＝6−2＋5', '＝9'], 9) }
          ], NOAC);
        },
        caption: '括號前是減號，去括號後，裡面的<b>加變減、減變加</b>。',
        example: { q: '計算 \\(20-(20+6)\\)。', steps: ['去括號：\\(20-20-6\\)。', '前兩個合起來是 0。'], ans: '\\(-6\\)' }
      },

      {
        ...S2, title: '有絕對值：先算絕對值',
        points: ['絕對值像括號，要<b>先算</b>。', '前面的減號留到最後。'],
        visual: (h) => {
          const f = (n) => BG + PAN(0, '減絕對值', ['3−|−7|', '＝3−7', '＝−4'].slice(0, n), RED, { fs: 28, gap: 54, y: 34, h: 206, plain: n < 3 }) + PAN(1, '減 −7', ['3−(−7)', '＝3＋7', '＝10'].slice(0, n), BLU, { fs: 28, gap: 54, y: 34, h: 206, plain: n < 3 });
          SV.stepper(h, VB, [
            { t: '長得很像，減的東西不一樣。', d: () => f(1) },
            { t: '左邊先算 |−7|＝7；右邊減 −7，改成加 7。', d: () => f(2) },
            { t: '答案差很多。', d: () => f(3) }
          ], NOAC);
        },
        caption: '左邊減的是 <b>7</b>，右邊減的是 <b>−7</b>。',
        example: { q: '計算 \\(6-|3-10|\\)。', steps: ['\\(3-10=-7\\)，絕對值是 7。', '\\(6-7\\)。'], ans: '\\(-1\\)' }
      },

      {
        ...S2, title: '數線上兩點的距離：大的減小的',
        points: ['<b>右邊的數</b>減<b>左邊的數</b>。', '先後寫反了，就取絕對值。', '拖滑桿：兩點分別在 0 的兩邊，格數怎麼算？'],
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div id="fig"></div>
            <div class="ictrl" style="flex-direction:column;gap:4px">
              <div style="display:flex;align-items:center;gap:12px"><label style="min-width:52px">A <span class="ival" id="av"></span></label><input type="range" id="sa" min="-8" max="8" step="1" value="-6"></div>
              <div style="display:flex;align-items:center;gap:12px"><label style="min-width:52px">B <span class="ival" id="bv"></span></label><input type="range" id="sb" min="-8" max="8" step="1" value="3"></div></div></div>`;
          const draw = () => {
            const a = +h.querySelector('#sa').value, b = +h.querySelector('#sb').value, hi = Math.max(a, b), lo = Math.min(a, b), d = hi - lo;
            h.querySelector('#av').textContent = M(a); h.querySelector('#bv').textContent = M(b);
            const L = NL({ x0: 36, x1: 396, y: 120, min: -8, max: 8, fs: 14 }), P = (v) => v < 0 ? `(${M(v)})` : v;
            h.querySelector('#fig').innerHTML = svg('0 0 440 250', `<rect width="440" height="250" fill="#fff"/>` + L.g
              + SV.dot(L.X(a), 120, BLU, 8) + CT(L.X(a), a === b ? 66 : 92, 'A', 21, BLU) + SV.dot(L.X(b), 120, AMB, 8) + CT(L.X(b), 92, 'B', 21, AMB)
              + (d ? SPAN(L.X(lo), L.X(hi), 172, GRN, `${d} 格`) : '')
              + CT(220, 236, d ? `${P(hi)}−${P(lo)}＝${d}` : '同一點，距離是 0', 27, GRN, { fw: 900 }) + CT(220, 34, 'A、B 相差幾格？', 17, GREY));
          };
          h.querySelector('#sa').oninput = draw; h.querySelector('#sb').oninput = draw; draw();
        },
        caption: '\\(3-(-6)=9\\)，數一數，真的是 9 格。',
        example: { q: '\\(P(-7)\\)、\\(Q(-2)\\) 的距離是多少？', steps: ['\\((-2)-(-7)\\)。', '\\(-2+7\\)。'], ans: '\\(5\\)' }
      },

      {
        ...S2, title: '最常錯的四件事',
        points: ['先看左邊錯在哪，再對右邊。', '減法改成加法，<b>兩處都要改</b>。'],
        visual: (h) => {
          h.innerHTML = xoRows([
            { tag: '加減用了乘除的口訣', bad: '\\(-3-2=5\\)', good: '\\(-3-2=(-3)+(-2)=-5\\)' },
            { tag: '符號抄第一個數', bad: '\\((-3)+8=-5\\)', good: '\\((-3)+8=5\\)：正的比較多' },
            { tag: '減負數只改一半', bad: '\\(4-(-7)=4-7=-3\\)', good: '\\(4+7=11\\)：兩處都要改' },
            { tag: '去括號只改第一個', bad: '\\(10-(3+4)=10-3+4=11\\)', good: '\\(10-3-4=3\\)' }
          ]);
        },
        caption: '不確定的時候，畫圓片或畫數線檢查。'
      },

      {
        ...S2, title: '算算看：混合、括號、距離',
        points: ['先自己寫，再拖滑桿對答案。', '有絕對值、有括號，<b>先處理它們</b>。'],
        visual: (h) => QZ(h, [['60−(−13)＋7 ＝ ____', '80'], ['1−|−8| ＝ ____', '−7'], ['15−(9−4) ＝ ____', '10'], ['A(−4)、B(6) 的距離 ＝ ____', '10']]),
        caption: '第 4 題可以畫數線數格子。'
      },

      {
        ...S3, title: '這一節做三件事：定正負、排順序、算得快',
        points: ['乘除先決定<b>正負</b>，再算數字。', '有加有減有乘除，要<b>排順序</b>。', '有些題換個算法，會<b>快很多</b>。'],
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '水位每天降 2 公尺，降 3 天。',
              d: () => BG + [0, 1, 2].map(i => { const x = 60 + i * 74, y = 56 + i * 50; return SV.seg(x, y, x + 74, y, '#0891b2', 3.4) + SV.seg(x + 74, y, x + 74, y + 42, RED, 3) + `<polygon points="${x + 74},${y + 49} ${x + 67},${y + 36} ${x + 81},${y + 36}" fill="${RED}"/>` + TX(x + 84, y + 30, '−2', { fs: 19, c: RED }); }).join('')
                + SV.seg(282, 206, 350, 206, '#0891b2', 3.4) + TX(60, 44, '今天', { fs: 16, c: GREY }) + TX(290, 230, '3 天後', { fs: 16, c: GREY }) + CT(150, 250, '(−2)×3', 34, INK, { fw: 900 }) },
            { t: '有加有乘，哪一塊先算？', d: () => BG + TX(176, 136, '7＋', { anchor: 'end', fs: 44 }) + BOX(182, 88, 160, 68, { r: 14, fill: 'rgba(217,119,6,.10)', stroke: AMB, sw: 3 }) + CT(262, 135, '4×(−3)', 37, AMB) + CT(262, 192, '先算這一塊', 20, AMB) },
            { t: '要對它做什麼？三件事。', d: () => CARD3([['① 定正負', '兩個符號一樣，還是不同？'], ['② 排順序', '先圈出要先算的那一塊'], ['③ 算得快', '找到好算的數，先湊在一起']]) }
          ], NOAC);
        },
        caption: '先定正負，再算數字。'
      },

      {
        ...S3, title: '每天降 2 公尺，3 天後低 6 公尺',
        points: ['第一個數是<b>每天的變化</b>：降，記成負。', '第二個數是<b>天數</b>：「後」是正。', '拖滑桿：多過一天，水位怎麼變？'],
        formula: { label: '每天降 2 公尺，3 天後', tex: '(-2)\\times3=-6' },
        visual: (h) => SLD(h, { min: 0, max: 4, val: 3, txt: v => v ? `${v} 天後` : '今天' }, (d) => TANK(-2 * d, d ? `${d} 天後` : '今天', `(−2)×${d}`)),
        caption: '一個負、一個正，乘起來是<b>負</b>。',
        example: { q: '每天降 5 公尺，4 天後和今天差多少？', steps: ['\\((-5)\\times4\\)。', '4 次都降 5，共降 20。'], ans: '\\(-20\\)，低 20 公尺' }
      },

      {
        ...S3, title: '往回看 3 天，水位比今天高：負乘負是正',
        points: ['「前」記成<b>負的天數</b>。', '一直在降，所以以前比較高。', '拖滑桿往左：水位比今天高還是低？'],
        formula: { label: '每天降 2 公尺，3 天前', tex: '(-2)\\times(-3)=6' },
        visual: (h) => SLD(h, { min: -3, max: 3, val: 3, txt: v => v > 0 ? `${v} 天後` : v < 0 ? `${-v} 天前` : '今天' }, (d) => TANK(-2 * d, d > 0 ? `${d} 天後` : d < 0 ? `${-d} 天前（${M(d)}）` : '今天', `(−2)×${d < 0 ? `(${M(d)})` : d}`)),
        caption: '天數是負的，就是<b>往回看</b>。',
        example: { q: '每天升 2 公尺，3 天前和今天差多少？', steps: ['一直在升，以前比較低。', '\\(2\\times(-3)\\)。'], ans: '\\(-6\\)，低 6 公尺' }
      },

      {
        ...S3, title: '乘除看正負：同號得正，異號得負',
        points: ['兩個符號<b>一樣</b>，答案是正。', '兩個符號<b>不同</b>，答案是負。', '只有<b>乘和除</b>可以這樣用。'],
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '同一組數字，四種符號。',
              d: () => BG + [['6×4', '24', 1], ['6×(−4)', '−24', 0], ['(−6)×4', '−24', 0], ['(−6)×(−4)', '24', 1]].map(([q, a, p], i) => {
                const x = i % 2 ? 226 : 14, y = i > 1 ? 146 : 16, c = p ? BLU : RED;
                return BOX(x, y, 200, 120, { r: 14, fill: p ? 'rgba(37,99,235,.06)' : 'rgba(225,29,72,.06)', stroke: c, sw: 2 }) + CT(x + 100, y + 28, p ? '同號，得正' : '異號，得負', 16, c) + CT(x + 100, y + 64, q, 25) + CT(x + 100, y + 102, `＝${a}`, 28, c, { fw: 900 });
              }).join('') },
            { t: '長得很像，一個是乘，一個是減。',
              d: () => BG + PAN(0, '這是乘法', ['(−3)×(−2)', '＝6'], BLU, { fs: 29, gap: 56 }) + PAN(1, '這是減法', ['−3−2', '＝−5'], RED, { fs: 29, gap: 56 }) + CT(220, 264, '−3−2 是從 −3 再往左 2 格', 18, GREY) }
          ], NOAC);
        },
        caption: '先問「現在是<b>乘</b>，還是<b>減</b>？」',
        example: { q: '計算 \\((-7)\\times8\\)。', steps: ['異號，是負的。', '\\(7\\times8=56\\)。'], ans: '\\(-56\\)' }
      },

      {
        ...S3, title: '除法的正負，和乘法一樣',
        points: ['\\((-6)\\times(-4)=24\\)，所以 \\(24\\div(-6)=-4\\)。', '負號寫在上面、下面、前面，<b>值都一樣</b>。'],
        visual: (h) => {
          const tri = (a) => BG + `<polygon points="220,20 70,206 370,206" fill="rgba(124,58,237,.05)" stroke="${VIO}" stroke-width="2.6" stroke-linejoin="round"/>` + SV.seg(150, 112, 290, 112, VIO, 2) + SV.seg(220, 112, 220, 206, VIO, 2)
            + CT(220, 94, '24', 34, BLU) + CT(160, 176, '−6', 32, RED) + (a ? CT(282, 176, '−4', 32, RED) : BOX(246, 138, 72, 56, { r: 12, fill: '#f1f5f9', stroke: GREY, dash: '6 5' }) + CT(282, 176, '？', 30, GREY));
          SV.stepper(h, VB, [
            { t: '遮住的是多少？', d: () => tri(false) + CT(220, 256, '24÷(−6)＝？', 31, INK, { fw: 900 }) },
            { t: '(−6)×(−4)＝24，所以是 −4。', d: () => tri(true) + CT(220, 256, '24÷(−6)＝−4', 31, RED, { fw: 900 }) },
            { t: '負號在上面、在下面、在前面，都是 −5。',
              d: () => BG + FRS(84, 104, '−20', '4', { fs: 32, w: 32 }) + FRS(220, 104, '20', '−4', { fs: 32, w: 26 }) + CT(322, 114, '−', 32) + FRS(362, 104, '20', '4', { fs: 32, w: 26 })
                + [[84, '在上面'], [220, '在下面'], [352, '在前面']].map(([x, t]) => CT(x, 36, t, 17, GREY) + CT(x, 212, '＝−5', 31, RED, { fw: 900 })).join('') }
          ], NOAC);
        },
        caption: '\\(0\\div(-6)=0\\)；0 不能當除數。',
        example: { q: '計算 \\((-36)\\div(-9)\\)。', steps: ['同號，是正的。', '\\(36\\div9=4\\)。'], ans: '\\(4\\)' }
      },

      {
        ...S3, title: '好幾個數相乘：數負號有幾個',
        points: ['負號<b>兩個兩個</b>配成正。', '剩一個就是負，配完就是正；有 0，答案就是 0。', '拖滑桿：負號有幾個時，答案是負的？'],
        visual: (h) => SLD(h, { min: 0, max: 5, val: 3, txt: v => `${v} 個負號` }, (n) =>
          CT(220, 40, `${n} 個負號`, 22, INK) + PAIRS(Array.from({ length: 5 }, (_, i) => i < n ? -2 : 2), 104)
          + CT(220, 226, `＝ ${n % 2 ? '−32' : '32'}`, 38, n % 2 ? RED : BLU, { fw: 900 }) + CT(220, 264, n % 2 ? '剩一個沒配到，是負的' : n ? '全部配完，是正的' : '沒有負號，是正的', 18, n % 2 ? RED : BLU)),
        caption: '先數負號，再算數字。',
        example: { q: '計算 \\((-7)\\times(-2)\\times(-5)\\)。', steps: ['三個負號，配完剩一個。', '\\(7\\times2\\times5=70\\)。'], ans: '\\(-70\\)' }
      },

      {
        ...S3, title: '算算看：定正負',
        points: ['先自己寫，再拖滑桿對答案。', '先寫<b>正負</b>，再算數字。'],
        visual: (h) => QZ(h, [['(−8)×5 ＝ ____', '−40'], ['(−9)×(−6) ＝ ____', '54'], ['(−30)÷(−6) ＝ ____', '5'], ['(−3)×(−4)×(−1) ＝ ____', '−12'], ['−7−2 ＝ ____', '−9']]),
        caption: '第 5 題是減法。'
      },

      {
        ...S3, title: '有加有乘：先把乘除圈起來',
        points: ['在<b>加減號</b>的地方切開。', '每一塊先算好，再加減。'],
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '有乘也有加。', d: () => BG + CT(130, 66, '4×(−3)', 31) + CT(224, 66, '＋', 34) + CT(306, 66, '2×5', 31) },
            { t: '在「＋」切開，分成兩塊。', d: (k) => `<rect x="62" y="26" width="136" height="58" rx="14" fill="none" stroke="${VIO}" stroke-width="3" opacity="${k}"/><rect x="250" y="26" width="112" height="58" rx="14" fill="none" stroke="${AMB}" stroke-width="3" opacity="${k}"/>` },
            { t: '兩塊各自算好。', d: () => SV.seg(130, 90, 130, 116, VIO, 2.4) + SV.seg(306, 90, 306, 116, AMB, 2.4) + CT(130, 152, '−12', 34, VIO) + CT(224, 152, '＋', 34) + CT(306, 152, '10', 34, AMB) },
            { t: '最後才加。', d: () => CT(220, 232, '−12＋10＝−2', 36, RED, { fw: 900 }) }
          ]);
        },
        caption: '括號裡的負號不切，它是數的一部分。',
        example: { q: '計算 \\(7+4\\times(-3)\\)。', steps: ['先算 \\(4\\times(-3)=-12\\)。', '\\(7-12\\)。'], ans: '\\(-5\\)' }
      },

      {
        ...S3, title: '減號後面接負數：先算乘，再處理減',
        points: ['\\(2\\times(-3)\\) 整塊先算。', '減去 \\(-6\\)，變成<b>加 6</b>。'],
        visual: (h) => {
          const no = CT(220, 268, '✗ 先算 5−2＝3，會得到 −9', 17, GREY);
          SV.stepper(h, VB, [
            { t: '先圈 2×(−3)。', d: () => BG + TX(188, 62, '5−', { anchor: 'end', fs: 38 }) + BOX(196, 20, 150, 60, { r: 14, fill: 'rgba(217,119,6,.10)', stroke: AMB, sw: 3 }) + CT(271, 61, '2×(−3)', 33, AMB) + no },
            { t: '這一塊算出來是 −6。', d: () => SV.seg(271, 84, 271, 106, AMB, 2.6) + TX(188, 152, '5−', { anchor: 'end', fs: 38 }) + BOX(216, 110, 110, 60, { r: 14, fill: 'rgba(217,119,6,.10)', stroke: AMB, sw: 3 }) + CT(271, 152, '(−6)', 36, AMB) },
            { t: '減 −6，就是加 6。', d: () => CT(220, 226, '＝5＋6＝11', 36, BLU, { fw: 900 }) }
          ]);
        },
        caption: '一行只做一件事，算式往下寫。',
        example: { q: '計算 \\((-24)-6\\times(-8)\\)。', steps: ['先算 \\(6\\times(-8)=-48\\)。', '\\(-24+48\\)。'], ans: '\\(24\\)' }
      },

      {
        ...S3, title: '只有乘除從左邊算；有括號先算括號',
        points: ['只有乘和除，<b>從左邊</b>開始。', '有括號，<b>括號先算</b>。', '想一想：多了括號，答案有沒有變？'],
        visual: (h) => {
          const f = (n) => BG + PAN(0, '從左邊算', ['(−24)÷6×2', '＝(−4)×2', '＝−8'].slice(0, n), BLU, { fs: 24, gap: 54, y: 34, h: 206, plain: n < 3 }) + PAN(1, '括號先算', ['(−24)÷(6×2)', '＝(−24)÷12', '＝−2'].slice(0, n), VIO, { fs: 24, gap: 54, y: 34, h: 206, plain: n < 3 });
          SV.stepper(h, VB, [
            { t: '右邊多了括號。', d: () => f(1) },
            { t: '左邊先算 (−24)÷6；右邊先算 6×2。', d: () => f(2) },
            { t: '答案不一樣。', d: () => f(3) }
          ], NOAC);
        },
        caption: '乘不一定比除先算。',
        example: { q: '計算 \\((-8)\\times(3-5)\\)。', steps: ['\\(3-5=-2\\)。', '\\((-8)\\times(-2)\\)，同號得正。'], ans: '\\(16\\)' }
      },

      {
        ...S3, title: '算算看：順序',
        points: ['先自己寫，再拖滑桿對答案。', '先<b>圈</b>要先算的那塊，再往下寫一行。'],
        visual: (h) => QZ(h, [['10−2×6 ＝ ____', '−2'], ['3−4×(−2) ＝ ____', '11'], ['(−18)÷3×2 ＝ ____', '−12'], ['(2−7)×(−3) ＝ ____', '15'], ['(−2)×(−5)＋8÷(−4) ＝ ____', '8']]),
        caption: '第 3 題只有乘除，從左邊算。'
      },

      {
        ...S3, title: '湊整：先找乘起來是 10、100 的',
        points: ['連乘時，<b>順序可以換</b>。', '先看正負，再找好朋友。'],
        formula: { label: '三組好朋友', tex: '\\begin{gathered}4\\times25=100\\\\2\\times50=100\\\\8\\times125=1000\\end{gathered}' },
        visual: (h) => {
          const top = BG + CT(220, 46, '(−4)×37×(−25)', 29, INK, { fw: 900 });
          const row = (k, op = 1) => CRD(100, 130, '−4', RED, op) + CT(160, 138, '×', 22, GREY) + CRD(220 + 120 * k, 130 - 42 * Math.sin(Math.PI * k), '37', INK) + CT(280, 138, '×', 22, GREY) + CRD(340 - 120 * k, 130 + 42 * Math.sin(Math.PI * k), '−25', RED, op);
          SV.stepper(h, VB, [
            { t: '三個數相乘。哪兩個是好朋友？', d: () => top + row(0) },
            { t: '37 移到後面，−4 和 −25 靠在一起。', d: (k) => top + row(k) + (k > 0.95 ? `<rect x="52" y="94" width="216" height="72" rx="16" fill="none" stroke="${GRN}" stroke-width="2.8"/>` + CT(160, 196, '同號得正，是 100', 19, GRN) : '') },
            { t: '100×37＝3700。', d: () => top + row(1, 0.25) + CT(160, 196, '100', 24, GRN) + CT(220, 252, '100×37＝3700', 32, BLU, { fw: 900 }) }
          ], NOAC);
        },
        caption: '除法不能這樣換：\\(20\\div4\\) 和 \\(4\\div20\\) 不一樣。',
        example: { q: '計算 \\((-7)\\times25\\times4\\)。', steps: ['先算 \\(25\\times4=100\\)。', '再乘 \\(-7\\)。'], ans: '\\(-700\\)' }
      },

      {
        ...S3, title: '分配律：都有同一個數，就合起來算',
        points: ['兩塊都乘了 \\(-6\\)。', '17 個加 83 個，<b>共 100 個</b>。'],
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '寬都是 5，兩塊可以合成一大塊。',
              d: () => BG + BOX(90, 34, 100, 140, { r: 0, fill: 'rgba(37,99,235,.14)', stroke: BLU, sw: 2.4 }) + BOX(190, 34, 150, 140, { r: 0, fill: 'rgba(217,119,6,.14)', stroke: AMB, sw: 2.4 })
                + CT(140, 26, '2', 20, BLU) + CT(265, 26, '3', 20, AMB) + CT(74, 111, '5', 20) + CT(140, 111, '2×5', 23, BLU) + CT(265, 111, '3×5', 23, AMB)
                + CT(220, 218, '2×5＋3×5＝(2＋3)×5', 26, INK, { fw: 900 }) + CT(220, 258, '＝25', 28, GRN, { fw: 900 }) },
            { t: '兩塊都有 −6。', d: () => BG + CT(220, 86, `17×<tspan fill="${RED}">(−6)</tspan>＋83×<tspan fill="${RED}">(−6)</tspan>`, 33, INK, { fw: 900 }) + CT(220, 160, '17 個 −6，再加 83 個 −6', 21, GREY) + CT(220, 212, '共 100 個 −6', 26, GRN) },
            { t: '合起來，一次算完。', d: () => BG + CT(220, 74, `17×<tspan fill="${RED}">(−6)</tspan>＋83×<tspan fill="${RED}">(−6)</tspan>`, 30) + CT(220, 136, `＝(17＋83)×<tspan fill="${RED}">(−6)</tspan>`, 30) + CT(220, 198, `＝100×<tspan fill="${RED}">(−6)</tspan>`, 30) + CT(220, 258, '＝−600', 36, RED, { fw: 900 }) }
          ], NOAC);
        },
        caption: '找兩塊都有的那個數。',
        example: { q: '計算 \\(102\\times(-7)-2\\times(-7)\\)。', steps: ['102 個減 2 個，剩 100 個。', '\\(100\\times(-7)\\)。'], ans: '\\(-700\\)' }
      },

      {
        ...S3, title: '分配律：接近 100 的數，拆開算',
        points: ['102 拆成 \\(100+2\\)，98 拆成 \\(100-2\\)。', '拆開之後，<b>兩個都要乘</b>。', '想一想：98 比 100 少 2，為什麼最後是加 14？'],
        visual: (h) => {
          const f = (n) => BG + PAN(0, '102 拆成 100＋2', ['(−7)×102', '＝(−7)×100＋(−7)×2', '＝−700−14', '＝−714'].slice(0, n), BLU, { fs: 16.8, gap: 46, y: 26, h: 234, plain: n < 4 })
            + PAN(1, '98 拆成 100−2', ['(−7)×98', '＝(−7)×100−(−7)×2', '＝−700＋14', '＝−686'].slice(0, n), VIO, { fs: 16.8, gap: 46, y: 26, h: 234, plain: n < 4 });
          SV.stepper(h, VB, [{ t: '拆開，兩個都要乘 −7。', d: () => f(2) }, { t: '左邊再減 14；右邊減 −14，變成加 14。', d: () => f(4) }], NOAC);
        },
        caption: '拆成加，兩塊相加；拆成減，兩塊相減。',
        example: { q: '計算 \\((-6)\\times99\\)。', steps: ['\\((-6)\\times100=-600\\)。', '多乘了一個 \\(-6\\)，要補回 6。'], ans: '\\(-594\\)' }
      },

      {
        ...S3, title: '最常錯的四件事',
        points: ['先看左邊錯在哪，再對右邊。', '動筆前先問：<b>哪一塊先算</b>？'],
        visual: (h) => {
          h.innerHTML = xoRows([
            { tag: '看到兩個負就寫正', bad: '\\((-2)\\times(-3)\\times(-4)=24\\)', good: '三個負號，\\(-24\\)' },
            { tag: '從左邊一路算', bad: '\\(5-2\\times(-3)=3\\times(-3)=-9\\)', good: '\\(5-(-6)=11\\)' },
            { tag: '先乘才除', bad: '\\((-24)\\div6\\times2=(-24)\\div12=-2\\)', good: '\\((-4)\\times2=-8\\)' },
            { tag: '拆開只乘一個', bad: '\\((-7)\\times102=-700+2=-698\\)', good: '\\(-700-14=-714\\)' }
          ]);
        },
        caption: '乘除先看正負，四則先看順序。'
      },

      {
        ...S3, title: '算算看：算得快',
        points: ['先不要動筆算，看有沒有<b>快的方法</b>。', '寫好了，再拖滑桿對答案。'],
        visual: (h) => QZ(h, [['(−2)×13×50 ＝ ____', '−1300'], ['36×(−8)＋64×(−8) ＝ ____', '−800'], ['(−5)×98 ＝ ____', '−490'], ['4×(−9)×(−25) ＝ ____', '900']]),
        caption: '湊整、合起來、拆開，選一個用。'
      },

      {
        ...S4, title: '這一節做三件事：連乘、位值、科學記號',
        points: ['一直乘同一個數，可以記成<b>次方</b>。', '10 的次方，對著每一個<b>位值</b>。', '很大和很小的數，用<b>科學記號</b>寫。'],
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '5 個 2 相乘，收成一個記號。', d: () => BG + CT(220, 86, '2×2×2×2×2', 38) + SV.seg(220, 108, 220, 136, VIO, 3) + `<polygon points="220,148 213,134 227,134" fill="${VIO}"/>` + CT(220, 216, E('2', '5'), 64, VIO, { fw: 900 }) },
            { t: '每一個位值，都是 10 的次方。', d: () => BG + PVT(['百位', '十位', '個位', '十分位', '百分位'], ['100', '10', '1', '0.1', '0.01'], 2, 96, { w: 80, fs: 26, hfs: 16 }) + CT(220, 60, '個位在中間', 19, AMB) },
            { t: '要對它做什麼？三件事。', d: () => CARD3([['① 連乘', '乘了幾個，寫在右上角'], ['② 位值', '從個位往左、往右數格子'], ['③ 科學記號', '很大、很小的數，寫短一點']]) }
          ], NOAC);
        },
        caption: '右上角的小數字，是「<b>乘了幾個</b>」。'
      },

      {
        ...S4, title: '摺紙：每摺一次，層數乘 2',
        points: ['摺 3 次，是 \\(2\\times2\\times2=8\\) 層。', '連乘 3 個 2，記成 \\(2^3\\)。', '拖滑桿：再摺一次，層數變成幾倍？'],
        visual: (h) => SLD(h, { min: 1, max: 5, val: 3, txt: v => `摺 ${v} 次` }, (n) => {
          const N = 2 ** n;
          let g = '';
          for (let i = 0; i < N; i++) g += `<rect x="36" y="${(246 - (i + 1) * 6.4).toFixed(1)}" width="150" height="5" rx="1.5" fill="${i % 2 ? '#7dd3e8' : '#0891b2'}"/>`;
          return g + SV.seg(24, 248, 198, 248, GREY, 2.4) + CT(111, 272, '從旁邊看', 15, GREY)
            + CT(316, 62, `摺 ${n} 次`, 21, GREY) + CT(316, 112, Array(n).fill('2').join('×'), 25) + CT(316, 176, `＝ ${E('2', n)}`, 40, VIO, { fw: 900 }) + CT(316, 236, `＝ ${N} 層`, 34, GRN, { fw: 900 });
        }),
        caption: '下面大的是<b>底數</b>，右上小的是<b>指數</b>。',
        example: { q: '摺 5 次有幾層？', steps: ['5 個 2 連乘。', '2、4、8、16、32。'], ans: '\\(2^5=32\\) 層' }
      },

      {
        ...S4, title: '四個 3 相乘是 3⁴，不是 3×4',
        points: ['\\(3\\times4\\) 是 4 個 3 <b>相加</b>。', '\\(3^4\\) 是 4 個 3 <b>相乘</b>。'],
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '都是 4 個 3：一個相加，一個相乘。', d: () => BG + PAN(0, '相加', ['3×4', '＝3＋3＋3＋3', '＝12'], BLU, { fs: 26, gap: 56, y: 30, h: 214 }) + PAN(1, '相乘', [E('3', '4'), '＝3×3×3×3', '＝81'], VIO, { fs: 26, gap: 56, y: 30, h: 214 }) },
            { t: '分數也一樣：一半，再一半，再一半。',
              d: () => {
                const bar = (y, w, a, b, c) => BOX(40, y - 11, 300, 22, { r: 4, fill: '#f8fafc', stroke: LINE }) + BOX(40, y - 11, w, 22, { r: 4, fill: c, stroke: c }) + (b ? FRS(378, y, a, b, { fs: 15 }) : CT(378, y + 7, a, 20));
                return BG + bar(24, 300, '1', '', '#a5b4c8') + bar(70, 150, '1', '2', '#7dd3e8') + bar(116, 75, '1', '4', '#38b2cf') + bar(162, 37.5, '1', '8', '#0891b2')
                  + PFR(82, 234, '1', '2', '3', 24) + CT(140, 242, '＝', 22) + FRS(172, 234, '1', '2', { fs: 20 }) + CT(204, 242, '×', 20) + FRS(236, 234, '1', '2', { fs: 20 }) + CT(268, 242, '×', 20) + FRS(300, 234, '1', '2', { fs: 20 }) + CT(334, 242, '＝', 22) + FRS(368, 234, '1', '8', { fs: 20, c: RED });
              } }
          ], NOAC);
        },
        caption: '分數的次方，<b>括號要寫</b>。',
        example: { q: '計算 \\(5^3\\)。', steps: ['三個 5 相乘。', '\\(25\\times5\\)。'], ans: '\\(125\\)' }
      },

      {
        ...S4, title: '負數的次方：看乘了幾個負號',
        points: ['<b>奇數個</b>負號，答案是負。', '<b>偶數個</b>負號，答案是正。', '拖滑桿：指數是多少時，答案是正的？'],
        visual: (h) => SLD(h, { min: 1, max: 5, val: 3, txt: v => `指數 ${v}` }, (n) => {
          const r = (-2) ** n, c = r < 0 ? RED : BLU;
          return PAIRS(Array(n).fill(-2), 46) + CT(220, 168, `${E('(−2)', n)} ＝ ${M(r)}`, 36, c, { fw: 900 })
            + [1, 2, 3, 4, 5].map(i => { const v = (-2) ** i, x = 16 + (i - 1) * 82, cc = v < 0 ? RED : BLU, on = i <= n;
              return BOX(x, 198, 80, 74, { r: 10, fill: i === n ? (v < 0 ? 'rgba(225,29,72,.10)' : 'rgba(37,99,235,.10)') : '#fbfcfe', stroke: i === n ? cc : LINE, sw: i === n ? 2.6 : 1.6 }) + CT(x + 40, 222, `指數 ${i}`, 14, GREY) + (on ? CT(x + 40, 256, M(v), 24, cc) : ''); }).join('');
        }),
        caption: '和「好幾個數相乘」是同一件事。',
        example: { q: '計算 \\((-2)^3\\) 和 \\((-2)^4\\)。', steps: ['3 個負號，配完剩一個。', '4 個負號，剛好配完。'], ans: '\\(-8\\)、\\(16\\)' }
      },

      {
        ...S4, title: '−3² 和 (−3)² 不一樣',
        points: ['次方只管<b>緊貼著它</b>的東西。', '\\(-3^2\\) 貼著 3，負號最後才放。', '\\((-3)^2\\) 貼著括號，負號也要乘。'],
        visual: (h) => {
          const ring = (x, w, c) => `<rect x="${x}" y="30" width="${w}" height="66" rx="16" fill="none" stroke="${c}" stroke-width="3"/>`;
          SV.stepper(h, VB, [
            { t: '次方管到哪裡？看它貼著誰。', d: () => BG + BOX(14, 14, 200, 258, { r: 14, fill: '#fbfcfe', stroke: RED }) + BOX(226, 14, 200, 258, { r: 14, fill: '#fbfcfe', stroke: BLU }) + TX(92, 80, '−', { anchor: 'end', fs: 42 }) + TX(106, 80, E('3', '2'), { fs: 42 }) + ring(98, 54, RED) + CT(326, 80, E('(−3)', '2'), 42) + ring(268, 118, BLU) },
            { t: '左邊自己補上括號；右邊已經有括號。', d: () => CT(114, 154, `−(${E('3', '2')})`, 32) + CT(326, 154, E('(−3)', '2'), 32) },
            { t: '左邊 −9，右邊 9。', d: () => CT(114, 204, '−(3×3)', 27) + CT(326, 204, '(−3)×(−3)', 27) + CT(114, 254, '＝−9', 34, RED, { fw: 900 }) + CT(326, 254, '＝9', 34, BLU, { fw: 900 }) }
          ]);
        },
        caption: '看到沒有括號的，<b>自己把括號補上</b>。',
        example: { q: '計算 \\((-4)^2\\) 和 \\(-4^2\\)。', steps: ['\\((-4)\\times(-4)\\)。', '\\(-(4\\times4)\\)。'], ans: '\\(16\\)、\\(-16\\)' }
      },

      {
        ...S4, title: '算算看：次方',
        points: ['先自己寫，再拖滑桿對答案。', '先看<b>次方貼著誰</b>。'],
        visual: (h) => QZ(h, [[`${E('2', '4')} ＝ ____`, '16'], [`${E('(−5)', '2')} ＝ ____`, '25'], [`−${E('5', '2')} ＝ ____`, '−25'], [`${E('(−1)', '3')} ＝ ____`, '−1'],
          [(y) => PFR(66, y + 2, '1', '3', '2', 23) + TX(110, y + 8, '＝ ____', { fs: 20 }), (y) => FRS(410, y + 2, '1', '9', { fs: 19, c: RED })]]),
        caption: '第 2 題和第 3 題，差在括號。'
      },

      {
        ...S4, title: '有次方的算式：次方先算',
        points: ['順序是<b>括號、次方、乘除、加減</b>。', '次方算完，後面跟以前一樣。'],
        visual: (h) => {
          const P = (i) => BOX(i ? 226 : 14, 24, 200, 230, { r: 14, fill: '#fbfcfe', stroke: i ? VIO : BLU, sw: 2 });
          SV.stepper(h, VB, [
            { t: '左邊先圈 3 的平方；右邊先算括號。', d: () => BG + P(0) + P(1) + TX(110, 86, '2×', { anchor: 'end', fs: 34 }) + TX(124, 86, E('3', '2'), { fs: 34 }) + `<rect x="116" y="46" width="46" height="54" rx="13" fill="none" stroke="${AMB}" stroke-width="3"/>` + CT(326, 86, E('(2×3)', '2'), 34) },
            { t: '左邊 2×9；右邊 6 的平方。', d: () => CT(114, 152, '＝2×9', 32) + CT(326, 152, `＝${E('6', '2')}`, 32) },
            { t: '答案不一樣。', d: () => CT(114, 220, '＝18', 36, BLU, { fw: 900 }) + CT(326, 220, '＝36', 36, VIO, { fw: 900 }) }
          ]);
        },
        caption: '沒有括號時，次方只管 3，管不到 2。',
        example: { q: '計算 \\(10-(-2)^3\\)。', steps: ['\\((-2)^3=-8\\)。', '\\(10+8\\)。'], ans: '\\(18\\)' }
      },

      {
        ...S4, title: '次方愈大，數一定愈大嗎？',
        points: ['底數比 1 大，<b>愈乘愈大</b>。', '底數在 0 和 1 之間，<b>愈乘愈小</b>。', '拖滑桿：哪一個底數，愈乘愈小？'],
        visual: (h) => SLD(h, { min: 1, max: 5, val: 3, txt: v => `指數 ${v}` }, (n) => {
          let g = CT(114, 30, '底數 2', 20, BLU) + TX(310, 30, '底數', { anchor: 'end', fs: 20, c: RED }) + FRS(330, 24, '1', '2', { fs: 17, c: RED })
            + SV.seg(14, 236, 214, 236, INK, 2.2) + SV.seg(228, 236, 428, 236, INK, 2.2) + SV.seg(228, 76, 428, 76, GREY, 1.8, '5 5') + TX(428, 70, '1', { anchor: 'end', fs: 16, c: GREY });
          for (let i = 1; i <= 5; i++) {
            const a = 2 ** i, x = 18 + (i - 1) * 39, x2 = x + 214, on = i === n;
            g += CT(x + 17, 258, i, 15, on ? INK : GREY) + CT(x2 + 17, 258, i, 15, on ? INK : GREY);
            if (i > n) continue;
            g += `<rect x="${x + 2}" y="${236 - a * 5}" width="30" height="${a * 5}" fill="${BLU}" opacity="${on ? 0.9 : 0.4}"/>` + CT(x + 17, 230 - a * 5, a, 17, BLU)
              + `<rect x="${x2 + 2}" y="${236 - 160 / a}" width="30" height="${160 / a}" fill="${RED}" opacity="${on ? 0.9 : 0.4}"/>` + FRS(x2 + 17, 236 - 160 / a - 24, '1', a, { fs: 14, w: 10, c: RED });
          }
          return g + CT(220, 280, '指數', 15, GREY);
        }),
        caption: '一半的一半，會愈來愈小。',
        example: { q: '填 ＞ 或 ＜：\\(2^3\\) □ \\(2^5\\)；\\(\\left(\\frac{1}{2}\\right)^2\\) □ \\(\\left(\\frac{1}{2}\\right)^3\\)', steps: ['8 和 32。', '\\(\\frac{1}{4}\\) 和 \\(\\frac{1}{8}\\)。'], ans: '＜、＞' }
      },

      {
        ...S4, title: '個位站中間：往左乘 10，往右除以 10',
        points: ['往左一格，次方<b>加 1</b>。', '往右一格，次方<b>減 1</b>。', '想一想：個位那一格的次方，照規律是多少？'],
        visual: (h) => {
          const T = (n) => {
            const w = 58, x0 = 17;
            return BG + PVT(['千位', '百位', '十位', '個位', '十分位', '百分位', '千分位'], ['1000', '100', '10', '1', '0.1', '0.01', '0.001'], 3, 70, { w, fs: 19, hfs: 14 })
              + [3, 2, 1, 0, -1, -2, -3].map((e, i) => { const x = x0 + i * w, on = i === 3;
                return BOX(x, 146, w, 58, { r: 0, fill: on ? 'rgba(217,119,6,.10)' : '#fff', stroke: LINE, sw: 1.5 }) + (i < n ? CT(x + w / 2 - 1, 186, E('10', M(e)), 23, i < 3 ? BLU : on ? AMB : RED) : ''); }).join('')
              + SV.seg(196, 44, 60, 44, BLU, 2.6) + `<polygon points="48,44 62,37 62,51" fill="${BLU}"/>` + CT(124, 32, '往左一格：×10', 16, BLU)
              + SV.seg(244, 44, 380, 44, RED, 2.6) + `<polygon points="392,44 378,37 378,51" fill="${RED}"/>` + CT(316, 32, '往右一格：÷10', 16, RED);
          };
          SV.stepper(h, VB, [
            { t: '往左一格乘 10，往右一格除以 10。', d: () => T(0) },
            { t: '先填左邊：3、2、1。', d: () => T(3) + CT(134, 244, '次方一次少 1', 19, BLU) },
            { t: '照規律往右填，一次一格。', d: (k) => T(3 + Math.max(1, Math.ceil(k * 4))) + CT(220, 244, '3、2、1、0、−1、−2、−3', 23, GRN) }
          ], NOAC);
        },
        caption: '照規律填，個位是 <b>0</b>，再往右是 <b>−1</b>。',
        example: { q: '\\(10^4\\) 是多少？', steps: ['四個 10 相乘。'], ans: '\\(10000\\)' }
      },

      {
        ...S4, title: '次方是負的：10 的負次方是小數，不是負數',
        points: ['\\(10^{-3}\\) 是千分之一，等於 \\(0.001\\)。', '它<b>比 0 大</b>。', '拖滑桿：指數是 −4，1 在小數點後第幾位？'],
        visual: (h) => SLD(h, { min: -5, max: -1, val: -3, txt: v => `指數 ${M(v)}` }, (v) => {
          const n = -v, w = 52, x0 = 220 - (n + 1) * w / 2;
          let g = CT(116, 78, E('10', M(v)), 44, VIO, { fw: 900 }) + CT(200, 76, '＝', 30) + FRS(300, 66, '1', '1' + '0'.repeat(n), { fs: 30, w: 14 + n * 10 });
          for (let i = 0; i <= n; i++) {
            const x = x0 + i * w, on = i === n;
            g += BOX(x + 3, 146, w - 6, 58, { r: 9, fill: on ? 'rgba(217,119,6,.16)' : '#fff', stroke: on ? AMB : LINE, sw: on ? 3 : 1.8 }) + CT(x + w / 2, 187, on ? '1' : '0', 33, on ? AMB : INK) + (i ? CT(x + w / 2, 228, i, 16, on ? AMB : GREY) : '');
          }
          return g + SV.dot(x0 + w, 198, INK, 5) + CT(220, 266, `1 在小數點後第 ${n} 位`, 22, AMB);
        }),
        caption: '右上角的負號說的是「<b>往右幾格</b>」。',
        example: { q: '把 \\(10^{-4}\\) 寫成小數。', steps: ['小數點後第 4 位是 1。'], ans: '\\(0.0001\\)' }
      },

      {
        ...S4, title: '算算看：次方的計算與 10 的次方',
        points: ['先自己寫，再拖滑桿對答案。', '有次方，<b>次方先算</b>。'],
        visual: (h) => QZ(h, [[`5＋${E('2', '3')} ＝ ____`, '13'], [`20−2×${E('3', '2')} ＝ ____`, '2'], [`12÷${E('2', '2')} ＝ ____`, '3'], [`${E('10', '−2')} 寫成小數 ＝ ____`, '0.01'], [`${E('10', '−2')} 比 0 大還是小？`, '大']]),
        caption: '第 2 題先算 \\(3^2\\)。'
      },

      {
        ...S4, title: '大數的科學記號：是「幾個什麼」',
        points: ['找最高位，看它是<b>什麼位</b>。', '\\(480000\\) 是 4.8 個十萬。', '前面的數在 1 和 10 之間，可以是 1，不能是 10。'],
        formula: { label: '4.8 個十萬', tex: '480000=4.8\\times10^5' },
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '4 落在十萬位。', d: () => BG + PVT(['十萬', '萬', '千', '百', '十', '個'], ['4', '8', '0', '0', '0', '0'], 0, 40, { hfs: 16, fs: 30 }) },
            { t: '480000 是 4.8 個十萬。', d: () => CT(220, 176, '4.8 個十萬', 32, AMB, { fw: 900 }) },
            { t: '十萬換成 10 的 5 次方。', d: () => CT(220, 242, `＝ 4.8×${E('10', '5')}`, 38, VIO, { fw: 900 }) }
          ]);
        },
        caption: '\\(48\\times10^4\\) 的值一樣，但不是科學記號，因為 48 太大。',
        example: { q: '把 \\(72000000\\) 寫成科學記號。', steps: ['7 在千萬位。', '7.2 個千萬。'], ans: '\\(7.2\\times10^7\\)' }
      },

      {
        ...S4, title: '小數的科學記號：找第一個不是 0 的數字',
        points: ['第一個不是 0 的數字<b>在第幾位</b>，就是負幾次方。', '前面的數一樣在 1 和 10 之間。'],
        formula: { label: '7.2 個千分之一', tex: '0.0072=7.2\\times10^{-3}' },
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '7 落在千分位，小數點後第 3 位。', d: () => BG + PVT(['個位', '十分位', '百分位', '千分位', '萬分位'], ['0', '0', '0', '7', '2'], 3, 40, { w: 72, hfs: 16, fs: 30, dot: 0 }) },
            { t: '0.0072 是 7.2 個千分之一。', d: () => CT(220, 176, '7.2 個千分之一', 32, AMB, { fw: 900 }) },
            { t: '千分之一換成 10 的 −3 次方。', d: () => CT(220, 242, `＝ 7.2×${E('10', '−3')}`, 38, VIO, { fw: 900 }) }
          ]);
        },
        caption: '整數位那個 0 不算在位數裡。',
        example: { q: '把 \\(0.000056\\) 寫成科學記號。', steps: ['5 在小數點後第 5 位。', '5.6 個十萬分之一。'], ans: '\\(5.6\\times10^{-5}\\)' }
      },

      {
        ...S4, title: '還原：看次方，把數字放回位值表',
        points: ['正幾次方：最高位在<b>個位左邊第幾格</b>。', '負幾次方：最高位在<b>小數點後第幾位</b>。'],
        visual: (h) => {
          SV.stepper(h, VB, [
            { t: '7 次方：6 放在個位左邊第 7 格。', d: () => BG + CT(220, 52, `6.03×${E('10', '7')}`, 36, VIO, { fw: 900 }) + PVT(['千萬', '百萬', '十萬', '萬', '千', '百', '十', '個'], ['6', '0', '3', '0', '0', '0', '0', '0'], 0, 92, { w: 51, hfs: 15 }) + CT(220, 236, '＝ 60300000', 34, GRN, { fw: 900 }) },
            { t: '−4 次方：4 放在小數點後第 4 位。', d: () => BG + CT(220, 52, `4.2×${E('10', '−4')}`, 36, VIO, { fw: 900 }) + PVT(['個位', '第 1 位', '第 2 位', '第 3 位', '第 4 位', '第 5 位'], ['0', '0', '0', '0', '4', '2'], 4, 92, { hfs: 15, dot: 0 }) + CT(220, 236, '＝ 0.00042', 34, GRN, { fw: 900 }) }
          ], NOAC);
        },
        caption: '空的位置補 0。',
        example: { q: '還原 \\(2.7\\times10^6\\) 和 \\(3.1\\times10^{-3}\\)。', steps: ['2 在百萬位。', '3 在小數點後第 3 位。'], ans: '\\(2700000\\)、\\(0.0031\\)' }
      },

      {
        ...S4, title: '科學記號比大小：先看次方，再看前面',
        points: ['次方不同，<b>次方大的</b>就大。', '次方一樣，再比前面的數。', '想一想：−5 和 −6，哪一個比較大？'],
        visual: (h) => {
          const f = (r, end, cmp, why) => BG + r.map(([a, e, v], i) => {
            const y = 64 + i * 58;
            return TX(24, y, `${a}×10<tspan dy="-0.6em" font-size="0.62em" fill="${VIO}">${e}</tspan>`, { fs: 29 }) + (v ? (end ? TX(420, y, v, { anchor: 'end', fs: 29, c: GREY }) : TX(236, y, v, { fs: 29, c: GREY })) : '');
          }).join('') + CT(220, 196, cmp, 29, GRN, { fw: 900 }) + CT(220, 246, why, 19, GREY);
          SV.stepper(h, VB, [
            { t: '次方不同：5 比 4 大。', d: () => f([['6.4', '4', '64000'], ['2.8', '5', '280000']], true, `6.4×${E('10', '4')} ＜ 2.8×${E('10', '5')}`, '次方大的比較大') },
            { t: '次方一樣：比前面的數。', d: () => f([['5.7', '7'], ['5.2', '7']], true, `5.7×${E('10', '7')} ＞ 5.2×${E('10', '7')}`, '都是 7 次方，5.7 比 5.2 大') },
            { t: '次方是負的：−5 比 −6 大。', d: () => f([['8', '−5', '0.00008'], ['1.5', '−6', '0.0000015']], false, `8×${E('10', '−5')} ＞ 1.5×${E('10', '−6')}`, '−5 比 −6 大') }
          ], NOAC);
        },
        caption: '範例：不要先比 9 和 2。',
        example: { q: '填 ＞ 或 ＜：\\(9\\times10^{-7}\\) □ \\(2\\times10^{-6}\\)', steps: ['\\(-7\\) 比 \\(-6\\) 小。'], ans: '＜' }
      },

      {
        ...S4, title: '最常錯的四件事',
        points: ['先看左邊錯在哪，再對右邊。', '次方是「乘了幾個」，不是「乘以幾」。'],
        visual: (h) => {
          h.innerHTML = xoRows([
            { tag: '次方當成乘', bad: '\\(3^4=12\\)', good: '\\(3\\times3\\times3\\times3=81\\)' },
            { tag: '沒看括號', bad: '\\(-3^2=9\\)', good: '\\(-(3\\times3)=-9\\)' },
            { tag: '負次方當成負數', bad: '\\(10^{-2}=-100\\)', good: '\\(10^{-2}=0.01\\)' },
            { tag: '前面的數太大', bad: '\\(35\\times10^5\\) 是科學記號', good: '\\(3.5\\times10^6\\) 才是，兩個一樣大' }
          ]);
        },
        caption: '次方先看貼著誰，再看是正的還是負的。'
      },

      {
        ...S4, title: '算算看：科學記號',
        points: ['先自己寫，再拖滑桿對答案。', '前面的數要在 1 和 10 之間。'],
        visual: (h) => QZ(h, [['3500000 ＝ ____（科學記號）', `3.5×${E('10', '6')}`], ['0.0009 ＝ ____（科學記號）', `9×${E('10', '−4')}`], [`還原 1.02×${E('10', '4')} ＝ ____`, '10200'], [`6×${E('10', '5')} ___ 5×${E('10', '6')}（填 ＞ 或 ＜）`, '＜']]),
        caption: '第 4 題先看次方。'
      }
    ]
  });
})();
