(function () {
  var slide = document.getElementById('slide');
  if (!slide || typeof MutationObserver === 'undefined') return;

  var MAX_CLICKS = 20;
  var bar = document.createElement('div');
  bar.className = 'step-bar hidden';
  bar.innerHTML = '<button type="button" class="sb-prev" title="上一步" aria-label="上一步">‹</button>' +
    '<button type="button" class="sb-next">下一步</button>';
  document.body.appendChild(bar);
  var bPrev = bar.firstChild, bNext = bar.lastChild;
  var cur = null;

  function shown(el) { return !!el && !el.classList.contains('hidden') && el.getClientRects().length > 0; }
  function ranges(root) { return root ? [].slice.call(root.querySelectorAll('input[type="range"]')) : []; }

  function target(r, dir) {
    var min = +r.min || 0, max = r.max === '' ? 100 : +r.max, v = +r.value, e = 1e-6, n;
    if (r.classList.contains('steps-r')) {
      n = dir > 0 ? Math.floor(v + e) + 1 : Math.ceil(v - e) - 1;
      return Math.max(1, Math.min(max, n));
    }
    var s = +r.step || (r.step === 'any' ? (max - min) / 10 : 1), m = 1, seq = [2, 2.5, 2], i = 0;
    while ((max - min) / (s * m) > MAX_CLICKS + e) m *= seq[i++ % 3];
    var g = s * m, base = m === 1 ? min : 0;
    var q = (v - base) / g;
    n = base + (dir > 0 ? Math.floor(q + e) + 1 : Math.ceil(q - e) - 1) * g;
    return Math.max(min, Math.min(max, +n.toFixed(6)));
  }
  function go(r, dir) {
    if (!r) return;
    var t = target(r, dir);
    if (Math.abs(t - r.value) < 1e-6) return;
    r.value = t;
    r.dispatchEvent(new Event('input', { bubbles: true }));
    refresh();
  }
  function ends(r, dir) { return Math.abs(target(r, dir) - r.value) < 1e-6; }

  function place() {
    if (!cur || bar.parentNode !== document.body) return;
    var z = slide.querySelector('.vis-zoom'), r = z && z.getBoundingClientRect(), box = slide.getBoundingClientRect();

    var ok = r && r.width && r.top >= box.top - 2 && r.bottom <= box.bottom + 2;
    bar.style.visibility = ok ? '' : 'hidden';
    if (!ok) return;
    bar.style.top = (r.top + r.height / 2) + 'px';
    bar.style.right = (document.documentElement.clientWidth - r.left + 10) + 'px';
  }

  function refresh() {
    if (cur) { bPrev.disabled = ends(cur, -1); bNext.disabled = ends(cur, 1); }
    [].forEach.call(document.querySelectorAll('.sn-one'), function (b) { if (b._r) b.disabled = ends(b._r, 1); });
  }

  function sync() {
    var vis = slide.querySelector('.slide-visual');
    var modal = document.getElementById('zoomModal'), zoomed = shown(modal);
    var board = [].some.call(document.querySelectorAll('.bd-layer'), shown);
    var rs = ranges(zoomed ? modal : vis);
    cur = !board && rs.length === 1 && shown(document.getElementById('app')) ? rs[0] : null;
    if (vis && !zoomed) vis.classList.toggle('has-steps', rs.length === 1);

    if (rs.length > 1) rs.forEach(function (r) {
      if (r._sn) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ibtn sn-one'; b.textContent = '下一步';
      b._r = r; r._sn = b;
      b.onclick = function () { go(r, 1); b.blur(); };

      var w = document.createElement('span');
      w.className = 'sn-pair';
      r.parentNode.insertBefore(w, r);
      w.appendChild(r); w.appendChild(b);
    });

    var zbar = document.getElementById('zoomBar');
    var home = zoomed && zbar ? zbar : document.body;
    if (bar.parentNode !== home) {
      if (home === zbar) zbar.insertBefore(bar, zbar.querySelector('.zp-group') || document.getElementById('zoomClose'));
      else home.appendChild(bar);
    }
    bar.classList.toggle('in-zoom', home === zbar);
    bar.classList.toggle('hidden', !cur);
    if (home === document.body) bar.style.setProperty('--ct', getComputedStyle(slide).getPropertyValue('--ct'));
    place(); refresh();
  }

  bPrev.onclick = function () { go(cur, -1); bPrev.blur(); };
  bNext.onclick = function () { go(cur, 1); bNext.blur(); };

  var raf = 0;
  function later() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; sync(); }); }

  new MutationObserver(sync).observe(slide, { childList: true });

  new MutationObserver(function (recs) {
    if (recs.some(function (x) { return !bar.contains(x.target); })) later();
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
  new MutationObserver(later).observe(document.body, { childList: true });
  document.addEventListener('input', refresh);
  slide.addEventListener('scroll', place, { passive: true });
  window.addEventListener('resize', later);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(later).observe(slide);
  sync();
})();
