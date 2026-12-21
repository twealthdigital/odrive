window.addEventListener('load', function () {
  var $ = function (id) { return document.getElementById(id); };
  var svg = document.querySelector('.splash svg');
  var home = $('home'), slide = $('slide'), handle = $('handle'), fill = $('fill'), label = $('label'), tire = $('tireSpin');
  var parts = {};
  ['stage', 'streaks', 'textD', 'textR', 'wheel', 'ghost1', 'ghost2', 'spin', 'blur'].forEach(function (id) { parts[id] = $(id); });

  // trucks take turns: one drives out to the left, the next drives in from the right
  var trucks = [].slice.call(document.querySelectorAll('.truck'));
  var dots = [].slice.call(document.querySelectorAll('.dots i'));
  var cur = -1, timer = null;
  function showTruck(i, delay) {
    var t = trucks[i];
    t.classList.remove('out'); t.style.setProperty('--d', delay); t.classList.add('in');
    dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
    cur = i;
  }
  function leaveTruck(i) { trucks[i].classList.remove('in'); trucks[i].classList.add('out'); }
  function nextTruck() { var n = (cur + 1) % trucks.length; leaveTruck(cur); showTruck(n, '.25s'); }
  function stopCycle() { clearInterval(timer); }
  function startCycle() { stopCycle(); showTruck(0, '0s'); timer = setInterval(nextTruck, 3600); }
  trucks.forEach(function (t) {
    t.addEventListener('animationend', function (e) { if (e.animationName === 'truckOut') t.classList.remove('out'); });
  });

  // slide to start: the tyre is the handle and spins faster the further it goes
  var x = 0, v = 0, angle = 0, mode = 'idle', startPtr = 0, startX = 0, last = performance.now();
  var max = function () { return slide.clientWidth - handle.offsetWidth - 12; };
  function finish() { if (mode === 'finish' || mode === 'done') return; mode = 'finish'; v = 0.5; }
  function tick(now) {
    var dt = Math.min(now - last, 50); last = now;
    var m = max(), dir = 1;
    if (mode === 'back') { x = Math.max(0, x - 1.8 * dt); dir = -1; if (x === 0) mode = 'idle'; }
    else if (mode === 'finish') { v += 0.006 * dt; x = Math.min(m, x + v * dt); if (x >= m) { mode = 'done'; home.classList.add('go'); stopCycle(); if (cur > -1) leaveTruck(cur); setTimeout(openApp, 650); } }
    var p = m > 0 ? x / m : 0;
    angle += ((0.05 + 1.7 * p * p) * dir + (mode === 'finish' ? v * 0.5 : 0)) * dt;
    tire.setAttribute('transform', 'rotate(' + angle + ')');
    handle.style.transform = 'translateX(' + x + 'px)';
    fill.style.width = x > 0 ? x + 62 + 'px' : '0px';
    label.style.opacity = Math.max(0, 1 - p * 1.6);
    slide.setAttribute('aria-valuenow', Math.round(p * 100));
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  handle.addEventListener('pointerdown', function (e) {
    if (mode === 'finish' || mode === 'done') return;
    mode = 'drag'; startPtr = e.clientX; startX = x; handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove', function (e) {
    if (mode === 'drag') x = Math.min(max(), Math.max(0, startX + e.clientX - startPtr));
  });
  function release() { if (mode !== 'drag') return; if (x / max() >= 0.8) finish(); else mode = 'back'; }
  handle.addEventListener('pointerup', release);
  handle.addEventListener('pointercancel', release);
  slide.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); finish(); }
  });

  var appEl = $('app');
  function openApp() { home.classList.add('gone'); appEl.classList.add('show'); }
  [].slice.call(document.querySelectorAll('.tabs button:not(.me)')).forEach(function (b) {
    b.addEventListener('click', function () {
      [].slice.call(document.querySelectorAll('.tabs button:not(.me)')).forEach(function (o) { o.classList.toggle('on', o === b); });
    });
  });

  var cancel = null;
  function run() {
    home.classList.remove('show', 'go');
    document.body.classList.remove('onboard');
    x = 0; v = 0; mode = 'idle';
    stopCycle(); cur = -1;
    trucks.forEach(function (t) { t.classList.remove('in', 'out'); });
    dots.forEach(function (d) { d.classList.remove('on'); });
    if (cancel) cancel();
    cancel = play(parts, svg, function () { home.classList.add('show'); document.body.classList.add('onboard'); startCycle(); });
  }
  run();
});
