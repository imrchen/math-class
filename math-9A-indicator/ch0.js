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
        const top = baseY - fs * 0.80;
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

  window.DECK.push({
    ch: 0,
    title: '整數的運算',
    color: C,
    sections: ['1-1 負數與數線'],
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
      }
    ]
  });
})();
