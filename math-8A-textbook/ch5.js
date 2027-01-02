window.DECK = window.DECK || [];
(function () {
  const C = '#be123c';

  const webNo = (items) => typeof window === 'undefined' || !window.QUESTIONS ? items
    : items.map(([no, tag]) => [(no === '1' ? '1 ②' : no).replace(/[①-⑫]/, ch => String.fromCharCode(ch.charCodeAt(0) - 0x2460 + 0x2474)), tag]);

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

  const TBL = (rows, o) => {
    const { x = 10, y = 10, lw = 90, cw = 55, rh = 34, fs = 14 } = o;
    const txt = (cx, cy, t, st) => String(t).includes('\n')
      ? String(t).split('\n').map((p, i) => TX(cx, cy - 4 + i * 14, p, Object.assign({}, st, { fs: (st.fs || fs) - 1.5 }))).join('')
      : TX(cx, cy + 5, t, st);
    let s = '';
    rows.forEach(([lab, cells, ro = {}], r) => {
      const yy = y + r * rh, head = r === 0;
      s += BOX(x, yy, lw, rh, { r: 0, fill: '#e2e8f0', stroke: LINE, sw: 1.4 });
      s += txt(x + lw / 2, yy + rh / 2, lab, { anchor: 'middle', fs: ro.lfs || fs - 1.5, c: INK });
      cells.forEach((t, j) => {
        const xx = x + lw + j * cw, hl = ro.hl && ro.hl.includes(j);
        s += BOX(xx, yy, cw, rh, { r: 0, fill: head ? '#e2e8f0' : hl ? (ro.hc || 'rgba(190,18,60,.14)') : '#fff', stroke: LINE, sw: 1.4 });
        if (t !== '' && t !== null && t !== undefined)
          s += txt(xx + cw / 2, yy + rh / 2, t, { anchor: 'middle', fs: ro.fs || (head && /^\d+～\d{3}$/.test(t) ? Math.min(fs, cw / 4.5) : fs), c: ro.c || INK, op: ro.op });
      });
    });
    return s;
  };

  const PLOT = (o) => {
    const X = (v) => o.px0 + (v - o.xmin) / (o.xmax - o.xmin) * (o.px1 - o.px0);
    const Y = (v) => o.py0 - (v - o.ymin) / (o.ymax - o.ymin) * (o.py0 - o.py1);
    let s = '';
    for (let v = o.ymin; v <= o.ymax + 1e-9; v += o.ys) {
      s += SV.seg(o.px0, Y(v), o.px1, Y(v), '#cbd5e1', 1);
      s += TX(o.px0 - 7, Y(v) + 4, (o.yf || String)(v), { anchor: 'end', fs: 11.5, c: GREY, fw: 700 });
    }
    for (let v = o.xmin; v <= o.xmax + 1e-9; v += o.xs) {
      s += SV.seg(X(v), o.py0, X(v), o.py0 + 5, INK, 1.2);
      s += TX(X(v), o.py0 + 18, String(v), { anchor: 'middle', fs: 11.5, c: GREY, fw: 700 });
    }
    s += SV.seg(o.px0, o.py0, o.px1 + 10, o.py0, INK, 1.8) + SV.seg(o.px0, o.py0, o.px0, o.py1 - 10, INK, 1.8);
    if (o.xl) s += TX(o.px1 + 10, o.py0 + 34, o.xl, { anchor: 'end', fs: 12, c: GREY });
    if (o.yl) s += TX(o.px0, o.py1 - 16, o.yl, { anchor: 'middle', fs: 12, c: GREY });
    return { s, X, Y };
  };
  const dot = (x, y, col, r) => `<circle cx="${x}" cy="${y}" r="${r || 5}" fill="${col}"/>`;
  const line = (pts, col, w) => `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${w || 2.4}" stroke-linejoin="round"/>`;

  const S400 = {
    lo: [40, 50, 60, 70, 80, 90], f: [52, 76, 132, 100, 28, 12],
    rel: [13, 19, 33, 25, 7, 3], cum: [52, 128, 260, 360, 388, 400], crel: [13, 32, 65, 90, 97, 100]
  };
  const JUMP = {
    lo: [100, 120, 140, 160, 180, 200, 220], f: [3, 10, 6, 5, 10, 4, 2],
    cum: [3, 13, 19, 24, 34, 38, 40], rel: [7.5, 25, 15, 12.5, 25, 10, 5], crel: [7.5, 32.5, 47.5, 60, 85, 95, 100]
  };

  const DELI = { b: [10, 20, 30, 40, 50], a: [0, 10, 50, 90, 100], z: [0, 10, 40, 80, 100] };
  const g400 = S400.lo.map(a => `${a}～${a + 10}`);

  const cumPage = (h, o) => {
    h.innerHTML = `<div style="width:100%"><div class="fig"></div>
      <div class="ictrl">
        <label>到第 <span class="ival iv">1</span> 組為止</label>
        <input type="range" class="is" min="1" max="6" step="1" value="1">
      </div></div>`;
    const draw = () => {
      const i = +h.querySelector('.is').value, hi = S400.lo[i - 1] + 10, u = o.unit;
      h.querySelector('.iv').textContent = i;
      const upto = [...Array(i).keys()];
      let s = TBL([
        ['成績（分）', g400],
        [o.row1, o.v1.map(v => v + u), { hl: upto, hc: 'rgba(30,64,175,.14)' }],
        [o.row2, o.v2.map((v, j) => (j < i ? v + u : '')), { hl: [i - 1], c: o.col, fs: 15 }]
      ], { x: 8, y: 14, lw: 92, cw: 56, rh: 38, fs: 14 });
      const prev = i > 1 ? o.v2[i - 2] : 0;
      s += BOX(30, 150, 380, 74, { r: 12, fill: '#fff', stroke: o.col, sw: 2 });
      s += TX(220, 180, `到 ${hi} 分為止（未滿 ${hi} 分）：${o.v2[i - 1]}${u}`, { anchor: 'middle', fs: 17, c: o.col });
      s += TX(220, 208, i > 1 ? `＝ 前一格的 ${prev}${u} ＋ 這一組的 ${o.v1[i - 1]}${u}` : '第一組：累積就是它自己', { anchor: 'middle', fs: 14.5, c: GREY });
      s += TX(220, 252, i === 6 ? o.last : '藍色那幾格加起來，就是紅框那一格', { anchor: 'middle', fs: 14.5, c: i === 6 ? GRN : GREY });
      h.querySelector('.fig').innerHTML = svg('0 0 440 266', s);
    };
    h.querySelector('.is').oninput = draw;
    draw();
  };

  window.DECK.push({
    ch: 5,
    title: '統計資料處理與圖表',
    color: C,
    sections: ['5-1 相對與累積次數分配圖表', '段考 第三次（第 4、5 章）', '會考練習 試卷（5-1）'],
    slides: [

      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '檢討｜課本隨堂 ①（相對次數、累積次數）',
        points: [
          '題號跟課本一樣：老師唸題號，學生翻課本。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{相對次數}=\\dfrac{\\text{各組次數}}{\\text{總次數}}\\times100\\%' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '5-1', [
            { src: '課本・隨堂練習', page: '印 199–205', sub: '相對次數、折線圖、累積次數', tags: ['印4', '印7', '印10'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '檢討｜課本隨堂 ②（累積折線圖的繪製與判讀）',
        points: [
          '題號跟課本一樣：老師唸題號，學生翻課本。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{以上}=\\text{總數}-\\text{未滿}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '5-1', [
            { src: '課本・隨堂練習', page: '印 206–208', sub: '累積折線圖的繪製與判讀', tags: ['印11', '印12', '印13'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '對答案｜習作 ①（基礎 1～4）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁，老師唸題號，學生照著改同學的習作。',
          '基礎 1、2、3 要填的表和要畫的圖，翻到後面的檢討頁點題號看。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '5-1', [
            { label: '基礎 1、2（印 65、66）', cols: 3, items: webNo([['1', '基礎1 ②'], ['2 ②', '基礎2 ②'], ['2 ③', '基礎2 ③']]) },
            { label: '基礎 4（印 67）', cols: 3, items: webNo([['4 ①', '基礎4 ①'], ['4 ②', '基礎4 ②'], ['4 ③', '基礎4 ③']]) }
          ]);
        },
        caption: '先改完，再看詳解。'
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '對答案｜習作 ②（基礎 5、6、精熟）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁，老師唸題號，學生照著改同學的習作。',
          '基礎 1、2、3 要填的表和要畫的圖，翻到後面的檢討頁點題號看。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '5-1', [
            { label: '基礎 5、6（印 68）', cols: 3, items: webNo([['5 ①', '基礎5 ①'], ['5 ②', '基礎5 ②'], ['5 ③', '基礎5 ③'], ['6 ①', '基礎6 ①'], ['6 ②', '基礎6 ②']]) },
            { label: '精熟（印 69）', cols: 3, items: webNo([['精 ①', '精熟1 ①'], ['精 ②', '精熟1 ②'], ['精 ③', '精熟1 ③']]) }
          ]);
        },
        caption: '先改完，再看詳解。'
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '檢討｜習作 ①（基礎 1～3）',
        points: [
          '題號跟習作一樣：老師唸題號，學生翻習作。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{相對次數}=\\dfrac{\\text{各組次數}}{\\text{總次數}}\\times100\\%' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '5-1', [
            { src: '習作・基礎練習', page: '印 65、66', sub: '基礎 1～3', tags: ['基礎1', '基礎2', '基礎3'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '檢討｜習作 ②（基礎 4～6）',
        points: [
          '題號跟習作一樣：老師唸題號，學生翻習作。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{以上}=\\text{總數}-\\text{未滿}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '5-1', [
            { src: '習作・基礎練習', page: '印 67、68', sub: '基礎 4～6', tags: ['基礎4', '基礎5', '基礎6'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '檢討｜習作 ③（精熟 1）',
        points: [
          '題號跟習作一樣：老師唸題號，學生翻習作。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{以上}=\\text{總數}-\\text{未滿}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '5-1', [
            { src: '習作・精熟練習', page: '印 69', sub: '精熟 1', tags: ['精熟1'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '檢討｜習作 ④（素養選學）',
        points: [
          '題號跟習作一樣：老師唸題號，學生翻習作。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '還原成次數分配表', tex: '\\text{這一組}=\\text{這一格的累積}-\\text{前一格的累積}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '第5章', [
            { src: '習作・總習題', page: '印 70', sub: '素養選學', tags: ['總素1', '總素2'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '檢討｜自我評量 ①（第 1～3 題）',
        points: [
          '題號跟課本一樣：老師唸題號，學生翻課本。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{相對次數}=\\dfrac{\\text{各組次數}}{\\text{總次數}}\\times100\\%' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '5-1', [
            { src: '課本・自我評量', page: '印 211、212', sub: '第 1～3 題', tags: ['自評1', '自評2', '自評3'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '檢討｜自我評量 ②（第 4、5 題與錯誤診療）',
        points: [
          '題號跟課本一樣：老師唸題號，學生翻課本。',
          '<b>錯的人多的題先講。</b>',
          '點題號看<b>逐行詳解</b>，行間留白可以用畫筆補寫。'
        ],
        formula: { label: '這一節在檢討', tex: '\\text{這一組}=\\text{這一格的累積}-\\text{前一格的累積}' },
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '5-1', [
            { src: '課本・自我評量', page: '印 212–214', sub: '第 4、5 題、錯誤診療', tags: ['自評4', '自評5', '錯誤診療'] }
          ]);
        },
        caption: '點任一題號看逐行詳解；「回題目列表」可以再挑下一題。'
      },

      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '外送：20～30 分送到的，哪一家比例高？',
        points: [
          '兩家外送店記下每一單等了幾分鐘，先只看 \\(20\\)～\\(30\\) 分這一組。',
          '乙店 \\(30\\) 單、甲店 \\(20\\) 單，好像乙店比較多？',
          '甲店一共 \\(50\\) 單、乙店 \\(100\\) 單，要比的是<b>各占自己店裡幾 %</b>。'
        ],
        formula: { label: '先除以總數<span class="pgref">課本 印 198 同型</span>', tex: '\\dfrac{20}{50}=40\\%\\qquad\\dfrac{30}{100}=30\\%' },
        visual: (h) => {

          const x0 = 84, u = 3;
          const bar = (y, n, col) => `<rect x="${x0}" y="${y}" width="${n * u}" height="34" fill="${col}" opacity=".8"/>`;
          const box = (y, n, k) => `<rect x="${x0}" y="${y}" width="${n * u}" height="34" fill="none" stroke="${GREY}" stroke-width="1.6" stroke-dasharray="5 4" opacity="${k}"/>`;
          SV.stepper(h, '0 0 440 262', [
            {
              t: '只看單數：乙店比較多', d: k =>
                TX(44, 74, '甲店', { anchor: 'middle', fs: 16 }) + TX(44, 176, '乙店', { anchor: 'middle', fs: 16 }) +
                bar(52, 20, BLU) + bar(154, 30, AMB) +
                TX(x0, 42, '20 單', { fs: 15, c: BLU, op: k }) + TX(x0, 144, '30 單', { fs: 15, c: AMB, op: k })
            },
            {
              t: '可是兩家的總單數不一樣', d: k => box(52, 50, k) + box(154, 100, k) +
                TX(x0 + 150, 42, '一共 50 單', { anchor: 'end', fs: 14, c: GREY, op: k }) +
                TX(x0 + 300, 144, '一共 100 單', { anchor: 'end', fs: 14, c: GREY, op: k })
            },
            {
              t: '各自除以總數：甲店的比例比較高', d: k =>
                TX(x0, 108, '20 ÷ 50 ＝ 40%', { fs: 16, c: BLU, op: k }) +
                TX(x0, 210, '30 ÷ 100 ＝ 30%', { fs: 16, c: AMB, op: k }) +
                TX(220, 250, '單數多，不等於比例高', { anchor: 'middle', fs: 17, c: C, op: k })
            }
          ], { acc: true });
        },
        caption: '總數不同，就先各自除以總數，再比較。',
        example: {
          q: '乙店 \\(10\\)～\\(20\\) 分送到的有 \\(10\\) 單，占乙店幾 %？',
          steps: ['\\(\\frac{10}{100}\\times100\\%\\)'],
          ans: '\\(10\\%\\)'
        }
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '相對次數：同一條流水線算到底',
        points: [
          '每一格都照這四步寫：<b>次數 → ÷ 總數 → × 100% → 相對次數</b>。',
          '除不盡就四捨五入到小數第一位：\\(\\frac{7}{30}\\times100\\%\\approx23.3\\%\\)。',
          '四捨五入過，整張表加起來可能是 \\(99.9\\%\\) 或 \\(100.1\\%\\)。'
        ],
        formula: { label: '相對次數的計算<span class="pgref">課本 印 198、199</span>', tex: '\\dfrac{9}{30}\\times100\\%=30\\%' },
        visual: (h) => {
          const X = [8, 118, 228, 338], W = 94;
          const cell = (i, a, b, col, k) => BOX(X[i], 40, W, 78, { r: 10, stroke: col, sw: 2.4, op: k }) +
            TX(X[i] + W / 2, 70, a, { anchor: 'middle', fs: 16, c: GREY, op: k }) + TX(X[i] + W / 2, 102, b, { anchor: 'middle', fs: b.length > 5 ? 15 : 22, c: col, op: k }) +
            (i ? TX(X[i] - 8, 85, '→', { anchor: 'middle', fs: 16, c: GREY, op: k }) : '');
          SV.stepper(h, '0 0 440 236', [
            { t: '70～80 分有幾人？', d: k => cell(0, '次數', '9', INK, k) },
            { t: '除以全班人數', d: k => cell(1, '÷ 總數', '÷ 30', BLU, k) },
            { t: '化成百分率', d: k => cell(2, '× 100%', '0.3×100%', VIO, k) },
            { t: '寫下相對次數', d: k => cell(3, '相對次數', '30%', C, k) },
            { t: '加起來檢查：99.9%，是四捨五入造成的', d: k =>
              TX(220, 164, '3.3 ＋ 13.3 ＋ 20 ＋ 30 ＋ 23.3 ＋ 10', { anchor: 'middle', fs: 18, op: k }) +
              TX(220, 200, '＝ 99.9（%）', { anchor: 'middle', fs: 22, c: GRN, op: k }) }
          ], { acc: true });
        },
        caption: '少了「÷ 總數」，\\(9\\) 人就會寫成 \\(9\\%\\)。',
        example: {
          q: '全班 \\(30\\) 人，\\(60\\)～\\(70\\) 分有 \\(6\\) 人，相對次數是多少？',
          steps: ['\\(\\frac{6}{30}\\times100\\%\\)'],
          ans: '\\(20\\%\\)'
        }
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '相對次數折線圖：點畫在組中點',
        points: [
          '<span class="k">組中點</span>：一組的正中間，\\(40\\)～\\(50\\) 的組中點是 \\(\\frac{40+50}{2}=45\\)。',
          '橫坐標取組中點、縱坐標取相對次數，描點再連線。',
          '縱軸的單位是 <b>%</b>，不是人數。'
        ],
        formula: { label: '相對次數分配折線圖<span class="pgref">課本 印 200</span>', tex: '\\text{組中點}=\\dfrac{\\text{下限}+\\text{上限}}{2}' },
        visual: (h) => {
          const ST = ['直方圖', '找組中點', '連成折線圖'];
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label><span class="ival tv">直方圖</span></label>
              <input type="range" class="ts" min="0" max="2" step="1" value="0">
            </div></div>`;
          const draw = () => {
            const t = +h.querySelector('.ts').value;
            h.querySelector('.tv').textContent = ST[t];
            const P = PLOT({ px0: 64, px1: 404, py0: 236, py1: 40, xmin: 40, xmax: 100, xs: 10, ymin: 0, ymax: 40, ys: 10, xl: '成績（分）', yl: '相對次數（%）' });
            let s = P.s;
            const pts = S400.lo.map((a, j) => [P.X(a + 5), P.Y(S400.rel[j])]);
            S400.lo.forEach((a, j) => {
              s += `<rect x="${P.X(a)}" y="${P.Y(S400.rel[j])}" width="${P.X(a + 10) - P.X(a)}" height="${P.Y(0) - P.Y(S400.rel[j])}" fill="${VIO}" opacity="${t === 2 ? .08 : .22}" stroke="${VIO}" stroke-width="1.2" stroke-opacity="${t === 2 ? .2 : .7}"/>`;
            });
            if (t >= 1) pts.forEach(([x, y], j) => { s += dot(x, y, C) + TX(x, y - 10, `${S400.rel[j]}`, { anchor: 'middle', fs: 12.5, c: C }); });
            if (t === 1) s += TX(P.X(45), P.Y(0) - 8, '45', { anchor: 'middle', fs: 12, c: C });
            if (t === 2) s += line(pts, C);
            h.querySelector('.fig').innerHTML = svg('0 0 440 284', s);
          };
          h.querySelector('.ts').oninput = draw;
          draw();
        },
        caption: '直方圖每一格頂端的中點連起來，就是折線圖。',
        example: {
          q: '課本例 1：京兆國中 \\(300\\) 人，\\(10\\)～\\(12\\) 小時占 \\(11\\%\\)、\\(0\\)～\\(2\\) 小時占 \\(14\\%\\)，相差幾人？',
          steps: ['\\(300\\times(14-11)\\%\\)', '\\(=300\\times3\\%\\)'],
          ans: '\\(9\\) 人'
        }
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '累積次數：像存錢筒，到這一組為止一共多少',
        points: [
          '問「未滿 \\(60\\) 分有幾人」，要把前兩組加起來：\\(52+76=128\\)。',
          '像存錢筒：每一組的次數是這個月存的，<span class="k">累積次數</span>是到這個月為止一共存了多少。',
          '\\(60\\)～\\(70\\) 那一格的累積 \\(260\\)：<b>未滿 \\(70\\) 分有 \\(260\\) 人</b>，不是這一組 \\(260\\) 人。'
        ],
        formula: { label: '累積次數分配表<span class="pgref">課本 印 203</span>', tex: '\\text{這一格的累積}=\\text{前一格的累積}+\\text{這一組的次數}' },
        visual: (h) => cumPage(h, {
          row1: '次數（人）', v1: S400.f, row2: '累積次數（人）', v2: S400.cum, unit: '', col: AMB,
          last: '最後一格 ＝ 總人數 400 ✓（可以拿來檢查）'
        }),
        caption: '<b>次數是這一格，累積次數是到這一格為止。</b>最後一格一定等於總人數，可以拿來檢查。',
        example: {
          q: '承上，未滿 \\(80\\) 分有幾人？',
          steps: ['讀 \\(70\\)～\\(80\\) 那一格的累積'],
          ans: '\\(360\\) 人'
        }
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '同一組資料畫兩次：組中點，還是右端點？',
        points: [
          '累積 \\(19\\) 人的意思是<b>未滿 \\(160\\) 公分</b>有 \\(19\\) 人，要跳到 \\(160\\) 才累積完。',
          '點畫在組中點 \\(150\\)：在 \\(160\\) 讀到的不是 \\(19\\)。',
          '點畫在<b>右端點</b> \\(160\\)：直接讀到 \\(19\\)。'
        ],
        formula: { label: '累積次數分配折線圖<span class="pgref">課本 印 204、206 例 3</span>', tex: '(100,0)\\to(120,3)\\to\\cdots\\to(240,40)' },
        visual: (h) => {

          const T = ['畫在組中點', '組中點：讀 160', '畫在右端點', '右端點：讀 160'];
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label><span class="ival tv">${T[0]}</span></label>
              <input type="range" class="ts" min="0" max="3" step="1" value="0">
            </div></div>`;
          const draw = () => {
            const t = +h.querySelector('.ts').value || 0, good = t > 1, read = t % 2 === 1;
            h.querySelector('.tv').textContent = T[t];
            const P = PLOT({ px0: 64, px1: 404, py0: 220, py1: 36, xmin: 100, xmax: 240, xs: 20, ymin: 0, ymax: 40, ys: 10, xl: '距離（公分）', yl: '累積次數（人）' });
            const mid = JUMP.lo.map((a, j) => [P.X(a + 10), P.Y(JUMP.cum[j])]);
            const end = [[P.X(100), P.Y(0)], ...JUMP.lo.map((a, j) => [P.X(a + 20), P.Y(JUMP.cum[j])])];
            const pts = good ? end : mid, col = good ? GRN : RED, v = good ? 19 : 21.5;
            let s = P.s + JUMP.lo.map(a => SV.seg(P.X(a + 20), P.Y(0), P.X(a + 20), P.Y(40), '#cbd5e1', 1)).join('');
            if (good) s += line(mid, '#e0849b', 1.6);
            s += line(pts, col, 2.8) + pts.map(p => dot(p[0], p[1], col)).join('');
            if (read) s += SV.seg(P.X(160), P.Y(0), P.X(160), P.Y(v), INK, 2.4, '5 4') + SV.seg(P.X(160), P.Y(v), P.X(100), P.Y(v), INK, 2.4, '5 4') + dot(P.X(160), P.Y(v), INK, 6);
            const msg = ['未滿 160 公分的有 19 人，讀得出來嗎？', '讀到 21、22 之間，不是 19 ✗', '從 (100, 0) 出發，點都在右端點', '讀到 19 ✓'][t];
            s += BOX(30, 256, 380, 40, { r: 12, stroke: t === 0 ? GREY : col, sw: 2.2 }) + TX(220, 282, msg, { anchor: 'middle', fs: 18, c: t === 0 ? INK : col });
            h.querySelector('.fig').innerHTML = svg('0 0 440 300', s);
          };
          h.querySelector('.ts').oninput = draw;
          draw();
        },
        caption: '累積圖：<b>點在每一組的右端點，起點是第一組的下限、\\(0\\)，整條線不會往下</b>。',
        example: {
          q: '\\(160\\) 公分以上、未滿 \\(220\\) 公分有幾人？',
          steps: ['\\(220\\) 讀到 \\(38\\)，\\(160\\) 讀到 \\(19\\)', '\\(38-19\\)'],
          ans: '\\(19\\) 人'
        }
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '縱軸換成 %：累積相對次數折線圖',
        points: [
          '點的位置一樣在上限，只是縱坐標換成<b>累積相對次數（%）</b>。',
          '起點 \\((100,\\ 0\\%)\\)，終點一定是 \\(100\\%\\)。',
          '\\((160,\\ 47.5\\%)\\) 讀作：未滿 \\(160\\) 公分的占 \\(47.5\\%\\)。'
        ],
        formula: { label: '累積相對次數分配折線圖<span class="pgref">課本 印 204、206</span>', tex: '(160,\\;47.5\\%)' },
        visual: (h) => {
          const B = [100, 120, 140, 160, 180, 200, 220, 240], CUM = [0, ...JUMP.cum], CR = [0, ...JUMP.crel];
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>縱軸：<span class="ival uv">人數</span></label>
              <input type="range" class="us" min="0" max="1" step="1" value="0">
            </div></div>`;
          const draw = () => {
            const pc = +h.querySelector('.us').value === 1;
            h.querySelector('.uv').textContent = pc ? '%' : '人數';
            const P = PLOT({ px0: 64, px1: 404, py0: 236, py1: 40, xmin: 100, xmax: 240, xs: 20, ymin: 0, ymax: 40, ys: 10,
              xl: '距離（公分）', yl: pc ? '累積相對次數（%）' : '累積次數（人）', yf: pc ? (v) => `${v * 2.5}` : String });
            let s = P.s;
            const pts = B.map((b, j) => [P.X(b), P.Y(CUM[j])]);
            s += line(pts, pc ? RED : AMB);
            pts.forEach(([x, y], j) => {
              s += dot(x, y, pc ? RED : AMB);
              if (j > 0) s += TX(x - 4, y - 10, pc ? `${CR[j]}` : `${CUM[j]}`, { anchor: 'end', fs: 12, c: pc ? RED : AMB });
            });
            s += TX(220, 292, pc ? '40 人 ＝ 100%：形狀一模一樣，只換刻度' : '拖到右邊，把縱軸換成 %', { anchor: 'middle', fs: 13.5, c: GREY });
            h.querySelector('.fig').innerHTML = svg('0 0 440 298', s);
          };
          h.querySelector('.us').oninput = draw;
          draw();
        },
        caption: '人數和 % 只差一個比例（\\(40\\) 人＝\\(100\\%\\)），所以兩張圖形狀一樣，只換縱軸的刻度。',
        example: {
          q: '\\((200,\\ 85\\%)\\) 是什麼意思？',
          steps: ['點在 \\(200\\)：到 \\(180\\)～\\(200\\) 這一組結束為止'],
          ans: '未滿 \\(200\\) 公分的占 \\(85\\%\\)'
        }
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '四張圖：點在哪裡？縱軸是什麼？',
        points: [
          '次數、相對次數：點在<b>組中點</b>。',
          '累積次數、累積相對次數：點在<b>右端點</b>，再加起點。',
          '哪兩張形狀一樣？為什麼？'
        ],
        formula: { label: '同一組資料，四張圖<span class="pgref">課本 印 200、204–206</span>', tex: '\\text{有「累積」}\\to\\text{右端點}\\qquad\\text{沒有}\\to\\text{組中點}' },
        visual: (h) => {
          const E = [100, ...JUMP.lo.map(a => a + 20)], M = JUMP.lo.map(a => a + 10);
          const mini = (ox, oy, t, unit, xs, ys, top, col, k) => {
            const X = v => ox + 6 + (v - 100) / 140 * 192, Y = v => oy + 108 - v / top * 74;
            let q = E.map(e => SV.seg(X(e), Y(0), X(e), Y(top), '#cbd5e1', 1)).join('') + SV.seg(X(100), Y(0), X(240) + 4, Y(0), INK, 1.8) + SV.seg(X(100), Y(0), X(100), Y(top) - 4, INK, 1.8);
            const p = xs.map((x, j) => [X(x), Y(ys[j])]);
            q += line(p, col, 2.6) + p.map(a => dot(a[0], a[1], col, 4)).join('');
            q += TX(ox + 6, oy + 18, t, { fs: 16, c: col }) + TX(ox + 200, oy + 18, unit, { anchor: 'end', fs: 14, c: GREY });
            q += TX(X(100), Y(0) + 16, '100', { anchor: 'middle', fs: 12, c: GREY }) + TX(X(240), Y(0) + 16, '240', { anchor: 'middle', fs: 12, c: GREY });
            return `<g opacity="${k}">${q}</g>`;
          };
          SV.stepper(h, '0 0 440 300', [
            { t: '次數：組中點，縱軸是人數', d: k => mini(8, 0, '次數', '人', M, JUMP.f, 10, BLU, k) },
            { t: '相對次數：組中點，縱軸是 %', d: k => mini(228, 0, '相對次數', '%', M, JUMP.rel, 25, VIO, k) },
            { t: '累積次數：右端點，縱軸是人數', d: k => mini(8, 134, '累積次數', '人', E, [0, ...JUMP.cum], 40, AMB, k) },
            { t: '累積相對次數：右端點，縱軸是 %', d: k => mini(228, 134, '累積相對次數', '%', E, [0, ...JUMP.crel], 100, C, k) },
            { t: '上面兩張形狀一樣，下面兩張也一樣', d: k => TX(220, 292, '40 人 ＝ 100%，只換縱軸的刻度', { anchor: 'middle', fs: 17, c: GRN, op: k }) }
          ], { acc: true });
        },
        caption: '看到名字裡有「累積」，點就在右端點。',
        example: {
          q: '哪兩張的點在組中點？',
          steps: ['名字裡沒有「累積」的兩張'],
          ans: '次數、相對次數分配折線圖'
        }
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '未滿、以上、區間：三種問法',
        points: [
          '<b>未滿 \\(X\\)</b>：直接讀到 \\(X\\) 為止的累積。',
          '<b>\\(X\\) 以上</b>：總數 − 未滿 \\(X\\)（% 就用 \\(100\\%\\) 去減）。',
          '<b>\\(A\\) 以上、未滿 \\(B\\)</b>：\\(B\\) 的累積 − \\(A\\) 的累積。'
        ],
        formula: { label: '由累積反求<span class="pgref">課本 印 205、206 例 3</span>', tex: '\\text{以上}=\\text{總數}-\\text{未滿}' },
        visual: (h) => {

          const B = [100, 120, 140, 160, 180, 200, 220, 240], CUM = [0, ...JUMP.cum];
          const Q = [
            { q: '未滿 140 公分有幾人？', g: [140], a: [], f: '讀到 140 為止的累積：13 人' },
            { q: '未滿 200 公分有幾人？', g: [200], a: [], f: '讀到 200 為止的累積：34 人' },
            { q: '220 公分以上有幾人？', g: [240], a: [220], f: '總數 − 未滿 220：40 − 38 ＝ 2 人' },
            { q: '160 以上、未滿 220 有幾人？', g: [220], a: [160], f: '38 − 19 ＝ 19 人（課本例 3）' },
            { q: '120 以上、未滿 160 有幾人？', g: [160], a: [120], f: '19 − 3 ＝ 16 人' }
          ];
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>第 <span class="ival qv">1</span> 問 / ${Q.length}</label>
              <input type="range" class="qs" min="0" max="${Q.length - 1}" step="1" value="0">
            </div></div>`;
          const draw = () => {
            const i = +h.querySelector('.qs').value, it = Q[i];
            h.querySelector('.qv').textContent = i + 1;
            let s = TX(220, 36, it.q, { anchor: 'middle', fs: 20, c: INK });
            s += BOX(4, 62, 62, 36, { r: 0, fill: '#f3f6fb', stroke: LINE, sw: 1.4 }) + TX(35, 85, '未滿', { anchor: 'middle', fs: 13, c: INK });
            s += BOX(4, 98, 62, 36, { r: 0, fill: '#f3f6fb', stroke: LINE, sw: 1.4 }) + TX(35, 121, '累積', { anchor: 'middle', fs: 13, c: INK });
            B.forEach((b, j) => {
              const x = 66 + j * 46.5, g = it.g.includes(b), a = it.a.includes(b);
              const fill = g ? 'rgba(5,150,105,.18)' : a ? 'rgba(217,119,6,.20)' : '#fff';
              s += BOX(x, 62, 46.5, 36, { r: 0, fill, stroke: LINE, sw: 1.4 }) + TX(x + 23, 85, `${b}`, { anchor: 'middle', fs: 13, c: INK });
              s += BOX(x, 98, 46.5, 36, { r: 0, fill, stroke: LINE, sw: 1.4 }) + TX(x + 23, 122, `${CUM[j]}`, { anchor: 'middle', fs: 15, c: g ? GRN : a ? AMB : INK });
            });
            s += TX(220, 158, '累積那一列：每一格都是「到這個數為止」的人數', { anchor: 'middle', fs: 12.5, c: GREY });
            s += BOX(30, 176, 380, 48, { r: 12, fill: 'rgba(5,150,105,.08)', stroke: GRN, sw: 2 });
            s += TX(220, 206, it.f, { anchor: 'middle', fs: 17, c: GRN });
            h.querySelector('.fig').innerHTML = svg('0 0 440 236', s);
          };
          h.querySelector('.qs').oninput = draw;
          draw();
        },
        caption: '先指出是哪一個點，說一句「這個點是什麼」，最後才寫算式。',
        example: {
          q: '未滿 \\(160\\) 公分的占幾 %？\\(160\\) 公分以上呢？',
          steps: ['未滿 \\(160\\)：\\(47.5\\%\\)', '以上：\\(100\\%-47.5\\%\\)'],
          ans: '\\(47.5\\%\\)；\\(52.5\\%\\)'
        }
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '讀折點，也讀線段的陡',
        points: [
          '<b>折點</b>：\\((70,\\ 65\\%)\\) ＝ 未滿 \\(70\\) 分的占 \\(65\\%\\)。',
          '兩個相鄰折點相減，就是<b>那一組</b>：\\(65\\%-32\\%=33\\%\\)。',
          '線段<b>越陡</b>，那一組的人越多；平平的，那一組人很少。'
        ],
        formula: { label: '折點與線段<span class="pgref">課本 印 204、208 例 5</span>', tex: '65\\%-32\\%=33\\%' },
        visual: (h) => {
          const B = [40, 50, 60, 70, 80, 90, 100], CR = [0, ...S400.crel];
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>看第 <span class="ival iv">1</span> 段</label>
              <input type="range" class="is" min="1" max="6" step="1" value="1">
            </div></div>`;
          const draw = () => {
            const i = +h.querySelector('.is').value || 1;
            h.querySelector('.iv').textContent = i;
            const P = PLOT({ px0: 64, px1: 404, py0: 206, py1: 30, xmin: 40, xmax: 100, xs: 10, ymin: 0, ymax: 100, ys: 20, xl: '成績（分）', yl: '累積相對次數（%）' });
            let s = P.s;
            const pts = B.map((b, j) => [P.X(b), P.Y(CR[j])]);
            s += line(pts, '#c9d2e0');
            s += line([pts[i - 1], pts[i]], C, 4.5);
            pts.forEach(([x, y], j) => { s += dot(x, y, j === i || j === i - 1 ? C : GREY, 4.5); });
            s += SV.seg(pts[i][0], pts[i - 1][1], pts[i][0], pts[i][1], AMB, 2, '4 3');
            const d = CR[i] - CR[i - 1];
            s += TX(220, 266, `${B[i - 1]}～${B[i]} 分：${CR[i]}% − ${CR[i - 1]}% ＝ ${d}%`, { anchor: 'middle', fs: 16, c: INK });
            s += TX(220, 290, d === 33 ? '最陡的一段 → 這一組的人最多' : d <= 7 ? '很平 → 這一組的人很少' : '往上爬多少，這一組就占多少', { anchor: 'middle', fs: 14.5, c: d === 33 ? C : GREY });
            h.querySelector('.fig').innerHTML = svg('0 0 440 300', s);
          };
          h.querySelector('.is').oninput = draw;
          draw();
        },
        caption: '「線段陡」說的是<b>那一段</b>增加得多；累積最多的永遠是最後一點。',
        example: {
          q: '\\((80,\\ 90\\%)\\) 表示什麼？\\(80\\) 分以上占幾 %？',
          steps: ['未滿 \\(80\\) 分占 \\(90\\%\\)', '\\(100\\%-90\\%\\)'],
          ans: '\\(10\\%\\)'
        }
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '看圖說故事：男生的折線在上面，男生比較多？',
        points: [
          '某校男、女生玩手機遊戲的時間，畫成<b>累積相對次數</b>折線圖。',
          '小新說：男生的折線都在女生上面，所以男生人數比較多。對嗎？',
          '<b>不一定</b>：縱軸是 %，看不出男、女生各有幾人。'
        ],
        formula: { label: '迷思診療<span class="pgref">課本 印 209</span>', tex: '\\text{人數}=\\text{總數}\\times\\text{百分比}' },
        visual: (h) => {

          const X0 = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
          const m = [0, 15, 35, 58, 70, 80, 85, 90, 95, 98, 100], f = [0, 5, 8, 12, 18, 25, 35, 50, 65, 85, 100];
          const P = PLOT({ px0: 64, px1: 404, py0: 206, py1: 36, xmin: 0, xmax: 100, xs: 20, ymin: 0, ymax: 100, ys: 20, xl: '時間（分）', yl: '累積相對次數（%）' });
          const pm = X0.map((x, j) => [P.X(x), P.Y(m[j])]), pf = X0.map((x, j) => [P.X(x), P.Y(f[j])]);
          const say = (t, col, k) => TX(220, 272, t, { anchor: 'middle', fs: 18, c: col, op: k });
          const base = P.s + line(pf, AMB, 2.8) + line(pm, BLU, 2.8) + TX(P.X(30) - 8, P.Y(58) - 8, '男生', { anchor: 'end', fs: 17, c: BLU }) + TX(P.X(70) + 8, P.Y(50) + 16, '女生', { fs: 17, c: AMB });
          SV.stepper(h, '0 0 440 284', [
            { t: '男生的折線都在上面，男生比較多嗎？', d: k => base + say('先舉手：對，還是不對？', INK, k) },
            { t: '假設男生 50 人、女生 100 人', d: k => base + say('還是這張圖，可是女生比較多', AMB, k) },
            { t: '假設男生 100 人、女生 50 人', d: k => base + say('也是這張圖，這次男生比較多', BLU, k) },
            { t: '結論：不一定', d: k => base + say('% 的圖，看不出各自的人數', C, k) }
          ], { acc: false });
        },
        caption: '男生的折線在上面，說的是玩得<b>比較短</b>的人占比較多。',
        example: {
          q: '男生玩不到 \\(30\\) 分鐘的占 \\(58\\%\\)。男生有 \\(50\\) 人時，是幾人？',
          steps: ['\\(50\\times58\\%\\)'],
          ans: '\\(29\\) 人'
        }
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '只肯賠一成，要承諾幾分鐘？',
        points: [
          '店家承諾「滿 \\(N\\) 分鐘還沒送到就免費」，只肯賠<b>一成</b>的單。',
          '賠一成，就是 \\(N\\) 分鐘以前要送到 \\(90\\%\\)：從縱軸 \\(90\\%\\) 找回橫軸。',
          '甲店可以承諾 \\(40\\) 分鐘；乙店也承諾 \\(40\\) 分鐘的話，要賠<b>兩成</b>。'
        ],
        formula: { label: '賠的是「N 分以上」的單<span class="pgref">課本 印 208 例 5 同型</span>', tex: '100\\%-90\\%=10\\%' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>承諾 <span class="ival nv">20</span> 分鐘</label>
              <input type="range" class="ns" min="1" max="4" step="1" value="1">
            </div></div>`;
          const draw = () => {
            const i = +h.querySelector('.ns').value || 1, N = DELI.b[i];
            h.querySelector('.nv').textContent = N;
            const P = PLOT({ px0: 64, px1: 404, py0: 196, py1: 36, xmin: 10, xmax: 50, xs: 10, ymin: 0, ymax: 100, ys: 10, xl: '等待時間（分）', yl: '累積相對次數（%）' });
            const pa = DELI.b.map((b, j) => [P.X(b), P.Y(DELI.a[j])]), pz = DELI.b.map((b, j) => [P.X(b), P.Y(DELI.z[j])]);
            let s = P.s + SV.seg(P.X(10), P.Y(90), P.X(50), P.Y(90), GRN, 1.8, '6 4') + SV.seg(P.X(N), P.Y(0), P.X(N), P.Y(100), GREY, 1.8, '4 3');
            s += line(pz, AMB) + line(pa, BLU);
            pz.forEach((p, j) => { s += dot(p[0], p[1], AMB, j === i ? 7 : 4); }); pa.forEach((p, j) => { s += dot(p[0], p[1], BLU, j === i ? 7 : 4); });
            const row = (y, name, v, col) => TX(220, y, `${name}：未滿 ${N} 分送到 ${v}%，要賠 ${100 - v}%${100 - v === 10 ? ' ✓' : ''}`, { anchor: 'middle', fs: 17, c: col });
            s += row(258, '甲店', DELI.a[i], BLU) + row(286, '乙店', DELI.z[i], AMB);
            h.querySelector('.fig').innerHTML = svg('0 0 440 300', s);
          };
          h.querySelector('.ns').oninput = draw;
          draw();
        },
        caption: '橫的虛線是 \\(90\\%\\)：哪一家的點剛好落在線上？',
        example: {
          q: '乙店 \\(100\\) 單，承諾 \\(40\\) 分鐘，要賠幾單？',
          steps: ['\\(40\\) 分以上：\\(100\\%-80\\%=20\\%\\)', '\\(100\\times20\\%\\)'],
          ans: '\\(20\\) 單'
        }
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '折線在上面，是好還是不好？',
        points: [
          '折線在上面，只代表<b>累積得比較快</b>。',
          '橫軸是<b>等待時間</b>：很快就送到的單比較多，送得快。',
          '橫軸是<b>成績</b>：低分的人比較多，考得比較不好。'
        ],
        formula: { label: '先看橫軸是什麼<span class="pgref">習作 印 70 同型</span>', tex: '\\text{折線在上}=\\text{累積得比較快}' },
        visual: (h) => {

          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>橫軸：<span class="ival av">等待時間</span></label>
              <input type="range" class="as" min="0" max="1" step="1" value="0">
            </div></div>`;
          const draw = () => {
            const g = +h.querySelector('.as').value === 1;
            h.querySelector('.av').textContent = g ? '成績' : '等待時間';
            const off = g ? 50 : 0, u = g ? '班' : '店';
            const P = PLOT({ px0: 64, px1: 404, py0: 212, py1: 36, xmin: 10 + off, xmax: 50 + off, xs: 10, ymin: 0, ymax: 100, ys: 20, xl: g ? '成績（分）' : '等待時間（分）', yl: '累積相對次數（%）' });
            const pa = DELI.b.map((b, j) => [P.X(b + off), P.Y(DELI.a[j])]), pz = DELI.b.map((b, j) => [P.X(b + off), P.Y(DELI.z[j])]);
            let s = P.s + line(pz, AMB) + line(pa, BLU);
            pz.forEach(p => { s += dot(p[0], p[1], AMB, 4.5); }); pa.forEach(p => { s += dot(p[0], p[1], BLU, 4.5); });
            s += TX(pa[2][0] - 10, pa[2][1] - 8, `甲${u}`, { anchor: 'end', fs: 16, c: BLU }) + TX(pz[2][0] + 12, pz[2][1] + 16, `乙${u}`, { fs: 16, c: AMB });
            s += BOX(30, 256, 380, 40, { r: 12, stroke: g ? RED : GRN, sw: 2 });
            s += TX(220, 282, g ? '甲班在上：低分的人比較多' : '甲店在上：比較早送到的單多', { anchor: 'middle', fs: 17, c: g ? RED : GRN });
            h.querySelector('.fig').innerHTML = svg('0 0 440 300', s);
          };
          h.querySelector('.as').oninput = draw;
          draw();
        },
        caption: '同樣的圖形，好壞相反。先看橫軸，再下結論。',
        example: {
          q: '外送圖上，兩條線從哪裡開始分開、到哪裡又合在一起？',
          steps: ['\\(20\\) 分以前重合，\\(50\\) 分都到 \\(100\\%\\)', '中間這一段甲店在上：甲店送得快'],
          ans: '\\(20\\) 分開始分開，\\(50\\) 分又合在一起'
        }
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '小昭的累積次數表，錯在哪裡？',
        points: [
          '\\(40\\)～\\(50\\) 分只有 \\(42\\) 一人，小昭卻寫 \\(2\\)。',
          '他把<b>剛好 \\(50\\) 分</b>的放進前一組；\\(60\\)、\\(80\\) 分也一樣。',
          '看到等於，往右送：\\(50\\) 分屬於 \\(50\\)～\\(60\\) 這一組。'
        ],
        formula: { label: '含下界、不含上界<span class="pgref">課本 印 214</span>', tex: '50\\text{～}60：\\;50\\le x\\lt 60' },
        visual: (h) => {

          const D = [42, 50, 52, 55, 55, 60, 60, 64, 64, 66, 68, 72, 72, 74, 75, 75, 76, 76, 78, 78, 80, 82, 83, 84, 85, 88, 88, 92, 96, 100];
          const nums = (hl) => D.map((v, i) => {
            const x = 24 + (i % 10) * 43.5, y = 22 + Math.floor(i / 10) * 28, on = hl.includes(v);
            return (on ? BOX(x - 18, y - 17, 36, 24, { r: 6, fill: 'rgba(146,64,14,.16)', stroke: AMB, sw: 2 }) : '') + TX(x, y + 1, `${v}`, { anchor: 'middle', fs: 15, c: on ? AMB : INK });
          }).join('');
          const tb = (good, hl) => TBL([['成績（分）', g400], ['小昭', [2, 7, 11, 21, 27, 30], { hl }], ['更正', good, { c: GRN }]], { x: 6, y: 100, lw: 80, cw: 58, rh: 36, fs: 15 });
          const say = (t, col, k) => TX(220, 240, t, { anchor: 'middle', fs: 17, c: col, op: k }), N = ['', '', '', '', '', ''];
          SV.stepper(h, '0 0 440 254', [
            { t: '先數第一組：未滿 50 分有幾人？', d: k => nums([42]) + tb(N, [0]) + say('只有 42，一個人；小昭寫 2', C, k) },
            { t: '剛好在邊界上的成績', d: k => nums([50, 60, 80]) + tb(N, [0, 1, 3]) + say('50、60、80 都被放進前一組', AMB, k) },
            { t: '往右送，重新累積', d: k => nums([50, 60, 80]) + tb([1, 5, 11, 20, 27, 30], [0, 1, 3]) + say('改三格：2 → 1、7 → 5、21 → 20', GRN, k) }
          ], { acc: false });
        },
        caption: '最後一格是 \\(30\\)，也不能保證前面都對：<b>每一組的邊界都要看</b>。',
        example: {
          q: '更正後，\\(70\\)～\\(80\\) 分有幾人？',
          steps: ['\\(20-11\\)'],
          ans: '\\(9\\) 人'
        }
      },
      {
        sec: '5-1', secName: '相對與累積次數分配圖表',
        title: '最常錯的三件事',
        points: [
          '三個錯分別出在<b>把累積當這一組、以上的方向、點畫錯位置</b>。',
          '第一個最常見：先說「到這一格為止」，再讀數字。',
          '每張表、每張圖做完都對一次：最後一格＝總數或 \\(100\\%\\)。'
        ],
        formula: { label: '記住這一條<span class="pgref">課本 印 210 重點整理</span>', tex: '\\text{次數是這一格，累積是到這一格為止}' },
        visual: (h) => {
          h.innerHTML = xoRows([
            { tag: '把累積當成這一組', bad: '\\(50\\)～\\(60\\) 的累積 \\(11\\)<br>「這一組有 \\(11\\) 人」', good: '「未滿 \\(60\\) 分共 \\(11\\) 人」<br>這一組 ＝ \\(11-\\)前一格' },
            { tag: '「以上」直接讀', bad: '全班 \\(30\\) 人<br>\\(60\\) 分以上：\\(11\\) 人', good: '總數 − 未滿 \\(60\\)：<br>\\(30-11=19\\) 人' },
            { tag: '累積圖點在組中點', bad: '累積折線畫在 \\(45,\\ 55,\\ \\dots\\)', good: '畫在上限 \\(50,\\ 60,\\ \\dots\\)，<br>從 \\((40,\\ 0)\\) 出發' }
          ]);
          MJ(h);
        },
        caption: '四種折線圖的點：<b>次數、相對次數 → 組中點；累積、累積相對 → 上限</b>，再加一個起點。',
        example: {
          q: '下課前一分鐘：全班 \\(40\\) 人，未滿 \\(60\\) 分 \\(10\\) 人，\\(60\\) 分以上占幾 %？',
          steps: ['以上 ＝ \\(40-10=30\\) 人', '\\(\\frac{30}{40}\\times100\\%\\)'],
          ans: '\\(75\\%\\)'
        }
      },

      {
        sec: '段考', secName: '第三次（第 4、5 章）',
        title: '對答案｜核心概念重點卷 ①（4-1）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '段3', [
            { label: '4-1（印 1）', cols: 3, items: [
              ['概1-1', '核4-1概1-1'], ['概2-1', '核4-1概2-1'], ['概3-1', '核4-1概3-1'], ['概4-1', '核4-1概4-1'], ['概4-2', '核4-1概4-2']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },

      {
        sec: '段考', secName: '第三次（第 4、5 章）',
        title: '對答案｜核心概念重點卷 ②（4-2）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '段3', [
            { label: '4-2（印 1）', cols: 3, items: [
              ['概1-1', '核4-2概1-1'], ['概2-1', '核4-2概2-1'], ['概2-2', '核4-2概2-2'], ['概3-1', '核4-2概3-1'], ['概3-2', '核4-2概3-2'], ['概4-1', '核4-2概4-1']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },

      {
        sec: '段考', secName: '第三次（第 4、5 章）',
        title: '對答案｜核心概念重點卷 ③（4-3）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '段3', [
            { label: '4-3（印 2）', cols: 3, items: [
              ['概1-1', '核4-3概1-1']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },

      {
        sec: '段考', secName: '第三次（第 4、5 章）',
        title: '對答案｜核心概念重點卷 ④（5-1）',
        points: [
          '<b>先對答案，再檢討。</b>這一頁只給答案，不給過程。',
          '交換改：按右上角 <b>🔍 放大</b> 投成整頁（那一層字最大），老師唸題號，學生照著改同學的卷子。',
          '改完再往後翻——後面每一頁是<b>逐題詳解</b>，點題號就展開。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>對答案（需 practice.js）</div>'; return;
          }
          PRACTICE.answerKey(h, '段3', [
            { label: '5-1（印 2）', cols: 3, items: [
              ['概1-1', '核5-1概1-1'], ['概2-1', '核5-1概2-1'], ['概3-1', '核5-1概3-1'], ['概4-1', '核5-1概4-1'], ['概4-2', '核5-1概4-2']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },

      {
        sec: '段考', secName: '第三次（第 4、5 章）',
        title: '檢討｜核心概念重點卷 ①（4-1 概念 1、2、3）',
        points: [
          '這是<b>第三次段考的核心概念重點卷</b>：一節一節、一個概念一個概念，把填空的每一格補成完整算式。',
          '題號跟紙本一樣，老師唸題號、學生翻卷子；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '段3', [
            { src: '試卷・核心概念重點卷', page: '印 1', sub: '4-1 概念 1、2、3', tags: ['核4-1概1-1', '核4-1概2-1', '核4-1概3-1'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '段考', secName: '第三次（第 4、5 章）',
        title: '檢討｜核心概念重點卷 ②（4-1 概念 4）',
        points: [
          '這是<b>第三次段考的核心概念重點卷</b>：一節一節、一個概念一個概念，把填空的每一格補成完整算式。',
          '題號跟紙本一樣，老師唸題號、學生翻卷子；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '段3', [
            { src: '試卷・核心概念重點卷', page: '印 1', sub: '4-1 概念 4', tags: ['核4-1概4-1', '核4-1概4-2'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '段考', secName: '第三次（第 4、5 章）',
        title: '檢討｜核心概念重點卷 ③（4-2 概念 1、2）',
        points: [
          '這是<b>第三次段考的核心概念重點卷</b>：一節一節、一個概念一個概念，把填空的每一格補成完整算式。',
          '題號跟紙本一樣，老師唸題號、學生翻卷子；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '段3', [
            { src: '試卷・核心概念重點卷', page: '印 1', sub: '4-2 概念 1、2', tags: ['核4-2概1-1', '核4-2概2-1', '核4-2概2-2'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '段考', secName: '第三次（第 4、5 章）',
        title: '檢討｜核心概念重點卷 ④（4-2 概念 3、4）',
        points: [
          '這是<b>第三次段考的核心概念重點卷</b>：一節一節、一個概念一個概念，把填空的每一格補成完整算式。',
          '題號跟紙本一樣，老師唸題號、學生翻卷子；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '段3', [
            { src: '試卷・核心概念重點卷', page: '印 1', sub: '4-2 概念 3、4', tags: ['核4-2概3-1', '核4-2概3-2', '核4-2概4-1'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '段考', secName: '第三次（第 4、5 章）',
        title: '檢討｜核心概念重點卷 ⑤（4-3 概念 1）',
        points: [
          '這是<b>第三次段考的核心概念重點卷</b>：一節一節、一個概念一個概念，把填空的每一格補成完整算式。',
          '題號跟紙本一樣，老師唸題號、學生翻卷子；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '段3', [
            { src: '試卷・核心概念重點卷', page: '印 2', sub: '4-3 概念 1', tags: ['核4-3概1-1'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '段考', secName: '第三次（第 4、5 章）',
        title: '檢討｜核心概念重點卷 ⑥（5-1 概念 1、2、3）',
        points: [
          '這是<b>第三次段考的核心概念重點卷</b>：一節一節、一個概念一個概念，把填空的每一格補成完整算式。',
          '題號跟紙本一樣，老師唸題號、學生翻卷子；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '段3', [
            { src: '試卷・核心概念重點卷', page: '印 2', sub: '5-1 概念 1、2、3', tags: ['核5-1概1-1', '核5-1概2-1', '核5-1概3-1'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '段考', secName: '第三次（第 4、5 章）',
        title: '檢討｜核心概念重點卷 ⑦（5-1 概念 4）',
        points: [
          '這是<b>第三次段考的核心概念重點卷</b>：一節一節、一個概念一個概念，把填空的每一格補成完整算式。',
          '題號跟紙本一樣，老師唸題號、學生翻卷子；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '段3', [
            { src: '試卷・核心概念重點卷', page: '印 2', sub: '5-1 概念 4', tags: ['核5-1概4-1', '核5-1概4-2'] }
          ]);
        },
        caption: '一頁最多四題，投影出去看得清楚；改完卷子照題號挑。'
      },

      {
        sec: '會考練習', secName: '試卷（5-1）',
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
          PRACTICE.answerKey(h, '第5章', [
            { label: '5-1 第 1～2 題（印 1）', cols: 2, items: [
              ['1', '會1'], ['2', '會2']
            ] }
          ]);
        },
        caption: '只到「答」這一層——為什麼錯，留到後面的詳解頁再講。'
      },
      {
        sec: '會考練習', secName: '試卷（5-1）',
        title: '檢討｜會考試題練習卷（第 1～2 題）',
        points: [
          '這是<b>第 5 章的會考試題練習卷</b>：2 題都是歷屆會考的選擇題，題首標著哪一年。',
          '題號跟卷子一樣，老師唸題號、學生看卷子；<b>錯的人多的先講</b>。',
          '點題號看<b>逐行詳解</b>，行間留白可以直接用畫筆補寫。'
        ],
        visual: (h) => {
          if (typeof PRACTICE === 'undefined') {
            h.innerHTML = '<div>檢討題目列表（需 practice.js）</div>'; return;
          }
          PRACTICE.page(h, '第5章', [
            { src: '試卷・會考試題練習卷', page: '印 1', sub: '5-1 第 1～2 題', tags: ['會1', '會2'] }
          ]);
        },
        caption: '一頁最多四題；為什麼錯，點題號一行一行看。'
      },
    ]
  });
})();
