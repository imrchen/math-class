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

  window.FIGURES_LOCAL = window.FIGURES_LOCAL || {};
  window.FIGURES_LOCAL['hexagon-two-rects-two-triangles'] = (() => {
    const T = (x, y, t, fs) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="#17212B">${t}</text>`;
    let g = `<path d="M42,176.35 L6,140.35 L140.35,6 L212.35,6 L346.7,140.35 L310.7,176.35 Z" fill="#FFFFFF" stroke="#17212B" stroke-width="2.6" stroke-linejoin="round"/>`
      + `<path d="M140.35,6 L310.7,176.35 M212.35,6 L42,176.35 M42,176.35 L310.7,176.35" fill="none" stroke="#17212B" stroke-width="2.2"/>`;
    g += T(91, 102, '甲', 30) + T(261, 102, '乙', 30) + T(176.35, 146, '丙', 30) + T(176.35, 34, '丁', 24);
    return `<svg viewBox="-8 -8 368.7 198.35" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;height:100%" font-family="'Noto Sans TC','PingFang TC',sans-serif">${g}</svg>`;
  })();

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

  window.DECK.push({
    ch: 4,
    title: '一元二次方程式',
    color: C,
    sections: ['4-1 因式分解法解一元二次方程式', '4-2 配方法與一元二次方程式的公式解', '4-3 一元二次方程式的應用', '會考練習 試卷（4-1～4-3）'],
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
        title: '請填：這一頁的單一重點（一句話，看得懂就記得住）',
        points: [
          '重點一（≤45 字，可用 <b>粗體</b>、<span class="k">關鍵詞</span>、行內數學 \\(a+b\\)）。',
          '重點二。',
          '重點三。'
        ],
        formula: { label: '公式標籤', tex: 'a^2+b^2=c^2' },
        visual: (h) => {
          h.innerHTML = svg('0 0 440 280', TX(220, 140, '請畫圖', { fs: 18, c: C, anchor: 'middle' }));
        },
        caption: '圖下方一行說明。',
        example: {
          q: '請填題目。',
          steps: ['第一步。', '第二步。'],
          ans: '答案'
        }
      },

      {
        sec: '4-3', secName: '一元二次方程式的應用',
        title: '請填：這一頁的單一重點（互動頁）',
        points: [
          '重點一。',
          '重點二。',
          '拖滑桿看○○怎麼變。'
        ],
        formula: { label: '公式標籤', tex: 'y=ax' },
        visual: (h) => {
          h.innerHTML = `<div style="width:100%"><div id="fig"></div>
            <div class="ictrl"><label>參數 a ＝ <span class="ival" id="av">2</span></label>
            <input type="range" id="as" min="1" max="6" step="1" value="2"></div></div>`;
          const draw = () => {
            const a = +h.querySelector('#as').value;
            h.querySelector('#av').textContent = a;
            let s = TX(220, 40, `目前 a = ${a}`, { fs: 18, c: C, anchor: 'middle' });
            s += BOX(80, 70, 40 * a, 90, { fill: 'rgba(37,99,235,.12)', stroke: C });
            h.querySelector('#fig').innerHTML = svg('0 0 440 280', s);
          };
          h.querySelector('#as').oninput = draw; draw();
        },
        caption: '互動頁的圖下方說明。',
        example: {
          q: '請填題目。',
          steps: ['第一步。', '第二步。'],
          ans: '答案'
        }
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
