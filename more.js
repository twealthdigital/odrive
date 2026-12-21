// Track-a-shipment box and the two action buttons under "How it works"
(function () {
  var form = document.getElementById('trackForm'), input = document.getElementById('trackInput'), out = document.getElementById('trackOut');
  var known = ['98258746952515', '9564875']; // the shipment shown in the banner (CTN and shipment ID)
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var id = input.value.replace(/[\s#-]/g, '');
    if (!id) { out.textContent = 'Enter a tracking number to look it up.'; input.focus(); return; }
    if (known.indexOf(id) > -1) {
      out.innerHTML = '<b>In transit</b> · Lagos to Ibadan with Tunde Bello · ' + document.getElementById('eta').textContent + ' to delivery';
    } else {
      out.textContent = 'We could not find a shipment with that number. Check it and try again.';
    }
  });
  [].slice.call(document.querySelectorAll('.acts .act')).forEach(function (b) {
    b.addEventListener('click', function () { b.textContent = 'Opens soon'; });
  });
})();
