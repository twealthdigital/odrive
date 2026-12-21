// Delivery banner: straight-line view by default, tap for the live map view
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var banner = $('banner'), lineView = $('lineView'), mapView = $('mapView');
  var route = $('route'), travelled = $('travelled'), cab = $('cab'), trailer = $('trailer'), map = $('map');
  var len = route.getTotalLength(), d = len * 0.12, last = 0;

  function show(isMap) {
    lineView.hidden = isMap; mapView.hidden = !isMap;
    banner.setAttribute('aria-label', isMap ? 'Back to delivery progress' : 'Show truck on the live map');
  }
  banner.addEventListener('click', function () { show(mapView.hidden); });
  banner.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(mapView.hidden); }
  });

  function heading(at) {
    var a = route.getPointAtLength(Math.max(0, at - 3)), b = route.getPointAtLength(Math.min(len, at + 3));
    return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  }
  function place(el, at) {
    var p = route.getPointAtLength(Math.max(0, at));
    el.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ') rotate(' + heading(Math.max(0, at)) + ') scale(1.4)');
    return p;
  }
  function tick(now) {
    var dt = Math.min(now - (last || now), 50) / 1000; last = now;
    // ease off in bends and near the ends, like a real truck
    var bend = Math.abs(((heading(d + 22) - heading(d) + 540) % 360) - 180);
    var ends = Math.min(1, 0.25 + Math.min(d, len - d) / 60);
    d += 34 * Math.max(0.4, 1 - bend / 70) * ends * dt;
    if (d >= len - 0.5) d = 0;
    var f = d / len;
    $('mini').style.left = f * 100 + '%';
    $('done').style.width = f * 100 + '%';
    var mins = Math.ceil(140 * (1 - f));
    $('eta').textContent = (mins >= 60 ? Math.floor(mins / 60) + 'h ' : '') + (mins % 60) + 'm';
    if (!mapView.hidden) {
      var p = place(cab, d);
      place(trailer, d - 24); // the trailer follows the cab through each bend
      travelled.style.strokeDasharray = d + ' ' + len;
      var box = map.getBoundingClientRect(), w = 300, h = w * box.height / (box.width || 1);
      map.setAttribute('viewBox', (p.x - w / 2) + ' ' + (p.y - h / 2) + ' ' + w + ' ' + h);
      $('where').textContent = f < 0.25 ? 'Leaving Lagos' : f < 0.65 ? 'Near Sagamu, Ogun' : 'Approaching Ibadan';
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
