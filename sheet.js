// Quote and Returns pop-ups
(function () {
  var box = document.createElement('dialog');
  box.className = 'sheet';
  document.body.appendChild(box);
  function show(html) {
    box.innerHTML = html + '<button type="button" class="plain">Close</button>';
    box.querySelector('.plain').onclick = function () { box.close(); };
    if (!box.open) box.showModal();
  }
  function quote() {
    show('<h3>Get a quote</h3><form><label>Pickup<input name="a" required></label><label>Drop-off<input name="b" required></label>' +
      '<label>Weight (kg)<input name="w" type="number" min="1" max="1000" required></label>' +
      '<label>Speed<select name="s"><option value="1">Standard</option><option value="1.5">Express</option></select></label>' +
      '<button>Show price</button></form><p role="status"></p>');
    box.querySelector('form').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target.elements;
      // sample rates: change these to the real prices
      var price = Math.round((4900 + 300 * f.w.value) * f.s.value);
      window.ODShipments.addQuote({ from: f.a.value, to: f.b.value, price: '\u20a6' + price.toLocaleString(),
        info: f.w.value + ' kg \u00b7 ' + f.s.options[f.s.selectedIndex].text + ' \u00b7 sample rate' });
      box.close();
    };
  }
  function returns() {
    var list = window.ODShipments.all().filter(function (s) { return !s.isReturn; });
    show('<h3>Return a package</h3><form><label>Shipment<select name="s"></select></label><button>Request return</button></form>');
    var pick = box.querySelector('select');
    list.forEach(function (s, i) { pick.add(new Option(s.ref + ' \u00b7 ' + s.from + ' \u2192 ' + s.to, i)); });
    box.querySelector('form').onsubmit = function (e) {
      e.preventDefault();
      var s = list[pick.value], ref = 'RT-' + Math.floor(100000 + Math.random() * 900000);
      var demo = { name: 'Fortune', phone: '', addr: '' };
      var from = s.drop || Object.assign({}, demo, { addr: s.to }), to = s.pickup || Object.assign({}, demo, { name: 'Sender', addr: s.from });
      window.ODShipments.add({ ref: ref, from: s.to, to: s.from, pickup: from, drop: to, isReturn: true, kind: 'Return', weight: s.weight || 12, speed: 'Standard', note: 'Return of ' + s.ref,
        time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) });
      box.close();
      window.ODShipments.tab('returns');
      window.ODShipments.open(ref);
    };
  }
  window.ODSheet = { quote: quote, returns: returns };
})();
