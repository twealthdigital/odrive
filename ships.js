// Shipment cards under the banner
(function () {
  var feed = document.querySelector('.feed'), banner = document.getElementById('banner');
  var first = document.getElementById('ship1'), second = document.getElementById('ship2');
  first.querySelector('button').addEventListener('click', function () {
    if (document.getElementById('mapView').hidden) banner.click();
    feed.scrollTo({ top: 0, behavior: 'smooth' });
  });
  second.querySelector('button').addEventListener('click', function () {
    var out = second.querySelector('output');
    out.textContent = out.textContent ? '' : 'Packed, not on the road yet';
  });
  // keep the first card in step with the truck on the banner
  setInterval(function () {
    var done = parseFloat(document.getElementById('done').style.width) / 100 || 0;
    var reached = 1 + Math.floor(done * 3);
    first.querySelectorAll('.steps i').forEach(function (dot, i) { dot.classList.toggle('on', i < reached); });
  }, 500);
})();
