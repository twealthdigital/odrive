// Profile screen
(function () {
  var app = document.getElementById('app'), tabs = document.querySelectorAll('.tabs button'), screen = document.getElementById('meScreen');
  var $ = function (id) { return document.getElementById(id); };
  var user = { name: 'Fortune', phone: '' };
  try { Object.assign(user, JSON.parse(localStorage.getItem('od-user'))); } catch (e) {}
  var box = document.createElement('dialog');
  box.className = 'sheet';
  document.body.appendChild(box);
  function sheet(html) {
    box.innerHTML = html + '<button type="button" class="plain">Close</button>';
    box.querySelector('.plain').onclick = function () { box.close(); };
    box.showModal();
  }
  function fill() {
    var all = window.ODShipments.all(), done = $('ship1').classList.contains('is-done');
    $('meName').textContent = user.name;
    $('mePhone').textContent = user.phone || 'Lagos, Nigeria';
    document.querySelector('.top .name strong').textContent = user.name;
    $('meAll').textContent = all.length;
    $('meDone').textContent = all.filter(function (s) { return s.first && done; }).length;
    $('meReturns').textContent = all.filter(function (s) { return s.isReturn; }).length;
  }
  tabs[4].addEventListener('click', function () {
    app.dataset.tab = 'me';
    app.style.setProperty('--p', 0); app.classList.remove('compact');
    fill(); screen.scrollTop = 0;
  });
  var actions = {
    edit: function () {
      sheet('<h3>Edit profile</h3><form><label>Name<input name="n" required maxlength="30"></label><label>Phone number<input name="p" type="tel" maxlength="16"></label><button>Save changes</button></form>');
      var f = box.querySelector('form');
      f.elements.n.value = user.name; f.elements.p.value = user.phone;
      f.onsubmit = function (e) {
        e.preventDefault();
        user.name = f.elements.n.value.trim() || user.name; user.phone = f.elements.p.value.trim();
        try { localStorage.setItem('od-user', JSON.stringify(user)); } catch (err) {}
        fill(); box.close();
      };
    },
    ships: function () { window.ODShipments.tab('all'); },
    quotes: function () { window.ODShipments.tab('quotes'); },
    returns: function () { window.ODShipments.tab('returns'); },
    address: function () { sheet('<h3>Saved addresses</h3><p><b>Home</b><br>Ikeja, Lagos</p><p><b>Receiver</b><br>Bodija, Ibadan</p>'); },
    help: function () { sheet('<h3>Help and support</h3><p>To follow a package, open Home and tap Track. To send one back, open Returns under Shipments.</p>'); },
    out: function () { location.reload(); }
  };
  screen.addEventListener('click', function (e) {
    var b = e.target.closest('[data-do]');
    if (b) actions[b.dataset.do]();
  });
  fill();
})();
