window.PRACTICE = (function () {
  const INK = '#172033', GREY = '#8a94a6', ANS = '#059669';
  const SRCCOL = { '課本・隨堂練習': '#2563eb', '習作': '#d97706', '習作・章末總習題': '#7c3aed', '習作・暖身題': '#0891b2', '課本・自我評量': '#9d174d', '試卷・段考即時通': '#475569', '試卷・段考卷': '#0f766e', '試卷・核心概念學習單': '#4d7c0f', '試卷・模擬考': '#4338ca', '習作・附錄本': '#9a3412' };

  const S = (sec) => {
    const all = (window.SOLUTIONS || {})[sec];
    if (!all) return {};
    if (!SCRUBBED.has(sec)) { SCRUBBED.add(sec); scrubNotes(all); }
    return all;
  };

  const SCRUBBED = new Set();

  const NOTE_LINE = /^\s*(（教材更正）|※\s*(教用|原卷))/;
  const NOTE_IN = /（教材更正）[^。]*。|（[^（）]*(教用|原卷)[^（）]*更正[^（）]*）/g;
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

  function conceptOf(sec, tag) {
    const d = S(sec)[tag] || {};
    if (d.concept && d.concept.length) return d.concept;
    const parent = String(tag).replace(/\s*[⑴-⑿]\s*$/, '');
    if (parent === tag) return null;
    const sib = S(sec)[parent + ' ⑴'];
    return sib && sib.concept && sib.concept.length ? sib.concept : null;
  }

  const PARALLEL = { what: '平行線怎麼作', from: '複製一個角', to: '複製角最常錯',
    video: { label: '也可以看均一平台的影片', url: 'https://www.junyiacademy.org/new-video/2onZYAHgjy4?parent-topic-id=n-m8b-c04-1' } };
  const SEE_ALSO = {
    '1-2 課P32': PARALLEL,
    '1-2 基礎5': PARALLEL,
  };
  function pageOfTitle(part) {
    const b = [...document.querySelectorAll('.toc-item')].find(x => x.textContent.includes(part));
    return b ? +b.dataset.i + 1 : 0;
  }
  function seeAlsoHtml(sec, tag) {
    const h = SEE_ALSO[sec + ' ' + tag];
    if (!h) return '';
    const a = pageOfTitle(h.from), z = pageOfTitle(h.to);
    if (!a || !z) return '';
    const vid = h.video ? `<a href="${h.video.url}" target="_blank" rel="noopener noreferrer"
      style="font-size:14px;font-weight:900;color:#1d4ed8;background:#eff6ff;border:1.5px solid #1d4ed8;
      border-radius:8px;padding:2px 10px;text-decoration:none;white-space:nowrap">▶ ${h.video.label} ↗</a>` : '';
    return `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:8px;align-items:center">
      <span style="font-size:14px;font-weight:900;color:#be185d;background:#fff0f5;border:1.5px solid #be185d;
      border-radius:8px;padding:2px 10px">${h.what}：見第 ${a}～${z} 頁</span>${vid}</div>`;
  }

  const EMPH_CONSTRUCT = ['5 段一樣長', '斜斜的射線', '圓規的寬度不要動'];
  const EMPH = { '1-2 課P32': EMPH_CONSTRUCT, '1-2 基礎5': EMPH_CONSTRUCT };
  const emph = (sec, tag, line) => (EMPH[sec + ' ' + tag] || []).reduce((t, w) =>
    t.includes(w) ? t.replace(w, `<b style="font-weight:900;color:var(--ct,#1d4ed8)">${w}</b>`) : t, String(line));
  const strip = (s) => String(s || '').replace(/\\\(|\\\)/g, '').replace(/\s+/g, ' ').trim();

  const texWide = (p) => p
    .replace(/\\\(|\\\)/g, '')
    .replace(/\\(?:frac|dfrac|tfrac|overline|triangle|angle|therefore|degree|sim|cong|times|div|ne|le|ge|cdot|left|right|text|mathrm)\b/g, 'xx')
    .replace(/\\[a-zA-Z]+/g, 'x')
    .replace(/[{}]/g, '')
    .length;

  const short = (s, n) => {
    const one = String(s || '').split('\n')[0];
    const parts = one.split(/(\\\([\s\S]*?\\\))/).filter(Boolean);
    let out = '', len = 0;
    for (const p of parts) {
      const math = /^\\\(/.test(p);
      const vis = math ? texWide(p) : p.length;
      if (len + vis > n) {
        if (!math) out += p.slice(0, Math.max(0, n - len));
        return out.replace(/\s+$/, '') + '…';
      }
      out += p; len += vis;
    }
    return out.replace(/\s+/g, ' ').trim();
  };

  const fromSec = (sec, tag) => (window.FROM_SEC || {})[sec + ' ' + tag] || '';

  const qLevel = (sec, tag) => (window.Q_LEVEL || {})[sec + ' ' + tag] || '';
  const LVCOL = { '基本': '#047857', '中等': '#b45309' };

  const lvBadge = (lv) => `<span style="display:inline-block;font-size:11px;font-weight:900;color:#fff;background:${LVCOL[lv] || '#475569'};border-radius:6px;padding:0 6px;margin-left:4px">${lv}</span>`;
  const SECBADGE = 'display:inline-block;font-size:11px;font-weight:900;color:#334155;background:#e2e8f0;border-radius:6px;padding:0 6px;margin-left:4px';

  function row(sec, tag, opt) {
    const d = S(sec)[tag];
    if (!d) return '';
    const ql = qLevel(sec, tag);
    const lv = ql ? `<span style="flex:0 0 auto">${lvBadge(ql)}</span>`
      : opt && opt.level ? `<span style="flex:0 0 auto;font-size:11px;font-weight:900;color:${ANS}">${opt.level}</span>` : '';
    const fs = fromSec(sec, tag);
    return `<div class="q-row" data-tag="${tag}" style="display:flex;gap:9px;align-items:baseline;padding:3px 0;border-radius:8px;cursor:pointer">
      <span style="flex:0 0 92px;font-size:11.5px;font-weight:900;color:${GREY};white-space:nowrap">${tag}${fs ? ` <span style="${SECBADGE}">${fs}</span>` : ''}</span>
      <span style="flex:1;font-size:13px;color:${INK};line-height:1.5">${short(d.q, 30)}</span>
      ${lv}<span style="flex:0 0 12px;text-align:right;font-size:15px;font-weight:900;color:#2563eb">›</span></div>`;
  }
  const card = (src, page, sub, rows) => {
    const col = SRCCOL[src] || '#2563eb';
    return `<div style="background:#fff;border:1.5px solid #dce3ee;border-radius:14px;overflow:hidden">
      <div style="display:flex;justify-content:space-between;align-items:center;background:${col};padding:4px 13px">
        <span style="font-size:13px;font-weight:900;color:#fff">${src}</span>
        <span style="font-size:13px;font-weight:900;color:#fff;background:rgba(255,255,255,.22);border-radius:8px;padding:1px 9px">${page}</span>
      </div>
      <div style="padding:5px 13px 7px">${sub ? `<div style="font-size:11.5px;color:#657187;margin-bottom:1px">${sub}</div>` : ''}${rows}</div></div>`;
  };

  function detail(h, sec, tag, back) {
    let d = S(sec)[tag];
    if (!d) return false;

    const loc = (window.FIGS_LOCAL || {})[sec + ' ' + tag];
    if (loc && loc.length && !d.fig) d = Object.assign({}, d, { fig: loc[0], figs: loc });

    const rep = (window.FIGS_REPLACE || {})[sec + ' ' + tag];
    if (rep && rep.length) d = Object.assign({}, d, { fig: rep[0], figs: rep, solfigs: [] });
    const own = d.figs && d.figs.length ? d.figs : (d.fig ? [d.fig] : []);
    const extra = (window.FIGS_EXTRA || {})[sec + ' ' + tag];
    if (extra && extra.length) d = Object.assign({}, d, { figs: (d.figs && d.figs.length ? d.figs : (d.fig ? [d.fig] : [])).concat(extra) });

    const fig = d.fig;
    const canDraw = (f) => !!(f && window.FIG && window.FIG.render(f, { accentStep: 0 }));
    const figList = (d.figs && d.figs.length ? d.figs : (fig ? [fig] : [])).filter(canDraw);
    const figSteps = (window.FIG && window.FIG.accentCount) ? window.FIG.accentCount(figList[0]) : 0;

    const solFigs = (d.solfigs || []).filter(s => s && canDraw(s.fig));
    const solAt = (k) => solFigs.reduce((cur, s) => (k > s.from ? s : cur), null);
    const lines = d.steps.map(t => emph(sec, tag, t)).concat(d.ans ? ['答：' + d.ans] : []);
    const total = Math.max(lines.length, figSteps);
    const col = SRCCOL[d.src] || '#2563eb';
    const hasFig = figList.length > 0;

    const allFigs = (d.figs && d.figs.length ? d.figs : (fig ? [fig] : []));
    const needRef = figList.length < allFigs.length || !hasFig;

    const cpt = conceptOf(sec, tag);
    const cptHtml = cpt ? `<div style="margin:8px 14px 0;background:#ecfeff;border:1.5px solid #67e8f9;
      border-left:5px solid #0891b2;border-radius:10px;padding:7px 12px">
      <div style="font-size:11.5px;font-weight:900;color:#0e7490;letter-spacing:.05em;margin-bottom:2px">概念提示</div>
      ${cpt.map(c => `<div style="font-size:14px;color:${INK};line-height:1.55">${c.replace(/\n/g, '<br>')}</div>`).join('')}
    </div>` : '';

    const QNUM = /^\s*[\u2460-\u2473]/;
    const isAsk = lines.map(t => QNUM.test(String(t)));
    const stepsHtml = lines.map((t, i) =>
      `<div class="q-line" data-i="${i}" style="${isAsk[i] ? '' : 'visibility:hidden;'}font-size:${i === lines.length - 1 && d.ans ? 19 : 17}px;
        font-weight:${i === lines.length - 1 && d.ans ? 900 : isAsk[i] ? 800 : 700};color:${i === lines.length - 1 && d.ans ? ANS : INK};line-height:var(--pf-lh,1.5)${isAsk[i] ? '' : ';padding-left:20px'}">${t}</div>`).join('');

    h.innerHTML = `<div style="width:97%;margin:0 auto;display:flex;flex-direction:column;gap:9px">
      <div style="background:#fff;border:1.5px solid #dce3ee;border-radius:14px;overflow:hidden">
        <div style="display:flex;justify-content:space-between;align-items:center;background:${col};padding:4px 13px">
          <span style="font-size:13px;font-weight:900;color:#fff">${d.src} ${tag}${fromSec(sec, tag) ? ` <span style="${SECBADGE};background:#fff;margin-left:0">${fromSec(sec, tag)}</span>` : ''}${qLevel(sec, tag) ? ' ' + lvBadge(qLevel(sec, tag)).replace('margin-left:4px', 'margin-left:0') : ''}</span>
          <span style="font-size:13px;font-weight:900;color:#fff;background:rgba(255,255,255,.22);border-radius:8px;padding:1px 9px">${d.page}</span>
        </div>
        ${cptHtml}
        <div style="padding:8px 14px;font-size:15px;color:${INK};line-height:var(--pf-lh,1.55)"><span class="p-qtext">${d.q.replace(/\n/g, '<br>')}</span>
          ${needRef && d.ref ? `<div style="font-size:12px;color:${GREY};margin-top:4px">（${d.ref}）</div>` : ''}
          ${seeAlsoHtml(sec, tag)}</div>
      </div>
      <div class="q-body" style="display:flex;gap:10px;align-items:stretch">
        ${hasFig ? `<div class="q-fig" style="flex:0 0 var(--pf-fw,44%);min-width:0;overflow:hidden;background:#fff;border:1.5px solid #dce3ee;border-radius:14px;padding:6px;display:flex;align-items:center;justify-content:center"></div>` : ''}
        <div class="q-stepbox" style="position:relative;flex:1 1 0;min-width:0;background:#fff;border:1.5px solid #dce3ee;border-radius:14px;padding:12px 16px var(--pf-pb,26px)">
          ${(d.segs && d.segs.length > 1 && lines.length > 10) ? `<div class="q-seg" style="position:absolute;right:10px;bottom:5px;font-size:11.5px;font-weight:900;color:${GREY}"></div>` : ''}
          <div class="q-steps" style="display:flex;flex-direction:column;gap:min(${sec === '九下1-1' && lines.length > 8 ? 9 : 20}px,var(--pf-gap,20px))">${stepsHtml}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;justify-content:center">
        <button class="q-next" style="border:1.5px solid #2563eb;background:#2563eb;color:#fff;font-weight:900;font-size:13px;border-radius:999px;padding:5px 20px;cursor:pointer">下一步</button>
        <button class="q-all" style="border:1.5px solid ${ANS};background:#fff;color:${ANS};font-weight:900;font-size:13px;border-radius:999px;padding:5px 16px;cursor:pointer">全部顯示</button>
        <button class="q-back" style="border:1.5px solid #c3cddd;background:#fff;color:${GREY};font-weight:900;font-size:13px;border-radius:999px;padding:5px 16px;cursor:pointer">← 回題目列表</button>
      </div></div>`;

    const figStepAt = (k) => {
      if (figSteps <= 0) return 0;
      if (k >= total) return figSteps;
      if (total <= 1) return 0;
      return Math.min(figSteps - 1, Math.ceil(k * (figSteps - 1) / (total - 1)));
    };

    const figBox = h.querySelector('.q-fig');
    const els =[...h.querySelectorAll('.q-line')];
    const next = h.querySelector('.q-next');
    let k = 0;

    const figAt = (kk) => {
      const sf = solAt(kk);
      return sf ? (window.FIG.render(sf.fig, {}) || '')
                : figList.map((f, idx) => window.FIG.render(f,
                    { accentStep: idx === 0 ? figStepAt(kk) : window.FIG.accentCount(f) }) || '').join('');
    };

    const segs = (d.segs && d.segs.length > 1 && lines.length > 10) ? d.segs : null;
    const segOf = (i) => { let j = 0; segs.forEach((s0, n) => { if (i >= s0) j = n; }); return j; };
    const segTag = h.querySelector('.q-seg');
    let curSeg = -1;
    const paint = () => {
      els.forEach((e, i) => { e.style.visibility = (isAsk[i] || i < Math.min(k, lines.length)) ? 'visible' : 'hidden'; });
      if (segs) {
        const cur = k <= 0 ? 0 : segOf(Math.min(k, lines.length) - 1);
        els.forEach((e, i) => { e.style.display = segOf(i) === cur ? '' : 'none'; });
        if (segTag) segTag.textContent = '第 ' + (cur + 1) + '／' + segs.length + ' 段';
        if (cur !== curSeg && curSeg >= 0) setTimeout(() => { fit(h); setTimeout(() => { const box = h.querySelector('.q-stepbox'); if (box) fitSteps(box); }, 120); }, 0);
        curSeg = cur;
      }
      if (figBox) {
        figBox.innerHTML = `<div class="q-figin" style="width:100%;display:flex;flex-direction:column;gap:6px">`
          + figAt(k) + `</div>`;

        figWide(figBox, Math.round(h.clientHeight * 0.52));
      }

      const done = k >= total;
      next.disabled = done; next.style.opacity = done ? '.4' : ''; next.style.cursor = done ? 'default' : '';
    };

    if (figBox && typeof ResizeObserver !== 'undefined') new ResizeObserver(scheduleRefit).observe(figBox);

    const stepNext = () => { if (k < total) { k++; while (k < lines.length && isAsk[k]) k++; paint(); } };

    const stepPrev = () => { if (k > 0) { k--; while (k > 0 && isAsk[k]) k--; paint(); } };
    next.onclick = stepNext;

    if (figBox) figBox.__board = { fig: () => figAt(k), k: () => k, total, next: stepNext, prev: stepPrev };

    const askStem = () => {
      const plain = l => l.replace(/^\s*[①-⑳]\s*|[求。，\s]/g, ''), out = [];
      for (const l of String(d.q || '').split('\n')) {
        if (/^九下/.test(sec)) { if (!/^承上，大長方形/.test(l)) out.push(l); continue; }
        if (out.length && /承上|【證明】|【解】|^([①-⑳]\s*)?(原書|連接|作 |設|\\\(\\because|在 .*中：$|求圓心角 .*（)/.test(l)) break;
        if (!out.some(x => plain(x) === plain(l))) out.push(l);
      }
      return out.join('\n');
    };

    h.__ask = () => ({ stem: askStem(), asks: (window.ASK_LINES || {})[sec + ' ' + tag] || d.steps, tex: t => String(t).replace(/\n/g, '<br>'), extra: '',
      figs: own.filter(canDraw).map((f, i) => window.FIG.render(f, { accentStep: i ? window.FIG.accentCount(f) : 0 })) });
    h.__ask.live = next;
    h.__steps = { k: () => k, total, next: stepNext, prev: stepPrev, live: next };
    h.querySelector('.q-all').onclick = () => { k = total; paint(); };
    h.querySelector('.q-back').onclick = back;
    paint();
    if (window.MJ) MJ(h);
    fit(h);

    setTimeout(() => { const box = h.querySelector('.q-stepbox'); if (box) fitSteps(box); }, 120);
    return true;
  }

  const CFG = { fitFloor: 0.55 };
  const PF = ['--pf-gap', '--pf-pb', '--pf-fw', '--pf-lh'];
  const TIGHT = [['15px', '18px', '44%', 1.5], ['11px', '12px', '40%', 1.45], ['8px', '10px', '36%', 1.4], ['5px', '8px', '32%', 1.35]];
  function tighten(h, st) {
    CFG.fitFloor = 0.55;
    const vis = h.closest && h.closest('.slide-visual');
    if (!vis) return;
    PF.forEach(k => vis.style.removeProperty(k));
    vis.dataset.pfSize = [vis.clientWidth, vis.clientHeight].join('x');
    const box = h.querySelector('.q-stepbox'), fig = h.querySelector('.q-fig');
    if (!box) return;
    if (parseFloat(vis.style.getPropertyValue('--ts-hz')) > 1) vis.style.removeProperty('--ts-hz');
    st.style.zoom = CFG.fitFloor;

    const over = () => { if (fig) figWide(fig, Math.round(h.clientHeight * 0.52)); fitSteps(box); return h.scrollHeight > h.clientHeight; };
    const svgs = [...box.querySelectorAll('mjx-container svg')], mw = svgs.map(v => v.style.maxWidth), wrap = box.querySelector('.q-steps'), wz = wrap ? wrap.style.zoom : '';
    let bad = over();
    if (!bad) {

      svgs.forEach((v, i) => { v.style.maxWidth = mw[i]; });
      if (wrap) wrap.style.zoom = wz;
      delete box.dataset.fitW;
      st.style.zoom = '';
      if (fig) figWide(fig, Math.round(h.clientHeight * 0.52));
      return;
    }
    for (let i = 0; bad && i < TIGHT.length; i++) {
      PF.forEach((k, j) => vis.style.setProperty(k, TIGHT[i][j]));
      bad = over();
    }
    while (bad && CFG.fitFloor > 0.4) { CFG.fitFloor = +(CFG.fitFloor - 0.01).toFixed(2); st.style.zoom = CFG.fitFloor; bad = over(); }
    st.style.zoom = '';
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('resize', () => {
      const vis = document.querySelector('#slide > .slide-visual');
      const h = vis && vis.querySelector(':scope > .visual-host'), st = h && h.firstElementChild;
      if (!st || !vis.dataset.pfSize || vis.dataset.pfSize === [vis.clientWidth, vis.clientHeight].join('x')) return;
      tighten(h, st);
    });
  }

  function fit(h, floor) {
    if (typeof window === 'undefined' || typeof setTimeout !== 'function') return;
    const go = () => {
      const st = h.firstElementChild;
      if (!st || !h.clientHeight) return;
      st.style.zoom = '';
      tighten(h, st);
      const cs = window.getComputedStyle(h);
      const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      const need = st.scrollHeight, have = h.clientHeight - pad;
      if (have > 0 && need > have) st.style.zoom = Math.max(floor || CFG.fitFloor, (have / need) * 0.985).toFixed(3);
      if (window.dispatchEvent) window.dispatchEvent(new Event('resize'));
    };
    if (window.MathJax && window.MathJax.typesetPromise) window.MathJax.typesetPromise([h]).then(go).catch(go);
    else setTimeout(go, 60);
  }

  function fitSteps(outer) {
    if (typeof window === 'undefined') return;
    const wrap = outer.querySelector('.q-steps');
    if (!wrap) return;
    wrap.style.zoom = '';
    outer.querySelectorAll('mjx-container svg').forEach(v => { v.style.maxWidth = 'none'; });
    const cs = window.getComputedStyle(outer);
    const have = outer.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    let need = 0;
    wrap.querySelectorAll('.q-line').forEach(l => {
      const pl = parseFloat(window.getComputedStyle(l).paddingLeft) || 0;
      let w = l.scrollWidth;
      l.querySelectorAll('mjx-container').forEach(c => { w = Math.max(w, pl + c.offsetWidth); });
      need = Math.max(need, w);
    });

    if (have > 0 && need > have) wrap.style.zoom = Math.max(0.55, (have / need) * 0.985).toFixed(3);
    outer.dataset.fitW = Math.round(outer.clientWidth);
  }

  function figWide(box, capH) {
    if (typeof window === 'undefined') return;
    const inner = box.querySelector('.q-figin');
    if (!inner) return;
    inner.style.zoom = '';

    const wide = inner.querySelector('table, svg');
    const haveW = box.clientWidth - 12;
    const needW = Math.max(inner.scrollWidth, wide ? wide.scrollWidth : 0);
    let z = 1;
    if (haveW > 0 && needW > haveW) z = Math.min(z, (haveW / needW) * 0.99);

    const inZoom = !!box.closest('#zoomBody');
    if (z < 1) inner.style.zoom = Math.max(inZoom ? 0.25 : 0.42, z).toFixed(3);

    box.style.maxHeight = capH > 0 ? capH + 'px' : '';

    const arts = inner.querySelectorAll('svg');
    if (arts.length && capH > 0) {
      const each = (capH - 14 - (arts.length - 1) * 6) / arts.length;
      arts.forEach(a => { a.style.maxHeight = Math.max(60, each) + 'px'; a.style.height = 'auto'; });
    }
    box.dataset.fitW = Math.round(box.clientWidth);
  }

  function needsRefit(box) {
    const w = Math.round(box.clientWidth);
    if (!w) return false;
    if (w !== +box.dataset.fitW) return true;
    const inner = box.querySelector('.q-figin');
    if (!inner) return false;
    const wide = inner.querySelector('table, svg');
    const z = parseFloat(inner.style.zoom) || 1;
    const need = Math.max(inner.scrollWidth, wide ? wide.scrollWidth : 0) * z;
    return need > w - 11;
  }

  function refitAll() {
    document.querySelectorAll('.q-fig').forEach(box => {
      if (!needsRefit(box)) return;
      const host = box.closest('.visual-host');
      figWide(box, host ? Math.round(host.clientHeight * 0.52) : 0);
    });

    document.querySelectorAll('.q-stepbox').forEach(box => {
      const w = Math.round(box.clientWidth);
      if (w && w !== +box.dataset.fitW) fitSteps(box);
    });
  }

  function scheduleRefit() {
    if (scheduleRefit._q) return;
    scheduleRefit._q = true;
    requestAnimationFrame(() => { scheduleRefit._q = false; refitAll(); });
  }
  function settle() { [100, 320, 700, 1200, 1900, 2800, 3800].forEach(t => setTimeout(refitAll, t)); }
  if (typeof document !== 'undefined') {
    document.addEventListener('click', settle, true);
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(recs => {
        for (const r of recs) {
          const t = r.target;
          if (t.nodeType === 1 && t.classList && t.classList.contains('visual-host')) { scheduleRefit(); return; }
        }
      }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['style'] });
    }
    if (typeof window !== 'undefined') window.addEventListener('resize', scheduleRefit);
  }

  function page(h, sec, groups) {
    const render = () => {
      h.innerHTML = `<div style="width:97%;margin:0 auto;display:flex;flex-direction:column;gap:8px">` +
        groups.map(g => card(g.src, g.page, g.sub, g.tags.map(t => row(sec, t, g)).join(''))).join('') +
        `</div>`;
      h.querySelectorAll('.q-row').forEach(r => {
        const tag = r.dataset.tag;
        if (!S(sec)[tag]) { r.style.cursor = ''; r.querySelector('span:last-child').remove(); return; }
        r.onmouseenter = () => { r.style.background = '#f2f6ff'; };
        r.onmouseleave = () => { r.style.background = ''; };
        r.onclick = () => detail(h, sec, tag, render);
      });
      if (window.MJ) MJ(h);
      fit(h);
    };
    render();
  }

  const answerKey = (window.ANSWER_KEY || { create: () => (h) => { h.innerHTML = '<div>對答案（需 answer-key.js）</div>'; } })
    .create({ get: (sec, tag) => S(sec)[tag], math: 'paren', tex: (s) => s, fit });

  return { config: CFG, page, detail, answerKey, refit: refitAll };
})();
