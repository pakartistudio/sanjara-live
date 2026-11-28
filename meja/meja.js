(function () {
  var S = window.SJ, $ = function (id) { return document.getElementById(id); };
  var BASE = 'https://pakartistudio.github.io/sanjara-live/live/?meja=';
  var st = S.load(), sel = st.meja || 0;
  var qr = null;
  function draw() {
    var occ = S.occupied(st), cap = S.capInfo(st), h = '';
    $('cap').textContent = '≈ ' + st.tables + ' dari 15 meja terisi · ' + cap.text;
    for (var n = 1; n <= 15; n++) {
      var b = occ.indexOf(n) > -1;
      h += '<button type="button" data-n="' + n + '" class="' + (b ? 'busy' : '') + '" aria-pressed="' + (n === sel) + '" aria-label="Meja ' + n + ', ' + (b ? 'terisi' : 'kosong') + '">' + n + '<small>' + (b ? 'terisi' : 'kosong') + '</small></button>';
    }
    $('plan').innerHTML = h;
  }
  function show() {
    if (!sel) return;
    var url = BASE + sel;
    $('qr').hidden = false;
    $('qrt').textContent = 'Meja ' + sel;
    $('qrfriend').textContent = 'Teman semeja? Scan ini biar gabung Meja ' + sel;
    $('qrurl').textContent = url;
    $('go').textContent = 'Masuk Live sebagai Meja ' + sel;
    $('go').href = '../live/?meja=' + sel;
    var box = $('qrbox'); box.innerHTML = '';
    if (window.QRCode) { qr = new QRCode(box, { text: url, width: 256, height: 256, colorDark: '#121211', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M }); var im = box.querySelector('img,canvas'); if (im) im.setAttribute('alt', 'Kode QR untuk Meja ' + sel); box.setAttribute('role', 'img'); box.setAttribute('aria-label', 'Kode QR untuk Meja ' + sel); }
    else box.textContent = 'QR belum termuat. Pakai tombol di bawah.';
  }
  $('plan').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    sel = +b.dataset.n; st.meja = sel; S.save(st); draw(); show();
    var f = document.querySelector('#plan [data-n="' + sel + '"]'); if (f) f.focus({ preventScroll: true });
    $('qr').scrollIntoView({ block: 'nearest' });
  });
  draw(); S.notice();
  window.addEventListener('load', show);
})();
