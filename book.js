// Send a package: pickup, drop-off, summary, package, success
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var screen = $('bookScreen'), form = $('bForm'), pack = $('bPack'), data = {}, editing, busy = false, lastRef, truck = null;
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
    guide(el);
    screen.scrollTop = 0;
  }
  // tells people what to do next, in the empty space under the cards
  function guide(el) {
    var g = $('bGuide'), what = truck ? 'your load' : 'your package';
    var steps = [
      'Tap <i>+</i> on <em>Pickup</em> and say where we should collect ' + what + '.',
      'Tap <i>+</i> on <em>Drop-off</em> and say where it is going.',
      'Tap <em>Continue</em> at the top right and ' + (truck ? 'tell us what you are moving.' : 'choose the parcel details.'),
      'Check everything, then tap <em>' + (truck ? 'Book truck' : 'Send package') + '</em>.'
    ];
    var cur = !data.pickup ? 0 : !data.drop ? 1 : 2;
    g.hidden = el !== $('bStops');
    g.innerHTML = '<h4>How it works</h4><ol>' + steps.map(function (t, k) {
      return '<li class="' + (k < cur ? 'done' : k === cur ? 'cur' : '') + '"><span>' + (k < cur ? '&#10003;' : k + 1) + '</span><p>' + t + '</p></li>';
    }).join('') + '</ol>';
  }
  // same steps for a parcel or a whole truck; a truck skips the parcel choices
  function setTruck(t) {
    truck = t;
    screen.querySelector('.bhead h2').textContent = t ? 'Book ' + t.name : 'Send a package';
    pack.querySelector('h3').textContent = t ? 'What are you moving?' : 'What are you sending?';
    [].forEach.call(pack.querySelectorAll('.pick'), function (p) { p.hidden = !!t; });
    pack.querySelectorAll('h3')[1].hidden = !!t;
    if (t) pack.elements.weight.max = t.kg; else pack.elements.weight.removeAttribute('max');
    $('bSend').textContent = t ? 'Book truck' : 'Send package';
    guide($('bStops'));
  }
  tabs[2].addEventListener('click', function () { if (truck) reset(); });
  [].forEach.call(document.querySelectorAll('.tbook'), function (b) {
    b.addEventListener('click', function () {
      if (busy) return;
      load(b, function () { reset(); tabs[2].click(); setTruck({ name: b.dataset.name, kg: +b.dataset.kg }); });
    });
  });
  document.getElementById('book').addEventListener('click', function () { tabs[3].click(); });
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
        truck: !!truck, kind: truck ? truck.name : d.get('kind'), weight: d.get('weight'), speed: truck ? 'Full truck' : d.get('speed'), note: d.get('note').trim(),
        time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      });
      $('bRef').textContent = lastRef;
      view($('bDone'));
    });
  });
  function reset() { data = {}; pack.reset(); setTruck(null); view($('bStops')); }
  $('bBack').addEventListener('click', function () {
    if (busy) return;
    if (!$('bDone').hidden) { reset(); tabs[0].click(); }
    else if ($('bStops').hidden) view($('bStops'));
    else if (truck) { reset(); tabs[3].click(); }
    else tabs[0].click();
  });
  $('bView').addEventListener('click', function () { reset(); tabs[1].click(); window.ODShipments.open(lastRef); });
  view($('bStops'));
})();
