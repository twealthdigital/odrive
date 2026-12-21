// Delivery banner: straight-line view by default, tap for the interactive map
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var banner = $('banner'), lineView = $('lineView'), mapView = $('mapView'), map = $('map');
  var lineEl = document.querySelector('#lineView .line');
  var route = $('route'), travelled = $('travelled'), truck = [$('cab'), $('trailer')];
  var len = route.getTotalLength(), d = len * 0.12, last = 0;
  var cam = { x: 160, y: 380, w: 300, follow: true };
  var pts = {}, moved = false, down = null, popTimer, small = '';
  var stops = { Lagos: 0, Sagamu: 0.5, Ibadan: 1 };
  var doneView = $('doneView'), ship1 = $('ship1'), delivered = false;

  // the package arrives: the truck stops and the banner shows the delivery success card
  function deliver() {
    delivered = true;
    if (!mapView.hidden) expand(false); else banner.style.height = banner.offsetHeight + 'px';
    lineView.hidden = true; mapView.hidden = true; doneView.hidden = false;
    banner.classList.remove('is-map', 'big'); banner.classList.add('delivered');
    $('doneAt').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    banner.setAttribute('aria-label', 'Package delivered');
    ship1.classList.add('is-done');
  }
  function restart() {
    delivered = false; d = 0; last = 0;
    doneView.hidden = true; lineView.hidden = false; mapView.hidden = true;
    banner.style.height = ''; banner.classList.remove('delivered', 'is-map', 'big');
    banner.setAttribute('aria-label', 'Track your package on the live map');
    ship1.classList.remove('is-done');
  }

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function follow(on) { cam.follow = on; $('follow').setAttribute('aria-pressed', on); }
  function zoom(k) { cam.w = clamp(cam.w * k, 110, 800); }
  function show(isMap) {
    // the map opens at the same height as the banner; the expand button makes it tall
    if (isMap) banner.style.height = small = banner.offsetHeight + 'px';
    else banner.style.height = '';
    lineView.hidden = isMap; mapView.hidden = !isMap; banner.classList.toggle('is-map', isMap);
    expand(false);
    if (isMap) { follow(true); cam.w = 300; $('drawer').open = false; $('pop').hidden = true; }
    banner.setAttribute('aria-label', isMap ? 'Live map. Press Escape to go back' : 'Track your package on the live map');
  }
  function expand(on) {
    banner.classList.toggle('big', on);
    $('expand').setAttribute('aria-pressed', on);
    $('expand').setAttribute('aria-label', on ? 'Shrink map' : 'Expand map');
    $('expand').textContent = on ? '⤡' : '⤢';
    if (!mapView.hidden) banner.style.height = on ? Math.max(340, banner.parentNode.clientHeight - 32) + 'px' : small;
    if (!on) { follow(true); cam.w = 300; }
  }
  function pop(text) {
    $('pop').textContent = text; $('pop').hidden = false;
    clearTimeout(popTimer); popTimer = setTimeout(function () { $('pop').hidden = true; }, 2600);
  }
  function eta(f) { var m = Math.ceil(140 * f); return (m >= 60 ? Math.floor(m / 60) + 'h ' : '') + (m % 60) + 'm'; }

  // one click handler: controls work, drags are ignored, a plain tap goes back
  banner.addEventListener('click', function (e) {
    if (delivered) { if (e.target.closest('#replay')) restart(); return; }
    if (mapView.hidden) { show(true); return; }
    if (e.target.closest('.ctrls, .drawer')) return;
    if (moved) { moved = false; return; }
    var t = down || e.target; down = null;
    var stop = t.closest('[data-stop]');
    if (stop) {
      var name = stop.getAttribute('data-stop'), left = stops[name] - d / len;
      var bus = stop.getAttribute('data-mode') !== 'bus';
      stop.setAttribute('data-mode', bus ? 'bus' : 'pin');
      pop(name + (left > 0 ? ' · arriving in ' + eta(left) : ' · passed'));
    } else if (t.closest('#truck')) { follow(true); cam.w = 170; pop('Your package · ' + eta(1 - d / len) + ' to reach you'); }
    else show(false);
  });
  banner.addEventListener('keydown', function (e) {
    if (delivered) return;
    if (e.key === 'Escape') show(false);
    else if (e.target === banner && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(mapView.hidden); }
  });
  $('expand').onclick = function () { expand(!banner.classList.contains('big')); };
  $('zin').onclick = function () { zoom(0.75); };
  $('zout').onclick = function () { zoom(1.33); };
  $('follow').onclick = function () { follow(!cam.follow); if (cam.follow) cam.w = 300; };

  // drag to pan, pinch or scroll to zoom
  map.addEventListener('pointerdown', function (e) {
    if (!Object.keys(pts).length) { moved = false; down = e.target; }
    pts[e.pointerId] = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY };
  });
  map.addEventListener('pointermove', function (e) {
    var p = pts[e.pointerId]; if (!p) return;
    var ids = Object.keys(pts), other = ids.length > 1 ? pts[ids.filter(function (i) { return +i !== e.pointerId; })[0]] : null;
    var dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (!other && !moved && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 8) return;
    moved = true; map.setPointerCapture(e.pointerId);
    if (other) {
      var before = Math.hypot(p.x - other.x, p.y - other.y), after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      if (after) zoom(before / after);
    } else {
      var k = cam.w / map.getBoundingClientRect().width;
      follow(false); cam.x = clamp(cam.x - dx * k, 0, 600); cam.y = clamp(cam.y - dy * k, 40, 460);
    }
    p.x = e.clientX; p.y = e.clientY;
  });
  function up(e) { delete pts[e.pointerId]; }
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  map.addEventListener('wheel', function (e) { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });

  function heading(at) {
    var a = route.getPointAtLength(Math.max(0, at - 3)), b = route.getPointAtLength(Math.min(len, at + 3));
    return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  }
  function place(el, at) {
    at = Math.max(0, at);
    var p = route.getPointAtLength(at);
    el.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ') rotate(' + heading(at) + ') scale(1.4)');
    return p;
  }
  function tick(now) {
    if (delivered) { last = now; requestAnimationFrame(tick); return; }
    var dt = Math.min(now - (last || now), 50) / 1000; last = now;
    // ease off in bends and near the ends, like a real truck
    var bend = Math.abs(((heading(d + 22) - heading(d) + 540) % 360) - 180);
    var ends = Math.min(1, 0.25 + Math.min(d, len - d) / 60);
    d += 34 * Math.max(0.4, 1 - bend / 70) * ends * dt;
    var arrived = d >= len - 0.5; if (arrived) d = len;
    var f = d / len;
    // the truck's front rides the end of the green line; it reaches the last stop exactly on arrival
    var lw = lineEl.clientWidth, tw = $('mini').offsetWidth;
    var pct = lw ? (f * lw + (tw / 2) * (1 - f)) / lw * 100 : f * 100;
    $('mini').style.left = pct + '%';
    $('done').style.width = pct + '%';
    $('done').dataset.f = f;
    $('eta').textContent = $('eta2').textContent = eta(1 - f);
    if (arrived) { deliver(); requestAnimationFrame(tick); return; }
    if (!mapView.hidden) {
      var p = place(truck[0], d);
      place(truck[1], d - 24); // the trailer follows the cab through each bend
      travelled.style.strokeDasharray = d + ' ' + len;
      if (cam.follow) { cam.x += (p.x - cam.x) * Math.min(1, dt * 5); cam.y += (p.y - cam.y) * Math.min(1, dt * 5); }
      var box = map.getBoundingClientRect(), h = cam.w * box.height / (box.width || 1);
      map.setAttribute('viewBox', (cam.x - cam.w / 2) + ' ' + (cam.y - h / 2) + ' ' + cam.w + ' ' + h);
      var where = f < 0.25 ? 'Leaving Lagos' : f < 0.65 ? 'Near Sagamu, Ogun' : 'Approaching Ibadan';
      if ($('where').textContent !== where) $('where').textContent = where;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
