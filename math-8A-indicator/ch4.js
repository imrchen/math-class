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

  const PR = () => (typeof window !== 'undefined' && window.PRACTICE) || null;
  const PO = { accent: C };
  const pItem = (tag, tex, ans, label) => PR() ? PR().item(tag, tex, ans, label, PO)
    : `<div class="p-row" data-tag="${tag}">\\(${tex}\\) ${ans || ''}</div>`;
  const pText = (tag, html, ans, label) => PR() ? PR().text(tag, html, ans, label, PO)
    : `<div class="p-row" data-tag="${tag}">${html} ${ans || ''}</div>`;
  const pCard = (src, page, col, sub, rows) => PR() ? PR().card(src, page, col, sub, rows)
    : `<div>${src} ${page} ${sub || ''}${rows}</div>`;
  const pMount = (h, cards, sec) => { if (PR()) PR().mount(h, cards, sec, PO); else h.innerHTML = cards; };
  const pAnswerKey = (h, sec, groups) => {
    if (PR()) PR().answerKey(h, sec, groups);
    else h.innerHTML = '<div>對答案（需 practice.js）</div>';
  };

  const N = (v) => (v < 0 ? '−' + (-v) : '' + v);

  let jumpBack = null;
  const tocClick = (title) => {
    if (typeof document === 'undefined') return false;
    const b = [...document.querySelectorAll('.toc-item')].find(x => x.textContent.endsWith(title));
    if (b) b.click();
    return !!b;
  };
  const jumpTo = (to, from, h, group) => {
    const sl = h.querySelector(from.slider), zoomed = !!h.closest('#zoomBody');
    jumpBack = { group, title: from.title, slider: from.slider, value: sl && sl.value, zoomed };
    if (!tocClick(to)) jumpBack = null;
  };
  const videoLinks = (h, from, links) => {
    const bar = h.querySelector('.ictrl');
    if (!bar || typeof document === 'undefined') return;
    links.forEach(([label, to]) => {
      const b = document.createElement('button');
      b.className = 'ibtn jump-video';
      b.textContent = '▶ 影片：' + label;
      b.onclick = () => jumpTo(to, from, h, links.map(x => x[1]));
      bar.appendChild(b);
    });
  };
  const doJumpBack = () => {
    const b = jumpBack;
    if (!b || !tocClick(b.title)) return;
    jumpBack = null;
    const sl = document.querySelector('#slide ' + b.slider);
    if (sl) { sl.value = b.value; sl.dispatchEvent(new Event('input', { bubbles: true })); }
    const z = document.querySelector('#slide .vis-zoom');
    if (b.zoomed && z) z.click();
  };
  const driveVideo = (h, id, title) => {
    const back = title && jumpBack && jumpBack.group.includes(title);
    h.innerHTML = `<div style="width:100%">${back ? `<button class="ibtn jump-back" style="display:block;margin:0 0 12px;font-size:18px;padding:10px 18px">← 回到「${jumpBack.title}」</button>` : ''}<iframe src="https://drive.google.com/file/d/${id}/preview"`
      + ` style="display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:10px;background:#000"`
      + ` allow="autoplay; fullscreen" allowfullscreen></iframe></div>`;
    if (back) h.querySelector('.jump-back').onclick = doJumpBack;
  };
  const VIDEO_ROOT = '解說影片｜開根號記得正負，這就是平方根';
  const VIDEO_USE = '解說影片｜公式怎麼用', VIDEO_MEMO = '解說影片｜如何背公式';

  const FR = (cx, y, num, den, o = {}) => {
    const fs = o.fs || 18, c = o.c || INK, op = o.op === undefined ? 1 : o.op;
    const w = o.w || Math.max(String(num).length, String(den).length) * fs * 0.62;
    return TX(cx, y - 6, num, { anchor: 'middle', fs, c, op }) +
      `<line x1="${cx - w / 2}" y1="${y}" x2="${cx + w / 2}" y2="${y}" stroke="${c}" stroke-width="1.8" opacity="${op}"/>` +
      TX(cx, y + fs + 1, den, { anchor: 'middle', fs, c, op });
  };

  const mapCards = (rows) => svg('0 0 440 250', rows.map(([n, q, a, col], i) => {
    const y = 6 + i * 82;
    return BOX(20, y, 400, 68, { r: 14, fill: '#fff', stroke: col, sw: 2 }) +
      `<circle cx="52" cy="${y + 34}" r="16" fill="${col}" opacity=".14"/>` +
      TX(52, y + 40, n, { anchor: 'middle', fs: 18, c: col }) +
      TX(80, y + 28, q, { fs: 15.5, c: INK }) +
      TX(80, y + 52, a, { fs: 14, c: GREY });
  }).join(''));

  const xterm = (a) => (a === 1 ? 'x' : a === -1 ? '−x' : `${a}x`).replace('-', '−');
  const xnum = (b) => (b >= 0 ? `＋${b}` : `−${-b}`);
  const xcross = (x, y, a1, b1, a2, b2, o = {}) => {
    const k = o.k === undefined ? 1 : o.k;
    const L = x + 34, R = x + 150, T = y + 28, B = y + 96;
    let s = '';
    s += TX(L, T, xterm(a1), { anchor: 'middle', fs: 19, c: INK, op: k });
    s += TX(R, T, xnum(b1), { anchor: 'middle', fs: 19, c: INK, op: k });
    s += TX(L, B, xterm(a2), { anchor: 'middle', fs: 19, c: INK, op: k });
    s += TX(R, B, xnum(b2), { anchor: 'middle', fs: 19, c: INK, op: k });
    s += SV.seg(L + 20, T + 6, R - 24, B - 16, AMB, 2.2);
    s += SV.seg(L + 20, B - 16, R - 24, T + 6, BLU, 2.2);
    if (o.sum !== false) {
      const p = a1 * b2, q = a2 * b1;
      const str = `${xterm(p)} ${q >= 0 ? '＋' : '−'} ${xterm(Math.abs(q))} ＝ ${xterm(p + q)}`;
      s += TX(x + 92, y + 128, str, { anchor: 'middle', fs: 16, c: o.ok === false ? RED : GRN, op: k });
    }
    return s;
  };

  const abcView = (h, list, o = {}) => {
    h.innerHTML = `<div style="width:100%"><div class="fig"></div>
      <div class="ictrl">
        <label>第 <span class="ival av">1</span> 題 / ${list.length}</label>
        <input type="range" class="as" min="0" max="${list.length - 1}" step="1" value="0">
      </div></div>`;
    const draw = () => {
      const i = +h.querySelector('.as').value, it = list[i];
      h.querySelector('.av').textContent = i + 1;
      let s = TX(220, 38, it.e, { anchor: 'middle', fs: 21, c: INK });
      s += TX(220, 66, it.z ? '先移項整理，右邊只留 0 ↓' : '右邊已經是 0 ✓', { anchor: 'middle', fs: 13, c: it.z ? AMB : GRN });
      s += TX(220, 98, it.z || it.e, { anchor: 'middle', fs: 21, c: BLU });
      const cells = [['a', it.a, VIO], ['b', it.b, BLU], ['c', it.c, AMB]];
      if (o.negB) cells.push(['−b', -it.b, GRN]);
      const w = o.negB ? 92 : 112, gap = o.negB ? 12 : 17;
      const x0 = 220 - (cells.length * w + (cells.length - 1) * gap) / 2;
      cells.forEach(([nm, v, col], j) => {
        const x = x0 + j * (w + gap);
        s += BOX(x, 124, w, 80, { r: 12, fill: '#fff', stroke: col, sw: 2 });
        s += TX(x + w / 2, 148, `${nm} ＝`, { anchor: 'middle', fs: 15, c: GREY });
        s += TX(x + w / 2, 188, N(v), { anchor: 'middle', fs: 28, c: col });
      });
      s += TX(220, 238, o.note || '少了哪一項，那一個就是 0；負號要跟著抄', { anchor: 'middle', fs: 14, c: GREY });
      h.querySelector('.fig').innerHTML = svg('0 0 440 252', s);
    };
    h.querySelector('.as').oninput = draw;
    draw();
  };

  const discView = (h, Q) => {
    const mk = '①②③④', y = i => 6 + i * 67;
    SV.stepper(h, `0 0 440 ${Q.length * 67 + 4}`, [
      {
        t: '先自己算', d: () => Q.map(([e], i) =>
          BOX(16, y(i), 408, 59, { r: 12, fill: '#fff', stroke: LINE, sw: 1.8 }) +
          TX(32, y(i) + 25, `${mk[i]}　${e}`, { fs: 17, c: INK })).join('')
      },
      ...Q.map(([, d, n, col], i) => ({
        t: `對第 ${mk[i]} 題`, d: k =>
          TX(60, y(i) + 49, d, { fs: 15.5, c: BLU, op: k }) +
          TX(406, y(i) + 37, n, { anchor: 'end', fs: 18, c: col, op: k })
      }))
    ]);
  };

  const fourCards = (h, t4) => {
    const T = ['① 右邊是 0 嗎？', '② 抄 a、b、c（負號跟著抄）', '③ 算 b² − 4ac，寫有幾個解', '④ 代公式，兩個答案'], COL = [AMB, VIO, BLU, GRN];
    SV.stepper(h, '0 0 440 280', t4.map((tx, i) => ({
      t: T[i], d: k => {
        const y = 8 + i * 60, last = i === 3, hh = last ? 84 : 50;
        return BOX(20, y, 400, hh, { r: 12, fill: '#fff', stroke: COL[i], sw: 2, op: k }) +
          `<circle cx="46" cy="${y + 25}" r="14" fill="${COL[i]}" opacity="${.15 * k}"/>` +
          TX(46, y + 31, String(i + 1), { anchor: 'middle', fs: 16, c: COL[i], op: k }) +
          (last ? TX(104, y + 48, 'x ＝', { anchor: 'end', fs: 19, c: GRN, op: k }) + FR(156, y + 42, tx[0], tx[1], { fs: 19, c: GRN, w: 84 }) +
            TX(212, y + 48, tx[2], { fs: 19, c: GRN, op: k })
            : TX(72, y + 31, tx, { fs: 16, c: INK, op: k }));
      }
    })));
  };

  const CTR = (y, s, fs, c, k) => TX(220, y, s, { anchor: 'middle', fs, c: c || INK, op: k });

  const radStep = (h) => {
    radBars(h);
    const sl = h.querySelector('.steps-r');
    if (sl) sl.addEventListener('input', () => radBars(h));
  };

  const bigStep = (h, vb, steps, opt) => {
    SV.stepper(h, vb, steps.map(st => ({ ...st, t: `<span style="font-size:20px">${st.t}</span>` })), opt);
    const x = h.querySelector('.step-txt');
    if (x && x.style) { x.style.flex = '1 0 100%'; x.style.maxWidth = 'none'; x.style.textAlign = 'center'; }
  };

  const TAGC = { 設: VIO, 列: BLU, 解: AMB, 選: GRN };
  const tagAt = (nm, y, k) => BOX(6, y - 36, 48, 48, { r: 8, stroke: TAGC[nm], sw: 3, op: k }) + TX(30, y - 1, nm, { anchor: 'middle', fs: 30, c: TAGC[nm], op: k });
  const fillSteps = (h, vb, t0, rows, fs, bg = '') => {
    const paint = (n, k) => bg + rows.map((r, j) => {
      const on = j < n, op = j === n - 1 ? k : 1;
      const B = (a) => on ? `<tspan fill="${GRN}" fill-opacity="${op}">${a}</tspan>` : `<tspan fill="${AMB}">□</tspan>`;
      return (r.tag ? tagAt(r.tag, r.y) : '') + TX(r.x === undefined ? (r.tag ? 68 : 24) : r.x, r.y, r.f(B), { fs: r.fs || fs, c: INK });
    }).join('');
    bigStep(h, vb, [{ t: t0, d: () => paint(0, 1) }, ...rows.map((r, j) => ({ t: r.t, d: k => paint(j + 1, k) }))], { acc: false });
  };

  const lineSteps = (h, H, gap, fs, rows) => bigStep(h, `0 0 440 ${H}`, rows.map(([t, s, f], i) => ({
    t, d: k => TX(24, 50 + i * gap, s, { fs: f || fs, c: i === rows.length - 1 ? GRN : INK, op: k })
  })));

  const askSteps = (h, t0, rows) => bigStep(h, `0 0 440 ${rows.length * 98 + 4}`, [
    { t: t0, d: () => rows.map(([q], i) => BOX(6, 6 + i * 98, 428, 90, { r: 16, sw: 3 }) + TX(20, 42 + i * 98, q, { fs: 30 })).join('') },
    ...rows.map(([q, a, col, t], i) => ({ t: t || q, d: k => TX(54, 84 + i * 98, `→ ${a}`, { fs: 32, c: col, op: k }) }))
  ]);

  const pickSteps = (h, t0, rows, ans) => bigStep(h, '0 0 440 340', [
    { t: t0, d: () => rows.map(([v], i) => BOX(6, 6 + i * 122, 428, 112, { r: 16, sw: 3 }) + TX(22, 50 + i * 122, v, { fs: 36, c: BLU })).join('') },
    ...rows.map(([v, a, why, col], i) => ({ t: `${v}：${why}`, d: k => TX(416, 50 + i * 122, a, { anchor: 'end', fs: 36, c: col, op: k }) + TX(22, 100 + i * 122, why, { fs: 30, op: k }) })),
    { t: '寫出答案', d: k => BOX(40, 258, 360, 74, { r: 16, stroke: GRN, sw: 3, op: k }) + CTR(308, ans, 38, GRN, k) }
  ]);

  const fourSteps = (h, rows, ts) => {
    const y = i => 42 + i * 56, at = [['設', 0], ['列', 1], ['解', 2], ['選', 5]];
    bigStep(h, '0 0 440 396', [
      { t: '先自己寫四步', d: () => at.map(([n, i]) => tagAt(n, y(i))).join('') },
      ...rows.map((s, i) => ({ t: ts[i], d: k => TX(68, y(i), s, { fs: 31, c: i === 6 ? GRN : i === 5 ? RED : INK, op: k }) }))
    ]);
  };

  const wallFig = () => BOX(70, 6, 300, 38, { r: 0, fill: LINE, stroke: INK, sw: 2.5 }) + CTR(34, '餐廳的牆', 26) +
    SV.seg(110, 44, 110, 166, INK, 5) + SV.seg(330, 44, 330, 166, INK, 5) + SV.seg(108, 166, 332, 166, INK, 5) +
    TX(92, 116, 'x', { anchor: 'end', fs: 36, c: BLU }) + TX(348, 116, 'x', { fs: 36, c: BLU });

  const discPage = (h, o) => {
    const D = o.from ? 50 : 0;
    bigStep(h, `0 0 440 ${350 + D}`, [
      ...(o.from ? [{ t: '先自己整理：右邊變成 0', d: () => CTR(38, o.from, 34) }] : []),
      { t: o.from ? '展開，全部搬到同一邊' : '先自己寫：a、b、c 是多少？', d: k => CTR(42 + D, o.e, 34, INK, o.from ? k : undefined) },
      {
        t: '抄 a、b、c，負號一起抄', d: k => ['a', 'b', 'c'].map((nm, j) => {
          const col = [VIO, BLU, AMB][j], x = 14 + j * 140;
          return BOX(x, 66 + D, 132, 58, { r: 12, stroke: col, sw: 2.4, op: k }) +
            TX(x + 66, 105 + D, `${nm} ＝ ${N(o.abc[j])}`, { anchor: 'middle', fs: 28, c: col, op: k });
        }).join('')
      },
      { t: '代進 b² − 4ac', d: k => CTR(174 + D, o.sub, 32, INK, k) },
      { t: '算出來', d: k => CTR(226 + D, o.calc, 32, BLU, k) },
      {
        t: '看正負，寫有幾個解', d: k =>
          BOX(30, 256 + D, 380, 76, { r: 16, fill: '#fff', stroke: o.col, sw: 3, op: k }) + CTR(306 + D, o.n, 34, o.col, k)
      }
    ]);
  };

  const S43 = (window.SOLUTIONS || {})['4-3'] || {};
  Object.keys(S43).forEach(t => { if (/^承上，(解 \$[^$]*\$|判斷 \$[^$]*\$ 與 \$[^$]*\$ 哪一個合理)。$/.test(S43[t].q || '')) S43[t].q = ''; });

  window.DECK.push({
    ch: 4,
    title: '一元二次方程式',
    color: C,
    sections: ['4-1 因式分解法解一元二次方程式', '4-2 配方法與一元二次方程式的公式解', '4-3 一元二次方程式的應用'],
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
        title: '解：代進去，等號兩邊一樣大',
        points: [
          '一次方程式 \\(3x+1=7\\)：\\(x=2\\) 代進去，左邊算出 \\(7\\)，和右邊一樣。',
          '所以 \\(x=2\\) 是<span class="k">解</span>——解就是「代進去會成立的數」。',
          '二次方程式也是同一句話，只是解常常<b>不只一個</b>。'
        ],
        formula: { label: '解的意思<span class="pgref">課本 印 156、157</span>', tex: '\\text{代入後　左邊}=\\text{右邊}\\;\\Rightarrow\\;\\text{是解}' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>代入 x ＝ <span class="ival xv">0</span></label>
              <input type="range" class="xs" min="0" max="4" step="1" value="0">
            </div></div>`;
          const draw = () => {
            const k = +h.querySelector('.xs').value, v = 3 * k + 1, ok = v === 7;
            h.querySelector('.xv').textContent = k;
            let s = TX(220, 38, '3x ＋ 1 ＝ 7', { anchor: 'middle', fs: 24, c: INK });
            s += BOX(30, 62, 170, 104, { r: 14, fill: '#fff', stroke: BLU, sw: 2 });
            s += TX(115, 88, '左邊', { anchor: 'middle', fs: 15, c: GREY });
            s += TX(115, 120, `3 × ${k} ＋ 1`, { anchor: 'middle', fs: 19, c: INK });
            s += TX(115, 152, `＝ ${v}`, { anchor: 'middle', fs: 22, c: BLU });
            s += BOX(240, 62, 170, 104, { r: 14, fill: '#fff', stroke: AMB, sw: 2 });
            s += TX(325, 88, '右邊', { anchor: 'middle', fs: 15, c: GREY });
            s += TX(325, 136, '7', { anchor: 'middle', fs: 26, c: AMB });
            s += TX(220, 124, ok ? '＝' : '≠', { anchor: 'middle', fs: 30, c: ok ? GRN : RED });
            s += BOX(60, 184, 320, 44, { r: 12, fill: ok ? 'rgba(5,150,105,.10)' : '#fdeef2', stroke: ok ? GRN : RED, sw: 2 });
            s += TX(220, 212, ok ? `成立：x ＝ ${k} 是解` : `不成立：x ＝ ${k} 不是解`, { anchor: 'middle', fs: 17, c: ok ? GRN : RED });
            h.querySelector('.fig').innerHTML = svg('0 0 440 240', s);
          };
          h.querySelector('.xs').oninput = draw;
          draw();
        },
        caption: '左邊、右邊<b>分開算</b>，最後才比——這個習慣檢驗二次方程式的解時還要用。',
        example: {
          q: '\\(x=3\\) 是 \\(2x-1=5\\) 的解嗎？',
          steps: ['左邊：\\(2\\times3-1=5\\)', '右邊：\\(5\\)，一樣大'],
          ans: '是'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '一元、二次、方程式：三格都打勾才算',
        points: [
          '<b>一元</b>：只有一種未知數；<b>二次</b>：整理後最高是 \\(x^2\\)；<b>方程式</b>：有等號。',
          '能整理成 \\(ax^2+bx+c=0\\)、而且 \\(a\\neq0\\)，就是<span class="k">一元二次方程式</span>。',
          '⚠ 先<b>乘開、移項</b>再判斷：\\(x^2\\) 可能抵消，括號裡也可能藏著 \\(x^2\\)。'
        ],
        formula: { label: '一元二次方程式<span class="pgref">課本 印 156</span>', tex: 'ax^2+bx+c=0\\;(a\\neq0)' },
        visual: (h) => {

          const L = [
            { e: '−3x² ＋ 4 ＝ 2x', z: '整理：−3x² − 2x ＋ 4 ＝ 0', ok: [1, 1, 1], why: ['只有 x', '最高是 x²', '有等號'] },
            { e: 'x² ＝ 6', z: '整理：x² − 6 ＝ 0', ok: [1, 1, 1], why: ['只有 x', '最高是 x²', '有等號'] },
            { e: '3x − 4 ＝ 0', z: '', ok: [1, 0, 1], why: ['只有 x', '最高只有 x', '有等號'] },
            { e: '2x ＋ y² ＝ 3', z: '', ok: [0, null, 1], why: ['有 x 和 y', '—', '有等號'] },
            { e: 'x² ＋ 3x ＋ 2', z: '', ok: [1, 1, 0], why: ['只有 x', '最高是 x²', '沒有等號'] },
            { e: '(x ＋ 1)(x ＋ 2) ＝ 0', z: '乘開：x² ＋ 3x ＋ 2 ＝ 0', ok: [1, 1, 1], why: ['只有 x', '乘開才看到 x²', '有等號'] },
            { e: 'x² ＋ 2x ＝ x² − 5', z: '移項：2x ＋ 5 ＝ 0（x² 抵消了）', ok: [1, 0, 1], why: ['只有 x', 'x² 消掉了', '有等號'] }
          ];
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>第 <span class="ival ev">1</span> 個 / ${L.length}</label>
              <input type="range" class="es" min="0" max="${L.length - 1}" step="1" value="0">
            </div></div>`;
          const draw = () => {
            const i = +h.querySelector('.es').value, it = L[i];
            h.querySelector('.ev').textContent = i + 1;
            let s = TX(220, 40, it.e, { anchor: 'middle', fs: 22, c: INK });
            if (it.z) s += TX(220, 70, it.z, { anchor: 'middle', fs: 14.5, c: BLU });
            ['一元', '二次', '方程式'].forEach((nm, j) => {
              const x = 24 + j * 140, v = it.ok[j];
              const col = v === 1 ? GRN : v === 0 ? RED : GREY;
              s += BOX(x, 88, 112, 76, { r: 12, fill: '#fff', stroke: col, sw: 2 });
              s += TX(x + 56, 112, nm, { anchor: 'middle', fs: 15, c: INK });
              s += TX(x + 56, 150, v === 1 ? '✓' : v === 0 ? '✗' : '－', { anchor: 'middle', fs: 28, c: col });
              s += TX(x + 56, 184, it.why[j], { anchor: 'middle', fs: 12.5, c: GREY });
            });
            const yes = it.ok.every(v => v === 1);
            s += BOX(60, 200, 320, 42, { r: 12, fill: yes ? 'rgba(5,150,105,.10)' : '#fdeef2', stroke: yes ? GRN : RED, sw: 2 });
            s += TX(220, 227, yes ? '三格都過：是一元二次方程式' : '少一格：不是一元二次方程式', { anchor: 'middle', fs: 16, c: yes ? GRN : RED });
            h.querySelector('.fig').innerHTML = svg('0 0 440 252', s);
          };
          h.querySelector('.es').oninput = draw;
          draw();
        },
        caption: '最後一個最容易看走眼：兩邊的 \\(x^2\\) 一移項就抵消，只剩一次。',
        example: {
          q: '\\(x(x+6)=55\\) 是一元二次方程式嗎？',
          steps: ['乘開：\\(x^2+6x=55\\)', '移項：\\(x^2+6x-55=0\\)，最高是 \\(x^2\\)'],
          ans: '是'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '先整理成「＝0」，再讀 a、b、c',
        points: [
          '把所有項搬到左邊，右邊只留 \\(0\\)，照 \\(x^2\\)、\\(x\\)、數字排好。',
          '\\(x^2\\) 前面的數是 \\(a\\)、\\(x\\) 前面的是 \\(b\\)、單獨的數是 \\(c\\)——<b>連負號一起抄</b>。',
          '少了哪一項，那一個就是 \\(0\\)：\\(2x^2-10x=0\\) 的 \\(c=0\\)。'
        ],
        formula: { label: 'a、b、c 是誰<span class="pgref">課本 印 156</span>', tex: 'x^2+6x-55=0' },
        visual: (h) => abcView(h, [
          { e: 'x² ＋ 6x ＝ 55', z: 'x² ＋ 6x − 55 ＝ 0', a: 1, b: 6, c: -55 },
          { e: '−3x² ＋ 4 ＝ 2x', z: '−3x² − 2x ＋ 4 ＝ 0', a: -3, b: -2, c: 4 },
          { e: 'x² ＝ 6', z: 'x² − 6 ＝ 0', a: 1, b: 0, c: -6 },
          { e: '2x² − 10x ＝ 0', z: null, a: 2, b: -10, c: 0 },
          { e: '5x² ＝ 7 − x', z: '5x² ＋ x − 7 ＝ 0', a: 5, b: 1, c: -7 }
        ]),
        caption: '4-2 的公式解，第一步就是抄 \\(a\\)、\\(b\\)、\\(c\\)——現在先練熟。',
        example: {
          q: '\\(3x^2=5x\\) 的 \\(a\\)、\\(b\\)、\\(c\\)？',
          steps: ['移項：\\(3x^2-5x=0\\)', '沒有常數項'],
          ans: '\\(a=3,\\ b=-5,\\ c=0\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜是不是一元二次方程式',
        points: [
          '先乘開、移項，再看三格。',
          '\\(3^2\\) 是數字 \\(9\\)，不是 \\(x^2\\)。',
          '兩邊都有 \\(x^2\\) 時，移過去看看會不會抵消。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 156</span>', tex: 'ax^2+bx+c=0\\;(a\\neq0)' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 156', BLU, '是一元二次方程式打 ○，不是打 ✕',
              pItem('印3 ①', 'x-3^2=0') +
              pItem('印3 ②', 'x+5y=10') +
              pItem('印3 ③', 'x^2-3x=-2x-x^2') +
              pItem('印3 ④', '2x^2+3x-4=0')), '4-1');
        },
        caption: '第 ③ 題兩邊都有 \\(x^2\\)，但移過去是<b>相加</b>，不會抵消。'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '從情境列式：課本開頭的巴比倫田地',
        points: [
          '長方形田地面積 \\(55\\)，長邊比短邊多 \\(6\\)。',
          '設短邊 \\(x\\)，長邊就是 \\(x+6\\)；面積＝長×寬：\\(x(x+6)=55\\)。',
          '列出來就是一元二次方程式；<b>怎麼解，後面再學</b>。'
        ],
        formula: { label: '從情境列方程式<span class="pgref">課本 印 156</span>', tex: 'x(x+6)=55' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>短邊 x ＝ <span class="ival xv">3</span></label>
              <input type="range" class="xs" min="1" max="8" step="1" value="3">
            </div></div>`;
          const draw = () => {
            const k = +h.querySelector('.xs').value, u = 22, A = k * (k + 6), ok = A === 55;
            h.querySelector('.xv').textContent = k;
            const w = (k + 6) * u, hh = k * u, x0 = 220 - w / 2, y0 = 34;
            let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${hh}" fill="${ok ? GRN : AMB}" opacity=".16" stroke="${ok ? GRN : AMB}" stroke-width="2.2"/>`;
            s += TX(220, y0 - 8, `長邊 x ＋ 6 ＝ ${k + 6}`, { anchor: 'middle', fs: 14, c: AMB });
            s += TX(x0 - 8, y0 + hh / 2 + 5, `x ＝ ${k}`, { anchor: 'end', fs: 14, c: BLU });
            s += TX(220, 236, `面積 ＝ x(x ＋ 6) ＝ ${k} × ${k + 6} ＝ ${A}`, { anchor: 'middle', fs: 18, c: INK });
            s += TX(220, 266, ok ? '剛好 55！' : A < 55 ? '比 55 小' : '比 55 大', { anchor: 'middle', fs: 17, c: ok ? GRN : GREY });
            h.querySelector('.fig').innerHTML = svg('0 0 440 280', s);
          };
          h.querySelector('.xs').oninput = draw;
          draw();
        },
        caption: '拉到 \\(x=5\\) 時面積剛好 \\(55\\)。用試的找得到，但這一節要學<b>不靠猜</b>的方法。',
        example: {
          q: '兩個連續整數相乘是 \\(20\\)，設小的是 \\(x\\)，列出方程式。',
          steps: ['大的是 \\(x+1\\)', '相乘：\\(x(x+1)=20\\)'],
          ans: '\\(x(x+1)=20\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '代入時先平方，再乘前面的數',
        points: [
          '\\(3x^2\\) 的意思是 \\(3\\times x\\times x\\)，平方只管 \\(x\\)。',
          '\\(x=2\\)：\\(3x^2=3\\times2\\times2=12\\)，<b>不是</b> \\((3\\times2)^2=36\\)。',
          '負數代進去要加括號：\\(x=-1\\) 時 \\(x^2=(-1)^2=1\\)。'
        ],
        formula: { label: '代入求值<span class="pgref">課本 印 157</span>', tex: '3x^2=3\\times x\\times x' },
        visual: (h) => {
          h.innerHTML = xoRows([
            { tag: '先乘再平方', bad: '\\(x=2\\)：\\(3x^2=(3\\times2)^2=36\\)', good: '\\(3x^2=3\\times2\\times2=12\\)' },
            { tag: '負號被平方吃掉', bad: '\\(x=3\\)：\\(-x^2=(-3)^2=9\\)', good: '\\(-x^2=-(3\\times3)=-9\\)' },
            { tag: '負數沒加括號', bad: '\\(x=-1\\)：\\(x^2-5x\\)<br>算成 \\(-1-5=-6\\)', good: '\\((-1)^2-5\\times(-1)\\)<br>\\(=1+5=6\\)' }
          ]);
          MJ(h);
        },
        caption: '第一種錯最常見：\\(36\\) 和 \\(12\\) 差很多，代錯了，是不是解就整個判反。',
        example: {
          q: '\\(x=-2\\) 時，\\(2x^2\\) 是多少？',
          steps: ['\\(2\\times(-2)\\times(-2)\\)'],
          ans: '\\(8\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '檢驗解：左邊、右邊分開算',
        points: [
          '把數代進去，<b>左邊算一欄、右邊算一欄</b>，最後才畫等號或打叉。',
          '\\(x^2-5x+4=0\\)：\\(x=1\\) 和 \\(x=4\\) 都讓左邊變 \\(0\\)，兩個都是解。',
          '一個一個代雖然找得到，但<b>太慢</b>，還可能漏掉。'
        ],
        formula: { label: '檢驗解<span class="pgref">課本 印 157</span>', tex: 'x^2-5x+4=0' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>代入 x ＝ <span class="ival xv">0</span></label>
              <input type="range" class="xs" min="0" max="5" step="1" value="0">
            </div></div>`;
          const f = (t) => t * t - 5 * t + 4;
          const draw = () => {
            const k = +h.querySelector('.xs').value, v = f(k), ok = v === 0;
            h.querySelector('.xv').textContent = k;
            let s = TX(220, 34, 'x² − 5x ＋ 4 ＝ 0', { anchor: 'middle', fs: 22, c: INK });
            s += BOX(24, 52, 210, 104, { r: 14, fill: '#fff', stroke: BLU, sw: 2 });
            s += TX(129, 76, '左邊', { anchor: 'middle', fs: 15, c: GREY });
            s += TX(129, 108, `${k}² − 5 × ${k} ＋ 4`, { anchor: 'middle', fs: 17, c: INK });
            s += TX(129, 140, `＝ ${N(v)}`, { anchor: 'middle', fs: 21, c: BLU });
            s += BOX(272, 52, 144, 104, { r: 14, fill: '#fff', stroke: AMB, sw: 2 });
            s += TX(344, 76, '右邊', { anchor: 'middle', fs: 15, c: GREY });
            s += TX(344, 124, '0', { anchor: 'middle', fs: 26, c: AMB });
            s += TX(253, 114, ok ? '＝' : '≠', { anchor: 'middle', fs: 28, c: ok ? GRN : RED });
            s += TX(220, 186, ok ? `成立：x ＝ ${k} 是解` : `不成立：x ＝ ${k} 不是解`, { anchor: 'middle', fs: 17, c: ok ? GRN : RED });
            s += TX(24, 232, '試過的：', { fs: 14, c: GREY });
            for (let t = 0; t <= k; t++) {
              const good = f(t) === 0, cx = 110 + t * 56;
              s += `<circle cx="${cx}" cy="227" r="15" fill="${good ? GRN : '#eef1f6'}" opacity="${good ? .9 : 1}"/>`;
              s += TX(cx, 233, `${t}`, { anchor: 'middle', fs: 15, c: good ? '#fff' : GREY });
            }
            h.querySelector('.fig').innerHTML = svg('0 0 440 256', s);
          };
          h.querySelector('.xs').oninput = draw;
          draw();
        },
        caption: '課本的隨堂還藏了一個 \\(x=\\frac12\\)——用整數一個一個試，永遠試不到它。',
        example: {
          q: '\\(x=2\\) 是 \\(x^2-5x+6=0\\) 的解嗎？',
          steps: ['左邊：\\(4-10+6=0\\)', '右邊：\\(0\\)，一樣'],
          ans: '是'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜哪些是解',
        points: [
          '左右兩欄分開算。',
          '\\(2x^2\\) 是 \\(2\\times x\\times x\\)：先平方，再乘 \\(2\\)。',
          '分數也照樣代：\\(\\left(\\frac12\\right)^2=\\frac14\\)。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 157</span>', tex: '2x^2-5x+2=0' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 157', BLU, '下列各數，哪些是 \\(2x^2-5x+2=0\\) 的解？',
              pText('印4', '\\(x=0\\)、\\(x=1\\)、\\(x=2\\)、\\(x=\\frac12\\)，逐一代入檢驗。', '\\(x=2\\)、\\(x=\\frac12\\)')), '4-1');
        },
        caption: '\\(x=\\frac12\\) 那一格最容易算錯：\\(2\\times\\frac14=\\frac12\\)，再減 \\(\\frac52\\)、加 \\(2\\)。'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '相乘等於 0：至少有一個是 0',
        points: [
          '兩個數相乘是 \\(0\\)，<b>至少有一個是 \\(0\\)</b>。',
          '\\((x-1)(x-2)=0\\)：不是 \\(x-1=0\\)，就是 \\(x-2=0\\)。',
          '所以 \\(x=1\\) 或 \\(x=2\\)——拆成<b>兩個一次方程式</b>就解完了。'
        ],
        formula: { label: '相乘是 0<span class="pgref">課本 印 158</span>', tex: 'A\\times B=0\\;\\Rightarrow\\;A=0\\;\\text{或}\\;B=0' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>x ＝ <span class="ival xv">−1</span></label>
              <input type="range" class="xs" min="-1" max="4" step="1" value="-1">
            </div></div>`;
          const draw = () => {
            const k = +h.querySelector('.xs').value, A = k - 1, B = k - 2, P = A * B;
            h.querySelector('.xv').textContent = N(k);
            let s = TX(220, 34, '(x − 1)(x − 2) ＝ 0', { anchor: 'middle', fs: 22, c: INK });
            const cell = (x, nm, v, hi) =>
              BOX(x, 56, 110, 76, { r: 12, fill: hi ? 'rgba(5,150,105,.12)' : '#fff', stroke: hi ? GRN : LINE, sw: 2 }) +
              TX(x + 55, 78, nm, { anchor: 'middle', fs: 14, c: GREY }) +
              TX(x + 55, 116, N(v), { anchor: 'middle', fs: 24, c: hi ? GRN : INK });
            s += cell(24, 'x − 1', A, A === 0) + TX(150, 102, '×', { anchor: 'middle', fs: 24, c: GREY });
            s += cell(166, 'x − 2', B, B === 0) + TX(292, 102, '＝', { anchor: 'middle', fs: 24, c: GREY });
            s += cell(306, '相乘', P, P === 0);
            s += TX(220, 168, P === 0 ? `相乘是 0，因為 ${A === 0 ? 'x − 1' : 'x − 2'} 是 0` : '兩個都不是 0，相乘就不是 0',
              { anchor: 'middle', fs: 16, c: P === 0 ? GRN : RED });
            s += TX(24, 222, '試過的：', { fs: 14, c: GREY });
            for (let t = -1; t <= k; t++) {
              const good = (t - 1) * (t - 2) === 0, cx = 120 + (t + 1) * 52;
              s += `<circle cx="${cx}" cy="217" r="15" fill="${good ? GRN : '#eef1f6'}"/>`;
              s += TX(cx, 223, N(t), { anchor: 'middle', fs: 14, c: good ? '#fff' : GREY });
            }
            h.querySelector('.fig').innerHTML = svg('0 0 440 246', s);
          };
          h.querySelector('.xs').oninput = draw;
          draw();
        },
        caption: '\\(3\\times0\\)、\\(0\\times5\\)、\\(0\\times0\\) 都是 \\(0\\)；兩個都不是 \\(0\\)，乘出來就不會是 \\(0\\)。',
        example: {
          q: '\\((x-3)(x+6)=0\\)',
          steps: ['\\(x-3=0\\) 或 \\(x+6=0\\)'],
          ans: '\\(x=3\\) 和 \\(x=-6\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜相乘等於 0',
        points: [
          '每一個括號各自等於 \\(0\\)。',
          '單獨一個 \\(x\\) 也是一塊：\\(x=0\\) 也是解。',
          '寫完代回去檢查一次。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 158</span>', tex: 'A\\times B=0\\;\\Rightarrow\\;A=0\\;\\text{或}\\;B=0' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 158', BLU, '解下列各一元二次方程式',
              pItem('印5 ①', 'x(x-3)=0') +
              pItem('印5 ②', '(x+5)(x-4)=0')), '4-1');
        },
        caption: '第 ① 題最常漏掉 \\(x=0\\)——前面那個 \\(x\\) 自己就是一塊。'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '相乘是 6，不能說各自是 6',
        points: [
          '只有「相乘是 \\(0\\)」才能拆成兩句；\\(2\\times3\\)、\\(1\\times6\\)、\\((-2)\\times(-3)\\) 都是 \\(6\\)。',
          '右邊不是 \\(0\\)：先<b>乘開、移項</b>，讓右邊變成 \\(0\\)，再分解。',
          '不確定時就<b>代回去</b>：\\(x=7\\) 代入 \\((x-1)(x-2)\\) 得 \\(30\\)，不是 \\(6\\)。'
        ],
        formula: { label: '先讓右邊變成 0<span class="pgref">課本 印 163 例 5</span>', tex: '(x-1)(x-2)=6\\;\\Rightarrow\\;x^2-3x-4=0' },
        visual: (h) => {

          SV.stepper(h, '0 0 440 250', [
            {
              t: '✗ 錯的想法：兩個括號各自等於 6', d: k =>
                TX(116, 28, '✗ 各自等於 6？', { anchor: 'middle', fs: 16, c: RED }) +
                TX(116, 64, 'x − 1 ＝ 6 → x ＝ 7', { anchor: 'middle', fs: 15.5, c: RED, op: k }) +
                TX(116, 94, 'x − 2 ＝ 6 → x ＝ 8', { anchor: 'middle', fs: 15.5, c: RED, op: k })
            },
            {
              t: '代回去檢查：兩個都不成立', d: k =>
                TX(116, 140, 'x ＝ 7：6 × 5 ＝ 30', { anchor: 'middle', fs: 15, c: INK, op: k }) +
                TX(116, 164, '≠ 6　✗', { anchor: 'middle', fs: 15, c: RED, op: k }) +
                TX(116, 202, 'x ＝ 8：7 × 6 ＝ 42', { anchor: 'middle', fs: 15, c: INK, op: k }) +
                TX(116, 226, '≠ 6　✗', { anchor: 'middle', fs: 15, c: RED, op: k })
            },
            {
              t: '✓ 先乘開、移項，讓右邊變成 0', d: k =>
                SV.seg(222, 12, 222, 238, LINE, 1.6) +
                TX(330, 28, '✓ 先讓右邊變 0', { anchor: 'middle', fs: 16, c: GRN }) +
                TX(330, 64, 'x² − 3x ＋ 2 ＝ 6', { anchor: 'middle', fs: 15.5, c: INK, op: k }) +
                TX(330, 94, 'x² − 3x − 4 ＝ 0', { anchor: 'middle', fs: 15.5, c: INK, op: k }) +
                TX(330, 124, '(x − 4)(x ＋ 1) ＝ 0', { anchor: 'middle', fs: 15.5, c: BLU, op: k })
            },
            {
              t: '再用「相乘是 0」，代回去驗證', d: k =>
                TX(330, 164, 'x ＝ 4 或 x ＝ −1', { anchor: 'middle', fs: 17, c: GRN, op: k }) +
                TX(330, 202, 'x ＝ 4：3 × 2 ＝ 6 ✓', { anchor: 'middle', fs: 14.5, c: INK, op: k }) +
                TX(330, 226, 'x ＝ −1：(−2) × (−3) ＝ 6 ✓', { anchor: 'middle', fs: 14.5, c: INK, op: k })
            }
          ]);
        },
        caption: '這是最常見的錯法：看起來很像，但 \\(6\\) 有很多種拆法，只有 \\(0\\) 才有「至少一個是 0」這件事。',
        example: {
          q: '\\(x(x-3)=10\\)，可以寫 \\(x=10\\) 或 \\(x-3=10\\) 嗎？',
          steps: ['不行，右邊不是 \\(0\\)', '\\(x^2-3x-10=0\\Rightarrow(x-5)(x+2)=0\\)'],
          ans: '\\(x=5\\) 和 \\(x=-2\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '提公因式：先提，再讓每一塊等於 0',
        points: [
          '每一項都有 \\(x\\)，先提出來：\\(x^2-7x=x(x-7)\\)。',
          '\\(x=0\\) <b>也是解</b>——前面那個 \\(x\\) 自己就是一塊。',
          '整個括號也能提：\\(x(x+3)-5(x+3)=(x+3)(x-5)\\)。'
        ],
        formula: { label: '利用提公因式法<span class="pgref">課本 印 159 例 1</span>', tex: 'x^2-7x=0\\;\\Rightarrow\\;x(x-7)=0' },
        visual: (h) => {
          SV.stepper(h, '0 0 440 246', [
            {
              t: '① 每一項都有 x：提出來', d: k =>
                TX(110, 32, '① x² − 7x ＝ 0', { anchor: 'middle', fs: 17, c: INK }) +
                TX(110, 68, 'x(x − 7) ＝ 0', { anchor: 'middle', fs: 17, c: BLU, op: k })
            },
            {
              t: '每一塊各自等於 0', d: k =>
                TX(110, 104, 'x ＝ 0 或 x − 7 ＝ 0', { anchor: 'middle', fs: 15, c: INK, op: k }) +
                TX(110, 140, 'x ＝ 0 或 x ＝ 7', { anchor: 'middle', fs: 17, c: GRN, op: k })
            },
            {
              t: '② 整個括號 (x ＋ 3) 是公因式', d: k =>
                SV.seg(220, 12, 220, 156, LINE, 1.6) +
                TX(330, 32, '② x(x ＋ 3) − 5(x ＋ 3) ＝ 0', { anchor: 'middle', fs: 14, c: INK }) +
                TX(330, 68, '(x ＋ 3)(x − 5) ＝ 0', { anchor: 'middle', fs: 17, c: BLU, op: k })
            },
            {
              t: '每一塊各自等於 0', d: k =>
                TX(330, 104, 'x ＋ 3 ＝ 0 或 x − 5 ＝ 0', { anchor: 'middle', fs: 14, c: INK, op: k }) +
                TX(330, 140, 'x ＝ −3 或 x ＝ 5', { anchor: 'middle', fs: 17, c: GRN, op: k })
            },
            {
              t: '最常漏掉的那一個', d: k =>
                BOX(40, 176, 360, 50, { r: 12, fill: 'rgba(217,119,6,.10)', stroke: AMB, sw: 2, op: k }) +
                TX(220, 207, '⚠ x ＝ 0 也是解：前面那個 x 自己就是一塊', { anchor: 'middle', fs: 15.5, c: AMB, op: k })
            }
          ]);
        },
        caption: '答案兩個都要寫：課本寫成「方程式的解為 0 和 7」。',
        example: {
          q: '\\(x^2+4x=0\\)',
          steps: ['\\(x(x+4)=0\\)', '\\(x=0\\) 或 \\(x+4=0\\)'],
          ans: '\\(x=0\\) 和 \\(x=-4\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '兩邊有一樣的括號，不能約掉',
        points: [
          '\\(x(x+3)=5(x+3)\\) 兩邊同除以 \\((x+3)\\)，只剩 \\(x=5\\)——<b>少了一個解</b>。',
          '因為 \\(x+3\\) 可能是 \\(0\\)，而<b>不能除以 0</b>。',
          '正確做法：<b>移項、提公因式</b>，兩個解都留得住。'
        ],
        formula: { label: '迷思診療<span class="pgref">課本 印 159</span>', tex: 'x(x+3)-5(x+3)=0\\;\\Rightarrow\\;(x+3)(x-5)=0' },
        visual: (h) => {
          h.innerHTML = xoRows([
            { tag: '兩邊同除括號', bad: '\\(x(x+3)=5(x+3)\\)<br>同除 \\((x+3)\\)：\\(x=5\\)', good: '移項：\\((x+3)(x-5)=0\\)<br>\\(x=-3\\) 或 \\(x=5\\)' },
            { tag: '兩邊同除 x', bad: '\\(x^2=3x\\)<br>同除 \\(x\\)：\\(x=3\\)', good: '\\(x^2-3x=0\\Rightarrow x(x-3)=0\\)<br>\\(x=0\\) 或 \\(x=3\\)' }
          ]);
          MJ(h);
        },
        caption: '檢查：\\(x=-3\\) 代回 \\(x(x+3)\\) 和 \\(5(x+3)\\)，兩邊都是 \\(0\\)，真的是解。',
        example: {
          q: '\\(x^2=6x\\)，可以兩邊同除 \\(x\\) 嗎？',
          steps: ['不行，\\(x\\) 可能是 \\(0\\)', '\\(x^2-6x=0\\Rightarrow x(x-6)=0\\)'],
          ans: '\\(x=0\\) 和 \\(x=6\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜提公因式法',
        points: [
          '先找每一項都有的那一塊。',
          '數字也要提：\\(2x^2+6x=2x(x+3)\\)。',
          '整個括號 \\((2x-5)\\) 可以當成一塊提出來。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 159 例 1</span>', tex: 'x^2-7x=0\\;\\Rightarrow\\;x(x-7)=0' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 159', BLU, '解下列各一元二次方程式',
              pItem('印6 ①', '2x^2+6x=0') +
              pItem('印6 ②', '(2x-5)x+8(2x-5)=0')), '4-1');
        },
        caption: '第 ① 題提出 \\(2x\\) 之後，\\(2x=0\\) 一樣得到 \\(x=0\\)。'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '平方差：兩個括號一加一減',
        points: [
          '\\(x^2-25=x^2-5^2=(x+5)(x-5)\\)，再讓每一塊等於 \\(0\\)。',
          '答案一正一負：\\(x=-5\\) 或 \\(x=5\\)，可以合寫成 \\(x=\\pm5\\)。',
          '前面有公因數先提：\\(8x^2-50=2(4x^2-25)\\)。'
        ],
        formula: { label: '利用平方差公式<span class="pgref">課本 印 160 例 2</span>', tex: 'x^2-25=0\\;\\Rightarrow\\;(x+5)(x-5)=0' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>x² − <span class="ival nv">25</span> ＝ 0</label>
              <input type="range" class="ns" min="1" max="9" step="1" value="5">
            </div></div>`;
          const draw = () => {
            const n = +h.querySelector('.ns').value;
            h.querySelector('.nv').textContent = n * n;
            let s = TX(220, 36, `x² − ${n * n} ＝ 0`, { anchor: 'middle', fs: 23, c: INK });
            s += TX(220, 68, `x² − ${n}² ＝ 0`, { anchor: 'middle', fs: 16, c: GREY });
            s += TX(220, 102, `(x ＋ ${n})(x − ${n}) ＝ 0`, { anchor: 'middle', fs: 21, c: BLU });
            s += TX(220, 136, `x ＝ −${n} 或 x ＝ ${n}`, { anchor: 'middle', fs: 21, c: GRN });
            const X = (t) => 220 + t * 18, Y = 196;
            s += SV.seg(40, Y, 400, Y, INK, 2);
            for (let t = -10; t <= 10; t++) {
              s += SV.seg(X(t), Y - (t % 5 ? 4 : 7), X(t), Y + (t % 5 ? 4 : 7), INK, 1.4);
              if (t % 5 === 0) s += TX(X(t), Y + 24, N(t), { anchor: 'middle', fs: 12.5, c: GREY });
            }
            s += `<path d="M${X(-n)},${Y - 14} Q${X(-n / 2)},${Y - 40} ${X(0)},${Y - 14}" fill="none" stroke="${AMB}" stroke-width="1.8"/>`;
            s += `<path d="M${X(0)},${Y - 14} Q${X(n / 2)},${Y - 40} ${X(n)},${Y - 14}" fill="none" stroke="${AMB}" stroke-width="1.8"/>`;
            s += TX(220, Y - 44, '一樣遠', { anchor: 'middle', fs: 13, c: AMB });
            s += `<circle cx="${X(-n)}" cy="${Y}" r="7" fill="${GRN}"/><circle cx="${X(n)}" cy="${Y}" r="7" fill="${GRN}"/>`;
            h.querySelector('.fig').innerHTML = svg('0 0 440 236', s);
          };
          h.querySelector('.ns').oninput = draw;
          draw();
        },
        caption: '兩個答案在數線上對稱——離 \\(0\\) 一樣遠，一個在左、一個在右。',
        example: {
          q: '\\(8x^2-50=0\\)',
          steps: ['\\(2(4x^2-25)=0\\)', '\\((2x+5)(2x-5)=0\\)'],
          ans: '\\(x=-\\frac52\\) 和 \\(x=\\frac52\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜平方差',
        points: [
          '看到兩項相減、各自是平方，就用平方差。',
          '\\(9x^2=(3x)^2\\)，\\(16=4^2\\)。',
          '答案有分數也沒關係。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 160 例 2</span>', tex: 'a^2-b^2=(a+b)(a-b)' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 160', BLU, '解下列各一元二次方程式',
              pItem('印7 ①', 'x^2-9=0') +
              pItem('印7 ②', '9x^2-16=0')), '4-1');
        },
        caption: '第 ② 題：\\(3x+4=0\\) 解出來是 \\(x=-\\frac43\\)，不是 \\(-\\frac34\\)。'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '完全平方：兩個括號一樣，答案寫一個',
        points: [
          '\\(x^2+8x+16=(x+4)^2\\)，兩個括號都是 \\(x+4\\)。',
          '\\(x+4=0\\) 兩次，答案都是 \\(x=-4\\)——<b>寫一個就好</b>。',
          '課本把它記成 \\(x=-4\\)（重根），意思就是兩個解一樣。'
        ],
        formula: { label: '利用平方公式<span class="pgref">課本 印 161 例 3</span>', tex: 'x^2+8x+16=0\\;\\Rightarrow\\;(x+4)^2=0' },
        visual: (h) => {
          SV.stepper(h, '0 0 440 246', [
            {
              t: '頭尾都是平方', d: k =>
                TX(220, 40, 'x² ＋ 8x ＋ 16 ＝ 0', { anchor: 'middle', fs: 22, c: INK }) +
                TX(220, 72, 'x² 是 x 的平方，16 是 4 的平方', { anchor: 'middle', fs: 14.5, c: GREY, op: k })
            },
            {
              t: '中間驗 2ab', d: k =>
                TX(220, 108, '2 × x × 4 ＝ 8x　✓', { anchor: 'middle', fs: 17, c: BLU, op: k })
            },
            {
              t: '寫成平方', d: k =>
                TX(220, 148, '(x ＋ 4)² ＝ 0　→　(x ＋ 4)(x ＋ 4) ＝ 0', { anchor: 'middle', fs: 17, c: INK, op: k })
            },
            {
              t: '兩個括號一樣：答案寫一個', d: k =>
                BOX(70, 170, 300, 62, { r: 12, fill: 'rgba(5,150,105,.10)', stroke: GRN, sw: 2, op: k }) +
                TX(220, 198, 'x ＋ 4 ＝ 0　→　x ＝ −4', { anchor: 'middle', fs: 19, c: GRN, op: k }) +
                TX(220, 222, '兩個解一樣（課本寫「重根」）', { anchor: 'middle', fs: 13, c: GREY, op: k })
            }
          ]);
        },
        caption: '\\((x+4)^2=0\\) 寫成「無解」是錯的：\\(x=-4\\) 代回去，左邊真的是 \\(0\\)。',
        example: {
          q: '\\(4x^2-20x+25=0\\)',
          steps: ['\\((2x)^2-2\\cdot2x\\cdot5+5^2=0\\)', '\\((2x-5)^2=0\\)'],
          ans: '\\(x=\\frac52\\)（重根）'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜完全平方',
        points: [
          '頭尾是平方，中間驗 \\(2ab\\)。',
          '\\(49=7^2\\)、\\(14x=2\\times x\\times7\\)。',
          '兩個括號一樣，答案寫一個。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 161 例 3</span>', tex: '(a\\pm b)^2=a^2\\pm2ab+b^2' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 161', BLU, '解下列各一元二次方程式',
              pItem('印8 ①', 'x^2-14x+49=0') +
              pItem('印8 ②', '9x^2+48x+64=0')), '4-1');
        },
        caption: '第 ② 題：\\(9x^2=(3x)^2\\)、\\(64=8^2\\)、\\(2\\times3x\\times8=48x\\)。'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '十字交乘：先把右邊變 0，再拆',
        points: [
          '\\(x^2-2x-15=0\\)：找相乘 \\(-15\\)、相加 \\(-2\\) 的兩個數 → \\(3\\) 和 \\(-5\\)。',
          '\\((x+3)(x-5)=0\\)，所以 \\(x=-3\\) 或 \\(x=5\\)。',
          '⚠ \\(5x^2+7x=6\\) 右邊不是 \\(0\\)：<b>先移項</b>成 \\(5x^2+7x-6=0\\)。'
        ],
        formula: { label: '利用十字交乘法<span class="pgref">課本 印 162 例 4</span>', tex: 'x^2-2x-15=0\\;\\Rightarrow\\;(x+3)(x-5)=0' },
        visual: (h) => {
          SV.stepper(h, '0 0 440 280', [
            {
              t: '右邊已經是 0，可以拆', d: k =>
                TX(220, 34, 'x² − 2x − 15 ＝ 0', { anchor: 'middle', fs: 22, c: INK })
            },
            {
              t: '十字交乘：斜著乘再相加，要等於 −2x', d: k => xcross(128, 42, 1, 3, 1, -5, { k })
            },
            {
              t: '橫著讀，就是兩個括號', d: k =>
                TX(220, 212, '(x ＋ 3)(x − 5) ＝ 0', { anchor: 'middle', fs: 20, c: BLU, op: k })
            },
            {
              t: '每一塊等於 0', d: k =>
                TX(220, 252, 'x ＝ −3 或 x ＝ 5', { anchor: 'middle', fs: 20, c: GRN, op: k })
            }
          ]);
        },
        caption: '分解的部分跟 3-2 一模一樣；多出來的只有最後一步：<b>每個括號等於 0</b>。',
        example: {
          q: '\\(5x^2+7x=6\\)',
          steps: ['移項：\\(5x^2+7x-6=0\\)', '\\((5x-3)(x+2)=0\\)'],
          ans: '\\(x=\\frac35\\) 和 \\(x=-2\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜十字交乘法',
        points: [
          '兩題右邊都不是 \\(0\\)，第一步都是移項。',
          '移項要變號：\\(-4x\\) 搬到左邊變 \\(+4x\\)。',
          '第 ② 題的二次項係數是 \\(4\\)，左欄也要拆。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 162 例 4</span>', tex: 'x^2-2x-15=0\\;\\Rightarrow\\;(x+3)(x-5)=0' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 162', BLU, '解下列各一元二次方程式',
              pItem('印9 ①', 'x^2=-4x+12') +
              pItem('印9 ②', '4x^2+3=8x')), '4-1');
        },
        caption: '第 ② 題移項後是 \\(4x^2-8x+3=0\\)：\\(4=2\\times2\\)、\\(3=1\\times3\\)，試試看。'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '選招：右邊是 0 嗎？再挑工具',
        points: [
          '① 右邊是 \\(0\\) 嗎？不是就先乘開、移項。',
          '② 每一項都有共同的東西 → 提公因式；兩項相減、都是平方 → 平方差。',
          '③ 三項、頭尾是平方 → 平方公式；都不是 → 十字交乘。'
        ],
        formula: { label: '選法流程<span class="pgref">課本 印 167 重點整理</span>', tex: '\\text{右邊}=0\\;\\to\\;\\text{提}\\;\\to\\;\\text{公式}\\;\\to\\;\\text{十字}' },
        visual: (h) => {
          const L = [
            { e: 'x² − 3x ＝ 0', r: '每一項都有 x', b: [0, 1, 0, 0], s: 'x(x − 3) ＝ 0 → x ＝ 0 或 3' },
            { e: 'x² − 25 ＝ 0', r: '兩項相減，都是平方', b: [0, 0, 1, 0], s: '(x ＋ 5)(x − 5) ＝ 0 → x ＝ ±5' },
            { e: 'x² ＋ 6x ＋ 9 ＝ 0', r: '頭尾是平方，中間 2 × x × 3 ＝ 6x', b: [0, 0, 1, 0], s: '(x ＋ 3)² ＝ 0 → x ＝ −3' },
            { e: 'x² − 5x ＋ 6 ＝ 0', r: '三項，套不上公式', b: [0, 0, 0, 1], s: '(x − 2)(x − 3) ＝ 0 → x ＝ 2 或 3' },
            { e: '2x² ＋ 7x ＋ 3 ＝ 0', r: '三項，二次項係數 2：左欄也要拆', b: [0, 0, 0, 1], s: '(2x ＋ 1)(x ＋ 3) ＝ 0' },
            { e: 'x² ＝ 3x', r: '右邊不是 0：先移項成 x² − 3x ＝ 0', b: [1, 1, 0, 0], s: 'x(x − 3) ＝ 0 → x ＝ 0 或 3' }
          ];
          const NAME = ['先移項', '提公因式', '乘法公式', '十字交乘'], COL = [AMB, BLU, VIO, GRN];
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>第 <span class="ival cv">1</span> 張 / ${L.length}</label>
              <input type="range" class="cs" min="0" max="${L.length - 1}" step="1" value="0">
            </div></div>`;
          const draw = () => {
            const i = +h.querySelector('.cs').value, it = L[i];
            h.querySelector('.cv').textContent = i + 1;
            let s = TX(220, 42, it.e, { anchor: 'middle', fs: 24, c: INK });
            s += TX(220, 76, it.r, { anchor: 'middle', fs: 14.5, c: GREY });
            NAME.forEach((nm, j) => {
              const x = 12 + j * 106, on = it.b[j];
              s += BOX(x, 96, 96, 58, { r: 12, fill: on ? COL[j] : '#fff', stroke: on ? COL[j] : LINE, sw: 2, op: on ? .9 : 1 });
              s += TX(x + 48, 131, nm, { anchor: 'middle', fs: 15.5, c: on ? '#fff' : GREY });
            });
            s += BOX(30, 176, 380, 44, { r: 12, fill: 'rgba(5,150,105,.08)', stroke: GRN, sw: 2 });
            s += TX(220, 204, it.s, { anchor: 'middle', fs: 16, c: GRN });
            h.querySelector('.fig').innerHTML = svg('0 0 440 232', s);
          };
          h.querySelector('.cs').oninput = draw;
          draw();
        },
        caption: '只選招、先不算，一題十秒。選對了，剩下的都是 3-1、3-2 學過的。',
        example: {
          q: '\\(x^2-16=0\\) 用哪一招？',
          steps: ['兩項相減，都是平方'],
          ans: '平方差：\\(x=\\pm4\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '先乘開、移項，再分解',
        points: [
          '有括號就先<b>乘開</b>，兩邊都有項就<b>移項</b>，讓右邊變成 \\(0\\)。',
          '課本開頭的田地 \\(x(x+6)=55\\)：乘開、移項 → \\(x^2+6x-55=0\\)。',
          '分解得 \\((x+11)(x-5)=0\\)，\\(x=-11\\) 或 \\(x=5\\)。'
        ],
        formula: { label: '乘開並化簡再求解<span class="pgref">課本 印 163 例 5</span>', tex: 'x(x+6)=55\\;\\Rightarrow\\;x^2+6x-55=0' },
        visual: (h) => {
          const row = (y, eq, tag, col, k) =>
            TX(190, y, eq, { anchor: 'middle', fs: 19, c: col, op: k }) +
            (tag ? TX(350, y - 2, tag, { fs: 13, c: GREY, op: k }) : '');
          SV.stepper(h, '0 0 440 250', [
            { t: '原式', d: k => row(36, 'x(x ＋ 6) ＝ 55', '', INK, 1) },
            { t: '乘開', d: k => row(76, 'x² ＋ 6x ＝ 55', '← 乘開', INK, k) },
            { t: '移項：右邊變 0', d: k => row(116, 'x² ＋ 6x − 55 ＝ 0', '← 移項', BLU, k) },
            { t: '因式分解（十字交乘）', d: k => row(156, '(x ＋ 11)(x − 5) ＝ 0', '← 分解', INK, k) },
            {
              t: '每一塊等於 0', d: k =>
                row(196, 'x ＝ −11 或 x ＝ 5', '← 各自為 0', GRN, k) +
                TX(220, 236, '當田地的邊長，−11 不合理 → 短邊是 5（4-3 會再處理）', { anchor: 'middle', fs: 13.5, c: AMB, op: k })
            }
          ]);
        },
        caption: '\\(-11\\) 解方程式是對的，但當成田地的邊長不合理——這件事 4-3 會專門處理。',
        example: {
          q: '\\(4(2+x)=x(x-3)\\)',
          steps: ['展開：\\(8+4x=x^2-3x\\)', '移項：\\(0=x^2-7x-8=(x+1)(x-8)\\)'],
          ans: '\\(x=-1\\) 和 \\(x=8\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜先乘開再解',
        points: [
          '第 ① 題就是「右邊是 6」那一型：先乘開。',
          '第 ② 題兩邊都有括號，兩邊都乘開。',
          '移項之後再選招。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 163 例 5</span>', tex: 'x(x+6)=55\\;\\Rightarrow\\;x^2+6x-55=0' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 163', BLU, '解下列各一元二次方程式',
              pItem('印10 ①', '(x-1)(x-6)=6') +
              pItem('印10 ②', 'x(x+3)=2(3-x)')), '4-1');
        },
        caption: '第 ① 題乘開是 \\(x^2-7x+6=6\\)，移項後常數項剛好消掉，剩下提公因式。'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '上節課我們學會什麼',
        points: [
          '<span style="font-size:1.4em;line-height:1.5">① 把所有的數字和符號都放到一邊，另一邊剩下「\\(=0\\)」。</span>',
          '<span style="font-size:1.4em;line-height:1.5">② 用<b>因式分解</b>解一元二次方程式。</span>'
        ],
        formula: { label: '上節課的兩步<span class="pgref">課本 印 163 例 5</span>', tex: 'x^2+6x=55\\;\\Rightarrow\\;x^2+6x-55=0' },
        visual: (h) => {

          const row = (y, eq, tag, col, k, fs = 30) =>
            TX(200, y, eq, { anchor: 'middle', fs, c: col, op: k }) +
            (tag ? TX(368, y - 3, tag, { fs: 18, c: GREY, op: k }) : '');
          SV.stepper(h, '0 0 440 340', [
            { t: '原式：右邊是 55', d: k => row(48, 'x² ＋ 6x ＝ 55', '', INK, 1) },
            { t: '① 全部放到左邊，右邊剩下 0', d: k => row(112, 'x² ＋ 6x − 55 ＝ 0', '← ①', BLU, k) },
            { t: '② 因式分解', d: k => row(176, '(x ＋ 11)(x − 5) ＝ 0', '← ②', INK, k) },
            { t: '每一塊等於 0', d: k => row(240, 'x ＋ 11 ＝ 0 或 x − 5 ＝ 0', '', INK, k, 26) },
            { t: '答案', d: k => row(312, 'x ＝ −11 和 5', '', GRN, k, 32) }
          ]);
        },
        caption: '<span style="font-size:1.3em">右邊不是 \\(0\\)，就先移項，讓右邊變成 \\(0\\)，再分解。</span>'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '遇到分數係數怎麼辦？',
        points: [
          '<span style="font-size:1.4em;line-height:1.5">\\(\\frac14x^2-\\frac54x-6=0\\)：右邊已經是 \\(0\\)。</span>',
          '<span style="font-size:1.4em;line-height:1.5">可是 \\(x^2\\) 和 \\(x\\) 前面的數是<b>分數</b>。</span>',
          '<span style="font-size:1.4em;line-height:1.5">在上節課的兩步之前，要先多做一步。</span>'
        ],
        formula: { label: '如果遇到<span class="pgref">課本 印 164 例 6</span>', tex: '\\tfrac14x^2-\\tfrac54x-6=0' },
        visual: (h) => {

          const dx = 40, fs = 30, ff = 24, y = 96;
          const eq =
            FR(dx + 19, y, '1', '4', { fs: ff }) + TX(dx + 46, y + 8, 'x²', { fs }) +
            TX(dx + 105, y + 8, '−', { anchor: 'middle', fs }) +
            FR(dx + 143, y, '5', '4', { fs: ff }) + TX(dx + 170, y + 8, 'x', { fs }) +
            TX(dx + 213, y + 8, '−', { anchor: 'middle', fs }) + TX(dx + 246, y + 8, '6', { anchor: 'middle', fs }) +
            TX(dx + 292, y + 8, '＝', { anchor: 'middle', fs }) + TX(dx + 335, y + 8, '0', { anchor: 'middle', fs });
          const ring = (cx, k) =>
            `<ellipse cx="${cx}" cy="${y + 3}" rx="19" ry="42" fill="none" stroke="${AMB}" stroke-width="2.6" opacity="${k}"/>`;
          SV.stepper(h, '0 0 440 290', [
            { t: '題目', d: k => eq },
            {
              t: '係數是分數', d: k =>
                ring(dx + 19, k) + ring(dx + 143, k) +
                TX(dx + 81, 186, '係數是分數', { anchor: 'middle', fs: 21, c: AMB, op: k })
            },
            {
              t: '怎麼辦？', d: k =>
                TX(220, 258, '先讓係數都變成整數', { anchor: 'middle', fs: 27, c: BLU, op: k })
            }
          ]);
        },
        caption: '<span style="font-size:1.3em">下一頁：分數係數的三個步驟。</span>'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '分數係數：三個步驟',
        points: [
          '<span style="font-size:1.4em;line-height:1.5">① 使各項係數都為<b>整數</b>（通分）。</span>',
          '<span style="font-size:1.4em;line-height:1.5">② 把所有的數字和符號都放到一邊，另一邊剩下「\\(=0\\)」。</span>',
          '<span style="font-size:1.4em;line-height:1.5">③ 用<b>因式分解</b>解一元二次方程式。</span>'
        ],
        formula: { label: '① 通分，把 1/4 提出來<span class="pgref">課本 印 164 例 6</span>', tex: '\\tfrac14(x^2-5x-24)=0' },
        visual: (h) => {

          const fs = 26, ff = 19;
          const eq0 =
            FR(70, 40, '1', '4', { fs: ff }) + TX(86, 48, 'x²', { fs }) +
            TX(135, 48, '−', { anchor: 'middle', fs }) +
            FR(166, 40, '5', '4', { fs: ff }) + TX(182, 48, 'x', { fs }) +
            TX(221, 48, '−', { anchor: 'middle', fs }) + TX(249, 48, '6', { anchor: 'middle', fs }) +
            TX(291, 48, '＝', { anchor: 'middle', fs }) + TX(327, 48, '0', { anchor: 'middle', fs });
          const tag = (y, s, k) => TX(352, y, s, { fs: 17, c: GREY, op: k });
          SV.stepper(h, '0 0 440 400', [
            { t: '原式', d: k => eq0 },
            {
              t: '① 通分，把 1/4 提出來（−6 ＝ −24/4）', d: k =>
                FR(80, 112, '1', '4', { fs: ff, c: BLU, op: k }) +
                TX(96, 120, '(x² − 5x − 24) ＝ 0', { fs, c: BLU, op: k }) + tag(117, '← ①', k)
            },
            { t: '② 右邊已經是 0', d: k => TX(200, 164, '② 右邊已經是 0 ✓', { anchor: 'middle', fs: 19, c: GREY, op: k }) },
            {
              t: '1/4 不是 0，所以括號等於 0', d: k =>
                TX(200, 216, 'x² − 5x − 24 ＝ 0', { anchor: 'middle', fs, c: INK, op: k })
            },
            {
              t: '③ 因式分解', d: k =>
                TX(200, 272, '(x − 8)(x ＋ 3) ＝ 0', { anchor: 'middle', fs, c: INK, op: k }) + tag(269, '← ③', k)
            },
            {
              t: '每一塊等於 0', d: k =>
                TX(200, 326, 'x − 8 ＝ 0 或 x ＋ 3 ＝ 0', { anchor: 'middle', fs: 24, c: INK, op: k }) +
                TX(200, 384, 'x ＝ 8 和 −3', { anchor: 'middle', fs: 30, c: GRN, op: k })
            }
          ]);
        },
        caption: '<span style="font-size:1.3em">\\(\\frac14\\) 不是 \\(0\\)，所以 \\(\\frac14(x^2-5x-24)=0\\) 就是解 \\(x^2-5x-24=0\\)。</span>',
        example: {
          q: '\\(\\frac12x^2-\\frac12x-3=0\\)',
          steps: ['① 通分：\\(\\frac12(x^2-x-6)=0\\)', '解 \\(x^2-x-6=0\\)：\\((x-3)(x+2)=0\\)'],
          ans: '\\(x=3\\) 和 \\(-2\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '「x ＝ 2 是解」：把 2 放進 x 的位置',
        points: [
          '題目說「\\(x=2\\) 是解」，意思是：<b>把 \\(2\\) 放進 \\(x\\) 的位置，等號會成立</b>。',
          '方程式裡有一格不知道，就用這句話把它找出來。',
          '先寫出「把 \\(2\\) 放進 \\(x\\)」那一行，再開始算。'
        ],
        formula: { label: '是解，就代進去<span class="pgref">課本 印 157</span>', tex: '2^2-5\\times2+\\square=0' },
        visual: (h) => {
          const B2 = `<tspan fill="${BLU}">2</tspan>`;
          SV.stepper(h, '0 0 440 272', [
            {
              t: '題目：x ＝ 2 是解，□ 是多少？', d: k =>
                TX(220, 38, 'x² − 5x ＋ □ ＝ 0', { anchor: 'middle', fs: 24, c: INK }) +
                TX(220, 70, 'x ＝ 2 是解', { anchor: 'middle', fs: 17, c: BLU })
            },
            {
              t: '把 2 放進 x 的位置（兩個 x 都要換）', d: k =>
                TX(220, 116, `${B2}² − 5 × ${B2} ＋ □ ＝ 0`, { anchor: 'middle', fs: 21, c: INK, op: k })
            },
            {
              t: '先把算得出來的算完', d: k =>
                TX(220, 150, '4 − 10 ＋ □ ＝ 0', { anchor: 'middle', fs: 19, c: INK, op: k }) +
                TX(220, 180, '−6 ＋ □ ＝ 0', { anchor: 'middle', fs: 19, c: INK, op: k })
            },
            {
              t: '□ 要補多少，左邊才會是 0？', d: k =>
                BOX(150, 196, 140, 36, { r: 10, fill: 'rgba(5,150,105,.10)', stroke: GRN, sw: 2, op: k }) +
                TX(220, 221, '□ ＝ 6', { anchor: 'middle', fs: 20, c: GRN, op: k })
            },
            {
              t: '代回去檢查', d: k =>
                TX(220, 260, '4 − 10 ＋ 6 ＝ 0　✓', { anchor: 'middle', fs: 17, c: GRN, op: k })
            }
          ]);
        },
        caption: '課本常把 □ 寫成 \\(a\\)、\\(k\\)、\\(m\\)，做法一樣——下一頁換成字母。',
        example: {
          q: '\\(x=1\\) 是 \\(x^2-4x+\\square=0\\) 的解，\\(\\square\\) 是多少？',
          steps: ['把 \\(1\\) 放進 \\(x\\)：\\(1^2-4\\times1+\\square=0\\)', '\\(-3+\\square=0\\)'],
          ans: '\\(\\square=3\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '把 □ 換成字母：句子拆成三個動作',
        points: [
          '「\\(x=2\\) 為 \\(x^2+ax-6=0\\) 的一個解」：<b>拿 \\(2\\)、放進 \\(x\\)、解出 \\(a\\)</b>。',
          '\\(2\\) 放進 \\(x\\)，<b>不是放進 \\(a\\)</b>；\\(a\\) 就是上一頁的 □。',
          '「一個解」「一根」「有一解」說的都是同一件事。'
        ],
        formula: { label: '把句子變成算式<span class="pgref">課本 印 157</span>', tex: '2^2+a\\times2-6=0' },
        visual: (h) => {
          const B2 = `<tspan fill="${BLU}">2</tspan>`;
          const row = (y, say, act, k) =>
            BOX(18, y, 168, 38, { r: 10, fill: '#fff', stroke: VIO, sw: 1.8, op: k }) +
            TX(102, y + 25, say, { anchor: 'middle', fs: 15, c: VIO, op: k }) +
            TX(204, y + 25, '→', { anchor: 'middle', fs: 18, c: GREY, op: k }) +
            TX(224, y + 25, act, { fs: 16, c: INK, op: k });
          SV.stepper(h, '0 0 440 266', [
            {
              t: '讀題目', d: k =>
                TX(220, 30, 'x ＝ 2 為 x² ＋ ax − 6 ＝ 0 的一個解，求 a', { anchor: 'middle', fs: 16, c: INK })
            },
            {
              t: '「x ＝ 2」：拿 2', d: k => row(48, '「x ＝ 2」', '拿 2', k)
            },
            {
              t: '「為……的一個解」：放進 x，等號要成立', d: k =>
                row(96, '「為……的一個解」', '放進 x，等號成立', k) +
                TX(220, 208, `${B2}² ＋ a × ${B2} − 6 ＝ 0`, { anchor: 'middle', fs: 19, c: INK, op: k })
            },
            {
              t: '「求 a」：剩下 a 不知道，解它', d: k =>
                row(144, '「求 a」', '剩下 a，解它', k) +
                TX(220, 246, '4 ＋ 2a − 6 ＝ 0　→　2a ＝ 2　→　a ＝ 1', { anchor: 'middle', fs: 17, c: GRN, op: k })
            }
          ]);
        },
        caption: '⚠ 常見錯法：把 \\(2\\) 放進 \\(a\\)，寫成 \\(x^2+2x-6=0\\)。題目說的是「\\(x=2\\)」，\\(2\\) 要放在 \\(x\\) 的位置。',
        example: {
          q: '\\(x=3\\) 為 \\(2x^2-7x+k=0\\) 的一個解，求 \\(k\\)。',
          steps: ['把 \\(3\\) 放進 \\(x\\)：\\(2\\times3\\times3-7\\times3+k=0\\)', '\\(18-21+k=0\\)'],
          ans: '\\(k=3\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '係數是分數：先同乘，變成整數',
        points: [
          '每一項<b>都乘同一個數</b>（分母的公倍數），分數就不見了。',
          '\\(\\frac14x^2-\\frac54x-6=0\\) 同乘 \\(4\\)：\\(x^2-5x-24=0\\)。',
          '⚠ 常數項也要乘：\\(-6\\times4=-24\\)，最常漏的就是它。'
        ],
        formula: { label: '係數化為整數<span class="pgref">課本 印 164 例 6</span>', tex: '\\tfrac14x^2-\\tfrac54x-6=0\\;\\Rightarrow\\;x^2-5x-24=0' },
        visual: (h) => {

          const dx = 66, fs = 20;
          const top = (k) =>
            FR(dx + 14, 70, '1', '4', { fs: 16 }) + TX(dx + 28, 76, 'x²', { fs }) +
            TX(dx + 66, 76, '−', { anchor: 'middle', fs }) +
            FR(dx + 94, 70, '5', '4', { fs: 16 }) + TX(dx + 108, 76, 'x', { fs }) +
            TX(dx + 140, 76, '−', { anchor: 'middle', fs }) + TX(dx + 162, 76, '6', { anchor: 'middle', fs }) +
            TX(dx + 196, 76, '＝', { anchor: 'middle', fs }) + TX(dx + 226, 76, '0', { anchor: 'middle', fs });
          const mark = (x, k) => TX(x, 34, '×4', { anchor: 'middle', fs: 13.5, c: AMB, op: k });
          SV.stepper(h, '0 0 440 250', [
            { t: '係數是分數', d: k => top(k) },
            { t: '每一項上面都標 ×4（常數和右邊的 0 也要）', d: k => mark(dx + 22, k) + mark(dx + 98, k) + mark(dx + 162, k) + mark(dx + 226, k) },
            {
              t: '乘完變整數', d: k =>
                TX(220, 132, 'x² − 5x − 24 ＝ 0', { anchor: 'middle', fs: 21, c: BLU, op: k }) +
                TX(220, 158, '−6 × 4 ＝ −24（最常漏的就是它）', { anchor: 'middle', fs: 13, c: GREY, op: k })
            },
            { t: '分解', d: k => TX(220, 196, '(x ＋ 3)(x − 8) ＝ 0', { anchor: 'middle', fs: 19, c: INK, op: k }) },
            { t: '每一塊等於 0', d: k => TX(220, 234, 'x ＝ −3 或 x ＝ 8', { anchor: 'middle', fs: 20, c: GRN, op: k }) }
          ]);
        },
        caption: '分數係數<b>不必多練</b>：會同乘、變整數，後面就跟前面一樣。',
        example: {
          q: '\\(\\frac{x^2-4}{2}=\\frac{x(x+2)}{3}\\)',
          steps: ['同乘 \\(6\\)：\\(3(x^2-4)=2x(x+2)\\)', '整理：\\(x^2-4x-12=0\\)'],
          ans: '\\(x=6\\) 和 \\(x=-2\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜分數係數（課本隨堂・行有餘力）',
        points: [
          '同乘分母的最小公倍數，每一項都要乘。',
          '第 ① 題同乘 \\(6\\)，第 ② 題同乘 \\(4\\)。',
          '⚠ 這一頁是<b>行有餘力</b>的，做不完不要緊。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 164 例 6</span>', tex: '\\tfrac14x^2-\\tfrac54x-6=0\\;\\Rightarrow\\;x^2-5x-24=0' },
        visual: (h) => {
          pMount(h,
            pCard('課本・行有餘力', '印 164', GRN, '係數化為整數再求解',
              pItem('印11 ①', '\\tfrac13x^2+\\tfrac12x-\\tfrac32=0') +
              pItem('印11 續', '\\frac{x^2+16}{4}=\\frac{5x-4}{2}', '', '印11 ②')), '4-1');
        },
        caption: '分數係數看懂就好；這兩題做不完不要緊。'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '已知一個解，反推係數（行有餘力）',
        points: [
          '解就是「代進去會成立的數」，所以可以<b>把解代進去</b>，求出不知道的係數。',
          '\\(ax^2+x-10=0\\) 有一解 \\(2\\)：\\(4a+2-10=0\\)，\\(a=2\\)。',
          '方程式變成 \\(2x^2+x-10=0\\)，再分解找另一個解。'
        ],
        formula: { label: '已知一解，求另一解<span class="pgref">課本 印 165 例 7</span>', tex: '2x^2+x-10=0\\;\\Rightarrow\\;(2x+5)(x-2)=0' },
        visual: (h) => {

          SV.stepper(h, '0 0 440 250', [
            {
              t: '已知 x ＝ 2 是解', d: k =>
                TX(220, 36, 'ax² ＋ x − 10 ＝ 0，x ＝ 2 是解', { anchor: 'middle', fs: 18, c: INK })
            },
            {
              t: '把解代進去，求 a', d: k =>
                TX(220, 78, 'a × 2 × 2 ＋ 2 − 10 ＝ 0', { anchor: 'middle', fs: 17, c: INK, op: k }) +
                TX(220, 108, '4a ＝ 8　→　a ＝ 2', { anchor: 'middle', fs: 18, c: BLU, op: k })
            },
            {
              t: '方程式完整了，分解它', d: k =>
                TX(220, 150, '2x² ＋ x − 10 ＝ 0', { anchor: 'middle', fs: 18, c: INK, op: k }) +
                TX(220, 180, '(2x ＋ 5)(x − 2) ＝ 0', { anchor: 'middle', fs: 18, c: INK, op: k })
            },
            {
              t: '另一個解', d: k =>
                TX(232, 228, '另一個解：x ＝ −', { anchor: 'end', fs: 18, c: GRN, op: k }) +
                FR(246, 222, '5', '2', { fs: 16, c: GRN, op: k })
            }
          ]);
        },
        caption: '例 8 是兩個解都給：各代一次，得到兩條式子，再解聯立。這一頁和下一頁都是行有餘力的。',
        example: {
          q: '例 8：\\(x^2+bx+c=0\\) 的解是 \\(3\\) 和 \\(-5\\)，求 \\(b\\)、\\(c\\)。',
          steps: ['代 \\(3\\)：\\(9+3b+c=0\\)；代 \\(-5\\)：\\(25-5b+c=0\\)', '相減：\\(-16+8b=0\\)，\\(b=2\\)，\\(c=-15\\)'],
          ans: '\\(b=2,\\ c=-15\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜由解反推（課本隨堂・行有餘力）',
        points: [
          '第一步都是<b>把解代進去</b>。',
          '印 165 代一次求 \\(m\\)；印 166 代兩次求 \\(b\\)、\\(c\\)。',
          '⚠ 這一頁是<b>行有餘力</b>的。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 165 例 7、印 166 例 8</span>', tex: 'x=-3\\;\\Rightarrow\\;9-3m-12=0' },
        visual: (h) => {
          pMount(h,
            pCard('課本・行有餘力', '印 165、166', GRN, '',
              pText('印12', '\\(x^2+mx-12=0\\) 有一解 \\(-3\\)，求另一個解。') +
              pText('印13', '\\(x^2+bx+c=0\\) 的解是 \\(3\\) 和 \\(2\\)，求 \\(b\\)、\\(c\\)。')), '4-1');
        },
        caption: '求出係數之後別忘了題目問的是什麼：印 165 問的是<b>另一個解</b>，不是 \\(m\\)。'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '最常錯的三件事',
        points: [
          '三個錯分別出在<b>右邊不是 0、兩邊同除、代入的順序</b>。',
          '第一個最常見，第二個最難發現。',
          '做完把答案代回去——代得進去才算對。'
        ],
        formula: { label: '記住這一條<span class="pgref">課本 印 167 重點整理</span>', tex: '\\text{先讓右邊}=0\\text{，再分解}' },
        visual: (h) => {
          h.innerHTML = xoRows([
            { tag: '右邊不是 0 就拆', bad: '\\((x-1)(x-2)=6\\)<br>\\(x-1=6\\) 或 \\(x-2=6\\)', good: '乘開移項：\\(x^2-3x-4=0\\)<br>\\(x=4\\) 或 \\(x=-1\\)' },
            { tag: '兩邊同除掉 x', bad: '\\(x^2=3x\\)<br>同除 \\(x\\)：\\(x=3\\)', good: '\\(x(x-3)=0\\)<br>\\(x=0\\) 或 \\(x=3\\)' },
            { tag: '代入先乘再平方', bad: '\\(x=2\\)：\\(3x^2=36\\)', good: '\\(3x^2=3\\times2\\times2=12\\)' }
          ]);
          MJ(h);
        },
        caption: '第二個錯課本的迷思診療出現過：同除之前要確定除的不是 0，不確定就移項、提公因式。',
        example: {
          q: '下課前一分鐘：\\(x^2=5x\\)',
          steps: ['移項：\\(x^2-5x=0\\)', '\\(x(x-5)=0\\)'],
          ans: '\\(x=0\\) 和 \\(x=5\\)'
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜代進去會成立',
        points: [
          '把數字代進去，等號<b>成立</b>，它就是方程式的<b>解</b>。',
          '1、2、3，一個一個代。'
        ],
        formula: { label: '哪些是解？<span class="pgref">重點單 1・課本 印 156–157</span>', tex: 'x^2-5x+6=0' },
        visual: (h) => {
          const Q = [['1² − 5 × 1 ＋ 6 ＝ 2', '不等於 0，不是解', RED], ['2² − 5 × 2 ＋ 6 ＝ 0', '等於 0，是解', GRN], ['3² − 5 × 3 ＋ 6 ＝ 0', '等於 0，是解', GRN]];
          bigStep(h, '0 0 440 372', [
            { t: '先自己代，算左邊', d: () => Q.map((q, i) => BOX(6, 6 + i * 122, 428, 112, { r: 16, sw: 3 }) + TX(20, 74 + i * 122, `x ＝ ${i + 1}`, { fs: 32, c: BLU })).join('') },
            ...Q.map(([e, a, col], i) => ({
              t: `把 x 換成 ${i + 1}`, d: k => TX(134, 50 + i * 122, e, { fs: 29, op: k }) + TX(134, 98 + i * 122, `→ ${a}`, { fs: 30, c: col, op: k })
            }))
          ]);
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜先平方，再乘',
        points: [
          '\\(3x^2\\) 是 \\(3\\times x\\times x\\)。',
          '代進去，<b>先平方</b>，再乘前面的數字。'
        ],
        formula: { label: '小心順序<span class="pgref">重點單 1・課本 印 156–157</span>', tex: '3x^2=3\\times x\\times x' },
        visual: (h) => {
          bigStep(h, '0 0 440 350', [
            { t: '先自己算', d: () => CTR(44, 'x ＝ 2，3x² ＝ ？', 38) },
            { t: '先平方，再乘 3', d: k => CTR(104, '3 × 2 × 2 ＝ 12', 38, GRN, k) },
            { t: '先乘再平方，就錯了', d: k => CTR(164, '錯：3 × 2 ＝ 6，再平方', 32, RED, k) },
            { t: '換你算', d: k => SV.seg(20, 196, 420, 196, LINE, 3) + CTR(256, 'x ＝ 3，2x² ＝ ？', 38, INK, k) },
            { t: '先平方，再乘 2', d: k => CTR(320, '2 × 3 × 3 ＝ 18', 38, GRN, k) }
          ]);
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜相乘等於 0',
        points: [
          '相乘等於 0，<b>至少一個是 0</b>。',
          '每個括號，各寫一次<b>等於 0</b>。'
        ],
        formula: { label: '兩個括號相乘<span class="pgref">重點單 2・課本 印 158</span>', tex: '(x-1)(x-2)=0' },
        visual: (h) => {
          bigStep(h, '0 0 440 350', [
            { t: '看這兩個算式', d: () => TX(20, 44, '3 × 0 ＝ 0', { fs: 34 }) + TX(420, 44, '0 × 5 ＝ 0', { fs: 34, anchor: 'end' }) },
            { t: '乘出來是 0，裡面一定有 0', d: k => BOX(50, 70, 340, 72, { r: 16, stroke: AMB, sw: 3, op: k }) + CTR(119, '至少一個是 0', 38, AMB, k) },
            { t: '兩個括號相乘等於 0', d: k => CTR(200, '(x − 1)(x − 2) ＝ 0', 36, INK, k) },
            { t: '兩個括號，各等於 0', d: k => CTR(262, 'x − 1 ＝ 0 或 x − 2 ＝ 0', 32, BLU, k) },
            { t: '各解一次', d: k => CTR(326, 'x ＝ 1 或 x ＝ 2', 38, GRN, k) }
          ]);
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜相乘等於 0 練習',
        points: [
          '每個括號，各寫一次<b>等於 0</b>。',
          '第 (3) 題前面的 \\(x\\)，自己也是一個因式。'
        ],
        formula: { label: '各等於 0<span class="pgref">重點單 2・課本 印 158 隨堂</span>', tex: '(x-1)(x-2)=0' },
        visual: (h) => {
          const Q = [['(x − 3)(x − 5)', 3, 5, 'x − 3 ＝ 0 或 x − 5 ＝ 0'], ['(x ＋ 5)(x − 4)', '−5', 4, 'x ＋ 5 ＝ 0 或 x − 4 ＝ 0'], ['x(x − 3)', 0, 3, 'x ＝ 0 或 x − 3 ＝ 0'], ['(x ＋ 2)(x ＋ 6)', '−2', '−6', 'x ＋ 2 ＝ 0 或 x ＋ 6 ＝ 0']];
          fillSteps(h, '0 0 440 396', '先自己填', Q.map(([, a, b, t], i) => ({ t: `第 (${i + 1}) 題：${t}`, x: 62, y: 82 + i * 100, f: B => `x ＝ ${B(a)} 或 x ＝ ${B(b)}` })), 33,
            Q.map(([e], i) => TX(12, 36 + i * 100, `(${i + 1}) ${e} ＝ 0`, { fs: 33 })).join(''));
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜右邊不是 0',
        points: [
          '右邊不是 0，<b>不能</b>直接拆開。',
          '右邊先變成 <b>0</b>，才能拆。'
        ],
        formula: { label: '右邊是 1<span class="pgref">重點單 3・課本 印 162–163</span>', tex: '(x-2)(x-3)=1' },
        visual: (h) => {
          bigStep(h, '0 0 440 380', [
            { t: '題目', d: () => CTR(42, '(x − 2)(x − 3) ＝ 1', 36) },
            { t: '有人這樣拆，對嗎？', d: k => CTR(102, 'x − 2 ＝ 1 或 x − 3 ＝ 1', 32, GREY, k) },
            { t: '他算出這兩個答案', d: k => CTR(158, 'x ＝ 3 或 x ＝ 4', 34, GREY, k) },
            { t: '把 3 代回去', d: k => CTR(222, '(3 − 2) × (3 − 3)', 34, BLU, k) },
            { t: '算出來', d: k => CTR(276, '＝ 1 × 0 ＝ 0', 34, BLU, k) },
            { t: '右邊是 1，等號不成立', d: k => BOX(20, 302, 400, 70, { r: 16, stroke: RED, sw: 3, op: k }) + CTR(349, '不等於 1，拆錯了', 36, RED, k) }
          ]);
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜變成 0：例題',
        points: [
          '右邊的數字搬到<b>左邊</b>。',
          '拆成兩個括號。',
          '兩個括號，各等於 0。'
        ],
        formula: { label: '例題<span class="pgref">重點單 3・課本 印 162–163</span>', tex: 'x^2-3x=4' },
        visual: (h) => {
          lineSteps(h, 330, 64, 36, [['題目', 'x² − 3x ＝ 4'], ['4 搬到左邊，變成 −4', 'x² − 3x − 4 ＝ 0'], ['十字交乘：−4 和 1，相乘 −4、相加 −3', '(x − 4)(x ＋ 1) ＝ 0'], ['兩個括號，各等於 0', 'x − 4 ＝ 0 或 x ＋ 1 ＝ 0', 32], ['兩個答案', 'x ＝ 4 或 x ＝ −1', 38]]);
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜變成 0：練習 1',
        points: [
          '右邊先變成 <b>0</b>。',
          '拆開，兩個括號各等於 0。'
        ],
        formula: { label: '練習 1<span class="pgref">重點單 3・課本 印 162–163</span>', tex: 'x^2+2x=8' },
        visual: (h) => {
          fillSteps(h, '0 0 440 330', '先自己填：x² ＋ 2x ＝ 8', [
            { t: '8 搬到左邊', y: 50, f: B => `x² ＋ 2x − ${B(8)} ＝ 0` },
            { t: '十字交乘：4 和 −2，相乘 −8、相加 2', y: 130, f: B => `(x ＋ ${B(4)})(x − ${B(2)}) ＝ 0` },
            { t: '兩個括號，各等於 0', y: 210, fs: 30, f: B => `x ＋ ${B(4)} ＝ 0 或 x − ${B(2)} ＝ 0` },
            { t: '兩個答案', y: 290, f: B => `x ＝ ${B('−4')} 或 x ＝ ${B(2)}` }
          ], 36);
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜變成 0：練習 2',
        points: [
          '每一步都自己寫。',
          '卡住了，翻課本 <b>印 162 例 4</b>。'
        ],
        formula: { label: '練習 2<span class="pgref">重點單 3・課本 印 162 例 4</span>', tex: 'x^2-4x=5' },
        visual: (h) => {
          lineSteps(h, 330, 64, 36, [['先自己寫每一步', 'x² − 4x ＝ 5'], ['5 搬到左邊，變成 −5', 'x² − 4x − 5 ＝ 0'], ['十字交乘：−5 和 1，相乘 −5、相加 −4', '(x − 5)(x ＋ 1) ＝ 0'], ['兩個括號，各等於 0', 'x − 5 ＝ 0 或 x ＋ 1 ＝ 0', 32], ['兩個答案', 'x ＝ 5 或 x ＝ −1', 38]]);
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜先問四個問題',
        points: [
          '解題之前，<b>照順序</b>問四個問題。',
          '第一個先問：<b>右邊是 0 嗎？</b>'
        ],
        formula: { label: '第一個問題<span class="pgref">重點單 4・課本 印 159–163</span>', tex: '\\text{右邊}=0\\text{ 嗎？}' },
        visual: (h) => {
          askSteps(h, '四個問題，照順序問', [['① 右邊是 0 嗎？', '不是，就先搬過來', AMB], ['② 有公因式嗎？', '有，就先提出來', BLU], ['③ 像平方公式嗎？', '平方差、完全平方', VIO], ['④ 都不是', '用十字交乘', GRN]]);
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜選工具',
        points: [
          '先<b>不要解</b>，只說要用哪個工具。',
          '三選一：提公因式、平方公式、十字交乘。'
        ],
        formula: { label: '只選工具<span class="pgref">重點單 4・課本 印 159–163</span>', tex: '\\text{要用哪個工具？}' },
        visual: (h) => {
          askSteps(h, '先自己寫要用哪個工具', [['(1) x² − 49 ＝ 0', '平方公式', GRN, '第 (1) 題：49 ＝ 7²，是平方差'], ['(2) x² ＋ 5x ＝ 0', '提公因式', GRN, '第 (2) 題：兩項都有 x'], ['(3) x² ＋ 5x ＋ 6 ＝ 0', '十字交乘', GRN, '第 (3) 題：沒有公因式，也不像平方公式'], ['(4) x² ＝ 8x', '先搬過來，再提公因式', GRN, '第 (4) 題：右邊不是 0']]);
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜工具：提公因式',
        points: [
          '右邊先變成 <b>0</b>。',
          '兩項都有 \\(x\\)，把 \\(x\\) <b>提出來</b>。'
        ],
        formula: { label: '提公因式<span class="pgref">重點單 5・課本 印 159 例 1</span>', tex: 'x^2=3x' },
        visual: (h) => {
          fillSteps(h, '0 0 440 300', '先自己填：x² ＝ 3x', [
            { t: '3x 搬到左邊', y: 60, f: B => `x² − ${B('3x')} ＝ 0` },
            { t: '把 x 提出來', y: 155, f: B => `x(x − ${B(3)}) ＝ 0` },
            { t: 'x ＝ 0 或 x − 3 ＝ 0', y: 250, f: B => `x ＝ ${B(0)} 或 x ＝ ${B(3)}` }
          ], 40);
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜工具：平方差',
        points: [
          '寫成<b>平方減平方</b>。',
          '兩個括號，<b>一加一減</b>。'
        ],
        formula: { label: '平方差<span class="pgref">重點單 5・課本 印 160 例 2</span>', tex: 'x^2-25=0' },
        visual: (h) => {
          fillSteps(h, '0 0 440 300', '先自己填：x² − 25 ＝ 0', [
            { t: '25 是 5 的平方', y: 60, f: B => `x² − ${B(5)}² ＝ 0` },
            { t: '一加一減', y: 155, f: B => `(x ＋ ${B(5)})(x − ${B(5)}) ＝ 0` },
            { t: 'x ＋ 5 ＝ 0 或 x − 5 ＝ 0', y: 250, f: B => `x ＝ ${B('−5')} 或 x ＝ ${B(5)}` }
          ], 38);
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜工具：十字交乘',
        points: [
          '找兩個數：<b>相乘</b>是後面的數字，<b>相加</b>是 \\(x\\) 前面的數字。',
          '\\(x\\) 前面沒寫數字，就是 <b>1</b>。'
        ],
        formula: { label: '十字交乘<span class="pgref">重點單 5・課本 印 162 例 4</span>', tex: 'x^2+x-6=0' },
        visual: (h) => {
          fillSteps(h, '0 0 440 330', '先自己填：x² ＋ x − 6 ＝ 0', [
            { t: '3 × (−2) ＝ −6，3 ＋ (−2) ＝ 1', y: 110, f: B => `${B(3)} 和 ${B('−2')}` },
            { t: '寫成兩個括號', y: 200, f: B => `(x ＋ ${B(3)})(x − ${B(2)}) ＝ 0` },
            { t: 'x ＋ 3 ＝ 0 或 x − 2 ＝ 0', y: 290, f: B => `x ＝ ${B('−3')} 或 x ＝ ${B(2)}` }
          ], 38, TX(24, 46, '相乘 −6、相加 1 的兩個數：', { fs: 30, c: BLU }));
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜不可以除以 x',
        points: [
          '兩邊除以 \\(x\\)，會<b>少一個解</b>。',
          '搬到左邊，用<b>提公因式</b>。'
        ],
        formula: { label: '不可以這樣做<span class="pgref">重點單 5・課本 印 159 迷思診療</span>', tex: 'x^2=3x' },
        visual: (h) => {
          bigStep(h, '0 0 440 350', [
            { t: '題目', d: () => CTR(46, 'x² ＝ 3x', 42) },
            { t: '兩邊除以 x', d: k => CTR(114, '錯：只剩 x ＝ 3', 36, RED, k) },
            { t: '哪一個解不見了？搬過來，提公因式', d: k => CTR(182, 'x(x − 3) ＝ 0', 36, BLU, k) },
            { t: '有兩個解', d: k => CTR(244, 'x ＝ 0 或 x ＝ 3', 36, BLU, k) },
            { t: '除以 x，就把 0 弄丟了', d: k => BOX(30, 270, 380, 72, { r: 16, stroke: GRN, sw: 3, op: k }) + CTR(319, '不見的是 x ＝ 0', 38, GRN, k) }
          ]);
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜兩個括號一樣',
        points: [
          '兩個括號<b>一樣</b>，兩個解也一樣。',
          '這樣的解，叫做<b>重根</b>。'
        ],
        formula: { label: '完全平方<span class="pgref">重點單 5・課本 印 161 例 3</span>', tex: 'x^2-6x+9=0' },
        visual: (h) => {
          bigStep(h, '0 0 440 330', [
            { t: '題目', d: () => CTR(48, 'x² − 6x ＋ 9 ＝ 0', 38) },
            { t: '拆成兩個括號', d: k => CTR(124, '(x − 3)(x − 3) ＝ 0', 38, INK, k) },
            { t: '兩個括號，各等於 0', d: k => CTR(200, 'x ＝ 3 或 x ＝ 3', 38, BLU, k) },
            { t: '兩個解都一樣', d: k => BOX(40, 236, 360, 82, { r: 16, stroke: GRN, sw: 3, op: k }) + CTR(291, 'x ＝ 3（重根）', 40, GRN, k) }
          ]);
        }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜換你選工具 ①',
        points: [
          '先看<b>右邊</b>，再選工具。',
          '把解寫出來。'
        ],
        formula: { label: '第 (1) 題<span class="pgref">重點單 6・課本 印 160 隨堂</span>', tex: 'x^2-9=0' },
        visual: (h) => { lineSteps(h, 300, 100, 40, [['先自己寫', 'x² − 9 ＝ 0'], ['右邊是 0；9 ＝ 3²，用平方差', '(x ＋ 3)(x − 3) ＝ 0'], ['兩個答案', 'x ＝ −3 或 x ＝ 3']]); }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜換你選工具 ②',
        points: [
          '先看<b>右邊</b>，再選工具。',
          '把解寫出來。'
        ],
        formula: { label: '第 (2) 題<span class="pgref">重點單 6</span>', tex: 'x^2=7x' },
        visual: (h) => { lineSteps(h, 330, 80, 40, [['先自己寫', 'x² ＝ 7x'], ['右邊不是 0，先搬過來', 'x² − 7x ＝ 0'], ['兩項都有 x，提公因式', 'x(x − 7) ＝ 0'], ['兩個答案', 'x ＝ 0 或 x ＝ 7']]); }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜換你選工具 ③',
        points: [
          '先看<b>右邊</b>，再選工具。',
          '把解寫出來。'
        ],
        formula: { label: '第 (3) 題<span class="pgref">重點單 6・課本 印 161 例 3</span>', tex: 'x^2+8x+16=0' },
        visual: (h) => { lineSteps(h, 300, 100, 38, [['先自己寫', 'x² ＋ 8x ＋ 16 ＝ 0'], ['右邊是 0；16 ＝ 4²，8 ＝ 2 × 4，完全平方', '(x ＋ 4)(x ＋ 4) ＝ 0'], ['兩個解一樣', 'x ＝ −4（重根）']]); }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜換你選工具 ④',
        points: [
          '先看<b>右邊</b>，再選工具。',
          '把解寫出來。'
        ],
        formula: { label: '第 (4) 題<span class="pgref">重點單 6・課本 印 162 隨堂</span>', tex: 'x^2=-4x+12' },
        visual: (h) => { lineSteps(h, 330, 80, 38, [['先自己寫', 'x² ＝ −4x ＋ 12'], ['右邊不是 0，全部搬到左邊', 'x² ＋ 4x − 12 ＝ 0'], ['十字交乘：6 和 −2，相乘 −12、相加 4', '(x ＋ 6)(x − 2) ＝ 0'], ['兩個答案', 'x ＝ −6 或 x ＝ 2']]); }
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '重點回顧｜寫完檢查',
        points: [
          '把答案代回<b>原來的</b>題目。',
          '左邊、右邊分開算，<b>一樣</b>就對了。'
        ],
        formula: { label: '原來的題目<span class="pgref">重點單 6</span>', tex: 'x^2=-4x+12' },
        visual: (h) => {
          const card = (y, v, l, r) => [k => BOX(6, y, 428, 158, { r: 16, sw: 3, op: k }) + TX(24, y + 42, `代 x ＝ ${v}`, { fs: 32, c: BLU, op: k }),
            k => TX(24, y + 92, l, { fs: 30, op: k }) + TX(24, y + 140, r, { fs: 30, op: k }), k => TX(416, y + 42, '一樣，對了', { fs: 30, c: GRN, anchor: 'end', op: k })];
          const A = card(6, '2', '左邊：2² ＝ 4', '右邊：−4 × 2 ＋ 12 ＝ 4'), Z = card(176, '−6', '左邊：(−6)² ＝ 36', '右邊：−4 × (−6) ＋ 12 ＝ 36');
          bigStep(h, '0 0 440 340', [{ t: '先檢查第一個答案', d: () => A[0](1) }, { t: '左邊、右邊分開算', d: A[1] }, { t: '等號成立', d: A[2] }, { t: '再檢查第二個答案', d: Z[0] }, { t: '左邊、右邊分開算', d: Z[1] }, { t: '等號成立', d: Z[2] }]);
        }
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜習作（基礎 1、2）',
        points: [
          '從這裡開始是<b>習作</b>，一路做到本節結束。',
          '基礎 1：四個選項各代一次，左右兩欄分開算。',
          '基礎 2：把 \\(-3\\) 代進去，求 \\(k\\)。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 157</span>', tex: '\\text{代入後　左邊}=\\text{右邊}' },
        visual: (h) => {
          pMount(h,
            pCard('習作・基礎練習', '印 49', AMB, '',
              pText('基礎1', '\\(x=2\\) <b>不是</b>下列哪一個方程式的解？（選擇）') +
              pText('基礎2', '\\(-3\\) 是 \\(x^2+kx-6=0\\) 的一根，求 \\(k\\)。')), '4-1');
        },
        caption: '基礎 2 只要記得「解就是代進去會成立的數」：\\(9-3k-6=0\\)。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜習作（基礎 3 ①～③）',
        points: [
          '① 已經拆好了，直接讓每一塊等於 \\(0\\)。',
          '② 先提公因式 \\(5x\\)。',
          '③ 平方差。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 158–160</span>', tex: 'A\\times B=0\\;\\Rightarrow\\;A=0\\;\\text{或}\\;B=0' },
        visual: (h) => {
          pMount(h,
            pCard('習作・基礎練習', '印 50', AMB, '解下列各一元二次方程式',
              pItem('基礎3 ①', '(x-2)(3x+1)=0') +
              pItem('基礎3 ②', '5x^2-10x=0') +
              pItem('基礎3 ③', 'x^2-16=0')), '4-1');
        },
        caption: '三題各用一種工具：相乘是 0、提公因式、平方差。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜習作（基礎 3 ④～⑥）',
        points: [
          '④ 頭尾是平方：\\((3x+4)^2\\)。',
          '⑤ 十字交乘：相乘 \\(12\\)、相加 \\(-7\\)。',
          '⑥ 二次項係數 \\(3\\)，左欄也要拆。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 161、162</span>', tex: '(a\\pm b)^2=a^2\\pm2ab+b^2' },
        visual: (h) => {
          pMount(h,
            pCard('習作・基礎練習', '印 50', AMB, '解下列各一元二次方程式',
              pItem('基礎3 ④', '9x^2+24x+16=0') +
              pItem('基礎3 ⑤', 'x^2-7x+12=0') +
              pItem('基礎3 ⑥', '3x^2+10x-8=0')), '4-1');
        },
        caption: '④ 的兩個括號一樣，答案寫一個。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜習作（基礎 4～6）',
        points: [
          '基礎 5 ①：兩邊都有 \\((x+3)\\)，<b>不能約掉</b>，移項提公因式。',
          '基礎 5 ②：\\((2-x)=-(x-2)\\)，補上負號就有公因式。',
          '基礎 6：右邊不是 \\(0\\)、或有分數——先整理。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 159、163、164</span>', tex: '(x+3)^2-4(x+3)=0' },
        visual: (h) => {
          pMount(h,
            pCard('習作・基礎練習', '印 51', AMB, '',
              pText('基礎4', '\\(x^2+6x-55=0\\) 的兩根 \\(a>b\\)，求 \\(a\\)、\\(b\\)。') +
              pItem('基礎5 ①', '(x+3)^2=4(x+3)') +
              pItem('基礎5 ②', '(x-2)(2x+5)-(2-x)(5x+2)=0') +
              pItem('基礎6 ①', '(x-3)(x-4)=2') +
              pItem('基礎6 ②', '\\tfrac14x^2+1=\\tfrac{13}{12}x')), '4-1');
        },
        caption: '基礎 5 ① 同除 \\((x+3)\\) 會漏掉 \\(x=-3\\)——跟課本迷思診療同一個陷阱。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '練習｜習作（精熟）',
        points: [
          '精熟 1：兩邊都有 \\((x-2)\\)，<b>不能約</b>——移項提公因式。',
          '精熟 2：兩個解各代一次，列兩條式子。',
          '這兩題是行有餘力的，做不完不要緊。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 159、166 例 8</span>', tex: '(x-2)(4x-3)-(x-2)(x-5)=0' },
        visual: (h) => {
          pMount(h,
            pCard('習作・行有餘力', '印 52', GRN, '',
              pText('精熟1', '\\((x-2)(4x-3)=(x-2)(x-5)\\) 的敘述，何者正確？（選擇）', '(C)') +
              pText('精熟2', '\\(2x^2+bx+c=0\\) 的解為 \\(-5\\) 和 \\(2\\)，求 \\(b\\)、\\(c\\)。')), '4-1');
        },
        caption: '精熟 1 如果約掉 \\((x-2)\\)，會以為只有一根——選項 (A)、(D) 就是為這個錯設計的。'
      },
      {

        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '對答案｜習作 ①（基礎 1～3）',
        points: [
          '先<b>交換改</b>：只對答案，不看過程。',
          '答案錯的那幾題，回前面的練習頁<b>點題號看逐行詳解</b>。',
          '按 🔍 <b>放大</b>投成整頁，後排看得比較清楚。'
        ],
        visual: (h) => {
          pAnswerKey(h, '4-1', [
            { label: '基礎 1、2（印 49）', cols: 3, items: [['1', '基礎1'], ['2', '基礎2']] },
            { label: '基礎 3（印 50）', cols: 3, items: [['3 ①', '基礎3 ①'], ['3 ②', '基礎3 ②'], ['3 ③', '基礎3 ③'], ['3 ④', '基礎3 ④'], ['3 ⑤', '基礎3 ⑤'], ['3 ⑥', '基礎3 ⑥']] }
          ]);
        },
        caption: '只到「答」這一層——<b>為什麼錯，回前面的練習頁點題號看詳解</b>。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '對答案｜習作 ②（基礎 4～6、精熟）',
        points: [
          '先<b>交換改</b>：只對答案，不看過程。',
          '答案錯的那幾題，回前面的練習頁<b>點題號看逐行詳解</b>。',
          '按 🔍 <b>放大</b>投成整頁，後排看得比較清楚。'
        ],
        visual: (h) => {
          pAnswerKey(h, '4-1', [
            { label: '基礎 4～6（印 51）', cols: 3, items: [['4', '基礎4'], ['5 ①', '基礎5 ①'], ['5 ②', '基礎5 ②'], ['6 ①', '基礎6 ①'], ['6 ②', '基礎6 ②']] },
            { label: '精熟（印 52）', cols: 3, items: [['精 1', '精熟1'], ['精 2', '精熟2']] }
          ]);
        },
        caption: '只到「答」這一層——<b>為什麼錯，回前面的練習頁點題號看詳解</b>。'
      },

      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '解說影片｜相乘等於0',
        points: [
          '按影片中間的 ▶ 開始播放。',
          '看完按「下一頁」，看下一支。'
        ],
        visual: (h) => driveVideo(h, '1CxEEBb-Je4UYlXMNTkhXkaDNNlDbPkZJ'),
        caption: '要連網路才看得到。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '解說影片｜代進去會成立就是解',
        points: [
          '按影片中間的 ▶ 開始播放。',
          '看完按「下一頁」，看下一支。'
        ],
        visual: (h) => driveVideo(h, '1H33IshPkvc-sFgnoEdNhLbI5YNUloot8'),
        caption: '要連網路才看得到。'
      },
      {
        sec: '4-1', secName: '因式分解法解一元二次方程式',
        title: '解說影片｜看右邊再選工具',
        points: [
          '按影片中間的 ▶ 開始播放。'
        ],
        visual: (h) => driveVideo(h, '1ijTv0WLKsupLUgpmClmL3JWkR5kgF9sI'),
        caption: '要連網路才看得到。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '這一節在做三件事',
        points: [
          '<b>為什麼</b>：\\(x^2+2x-5=0\\) 拆不成兩個整數括號，前一節的方法用不上。',
          '<b>長什麼樣</b>：答案可能帶根號，例如 \\(x=3\\pm\\sqrt5\\)。',
          '<b>做什麼</b>：平方開回去；或先算 \\(b^2-4ac\\)，再代進<span class="k">公式</span>。'
        ],
        formula: { label: '這一節的地圖<span class="pgref">課本 印 170–183</span>', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          h.innerHTML = mapCards([
            ['1', '平方開回去', 'x² ＝ 25 → x ＝ 5 或 x ＝ −5', VIO],
            ['2', '配方（老師示範）', '補上一塊，拼成完全平方——公式就是這樣來的', BLU],
            ['3', '公式解', '先算 b² − 4ac，再代進公式', GRN]
          ]);
        },
        caption: '<b>考試不會給公式</b>：要背起來，也要會代。',
        example: {
          q: '課本溫故啟思：\\(x^2=25\\) 的解？',
          steps: ['\\(5^2=25\\)，\\((-5)^2=25\\) 也是'],
          ans: '\\(x=5\\) 和 \\(x=-5\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '平方開回去，一定有兩個',
        points: [
          '\\(x^2=25\\)：\\(5\\) 和 \\(-5\\) 平方都是 \\(25\\)，寫成 \\(x=\\pm5\\)。',
          '\\(x^2=7\\)：答案是 \\(\\pm\\sqrt7\\)——<b>不是整數也是答案</b>。',
          '\\(x^2=0\\) 兩個解一樣，都是 \\(0\\)；\\(x^2=-4\\) <b>無解</b>（平方不會是負的）。'
        ],
        formula: { label: '平方根概念<span class="pgref">課本 印 170</span>', tex: 'x^2=a\\;(a\\ge0)\\;\\Rightarrow\\;x=\\pm\\sqrt a' },
        visual: (h) => {
          const L = [9, 25, 7, 2, 0, -4];
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>x² ＝ <span class="ival kv">9</span></label>
              <input type="range" class="ks" min="0" max="${L.length - 1}" step="1" value="0">
            </div></div>`;
          videoLinks(h, { title: '平方開回去，一定有兩個', slider: '.ks' }, [['開根號記得正負', VIDEO_ROOT]]);
          const draw = () => {
            const k = L[+h.querySelector('.ks').value], r = Math.sqrt(Math.max(k, 0)), sq = Number.isInteger(r);
            h.querySelector('.kv').textContent = N(k);
            let s = TX(220, 42, `x² ＝ ${N(k)}`, { anchor: 'middle', fs: 26, c: INK });
            let ans, why, col = GRN;
            if (k < 0) { ans = '無解'; why = '正數、負數的平方都是正的，0² ＝ 0'; col = RED; }
            else if (k === 0) { ans = 'x ＝ 0（兩個解一樣）'; why = '＋0 和 −0 都是 0，答案寫一個'; }
            else if (sq) { ans = `x ＝ ${r} 和 x ＝ −${r}`; why = `${r}² ＝ ${k}，(−${r})² ＝ ${k}`; }
            else { ans = `x ＝ ${RT(k)} 和 x ＝ −${RT(k)}`; why = '開不盡，就留著根號'; }
            s += TX(220, 90, ans, { anchor: 'middle', fs: 22, c: col });
            s += TX(220, 122, why, { anchor: 'middle', fs: 14.5, c: GREY });
            const X = (t) => 220 + t * 30, Y = 186;
            s += SV.seg(34, Y, 406, Y, INK, 2);
            for (let t = -6; t <= 6; t++) {
              s += SV.seg(X(t), Y - 5, X(t), Y + 5, INK, 1.4);
              s += TX(X(t), Y + 24, N(t), { anchor: 'middle', fs: 12, c: GREY });
            }
            if (k >= 0) {
              s += `<circle cx="${X(r)}" cy="${Y}" r="7" fill="${GRN}"/>`;
              if (k > 0) s += `<circle cx="${X(-r)}" cy="${Y}" r="7" fill="${GRN}"/>`;
            } else s += TX(220, Y - 16, '數線上找不到', { anchor: 'middle', fs: 14, c: RED });
            h.querySelector('.fig').innerHTML = svg('0 0 440 226', s);
            radBars(h);
          };
          h.querySelector('.ks').oninput = draw;
          draw();
        },
        caption: '口訣：<b>開回去有兩個</b>、\\(0\\) 的兩個一樣、負的沒有。',
        example: {
          q: '\\(x^2=36\\)',
          steps: ['\\(6^2=36\\)、\\((-6)^2=36\\)'],
          ans: '\\(x=\\pm6\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '括號的平方：先開回去，再移項',
        points: [
          '\\((x+2)^2=9\\)：把 \\(x+2\\) 看成一塊，\\(x+2=\\pm3\\)。',
          '再移項：\\(x=-2\\pm3\\)，也就是 \\(x=1\\) 或 \\(x=-5\\)。',
          '⚠ 移項只動常數：\\(x+2=\\pm\\sqrt5\\) 變成 \\(x=-2\\pm\\sqrt5\\)，不是 \\(2\\pm\\sqrt5\\)。'
        ],
        formula: { label: '利用平方根概念<span class="pgref">課本 印 171 例 1</span>', tex: '(x+2)^2=9\\;\\Rightarrow\\;x+2=\\pm3' },
        visual: (h) => {
          SV.stepper(h, '0 0 440 262', [
            {
              t: '把 x ＋ 2 看成一塊', d: k =>
                TX(220, 40, '(x ＋ 2)² ＝ 9', { anchor: 'middle', fs: 23, c: INK }) +
                TX(220, 66, '這一塊的平方是 9', { anchor: 'middle', fs: 13.5, c: GREY, op: k })
            },
            { t: '開回去，記得 ±', d: k => TX(220, 102, 'x ＋ 2 ＝ ±3', { anchor: 'middle', fs: 21, c: BLU, op: k }) },
            { t: '移項：＋2 搬過去變 −2', d: k => TX(220, 138, 'x ＝ −2 ± 3', { anchor: 'middle', fs: 21, c: INK, op: k }) },
            {
              t: '拆成兩個答案', d: k =>
                TX(220, 176, 'x ＝ −2 ＋ 3 ＝ 1　或　x ＝ −2 − 3 ＝ −5', { anchor: 'middle', fs: 17, c: GRN, op: k })
            },
            {
              t: '開不盡也一樣：(x − 3)² ＝ 5', d: k =>
                BOX(30, 196, 380, 54, { r: 12, fill: 'rgba(124,58,237,.07)', stroke: VIO, sw: 2 }) +
                TX(220, 230, `(x − 3)² ＝ 5 → x − 3 ＝ ±${RT(5)} → x ＝ 3 ± ${RT(5)}`, { anchor: 'middle', fs: 15.5, c: VIO })
            }
          ]);
          radBars(h);
          { const sl = h.querySelector('.steps-r'); if (sl) sl.addEventListener('input', () => radBars(h)); }
        },
        caption: '\\(3\\pm\\sqrt5\\) 讀作「3 加減根號 5」，是兩個答案合起來寫。',
        example: {
          q: '\\((x-1)^2=9\\)',
          steps: ['\\(x-1=\\pm3\\)', '\\(x=1\\pm3\\)'],
          ans: '\\(x=4\\) 和 \\(x=-2\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '練習｜平方根概念解方程式',
        points: [
          '括號整塊開回去，記得 \\(\\pm\\)。',
          '移項時只有常數換邊、換號。',
          '開不盡就留根號：\\(\\pm\\sqrt2\\)。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 171 例 1</span>', tex: '(x+2)^2=9\\;\\Rightarrow\\;x+2=\\pm3' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 171', BLU, '解下列各一元二次方程式',
              pItem('印2 ①', '(x-2)^2=25') +
              pItem('印2 ②', '(x+4)^2=2')), '4-2');
        },
        caption: '第 ② 題答案是 \\(x=-4\\pm\\sqrt2\\)，兩個答案合寫成一個。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '前面有係數：先除掉，只留一個括號的平方',
        points: [
          '\\(5(x+1)^2=60\\)：兩邊先除以 \\(5\\)，得 \\((x+1)^2=12\\)。',
          '左邊<b>只剩一個括號的平方</b>，才開回去。',
          '\\(x+1=\\pm\\sqrt{12}\\)，\\(x=-1\\pm2\\sqrt3\\)。'
        ],
        formula: { label: '解型如 k(ax＋b)²＝c<span class="pgref">課本 印 172 例 2</span>', tex: '5(x+1)^2=60\\;\\Rightarrow\\;(x+1)^2=12' },
        visual: (h) => {
          SV.stepper(h, '0 0 440 244', [
            { t: '前面有係數 5', d: k => TX(220, 40, '5(x ＋ 1)² ＝ 60', { anchor: 'middle', fs: 23, c: INK }) },
            {
              t: '兩邊同除以 5', d: k =>
                TX(220, 72, '兩邊同 ÷ 5', { anchor: 'middle', fs: 14, c: GREY, op: k }) +
                TX(220, 104, '(x ＋ 1)² ＝ 12', { anchor: 'middle', fs: 21, c: BLU, op: k })
            },
            {
              t: '開回去', d: k =>
                TX(220, 146, `x ＋ 1 ＝ ±${RT(12)}`, { anchor: 'middle', fs: 20, c: INK }) +
                TX(220, 174, `${RT(12)} ＝ ${RT('4 × 3')} ＝ 2${RT(3)}`, { anchor: 'middle', fs: 14, c: GREY })
            },
            { t: '移項', d: k => TX(220, 218, `x ＝ −1 ± 2${RT(3)}`, { anchor: 'middle', fs: 21, c: GRN }) }
          ]);
          radBars(h);
          { const sl = h.querySelector('.steps-r'); if (sl) sl.addEventListener('input', () => radBars(h)); }
        },
        caption: '口訣：<b>左邊只能留一個括號的平方</b>，前面的數、後面的數都先處理掉。',
        example: {
          q: '\\(3(x+2)^2=27\\)',
          steps: ['同除 \\(3\\)：\\((x+2)^2=9\\)', '\\(x+2=\\pm3\\)'],
          ans: '\\(x=1\\) 和 \\(x=-5\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '練習｜先除掉係數再開',
        points: [
          '第 ① 題先除以 \\(2\\)。',
          '第 ② 題先把 \\(+30\\) 移過去，再除以 \\(-2\\)。',
          '右邊變成 \\(0\\)：括號只能是 \\(0\\)。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 172 例 2</span>', tex: '5(x+1)^2=60\\;\\Rightarrow\\;(x+1)^2=12' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 172', BLU, '解下列各一元二次方程式',
              pItem('印3 ①', '2(x-3)^2=10') +
              pItem('印3 ②', '-2(7x-1)^2+30=30')), '4-2');
        },
        caption: '第 ② 題整理完是 \\((7x-1)^2=0\\)，兩個解一樣，答案寫 \\(x=\\frac17\\)。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '配方：補上一塊，拼成正方形（看懂就好）',
        points: [
          '\\(x^2+6x\\)：把 \\(6x\\) 分成兩條 \\(3x\\)，貼在正方形的右邊和下面。',
          '右下角缺一塊 \\(3\\times3=9\\)，補上就是 \\((x+3)^2\\)。',
          '規則：補上「\\(x\\) 的係數的一半」的平方——這叫<span class="k">配方</span>。'
        ],
        formula: { label: '配方<span class="pgref">課本 印 173、174 例 3</span>', tex: 'x^2+6x+3^2=(x+3)^2' },
        visual: (h) => {

          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>x² ＋ <span class="ival mv">6</span>x</label>
              <input type="range" class="ms" min="1" max="5" step="1" value="3">
            </div></div>`;
          const draw = () => {
            const hf = +h.querySelector('.ms').value, X = 116, u = 16, d = hf * u, x0 = 50, y0 = 40;
            h.querySelector('.mv').textContent = 2 * hf;
            let s = `<rect x="${x0}" y="${y0}" width="${X}" height="${X}" fill="${BLU}" opacity=".16" stroke="${BLU}" stroke-width="2"/>`;
            s += TX(x0 + X / 2, y0 + X / 2 + 7, 'x²', { anchor: 'middle', fs: 20, c: BLU });
            s += `<rect x="${x0 + X}" y="${y0}" width="${d}" height="${X}" fill="${AMB}" opacity=".2" stroke="${AMB}" stroke-width="2"/>`;
            s += `<rect x="${x0}" y="${y0 + X}" width="${X}" height="${d}" fill="${AMB}" opacity=".2" stroke="${AMB}" stroke-width="2"/>`;
            s += TX(x0 + X + d / 2, y0 + X / 2 + 6, `${hf}x`, { anchor: 'middle', fs: 14, c: AMB });
            s += TX(x0 + X / 2, y0 + X + d / 2 + 5, `${hf}x`, { anchor: 'middle', fs: 14, c: AMB });
            s += `<rect x="${x0 + X}" y="${y0 + X}" width="${d}" height="${d}" fill="${GRN}" opacity=".3" stroke="${GRN}" stroke-width="2" stroke-dasharray="5 4"/>`;
            s += TX(x0 + X / 2, y0 - 8, 'x', { anchor: 'middle', fs: 14, c: GREY });
            s += TX(x0 + X + d / 2, y0 - 8, `${hf}`, { anchor: 'middle', fs: 14, c: GREY });
            s += TX(x0 + X + d + 10, y0 + X + d / 2 + 5, `補 ${hf * hf}`, { fs: 14, c: GRN });
            s += TX(330, 84, `x² ＋ ${2 * hf}x`, { anchor: 'middle', fs: 20, c: INK });
            s += TX(330, 122, `＋ ${hf}² （補上 ${hf * hf}）`, { anchor: 'middle', fs: 17, c: GRN });
            s += TX(330, 162, `＝ (x ＋ ${hf})²`, { anchor: 'middle', fs: 21, c: BLU });
            s += TX(220, 262, `${2 * hf}x 的一半是 ${hf}x：補上 ${hf}²，就拼成邊長 x ＋ ${hf} 的正方形`, { anchor: 'middle', fs: 14, c: GREY });
            h.querySelector('.fig').innerHTML = svg('0 0 440 276', s);
          };
          h.querySelector('.ms').oninput = draw;
          draw();
        },
        caption: '配方法<b>不用練熟</b>，看懂公式從哪裡來就好。',
        example: {
          q: '\\(x^2+8x+\\square=(x+\\square)^2\\)',
          steps: ['\\(8\\) 的一半是 \\(4\\)', '補 \\(4^2=16\\)'],
          ans: '\\(16\\)、\\(4\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '練習｜配成完全平方（看懂就好）',
        points: [
          '\\(x\\) 的係數取一半，再平方，就是要補的那一塊。',
          '括號裡填的是「一半」，不是「一半的平方」。',
          '配方<b>看懂就好</b>，不用練熟。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 173、174 例 3</span>', tex: 'x^2+mx+\\left(\\tfrac m2\\right)^2=\\left(x+\\tfrac m2\\right)^2' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 173、174', VIO, '在空格中填入適當的數',
              pText('印4 ①', '\\(x^2+2\\cdot x\\cdot1+\\square=(x+\\square)^2\\)') +
              pText('印4 ②', '\\(x^2+2\\cdot x\\cdot4+\\square=(x+\\square)^2\\)') +
              pText('印5 ①', '\\(x^2-12x+\\square=(x-\\square)^2\\)') +
              pText('印5 ②', '\\(x^2+\\frac13x+\\square=(x+\\square)^2\\)')), '4-2');
        },
        caption: '印 174 ② 的係數是分數：\\(\\frac13\\) 的一半是 \\(\\frac16\\)，補 \\(\\frac1{36}\\)。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '配方法解方程式（看懂就好）',
        points: [
          '\\(x^2-6x-391=0\\)：常數 \\(391\\) 太大，拆不出來。',
          '先把常數移走，兩邊<b>同加</b> \\(3^2\\)：\\((x-3)^2=400\\)。',
          '開回去：\\(x-3=\\pm20\\)，\\(x=23\\) 或 \\(-17\\)。'
        ],
        formula: { label: '配方法解一元二次方程式<span class="pgref">課本 印 175 例 4</span>', tex: 'x^2-6x+9=391+9' },
        visual: (h) => {
          SV.stepper(h, '0 0 440 244', [
            {
              t: '常數移到右邊', d: k =>
                TX(220, 36, 'x² − 6x − 391 ＝ 0', { anchor: 'middle', fs: 21, c: INK }) +
                TX(220, 70, 'x² − 6x ＝ 391', { anchor: 'middle', fs: 20, c: INK, op: k })
            },
            {
              t: '兩邊同加 3²（−6 的一半是 −3）', d: k =>
                TX(220, 110, 'x² − 6x ＋ 9 ＝ 391 ＋ 9', { anchor: 'middle', fs: 20, c: BLU, op: k }) +
                TX(220, 136, '左邊加了 9，右邊也要加 9', { anchor: 'middle', fs: 13.5, c: GREY, op: k })
            },
            {
              t: '左邊是完全平方，開回去', d: k =>
                TX(220, 174, '(x − 3)² ＝ 400　→　x − 3 ＝ ±20', { anchor: 'middle', fs: 19, c: INK, op: k })
            },
            { t: '移項', d: k => TX(220, 218, 'x ＝ 23 或 x ＝ −17', { anchor: 'middle', fs: 21, c: GRN, op: k }) }
          ]);
        },
        caption: '<b>兩邊都要加</b>——只加左邊，等號就不成立了。這一型看懂就好，不必練熟。',
        example: {
          q: '\\(x^2+8x-5=0\\)',
          steps: ['\\(x^2+8x=5\\)，同加 \\(16\\)', '\\((x+4)^2=21\\)'],
          ans: '\\(x=-4\\pm\\sqrt{21}\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '練習｜配方法解（看懂就好）',
        points: [
          '先把常數移走，再兩邊同加「一半的平方」。',
          '二次項係數不是 \\(1\\)：先整個除掉（印 176）。',
          '這幾題<b>看懂就好</b>；學了公式解之後，也可以用公式解。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 175 例 4、印 176 例 5</span>', tex: 'x^2-6x+9=391+9' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 175、176', VIO, '解下列各一元二次方程式',
              pItem('印6 ①', 'x^2+2x-1599=0') +
              pItem('印6 ②', 'x^2-10x+8=0') +
              pItem('印7 ①', '2x^2-8x+4=0') +
              pItem('印7 ②', '-x^2-3x+5=0')), '4-2');
        },
        caption: '解法不限：這四題用公式解一樣算得出來。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '練習｜配方法的變化題（課本隨堂・行有餘力）',
        points: [
          '印 177：已知解，反推常數 \\(k\\)。',
          '印 178：配完右邊是 \\(0\\) 就兩個解一樣（重根）；是負的就<b>無解</b>。',
          '⚠ 這一頁是<b>行有餘力</b>的。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 177 例 6、印 178 例 7</span>', tex: '(x+2)^2=-3\\;\\Rightarrow\\;\\text{無解}' },
        visual: (h) => {
          pMount(h,
            pCard('課本・行有餘力', '印 177、178', GRN, '',
              pText('印8', '以配方法解 \\(x^2-4x+k=0\\)，得 \\(x=2\\pm\\sqrt3\\)，求 \\(k\\)。') +
              pItem('印9 ①', '2x^2+16x=-32') +
              pItem('印9 ②', 'x^2+4x+7=0')), '4-2');
        },
        caption: '印 178 ② 配完是 \\((x+2)^2=-3\\)：平方不會是負的——跟「\\(x^2=-4\\) 無解」同一句話。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '先問右邊是 0 嗎，再抄 a、b、c',
        points: [
          '\\(x^2+3x=-2\\) 直接抄會以為 \\(c=0\\)——<b>先移項</b>：\\(x^2+3x+2=0\\)，\\(c=2\\)。',
          '負號跟著抄：\\(x^2-5x-4=0\\) 的 \\(b=-5\\)，不是 \\(5\\)。',
          '少一項就是 \\(0\\)：\\(3x^2-4=0\\) 的 \\(b=0\\)。'
        ],
        formula: { label: '整理成標準式<span class="pgref">課本 印 181 例 8</span>', tex: 'x^2+3x=-2\\;\\Rightarrow\\;x^2+3x+2=0' },
        visual: (h) => abcView(h, [
          { e: 'x² ＋ 3x ＝ −2', z: 'x² ＋ 3x ＋ 2 ＝ 0', a: 1, b: 3, c: 2 },
          { e: '2x² − 5x ＝ 0', z: null, a: 2, b: -5, c: 0 },
          { e: '3x² − 4 ＝ 0', z: null, a: 3, b: 0, c: -4 },
          { e: 'x² − 5x − 4 ＝ 0', z: null, a: 1, b: -5, c: -4 },
          { e: 'x² ＋ 3 ＝ −2x', z: 'x² ＋ 2x ＋ 3 ＝ 0', a: 1, b: 2, c: 3 }
        ]),
        caption: '抄錯 \\(a\\)、\\(b\\)、\\(c\\)，後面算得再好都是錯的——跟 4-1 同一條規矩：先問右邊是不是 \\(0\\)。',
        example: {
          q: '\\(2x^2=7x-3\\) 的 \\(a\\)、\\(b\\)、\\(c\\)？',
          steps: ['移項：\\(2x^2-7x+3=0\\)'],
          ans: '\\(a=2,\\ b=-7,\\ c=3\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '第一步：先背 b² − 4ac',
        points: [
          '先會背這一個就好：<b>\\(b\\) 平方，減 \\(4ac\\)</b>。它叫做<span class="k">判別式</span>。',
          '把 \\(a\\)、\\(b\\)、\\(c\\) 代進去，算出<b>一個數</b>。',
          '代負數要加括號：\\((-5)^2=25\\)，\\(-4\\times1\\times(-4)=+16\\)。'
        ],
        formula: { label: '判別式<span class="pgref">課本 印 180</span>', tex: 'b^2-4ac' },
        visual: (h) => {

          const eq = (y, e, abc, k) =>
            TX(36, y, e, { fs: 17, c: INK, op: k }) +
            TX(404, y, abc, { anchor: 'end', fs: 14.5, c: VIO, op: k });
          SV.stepper(h, '0 0 440 276', [
            {
              t: '唸三次：b 平方，減 4ac', d: k =>
                BOX(100, 8, 240, 56, { r: 14, fill: 'rgba(37,99,235,.08)', stroke: BLU, sw: 2 }) +
                TX(220, 46, 'b² − 4ac', { anchor: 'middle', fs: 27, c: BLU })
            },
            {
              t: '都是正數：直接代', d: k =>
                eq(98, 'x² ＋ 5x ＋ 6 ＝ 0', 'a ＝ 1　b ＝ 5　c ＝ 6', k) +
                TX(36, 126, '5² − 4 × 1 × 6 ＝ 25 − 24 ＝ 1', { fs: 17, c: GRN, op: k })
            },
            {
              t: '有負數：先加括號再算', d: k =>
                SV.seg(36, 144, 404, 144, LINE, 1.4) +
                eq(172, 'x² − 5x − 4 ＝ 0', 'a ＝ 1　b ＝ −5　c ＝ −4', k) +
                TX(36, 200, '(−5)² − 4 × 1 × (−4) ＝ 25 ＋ 16 ＝ 41', { fs: 17, c: GRN, op: k })
            },
            {
              t: '算出來的數，還不是 x', d: k =>
                BOX(36, 220, 368, 46, { r: 12, fill: 'rgba(217,119,6,.10)', stroke: AMB, sw: 2, op: k }) +
                TX(220, 249, '1 和 41 都不是 x，是用來看「有幾個解」', { anchor: 'middle', fs: 16, c: INK, op: k })
            }
          ]);
        },
        caption: '\\(b^2\\) 一定不是負的；後面那一段，\\(a\\)、\\(c\\) 一正一負時會變成<b>加</b>。',
        example: {
          q: '\\(x^2-6x+5=0\\) 的 \\(b^2-4ac\\)？',
          steps: ['\\(a=1,\\ b=-6,\\ c=5\\)', '\\((-6)^2-4\\times1\\times5=36-20\\)'],
          ans: '\\(16\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '看 b² − 4ac：有幾個解',
        points: [
          '這個數等一下要<b>開根號</b>，所以先看它是正的、\\(0\\)、還是負的。',
          '正的 → 開回去有 \\(\\pm\\)，<b>兩個解</b>；\\(0\\) → \\(\\pm0\\)，<b>兩個解一樣</b>（重根）。',
          '負的 → 沒有數的平方是負的，<b>無解</b>，不用再往下算。'
        ],
        formula: { label: '負的就停<span class="pgref">課本 印 180、181 例 8</span>', tex: 'b^2-4ac\\lt 0\\;\\Rightarrow\\;\\text{無解}' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>常數項 c ＝ <span class="ival cv">−3</span></label>
              <input type="range" class="cs" min="-3" max="3" step="1" value="-3">
            </div></div>`;
          const draw = () => {
            const c = +h.querySelector('.cs').value, D = 4 - 4 * c;
            h.querySelector('.cv').textContent = N(c);
            const eq = c === 0 ? 'x² ＋ 2x ＝ 0' : `x² ＋ 2x ${c > 0 ? '＋' : '−'} ${Math.abs(c)} ＝ 0`;
            let s = TX(220, 38, eq, { anchor: 'middle', fs: 22, c: INK });
            s += TX(220, 74, `b² − 4ac ＝ 2² − 4 × 1 × ${c < 0 ? '(' + N(c) + ')' : c} ＝ ${N(D)}`, { anchor: 'middle', fs: 16, c: BLU });
            const X = (t) => 220 + t * 11;
            s += `<rect x="${X(-8)}" y="100" width="${X(0) - X(-8)}" height="22" fill="${RED}" opacity=".18"/>`;
            s += `<rect x="${X(0)}" y="100" width="${X(16) - X(0)}" height="22" fill="${GRN}" opacity=".18"/>`;
            s += SV.seg(X(0), 94, X(0), 128, INK, 2);
            s += TX(X(0), 144, '0', { anchor: 'middle', fs: 13, c: INK });
            s += TX(X(-4), 116, '負的', { anchor: 'middle', fs: 12.5, c: RED });
            s += TX(X(10), 116, '正的', { anchor: 'middle', fs: 12.5, c: GRN });
            s += `<polygon points="${X(D) - 8},90 ${X(D) + 8},90 ${X(D)},100" fill="${D < 0 ? RED : D === 0 ? AMB : GRN}"/>`;
            const col = D < 0 ? RED : D === 0 ? AMB : GRN;
            s += BOX(30, 160, 380, 64, { r: 12, fill: D < 0 ? '#fdeef2' : 'rgba(5,150,105,.08)', stroke: col, sw: 2 });
            s += TX(220, 186, D < 0 ? '是負的 → 停，寫「無解」' : D === 0 ? '是 0 → 兩個解一樣（重根）' : '是正的 → 兩個不一樣的解',
              { anchor: 'middle', fs: 16, c: col });
            s += TX(220, 212, D < 0 ? '沒有數的平方是負的，開不出來' : D === 0 ? '＋0 和 −0 一樣' : `開回去有兩個：＋${RT(D)} 和 −${RT(D)}`, { anchor: 'middle', fs: 16, c: D < 0 ? GREY : INK });
            h.querySelector('.fig').innerHTML = svg('0 0 440 236', s);
            radBars(h);
          };
          h.querySelector('.cs').oninput = draw;
          draw();
        },
        caption: '拖到 \\(c=1\\)：剛好是 \\(0\\)；再往右就變成負的，無解。',
        example: {
          q: '\\(x^2+3=-2x\\)（課本例 8 ③）',
          steps: ['移項：\\(x^2+2x+3=0\\)', '\\(b^2-4ac=4-12=-8\\lt 0\\)'],
          ans: '負的，無解'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '三種情形：正、0、負',
        points: [
          '\\(b^2-4ac>0\\)：兩個<b>不一樣</b>的解（課本寫相異根）。',
          '\\(b^2-4ac=0\\)：兩個解一樣，只寫一個（課本寫<b>重根</b>）。',
          '\\(b^2-4ac\\lt 0\\)：<b>無解</b>。'
        ],
        formula: { label: '判別式<span class="pgref">課本 印 180・習作 印 55</span>', tex: 'b^2-4ac\\;\\to\\;\\text{正、}0\\text{、負}' },
        visual: (h) => {

          const row = (y, sym, t, ex, col) =>
            BOX(20, y, 400, 68, { r: 14, fill: '#fff', stroke: col, sw: 2 }) +
            BOX(30, y + 10, 80, 48, { r: 10, fill: col, stroke: col, op: .14 }) +
            TX(70, y + 42, sym, { anchor: 'middle', fs: 20, c: col }) +
            TX(126, y + 28, t, { fs: 16, c: INK }) +
            TX(126, y + 52, ex, { fs: 13, c: GREY });
          h.innerHTML = svg('0 0 440 250',
            row(6, '＞ 0', '兩個不一樣的解', '例：x² − 5x − 4 ＝ 0，b² − 4ac ＝ 41', GRN) +
            row(88, '＝ 0', '兩個解一樣（重根）', '例：4x² ＋ 12x ＋ 9 ＝ 0，b² − 4ac ＝ 0', AMB) +
            row(170, '＜ 0', '無解', '例：x² ＋ 2x ＋ 3 ＝ 0，b² − 4ac ＝ −8', RED));
        },
        caption: '只看正負，還不用解出 \\(x\\)。',
        example: {
          q: '\\(x^2+6x+9=0\\) 有幾個解？',
          steps: ['\\(6^2-4\\times1\\times9=36-36=0\\)'],
          ans: '兩個解一樣（重根）'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '練習｜只算 b² − 4ac',
        points: [
          '每題寫三樣：\\(a\\)、\\(b\\)、\\(c\\)，\\(b^2-4ac\\)，有幾個解。',
          '<b>先不用解出 \\(x\\)</b>。',
          '\\(b\\)、\\(c\\) 是負的，代進去要加括號。'
        ],
        formula: { label: '照空格填數字<span class="pgref">課本 印 180、181</span>', tex: '(\\;\\;\\;)^2-4\\times(\\;\\;\\;)\\times(\\;\\;\\;)' },
        visual: (h) => {
          discView(h, [
            ['x² ＋ x − 4 ＝ 0', '1² − 4 × 1 × (−4) ＝ 17', '兩個解', GRN],
            ['x² ＋ 10x ＋ 25 ＝ 0', '10² − 4 × 1 × 25 ＝ 0', '兩個解一樣', AMB],
            ['x² − 3x ＋ 4 ＝ 0', '(−3)² − 4 × 1 × 4 ＝ −7', '無解', RED],
            ['2x² − 7x ＋ 3 ＝ 0', '(−7)² − 4 × 2 × 3 ＝ 25', '兩個解', GRN]
          ]);
        },
        caption: '①～③ 算好的數留著，等一下代公式會再用到。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '習作基礎 5：先算 b² − 4ac',
        points: [
          '翻到<b>習作印 55</b>，三題都先只算 \\(b^2-4ac\\)，寫有幾個解。',
          '三題剛好是<b>三種情形</b>，對照旁邊的重點框。',
          '①、② 的數寫在題目旁邊，學了公式再接著解；③ 是負的，<b>直接寫無解</b>。'
        ],
        formula: { label: '照空格填數字<span class="pgref">習作 印 55、56</span>', tex: '(\\;\\;\\;)^2-4\\times(\\;\\;\\;)\\times(\\;\\;\\;)' },
        visual: (h) => {
          discView(h, [
            ['x² ＋ 4x − 3 ＝ 0', '4² − 4 × 1 × (−3) ＝ 28', '兩個解', GRN],
            ['36x² − 12x ＋ 1 ＝ 0', '(−12)² − 4 × 36 × 1 ＝ 0', '兩個解一樣', AMB],
            ['2x² − x ＋ 1 ＝ 0', '(−1)² − 4 × 2 × 1 ＝ −7', '無解', RED]
          ]);
        },
        caption: '再算一題：\\(x^2+3x+2=0\\) 的 \\(b^2-4ac\\) 是多少？有幾個解？'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '公式解：把 a、b、c 代進去',
        points: [
          '\\(a\\)、\\(b\\)、\\(c\\) 和 \\(b^2-4ac\\) 你已經會了，公式只多<b>三樣</b>。',
          '把 \\(b^2-4ac\\) 放進根號，前面寫 \\(-b\\pm\\)，底下寫 \\(2a\\)。',
          '\\(\\pm\\) 拆成兩個答案。<b>考試不會給公式</b>，要背起來。'
        ],
        formula: { label: '一元二次方程式的公式解<span class="pgref">課本 印 180</span>', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          SV.stepper(h, '0 0 440 268', [
            {
              t: '抄 a、b、c', d: k => {
                let s = TX(220, 30, 'x² ＋ 5x ＋ 6 ＝ 0', { anchor: 'middle', fs: 20, c: INK });
                [['a', '1', VIO], ['b', '5', BLU], ['c', '6', AMB]].forEach(([nm, v, col], j) => {
                  const x = 46 + j * 124;
                  s += BOX(x, 46, 100, 50, { r: 12, fill: '#fff', stroke: col, sw: 2, op: k });
                  s += TX(x + 50, 79, `${nm} ＝ ${v}`, { anchor: 'middle', fs: 19, c: col, op: k });
                });
                return s;
              }
            },
            {
              t: '第一步：算 b² − 4ac', d: k =>
                TX(220, 132, 'b² − 4ac ＝ 25 − 24 ＝ 1　正的，有兩個解', { anchor: 'middle', fs: 16, c: BLU, op: k })
            },
            {
              t: '1 放進根號，前面 −b ±，底下 2a', d: k =>
                TX(178, 186, 'x ＝', { anchor: 'end', fs: 20, c: INK }) +
                FR(236, 180, `−5 ± ${RT(1)}`, '2', { fs: 20, w: 104 })
            },
            {
              t: '± 拆成兩個答案', d: k =>
                TX(220, 248, 'x ＝ (−5 ＋ 1) ÷ 2 ＝ −2　或　x ＝ (−5 − 1) ÷ 2 ＝ −3', { anchor: 'middle', fs: 14.5, c: GRN, op: k })
            }
          ]);
          radBars(h);
          { const sl = h.querySelector('.steps-r'); if (sl) sl.addEventListener('input', () => radBars(h)); }
          videoLinks(h, { title: '公式解：把 a、b、c 代進去', slider: '.steps-r' }, [['公式怎麼用', VIDEO_USE], ['如何背公式', VIDEO_MEMO]]);
        },
        caption: '\\(\\sqrt1=1\\)，所以兩個答案都是整數；不是每一題都這麼好算。',
        example: {
          q: '\\(x^2+3x+2=0\\) 用公式解',
          steps: ['\\(a=1,\\ b=3,\\ c=2\\)', '\\(b^2-4ac=9-8=1\\)，\\(x=\\frac{-3\\pm1}{2}\\)'],
          ans: '\\(x=-1\\) 和 \\(x=-2\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '兩條路，同一個答案',
        points: [
          '\\(x^2+6x+5=0\\) 用 4-1 的十字交乘：\\((x+1)(x+5)=0\\)。',
          '用公式解：\\(a=1,\\ b=6,\\ c=5\\)，\\(b^2-4ac=16\\)，\\(x=\\frac{-6\\pm4}{2}\\)。',
          '兩邊都得到 \\(x=-1\\) 或 \\(-5\\)——公式算出來的跟舊方法<b>對得上</b>。'
        ],
        formula: { label: '公式解<span class="pgref">課本 印 179–181</span>', tex: 'x^2+6x+5=0' },
        visual: (h) => {

          SV.stepper(h, '0 0 440 292', [
            {
              t: '4-1 的方法：十字交乘', d: k =>
                TX(108, 24, '十字交乘', { anchor: 'middle', fs: 16, c: VIO }) +
                xcross(16, 30, 1, 1, 1, 5, { k }) +
                TX(108, 196, '(x ＋ 1)(x ＋ 5) ＝ 0', { anchor: 'middle', fs: 15, c: INK, op: k }) +
                TX(108, 226, 'x ＝ −1 或 −5', { anchor: 'middle', fs: 17, c: GRN, op: k })
            },
            {
              t: '這一節的方法：公式解', d: k =>
                SV.seg(220, 10, 220, 236, LINE, 1.6) +
                TX(332, 24, '公式解', { anchor: 'middle', fs: 16, c: BLU }) +
                TX(332, 62, 'a ＝ 1　b ＝ 6　c ＝ 5', { anchor: 'middle', fs: 15, c: INK, op: k }) +
                TX(332, 94, 'b² − 4ac ＝ 36 − 20 ＝ 16', { anchor: 'middle', fs: 14.5, c: INK, op: k }) +
                TX(290, 146, 'x ＝', { anchor: 'end', fs: 17, c: INK, op: k }) +
                FR(348, 140, `−6 ± ${RT(16)}`, '2', { fs: 17, w: 96, op: k }) +
                TX(332, 196, '＝ (−6 ± 4) ÷ 2', { anchor: 'middle', fs: 15, c: INK, op: k }) +
                TX(332, 226, 'x ＝ −1 或 −5', { anchor: 'middle', fs: 17, c: GRN, op: k })
            },
            {
              t: '答案一樣', d: k =>
                BOX(70, 246, 300, 38, { r: 12, fill: 'rgba(5,150,105,.10)', stroke: GRN, sw: 2, op: k }) +
                TX(220, 271, '兩條路，同一個答案', { anchor: 'middle', fs: 17, c: GRN, op: k })
            }
          ]);
          radBars(h);
          { const sl = h.querySelector('.steps-r'); if (sl) sl.addEventListener('input', () => radBars(h)); }
        },
        caption: '拆得開的題目兩種都可以用；拆不開的，就只剩公式解。',
        example: {
          q: '\\(x^2-6x+5=0\\) 兩種方法都試',
          steps: ['分解：\\((x-1)(x-5)=0\\)', '公式：\\(x=\\frac{6\\pm4}{2}\\)'],
          ans: '\\(x=1\\) 和 \\(x=5\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '公式解四格：答案可以帶根號',
        points: [
          '照順序填四格：① 右邊是 \\(0\\) 嗎 ② 抄 \\(a\\)、\\(b\\)、\\(c\\) ③ 算 \\(b^2-4ac\\)，寫有幾個解 ④ 代公式。',
          '\\(x^2-5x-4=0\\)：\\(b^2-4ac=25+16=41\\)，\\(\\sqrt{41}\\) 開不盡就留著。',
          '答案 \\(x=\\frac{5\\pm\\sqrt{41}}{2}\\) <b>就是答案</b>，不是算錯。'
        ],
        formula: { label: '公式解<span class="pgref">課本 印 181 例 8</span>', tex: 'x=\\dfrac{5\\pm\\sqrt{41}}{2}' },
        visual: (h) => {
          const card = (y, hh, n, col, k) =>
            BOX(20, y, 400, hh, { r: 12, fill: '#fff', stroke: col, sw: 2, op: k }) +
            `<circle cx="46" cy="${y + 25}" r="14" fill="${col}" opacity="${.15 * k}"/>` +
            TX(46, y + 31, n, { anchor: 'middle', fs: 16, c: col, op: k });
          SV.stepper(h, '0 0 440 280', [
            {
              t: '① 右邊是 0 嗎？', d: k =>
                card(8, 50, '1', AMB, k) + TX(72, 39, 'x² − 5x − 4 ＝ 0　右邊是 0 ✓', { fs: 16, c: INK, op: k })
            },
            {
              t: '② 抄 a、b、c（負號跟著抄）', d: k =>
                card(66, 50, '2', VIO, k) + TX(72, 97, 'a ＝ 1　b ＝ −5　c ＝ −4', { fs: 16, c: INK, op: k })
            },
            {
              t: '③ 算 b² − 4ac：是正的，兩個解', d: k =>
                card(124, 50, '3', BLU, k) + TX(72, 155, 'b² − 4ac ＝ (−5)² − 4 × 1 × (−4) ＝ 41', { fs: 14.5, c: INK, op: k })
            },
            {
              t: '④ 代公式：開不盡就留著根號', d: k =>
                card(182, 88, '4', GRN, k) + TX(72, 232, '代公式：', { fs: 16, c: INK, op: k }) +
                TX(190, 232, 'x ＝', { anchor: 'end', fs: 20, c: GRN }) +
                FR(250, 226, `5 ± ${RT(41)}`, '2', { fs: 20, c: GRN, w: 112 }) +
                TX(330, 232, '← 就是答案', { fs: 13.5, c: GREY, op: k })
            }
          ]);
          radBars(h);
          { const sl = h.querySelector('.steps-r'); if (sl) sl.addEventListener('input', () => radBars(h)); }
        },
        caption: '第 ③ 格每題都要寫：是負的就停，寫無解；不是負的才往下走。',
        example: {
          q: '\\(x^2-4x+1=0\\)',
          steps: ['\\(b^2-4ac=16-4=12\\)', '\\(x=\\frac{4\\pm\\sqrt{12}}{2}=\\frac{4\\pm2\\sqrt3}{2}\\)'],
          ans: '\\(x=2\\pm\\sqrt3\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '練習｜公式解',
        points: [
          '四格照順序：右邊是 \\(0\\) 嗎 → 抄 \\(a,b,c\\) → 算 \\(b^2-4ac\\) → 代公式。',
          '第 ② 題右邊不是 \\(0\\)，先移項。',
          '這三題的 \\(b^2-4ac\\) 前面算過了，直接拿來用。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 181 例 8</span>', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 181', BLU, '利用公式解求下列各方程式的解',
              pItem('印12 ①', 'x^2+x-4=0') +
              pItem('印12 ②', 'x^2+25=-10x') +
              pItem('印12 續', 'x^2-3x+4=0', '', '印12 ③')), '4-2');
        },
        caption: '考試不會給公式，要背起來；這一頁練<b>抄對 \\(a\\)、\\(b\\)、\\(c\\)</b>。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '練習｜有重根求係數（課本隨堂・行有餘力）',
        points: [
          '「有重根」就是 \\(b^2-4ac=0\\)。',
          '抄 \\(a=2\\)、\\(b=5\\)、\\(c=k\\)，列出 \\(25-8k=0\\)。',
          '⚠ 這一題是<b>行有餘力</b>的。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 182 例 9</span>', tex: 'b^2-4ac=0' },
        visual: (h) => {
          pMount(h,
            pCard('課本・行有餘力', '印 182', GRN, '',
              pText('印13', '\\(2x^2+5x+k=0\\) 有重根，求 \\(k\\)。')), '4-2');
        },
        caption: '答案是分數 \\(\\frac{25}{8}\\)，不是算錯。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '最常錯的三件事',
        points: [
          '三個錯分別出在<b>漏了 ±、沒整理就抄、\\(-b\\) 的符號</b>。',
          '第二個在 4-1 就見過：先問右邊是不是 \\(0\\)。',
          '公式背起來之後，錯多半錯在「抄」和「代」。'
        ],
        formula: { label: '記住這一條<span class="pgref">課本 印 183 重點整理</span>', tex: '\\text{右邊}=0\\;\\to\\;a,b,c\\;\\to\\;b^2-4ac\\;\\to\\;\\text{公式}' },
        visual: (h) => {
          h.innerHTML = xoRows([
            { tag: '漏了 ±', bad: '\\((x-1)^2=9\\)<br>\\(x-1=3\\)，\\(x=4\\)', good: '\\(x-1=\\pm3\\)<br>\\(x=4\\) 或 \\(x=-2\\)' },
            { tag: '沒整理就抄 c', bad: '\\(x^2+3x=-2\\)<br>\\(c=0\\)', good: '先移項：\\(x^2+3x+2=0\\)<br>\\(c=2\\)' },
            { tag: '−b 的符號', bad: '\\(b=-5\\)<br>\\(-b=-5\\)', good: '\\(-b=-(-5)=5\\)' }
          ]);
          MJ(h);
        },
        caption: '\\(-b\\) 那一格建議一定要寫出來：多寫一行，少錯一半。',
        example: {
          q: '下課前一分鐘：\\(x^2-3x-4=0\\) 的 \\(-b\\)？',
          steps: ['\\(b=-3\\)'],
          ans: '\\(-b=3\\)'
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜平方根有兩個',
        points: [
          '\\(b^2=a\\)，\\(b\\) 就是 \\(a\\) 的<b>平方根</b>。',
          '正數的平方根有<b>兩個</b>，一正一負。'
        ],
        formula: { label: '正數的平方根<span class="pgref">重點單 1・課本 印 69</span>', tex: 'b=\\pm\\sqrt a' },
        visual: (h) => {
          bigStep(h, '0 0 440 330', [
            { t: '哪些數的平方是 9？', d: () => CTR(52, '□² ＝ 9', 42) },
            { t: '3 的平方是 9', d: k => CTR(124, '3² ＝ 9', 38, BLU, k) },
            { t: '−3 的平方也是 9', d: k => CTR(188, '(−3)² ＝ 9', 38, BLU, k) },
            {
              t: '兩個合起來寫', d: k =>
                BOX(24, 222, 392, 86, { r: 16, fill: '#fff', stroke: GRN, sw: 3, op: k }) +
                CTR(278, '9 的平方根是 ±3', 38, GRN, k)
            }
          ]);
        }
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜正數，寫 ±',
        points: [
          '右邊是<b>正數</b>：答案有兩個，寫 ±。',
          '開不盡，就<b>留著根號</b>。'
        ],
        formula: { label: '正數開回去<span class="pgref">重點單 1・課本 印 70、170</span>', tex: 'x^2=a\\;\\Rightarrow\\;x=\\pm\\sqrt a' },
        visual: (h) => {
          bigStep(h, '0 0 440 330', [
            {
              t: '先自己寫', d: () => TX(20, 48, '(1) 25 的平方根是', { fs: 32 }) +
                TX(20, 158, '(2) x² ＝ 16', { fs: 32 }) + TX(20, 268, '(3) x² ＝ 5', { fs: 32 })
            },
            { t: '第 (1) 題：5² 和 (−5)² 都是 25', d: k => TX(330, 50, '±5', { fs: 40, c: GRN, op: k }) },
            { t: '第 (2) 題：4² 和 (−4)² 都是 16', d: k => TX(250, 160, 'x ＝ ±4', { fs: 36, c: GRN, op: k }) },
            { t: '第 (3) 題：開不盡，留著根號', d: k => TX(250, 270, `x ＝ ±${RT(5)}`, { fs: 36, c: GRN, op: k }) }
          ]);
          radStep(h);
        }
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜0 和負數',
        points: [
          '\\(x^2=0\\)：只有 \\(0\\) 的平方是 \\(0\\)。',
          '\\(x^2=-4\\)：平方<b>不會是負的</b>。'
        ],
        formula: { label: '先看右邊<span class="pgref">重點單 1・課本 印 69</span>', tex: 'x^2=0\\qquad x^2=-4' },
        visual: (h) => {
          bigStep(h, '0 0 440 330', [
            { t: '先自己寫', d: () => TX(20, 60, '(4) x² ＝ 0', { fs: 36 }) + TX(20, 220, '(5) x² ＝ −4', { fs: 36 }) },
            { t: '第 (4) 題：右邊是 0', d: k => TX(90, 122, 'x ＝ 0', { fs: 42, c: GRN, op: k }) },
            { t: '第 (5) 題：平方不會是負的', d: k => TX(90, 286, '無解', { fs: 42, c: RED, op: k }) }
          ]);
        }
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜括號看成一塊',
        points: [
          '把 \\(x+2\\) 看成<b>一塊</b>。',
          '右邊是正數，開回去<b>寫 ±</b>。'
        ],
        formula: { label: '一塊的平方<span class="pgref">重點單 1・課本 印 171 例 1</span>', tex: '(x+2)^2=9' },
        visual: (h) => {
          bigStep(h, '0 0 440 330', [
            { t: '題目', d: () => CTR(72, '(x ＋ 2)² ＝ 9', 46) },
            {
              t: 'x ＋ 2 看成一塊', d: k =>
                SV.seg(106, 92, 106 + 122 * k, 92, AMB, 6) +
                CTR(166, '一塊² ＝ 9', 40, AMB, k)
            },
            {
              t: '正數開回去，寫 ±', d: k =>
                BOX(50, 214, 340, 90, { r: 16, fill: '#fff', stroke: GRN, sw: 3, op: k }) + CTR(274, 'x ＋ 2 ＝ ±3', 44, GRN, k)
            }
          ]);
        },
        caption: '<span style="font-size:1.3em">配方法最後就是用這一步。</span>'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜砍一半，再平方',
        points: [
          '先把 4 <b>砍一半</b>，填右邊。',
          '再<b>平方</b>，填左邊。'
        ],
        formula: { label: '口訣<span class="pgref">重點單 2・課本 印 174 例 3</span>', tex: 'x^2+4x+\\square=(x+\\square)^2' },
        visual: (h) => {
          const eq = (l, r) => CTR(58, `x² ＋ <tspan fill="${BLU}">4</tspan>x ＋ ${l} ＝ (x ＋ ${r})²`, 34);
          const Q = `<tspan fill="${AMB}">□</tspan>`, A = (v) => `<tspan fill="${GRN}">${v}</tspan>`;
          const half = (k) => CTR(158, '4 的一半是 2', 38, BLU, k) + CTR(200, '填右邊', 24, GREY, k);
          bigStep(h, '0 0 440 330', [
            { t: '中間是 4', d: () => eq(Q, Q) },
            { t: '砍一半，填右邊', d: k => eq(Q, A(2)) + half(k) },
            { t: '再平方，填左邊', d: k => eq(A(4), A(2)) + half(1) + CTR(268, '2² ＝ 4', 38, BLU, k) + CTR(310, '填左邊', 24, GREY, k) }
          ], { acc: false });
        }
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜配方練四題',
        points: [
          '先填右邊：<b>砍一半</b>。',
          '再填左邊：<b>平方</b>。',
          '中間是減的，右邊括號裡也是減。'
        ],
        formula: { label: '照這一題做<span class="pgref">重點單 2・課本 印 173–174</span>', tex: 'x^2+4x+4=(x+2)^2' },
        visual: (h) => {
          fillSteps(h, '0 0 440 330', '先自己填', [
            { t: '第 (1) 題：2 的一半是 1，1² ＝ 1', y: 50, f: B => `(1) x² ＋ 2x ＋ ${B(1)} ＝ (x ＋ ${B(1)})²` },
            { t: '第 (2) 題：6 的一半是 3，3² ＝ 9', y: 130, f: B => `(2) x² ＋ 6x ＋ ${B(9)} ＝ (x ＋ ${B(3)})²` },
            { t: '第 (3) 題：10 的一半是 5，5² ＝ 25', y: 210, f: B => `(3) x² ＋ 10x ＋ ${B(25)} ＝ (x ＋ ${B(5)})²` },
            { t: '第 (4) 題：8 的一半是 4，4² ＝ 16', y: 290, f: B => `(4) x² − 8x ＋ ${B(16)} ＝ (x − ${B(4)})²` }
          ].map(r => ({ x: 8, ...r })), 29);
        }
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜兩邊一起加',
        points: [
          '等號像天平，左右要<b>一樣重</b>。',
          '只加一邊，天平就歪了。'
        ],
        formula: { label: '兩邊都加<span class="pgref">重點單 2・課本 印 175 例 4</span>', tex: '\\text{左邊}+4\\;=\\;\\text{右邊}+4' },
        visual: (h) => {

          const scale = (deg, l, r, msg, col, k) => {
            const cx = 220, cy = 44, R = 128, a = deg * Math.PI / 180;
            const pan = (sgn, name, plus) => {
              const x = cx + sgn * R * Math.cos(a), y = cy - sgn * R * Math.sin(a);
              return SV.seg(x, y, x - 62, y + 104, INK, 3) + SV.seg(x, y, x + 62, y + 104, INK, 3) +
                `<path d="M${x - 72} ${y + 104} Q${x} ${y + 140} ${x + 72} ${y + 104} Z" fill="${LINE}" stroke="${INK}" stroke-width="3"/>` +
                (plus ? BOX(x - 32, y + 54, 64, 48, { r: 8, fill: '#fff', stroke: AMB, sw: 3, op: plus }) +
                  TX(x, y + 88, '＋4', { anchor: 'middle', fs: 28, c: AMB, op: plus }) : '') +
                TX(x, y + 158, name, { anchor: 'middle', fs: 26, c: INK });
            };
            return SV.seg(cx, cy, cx, 250, INK, 4) + SV.seg(cx - 44, 250, cx + 44, 250, INK, 5) +
              SV.seg(cx - R * Math.cos(a), cy + R * Math.sin(a), cx + R * Math.cos(a), cy - R * Math.sin(a), INK, 5) +
              `<circle cx="${cx}" cy="${cy}" r="8" fill="${INK}"/>` + pan(-1, '左邊', l) + pan(1, '右邊', r) +
              CTR(306, msg, 32, col, k);
          };
          bigStep(h, '0 0 440 330', [
            { t: '等號的左右兩邊一樣重', d: () => scale(0, 0, 0, '一樣重', INK, 1) },
            { t: '只有左邊加 4', d: k => scale(12 * k, k, 0, '歪了！', RED, k) },
            { t: '右邊也加 4', d: k => scale(12 * (1 - k), 1, k, '又平衡了', GRN, k) }
          ], { acc: false });
        }
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜配方法例題',
        points: [
          '數字搬到<b>右邊</b>。',
          '中間砍一半、再平方，<b>兩邊都加</b>。',
          '開回去，<b>寫 ±</b>，拆成兩個答案。'
        ],
        formula: { label: '例題<span class="pgref">重點單 3・課本 印 175 隨堂</span>', tex: 'x^2+2x-1599=0' },
        visual: (h) => {
          const row = (y, s, col) => k => TX(36, y, s, { fs: 32, c: col || INK, op: k });
          const one = `<tspan fill="${AMB}">1</tspan>`;
          bigStep(h, '0 0 440 400', [
            { t: '題目', d: row(36, 'x² ＋ 2x − 1599 ＝ 0') },
            { t: '數字搬到右邊', d: row(92, 'x² ＋ 2x ＝ 1599') },
            { t: '2 砍一半是 1，再平方是 1，兩邊都加 1', d: row(148, `x² ＋ 2x ＋ ${one} ＝ 1599 ＋ ${one}`) },
            { t: '左邊寫成括號的平方', d: row(204, '(x ＋ 1)² ＝ 1600') },
            { t: '平方根有兩個', d: row(260, 'x ＋ 1 ＝ ±40') },
            { t: '第一個：x ＋ 1 ＝ 40', d: row(322, 'x ＋ 1 ＝ 40，x ＝ 39', GRN) },
            { t: '第二個：x ＋ 1 ＝ −40', d: row(380, 'x ＋ 1 ＝ −40，x ＝ −41', GRN) }
          ]);
        }
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜配方法練習 1',
        points: [
          '4 砍一半，再平方。',
          '左邊加多少，<b>右邊也加多少</b>。'
        ],
        formula: { label: '練習 1<span class="pgref">重點單 3・課本 印 175</span>', tex: 'x^2+4x-5=0' },
        visual: (h) => {
          fillSteps(h, '0 0 440 350', '先自己填：x² ＋ 4x − 5 ＝ 0', [
            { t: '數字搬到右邊', y: 44, f: B => `x² ＋ 4x ＝ ${B(5)}` },
            { t: '4 砍一半是 2，再平方是 4，兩邊都加 4', y: 114, f: B => `x² ＋ 4x ＋ ${B(4)} ＝ 5 ＋ ${B(4)}` },
            { t: '左邊寫成括號的平方', y: 184, f: B => `(x ＋ ${B(2)})² ＝ ${B(9)}` },
            { t: '開回去，寫 ±', y: 254, f: B => `x ＋ ${B(2)} ＝ ±${B(3)}` },
            { t: '−2 ＋ 3 ＝ 1，−2 − 3 ＝ −5', y: 324, f: B => `x ＝ ${B(1)} 或 x ＝ ${B('−5')}` }
          ], 35);
        }
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜配方法練習 2',
        points: [
          '每一步都自己寫。',
          '中間是 \\(-6x\\)，括號裡也是<b>減</b>。'
        ],
        formula: { label: '練習 2<span class="pgref">重點單 3・課本 印 175</span>', tex: 'x^2-6x-16=0' },
        visual: (h) => {
          const row = (y, s, col) => k => TX(30, y, s, { fs: 34, c: col || INK, op: k });
          bigStep(h, '0 0 440 380', [
            { t: '先自己寫每一步', d: row(40, 'x² − 6x − 16 ＝ 0') },
            { t: '數字搬到右邊', d: row(104, 'x² − 6x ＝ 16') },
            { t: '6 砍一半是 3，再平方是 9，兩邊都加 9', d: row(168, `x² − 6x ＋ <tspan fill="${AMB}">9</tspan> ＝ 16 ＋ <tspan fill="${AMB}">9</tspan>`) },
            { t: '左邊寫成括號的平方', d: row(232, '(x − 3)² ＝ 25') },
            { t: '開回去，寫 ±', d: row(296, 'x − 3 ＝ ±5') },
            { t: '3 ＋ 5 ＝ 8，3 − 5 ＝ −2', d: row(360, 'x ＝ 8 或 x ＝ −2', GRN) }
          ]);
        }
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜找出 a、b、c',
        points: [
          '\\(a\\) 跟著 \\(x^2\\)，\\(b\\) 跟著 \\(x\\)，\\(c\\) 是後面的數字。',
          '前面的<b>負號一起抄</b>。',
          '\\(x^2\\) 前面沒寫數字，就是 <b>1</b>。'
        ],
        formula: { label: '先排成這樣<span class="pgref">重點單 4・課本 印 156、181</span>', tex: 'ax^2+bx+c=0' },
        visual: (h) => {
          const T = (t, c) => `<tspan fill="${c}">${t}</tspan>`;
          const cell = (j, nm, v, col, k) => {
            const x = 14 + j * 140;
            return BOX(x, 190, 132, 120, { r: 16, stroke: col, sw: 3, op: k }) +
              TX(x + 66, 230, `${nm} ＝`, { anchor: 'middle', fs: 28, c: col, op: k }) +
              TX(x + 66, 288, v, { anchor: 'middle', fs: 48, c: col, op: k });
          };
          bigStep(h, '0 0 440 330', [
            {
              t: '上下對著看', d: () =>
                CTR(50, `${T('a', VIO)}x² ＋ ${T('b', BLU)}x ＋ ${T('c', AMB)} ＝ 0`, 38) +
                CTR(136, `x² ${T('− 5', BLU)}x ＋ ${T('6', AMB)} ＝ 0`, 42)
            },
            { t: 'x² 前面沒寫數字，就是 1', d: k => cell(0, 'a', '1', VIO, k) },
            { t: 'x 前面是 −5，負號一起抄', d: k => cell(1, 'b', '−5', BLU, k) },
            { t: '後面的數字是 6', d: k => cell(2, 'c', '6', AMB, k) }
          ]);
        },
        caption: '<span style="font-size:1.3em">這裡的 \\(a\\)、\\(b\\) 是方程式的係數，和平方根的 \\(a\\)、\\(b\\) 沒有關係。</span>'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜背判別式',
        points: [
          '先唸三次。',
          '蓋住，默寫 <b>2 次</b>。'
        ],
        visual: (h) => {
          const show = (col) => k => BOX(30, 60, 380, 170, { r: 22, fill: '#fff', stroke: col, sw: 4, op: k }) + CTR(170, 'b² − 4ac', 72, col, k);
          const hide = (n) => () => BOX(30, 60, 380, 170, { r: 22, fill: '#fff', stroke: AMB, sw: 4, dash: '12 9' }) + CTR(160, `默寫第 ${n} 次`, 44, AMB);
          bigStep(h, '0 0 440 290', [
            { t: '唸三次：b 平方，減 4ac', d: show(BLU) },
            { t: '蓋住，寫在重點單上', d: hide(1) },
            { t: '對答案', d: show(GRN) },
            { t: '再蓋住，再寫一次', d: hide(2) },
            { t: '對答案', d: show(GRN) }
          ], { acc: false });
        },
        caption: '<span style="font-size:1.3em">重點單 5・課本 印 180</span>'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜看正負',
        points: [
          '判別式是<b>正的</b>、<b>0</b>、還是<b>負的</b>？',
          '三種情形，三個答案。'
        ],
        formula: { label: '判別式<span class="pgref">重點單 5・課本 印 180</span>', tex: 'b^2-4ac' },
        visual: (h) => {
          const R3 = [['＞ 0', '兩個不一樣的解', GRN], ['＝ 0', '兩個解一樣（重根）', AMB], ['＜ 0', '無解', RED]];
          bigStep(h, '0 0 440 372', [
            {
              t: '先自己填', d: () => R3.map(([s, , col], i) =>
                BOX(10, 6 + i * 122, 420, 112, { r: 16, stroke: col, sw: 3 }) +
                TX(30, 48 + i * 122, `b² − 4ac ${s.replace('<', '&lt;')}`, { fs: 32, c: INK })).join('')
            },
            ...R3.map(([, n, col], i) => ({
              t: ['是正的：開根號有 ＋、− 兩個', '是 0：＋0 和 −0 一樣', '是負的：開不出來'][i],
              d: k => TX(30, 100 + i * 122, `→ ${n}`, { fs: 36, c: col, op: k })
            }))
          ]);
        }
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜有幾個解？①',
        points: [
          '\\(b\\) 是負的，代進去要<b>加括號</b>。',
          '\\((-5)^2=25\\)，不是 \\(-25\\)。'
        ],
        formula: { label: '算判別式<span class="pgref">重點單 5・課本 印 181 例 8</span>', tex: 'x^2-5x+6=0' },
        visual: (h) => {
          discPage(h, { e: 'x² − 5x ＋ 6 ＝ 0', abc: [1, -5, 6], sub: '(−5)² − 4 × 1 × 6', calc: '＝ 25 − 24 ＝ 1', n: '兩個不一樣的解', col: GRN });
        },
        caption: '<span style="font-size:1.3em">算出來的數字不是 \\(x\\)，它只告訴你有幾個解。</span>'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜有幾個解？②',
        points: [
          '照順序：抄、代、算、看。',
          '算完要寫出<b>有幾個解</b>。'
        ],
        formula: { label: '算判別式<span class="pgref">重點單 5・課本 印 181 例 8</span>', tex: 'x^2+6x+9=0' },
        visual: (h) => {
          discPage(h, { e: 'x² ＋ 6x ＋ 9 ＝ 0', abc: [1, 6, 9], sub: '6² − 4 × 1 × 9', calc: '＝ 36 − 36 ＝ 0', n: '兩個解一樣（重根）', col: AMB });
        },
        caption: '<span style="font-size:1.3em">算出來的數字不是 \\(x\\)，它只告訴你有幾個解。</span>'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜有幾個解？③',
        points: [
          '\\(x^2\\) 和 \\(x\\) 前面都沒寫數字，都是 <b>1</b>。',
          '沒寫數字，<b>不是 0</b>。'
        ],
        formula: { label: '算判別式<span class="pgref">重點單 5・課本 印 181 例 8</span>', tex: 'x^2+x+3=0' },
        visual: (h) => {
          discPage(h, { e: 'x² ＋ x ＋ 3 ＝ 0', abc: [1, 1, 3], sub: '1² − 4 × 1 × 3', calc: '＝ 1 − 12 ＝ −11', n: '無解', col: RED });
        },
        caption: '<span style="font-size:1.3em">算出來的數字不是 \\(x\\)，它只告訴你有幾個解。</span>'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜有幾個解？④',
        points: [
          '這一題 \\(a=2\\)，不是 1。',
          '\\(4ac\\) 是<b>三個數</b>乘起來。'
        ],
        formula: { label: '算判別式<span class="pgref">重點單 5・課本 印 181 例 8</span>', tex: '2x^2-7x+3=0' },
        visual: (h) => {
          discPage(h, { e: '2x² − 7x ＋ 3 ＝ 0', abc: [2, -7, 3], sub: '(−7)² − 4 × 2 × 3', calc: '＝ 49 − 24 ＝ 25', n: '兩個不一樣的解', col: GRN });
        },
        caption: '<span style="font-size:1.3em">算出來的數字不是 \\(x\\)，它只告訴你有幾個解。</span>'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜公式解的頭尾',
        points: [
          '「分子是<b>負 b</b>，加減根號<b>判別式</b>，分母是 <b>2a</b>」',
          '判別式是負的就停，寫「<b>無解</b>」。'
        ],
        formula: { label: '公式解<span class="pgref">重點單 6・課本 印 180</span>', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          bigStep(h, '0 0 440 330', [
            {
              t: '根號裡面就是判別式，你已經會了', d: () =>
                TX(12, 134, 'x ＝', { fs: 40 }) + SV.seg(96, 122, 430, 122, INK, 4) +
                TX(218, 98, RT('b² − 4ac'), { fs: 42, c: BLU })
            },
            { t: '頭：分子是負 b，加減', d: k => TX(98, 98, '−b ±', { fs: 42, c: VIO, op: k }) },
            { t: '尾：分母是 2a', d: k => TX(263, 176, '2a', { anchor: 'middle', fs: 42, c: AMB, op: k }) },
            {
              t: '判別式是負的，就不用往下算', d: k =>
                BOX(20, 226, 400, 84, { r: 16, fill: '#fff', stroke: RED, sw: 3, op: k }) + CTR(279, '判別式是負的 → 無解', 34, RED, k)
            }
          ]);
          radStep(h);
        },
        caption: '<span style="font-size:1.3em">公式怎麼來的：課本 印 179。</span>'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜公式解：一起做',
        points: [
          '\\(-b\\) 是 \\(-(-5)=5\\)。',
          '判別式前面算過了，是 <b>1</b>。'
        ],
        formula: { label: '一起做<span class="pgref">重點單 6・課本 印 181 例 8</span>', tex: 'x^2-5x+6=0' },
        visual: (h) => {
          bigStep(h, '0 0 440 390', [
            { t: '題目：a ＝ 1，b ＝ −5，c ＝ 6', d: () => CTR(40, 'x² − 5x ＋ 6 ＝ 0', 34) },
            {
              t: '代進公式，判別式是 1', d: k => TX(30, 122, 'x ＝', { fs: 34, op: k }) +
                FR(230, 112, `−(−5) ± ${RT(1)}`, '2 × 1', { fs: 34, w: 230, op: k })
            },
            { t: '−(−5) ＝ 5，根號 1 是 1', d: k => TX(30, 232, 'x ＝', { fs: 34, op: k }) + FR(180, 222, '5 ± 1', '2', { fs: 34, w: 130, op: k }) },
            {
              t: '6 ÷ 2 ＝ 3，4 ÷ 2 ＝ 2', d: k =>
                BOX(30, 296, 380, 78, { r: 16, fill: '#fff', stroke: GRN, sw: 3, op: k }) + CTR(347, 'x ＝ 3 或 x ＝ 2', 38, GRN, k)
            }
          ]);
          radStep(h);
        }
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜公式解：練習 1',
        points: [
          '分母是 \\(2a=2\\times2=4\\)。',
          '兩個答案，一個可能是<b>分數</b>。'
        ],
        formula: { label: '練習 1<span class="pgref">重點單 6・課本 印 181 例 8</span>', tex: '2x^2-7x+3=0' },
        visual: (h) => {
          bigStep(h, '0 0 440 400', [
            { t: '先自己算：判別式前面算過了，是 25', d: () => CTR(40, '2x² − 7x ＋ 3 ＝ 0', 34) },
            { t: '代進公式', d: k => TX(30, 122, 'x ＝', { fs: 34, op: k }) + FR(200, 112, `7 ± ${RT(25)}`, '4', { fs: 34, w: 170, op: k }) },
            { t: '根號 25 是 5', d: k => TX(30, 232, 'x ＝', { fs: 34, op: k }) + FR(180, 222, '7 ± 5', '4', { fs: 34, w: 130, op: k }) },
            {
              t: '12 ÷ 4 ＝ 3，2 ÷ 4 ＝ 1/2', d: k =>
                BOX(30, 288, 380, 104, { r: 16, fill: '#fff', stroke: GRN, sw: 3, op: k }) +
                TX(76, 352, 'x ＝ 3 或 x ＝', { fs: 36, c: GRN, op: k }) + FR(334, 340, '1', '2', { fs: 34, c: GRN, w: 34, op: k })
            }
          ]);
          radStep(h);
        }
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '重點回顧｜公式解：練習 2',
        points: [
          '開不盡，根號要<b>化到最簡</b>。',
          '上下同除以 2，<b>兩項都要除</b>。'
        ],
        formula: { label: '練習 2<span class="pgref">重點單 6・化簡看課本 印 81</span>', tex: 'x^2+4x+1=0' },
        visual: (h) => {
          bigStep(h, '0 0 440 400', [
            { t: '先自己算：a ＝ 1，b ＝ 4，c ＝ 1', d: () => CTR(40, 'x² ＋ 4x ＋ 1 ＝ 0', 34) },
            { t: '判別式：16 − 4 ＝ 12，代進公式', d: k => TX(30, 122, 'x ＝', { fs: 34, op: k }) + FR(210, 112, `−4 ± ${RT(12)}`, '2', { fs: 34, w: 190, op: k }) },
            { t: '根號 12 ＝ 2 倍根號 3', d: k => TX(30, 232, 'x ＝', { fs: 34, op: k }) + FR(210, 222, `−4 ± 2${RT(3)}`, '2', { fs: 34, w: 190, op: k }) },
            {
              t: '−4 ÷ 2 ＝ −2，2 ÷ 2 ＝ 1', d: k =>
                BOX(60, 300, 320, 84, { r: 16, fill: '#fff', stroke: GRN, sw: 3, op: k }) + CTR(355, `x ＝ −2 ± ${RT(3)}`, 40, GRN, k)
            }
          ]);
          radStep(h);
        }
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '練習｜習作（基礎 1、2）',
        points: [
          '從這裡開始是<b>習作</b>，一路做到本節結束。',
          '基礎 1 ① <b>每個人都要做完</b>：平方開回去，兩個答案。',
          '基礎 2 是配方，<b>看懂就好</b>。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 171–174</span>', tex: '(x+3)^2=7\\;\\Rightarrow\\;x+3=\\pm\\sqrt7' },
        visual: (h) => {
          pMount(h,
            pCard('習作・基礎練習', '印 53', AMB, '解下列各一元二次方程式',
              pItem('基礎1 ①', '(x+3)^2=7')) +
            pCard('習作・行有餘力', '印 53', GRN, '',
              pItem('基礎1 ②', '-2(5x-2)^2+18=0')) +
            pCard('習作', '印 53', VIO, '填入適當的數',
              pText('基礎2 ①', '\\(x^2+16x+(\\square)^2=(x+\\square)^2\\)') +
              pText('基礎2 ②', '\\(x^2-9x+(\\square)^2=(x-\\square)^2\\)') +
              pText('基礎2 ③', '\\(x^2+\\frac25x+(\\square)^2=(x+\\square)^2\\)')), '4-2');
        },
        caption: '基礎 1 ② 先移 \\(18\\)、再除以 \\(-2\\)：\\((5x-2)^2=9\\)。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '練習｜習作（基礎 3：配方法，看懂就好）',
        points: [
          '常數先移走，再兩邊同加「一半的平方」。',
          '③ 二次項係數是 \\(2\\)、④ 是 \\(5\\)：先整個除掉。',
          '配方法<b>看懂就好</b>；用公式解算一樣得到答案。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 175、176</span>', tex: 'x^2+10x+25=875+25' },
        visual: (h) => {
          pMount(h,
            pCard('習作', '印 54', VIO, '利用配方法解',
              pItem('基礎3 ①', 'x^2+10x-875=0') +
              pItem('基礎3 ②', 'x^2-6x=6') +
              pItem('基礎3 ③', '2x^2-12x-8=0') +
              pItem('基礎3 ④', '5x^2+4x+\\tfrac45=0')), '4-2');
        },
        caption: '① 的常數 \\(875\\) 很大：同加 \\(25\\) 之後是 \\((x+5)^2=900\\)，\\(\\sqrt{900}=30\\)。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '練習｜習作（基礎 4、5）',
        points: [
          '基礎 5 <b>每個人都要做完</b>：\\(b^2-4ac\\) 前面算過，是 \\(28\\)、\\(0\\)、\\(-7\\)。①、② 接著代公式，③ 直接寫無解。',
          '① \\(\\sqrt{28}=2\\sqrt7\\)，<b>一定要化簡</b>：\\(\\frac{-4\\pm2\\sqrt7}{2}=-2\\pm\\sqrt7\\)，兩項都要除以 \\(2\\)。',
          '基礎 4 是行有餘力：已知解，反推 \\(a\\)。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 181 例 8</span>', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => {
          pMount(h,
            pCard('習作・行有餘力', '印 55', GRN, '',
              pText('基礎4', '以配方法解 \\(x^2-14x+a=0\\)，得 \\(x=7\\pm\\sqrt{11}\\)，求 \\(a\\)。')) +
            pCard('習作・基礎練習', '印 55、56', AMB, '利用公式解',
              pItem('基礎5 ①', 'x^2+4x-3=0') +
              pItem('基礎5 ②', '36x^2-12x+1=0') +
              pItem('基礎5 ③', '2x^2-x+1=0')), '4-2');
        },
        caption: '考試不會給公式。先抄 \\(a\\)、\\(b\\)、\\(c\\)、再算 \\(b^2-4ac\\)，最後才代公式。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '練習｜習作（基礎 6、精熟）',
        points: [
          '基礎 6：「有重根」就是 \\(b^2-4ac=0\\)。',
          '精熟 1：完全平方式——\\(225=15^2\\)，中間項有正、負兩種。',
          '這三題是行有餘力的，做不完不要緊。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 180、182</span>', tex: 'b^2-4ac=0\\;\\Leftrightarrow\\;\\text{重根}' },
        visual: (h) => {
          pMount(h,
            pCard('習作・行有餘力', '印 56', GRN, '',
              pText('基礎6', '\\(6x^2+3x+m=0\\) 有重根，求 \\(m\\)。') +
              pText('精熟1', '\\(x^2+mx+225\\) 是完全平方式，求 \\(m\\)。') +
              pText('精熟2', '\\(x^2-6x+(m+5)=0\\) 有兩相異根，求 \\(m\\) 的範圍。')), '4-2');
        },
        caption: '精熟 2「兩相異根」是 \\(b^2-4ac>0\\)，答案是一個範圍，不是一個數。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '對答案｜習作 ①（基礎 1～3）',
        points: [
          '先<b>交換改</b>：只對答案，不看過程。',
          '答案錯的那幾題，回前面的練習頁<b>點題號看逐行詳解</b>。',
          '按 🔍 <b>放大</b>投成整頁，後排看得比較清楚。'
        ],
        visual: (h) => {
          pAnswerKey(h, '4-2', [
            { label: '基礎 1、2（印 53）', cols: 3, items: [['1 ①', '基礎1 ①'], ['1 ②', '基礎1 ②'], ['2 ①', '基礎2 ①'], ['2 ②', '基礎2 ②'], ['2 ③', '基礎2 ③']] },
            { label: '基礎 3（印 54）', cols: 3, items: [['3 ①', '基礎3 ①'], ['3 ②', '基礎3 ②'], ['3 ③', '基礎3 ③'], ['3 ④', '基礎3 ④']] }
          ]);
        },
        caption: '只到「答」這一層——<b>為什麼錯，回前面的練習頁點題號看詳解</b>。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: '對答案｜習作 ②（基礎 4～6、精熟）',
        points: [
          '先<b>交換改</b>：只對答案，不看過程。',
          '答案錯的那幾題，回前面的練習頁<b>點題號看逐行詳解</b>。',
          '按 🔍 <b>放大</b>投成整頁，後排看得比較清楚。'
        ],
        visual: (h) => {
          pAnswerKey(h, '4-2', [
            { label: '基礎 4、5（印 55、56）', cols: 3, items: [['4', '基礎4'], ['5 ①', '基礎5 ①'], ['5 ②', '基礎5 ②'], ['5 ③', '基礎5 ③']] },
            { label: '基礎 6、精熟（印 56）', cols: 3, items: [['6', '基礎6'], ['精 1', '精熟1'], ['精 2', '精熟2']] }
          ]);
        },
        caption: '只到「答」這一層——<b>為什麼錯，回前面的練習頁點題號看詳解</b>。'
      },

      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: VIDEO_ROOT,
        points: [
          '按影片中間的 ▶ 開始播放。',
          '看完按「下一頁」，看下一支。'
        ],
        visual: (h) => driveVideo(h, '1Oq6YaANALmQnvaTGyVV7O1HsMEeb-sqL', VIDEO_ROOT),
        caption: '要連網路才看得到。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: VIDEO_USE,
        points: [
          '按影片中間的 ▶ 開始播放。',
          '看完按「下一頁」，看下一支。'
        ],
        visual: (h) => driveVideo(h, '1Att5TZlHcrtd_vWrDC_G3eo_pt1wn9gf', VIDEO_USE),
        caption: '要連網路才看得到。'
      },
      {
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
        title: VIDEO_MEMO,
        points: [
          '按影片中間的 ▶ 開始播放。'
        ],
        visual: (h) => driveVideo(h, '1M3pz8woxMqF0ECEfL6qos3ZgVHYRyvgA', VIDEO_MEMO),
        caption: '要連網路才看得到。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '這一節在做三件事',
        points: [
          '<b>是什麼</b>：題目是一段話，要自己<b>列成方程式</b>再解。',
          '<b>怎麼做</b>：設 \\(x\\) → 列式 → 解 → <b>挑掉不合理的答案</b>。',
          '<b>最難的一步</b>：設了 \\(x\\) 之後，別的量怎麼用 \\(x\\) 寫出來。'
        ],
        formula: { label: '這一節的地圖<span class="pgref">課本 印 186–190</span>', tex: '\\text{設}\\;\\to\\;\\text{列}\\;\\to\\;\\text{解}\\;\\to\\;\\text{選}' },
        visual: (h) => {
          h.innerHTML = mapCards([
            ['1', '設未知數', '題目問什麼，就先設什麼是 x', VIO],
            ['2', '列方程式', '用 x 寫出其他的量；相等的兩邊常是面積或畢氏定理', BLU],
            ['3', '解、再挑答案', '解出來的數放回題目裡，合理嗎？', GRN]
          ]);
        },
        caption: '解方程式的方法前兩節都學過了——這一節的重點在<b>列式和挑答案</b>。',
        example: {
          q: '長方形的寬算出來是 \\(-4\\) 公尺，可以嗎？',
          steps: ['寬是長度，不能是負的'],
          ans: '不合理，要捨去'
        }
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '答案合不合理：先學會挑',
        points: [
          '解方程式常得到兩個數，<b>不一定兩個都能用</b>。',
          '長度、人數、價錢不能是負的；人數、班級數要是<b>整數</b>。',
          '還要看題目的條件：例如「每人限購 \\(40\\) 張」。'
        ],
        formula: { label: '選擇適合答案<span class="pgref">課本 印 186</span>', tex: '\\text{放回題目裡，合理嗎？}' },
        visual: (h) => {

          const L = [
            ['長方形的寬', '−4 公尺', 0, '長度不能是負的'],
            ['班級數', '7.5 班', 0, '班級數要是整數'],
            ['每班人數', '25 人', 1, '正整數，說得通'],
            ['每張餐券的價錢', '0 元', 0, '價錢是 0 元，那就不用買了'],
            ['買的餐券張數', '50 張', 0, '題目說每人限購 40 張'],
            ['正方形的邊長', '2 公分', 1, '正的長度，說得通']
          ];
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>第 <span class="ival sv">1</span> 個 / ${L.length}</label>
              <input type="range" class="ss" min="0" max="${L.length - 1}" step="1" value="0">
            </div></div>`;
          const draw = () => {
            const i = +h.querySelector('.ss').value, [nm, v, ok, why] = L[i];
            h.querySelector('.sv').textContent = i + 1;
            let s = BOX(40, 14, 360, 136, { r: 16, fill: '#fff', stroke: LINE, sw: 2 });
            s += TX(220, 52, `算出來：${nm}`, { anchor: 'middle', fs: 16, c: GREY });
            s += TX(220, 112, v, { anchor: 'middle', fs: 38, c: INK });
            s += BOX(80, 170, 280, 46, { r: 12, fill: ok ? 'rgba(5,150,105,.10)' : '#fdeef2', stroke: ok ? GRN : RED, sw: 2 });
            s += TX(220, 200, ok ? '✓ 合理' : '✗ 不合理，捨去', { anchor: 'middle', fs: 19, c: ok ? GRN : RED });
            s += TX(220, 244, why, { anchor: 'middle', fs: 16, c: INK });
            h.querySelector('.fig').innerHTML = svg('0 0 440 258', s);
          };
          h.querySelector('.ss').oninput = draw;
          draw();
        },
        caption: '這一步不用計算，但每一題都要做：課本四步驟的最後一步就是它。',
        example: {
          q: '算出「有 \\(-3\\) 個人」，要怎麼寫？',
          steps: ['人數不能是負的'],
          ans: '\\(-3\\) 不合，捨去'
        }
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '解方程式這一步：四格寫完',
        points: [
          '4-2 的流程卡搬過來用：<b>四格都要寫出來</b>。',
          '第 ③ 格先看有幾個解，是負的就停，寫無解。',
          '第 ④ 格答案有根號，就<b>化到最簡</b>。'
        ],
        formula: { label: '公式解<span class="pgref">課本 印 180、186</span>', tex: 'x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
        visual: (h) => fourCards(h, [
          'x² − 8x ＋ 15 ＝ 0　右邊是 0 ✓', 'a ＝ 1　b ＝ −8　c ＝ 15',
          '(−8)² − 4 × 1 × 15 ＝ 4　兩個解', ['8 ± 2', '2', '→ x ＝ 5 或 x ＝ 3']
        ]),
        caption: '指定的題目四格寫完；其他題用哪一種方法都可以。',
        example: {
          q: '用因式分解對答案：\\(x^2-8x+15=0\\)',
          steps: ['\\((x-3)(x-5)=0\\)'],
          ans: '\\(x=3\\) 或 \\(x=5\\)，一樣'
        }
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '四步驟，拆成五格來寫',
        points: [
          '課本例 1：\\(225\\) 位新生編班，每班人數是班級數的 \\(3\\) 倍少 \\(2\\)。',
          '設班級數 \\(x\\)，<b>先用 \\(x\\) 寫出每班人數</b> \\(3x-2\\)，再列 \\(x(3x-2)=225\\)。',
          '解出 \\(x=9\\) 或 \\(-\\frac{25}{3}\\)，班級數不能是分數、也不能是負的 → \\(9\\) 班。'
        ],
        formula: { label: '數字關係<span class="pgref">課本 印 186 例 1</span>', tex: 'x(3x-2)=225' },
        visual: (h) => {
          const row = (i, lab, txt, col, k, fs) => {
            const y = 10 + i * 52;
            return BOX(10, y, 92, 44, { r: 10, fill: col, stroke: col, op: .14 * (k === undefined ? 1 : k) }) +
              TX(56, y + 28, lab, { anchor: 'middle', fs: 14.5, c: col, op: k }) +
              BOX(110, y, 320, 44, { r: 10, fill: '#fff', stroke: col, sw: 1.8, op: k }) +
              TX(122, y + 28, txt, { fs: fs || 15, c: INK, op: k });
          };
          SV.stepper(h, '0 0 440 272', [
            { t: '① 設未知數：題目問什麼、哪個最好設', d: k => row(0, '設 x', '班級數 ＝ x 班', VIO, k) },
            { t: '② 用 x 寫出其他的量（真正的門檻）', d: k => row(1, '用 x 表示', '每班人數 ＝ (3x − 2) 人', BLU, k) },
            { t: '③ 找出相等的兩邊', d: k => row(2, '等量關係', '班級數 × 每班人數 ＝ 225 → x(3x − 2) ＝ 225', AMB, k, 13.5) },
            { t: '④ 解方程式：四格寫在旁邊', d: k => row(3, '解', 'b² − 4ac ＝ 2704，兩個解 → x ＝ 9 或 −25/3', GRN, k, 14) },
            { t: '⑤ 放回題目裡檢查，寫答案句', d: k => row(4, '檢查', '−25/3 不合 → 9 班，每班 3 × 9 − 2 ＝ 25 人', RED, k, 14) }
          ]);
        },
        caption: '題目問的是<b>每班人數</b>，解出來的 \\(x\\) 是班級數——最後要再算一次，不要答非所問。',
        example: {
          q: '「解」那一格：\\(3x^2-2x-225=0\\)，四格寫完',
          steps: ['\\(a=3,\\ b=-2,\\ c=-225\\)', '\\(b^2-4ac=4+2700=2704\\)，\\(\\sqrt{2704}=52\\)', '\\(x=\\frac{2\\pm52}{6}\\)'],
          ans: '\\(x=9\\) 或 \\(x=-\\frac{25}{3}\\)'
        }
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '練習｜數字關係',
        points: [
          '設甲數 \\(x\\)，乙數就是 \\(2x+3\\)。',
          '相乘是 \\(44\\)：\\(x(2x+3)=44\\)。',
          '題目說兩數是<b>整數</b>，分數的答案要捨去。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 186 例 1</span>', tex: 'x(2x+3)=44' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 186', BLU, '照五格寫：設 x、用 x 表示、等量、解、檢查',
              pText('印1', '甲、乙兩數是整數，乙是甲的 \\(2\\) 倍多 \\(3\\)，兩數相乘是 \\(44\\)，求甲、乙。')), '4-3');
        },
        caption: '課本這一題有填空格，照著五格填就好。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '用 x 表示另一個量',
        points: [
          '兩數和是 \\(10\\)，一個是 \\(x\\)，另一個就是 \\(10-x\\)。',
          '長比寬多 \\(6\\)，寬是 \\(x\\)，長就是 \\(x+6\\)。',
          '\\(30\\) 公尺柵欄圍三邊（一邊靠牆）：兩條邊各 \\(x\\)，第三條是 \\(30-2x\\)。'
        ],
        formula: { label: '用 x 表示其他的量<span class="pgref">課本 印 187 例 2</span>', tex: '\\text{另一邊}=30-2x' },
        visual: (h) => {
          SV.stepper(h, '0 0 440 250', [
            {
              t: '和是 10：一個是 x，另一個是 10 − x', d: k => {
                const x0 = 70, u = 30, a = 4;
                return TX(220, 34, '兩數的和是 10', { anchor: 'middle', fs: 18, c: INK }) +
                  `<rect x="${x0}" y="70" width="${a * u}" height="40" fill="${BLU}" opacity=".2" stroke="${BLU}" stroke-width="2"/>` +
                  `<rect x="${x0 + a * u}" y="70" width="${(10 - a) * u}" height="40" fill="${AMB}" opacity=".2" stroke="${AMB}" stroke-width="2"/>` +
                  TX(x0 + a * u / 2, 96, 'x', { anchor: 'middle', fs: 18, c: BLU }) +
                  TX(x0 + a * u + (10 - a) * u / 2, 96, '10 − x', { anchor: 'middle', fs: 18, c: AMB }) +
                  SV.seg(x0, 60, x0 + 300, 60, GREY, 1.6) + TX(220, 54, '10', { anchor: 'middle', fs: 14, c: GREY }) +
                  TX(220, 170, '一個是 x，另一個就是 10 − x', { anchor: 'middle', fs: 18, c: INK, op: k }) +
                  TX(220, 202, '（一個是 4，另一個就是 6）', { anchor: 'middle', fs: 14, c: GREY, op: k });
              }
            },
            {
              t: '長比寬多 6：寬是 x，長是 x ＋ 6', d: k =>
                TX(220, 34, '長比寬多 6', { anchor: 'middle', fs: 18, c: INK }) +
                `<rect x="110" y="62" width="220" height="96" fill="${GRN}" opacity=".14" stroke="${GRN}" stroke-width="2"/>` +
                TX(98, 116, 'x', { anchor: 'end', fs: 18, c: BLU }) +
                TX(220, 54, 'x ＋ 6', { anchor: 'middle', fs: 18, c: AMB }) +
                TX(220, 196, '寬是 x，長就是 x ＋ 6', { anchor: 'middle', fs: 18, c: INK, op: k }) +
                TX(220, 226, '面積 ＝ x(x ＋ 6)', { anchor: 'middle', fs: 15, c: GREY, op: k })
            },
            {
              t: '柵欄圍三邊：第三條是 30 − 2x', d: k =>
                TX(220, 30, '餐廳（這一邊不用圍）', { anchor: 'middle', fs: 14, c: GREY }) +
                SV.seg(80, 44, 360, 44, INK, 5) +
                SV.seg(120, 44, 120, 144, GRN, 3.2) + SV.seg(320, 44, 320, 144, GRN, 3.2) + SV.seg(120, 144, 320, 144, GRN, 3.2) +
                TX(108, 100, 'x', { anchor: 'end', fs: 18, c: BLU }) +
                TX(332, 100, 'x', { fs: 18, c: BLU }) +
                TX(220, 168, '30 − 2x', { anchor: 'middle', fs: 18, c: AMB }) +
                TX(220, 206, '柵欄 30 ＝ x ＋ x ＋（第三條）', { anchor: 'middle', fs: 17, c: INK, op: k }) +
                TX(220, 234, '兩條 x 先扣掉，剩下的才是第三條', { anchor: 'middle', fs: 14, c: GREY, op: k })
            }
          ], { acc: false });
        },
        caption: '這一步是整節真正的門檻：<b>寫得出「另一個量」，方程式就列出一半了</b>。',
        example: {
          q: '兩數和是 \\(12\\)，一個是 \\(x\\)，兩數相乘是 \\(35\\)，列式。',
          steps: ['另一個是 \\(12-x\\)', '相乘：\\(x(12-x)=35\\)'],
          ans: '\\(x(12-x)=35\\)'
        }
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '練習｜和 12、積 35',
        points: [
          '兩數的和是 \\(12\\)，相乘是 \\(35\\)，求這兩個數。',
          '一個是 \\(x\\)，另一個是 \\(12-x\\)：\\(x(12-x)=35\\)。',
          '先整理成右邊是 \\(0\\)，再<b>自己寫完四格</b>。'
        ],
        formula: { label: '列式<span class="pgref">課本 印 186 同型</span>', tex: 'x(12-x)=35' },
        visual: (h) => fourCards(h, [
          'x² − 12x ＋ 35 ＝ 0　整理好了 ✓', 'a ＝ 1　b ＝ −12　c ＝ 35',
          '(−12)² − 4 × 1 × 35 ＝ 4　兩個解', ['12 ± 2', '2', '→ x ＝ 7 或 x ＝ 5']
        ]),
        caption: '\\(x=7\\) 時另一個是 \\(5\\)，\\(x=5\\) 時另一個是 \\(7\\)：兩數就是 <b>5 和 7</b>，不用捨。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '面積關係：畫圖，把 x 標上去',
        points: [
          '餐廳外的用餐區，靠餐廳那一邊不用圍；柵欄 \\(30\\) 公尺、面積要 \\(100\\)。',
          '垂直的邊 \\(x\\)，另一邊 \\(30-2x\\)：\\(x(30-2x)=100\\)。',
          '解得 \\(x=10\\) 或 \\(x=5\\)，另一邊是 \\(10\\) 或 \\(20\\)——<b>兩個都合理</b>。'
        ],
        formula: { label: '面積關係<span class="pgref">課本 印 187 例 2</span>', tex: 'x(30-2x)=100' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>垂直的邊 x ＝ <span class="ival xv">3</span> 公尺</label>
              <input type="range" class="xs" min="1" max="14" step="1" value="3">
            </div></div>`;
          const draw = () => {
            const k = +h.querySelector('.xs').value, s2 = 11, wv = 30 - 2 * k, A = k * wv, ok = A === 100;
            h.querySelector('.xv').textContent = k;
            const w = wv * s2, hh = k * s2, x0 = 220 - w / 2, y0 = 44;
            let s = TX(220, 26, '餐廳', { anchor: 'middle', fs: 14, c: GREY }) + SV.seg(40, 40, 400, 40, INK, 5);
            s += `<rect x="${x0}" y="${y0}" width="${w}" height="${hh}" fill="${ok ? GRN : AMB}" opacity=".16"/>`;
            s += SV.seg(x0, y0, x0, y0 + hh, ok ? GRN : AMB, 3) + SV.seg(x0 + w, y0, x0 + w, y0 + hh, ok ? GRN : AMB, 3) + SV.seg(x0, y0 + hh, x0 + w, y0 + hh, ok ? GRN : AMB, 3);
            s += TX(x0 - 8, y0 + hh / 2 + 5, `${k}`, { anchor: 'end', fs: 14, c: BLU });
            s += TX(220, y0 + hh + 20, `30 − 2 × ${k} ＝ ${wv}`, { anchor: 'middle', fs: 14, c: AMB });
            s += TX(220, 236, `面積 ＝ ${k} × ${wv} ＝ ${A}`, { anchor: 'middle', fs: 19, c: INK });
            s += TX(220, 266, ok ? '剛好 100 平方公尺！' : A < 100 ? '比 100 小' : '比 100 大', { anchor: 'middle', fs: 17, c: ok ? GRN : GREY });
            h.querySelector('.fig').innerHTML = svg('0 0 440 280', s);
          };
          h.querySelector('.xs').oninput = draw;
          draw();
        },
        caption: '不是每一題都要捨掉一個答案——這一題兩個都合題意，課本兩個都寫。',
        example: {
          q: '承上，\\(x=5\\) 時用餐區長什麼樣子？',
          steps: ['另一邊 \\(30-2\\times5=20\\)'],
          ans: '\\(5\\) 公尺 × \\(20\\) 公尺'
        }
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '練習｜面積關係',
        points: [
          '這就是本章開頭的巴比倫田地。',
          '設短邊 \\(x\\)，長邊 \\(x+6\\)。',
          '解出 \\(-11\\) 要捨去：邊長不能是負的。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 187 例 2</span>', tex: 'x(x+6)=55' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 187', BLU, '照五格寫',
              pText('印2', '長方形田地面積 \\(55\\) 平方公尺，長邊比短邊長 \\(6\\) 公尺，短邊幾公尺？')), '4-3');
        },
        caption: '4-1 已經把它解過一次了（\\(x=5\\) 或 \\(-11\\)），這次多一步：挑答案。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '加一圈外框：每一邊多兩段 x',
        points: [
          '邊長 \\(10\\) 公尺的正方形花圃外，鋪一圈等寬 \\(x\\) 的步道。',
          '新的邊長是 \\(10+2x\\)——<b>左右各一段</b>，不是 \\(10+x\\)。',
          '總面積 \\(196\\)：\\((10+2x)^2=196\\)，\\(10+2x=\\pm14\\)，\\(x=2\\)（\\(-12\\) 不合）。'
        ],
        formula: { label: '寬度問題<span class="pgref">課本 印 188 例 3 同型</span>', tex: '(10+2x)^2=196' },
        visual: (h) => {

          h.innerHTML = `<div style="width:100%"><div class="fig"></div>
            <div class="ictrl">
              <label>步道寬 x ＝ <span class="ival xv">1</span> 公尺</label>
              <input type="range" class="xs" min="0" max="4" step="0.5" value="1">
            </div></div>`;
          const draw = () => {
            const k = +h.querySelector('.xs').value, u = 12, S = 10 + 2 * k, A = S * S, ok = A === 196;
            h.querySelector('.xv').textContent = k;
            const cx = 220, cy = 128, O = S * u, I = 10 * u;
            let s = `<rect x="${cx - O / 2}" y="${cy - O / 2}" width="${O}" height="${O}" fill="${ok ? GRN : BLU}" opacity=".14" stroke="${ok ? GRN : BLU}" stroke-width="2"/>`;
            s += `<rect x="${cx - I / 2}" y="${cy - I / 2}" width="${I}" height="${I}" fill="${AMB}" opacity=".22" stroke="${AMB}" stroke-width="2"/>`;
            s += TX(cx, cy + 6, '花圃 10', { anchor: 'middle', fs: 15, c: AMB });
            if (k > 0) {
              s += SV.seg(cx - O / 2, cy + I / 2 + 10, cx - I / 2, cy + I / 2 + 10, RED, 3);
              s += SV.seg(cx + I / 2, cy + I / 2 + 10, cx + O / 2, cy + I / 2 + 10, RED, 3);
              s += TX(cx - (O + I) / 4, cy + I / 2 + 28, 'x', { anchor: 'middle', fs: 15, c: RED });
              s += TX(cx + (O + I) / 4, cy + I / 2 + 28, 'x', { anchor: 'middle', fs: 15, c: RED });
            }
            s += TX(cx, cy - O / 2 - 8, `10 ＋ 2x ＝ ${S}`, { anchor: 'middle', fs: 15, c: BLU });
            s += TX(220, 264, `總面積 ＝ (10 ＋ 2x)² ＝ ${S}² ＝ ${A}`, { anchor: 'middle', fs: 17, c: INK });
            s += TX(220, 288, ok ? '剛好 196！步道寬 2 公尺' : A < 196 ? '比 196 小' : '比 196 大', { anchor: 'middle', fs: 16, c: ok ? GRN : GREY });
            h.querySelector('.fig').innerHTML = svg('0 0 440 300', s);
          };
          h.querySelector('.xs').oninput = draw;
          draw();
        },
        caption: '加上或扣掉的，<b>一邊都是兩段</b>，畫圖標出來。圖裡有直角三角形時，等量關係就是<b>畢氏定理</b>（2-3，習作基礎 3 用得到）。',
        example: {
          q: '照片長 \\(14\\)、寬 \\(12\\)，四周貼等寬 \\(x\\) 的膠帶，中間剩下多長、多寬？',
          steps: ['每一邊扣兩段 \\(x\\)'],
          ans: '\\(14-2x\\) 和 \\(12-2x\\)'
        }
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '練習｜寬度問題（課本隨堂・行有餘力）',
        points: [
          '把兩條條紋<b>推到邊上</b>，藍色會拼成一個長方形。',
          '藍色的長、寬各少一段 \\(x\\)：\\((40-x)(30-x)\\)。',
          '藍＝黃，所以藍色是整張的一半：\\((40-x)(30-x)=600\\)。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 188 例 3</span>', tex: '(40-x)(30-x)=600' },
        visual: (h) => {
          pMount(h,
            pCard('課本・行有餘力', '印 188', GRN, '點開題目看圖',
              pText('印3', '畫布長 \\(40\\)、寬 \\(30\\)，兩條互相垂直的等寬黃色條紋；藍色面積＝黃色面積，求條紋寬。')), '4-3');
        },
        caption: '解出 \\(10\\) 或 \\(60\\)：條紋比畫布還寬不可能，\\(60\\) 要捨去。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '買賣問題：先填三欄表',
        points: [
          '餐券基本 \\(10\\) 張、每張 \\(700\\) 元；每多買 \\(1\\) 張，每張便宜 \\(10\\) 元。',
          '多買 \\(x\\) 張：張數 \\(10+x\\)、單價 \\(700-10x\\)，總價＝單價×張數。',
          '花 \\(15000\\) 元：\\(x=20\\) 或 \\(40\\)；\\(50\\) 張超過限購 \\(40\\) 張 → 買 \\(30\\) 張。'
        ],
        formula: { label: '買賣問題<span class="pgref">課本 印 189 例 4</span>', tex: '(10+x)(700-10x)=15000' },
        visual: (h) => {
          const COLS = [[20, 90], [110, 100], [210, 80], [290, 140]];
          const cell = (r, c, t, o = {}) => {
            const [x, w] = COLS[c], y = 14 + r * 40;
            return BOX(x, y, w, 40, { r: 0, fill: o.fill || '#fff', stroke: LINE, sw: 1.5, op: o.op }) +
              TX(x + w / 2, y + 26, t, { anchor: 'middle', fs: o.fs || 15, c: o.c || INK, op: o.op });
          };
          SV.stepper(h, '0 0 440 290', [
            {
              t: '表頭和「原本」那一列', d: k =>
                cell(0, 0, '', { fill: '#f3f6fb' }) + cell(0, 1, '單價（元）', { fill: '#f3f6fb', fs: 14 }) +
                cell(0, 2, '張數', { fill: '#f3f6fb', fs: 14 }) + cell(0, 3, '總價（元）', { fill: '#f3f6fb', fs: 14 }) +
                cell(1, 0, '原本', { fs: 14 }) + cell(1, 1, '700', { op: k }) + cell(1, 2, '10', { op: k }) + cell(1, 3, '7000', { op: k })
            },
            {
              t: '多買 x 張：每一格都用 x 寫', d: k =>
                cell(2, 0, '多買 x 張', { fs: 13.5 }) + cell(2, 1, '700 − 10x', { c: BLU, op: k }) +
                cell(2, 2, '10 ＋ x', { c: BLU, op: k }) + cell(2, 3, '(700 − 10x)(10 ＋ x)', { c: BLU, fs: 13, op: k })
            },
            {
              t: '總價 ＝ 15000：列出方程式', d: k =>
                TX(220, 160, '(700 − 10x)(10 ＋ x) ＝ 15000', { anchor: 'middle', fs: 17, c: INK, op: k }) +
                TX(220, 186, '整理：x² − 60x ＋ 800 ＝ 0', { anchor: 'middle', fs: 14.5, c: GREY, op: k })
            },
            { t: '解', d: k => TX(220, 222, '(x − 20)(x − 40) ＝ 0 → x ＝ 20 或 40', { anchor: 'middle', fs: 16, c: BLU, op: k }) },
            {
              t: '檢查題目的條件：限購 40 張', d: k =>
                BOX(20, 238, 400, 44, { r: 12, fill: 'rgba(5,150,105,.08)', stroke: GRN, sw: 2, op: k }) +
                TX(220, 266, '10 ＋ 40 ＝ 50 張 ✗ 超過限購　10 ＋ 20 ＝ 30 張 ✓', { anchor: 'middle', fs: 15, c: GRN, op: k })
            }
          ]);
        },
        caption: '表格填對，方程式就出來了；最後別忘了題目的條件「限購 \\(40\\) 張」。',
        example: {
          q: '承上，花 \\(20000\\) 元呢？',
          steps: ['\\(x^2-60x+1300=0\\)', '\\(b^2-4ac=3600-5200\\lt 0\\)'],
          ans: '無解，計算有誤'
        }
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '練習｜買賣問題',
        points: [
          '三欄表照抄，只把總價換成 \\(16000\\)。',
          '解出 \\(x\\)，再算張數 \\(10+x\\)。',
          '再對一次限購 \\(40\\) 張。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 189 例 4</span>', tex: '(10+x)(700-10x)=16000' },
        visual: (h) => {
          pMount(h,
            pCard('課本・隨堂練習', '印 189', BLU, '先填三欄表',
              pText('印4', '承例 4，校友會花 \\(16000\\) 元買餐券，買了幾張？')), '4-3');
        },
        caption: '這一題只解出一個 \\(x\\)，張數剛好等於限購——<b>等於</b>是可以的。'
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '最常錯的三件事',
        points: [
          '三個錯分別出在<b>沒挑答案、答非所問、外框少算一段</b>。',
          '前兩個在最後一步，第三個在列式。',
          '每一題寫完，都用一句話回答題目問的那件事。'
        ],
        formula: { label: '記住這一條<span class="pgref">課本 印 190 重點整理</span>', tex: '\\text{設}\\;\\to\\;\\text{列}\\;\\to\\;\\text{解}\\;\\to\\;\\text{選}' },
        visual: (h) => {
          h.innerHTML = xoRows([
            { tag: '沒有挑答案', bad: '邊長 \\(x=2\\) 或 \\(-12\\)<br>兩個都寫', good: '邊長不能是負的：<br>\\(-12\\) 不合，答 \\(2\\)' },
            { tag: '答非所問', bad: '問每班幾人<br>答：\\(x=9\\)', good: '\\(x\\) 是班級數：<br>每班 \\(3\\times9-2=25\\) 人' },
            { tag: '外框只算一段', bad: '四周加寬 \\(x\\)<br>邊長 \\(10+x\\)', good: '左右各一段：<br>邊長 \\(10+2x\\)' }
          ]);
          MJ(h);
        },
        caption: '應用題先求<b>列得出來</b>；解不出來，列式也有分。',
        example: {
          q: '下課前一分鐘：長比寬多 \\(3\\) 公尺，面積 \\(10\\) 平方公尺，寬是多少？',
          steps: ['\\(x^2+3x-10=0\\)，\\((x+5)(x-2)=0\\)', '寬不能是負的，\\(-5\\) 不合'],
          ans: '\\(2\\) 公尺'
        }
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜應用題只有四步',
        points: [
          '應用題只有<b>四步</b>。',
          '每一題都照這個順序寫。'
        ],
        formula: { label: '四步<span class="pgref">重點單 1・課本 印 186</span>', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選}' },
        visual: (h) => {
          const Q = [['設', '不知道的數寫成 x', '再用 x 寫出另一個數'], ['列', '找出相等的關係', '寫成方程式'], ['解', '右邊先變成 0', '再解方程式'], ['選', '放回題目，看合不合理', '寫出答案']];
          bigStep(h, '0 0 440 396', [
            { t: '這四步各要做什麼？', d: () => Q.map(([n], i) => BOX(6, 6 + i * 98, 428, 90, { r: 16, stroke: TAGC[n], sw: 3 }) + TX(46, 68 + i * 98, n, { anchor: 'middle', fs: 48, c: TAGC[n] })).join('') },
            ...Q.map(([n, a, b], i) => ({ t: `第 ${i + 1} 步：${n}`, d: k => TX(92, 44 + i * 98, a, { fs: 30, op: k }) + TX(92, 84 + i * 98, b, { fs: 30, op: k }) }))
          ]);
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜答案合理嗎？',
        points: [
          '不用計算，寫<b>合理</b>或<b>不合理</b>。',
          '再說說看為什麼。'
        ],
        formula: { label: '先練「選」<span class="pgref">重點單 2</span>', tex: '\\text{答案合理嗎？}' },
        visual: (h) => {
          askSteps(h, '先自己判斷', [['(1) 長方形的寬是 −4 公尺', '不合理', RED, '第 (1) 題：邊長要是正的'], ['(2) 全校有 7.5 個班', '不合理', RED, '第 (2) 題：班級數要是整數'], ['(3) 某個整數是 −4', '合理', GRN, '第 (3) 題：整數可以是負的'], ['(4) 30 個座位，坐了 35 人', '不合理', RED, '第 (4) 題：人比座位多']]);
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜寫出另一個數',
        points: [
          '先看清楚<b>哪一個是 \\(x\\)</b>。',
          '再用 \\(x\\) 寫出另一個。'
        ],
        formula: { label: '這一步是「設」<span class="pgref">重點單 3・課本 印 186 隨堂</span>', tex: '\\text{一個是 }x\\text{，另一個是？}' },
        visual: (h) => {
          fillSteps(h, '0 0 440 380', '先自己填', [
            { t: '第 (1) 題：10 減掉一個，就是另一個', y: 92, f: B => `另一個是 ${B('10 − x')}` },
            { t: '第 (2) 題：比 x 多 6', y: 222, f: B => `長是 ${B('x ＋ 6')}` },
            { t: '第 (3) 題：x 的 2 倍，再多 3', y: 352, x: 20, fs: 33, f: B => `甲數是 x，乙數是 ${B('2x ＋ 3')}` }
          ].map(r => ({ x: 56, ...r })), 36, TX(8, 40, '(1) 兩數的和是 10，一個是 x', { fs: 29 }) + TX(8, 170, '(2) 長比寬多 6，寬是 x', { fs: 29 }) +
            TX(8, 300, '(3) 乙數是甲數的 2 倍多 3', { fs: 29 }));
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜靠牆圍三邊',
        points: [
          '柵欄 <b>30 公尺</b>，只圍三邊。',
          '靠牆那一邊<b>不用圍</b>。',
          '「？」那一邊有多長？'
        ],
        formula: { label: '柵欄圍三邊<span class="pgref">重點單 3</span>', tex: '\\text{柵欄}=30\\text{ 公尺}' },
        visual: (h) => {
          bigStep(h, '0 0 440 360', [
            { t: '看圖，先自己寫', d: () => wallFig() + CTR(206, '？', 36, AMB) },
            { t: '左右兩邊都是 x', d: k => CTR(272, 'x ＋ x ＝ 2x', 36, BLU, k) },
            { t: '30 公尺減掉兩邊，剩下的就是「？」', d: k => BOX(60, 292, 320, 64, { r: 16, stroke: GRN, sw: 3, op: k }) + CTR(337, '？ ＝ 30 − 2x', 38, GRN, k) }
          ]);
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜和與積：設、列',
        points: [
          '兩個數的<b>和是 12</b>，<b>乘積是 35</b>，這兩個數是多少？',
          '先設，再列。'
        ],
        formula: { label: '一起做<span class="pgref">重點單 4</span>', tex: '\\text{和}=12\\qquad\\text{乘積}=35' },
        visual: (h) => {
          fillSteps(h, '0 0 440 300', '先自己填', [
            { t: '和是 12，用 12 減掉 x', y: 130, x: 74, f: B => `另一個是 ${B('12 − x')}` },
            { t: '兩個數相乘等於 35', y: 240, tag: '列', f: B => `x( ${B('12 − x')} ) ＝ 35` }
          ], 38, tagAt('設', 60) + TX(74, 60, '一個是 x', { fs: 38 }));
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜和與積：判別式',
        points: [
          '兩個數的和是 12，乘積是 35，這兩個數是多少？',
          '解之前，右邊先變成 <b>0</b>。'
        ],
        formula: { label: '解<span class="pgref">重點單 4</span>', tex: 'x(12-x)=35' },
        visual: (h) => {
          discPage(h, { from: 'x(12 − x) ＝ 35', e: 'x² − 12x ＋ 35 ＝ 0', abc: [1, -12, 35], sub: '(−12)² − 4 × 1 × 35', calc: '＝ 144 − 140 ＝ 4', n: '兩個不一樣的解', col: GRN });
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜和與積：公式解',
        points: [
          '判別式前面算過了，是 <b>4</b>。',
          '\\(-b\\) 是 \\(-(-12)=12\\)。'
        ],
        formula: { label: '解<span class="pgref">重點單 4</span>', tex: 'x^2-12x+35=0' },
        visual: (h) => {
          bigStep(h, '0 0 440 390', [
            { t: '先自己代：a ＝ 1，b ＝ −12，c ＝ 35', d: () => CTR(40, 'x² − 12x ＋ 35 ＝ 0', 34) },
            { t: '代進公式', d: k => TX(30, 122, 'x ＝', { fs: 34, op: k }) + FR(200, 112, `12 ± ${RT(4)}`, '2', { fs: 34, w: 170, op: k }) },
            { t: '根號 4 是 2', d: k => TX(30, 232, 'x ＝', { fs: 34, op: k }) + FR(200, 222, '12 ± 2', '2', { fs: 34, w: 170, op: k }) },
            { t: '14 ÷ 2 ＝ 7，10 ÷ 2 ＝ 5', d: k => BOX(30, 296, 380, 78, { r: 16, fill: '#fff', stroke: GRN, sw: 3, op: k }) + CTR(347, 'x ＝ 7 或 x ＝ 5', 38, GRN, k) }
          ]);
          radStep(h);
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜和與積：選',
        points: [
          '兩個數的和是 12，乘積是 35，這兩個數是多少？',
          '兩個 \\(x\\) 都要<b>放回題目</b>。'
        ],
        formula: { label: '選<span class="pgref">重點單 4</span>', tex: 'x=7\\text{ 或 }x=5' },
        visual: (h) => {
          fillSteps(h, '0 0 440 330', '另一個是 12 − x，先自己算', [
            { t: '12 − 7 ＝ 5', y: 70, tag: '選', f: B => `x ＝ 7 時，另一個是 ${B(5)}` },
            { t: '12 − 5 ＝ 7', y: 160, x: 68, f: B => `x ＝ 5 時，另一個是 ${B(7)}` },
            { t: '兩組是同樣的兩個數', y: 270, x: 14, fs: 36, f: B => `答：這兩個數是 ${B(5)} 和 ${B(7)}` }
          ], 32);
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜田地：設、列',
        points: [
          '長方形田地<b>面積 55</b> 平方公尺，長邊比短邊<b>多 6</b> 公尺，短邊是多少公尺？',
          '先設，再列。'
        ],
        formula: { label: '練習<span class="pgref">重點單 4・課本 印 187 隨堂</span>', tex: '\\text{面積}=\\text{短邊}\\times\\text{長邊}' },
        visual: (h) => {
          fillSteps(h, '0 0 440 370', '看圖，先自己填', [
            { t: '長邊比短邊多 6', y: 256, tag: '設', f: B => `短邊 x，長邊 ${B('x ＋ 6')}` },
            { t: '短邊乘長邊，等於面積', y: 336, tag: '列', f: B => `${B('x(x ＋ 6)')} ＝ 55` }
          ], 36, CTR(34, '長邊', 30, BLU) + BOX(110, 48, 220, 130, { r: 0, stroke: INK, sw: 4 }) + CTR(124, '面積 55', 32) + TX(92, 124, 'x', { anchor: 'end', fs: 36, c: BLU }));
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜田地：解',
        points: [
          '右邊先變成 <b>0</b>。',
          '用你最會的方法解。'
        ],
        formula: { label: '解<span class="pgref">重點單 4・課本 印 187 隨堂</span>', tex: 'x(x+6)=55' },
        visual: (h) => { lineSteps(h, 330, 80, 38, [['先自己解', 'x(x ＋ 6) ＝ 55'], ['展開，55 搬到左邊', 'x² ＋ 6x − 55 ＝ 0'], ['十字交乘：11 和 −5，相乘 −55、相加 6', '(x ＋ 11)(x − 5) ＝ 0'], ['兩個答案', 'x ＝ −11 或 x ＝ 5']]); }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜田地：選',
        points: [
          '\\(x\\) 是<b>短邊</b>的長度。',
          '兩個答案都合理嗎？為什麼？'
        ],
        formula: { label: '選<span class="pgref">重點單 4・課本 印 187 隨堂</span>', tex: 'x=-11\\text{ 或 }x=5' },
        visual: (h) => {
          pickSteps(h, '先自己判斷', [['x ＝ −11', '不合理', '邊長要是正的', RED], ['x ＝ 5', '合理', '長邊是 5 ＋ 6 ＝ 11', GRN]], '答：短邊 5 公尺');
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜圍柵欄：設、列',
        points: [
          '餐廳圍一塊長方形用餐區，靠牆不用圍，另外三邊用 <b>30 公尺</b>的柵欄。',
          '面積剛好 <b>100</b> 平方公尺，\\(x\\) 是多少？'
        ],
        formula: { label: '圍柵欄<span class="pgref">重點單 5・課本 印 187 例 2</span>', tex: '\\text{柵欄}=30\\qquad\\text{面積}=100' },
        visual: (h) => {
          fillSteps(h, '0 0 440 370', '看圖，先自己填', [
            { t: '30 公尺減掉左右兩邊', y: 268, tag: '設', f: B => `另一邊是 ${B('30 − 2x')}` },
            { t: '兩邊相乘，等於面積', y: 342, tag: '列', f: B => `x( ${B('30 − 2x')} ) ＝ 100` }
          ], 36, wallFig() + CTR(206, '？', 36, AMB));
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜圍柵欄：解',
        points: [
          '展開，右邊先變成 <b>0</b>。',
          '每一項都能除以 2，<b>先除再拆</b>。'
        ],
        formula: { label: '解<span class="pgref">重點單 5・課本 印 187 例 2</span>', tex: 'x(30-2x)=100' },
        visual: (h) => { lineSteps(h, 340, 66, 36, [['先自己解', 'x(30 − 2x) ＝ 100'], ['展開，全部搬到右邊，再左右對調', '2x² − 30x ＋ 100 ＝ 0'], ['每一項除以 2', 'x² − 15x ＋ 50 ＝ 0'], ['十字交乘：−5 和 −10，相乘 50、相加 −15', '(x − 5)(x − 10) ＝ 0'], ['兩個答案', 'x ＝ 5 或 x ＝ 10', 38]]); }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜圍柵欄：選',
        points: [
          '兩個 \\(x\\) 都<b>放回去算</b>。',
          '另一邊是 \\(30-2x\\)。'
        ],
        formula: { label: '選<span class="pgref">重點單 5・課本 印 187 例 2</span>', tex: 'x=5\\text{ 或 }x=10' },
        visual: (h) => {
          const cx = [40, 145, 250, 365], row = (y, a, o) => a.map((s, i) => s && TX(cx[i], y, s, { anchor: 'middle', fs: 32, ...o })).join('');
          bigStep(h, '0 0 440 330', [
            { t: '先自己填表', d: () => BOX(4, 4, 432, 210, { r: 12, stroke: INK, sw: 2.5 }) + SV.seg(4, 70, 436, 70, INK, 2.5) + SV.seg(4, 142, 436, 142, LINE, 2.5) + row(48, ['x', '另一邊', '面積', '合理嗎'], { fs: 28 }) + row(118, ['5'], { c: BLU }) + row(190, ['10'], { c: BLU }) },
            { t: '30 − 10 ＝ 20，5 × 20 ＝ 100', d: k => row(118, ['', '20', '100', '合理'], { c: GRN, op: k }) },
            { t: '10 和 10 是正方形，正方形也是長方形', d: k => row(190, ['', '10', '100', '合理'], { c: GRN, op: k }) },
            { t: '兩個都合理，兩個都要寫', d: k => BOX(6, 240, 428, 76, { r: 16, stroke: GRN, sw: 3, op: k }) + CTR(290, '答：5 公尺或 10 公尺', 36, GRN, k) }
          ]);
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜買賣題：先填表',
        points: [
          '餐券買 10 張，每張 700 元。每多買 1 張，<b>每一張都便宜 10 元</b>。每筆<b>最多買 40 張</b>。',
          '小華一次花了 15000 元，買了幾張？'
        ],
        formula: { label: '先填表<span class="pgref">重點單 6・課本 印 189 例 4</span>', tex: '\\text{每張}\\times\\text{張數}=\\text{總共}' },
        visual: (h) => {
          const cx = [53, 171, 291, 389], Y = [44, 110, 176, 242];
          const row = (i, a, c, k) => a.map((s, j) => s && TX(cx[j], Y[i], s, { anchor: 'middle', fs: i && j ? 26 : i ? 22 : 23, c, op: k })).join('');
          bigStep(h, '0 0 440 350', [
            { t: '先自己填表', d: () => BOX(3, 4, 434, 262, { r: 12, stroke: INK, sw: 2.5 }) + [68, 134, 200].map(y => SV.seg(3, y, 437, y, LINE, 2.5)).join('') + [102, 240, 342].map(x => SV.seg(x, 4, x, 266, LINE, 2.5)).join('') +
              row(0, ['', '每張幾元', '張數', '總共'], GREY, 1) + row(1, ['買 10 張', '700', '10', '7000'], INK, 1) + row(2, ['多買 1 張'], INK, 1) + row(3, ['多買 x 張'], INK, 1) },
            { t: '多買 1 張：每張便宜 10 元，690 × 11 ＝ 7590', d: k => row(2, ['', '690', '11', '7590'], GRN, k) },
            { t: '多買 x 張：每張便宜 10x 元', d: k => row(3, ['', '700 − 10x', '10 ＋ x', '？'], GRN, k) },
            { t: '每張多少元，乘以張數', d: k => CTR(322, '？＝ (700 − 10x)(10 ＋ x)', 32, GRN, k) }
          ]);
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜買賣題：列、解',
        points: [
          '總共花了 <b>15000</b> 元。',
          '展開，右邊變成 0，每一項除以 10。'
        ],
        formula: { label: '列、解<span class="pgref">重點單 6・課本 印 189 例 4</span>', tex: '\\text{每張}\\times\\text{張數}=15000' },
        visual: (h) => {
          fillSteps(h, '0 0 440 340', '先自己填', [
            { t: '表格最後一列，等於 15000', y: 50, x: 62, tag: '列', fs: 26, f: B => `${B('(700 − 10x)(10 ＋ x)')} ＝ 15000` },
            { t: '展開、右邊變成 0，每一項除以 10', y: 136, tag: '解', f: B => `x² − ${B('60x')} ＋ ${B(800)} ＝ 0` },
            { t: '十字交乘：−20 和 −40，相乘 800、相加 −60', y: 216, x: 68, f: B => `(x − ${B(20)})(x − ${B(40)}) ＝ 0` },
            { t: '兩個答案', y: 296, x: 68, f: B => `x ＝ ${B(20)} 或 x ＝ ${B(40)}` }
          ], 34);
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜買賣題：選',
        points: [
          '\\(x\\) 是<b>多買</b>的張數，總共要再加 10 張。',
          '每筆<b>最多買 40 張</b>。'
        ],
        formula: { label: '選<span class="pgref">重點單 6・課本 印 189 例 4</span>', tex: 'x=20\\text{ 或 }x=40' },
        visual: (h) => {
          pickSteps(h, '總共買幾張？先自己算', [['x ＝ 20', '合理', '總共 10 ＋ 20 ＝ 30 張', GRN], ['x ＝ 40', '不合理', '總共 50 張，最多買 40 張', RED]], '答：30 張');
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜換你做 ①',
        points: [
          '一個<b>正數</b>的平方，比它自己多 12，這個數是多少？',
          '四步都要寫。'
        ],
        formula: { label: '第 (1) 題<span class="pgref">重點單 7</span>', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選}' },
        visual: (h) => {
          fourSteps(h, ['這個數是 x', 'x² ＝ x ＋ 12', 'x² − x − 12 ＝ 0', '(x − 4)(x ＋ 3) ＝ 0', 'x ＝ 4 或 x ＝ −3', '−3 不合理', '答：4'],
            ['不知道的數寫成 x', '平方，比它自己多 12', '全部搬到左邊', '十字交乘：−4 和 3，相乘 −12、相加 −1', '兩個答案', '題目說是正數', '寫出答案']);
        }
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '重點回顧｜換你做 ②',
        points: [
          '長方形的長比寬<b>多 3</b> 公分，面積是 <b>40</b> 平方公分，寬是多少公分？',
          '四步都要寫。'
        ],
        formula: { label: '第 (2) 題<span class="pgref">重點單 7</span>', tex: '\\text{設}\\to\\text{列}\\to\\text{解}\\to\\text{選}' },
        visual: (h) => {
          fourSteps(h, ['寬 x 公分，長 x ＋ 3 公分', 'x(x ＋ 3) ＝ 40', 'x² ＋ 3x − 40 ＝ 0', '(x ＋ 8)(x − 5) ＝ 0', 'x ＝ −8 或 x ＝ 5', '−8 不合理', '答：5 公分'],
            ['寬是 x，長比寬多 3', '寬乘長，等於面積', '展開，40 搬到左邊', '十字交乘：8 和 −5，相乘 −40、相加 3', '兩個答案', '邊長要是正的', '寫出答案']);
        }
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '練習｜習作（基礎 1、2）',
        points: [
          '從這裡開始是<b>習作</b>，一路做到本節結束。',
          '基礎 1：設甲數 \\(x\\)，乙數是 \\(x^2\\)。解的時候<b>四格寫完</b>，\\(\\sqrt{361}=19\\)。',
          '基礎 2：設今年 \\(x\\) 歲，\\(5\\) 年前 \\(x-5\\)、\\(5\\) 年後 \\(x+5\\)。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 186 例 1</span>', tex: '(x-5)(x+5)=1200' },
        visual: (h) => {
          pMount(h,
            pCard('習作・基礎練習', '印 57', AMB, '照五格寫',
              pText('基礎1', '甲數是正數，乙數是甲數的平方，兩數和為 \\(90\\)，甲數為何？') +
              pText('基礎2', '「我 \\(5\\) 年前與 \\(5\\) 年後的年齡相乘是 \\(1200\\)。」老師今年幾歲？')), '4-3');
        },
        caption: '基礎 2 乘開是平方差 \\(x^2-25\\)，平方開回去就好，不用寫四格。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '練習｜習作（基礎 3、4）',
        points: [
          '兩題都有圖：<b>點開題目</b>看圖再列式。',
          '基礎 3：圖裡有直角三角形，用<b>畢氏定理</b>（2-3 學過）列式。',
          '基礎 4：外框每一邊多兩段 \\(x\\)：\\((30+2x)(20+2x)=704\\)。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 188 例 3</span>', tex: '(30+2x)(20+2x)=704' },
        visual: (h) => {
          pMount(h,
            pCard('習作・基礎練習', '印 58', AMB, '點開題目看圖',
              pText('基礎3', '溜滑梯側面是等腰三角形，下方有半徑 \\(x\\) 公尺的半圓洞，求 \\(x\\)。') +
              pText('基礎4', '\\(30\\times20\\) 的照片外圍等寬木框，總面積 \\(704\\)，木框寬幾公分？')), '4-3');
        },
        caption: '答案放回圖裡檢查：半徑、寬度都不能是負的。基礎 4 跟「加一圈外框」那一頁同型。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '練習｜習作（基礎 5、精熟）',
        points: [
          '基礎 5：三欄表——人數 \\(20+x\\)、每人 \\(10000-100x\\) 元。',
          '算出兩個 \\(x\\)，對一次「最多比 \\(20\\) 人多 \\(16\\) 人」。',
          '精熟 1 是行有餘力的：兩個答案<b>都合理</b>。'
        ],
        formula: { label: '這一組在練<span class="pgref">課本 印 189 例 4</span>', tex: '(20+x)(10000-100x)=270000' },
        visual: (h) => {
          pMount(h,
            pCard('習作・基礎練習', '印 59', AMB, '先填三欄表',
              pText('基礎5', '每人 \\(10000\\) 元，超過 \\(20\\) 人時每多一人每人少 \\(100\\) 元（最多多 \\(16\\) 人）；總旅費 \\(270000\\)，幾人參加？')) +
            pCard('習作・行有餘力', '印 59', GRN, '點開題目看圖',
              pText('精熟1 ①', '竹籬總長 \\(82\\) 公尺圍長方形牧場，\\(AD=EF=BC=x\\)，用 \\(x\\) 表示 \\(AB\\)。') +
              pText('精熟1 ②', '承上，牧場總面積 \\(288\\) 平方公尺，求 \\(EF\\)。')), '4-3');
        },
        caption: '精熟 1 打破「應用題一定要捨一個」：\\(EF=12\\) 或 \\(16\\) 都圍得出來。'
      },
      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '對答案｜習作（基礎 1～5、精熟）',
        points: [
          '先<b>交換改</b>：只對答案，不看過程。',
          '答案錯的那幾題，回前面的練習頁<b>點題號看逐行詳解</b>。',
          '按 🔍 <b>放大</b>投成整頁，後排看得比較清楚。'
        ],
        visual: (h) => {
          pAnswerKey(h, '4-3', [
            { label: '基礎 1～5（印 57～59）', cols: 3, items: [['1', '基礎1'], ['2', '基礎2'], ['3', '基礎3'], ['4', '基礎4'], ['5', '基礎5']] },
            { label: '精熟（印 59）', cols: 3, items: [['精 1 ①', '精熟1 ①'], ['精 1 ②', '精熟1 ②']] }
          ]);
        },
        caption: '只到「答」這一層——<b>為什麼錯，回前面的練習頁點題號看詳解</b>。'
      }
    ]
  });
})();
