// quick services strip: Track opens the live map or the latest shipment, the rest show a short "Soon" note
(function () {
  var btns = [].slice.call(document.querySelectorAll('.more button'));

  // Track: open the live map at full height, or once delivered, show the latest shipment's progress
  function track() {
    var banner = document.getElementById('banner'), feed = document.querySelector('.feed');
    if (banner.classList.contains('delivered')) {
      document.querySelector('.tabs button[aria-label="Shipments"]').click();
      window.ODShipments.showLatest();
      return;
    }
    if (document.getElementById('mapView').hidden) banner.click();
    if (!banner.classList.contains('big')) document.getElementById('expand').click();
    // wait for the banner to grow, then bring the whole of it into view
    setTimeout(function () {
      var top = banner.getBoundingClientRect().top - feed.getBoundingClientRect().top + feed.scrollTop - 4;
      feed.scrollTo({ top: top, behavior: 'smooth' });
    }, 320);
  }
  btns.forEach(function (b, i) {
    var label = b.querySelector('span'), name = label.textContent, t;
    b.addEventListener('click', function () {
      if (i === 0) { track(); return; }
      if (name === 'Pickup') { openSend(); return; }
      if (name === 'Quote') { window.ODShipments.tab('quotes'); return; }
      if (name === 'Returns') { window.ODShipments.tab('returns'); return; }
      label.textContent = 'Soon'; clearTimeout(t);
      t = setTimeout(function () { label.textContent = name; }, 1800);
    });
  });
})();
