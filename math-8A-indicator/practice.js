window.PRACTICE = (function () {
  const DEF = {
    site: 'textbook', list: 'question', detail: 'segments', zoomFit: 'none', fitFloor: 0.6,
    theme: { ink: '#0b1220', grey: '#475569', grn: '#065f46', accent: '#1e40af',
             border: '#94a3b8', sub: '#334155', back: '#94a3b8', hover: '#f2f6ff' },
    font: { tag: '15px', q: '18px', tex: '13.5px', text: '13px', ans: '12.5px', go: '20px' },
    srcColors: {},
  };
  const USR = (typeof window !== 'undefined' && window.PRACTICE_CONFIG) || {};
  const CFG = Object.assign({}, DEF, USR, {
    theme: Object.assign({}, DEF.theme, USR.theme || {}),
    font: Object.assign({}, DEF.font, USR.font || {}),
    srcColors: Object.assign({}, DEF.srcColors, USR.srcColors || {}),
  });
  const T = CFG.theme, F = CFG.font;
  const INK = T.ink, GREY = T.grey, GRN = T.grn, C = T.accent;
  const SRCCOL = CFG.srcColors;
  const accentOf = (opt) => (opt && opt.accent) || C;

  const CONT = ['', ' 續', ' 續一', ' 續二', ' 續三', ' 續四', ' 續五'];
  const SUBRE = /\s*[①②③④⑤⑥⑦⑧⑨⑩⑪⑫].*$/;

  const BOILER = /^承上[，,]?[^$]{0,24}。?$/;

  const S = (sec) => {
    const all = (window.SOLUTIONS || {})[sec];
    if (!all) return {};
    if (!SCRUBBED.has(sec)) { SCRUBBED.add(sec); scrubNotes(all); }
    return all;
  };

  const SCRUBBED = new Set();
  const NOTE_LINE = /^\s*(（教材更正）|※\s*教用)/;
  const NOTE_IN = /（教材更正）[^。]*。|（[^（）]*教用[^（）]*更正[^（）]*）/g;
  function scrubNotes(all) {
    for (const d of Object.values(all)) {
      if (!d || typeof d !== 'object') continue;
      if (Array.isArray(d.steps) && d.steps.some(t => NOTE_LINE.test(String(t)))) {
        const before = []; let c = 0;
        d.steps.forEach((t, i) => { before[i] = c; if (!NOTE_LINE.test(String(t))) c++; });
        before[d.steps.length] = c;
        if (Array.isArray(d.segs)) d.segs = d.segs.map(s => before[Math.min(s, d.steps.length)])
          .filter((v, i, a) => i === 0 || v !== a[i - 1]);
        d.steps = d.steps.filter(t => !NOTE_LINE.test(String(t)));
      }
      for (const f of ['q', 'ans', 'key']) if (typeof d[f] === 'string' && NOTE_IN.test(d[f])) d[f] = d[f].replace(NOTE_IN, '').trim();
      NOTE_IN.lastIndex = 0;
    }
  }

  const figSvg = (d) => (d && d.fig && ((window.FIGURES_LOCAL || {})[d.fig] || (window.FIGURES || {})[d.fig])) || null;

  const tex = (t) => String(t || '').replace(/\$([^$]+)\$/g, (_, m) => '\\(' + m.replace(/</g, '\\lt ') + '\\)');
  const MJx = (h) => { if (window.MJ) window.MJ(h); };

  const isFill = (q) => /完成/.test(String(q || ''));

  const solFigHtml = (svg) => `<div class="q-fig" style="height:min(190px,var(--pf-h,190px));display:flex;align-items:center;justify-content:center">${svg}</div>`;

  const cellHtml = (c) => {

    if (c && typeof c === 'object') return `<span class="p-fill" style="color:${GRN};font-weight:900;visibility:${c.on ? 'visible' : 'hidden'}">${cellHtml(c.fill)}</span>`;
    const segs = String(c == null ? '' : c).replace(/～/g, '～\u0000').replace(/（/g, '\u0000（').split('\u0000').filter(Boolean);
    const ok = segs.every(s => (s.match(/\$/g) || []).length % 2 === 0);
    return (ok ? segs : [String(c == null ? '' : c)]).map(s => `<span style="white-space:nowrap">${tex(s)}</span>`).join('');
  };

  const markTd = (c) => {
    const td = (css, html, name, span) => `<td${span > 1 ? ` colspan="${span}"` : ''} aria-label="${name}" style="${css}">${html}</td>`;
    const box = `border:1.5px solid ${T.border};`;
    if (c.mark === 'slash') return td(`${box}background:linear-gradient(to top right,transparent calc(50% - .9px),${GREY} calc(50% - .9px),${GREY} calc(50% + .9px),transparent calc(50% + .9px))`, '', '斜線（不用填）');
    if (c.mark === 'ink') return td(`${box}padding:1px 4px;text-align:center`, `<svg viewBox="0 0 60 28" style="width:3.2em;height:1.5em;max-width:none;display:inline-block;vertical-align:middle"><path d="M8 15C4 8 13 3 20 6C25 0 36 1 40 5C48 2 57 8 53 14C58 20 49 26 42 23C36 29 25 27 21 23C13 27 3 22 8 15Z" fill="${INK}"/><circle cx="4" cy="6" r="2" fill="${INK}"/><circle cx="56" cy="24" r="1.8" fill="${INK}"/></svg>`, '墨漬');
    const edge = (side, d) => `<svg viewBox="0 0 10 40" preserveAspectRatio="none" style="position:absolute;top:0;${side}:0;width:.6em;height:100%;max-width:none"><path d="${d}" fill="none" stroke="${GREY}" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
    return td(`position:relative;border-style:solid hidden hidden hidden;border-width:1.5px;border-color:${T.border};background:${T.hover}`,
      edge('left', 'M1 0L7 6L2 12L8 19L3 25L9 32L5 40') + edge('right', 'M9 0L4 7L8 13L2 20L7 27L1 33L5 40'), '撕毀', c.span);
  };
  const tblHtml = (rows, plain) => `<table class="p-tbl" style="border-collapse:collapse;font-size:16px;margin:2px 0;color:${INK}">${
    (rows || []).map((r, i) => `<tr>${r.map((c, j) => c && c.mark ? markTd(c) : `<td style="border:1.5px solid ${T.border};padding:3px 8px;text-align:center;${
      j === 0 && !plain ? 'font-weight:800;background:#f3f6fb;' : ''}${c && typeof c === 'object' ? 'background:#fff4d6;' : ''}${i === 0 && !plain ? 'font-weight:800;' : ''}">${cellHtml(c)}</td>`).join('')}</tr>`).join('')}</table>`;

  const fitTables = (h) => h.querySelectorAll('.p-tbl').forEach(t => {
    t.style.zoom = '';
    const w = t.parentElement && t.parentElement.clientWidth;
    if (w && t.scrollWidth > w) t.style.zoom = (w / t.scrollWidth * 0.98).toFixed(3);
    if (!window.QUESTIONS) return;
    t.style.transform = ''; t.style.marginBottom = '2px';

    const pw = t.parentElement ? t.parentElement.getBoundingClientRect().width : 0;
    if (w && t.getBoundingClientRect().width > pw + 1) {
      t.style.zoom = '';
      const k = pw / t.getBoundingClientRect().width * 0.98;
      t.style.transformOrigin = '0 0'; t.style.transform = `scale(${k.toFixed(3)})`;
      t.style.marginBottom = (2 - t.offsetHeight * (1 - k)).toFixed(1) + 'px';
    }
  });

  function settleFit(h) {
    const st = h.firstElementChild, vis = h.closest('.slide-visual');
    if (!st || !h.querySelector('.q-line')) return;
    fitTables(h);
    if (!vis) return;
    vis.style.removeProperty('--pf-s'); vis.style.removeProperty('--pf-mb');
    st.style.transform = '';
    const k = roomOf(h) / st.getBoundingClientRect().height;
    if (k >= 1) return;
    st.style.transformOrigin = 'top center'; st.style.transform = 'scale(var(--pf-s,1))'; st.style.marginBottom = 'var(--pf-mb,0px)';
    vis.style.setProperty('--pf-mb', (-st.offsetHeight * (1 - k)).toFixed(1) + 'px');
    vis.style.setProperty('--pf-s', k.toFixed(3));
  }

  const roomOf = (h) => {
    const cs = window.getComputedStyle(h), pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    return h.getBoundingClientRect().height * (h.clientHeight - pad) / h.clientHeight - 4;
  };

  function watchFit(h, st) {
    if (h.__fitRO) h.__fitRO.disconnect();
    if (!window.ResizeObserver) return settleFit(h);
    h.__fitRO = new ResizeObserver(() => { if (h.firstElementChild === st) settleFit(h); });
    h.__fitRO.observe(st); h.__fitRO.observe(h);
  }

  function webOf(sec, tag) {
    const sets = ((typeof window !== 'undefined' && window.QUESTIONS) || {})[sec] || [];
    const t = tag.replace(SUBRE, ''), set = sets.find(x => x.items[t]), item = set && set.items[t];
    if (!item) return null;
    const m = SUBRE.test(tag) ? /[①-⑫]/.exec(tag) : null;
    const part = m ? (item.parts || [])[m[0].charCodeAt(0) - 0x2460] : null;
    return m && !part ? null : { set, item, part };
  }

  const toDollar = (t) => String(t || '').replace(/\\\(([\s\S]*?)\\\)/g, (_, x) => '$' + x + '$');
  function webMerged(w) {
    const ns = w.part ? [w.part] : (w.item.parts || [w.item]);
    const join = (f) => ns.map(n => (ns.length > 1 ? n.label + ' ' : '') + (n[f] || '見詳解').replace(/\n\s*/g, '')).join('　');
    return { src: w.set.src[w.item.number.group], page: '印 ' + [].concat(w.item.page).join('、'),
             q: toDollar([w.item.context, w.item.stem].concat(w.item.parts ? ns.map(n => n.label + ' ' + (n.stem || '')) : []).filter(Boolean).join('\n')),
             steps: [].concat(...(w.item.parts && !w.part ? [w.item] : []).concat(ns).map(n => (n.steps || []).filter(s => s.text).map(s => toDollar(s.text)))),
             ans: toDollar(join('answer')), key: toDollar(join('key')), fig: null };
  }

  const FILL = /(完成|填)[^。]*表/;
  const MARK = { '＼': 'slash', '【墨漬】': 'ink', '【撕毀】': 'torn' };

  const webTable = (n, filled) => !n.table ? '' : `<div style="margin-top:6px">${tblHtml(n.table.map((r, i) => r.reduce((out, c, j) => {
    const last = out[out.length - 1];
    if (MARK[c] === 'torn' && last && last.mark === 'torn') last.span++;
    else if (MARK[c]) out.push({ mark: MARK[c], span: 1 });
    else out.push(c === '' && (i || j) && n.answer_table ? { fill: n.answer_table[i][j], on: filled } : c);
    return out;
  }, [])), n.table.every(r => r.every(c => /^(\\\()?[\d.]+(\\\))?$/.test(c))))}</div>`;

  const br = (t) => String(t || '').replace(/\n/g, '<br>');

  function webOptions(n) {
    if (!n.options) return '';
    const inline = n.options.every(o => texWide(toDollar(o.text)) <= 6);
    return `<div class="p-opts" style="margin-top:7px;display:flex;${inline ? 'flex-wrap:wrap;gap:4px 26px' : 'flex-direction:column;gap:3px'}">${
      n.options.map(o => `<div style="display:flex;gap:6px"><span style="flex:0 0 auto;font-weight:800">(${o.label})</span><span>${br(o.text)}</span></div>`).join('')}</div>`;
  }

  function webParts(sec, tag) {
    const w = webOf(sec, tag);
    if (!w) return null;
    const { item, set } = w, out = [];

    const nodes = item.parts ? (item.steps ? [{ shared: true, steps: item.steps }] : []).concat(item.parts) : [item];
    const len = (n) => n.steps.filter(s => s.kind !== 'break').length;
    const total = nodes.reduce((a, n) => a + len(n), 0);
    const fillAt = item.answer_table ? (item.parts ? nodes.findIndex(n => FILL.test(n.stem || '')) : 0) : -1;
    let before = 0;
    nodes.forEach((node, ni) => {
      const L = len(node), chunks = [[]];
      node.steps.forEach(s => { if (s.kind === 'break') chunks.push([]); else chunks[chunks.length - 1].push(s); });
      const segs = [];
      chunks.filter(c => c.length).forEach(c => {
        const last = segs[segs.length - 1];
        if (last && (L <= 7 || last.length + c.length <= 7)) last.push(...c); else segs.push(c.slice());
      });
      let from = 0;
      segs.forEach((lines, si) => {
        const end = si === segs.length - 1;
        out.push({ web: { set, item, node: item.parts && !node.shared ? node : null, own: node, sub: !!item.parts, before, total, L, from, end,
                          fills: end && (ni === fillAt || (!!item.parts && !!node.answer_table)), filled: fillAt >= 0 && ni > fillAt },
                   lines, ans: end ? node.answer || '' : '' });
        from += lines.length;
      });
      before += L;
    });
    return w.part ? out.filter(p => p.web.own === w.part) : out;
  }

  function webFigs(x, n, answered) {
    const sols = (x.own.solution_figures || []).filter(f => f.from_line == null ? answered : n >= f.from_line);
    const stepOf = (f, cnt, all) => { let k = 0; for (let j = 1; j <= f.steps; j++) if (all ? cnt >= all - Math.floor((f.steps - j) * all / f.steps) : answered) k = j; return k; };
    const top = x.sub ? (x.item.figures || []).map(f => [f, stepOf(f, x.before + n, x.total)]) : [];
    if (sols.length) {
      const at = (f) => f.from_line == null ? Infinity : f.from_line, late = Math.max(...sols.map(at));
      return sols.filter(f => at(f) === late).map(f => [f, f.from_line == null ? f.steps : f.step_lines.filter(l => l <= n).length]);
    }
    return top.concat((x.own.figures || []).map(f => [f, stepOf(f, n, x.L)]));
  }

  function webSvg(x, [f, k]) {
    const box = document.createElement('div');
    box.innerHTML = x.set.figs[f.file];
    box.querySelectorAll('[data-step],[data-until]').forEach(g => {
      const s = g.getAttribute('data-step'), u = g.getAttribute('data-until');
      if ((s && +s > k) || (u && +u <= k)) g.setAttribute('display', 'none'); else g.removeAttribute('display');
    });
    const svg = box.firstElementChild;
    svg.removeAttribute('width'); svg.removeAttribute('height');
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;max-height:none';
    return `<div style="position:relative;flex:${f.width} 1 0;min-width:0;height:100%">${box.innerHTML}</div>`;
  }

  function webCard(x) {
    const figs = (x.sub ? x.item.figures || [] : []).concat(x.own.figures || [], x.own.solution_figures || []);
    const f = figs[0], ratio = f ? f.width / f.height : 1, said = [x.item.context, x.item.stem, x.own.stem].join('');
    const below = !!f && (ratio > 2 || /下圖/.test(said));

    const swap = ratio > 2 && figs.some(g => g.width / g.height <= 2);

    const legend = !!f && [...x.set.figs[f.file].matchAll(/<text x="([\d.]+)[^"]*" y="([\d.]+)[^>]*>[一-龥]/g)].some(m => +m[2] < 32 && +m[1] > f.width * 0.55);
    const pad = legend ? 48 : 26;
    const fig = !f ? '' : `<div class="q-fig" style="${swap ? 'margin-top:8px;width:100%;height:var(--pf-h,230px)' : below
      ? `margin-top:8px;width:100%;aspect-ratio:${f.width}/${f.height};max-height:var(--pf-h,${ratio > 2 ? 300 : 230}px)`
      // 上面留一條給「只看圖」鈕，才不會蓋到折線最右上那一點的數字
      : `flex:0 0 42%;max-width:42%;height:calc(var(--pf-h,220px) + ${pad}px);padding-top:${pad}px;box-sizing:border-box`};display:flex;gap:12px"></div>`;
    const n = x.node, top = [x.item.context, x.item.stem].filter(Boolean).map(br).join('<br>'), table = webTable(x.item, x.filled);

    const late = !top && n && /下表/.test(n.stem || '');
    return `<div style="display:${below ? 'block' : 'flex'};gap:12px;align-items:flex-start;padding:10px 14px">
          <div class="p-qtext" style="flex:1 1 0;min-width:0;font-size:18px;color:${INK};line-height:1.5">${top ? `<div>${top}</div>` : ''}${late ? '' : table}${webOptions(x.item)}${
            n ? `<div style="margin-top:7px">${n.lead ? br(n.lead) + '<br>' : ''}${n.label} ${br(n.stem)}</div>${late ? table : ''}${webTable(n, false)}${webOptions(n)}` : ''}</div>
          ${fig}
        </div>`;
  }

  function merged(sec, tag) {
    const w = webOf(sec, tag);
    if (w) return webMerged(w);
    const all = S(sec);
    if (SUBRE.test(tag) && all[tag]) {
      const d = all[tag];
      return Object.assign({}, d, { steps: (d.steps || []).slice(), ans: d.ans || '',
                                    key: d.key || d.ans || '', fig: d.fig || null });
    }
    const base = all[tag] ? tag : tag.replace(SUBRE, '');
    const d0 = all[base];
    if (!d0) return null;
    const steps = [], ansParts = [], qParts = [], keyParts = [];
    for (const suf of CONT) {
      const d = all[base + suf];
      if (!d) continue;
      const q = String(d.q || '').trim();
      if (q && !qParts.includes(q) && !BOILER.test(q)) qParts.push(q);
      for (const st of d.steps || []) steps.push(st);
      if (d.ans && !ansParts.includes(d.ans)) ansParts.push(d.ans);
      const k = d.key || d.ans;
      if (k && !keyParts.includes(k)) keyParts.push(k);
    }
    return Object.assign({}, d0, { q: qParts.join('\n'), steps,
      ans: ansParts.join('　'), key: keyParts.join('　'), fig: d0.fig || null });
  }

  const CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
  const labNum = (s) => { const i = CIRC.indexOf(s); if (i >= 0) return i + 1; const m = /\d+/.exec(s); return m ? +m[0] : 0; };
  function answerLabels(a) {
    const out = [];
    const re = /[①-⑳]|[(（]\d+[)）]/g;
    let inMath = false, from = 0;
    const s = String(a);
    for (let i = 0; i <= s.length; i++) {
      if (i === s.length || s[i] === '$') {
        if (!inMath) {
          const chunk = s.slice(from, i);
          let m; re.lastIndex = 0;
          while ((m = re.exec(chunk))) out.push({ at: from + m.index, len: m[0].length, n: labNum(m[0]) });
        }
        inMath = !inMath; from = i + 1;
      }
    }
    return out;
  }
  const cleanAns = (a) => String(a || '').trim().replace(/^答\s*[：:]\s*/, '');
  const choiceOnly = (a) => { const m = /^選\s*([(（]\s*[A-Ea-e]\s*[)）])/.exec(a); return m ? m[1] : a; };

  function rowAnswer(sec, tag, label) {
    const d = merged(sec, tag);
    if (!d) return '';
    let a = cleanAns(d.key || d.ans);
    if (!a) return '';
    const tm = /[①-⑳]/.exec(tag) || (label ? /[①-⑳]/.exec(label) : null);
    if (tm) {
      const want = labNum(tm[0]);
      const labs = answerLabels(a);
      const hit = labs.findIndex(l => l.n === want);
      if (labs.length >= 2 && hit >= 0) {
        const L = labs[hit], nx = labs[hit + 1];
        a = a.slice(L.at + L.len, nx ? nx.at : a.length).trim().replace(/[；;，,、]+$/, '').trim();
      } else if (labs.length === 1 && hit === 0 && !a.slice(0, labs[0].at).trim()) {
        a = a.slice(labs[0].at + labs[0].len).trim();
      }
    }
    return tex(choiceOnly(a));
  }

  const rowLabel = (tag, d) =>
    /^印\s*\d+/.test(tag) && d.page ? tag.replace(/^印\s*\d+/, d.page.replace(/\s+/g, ' ')) : tag;

  const pDropCont = (t) => t.replace(/\s*續[一二三四五六七八九十]?(?=\s*(?:[①-⑳]\s*)?$)/, '');
  const pLabel = (sec, tag) => {
    if (!/^印\s*\d+/.test(tag)) return pDropCont(tag);
    const all = S(sec);
    const d = all[tag] || all[tag.replace(SUBRE, '')];
    return pDropCont(d && d.page ? tag.replace(/^印\s*\d+/, d.page.replace(/\s+/g, ' ')) : tag);
  };

  const pRelabel = (h, sec) => h.querySelectorAll('.p-row').forEach(r => {
    const el = r.querySelector('.p-tag');
    if (el) el.textContent = r.dataset.label || pLabel(sec, r.dataset.tag);
  });

  const texWide = (p) => p
    .replace(/\$/g, '')
    .replace(/\\(?:frac|dfrac|tfrac|overline|sqrt|times|div|cdot|ne|le|ge|pm|left|right|text|mathrm)\b/g, 'xx')
    .replace(/\\[a-zA-Z]+/g, 'x')
    .replace(/[{}]/g, '')
    .length;

  const short = (s, n) => {
    const one = String(s || '').split('\n')[0];
    const parts = one.split(/(\$[^$]*\$)/).filter(Boolean);
    let out = '', len = 0, gotMath = false;
    for (const p of parts) {
      const math = p.startsWith('$');
      const vis = math ? texWide(p) : p.length;
      if (len + vis > n && !(math && !gotMath)) {
        if (!math) out += p.slice(0, Math.max(0, n - len));
        return tex(out.replace(/\s+$/, '')) + '…';
      }
      out += p; len += vis;
      if (math) gotMath = true;
    }
    return tex(out.replace(/\s+/g, ' ').trim());
  };

  const qHtml = (q) => String(q || '').split('\n').filter(Boolean)
    .map((seg, i) => `<div style="${i ? 'margin-top:7px' : ''}">${tex(seg)}</div>`).join('');

  function qRow(sec, tag) {
    const d = merged(sec, tag);
    if (!d) return '';
    return `<div class="q-row" data-tag="${tag}" style="display:flex;gap:12px;align-items:baseline;padding:9px 0;border-radius:8px;cursor:pointer">
      <span style="flex:0 0 92px;font-size:${F.tag};font-weight:900;color:${GREY};white-space:nowrap">${rowLabel(tag, d)}</span>
      <span style="flex:1;font-size:${F.q};color:${INK};line-height:1.5">${short(d.q || (S(sec)[tag] || {}).q, 26)}</span>
      ${d.fig && !figSvg(d) ? `<span title="ocho 沒有這張圖，要看紙本" style="flex:0 0 auto;font-size:12px;font-weight:900;color:#8a5a00;background:#fff4d6;border:1px solid #f0dba8;border-radius:6px;padding:0 6px;white-space:nowrap">無圖</span>` : ''}
      <span style="flex:0 0 14px;text-align:right;font-size:${F.go};font-weight:900;color:${C}">›</span></div>`;
  }

  const qCard = (src, page, sub, rows) => {
    const col = SRCCOL[src] || C;
    return `<div style="background:#fff;border:1.5px solid ${T.border};border-radius:14px;overflow:hidden">
      <div style="display:flex;justify-content:space-between;align-items:center;background:${col};padding:7px 15px">
        <span style="font-size:16px;font-weight:900;color:#fff;letter-spacing:.03em">${src}</span>
        <span style="font-size:15px;font-weight:900;color:#fff;background:rgba(255,255,255,.22);border-radius:8px;padding:1px 10px">${page}</span>
      </div>
      <div style="padding:8px 15px 10px">${sub ? `<div style="font-size:13.5px;color:${T.sub};margin-bottom:4px">${sub}</div>` : ''}${rows}</div></div>`;
  };

  function page(h, sec, groups, opt) {
    if (CFG.list === 'item') {
      const cards = groups.map(g => card(g.src, g.page, SRCCOL[g.src] || accentOf(opt), g.sub,
        g.tags.map(t => { const d = merged(sec, t); return d ? text(t, short(d.q, 40), '', '', opt) : ''; }).join(''))).join('');
      return mount(h, cards, sec, opt);
    }
    const render = () => {
      h.innerHTML = `<div style="width:97%;margin:0 auto;display:flex;flex-direction:column;gap:9px">` +
        groups.map(g => qCard(g.src, g.page, g.sub, g.tags.map(t => qRow(sec, t)).join(''))).join('') +
        `</div>`;
      h.querySelectorAll('.q-row').forEach(r => {
        const tag = r.dataset.tag;
        if (!S(sec)[tag] && !webOf(sec, tag)) { r.style.cursor = ''; r.querySelector('span:last-child').remove(); return; }
        r.onmouseenter = () => { r.style.background = T.hover; };
        r.onmouseleave = () => { r.style.background = ''; };
        r.onclick = () => detail(h, sec, tag, render, opt);
        ldRowButton(r, sec, tag);
        quadRowButton(r, sec, tag);
      });
      MJx(h);
      fit(h);
    };
    render();
  }

  const pRow = (tag, bodyHtml, ans, fs, label, opt) => {
    const auto = ans === undefined || ans === null || ans === '';
    return `<div class="p-row" data-tag="${tag}"${label ? ` data-label="${label}"` : ''} style="display:flex;gap:9px;align-items:baseline;padding:2px 0;border-radius:8px">
       <span class="p-tag" style="flex:0 0 72px;font-size:${F.tag};font-weight:900;color:${GREY};white-space:nowrap">${tag}</span>
       <span style="flex:1;font-size:${fs};color:${INK};line-height:1.55">${bodyHtml}</span>
       <span class="p-ans"${auto ? ' data-auto="1"' : ''} style="flex:0 0 auto;font-size:${F.ans};font-weight:900;color:${GRN};white-space:nowrap;overflow:hidden;max-width:0;opacity:0;transition:opacity .12s">${auto ? '' : ans}</span>
       <span class="p-go" style="flex:0 0 auto;width:12px;text-align:right;font-size:${F.go};font-weight:900;color:${accentOf(opt)};opacity:0">›</span></div>`;
  };
  const item = (tag, t, ans, label, opt) => pRow(tag, `\\(${t}\\)`, ans, F.tex, label, opt);
  const text = (tag, html, ans, label, opt) => pRow(tag, html, ans, F.text, label, opt);
  const card = (src, page, col, sub, rows) =>
    `<div style="background:#fff;border:1.5px solid ${T.border};border-radius:14px;overflow:hidden">
       <div style="display:flex;justify-content:space-between;align-items:center;background:${col};padding:4px 13px">
         <span style="font-size:13px;font-weight:900;color:#fff;letter-spacing:.03em">${src}</span>
         <span style="font-size:13px;font-weight:900;color:#fff;background:rgba(255,255,255,.22);border-radius:8px;padding:1px 9px">${page}</span>
       </div>
       <div style="padding:5px 13px 7px">
         ${sub ? `<div style="font-size:11.5px;color:${T.sub};margin-bottom:1px">${sub}</div>` : ''}
         ${rows}</div></div>`;
  const pWrap = (cards) =>
    `<div style="width:97%;margin:0 auto;display:flex;flex-direction:column;gap:8px">${cards}
       <button class="p-sol" style="align-self:center;margin-top:2px;border:1.5px solid ${GRN};background:#fff;color:${GRN};font-weight:900;font-size:13px;border-radius:999px;padding:4px 18px;cursor:pointer">顯示解答</button></div>`;

  function mount(h, cards, sec, opt) {
    const render = () => {
      h.innerHTML = pWrap(cards);
      h.querySelectorAll('.p-ans[data-auto]').forEach(e => {
        const r = e.closest('.p-row');
        const a = r ? rowAnswer(sec, r.dataset.tag, r.dataset.label) : '';
        if (a) e.innerHTML = a; else e.remove();
      });
      const btn = h.querySelector('.p-sol');
      const ans = [...h.querySelectorAll('.p-ans')];
      if (btn) btn.onclick = () => {
        const on = !(ans[0] && ans[0].style.opacity === '1');
        ans.forEach(e => {
          e.style.maxWidth = on ? 'none' : '0';
          e.style.opacity = on ? '1' : '0';
        });
        btn.textContent = on ? '收起解答' : '顯示解答';
        pAfter(h);
      };
      const all = sec && window.SOLUTIONS && window.SOLUTIONS[sec];

      if (!all) h.querySelectorAll('.p-go').forEach(e => e.remove());

      else h.querySelectorAll('.p-row').forEach(row => {
        const tag = row.dataset.tag;
        if (!(all[tag] || all[tag.replace(SUBRE, '')])) { row.querySelector('.p-go').remove(); return; }
        row.style.cursor = 'pointer';
        row.querySelector('.p-go').style.opacity = '.55';
        row.onmouseenter = () => { row.style.background = T.hover; };
        row.onmouseleave = () => { row.style.background = ''; };
        row.onclick = () => { h.__row = row.querySelector('.p-tag + span').innerHTML; detail(h, sec, tag, render, opt); };
      });
      pRelabel(h, sec);
      if (all) quadButtons(h, sec);
      MJx(h);
      pAfter(h);
    };
    render();
  }

  const QWHY = /^([^$：:]{2,20})[：:]\s*(.+)$/;

  function splitChain(line) {
    const m = /^(.*?)\$([^$]+)\$\s*$/.exec(line);
    if (!m) return [line];
    const pre = m[1], math = m[2], parts = [];
    let depth = 0, cur = '';
    for (const ch of math) {
      if ('({['.includes(ch)) depth++;
      if (')}]'.includes(ch)) depth--;
      if (ch === '=' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch;
    }
    parts.push(cur);
    if (parts.length <= 2) return [line];
    const head = parts[0].trim();
    return parts.slice(1).map((q, i) => i === 0 ? `${pre}$${head ? head + ' ' : ''}=${q}$` : `$=${q}$`);
  }
  const plain = (t) => String(t || '').replace(/\$|\s/g, '');
  function quadCell(sec, tag) {
    const all = S(sec);
    if (!SUBRE.test(tag) || !all[tag]) return null;
    const d = merged(sec, tag);
    if (!d || d.fig || d.table || !d.steps.length || d.steps.some(t => QNUM.test(String(t)))) return null;
    const lines = [];
    d.steps.forEach(st => {
      const w = QWHY.exec(String(st));
      (w ? splitChain(w[2]) : splitChain(String(st)))
        .forEach((t, i) => lines.push({ why: w && i === 0 ? w[1] : '', t }));
    });
    const ans = cleanAns(d.key || d.ans);
    if (ans && !plain(lines[lines.length - 1].t).includes(plain(ans))) lines.push({ why: '', t: '答：' + ans });
    if (lines.length > 4 || lines.some(l => texWide(l.t) > 46)) return null;
    return { steps: d.steps, lines: lines.map((l, i) => ({ why: l.why, html: tex(l.t), cont: /^\$=/.test(l.t), fin: i === lines.length - 1 })) };
  }

  const gcdN = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const Fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcdN(n, d); return { n: n / g, d: d / g }; };
  const fSub = (a, b) => Fr(a.n * b.d - b.n * a.d, a.d * b.d);
  const fMul = (a, b) => Fr(a.n * b.n, a.d * b.d);
  const fDiv = (a, b) => Fr(a.n * b.d, a.d * b.n);
  function parsePoly(src) {
    const s = src.replace(/\s+/g, '').replace(/\\[dt]?frac\{(\d+)\}\{(\d+)\}/g, '$1/$2');
    const co = {}; let max = 0;
    for (const t of s.match(/[+-]?[^+-]+/g) || []) {
      const m = /^([+-]?)(\d+(?:\/\d+)?)?(x(?:\^\{?(\d+)\}?)?)?$/.exec(t);
      if (!m || (!m[2] && !m[3])) return null;
      const sg = m[1] === '-' ? -1 : 1;
      let c = Fr(sg);
      if (m[2]) { const [p, q] = m[2].split('/').map(Number); c = Fr(sg * p, q || 1); }
      const deg = m[3] ? (m[4] ? +m[4] : 1) : 0;
      co[deg] = c; max = Math.max(max, deg);
    }
    const arr = [];
    for (let k = max; k >= 0; k--) arr.push(co[k] || Fr(0));
    return arr;
  }
  const ldTerm = (c, deg, first) => {
    const a = Fr(Math.abs(c.n), c.d);
    const num = a.d === 1 ? String(a.n) : `\\dfrac{${a.n}}{${a.d}}`;
    const x = deg === 0 ? '' : deg === 1 ? 'x' : `x^{${deg}}`;
    return (c.n < 0 ? '-' : first ? '' : '+\\,') + (deg > 0 && a.n === 1 && a.d === 1 ? x : num + x);
  };
  const ldPoly = (cs, top) => {
    const out = []; cs.forEach((c, i) => { if (c.n) out.push(ldTerm(c, top - i, !out.length)); });
    return out.length ? out.join('') : '0';
  };

  const ldPlain = (t) => String(t || '').replace(/商式|餘式|為|\$|\\\(|\\\)|\\,|\\[dt]?frac|\s/g, '');
  function ldCell(sec, tag, whole) {
    const all = S(sec);
    if ((!whole && !SUBRE.test(tag)) || !all[tag]) return null;
    const d = merged(sec, tag);

    const qAll = String(d && d.q || '');

    const choice = /[(（]A[)）]/.test(qAll);
    let mm;
    if (choice) {
      const m2 = /\$([^$]+)\$\s*除以\s*\$([^$]+)\$/.exec(qAll);
      if (!m2 || (qAll.match(/除以/g) || []).length !== 1) return null;
      mm = [null, m2[1], m2[2]];
    } else {
      if (!/商式/.test(qAll) || !/餘式/.test(qAll)) return null;
      const q = qAll.split('\n').slice(-1)[0].replace(/\s+/g, '');
      mm = /\$\(([^$]+)\)\\div\(([^$]+)\)\$/.exec(q);
      if (!mm || (q.match(/\\div/g) || []).length !== 1) return null;
    }
    const N = parsePoly(mm[1]), D = parsePoly(mm[2]);
    if (!N || !D || !D[0].n || N.length < D.length) return null;
    const n = N.length - 1, m = D.length - 1, r = N.slice(), rounds = [], Q = [];
    for (let k = 0; k <= n - m; k++) {
      const qk = fDiv(r[k], D[0]); Q.push(qk);
      const prod = D.map(x => fMul(qk, x));
      prod.forEach((p, j) => { r[k + j] = fSub(r[k + j], p); });
      rounds.push({ k, q: qk, prod, rem: r.slice(k + 1, Math.min(n, k + m + 1) + 1) });
    }
    const Qt = ldPoly(Q, n - m), Rt = ldPoly(r.slice(n - m + 1), m - 1);
    let fin = `商式為 \\(${Qt}\\)，餘式為 \\(${Rt}\\)`;
    if (choice) {

      const L = (/[(（]([A-D])[)）]/.exec(String(d.key || d.ans || '')) || [])[1];
      const om = L && new RegExp(`[(（]${L}[)）]` + /\s*(.+?)(?=\s*[(（][A-D][)）]|　|\n|$)/.source).exec(qAll);
      if (!om) return null;
      const opt = ldPlain(om[1]);
      const R = r.slice(n - m + 1), sum = Q.map((c, i) => { const j = i - (Q.length - R.length); return j >= 0 ? Fr(c.n * R[j].d + R[j].n * c.d, c.d * R[j].d) : c; });
      const St = ldPoly(sum, n - m);
      if (opt === ldPlain(Rt) || opt === ldPlain(Qt) || opt === ldPlain(Qt) + '，' + ldPlain(Rt)) fin += `，選 (${L})`;
      else if (opt === ldPlain(St) && R.length <= Q.length) fin += `，兩者之和為 \\(${St}\\)，選 (${L})`;
      else return null;
    } else {
      const key = String(d.key || '').split(/[、，,]/);
      if (key.length !== 2 || ldPlain(key[0]) !== ldPlain(Qt) || ldPlain(key[1]) !== ldPlain(Rt)) return null;
    }
    const C = n + 1, M = (t) => `\\(${t}\\)`;
    const td = (cls, html) => `<td${cls ? ` class="${cls}"` : ''}>${html || ''}</td>`;
    const row = (cells, attr, under) => `<tr${attr}>${td()}${td()}${[...Array(C).keys()].map(i => td(under && under.has(i) ? 'uline' : '', cells[i])).join('')}</tr>`;
    const qc = {};
    rounds.forEach((rd, i) => { qc[rd.k] = `<span class="bd-r" data-r="${i + 1}">${M(ldTerm(rd.q, n - m - rd.k, i === 0))}</span>`; });
    let rows = `<tr>${td()}${td()}${[...Array(C).keys()].map(i => td('', qc[i])).join('')}</tr>`;

    let last = N.length - 1; while (last > 0 && !N[last].n) last--;
    rounds.forEach(rd => D.forEach((x, j) => { if (x.n && rd.prod[j].n) last = Math.max(last, rd.k + j); }));
    rows += `<tr>${td('', M(ldPoly(D, m)))}${td('paren', ')')}${N.map((c, i) => td('vin', i > last ? '' : M(ldTerm(c, n - i, i === 0)))).join('')}</tr>`;
    rounds.forEach((rd, i) => {
      const pc = {}, under = new Set(), rc = {};
      rd.prod.forEach((p, j) => { if (j > 0 && !D[j].n) return; pc[rd.k + j] = M(ldTerm(p, n - rd.k - j, j === 0)); });
      for (let j = rd.k; j <= Math.min(n, rd.k + m + 1); j++) under.add(j);
      rows += row(pc, ` class="bd-r" data-r="${i + 1}"`, under);
      let first = true;
      rd.rem.forEach((c, j) => {
        if (first && !c.n && j < rd.rem.length - 1) return;
        if (!first && !c.n && rd.k + 1 + j > last) return;
        rc[rd.k + 1 + j] = M(ldTerm(c, n - rd.k - 1 - j, first)); first = false;
      });
      rows += row(rc, ` class="bd-r" data-r="${i + 1}"`);
    });
    return { qHtml: M(`(${mm[1]})\\div(${mm[2]})`), n: rounds.length + 1,
             html: `<table class="bd-ld">${rows}</table><div class="bd-ld-fin bd-r" data-r="${rounds.length + 1}">${fin}</div>` };
  }

  const ldFix = (c) => Object.assign(c, { html: c.html.replace(/data-r="(\d+)"/g, (_, v) => `data-r="${v - 1}"`) });

  function vaCell(sec, tag) {
    const all = S(sec);
    if (!SUBRE.test(tag) || !all[tag]) return null;
    const d = merged(sec, tag), q = String(d && d.q || '');
    if (!/直式/.test(q) || /[(（]A[)）]/.test(q)) return null;
    const ms = [...q.matchAll(/\$\(([^$()]+)\)([+-])\(([^$()]+)\)\$/g)];
    if (ms.length !== 1) return null;
    const [, as, op, bs] = ms[0];
    const A = parsePoly(as), B = parsePoly(bs), R0 = parsePoly(String(d.ans || '').replace(/\$/g, ''));
    if (!A || !B || !R0) return null;
    const n = Math.max(A.length, B.length) - 1, C = n + 1;
    const pad = (p) => { const out = []; for (let i = 0; i < C - p.length; i++) out.push(null); return out.concat(p); };
    const A2 = pad(A), B2 = pad(B);
    const R = A2.map((a, i) => { const x = a || Fr(0), y = B2[i] || Fr(0); return Fr(op === '+' ? x.n * y.d + y.n * x.d : x.n * y.d - y.n * x.d, x.d * y.d); });
    const R1 = pad(R0).map(c => c || Fr(0));
    if (R.some((c, i) => c.n !== R1[i].n || c.d !== R1[i].d)) return null;
    const M = (t) => `\\(${t}\\)`;
    const P = [A, B].some(p => p.some(c => !c.n)) ? 1 : 0;
    const cells = (p, src) => {
      let first = true;
      return p.map((c, i) => {
        if (!c) return '';
        const t = M(ldTerm(c, n - i, first)); first = false;
        return src[i - (C - src.length)].n ? t : `<span class="bd-r" data-r="1" style="color:#b45309">${t}</span>`;
      });
    };
    const ca = cells(A2, A), cb = cells(B2, B);
    let lead = R.findIndex(c => c.n); if (lead < 0) lead = C - 1;
    const td = (cls, html) => `<td${cls ? ` class="${cls}"` : ''}>${html || ''}</td>`;
    const rows = `<tr>${td()}${ca.map(h => td('', h)).join('')}</tr>`
      + `<tr>${td('uline', M(op === '+' ? '+)' : '-)'))}${cb.map(h => td('uline', h)).join('')}</tr>`
      + `<tr>${td()}${R.map((c, i) => td('', i < lead ? '' : `<span class="bd-r" data-r="${P + 1 + i}">${M(ldTerm(c, n - i, i === lead))}</span>`)).join('')}</tr>`;
    return { qHtml: M(`(${as})${op}(${bs})`), n: P + C + 1, va: true,
             html: `<table class="bd-ld">${rows}</table><div class="bd-ld-fin bd-r" data-r="${P + C + 1}">答：${M(ldPoly(R, n).replace(/\\,/g, ''))}</div>` };
  }

  function vmCell(sec, tag) {
    const all = S(sec);
    if (!SUBRE.test(tag) || !all[tag]) return null;
    const d = merged(sec, tag), q = String(d && d.q || '');
    if (!/直式/.test(q) || /[(（]A[)）]/.test(q)) return null;
    const ms = [...q.matchAll(/\$\(([^$()]+)\)\(([^$()]+)\)\$/g)];
    if (ms.length !== 1) return null;
    const [, as, bs] = ms[0];
    const A = parsePoly(as), B = parsePoly(bs), R0 = parsePoly(String(d.ans || '').replace(/\$/g, ''));
    if (!A || !B || !R0) return null;
    const dA = A.length - 1, dB = B.length - 1, n = dA + dB, C = n + 1;
    const fAdd = (a, b) => Fr(a.n * b.d + b.n * a.d, a.d * b.d);
    const parts = [];
    for (let j = dB; j >= 0; j--) {
      if (!B[j].n) continue;
      const row = Array(C).fill(null);
      A.forEach((a, i) => { row[n - ((dA - i) + (dB - j))] = fMul(a, B[j]); });
      parts.push(row);
    }
    const R = Array(C).fill(0).map((_, k) => parts.reduce((s, p) => p[k] ? fAdd(s, p[k]) : s, Fr(0)));
    const R1 = Array(Math.max(0, C - R0.length)).fill(Fr(0)).concat(R0);
    if (R1.length !== C || R.some((c, i) => c.n !== R1[i].n || c.d !== R1[i].d)) return null;
    const M = (t) => `\\(${t}\\)`;
    const P = [A, B].some(p => p.some(c => !c.n)) ? 1 : 0;
    const right = (p) => Array(C - p.length).fill(null).concat(p);
    const terms = (row, amber, r) => {
      let first = true;
      return row.map((c, i) => {
        if (!c) return '';
        const t = M(ldTerm(c, n - i, first)); first = false;
        if (amber && !c.n) return `<span class="bd-r" data-r="1" style="color:#b45309">${t}</span>`;
        return r ? `<span class="bd-r" data-r="${r}">${t}</span>` : t;
      });
    };
    const td = (cls, html) => `<td${cls ? ` class="${cls}"` : ''}>${html || ''}</td>`;
    const K = parts.length, sum = K > 1;
    let rows = `<tr>${td()}${terms(right(A), true).map(h => td('', h)).join('')}</tr>`
      + `<tr>${td('uline', M('\\times)'))}${terms(right(B), true).map(h => td('uline', h)).join('')}</tr>`;
    parts.forEach((p, k) => {
      const u = sum && k === K - 1 ? 'uline' : '';

      rows += `<tr class="bd-r" data-r="${P + 1 + k}">${td(u)}${terms(p, false).map(h => td(u, h)).join('')}</tr>`;
    });
    if (sum) rows += `<tr>${td()}${terms(R.map((c, i) => i < R.findIndex(x => x.n) ? null : c), false, P + K + 1).map(h => td('', h)).join('')}</tr>`;
    const fin = P + K + (sum ? 2 : 1);
    return { qHtml: M(`(${as})(${bs})`), n: fin, va: true,
             html: `<table class="bd-ld">${rows}</table><div class="bd-ld-fin bd-r" data-r="${fin}">答：${M(ldPoly(R, n).replace(/\\,/g, ''))}</div>` };
  }

  function ldOpen(cells, base) {
    if (!window.BOARD) return;
    const groups = [];
    for (let i = 0; i < cells.length; i += 2) {
      const part = cells.slice(i, i + 2);
      groups.push({ label: base + (cells.length > 1 ? ' ' + part.map(c => c.no).join('') : ''), cells: part });
    }

    const va = cells.every(c => c.va);
    window.BOARD.openQuad({ title: va ? '計算紙（直式）' : '計算紙（直式兩題）', note: va ? '點一格看下一步' : '點一格看下一回合',
                            stepWord: va ? '下一步' : '下一回合', cols: 2, rows: 1, groups });
  }
  function ldRowButton(r, sec, tag) {
    if (typeof document === 'undefined' || webOf(sec, tag)) return;
    const all = S(sec), subs = [];
    for (const no of CIRC) { if (all[tag + ' ' + no]) subs.push(no); else break; }
    if (!subs.length) return;
    let cells = subs.map(no => { const c = ldCell(sec, tag + ' ' + no) || vaCell(sec, tag + ' ' + no) || vmCell(sec, tag + ' ' + no); return c && Object.assign({ no: subs.length > 1 ? no : '' }, ldFix(c)); });

    if (cells.some(x => !x) && all[tag + ' 續']) { const c = ldCell(sec, tag, true); cells = c ? [Object.assign({ no: '' }, ldFix(c))] : [null]; }
    if (cells.some(x => !x)) return;
    const go = r.querySelector('span:last-child');
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'p-quad';
    b.textContent = '直式';
    b.style.cssText = `flex:0 0 auto;align-self:center;border:1.5px solid ${C};background:#fff;color:${C};font-weight:900;font-size:13px;border-radius:999px;padding:1px 10px;cursor:pointer`;
    b.onclick = (e) => { e.stopPropagation(); ldOpen(cells, rowLabel(tag, merged(sec, tag) || {})); };
    r.insertBefore(b, go);
  }

  function quadRowButton(r, sec, tag) {
    if (typeof document === 'undefined' || r.querySelector('.p-quad') || webOf(sec, tag)) return;
    const all = S(sec), subs = [];
    for (const no of CIRC) { if (all[tag + ' ' + no]) subs.push(no); else break; }
    if (subs.length < 2) return;

    const ansNos = String((merged(sec, tag) || {}).ans || '').replace(/\$[^$]*\$/g, '').match(/[①-⑳]/g) || [];
    if (ansNos.some(no => !subs.includes(no))) return;

    if (/[(（]A[)）]/.test(String((merged(sec, tag) || {}).q || ''))) return;
    const qs = new Set();
    const cells = subs.map(no => {
      const t = tag + ' ' + no, c = quadCell(sec, t), d = merged(sec, t);
      const q0 = String(d && d.q || '');
      if (/承上|[(（]A[)）]/.test(q0) || qs.has(q0)) return null;
      qs.add(q0);

      const q = String(d && d.q || '').split('\n').slice(-1)[0].replace(/[①-⑳]\s*/g, '')
        .replace(/^(計算|化簡)[^$：:]{0,12}[：:]\s*(?=\$)/, '').trim();

      if (!c || !q || texWide(q) > 46 || /\$\s*[：:][^$]*$/.test(q)) return null;
      return { no, qHtml: tex(q), lines: c.lines, steps: c.steps };
    });
    if (cells.some(x => !x)) return;
    const sig = cells.map(x => JSON.stringify(x.steps));
    if (new Set(sig).size < sig.length) return;
    const go = r.querySelector('span:last-child');
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'p-quad';
    b.textContent = '四題';
    b.title = '四題一起檢討';
    b.style.cssText = `flex:0 0 auto;align-self:center;border:1.5px solid ${C};background:#fff;color:${C};font-weight:900;font-size:13px;border-radius:999px;padding:1px 10px;cursor:pointer`;
    b.onclick = (e) => {
      e.stopPropagation();
      if (!window.BOARD) return;

      const d0 = merged(sec, tag) || {}, q1 = String((merged(sec, tag + ' ' + subs[0]) || {}).q || '').split('\n');
      const stem = q1.length > 1 ? q1[0].trim() : '';
      const base = rowLabel(tag, d0), tail = /[：:]$/.test(stem) && !/\$/.test(stem) && stem.length <= 24 && !/^(計算|化簡|求下列各式的值)/.test(stem) ? '　' + stem : '', groups = [];
      for (let i = 0; i < cells.length; i += 4) {
        const part = cells.slice(i, i + 4);
        groups.push({ label: base + ' ' + (part.length >= 3 ? part[0].no + '～' + part[part.length - 1].no : part.map(c => c.no).join('')) + tail,
                      cells: part });
      }
      window.BOARD.openQuad({ groups });
    };
    r.insertBefore(b, go);
  }

  function quadButtons(h, sec) {

    if (typeof document === 'undefined') return;
    const cards = new Map();
    h.querySelectorAll('.p-row').forEach(r => {
      const c = r.parentElement && r.parentElement.parentElement;
      if (!c) return;
      if (!cards.has(c)) cards.set(c, []);
      cards.get(c).push(r);
    });
    cards.forEach((rows, c) => {
      if (rows.length < 2 || rows.length > 4) return;
      const head0 = c.firstElementChild, badge0 = head0 && head0.lastElementChild;
      const lds = rows.map(r => ldCell(sec, r.dataset.tag));
      if (head0 && badge0 && lds.every(Boolean)) {
        const labsOf = () => rows.map(r => { const t = r.querySelector('.p-tag'); return t ? t.textContent.trim() : r.dataset.tag; });
        const noOf = (l) => { const m = /[①-⑳]/.exec(l); return m ? m[0] : l; };
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'p-quad';
        b.textContent = '直式兩題一起檢討';
        b.style.cssText = 'margin-left:auto;margin-right:8px;border:1.5px solid #fff;background:rgba(255,255,255,.18);color:#fff;font-weight:900;font-size:12px;border-radius:999px;padding:1px 10px;cursor:pointer';
        b.onclick = (e) => {
          e.stopPropagation();
          if (!window.BOARD) return;
          const labs = labsOf(), groups = [];
          for (let i = 0; i < rows.length; i += 2) {
            const idx = [i, i + 1].filter(j => j < rows.length);
            groups.push({ label: labs[idx[0]].replace(SUBRE, '') + ' ' + idx.map(j => noOf(labs[j])).join(''),
                          cells: idx.map(j => Object.assign({ no: noOf(labs[j]) }, ldFix(Object.assign({}, lds[j])))) });
          }
          window.BOARD.openQuad({ title: '計算紙（直式兩題）', note: '點一格看下一回合', stepWord: '下一回合', cols: 2, rows: 1, groups });
        };
        head0.insertBefore(b, badge0);
        return;
      }
      const cells = rows.map(r => quadCell(sec, r.dataset.tag));
      if (cells.some(x => !x)) return;
      const sig = cells.map(x => JSON.stringify(x.steps));
      if (new Set(sig).size < sig.length) return;
      const head = c.firstElementChild, pageBadge = head && head.lastElementChild;
      if (!head || !pageBadge) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'p-quad';
      b.textContent = '四題一起檢討';
      b.style.cssText = 'margin-left:auto;margin-right:8px;border:1.5px solid #fff;background:rgba(255,255,255,.18);color:#fff;font-weight:900;font-size:12px;border-radius:999px;padding:1px 10px;cursor:pointer';
      b.onclick = (e) => {
        e.stopPropagation();
        if (!window.BOARD) return;
        const labs = rows.map(r => { const t = r.querySelector('.p-tag'); return t ? t.textContent.trim() : r.dataset.tag; });
        const no = (l) => { const m = /[①-⑳]/.exec(l); return m ? m[0] : l; };

        const grp = [];
        labs.forEach(l => { const base = l.replace(SUBRE, ''), g = grp[grp.length - 1];
          if (g && g.base === base) g.nos.push(no(l)); else grp.push({ base, nos: [no(l)] }); });
        const run = (ns) => ns.length >= 3 && ns.every((n, i) => !i || CIRC.indexOf(n) === CIRC.indexOf(ns[i - 1]) + 1)
          ? ns[0] + '～' + ns[ns.length - 1] : ns.join('');
        window.BOARD.openQuad({
          label: grp.map(g => g.base + ' ' + run(g.nos)).join('、'),
          cells: rows.map((r, i) => ({ no: no(labs[i]), q: r.querySelector('.p-tag + span'), lines: cells[i].lines })),
        });
      };
      head.insertBefore(b, pageBadge);
    });
  }

  const detail = (h, sec, tag, back, opt) =>
    CFG.detail === 'single' ? detailSingle(h, sec, tag, back, opt) : detailSegments(h, sec, tag, back, opt);

  const QNUM = /^\s*[①-⑳]/;

  function parts(sec, tag) {
    const d0 = S(sec)[tag];
    if (!d0) return [];
    const raw = [];
    for (const suf of CONT) {
      const d = S(sec)[tag + suf];
      if (!d) continue;
      const q = String(d.q || '').trim();
      raw.push({
        q: (!q || BOILER.test(q)) ? String(d0.q || '') : q,
        steps: d.steps || [], ans: d.ans || '', fig: d.fig || d0.fig || null, table: d.table || null,
        figSol: !!(d.fig ? d.figSol : d0.figSol)
      });
    }

    const nOf = (p) => p.steps.length + (p.ans ? 1 : 0) + (p.fig ? 3 : 0);
    const out = [];
    for (const p of raw) {
      const last = out[out.length - 1];
      if (last && last.q === p.q && nOf(last) + nOf(p) - (last.fig && p.fig ? 3 : 0) <= 7) {
        last.steps = last.steps.concat(p.steps);
        last.ans = [last.ans, p.ans].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join('　');
        last.fig = last.fig || p.fig;

        if (last.table && p.table && JSON.stringify(last.table) !== JSON.stringify(p.table)) last.tableSol = p.table;
        last.table = last.table || p.table;
        last.figSol = last.figSol || p.figSol;
      } else out.push({ q: p.q, steps: p.steps.slice(), ans: p.ans, fig: p.fig, table: p.table, figSol: p.figSol });
    }
    return out;
  }

  const setAsk = (h, live, get) => { h.__ask = get; h.__ask.live = live; };
  function webAsk(w) {
    const { item, set } = w, ps = w.part ? [w.part] : item.parts || [];
    const top = [item.context, item.stem].filter(Boolean).map(br).join('<br>'), tbl = webTable(item, false);
    const late = !top && ps.length && /下表/.test(ps[0].stem || '');
    const figs = [].concat(item.figures || [], ...ps.map(n => n.figures || []));
    return { html: `<div class="rq-p">${top}${late ? '' : tbl}${webOptions(item)}</div>` + ps.map((n, i) =>
               `<div class="rq-p">${n.lead ? br(n.lead) + '<br>' : ''}${n.label} ${br(n.stem)}${late && !i ? tbl : ''}${webTable(n, false)}${webOptions(n)}</div>`).join(''),
             figs: figs.map(f => webSvg({ set }, [f, 0])) };
  }

  const ASK_DROP = { '第4章 會9 續一': 1, '第5章 總素2 續': 1, '補充2 補3 續一': 1, '1-3 延伸 續': 1, '1-3 延伸另解 續': 1, '段3 核4-1概4-1 續': 1 };
  const ASK_KEEP = { '第3章 總素1 續': 1 };
  const askLine = (l) => !/承上/.test(l) || (!/繼續|解法。$|下列各[式題]。$/.test(l) && /承上題|[①-⑳？＿]|[(（]\d[)）]|下列/.test(l));

  const blankTable = (t) => t.some(r => r.includes('')) ? t : t.map((r, i) => i < 2 ? r : r.map((c, j) => j ? '' : c));
  function qAsk(sec, tag) {
    const base = tag.replace(SUBRE, ''), all = S(sec), lines = [], tables = [], figs = [];
    const add = (a, x) => { if (x && !a.includes(x)) a.push(x); };
    for (const suf of all[base] ? CONT : []) {
      const d = all[base + suf], id = sec + ' ' + base + suf;
      if (!d || ASK_DROP[id]) continue;
      String(d.q || '').split('\n').forEach(l => { if (suf && !ASK_KEEP[id] && !askLine(l)) return;
        const m = /^([^：$]{4,}：)[②-⑳(]/.exec(l);
        add(lines, (suf && m && lines.join().includes(m[1]) ? l.slice(m[1].length) : l).trim()); });
      if (d.table) add(tables, tblHtml(isFill(d.q) ? blankTable(d.table) : d.table));
      if (!d.figSol) add(figs, figSvg(d));
    }
    return { stem: lines.join('\n'), asks: merged(sec, base) ? merged(sec, base).steps : [], tex, extra: tables.join(''), figs };
  }
  function segAsk(sec, tag) {
    const w = webOf(sec, tag);
    return w ? webAsk(w) : qAsk(sec, tag);
  }

  function detailSegments(h, sec, tag, back) {
    const ps = webParts(sec, tag) || parts(sec, tag);
    if (!ps.length) return false;
    const d0 = merged(sec, tag);
    const col = SRCCOL[d0.src] || C;
    let idx = 0;

    const render = () => {
      const p = ps[idx], x = p.web;
      const svg = figSvg(p);
      const lines = x ? [...p.lines.map(s => ({ t: br(s.text), more: s.kind === 'more' })), ...(p.ans ? [{ t: '答：' + br(p.ans), fin: 1 }] : [])] : [...p.steps.map(t => ({ t: tex(t), q: QNUM.test(String(t)) })),
                     ...(p.table && isFill(p.q) ? [{ t: tblHtml(p.table) }] : []),
                     ...(p.tableSol ? [{ t: tblHtml(p.tableSol) }] : []),
                     ...(svg && p.figSol ? [{ t: solFigHtml(svg) }] : []),
                     ...(p.ans ? [{ t: '答：' + tex(p.ans), fin: 1 }] : [])];

      const n = lines.length + (svg || (x && webFigs(x, x.L, true).length) ? 3 : 0);
      const fs = p.tableSol ? 22 : n <= 7 ? 20 : n <= 10 ? 18 : 16;

      const gap = p.tableSol ? 10 : n <= 7 ? 26 : n <= 10 ? 18 : 11;
      const more = ps.length > 1;

      h.innerHTML = `<div style="width:97%;margin:0 auto;display:flex;flex-direction:column;gap:10px">
      <div style="background:#fff;border:1.5px solid ${T.border};border-radius:14px;overflow:hidden">
        <div style="display:flex;justify-content:space-between;align-items:center;background:${col};padding:5px 13px">
          <span style="font-size:13.5px;font-weight:900;color:#fff">${d0.src}　${rowLabel(tag, d0)}${x && x.node && tag.replace(SUBRE, '') === tag ? ' ' + x.node.label : ''}</span>
          <span style="display:flex;gap:7px;align-items:center">
            ${more ? `<button class="q-prev-part" ${idx ? '' : 'disabled'} style="border:0;background:rgba(255,255,255,${idx ? '.28' : '.10'});color:#fff;font-weight:900;font-size:13px;border-radius:7px;padding:1px 8px;cursor:${idx ? 'pointer' : 'default'};opacity:${idx ? 1 : .5}">‹</button>
            <span style="font-size:12.5px;font-weight:900;color:#fff;opacity:.92">第 ${idx + 1}／${ps.length} 段</span>
            <button class="q-next-part" ${idx < ps.length - 1 ? '' : 'disabled'} style="border:0;background:rgba(255,255,255,${idx < ps.length - 1 ? '.28' : '.10'});color:#fff;font-weight:900;font-size:13px;border-radius:7px;padding:1px 8px;cursor:${idx < ps.length - 1 ? 'pointer' : 'default'};opacity:${idx < ps.length - 1 ? 1 : .5}">›</button>` : ''}
            <span style="font-size:13px;font-weight:900;color:#fff;background:rgba(255,255,255,.22);border-radius:8px;padding:1px 9px">${d0.page}</span>
          </span>
        </div>
        ${x ? webCard(x) : `<div style="display:flex;gap:12px;align-items:flex-start;padding:10px 14px">
          <div class="p-qtext" style="flex:1 1 0;min-width:0;font-size:${p.tableSol ? 20 : 18}px;color:${INK};line-height:1.5">${qHtml(p.q)}
            ${p.table && !isFill(p.q) ? `<div style="margin-top:6px">${tblHtml(p.table)}</div>` : ''}
            ${p.fig && !svg ? `<div style="margin-top:6px;font-size:13px;font-weight:900;color:#8a5a00;background:#fff4d6;border:1px solid #f0dba8;border-radius:8px;padding:4px 10px;display:inline-block">⚠ ocho 沒有這張圖，請看紙本 ${d0.page}</div>` : ''}</div>
          ${svg && !p.figSol ? `<div class="q-fig" style="flex:0 0 40%;max-width:40%;height:var(--pf-h,220px);display:flex;align-items:center;justify-content:center">${svg}</div>` : ''}
        </div>`}
      </div>
      <div style="background:#fff;border:1.5px solid ${T.border};border-radius:14px;padding:13px 18px var(--pf-pb,22px);display:flex;flex-direction:column;gap:min(${gap}px,var(--pf-gap,${gap}px));min-height:var(--pf-min,${p.tableSol ? 0 : x && n > 10 ? 130 : Math.max(130, lines.length * 52)}px)">
        ${lines.map((l, i) => `<div class="${l.q ? 'q-ask' : 'q-line'}" data-i="${i}" style="${l.q ? '' : 'visibility:hidden;'}font-size:${l.fin ? fs + 2 : fs}px;
          font-weight:${l.fin ? 900 : l.q ? 800 : 700};color:${l.fin ? GRN : INK};line-height:1.45${l.q ? '' : `;padding-left:${l.more ? 46 : 18}px`}">${l.t}</div>`).join('')}
      </div>
      <div style="display:flex;gap:8px;justify-content:center;align-items:center">
        <button class="q-next" style="border:1.5px solid ${C};background:${C};color:#fff;font-weight:900;font-size:13px;border-radius:999px;padding:5px 20px;cursor:pointer">下一行</button>
        <button class="q-all" style="border:1.5px solid ${GRN};background:#fff;color:${GRN};font-weight:900;font-size:13px;border-radius:999px;padding:5px 16px;cursor:pointer">全部顯示</button>
        <button class="q-back" style="border:1.5px solid ${T.back};background:#fff;color:${GREY};font-weight:900;font-size:13px;border-radius:999px;padding:5px 16px;cursor:pointer">← 回題目列表</button>
      </div></div>`;

      const els = [...h.querySelectorAll('.q-line')];
      const next = h.querySelector('.q-next');
      if (x && x.fills) els.splice(p.lines.length, 0, [...h.querySelectorAll('.p-fill')]);

      const box = h.querySelector('.q-fig');
      let was = '';
      const st = steps(h, els, next, x && ((k) => {
        const figs = webFigs(x, x.from + Math.min(k, p.lines.length), x.end && k >= els.length);
        const key = figs.map(([f, s]) => f.file + ':' + s).join('|');
        if (box && key !== was) { was = key; box.innerHTML = figs.map(f => webSvg(x, f)).join(''); }
        if (x.fills) document.querySelectorAll('#bdLayer .bd-q .p-fill').forEach(e => { e.style.visibility = k > p.lines.length ? 'visible' : 'hidden'; });
      }));
      next.onclick = st.next;
      setAsk(h, next, () => segAsk(sec, tag));
      h.querySelector('.q-all').onclick = st.all;
      h.querySelector('.q-back').onclick = back;
      const go = (i) => { idx = i; render(); };
      const prevB = h.querySelector('.q-prev-part'), nextB = h.querySelector('.q-next-part');
      if (prevB && idx > 0) prevB.onclick = () => go(idx - 1);
      if (nextB && idx < ps.length - 1) nextB.onclick = () => go(idx + 1);
      MJx(h);
      fit(h, 0, !!x);
    };

    render();
    return true;
  }

  function detailSingle(h, sec, tag, back, opt) {
    const d = merged(sec, tag);
    if (!d) return false;
    const acc = accentOf(opt);
    const fig = figSvg(d);
    const lines = [...d.steps.map(t => ({ t: tex(t), q: QNUM.test(String(t)) })),
                   ...(d.table && isFill(d.q) ? [{ t: tblHtml(d.table) }] : []),
                   ...(fig && d.figSol ? [{ t: solFigHtml(fig) }] : []),
                   ...(d.ans ? [{ t: '答：' + tex(d.ans), fin: 1 }] : [])];
    h.innerHTML =
      `<div style="width:97%;margin:0 auto;display:flex;flex-direction:column;gap:10px">
         <div style="background:#fff;border:1.5px solid ${T.border};border-radius:14px;overflow:hidden">
           <div style="display:flex;justify-content:space-between;align-items:center;background:${acc};padding:5px 13px">
             <span style="font-size:13px;font-weight:900;color:#fff">${d.src} ${pLabel(sec, tag)}</span>
             <span style="font-size:13px;font-weight:900;color:#fff;background:rgba(255,255,255,.22);border-radius:8px;padding:1px 9px">${d.page}</span>
           </div>
           <div style="padding:10px 14px;display:${fig && !d.figSol ? 'var(--pf-side,block)' : 'block'};gap:12px;align-items:flex-start">
             <div class="p-qtext" style="flex:1 1 0;min-width:0;font-size:19px;color:${INK};line-height:1.5">${String(d.q || '').split('\n').filter(Boolean).map((seg, i) => `<div style="${i ? 'margin-top:7px' : ''}">${tex(seg)}</div>`).join('')}
               ${d.table && !isFill(d.q) ? `<div style="margin-top:8px">${tblHtml(d.table)}</div>` : ''}
               ${d.fig && !fig ? `<div style="margin-top:6px;font-size:13px;font-weight:900;color:#8a5a00;background:#fff4d6;border:1px solid #f0dba8;border-radius:8px;padding:4px 10px;display:inline-block">⚠ ocho 沒有這張圖，請看紙本 ${d.page}</div>` : ''}</div>
             ${fig && !d.figSol ? `<div class="q-fig" style="margin-top:8px;flex:0 0 auto;width:var(--pf-w,100%);padding-right:var(--pf-pr,0);box-sizing:border-box;height:var(--pf-h,220px);display:flex;align-items:center;justify-content:center">${fig}</div>` : ''}
           </div>
         </div>
         <div style="background:#fff;border:1.5px solid ${T.border};border-radius:14px;padding:14px 18px var(--pf-pb,30px);display:flex;flex-direction:column;gap:var(--pf-gap,26px);min-height:var(--pf-min,${Math.max(150, lines.length * 62)}px)">
           ${lines.map((l, i) => `<div class="${l.q ? 'p-ask' : 'p-line'}" data-i="${i}" style="${l.q ? '' : 'visibility:hidden;'}font-size:${l.fin ? 22 : 20}px;font-weight:${l.fin ? 900 : l.q ? 800 : 700};color:${l.fin ? GRN : INK}${l.q ? '' : ';padding-left:20px'}">${l.t}</div>`).join('')}
         </div>
         <div style="display:flex;gap:8px;justify-content:center">
           <button class="p-next" style="border:1.5px solid ${acc};background:${acc};color:#fff;font-weight:900;font-size:13px;border-radius:999px;padding:5px 20px;cursor:pointer">下一行</button>
           <button class="p-all" style="border:1.5px solid ${GRN};background:#fff;color:${GRN};font-weight:900;font-size:13px;border-radius:999px;padding:5px 16px;cursor:pointer">全部顯示</button>
           <button class="p-back" style="border:1.5px solid ${T.back};background:#fff;color:${GREY};font-weight:900;font-size:13px;border-radius:999px;padding:5px 16px;cursor:pointer">← 回題目列表</button>
         </div>
       </div>`;
    const els = [...h.querySelectorAll('.p-line')];
    const next = h.querySelector('.p-next');
    const st = steps(h, els, next);
    next.onclick = st.next;

    const row = SUBRE.test(tag) ? h.__row : '';
    setAsk(h, next, () => {
      const a = qAsk(sec, tag);
      if (!row) return a;
      return Object.assign(a, { row, stem: !a.stem || (d.q && !/承上/.test(d.q)) ? d.q : a.stem });
    });
    h.querySelector('.p-all').onclick = st.all;
    h.querySelector('.p-back').onclick = back;
    MJx(h);
    pAfter(h);
    return true;
  }

  function steps(h, els, next, after) {
    let shown = 0;
    const paint = () => {
      els.forEach((e, i) => [].concat(e).forEach(o => { o.style.visibility = i < shown ? 'visible' : 'hidden'; }));
      if (after) after(shown);
      const done = shown >= els.length;
      next.disabled = done; next.style.opacity = done ? '.4' : ''; next.style.cursor = done ? 'default' : 'pointer';
    };
    const st = {
      k: () => shown, total: els.length, live: next,
      next: () => { if (shown < els.length) { shown++; paint(); } },
      prev: () => { if (shown > 0) { shown--; paint(); } },
      all: () => { shown = els.length; paint(); },
    };
    h.__steps = st;
    if (after) after(0);
    return st;
  }

  const PF = ['--pf-side', '--pf-w', '--pf-pr', '--pf-h', '--pf-gap', '--pf-pb', '--pf-min', '--pf-s', '--pf-mb'];
  const BASE_FLOOR = CFG.fitFloor;
  const TIGHT = [[220], [200], [180], [160], [160, 18], [160, 14], [140, 14], [140, 10], [120, 10], [100, 8]];
  function tighten(h, st) {
    CFG.fitFloor = BASE_FLOOR;
    const vis = h.closest && h.closest('.slide-visual');
    if (!vis) return;
    PF.forEach(k => vis.style.removeProperty(k));
    vis.dataset.pfSize = [vis.clientWidth, vis.clientHeight].join('x');
    if (!h.querySelector('.q-line, .p-line')) return;

    if (parseFloat(vis.style.getPropertyValue('--ts-hz')) > 1) vis.style.removeProperty('--ts-hz');
    st.style.zoom = BASE_FLOOR;
    const over = () => h.scrollHeight > h.clientHeight;
    for (let i = 0; i < TIGHT.length && over(); i++) {
      const [fh, gap] = TIGHT[i];
      vis.style.setProperty('--pf-side', 'flex');
      vis.style.setProperty('--pf-w', '50%');
      vis.style.setProperty('--pf-pr', '78px');
      vis.style.setProperty('--pf-h', fh + 'px');
      if (gap) {
        vis.style.setProperty('--pf-gap', gap + 'px');
        vis.style.setProperty('--pf-pb', '12px');
        vis.style.setProperty('--pf-min', '0px');
      }
    }
    while (over() && CFG.fitFloor > 0.45) { CFG.fitFloor = +(CFG.fitFloor - 0.01).toFixed(2); st.style.zoom = CFG.fitFloor; }
    st.style.zoom = '';
  }

  if (typeof window !== 'undefined' && window.addEventListener && !window.__pfTighten) {
    window.__pfTighten = true;
    window.addEventListener('resize', () => {
      const vis = document.querySelector('#slide > .slide-visual');
      const h = vis && vis.querySelector(':scope > .visual-host'), st = h && h.firstElementChild;
      if (!st || !vis.dataset.pfSize || vis.dataset.pfSize === [vis.clientWidth, vis.clientHeight].join('x')) return;
      tighten(h, st);
    });
  }

  function fit(h, floor, grow) {
    if (typeof window === 'undefined' || typeof setTimeout !== 'function') return;
    const go = () => {
      const st = h.firstElementChild;
      if (!st || !h.clientHeight) return;
      st.style.zoom = '';
      fitTables(h);
      tighten(h, st);
      const cs = window.getComputedStyle(h);
      const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      const need = st.scrollHeight, have = h.clientHeight - pad;
      if (have > 0 && need > have) st.style.zoom = Math.max(floor || CFG.fitFloor, (have / need) * 0.985).toFixed(3);
      if (grow) {
        for (let z = parseFloat(st.style.zoom) || 1, was; z < 1;) {
          was = st.style.zoom; z = Math.min(1, z + 0.01); st.style.zoom = z.toFixed(3);
          if (h.scrollHeight > h.clientHeight || st.getBoundingClientRect().height > roomOf(h)) { st.style.zoom = was; break; }
        }
        CFG.fitFloor = Math.max(CFG.fitFloor, parseFloat(st.style.zoom) || 1);
      }
      if (window.dispatchEvent) window.dispatchEvent(new Event('resize'));
      if (window.QUESTIONS && h.querySelector('.q-line')) watchFit(h, st);
    };
    if (window.MathJax && window.MathJax.typesetPromise) window.MathJax.typesetPromise([h]).then(go).catch(go);
    else setTimeout(go, 60);
  }

  const LIST_MAX = 1.6;
  function listFit(h, st) {
    const vis = h.parentElement;
    if (!vis || !vis.classList.contains('slide-visual') || !st.querySelector(':scope > .p-sol')) return;
    if (parseFloat(vis.style.getPropertyValue('--ts-hz')) > 1) vis.style.removeProperty('--ts-hz');
    const ans = [...st.querySelectorAll('.p-ans')], rows = [...st.querySelectorAll('.p-row')];
    const was = ans.map(e => e.style.maxWidth), open = !!ans[0] && ans[0].style.opacity === '1';
    const cs = window.getComputedStyle(h);
    const have = h.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
    st.style.zoom = '';

    const wide = [...st.querySelectorAll('.p-row > span:nth-child(2) mjx-container')];
    const mw = (k) => wide.map(e => e.getBoundingClientRect().width / k);
    st.style.setProperty('--pl-z', '1');
    ans.forEach(e => { e.style.maxWidth = '0'; });
    const w0 = mw(1);
    const best = () => {
      for (let k = Math.round(LIST_MAX * 20); k > 20; k--) {
        st.style.setProperty('--pl-z', (k / 20).toFixed(2));
        if (st.scrollHeight <= have && rows.every(r => r.scrollWidth <= r.clientWidth + 1)
          && mw(k / 20).every((w, i) => w >= w0[i] * 0.97)) return k / 20;
      }
      return 1;
    };
    ans.forEach(e => { e.style.maxWidth = 'none'; });
    let z = best();
    ans.forEach((e, i) => { e.style.maxWidth = was[i]; });
    if (!open) { const zc = best(); if (z < zc * 0.75) z = zc; }
    st.style.setProperty('--pl-z', z.toFixed(2));
    st.dataset.plSize = [vis.clientWidth, vis.clientHeight].join('x');
  }
  if (typeof window !== 'undefined' && window.addEventListener && !window.__plFit) {
    window.__plFit = true;
    window.addEventListener('resize', () => {
      const vis = document.querySelector('#slide > .slide-visual');
      const h = vis && vis.querySelector(':scope > .visual-host'), st = h && h.firstElementChild;
      if (st && st.dataset.plSize && st.dataset.plSize !== [vis.clientWidth, vis.clientHeight].join('x')) listFit(h, st);
    });
  }

  const pFit = (h) => {
    if (typeof window === 'undefined') return;
    const stack = h.firstElementChild;
    if (!stack || !h.clientHeight) return;
    stack.style.zoom = '';
    fitTables(h);

    const cs = window.getComputedStyle(h);
    const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);

    if (CFG.zoomFit === 'trial' && h.closest && h.closest('#zoomBody')) {
      const W = h.clientWidth, Hh = h.clientHeight - pad;
      let bw = +h.dataset.zoomBase || 460, bz = 0;
      [bw, Math.round(W * 0.42), Math.round(W * 0.52), Math.round(W * 0.64), Math.round(W * 0.78)]
        .forEach(w => {
          if (w < 280 || w > W) return;
          stack.style.width = w + 'px';
          const z = Math.min(W / w, Hh / (stack.scrollHeight || 1), 2.8);
          if (z > bz) { bz = z; bw = w; }
        });
      stack.style.width = bw + 'px';
      stack.style.margin = '0 auto';

      if (bz < 0.995 || bz > 1.02) stack.style.zoom = Math.max(0.6, bz).toFixed(3);
      return;
    }
    stack.style.width = '';
    stack.style.margin = '';
    listFit(h, stack);
    tighten(h, stack);

    const need = stack.scrollHeight, have = h.clientHeight - pad;
    if (have > 0 && need > have) stack.style.zoom = Math.max(CFG.fitFloor, (have / need) * 0.985).toFixed(3);
  };

  const pAfter = (h) => {
    if (typeof window === 'undefined' || typeof setTimeout !== 'function') return;
    const go = () => { pFit(h); if (window.dispatchEvent) window.dispatchEvent(new Event('resize')); };
    if (window.MathJax && window.MathJax.typesetPromise) {
      window.MathJax.typesetPromise([h]).then(go).catch(go);
    } else { setTimeout(go, 60); }
  };

  if (CFG.zoomFit === 'trial' && typeof document !== 'undefined' && typeof window !== 'undefined' && !window.__pFitZoomHook) {
    window.__pFitZoomHook = true;
    const sweep = () => document.querySelectorAll('.visual-host').forEach(el => {
      if (el.firstElementChild && el.querySelector('.p-line, .p-ask')) pFit(el);
    });
    document.addEventListener('click', () => { setTimeout(sweep, 150); setTimeout(sweep, 700); }, true);
  }

  const answerKey = (window.ANSWER_KEY || { create: () => (h) => { h.innerHTML = '<div>對答案（需 answer-key.js）</div>'; } })
    .create({ get: (sec, tag) => merged(sec, tag), math: 'dollar', tex, fit });

  return { config: CFG, page, detail, merged, rowAnswer, answerKey,
           item, text, card, mount, label: pLabel };
})();
