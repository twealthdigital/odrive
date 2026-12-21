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
  tabs[3].addEventListener('click', function () { setTab('trucks'); document.getElementById('truckScreen').scrollTop = 0; });

  // shipments: a stack of cards, newest first; tap one for the full details
  var ship1 = document.getElementById('ship1');
  var list = document.getElementById('sList'), detail = document.getElementById('sDetail'), screen = document.getElementById('shipScreen');
  var title = screen.querySelector('.stitle'), openRef = null;
  var shipments = [{
    ref: '98258746952515', from: 'Ikeja, Lagos', to: 'Bodija, Ibadan', first: true
  }];

  // text goes in through textContent, so whatever was typed stays plain text
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    [].slice.call(arguments, 3).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function pair(label, value, sub) {
    var n = el('div', '', null, el('small', '', label), el('b', '', value));
    if (sub) n.appendChild(el('em', '', sub));
    return n;
  }
  function delivered() { return ship1.classList.contains('is-done'); }
  function status(s) { return !s.first ? 'Booked' : delivered() ? 'Delivered' : 'In transit'; }

  // All / Quotes / Returns switch with a sliding pill, plus one action button per tab
  var seg = 'all', quotes = [], names = ['all', 'quotes', 'returns'];
  var bar = el('div', 'seg', null, el('i', ''));
  ['All shipments', 'Quotes', 'Returns'].forEach(function (text, i) {
    var b = el('button', '', text); b.type = 'button';
    b.onclick = function () { setSeg(names[i]); };
    bar.appendChild(b);
  });
  var action = el('button', 'sact'); action.type = 'button';
  action.onclick = function () { if (seg === 'quotes') window.ODSheet.quote(); else if (seg === 'returns') window.ODSheet.returns(); else openSend(); };
  list.parentNode.insertBefore(bar, list);
  function setSeg(name) {
    seg = name;
    bar.style.setProperty('--i', names.indexOf(name));
    [].forEach.call(bar.querySelectorAll('button'), function (b, i) { b.classList.toggle('on', names[i] === name); b.setAttribute('aria-pressed', names[i] === name); });
    action.textContent = name === 'quotes' ? '+ New quote' : name === 'returns' ? '+ New return' : '+ Send a package';
    renderList();
  }

  function renderList() {
    list.textContent = '';
    list.appendChild(action);
    var rows = seg === 'quotes' ? quotes : shipments.filter(function (s) { return seg === 'all' || s.isReturn; });
    if (!rows.length) list.appendChild(el('p', 'sempty', seg === 'quotes' ? 'No quotes yet.' : 'No returns yet.'));
    if (seg === 'quotes') {
      rows.forEach(function (q) {
        var book = el('button', 'sact', 'Book this'); book.type = 'button'; book.onclick = openSend;
        list.appendChild(el('article', 'scard', null, el('b', '', q.price), el('p', '', q.from + ' \u2192 ' + q.to), el('small', '', q.info), book));
      });
      return;
    }
    rows.forEach(function (s, i) {
      var card = el('button', 'scard item', null,
        el('span', 'rowtop', null, el('span', '', null, el('small', '', 'CTN'), el('b', '', s.ref)), el('span', 'chip', status(s))),
        el('span', 'ends', null, el('span', '', s.from), el('span', 'arrow', '\u2192'), el('span', '', s.to)),
        el('small', '', s.first ? (delivered() ? 'Arrived' : 'Arrives today, 4:07 PM') : s.kind + ' \u00b7 ' + s.weight + ' kg \u00b7 ' + s.speed + ' \u00b7 ' + s.time));
      card.type = 'button';
      card.style.animationDelay = Math.min(i, 5) * 0.05 + 's';
      card.addEventListener('click', function () { openDetail(s.ref); });
      list.appendChild(card);
    });
  }

  function renderDetail(s) {
    var done = s.first && delivered(), steps, rows;
    var back = el('button', 'sback', '\u2190 All shipments');
    back.type = 'button';
    back.addEventListener('click', showList);
    var summary = el('article', 'scard dark', null,
      el('div', 'rowtop', null, pair('CTN', s.ref), el('span', 'chip', status(s))),
      el('div', 'route', null, pair('From', s.from), el('span', 'arrow', '\u2192'), pair('To', s.to)),
      el('div', 'eta2', null,
        s.first ? pair('Arrival', 'Today, 4:07 PM') : pair('Booked', s.time),
        s.first ? pair('Time left', done ? 'Arrived' : '2h 20m') : pair(s.truck ? 'Service' : 'Speed', s.speed)));
    if (s.first) {
      steps = [['Picked up', 'Lagos \u00b7 8:15 AM'], ['Left the Lagos hub', '9:40 AM'], ['Reached Sagamu', '12:05 PM'], ['Out for delivery', 'Ibadan \u00b7 3:20 PM'],
        ['Delivered', done ? 'Ibadan \u00b7 ' + document.getElementById('doneAt').textContent : 'Est. 4:07 PM']];
      rows = [['Vehicle', 'ODrive truck'], ['Package', '1 box \u00b7 12 kg'], ['Service', 'Standard'], ['Receiver', 'Fortune'], ['Payment', 'Paid \u00b7 \u20a68,500'], ['Delivery code', '4821']];
    } else {
      steps = [['Booked', s.time], ['Picked up', 'Waiting for pickup'], ['Out for delivery', ''], ['Delivered', '']];
      rows = [['Pickup address', s.pickup.addr], ['Drop-off address', s.drop.addr], [s.truck ? 'Truck' : 'Package', s.kind], ['Weight', s.weight + ' kg'], ['Service', s.speed], ['Note for driver', s.note || 'None']];
    }
    var at = done ? steps.length : s.first ? 2 : 0;
    var tl = el('ol', 'tl');
    steps.forEach(function (t, i) {
      tl.appendChild(el('li', i < at || (!s.first && i === 0) ? 'd' : i === at ? 'c' : '', null, el('b', '', t[0]), el('small', '', t[1])));
    });
    var info = el('article', 'scard', null, el('h3', '', 'Delivery details'));
    if (s.first) {
      var img = el('img', 'avatar'); img.src = 'tunde.webp'; img.alt = 'Tunde Bello';
      info.appendChild(el('div', 'drv', null, img, el('div', '', null, el('b', '', 'Tunde Bello'), el('small', '', 'Your driver'))));
    }
    var kv = el('dl', 'kv');
    rows.forEach(function (r) { kv.appendChild(el('div', '', null, el('dt', '', r[0]), el('dd', '', r[1]))); });
    info.appendChild(kv);
    detail.textContent = '';
    [back, summary, el('article', 'scard', null, el('h3', '', 'Delivery progress'), tl)].forEach(function (n) { detail.appendChild(n); });
    if (!s.first) {
      var people = el('dl', 'kv');
      [['Sender', s.pickup], ['Receiver', s.drop]].forEach(function (p) {
        people.appendChild(el('div', '', null, el('dt', '', p[0]), el('dd', '', p[1].name), el('dd', '', p[1].phone)));
      });
      detail.appendChild(el('article', 'scard', null, el('h3', '', 'Contacts'), people));
    }
    detail.appendChild(info);
  }

  function showList() {
    openRef = null; renderList();
    detail.hidden = true; list.hidden = title.hidden = bar.hidden = false; screen.scrollTop = 0;
  }
  function openDetail(ref) {
    var s = shipments.filter(function (o) { return o.ref === ref; })[0];
    if (!s) return;
    openRef = ref; renderDetail(s);
    detail.hidden = false; list.hidden = title.hidden = bar.hidden = true; screen.scrollTop = 0;
  }
  tabs[1].addEventListener('click', function () { setSeg('all'); showList(); });
  new MutationObserver(function () {
    if (openRef) openDetail(openRef); else renderList();
  }).observe(ship1, { attributes: true, attributeFilter: ['class'] });
  setSeg('all');

  // used by the booking flow
  window.ODShipments = {
    tab: function (name) { tabs[1].click(); setSeg(name); },
    addQuote: function (q) { quotes.unshift(q); setSeg('quotes'); },
    all: function () { return shipments; },
    add: function (s) { shipments.unshift(s); renderList(); },
    open: openDetail,
    // newest shipment in full, scrolled down to its progress dots
    showLatest: function () {
      openDetail(shipments[0].ref);
      setTimeout(function () {
        var card = detail.querySelector('.tl').parentNode;
        var top = card.getBoundingClientRect().top - screen.getBoundingClientRect().top + screen.scrollTop - 4;
        screen.scrollTo({ top: top, behavior: 'smooth' });
      }, 450);
    }
  };
})();
