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
          ans: '\\(x=5\\)（\\(-11\\) 不合），和上一頁一樣'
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
        sec: '4-2', secName: '配方法與一元二次方程式的公式解',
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
