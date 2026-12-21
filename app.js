window.addEventListener('load', function () {
  var svg = document.querySelector('.splash svg');
  var home = document.querySelector('.home');
  var parts = {};
  ['stage', 'streaks', 'textD', 'textR', 'wheel', 'ghost1', 'ghost2', 'spin', 'blur'].forEach(function (id) {
    parts[id] = document.getElementById(id);
  });
  var cancel = null;
  function run() {
    home.classList.remove('show');
    if (cancel) cancel();
    cancel = play(parts, svg, function () { home.classList.add('show'); });
  }
  document.getElementById('replay').addEventListener('click', run);
  run();
});
