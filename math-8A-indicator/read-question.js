(function () {
  var slide = document.getElementById('slide'), pen = document.getElementById('penCanvas');
  if (!slide || !pen) return;

  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function clearPen() { var x = pen.getContext('2d'); if (x) x.clearRect(0, 0, pen.width, pen.height); }
  function $(s, r) { return (r || document).querySelector(s); }
  function all(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }

  var ASK = {}, ANS = {};
  (window.DECK || []).forEach(function (c) {
    c.slides.forEach(function (s, i) {
      if (!s.ask) return;
      ASK[s.sec + '|' + s.title] = 1;
      var n = c.slides[i + 1]; if (n) ANS[n.sec + '|' + n.title] = 1;
    });
  });
  function title() { var t = $('.slide-title', slide); return t ? t.textContent.trim() : ''; }
  function pageKey() {
    var b = $('.badge', slide), m = b && /·\s*(\S+)/.exec(b.textContent);
    return (m ? m[1] : '') + '|' + title();
  }

  var ITEM = /^\s*([①-⑳]|\(\d\))\s/;
  function needItems(stem) { return !/[①-⑳]/.test(stem) && /下列|各式|各題|各小題|各連比/.test(stem); }
  function cutAsk(line, stem) {
    var t = String(line).replace(/　（[^（）]*）\s*$/, '');
    if (/判斷|正確|對或錯|何者|打「|敘述/.test(stem) || /已知|若|求/.test(t)) return t;
    var parts = t.split(/(\$[^$]+\$|\\\([\s\S]*?\\\))/), out = '', solve = /解|方程式/.test(stem) && !/因式分解/.test(stem);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (i % 2 === 0) {
        var m = /[：，。→]/.exec(p);
        if (m && out.replace(ITEM, '').trim()) return out + p.slice(0, m.index);
        out += p; continue;
      }
      if (solve || /\\square/.test(p)) { out += p; continue; }
      var open = p[0] === '$' ? '$' : '\\(', close = p[0] === '$' ? '$' : '\\)', body = p.slice(open.length, -close.length);
      for (var j = 0, d = 0; j < body.length; j++) {
        if ('({['.indexOf(body[j]) >= 0) d++; else if (')}]'.indexOf(body[j]) >= 0) d--;
        else if (body[j] === '=' && d === 0) return out + open + body.slice(0, j) + close;
      }
      out += p;
    }
    return out;
  }
  function askHtml(a) {
    if (a.html) return a.html;
    var rows = String(a.stem || '').split('\n').filter(Boolean).map(function (x) { return a.tex(x); });
    if (needItems(a.stem)) {
      var items = a.row ? [a.row] : (a.asks || []).filter(function (x) { var m = ITEM.exec(x); return m && a.stem.indexOf(m[1]) < 0; })
        .map(function (x) { return a.tex(cutAsk(x, a.stem)); });
      rows.splice.apply(rows, [1, 0].concat(items));
    }
    return rows.map(function (x) { return '<div class="rq-p">' + x + '</div>'; }).join('') + (a.extra || '');
  }

  function keepOptions(root) {
    [root].concat(all('div', root)).forEach(function (box) {
      if (![].some.call(box.childNodes, function (n) { return n.nodeType === 3 && /(^|[^(\\])\([A-E]\)/.test(n.data); })) return;
      var out = document.createDocumentFragment(), opt = null;
      [].slice.call(box.childNodes).forEach(function (n) {
        if (n.nodeName === 'BR') { opt = null; out.appendChild(n); return; }
        if (n.nodeType !== 3) { (opt || out).appendChild(n); return; }
        n.data.split(/(?<!\\\()(?=\([A-E]\))/).forEach(function (t) {
          if (/^\([A-E]\)/.test(t)) { opt = el('span', 'rq-opt'); out.appendChild(opt); }
          (opt || out).appendChild(document.createTextNode(opt ? t.replace(/\s+$/, '\u00a0') : t));
        });
      });
      box.innerHTML = ''; box.appendChild(out);
    });
  }

  var layer = null, bar, badge, text, fig, bFig, cur = null, last = '', showFig = true;
  function isOpen() { return !!layer && !layer.classList.contains('hidden'); }
  function ensure() {
    if (layer) return;
    layer = el('div', 'rq-layer hidden', document.body); layer.id = 'rqLayer';
    text = el('div', 'rq-text', layer);
    fig = el('div', 'rq-fig', layer);
    bar = el('div', 'zoom-bar rq-bar hidden', document.body); bar.id = 'rqBar';
    badge = el('div', 'zoom-badge', bar);
    function b(id, t, f, cls) { var x = el('button', 'zoom-btn' + (cls || ''), bar); x.id = id; x.textContent = t; x.onclick = f; return x; }
    bFig = b('rqFig', '圖', function () { showFig = !showFig; clearPen(); layout(); });
    b('rqAns', '看解答 ›', toAnswer);
    b('rqClose', '✕ 關閉', close, ' zoom-x');
  }

  function addFig(html) {
    var tmp = document.createElement('div'); tmp.innerHTML = html;
    all('button, .ictrl', tmp).forEach(function (x) { x.remove(); });
    if (!tmp.firstElementChild) return;
    var cell = el('div', 'rq-cell', fig), svgs = all('svg', tmp).filter(function (s) { return !s.closest('mjx-container'); });
    if (svgs.length === 1 && !$('table', tmp)) {
      var s = svgs[0], vb = s.viewBox && s.viewBox.baseVal;
      if (vb && vb.width) {
        s.removeAttribute('width'); s.removeAttribute('height'); s.removeAttribute('style');
        cell.appendChild(s); cell._w = vb.width; cell._h = vb.height; return;
      }
    }
    cell.classList.add('rq-html');
    while (tmp.firstChild) cell.appendChild(tmp.firstChild);
  }
  function fill() {
    text.innerHTML = ''; fig.innerHTML = '';
    if (cur.kind === 'page') {
      all('.points > li', slide).forEach(function (li) {
        var p = el('div', 'rq-p', text); p.innerHTML = li.innerHTML;
        all('[style*="font-size"]', p).forEach(function (x) { x.replaceWith.apply(x, [].slice.call(x.childNodes)); });
      });
      addFig($('.slide-visual .visual-host', slide).innerHTML);
    } else {
      var a = cur.host.__ask();
      text.innerHTML = askHtml(a);
      (a.figs || []).forEach(addFig);
    }
    keepOptions(text);
  }

  var BASE = 460, GAP = 18;
  function figSize() {
    all('.rq-html', fig).forEach(function (c) { c.style.cssText = 'zoom:1;width:' + BASE + 'px'; c._w = Math.max(BASE, c.scrollWidth); c._h = c.offsetHeight; });
    var c = [].slice.call(fig.children);
    return { w: Math.max.apply(null, c.map(function (x) { return x._w; })), h: c.reduce(function (a, x) { return a + x._h; }, 0), n: c.length };
  }
  function putFig(x, y, w, h, f) {
    fig.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px';
    var k = Math.min(w / f.w, (h - GAP * (f.n - 1)) / f.h);
    [].forEach.call(fig.children, function (c) {
      if (c.classList.contains('rq-html')) c.style.cssText = 'zoom:' + Math.min(k, 2.4) + ';width:' + c._w + 'px';
      else c.style.cssText = 'width:' + c._w * k + 'px;height:' + c._h * k + 'px';
    });
  }

  function layout() {
    var W = window.innerWidth, H = window.innerHeight, L = 40, R = W >= 900 ? 104 : 84, T = bar.offsetHeight + 24, B = 28;
    var w = W - L - R, h = H - T - B, has = !!fig.firstChild, two = has && showFig;
    bFig.style.display = has ? '' : 'none';
    bFig.classList.toggle('bd-on', showFig); bFig.setAttribute('aria-pressed', String(showFig));
    fig.style.cssText = two ? '' : 'display:none';
    layer.scrollTop = 0;
    function set(z, tw) { text.style.cssText = 'zoom:' + z + ';width:' + tw / z + 'px;left:' + L / z + 'px;top:' + T / z + 'px'; }
    function best(tw, th) {
      var lo = 0.7, hi = 2.6;
      function ok(z) { set(z, tw); return text.getBoundingClientRect().height <= th && text.scrollWidth <= text.clientWidth + 1; }
      if (ok(hi)) return hi;
      for (var i = 0; i < 9; i++) { var m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; }
      return lo;
    }
    if (!two) { set(best(w, h), w); return; }
    var f = figSize();
    if (f.w / f.h > 2.1) {
      set(best(w, h * 0.5), w);
      var th = text.getBoundingClientRect().height;
      putFig(L, T + th + 20, w, h - th - 20, f);
      return;
    }
    var fr = [0.44, 0.5, 0.56, 0.62], zs = fr.map(function (x) { return best(x * w - 20, h); });
    if (zs[3] < 1.2) { fr.push(0.68); zs.push(best(0.68 * w - 20, h)); }
    var top = Math.max.apply(null, zs), i = zs.findIndex(function (z) { return z >= top * 0.9; }), tw = fr[i] * w - 20;
    set(zs[i], tw);
    putFig(L + tw + 40, T, w - tw - 40, h, f);
  }

  function open(c) {
    ensure();
    if ($('#zoomModal') && !$('#zoomModal').classList.contains('hidden')) $('#zoomClose').click();
    if (c.label !== last) showFig = true;
    cur = c; last = c.label;
    var ct = slide.style.getPropertyValue('--ct');
    layer.style.setProperty('--ct', ct); bar.style.setProperty('--ct', ct);
    badge.textContent = '題目　' + c.label;
    clearPen(); fill();
    document.body.classList.add('rq-open');
    layer.classList.remove('hidden'); bar.classList.remove('hidden');
    layout();
    if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([layer]).then(function () { if (isOpen()) layout(); }).catch(function () {});
  }
  function close() {
    if (!isOpen()) return;
    clearPen();
    layer.classList.add('hidden'); bar.classList.add('hidden');
    document.body.classList.remove('rq-open');
    text.innerHTML = ''; fig.innerHTML = ''; cur = null;
  }
  function toAnswer() {
    var c = cur; close();
    if (c.kind === 'page') document.getElementById('dkNext').click();
    $('.vis-zoom', slide).click();
  }

  function paintBack(f) {
    var zb = document.getElementById('zoomBar'); if (!zb) return;
    var b = document.getElementById('rqBack');
    if (!b) { b = el('button', 'zoom-btn'); b.id = 'rqBack'; b.textContent = '‹ 題目'; zb.insertBefore(b, zb.querySelector('#zoomSol')); }
    b.style.display = f ? '' : 'none';
    b.onclick = f;
  }
  document.addEventListener('click', function (e) {
    var z = e.target.closest && e.target.closest('.vis-zoom, .ex-zoom'); if (!z) return;
    var back = null, k = pageKey(), host = $('#zoomBody .visual-host');
    if (z.classList.contains('vis-zoom')) {
      if (ANS[k]) back = function () { $('#zoomClose').click(); document.getElementById('dkPrev').click(); openPage(); };
      else if (ASK[k]) back = openPage;
    }
    paintBack(back);
    if (host && z.classList.contains('vis-zoom') && !back) syncCard(host);
  });

  function syncCard(host) { paintBack(isCard(host) ? function () { openCard(host); } : null); }

  function openPage() { open({ kind: 'page', label: title().replace(/（題目）$/, '') }); }
  function openCard(host) {
    var s = $('span', host);
    open({ kind: 'card', host: host, label: s ? s.textContent.replace(/\s+/g, ' ').trim() : '' });
  }
  function isCard(host) { var a = host.__ask; return !!a && !!a.live && host.contains(a.live); }

  function button(cls, label, f) {
    var b = el('button', 'rq-open-btn' + cls); b.type = 'button';
    b.textContent = label; b.title = '只放大題目，先講題目再看解答';
    b.onclick = function (e) { e.stopPropagation(); f(); };
    return b;
  }

  function decorate() {
    var ul = $('.slide-info .points', slide);
    if (ul && ASK[pageKey()] && !$('.rq-in-page', slide)) {
      ul.insertAdjacentElement('afterend', button(' rq-in-page', '🔍 放大題目', openPage));
    }
    all('.visual-host').forEach(function (host) {
      if (isCard(host) && !$('.rq-in-card', host)) {
        var head = $('.p-qtext', host).parentNode.parentNode.firstElementChild;
        head.insertBefore(button(' rq-in-card', '🔍 題目', function () { openCard(host); }), head.lastElementChild);
      }
      if (host.parentNode && host.parentNode.id === 'zoomBody' && !ANS[pageKey()] && !ASK[pageKey()]) {
        var b = document.getElementById('rqBack');
        if (b && (b.style.display !== 'none') !== isCard(host)) syncCard(host);
      }
    });
  }
  new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
  decorate();

  window.addEventListener('resize', function () { if (isOpen()) { clearPen(); layout(); } });
  var board = document.getElementById('dkBoard');
  if (board) board.addEventListener('click', close, true);

  window.addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (['Escape', 'ArrowRight', 'ArrowLeft', ' ', 'PageDown', 'PageUp', 'Home', 'End'].indexOf(e.key) < 0) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.key === 'Escape') close();
  }, true);

  window.READ_QUESTION = { cutAsk: cutAsk, askHtml: askHtml };
})();
