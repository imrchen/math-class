(function () {
  var root = document.documentElement;
  var btn = document.getElementById('dkStage');
  var app = document.getElementById('app');
  var toc = document.getElementById('toc');
  if (!btn || !app || !toc) return;

  var KEY = 'mathdeck.stage:' + location.pathname.replace(/[^\/]*$/, '');
  var on = false;
  var wasCollapsed = false;

  function closeToc() { app.classList.add('toc-collapsed'); toc.classList.remove('open'); }

  function refit() {
    requestAnimationFrame(function () { window.dispatchEvent(new Event('resize')); });
  }

  function apply(v) {
    if (v === on) return;
    on = v;
    if (on) { wasCollapsed = app.classList.contains('toc-collapsed'); closeToc(); }
    else { app.classList.toggle('toc-collapsed', wasCollapsed); toc.classList.remove('open'); }
    root.classList.toggle('stage-on', on);
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
    refit();
  }

  function save() { try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {} }

  btn.addEventListener('click', function () {
    var clear = document.getElementById('dkClear');
    if (clear) clear.click();
    apply(!on);
    save();
  });
  toc.addEventListener('click', function (e) {
    if (on && e.target.closest('.toc-item')) closeToc();
  });

  var q = /[?&]stage=([01])/.exec(location.search), saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  btn.setAttribute('aria-pressed', 'false');
  if (q) { apply(q[1] === '1'); save(); }
  else if (saved === '1') apply(true);
})();
