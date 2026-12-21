(function () {
  var app = document.getElementById('app'), feed = app.querySelector('.feed');
  var tabs = [].slice.call(app.querySelectorAll('.tabs button'));
  var input = app.querySelector('.search input');

  // search and scan slide up into the header while the feed scrolls
  function onScroll() {
    var t = Math.min(1, Math.max(0, feed.scrollTop / 70));
    var p = t * t * (3 - 2 * t);
    app.style.setProperty('--p', p.toFixed(3));
    app.classList.toggle('compact', p > 0.6);
  }
  feed.addEventListener('scroll', onScroll, { passive: true });
  document.getElementById('hSearch').addEventListener('click', function () {
    feed.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(function () { input.focus(); }, 350);
  });

  // home and shipments screens
  function setTab(name) {
    app.dataset.tab = name;
    if (name !== 'home') { app.style.setProperty('--p', 0); app.classList.remove('compact'); } else onScroll();
  }
  app.dataset.tab = 'home';
  tabs[2].addEventListener('click', function () { setTab('send'); });
  tabs[0].addEventListener('click', function () { setTab('home'); });
  tabs[1].addEventListener('click', function () { setTab('ships'); });

  // keep the shipment details in step with the delivery banner
  var ship1 = document.getElementById('ship1');
  new MutationObserver(function () {
    var done = ship1.classList.contains('is-done');
    document.getElementById('sChip').textContent = done ? 'Delivered' : 'In transit';
    document.getElementById('sLeft').textContent = done ? 'Arrived' : '2h 20m';
    if (done) document.querySelector('#sTl li:last-child small').textContent = 'Ibadan · ' + document.getElementById('doneAt').textContent;
    [].slice.call(document.querySelectorAll('#sTl li')).forEach(function (li) {
      li.classList.toggle('d', done || li.classList.contains('d'));
      if (done) li.classList.remove('c');
    });
  }).observe(ship1, { attributes: true, attributeFilter: ['class'] });
})();
