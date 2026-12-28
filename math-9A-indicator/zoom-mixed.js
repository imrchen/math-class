(function () {
  var busy = false, timers = [];

  function isMixed(host) {
    return !!host.querySelector('.q-fig') && !!host.querySelector('svg:not(mjx-container svg)');
  }

  function isList(host) {
    return !!host.querySelector('.p-row') && !host.querySelector('svg:not(mjx-container svg)');
  }
  function fitList(body, host) {
    var modal = document.getElementById('zoomModal'), cs = getComputedStyle(modal);
    var BW = body.clientWidth;
    var BH = modal.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var baseW = +host.dataset.zoomBase || 460;
    if (BW <= 0 || BH <= 0) return;
    var ans = [].slice.call(host.querySelectorAll('.p-ans'));
    var keep = ans.map(function (e) { return e.style.maxWidth; });
    var maths = [].slice.call(host.querySelectorAll('.p-row mjx-container > svg'));
    host.style.margin = '0 auto';
    host.style.transformOrigin = 'top center';
    host.style.flex = 'none';
    host.style.height = 'auto';
    host.style.transform = 'none';
    ans.forEach(function (e) { e.style.maxWidth = 'none'; });
    var full = null, best = null;
    [1, 0.92, 0.84, 0.76, 0.68, 0.6, 0.52].forEach(function (m) {
      var w = Math.round(baseW * m);
      host.style.width = w + 'px';
      var ws = maths.map(function (s) { return s.getBoundingClientRect().width; });
      if (!full) full = ws;
      var ok = host.scrollWidth <= w + 1 && ws.every(function (x, i) { return x >= full[i] * 0.99; }) &&
        ![].some.call(host.querySelectorAll('.p-row'), function (r) { return r.scrollWidth > r.clientWidth + 1; });
      if (m !== 1 && !ok) return;
      var k = Math.min(BW / w, BH / (host.scrollHeight || 1), 5);
      if (!best || k > best.k + 0.01) best = { w: w, k: k };
    });
    ans.forEach(function (e, i) { e.style.maxWidth = keep[i]; });
    host.style.width = best.w + 'px';
    host.style.transform = 'scale(' + Math.max(0.6, best.k).toFixed(4) + ')';
  }

  function fit() {
    if (busy) return;
    var body = document.getElementById('zoomBody');
    if (!body) return;
    var host = body.querySelector('.visual-host');
    if (!host) return;
    if (isList(host)) { busy = true; try { fitList(body, host); } finally { busy = false; } return; }
    if (!isMixed(host)) return;
    busy = true;
    try {
      var baseW = +host.dataset.zoomBase || 460;
      host.style.width = baseW + 'px';
      host.style.margin = '0 auto';
      host.style.transformOrigin = 'top center';
      host.style.flex = 'none';
      host.style.height = 'auto';
      host.style.transform = 'none';

      if (window.PRACTICE && typeof window.PRACTICE.refit === 'function') window.PRACTICE.refit();
      var needH = host.scrollHeight;
      if (!needH) return;
      var k = Math.max(1, Math.min(body.clientWidth / baseW, body.clientHeight / needH, 3.4));
      host.style.transform = 'scale(' + k.toFixed(4) + ')';
    } finally { busy = false; }
  }

  function schedule() {
    timers.forEach(clearTimeout); timers = [];
    [0, 150, 400, 800, 1400, 2200, 3200].forEach(function (t) { timers.push(setTimeout(fit, t)); });
  }
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(function (recs) {
      if (busy) return;
      for (var i = 0; i < recs.length; i++) {
        var el = recs[i].target;
        if (el.id === 'zoomModal' || (el.classList && el.classList.contains('visual-host'))) { schedule(); return; }
      }
    }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
  }
  document.addEventListener('click', schedule, true);
  window.addEventListener('resize', fit);
})();
