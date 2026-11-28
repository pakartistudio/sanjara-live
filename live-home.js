/* Sanjara Live demo, homepage side: reads the same example state as /live/ (localStorage) */
(function () {
  var S = window.SJ; if (!S) return;
  var $ = function (id) { return document.getElementById(id); };
  function render() {
    var st = S.load(), cap = S.capInfo(st);
    var b = $('capbadge');
    b.className = 'capbadge ' + cap.dot;
    b.querySelector('span').textContent = '≈ ' + st.tables + ' dari 15 meja terisi · ' + cap.text;
    $('lround').textContent = 'Ronde ' + st.round + ' · berubah tiap ada vote';
    $('lboard').innerHTML = S.CATS.map(function (c) {
      var w = S.ranking(st, c[0])[0].c;
      return '<li><span class="cat">' + c[1] + ' ' + S.esc(c[2]) + '<small>' + S.esc(w.n) + (w.ig ? ' · ' + S.esc(w.ig) : '') + '</small></span><span class="tb">Meja ' + w.m + '</span></li>';
    }).join('');
    $('ltop').innerHTML = S.TOP10.map(function (t, i) { return '<li><b>' + (i + 1) + '</b><span>' + S.esc(t) + '</span></li>'; }).join('');
    $('lbars').innerHTML = S.HOURS.map(function (v, i) { return '<div class="' + (i === 3 ? 'now' : '') + '" style="height:' + v * 10 + '%"></div>'; }).join('');
    $('lblab').innerHTML = S.HOUR_LABELS.map(function (x) { return '<span>' + x + '</span>'; }).join('');
  }
  render(); S.notice();
  window.addEventListener('storage', render);
})();
