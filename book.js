// Send a package: pickup and drop-off, package, review
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var form = $('bForm'), sets = [].slice.call(form.querySelectorAll('fieldset'));
  var steps = [[0, 1], [2, 3], [4]], names = ['Addresses', 'Package', 'Review'], n = 0;

  function show() {
    sets.forEach(function (s, i) { s.hidden = steps[n].indexOf(i) < 0; });
    $('bStep').textContent = 'Step ' + (n + 1) + ' of 3: ' + names[n];
    $('bBack').hidden = n === 0;
    $('bNext').textContent = n === 2 ? 'Confirm booking' : 'Continue';
    $('bookScreen').scrollTop = 0;
  }
  function review() {
    var d = new FormData(form), list = $('bSum');
    list.textContent = '';
    [['Pickup', d.get('from') + ' (' + d.get('sname') + ', ' + d.get('sphone') + ')'],
     ['Drop-off', d.get('to') + ' (' + d.get('rname') + ', ' + d.get('rphone') + ')'],
     ['Package', d.get('kind') + ', ' + d.get('weight') + ' kg'],
     ['Speed', d.get('speed')],
     ['Note', d.get('note') || 'None']].forEach(function (row) {
      var t = document.createElement('dt'), v = document.createElement('dd');
      t.textContent = row[0]; v.textContent = row[1]; list.append(t, v);
    });
  }
  // only the fields on the current step are checked
  form.noValidate = true;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = steps[n].map(function (i) { return sets[i].querySelector('input:invalid'); }).filter(Boolean)[0];
    if (bad) { bad.reportValidity(); return; }
    if (n < 2) { n++; if (n === 2) review(); show(); return; }
    $('bRef').textContent = 'OD-' + Math.floor(100000 + Math.random() * 900000);
    form.hidden = $('bStep').hidden = true; $('bDone').hidden = false;
  });
  $('bBack').addEventListener('click', function () { n--; show(); });
  $('bNew').addEventListener('click', function () {
    form.reset(); n = 0; form.hidden = $('bStep').hidden = false; $('bDone').hidden = true; show();
  });
  show();
})();
