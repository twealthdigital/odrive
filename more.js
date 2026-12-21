// quick services strip: Track jumps to the live map, the rest show a short "Soon" note
(function () {
  var btns = [].slice.call(document.querySelectorAll('.more button'));
  btns.forEach(function (b, i) {
    var label = b.querySelector('span'), name = label.textContent, t;
    b.addEventListener('click', function () {
      if (i === 0) {
        var banner = document.getElementById('banner');
        if (document.getElementById('mapView').hidden) banner.click();
        document.querySelector('.feed').scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (name === 'Pickup') { openSend(); return; }
      label.textContent = 'Soon'; clearTimeout(t);
      t = setTimeout(function () { label.textContent = name; }, 1800);
    });
  });
})();
