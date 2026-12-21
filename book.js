// Send a package: pickup, drop-off, summary, package, success
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var screen = $('bookScreen'), form = $('bForm'), pack = $('bPack'), data = {}, editing, busy = false, lastRef;
  var tabs = document.querySelectorAll('.tabs button');
  var all = function (s) { return [].slice.call(screen.querySelectorAll(s)); };

  function view(el) {
    [$('bStops'), form, pack, $('bDone')].forEach(function (v) { v.hidden = v !== el; });
    var both = data.pickup && data.drop;
    $('bCont').hidden = !(el === $('bStops') && both);
    all('.add').forEach(function (b) {
      var k = b.dataset.k;
      b.hidden = !!data[k];
      b.disabled = k === 'drop' && !data.pickup;
    });
    all('.stop').forEach(function (c) {
      var d = data[c.dataset.k];
      c.hidden = !d;
      if (d) { c.querySelector('b').textContent = d.addr; c.querySelector('p').textContent = d.name + ', ' + d.phone; }
    });
    screen.scrollTop = 0;
  }
  // the button shrinks to a spinning tyre, then moves on
  function load(btn, next) {
    var text = btn.textContent;
    busy = true; btn.classList.add('busy'); btn.setAttribute('aria-label', 'Loading');
    btn.innerHTML = '<svg viewBox="-95 -95 190 190" aria-hidden="true"><circle r="88" fill="#111"/><use href="#rimArt"/></svg>';
    setTimeout(function () {
      busy = false; btn.classList.remove('busy'); btn.removeAttribute('aria-label'); btn.textContent = text; next();
    }, 900);
  }
  function open(k) {
    var pick = k === 'pickup', f = form.elements;
    editing = k; form.reset();
    $('bTitle').textContent = pick ? 'Pickup details' : 'Drop-off details';
    $('bSave').textContent = pick ? 'Confirm pickup' : 'Confirm drop-off';
    f.addr.placeholder = pick ? 'e.g. 12 Allen Avenue, Ikeja, Lagos' : 'e.g. 5 Awolowo Avenue, Bodija, Ibadan';
    f.namedItem('name').placeholder = pick ? 'Sender, e.g. Fortune Adeyemi' : 'Receiver, e.g. Bola Ogunleye';
    if (data[k]) ['addr', 'name', 'phone'].forEach(function (n) { f.namedItem(n).value = data[k][n]; });
    view(form);
  }
  function valid(el) {
    all('#' + el.id + ' input[type=text], #' + el.id + ' input:not([type])').forEach(function (i) { i.value = i.value.trim(); });
    return el.reportValidity();
  }
  all('.add, .pen').forEach(function (b) {
    b.addEventListener('click', function () { if (!busy) open(b.closest('[data-k]').dataset.k); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy || !valid(form)) return;
    var d = new FormData(form);
    load($('bSave'), function () {
      data[editing] = { addr: d.get('addr'), name: d.get('name'), phone: d.get('phone') };
      view($('bStops'));
    });
  });
  $('bCont').addEventListener('click', function () { if (!busy) load(this, function () { view(pack); }); });
  pack.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy || !valid(pack)) return;
    load($('bSend'), function () {
      var d = new FormData(pack);
      lastRef = 'OD-' + Math.floor(100000 + Math.random() * 900000);
      // the card shows the last two parts of each address, e.g. "Ikeja, Lagos"
      var short = function (a) { return a.split(',').map(function (p) { return p.trim(); }).filter(Boolean).slice(-2).join(', ') || a; };
      window.ODShipments.add({
        ref: lastRef, from: short(data.pickup.addr), to: short(data.drop.addr),
        pickup: data.pickup, drop: data.drop,
        kind: d.get('kind'), weight: d.get('weight'), speed: d.get('speed'), note: d.get('note').trim(),
        time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      });
      $('bRef').textContent = lastRef;
      view($('bDone'));
    });
  });
  function reset() { data = {}; pack.reset(); view($('bStops')); }
  $('bBack').addEventListener('click', function () {
    if (busy) return;
    if (!$('bDone').hidden) { reset(); tabs[0].click(); }
    else if ($('bStops').hidden) view($('bStops'));
    else tabs[0].click();
  });
  $('bView').addEventListener('click', function () { reset(); tabs[1].click(); window.ODShipments.open(lastRef); });
  view($('bStops'));
})();
