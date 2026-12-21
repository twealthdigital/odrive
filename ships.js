// Shipment cards under the banner
(function () {
  var feed = document.querySelector('.feed'), banner = document.getElementById('banner');
  var first = document.getElementById('ship1');
  first.querySelector('button').addEventListener('click', function () {
    if (document.getElementById('mapView').hidden) banner.click();
    feed.scrollTo({ top: 0, behavior: 'smooth' });
  });
  document.getElementById('send').addEventListener('click', function () {
    this.querySelector('span').textContent = 'Booking opens soon';
  });
  // keep the first card in step with the truck on the banner
  setInterval(function () {
    var done = parseFloat(document.getElementById('done').style.width) / 100 || 0;
    var reached = 1 + Math.floor(done * 3);
    first.querySelectorAll('.steps i').forEach(function (dot, i) { dot.classList.toggle('on', i < reached); });
  }, 500);
})();
document.getElementById('book').addEventListener('click', function () { this.textContent = 'Booking opens soon'; });
