// Shipment cards under the banner
(function () {
  var feed = document.querySelector('.feed'), banner = document.getElementById('banner');
  var first = document.getElementById('ship1');
  first.addEventListener('click', function () {
    var s = window.ODShipments.all()[0];
    if (!s.first) { document.querySelector('.tabs button[aria-label="Shipments"]').click(); window.ODShipments.open(s.ref); return; }
    if (document.getElementById('mapView').hidden) banner.click();
    feed.scrollTo({ top: 0, behavior: 'smooth' });
  });
  first.addEventListener('keydown', function (e) { if (e.key === 'Enter') first.click(); });
  document.getElementById('send').addEventListener('click', openSend);
  // keep the first card in step with the truck on the banner
  setInterval(function () {
    var done = parseFloat(document.getElementById('done').dataset.f) || 0;
    var s = window.ODShipments && window.ODShipments.all()[0];
    var older = !s || s.first;
    var reached = !older ? 1 : first.classList.contains('is-done') ? 4 : 1 + Math.floor(done * 3);
    if (s) {
      var city = function (a) { return a.split(',').pop().trim(); };
      var ends = first.querySelectorAll('p span');
      first.querySelector('small').textContent = '#' + s.ref;
      ends[0].textContent = city(s.from); ends[1].textContent = city(s.to);
      first.querySelector('.steps').style.setProperty('--at', (reached - 1) / 3);
      first.querySelector('.stat').textContent = ['Booked', 'Picked up', 'Out for delivery', 'Delivered'][older ? reached - 1 : 0];
      if (older && reached === 1) first.querySelector('.stat').textContent = 'Picked up';
    }
    first.querySelectorAll('.steps i').forEach(function (dot, i) { dot.classList.toggle('on', i < reached); dot.classList.toggle('here', i === reached - 1); });
  }, 500);
})();
function openSend() { document.querySelector('.tabs button[aria-label="Send"]').click(); }
