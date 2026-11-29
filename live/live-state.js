/* Sanjara Live demo: shared example state (localStorage, client-side only; every table, song and handle is made up) */
(function () {
  var BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, '') : 'live/';
  var STORE_NAME = 'sanjaraLiveDemo.v3';
  /* song catalog for the demo search; h = hue of the cover, d = length in seconds */
  var SONGS = [
    ['Sial', 'Mahalini', 350, 214], ['Komang', 'Raim Laode', 28, 236], ['Tak Segampang Itu', 'Anggi Marito', 210, 198],
    ['Bertaut', 'Nadin Amizah', 300, 288], ['Hati-Hati di Jalan', 'Tulus', 45, 242], ['Nina', 'Feast', 270, 251],
    ['Ombak Laut', 'Nadin Amizah', 20, 262], ['Sampai Jadi Debu', 'Banda Neira', 120, 330], ['Rumah ke Rumah', 'Hindia', 330, 270],
    ['Lathi', 'Weird Genius', 0, 189], ['Monokrom', 'Tulus', 230, 213], ['Untungnya, Hidup Harus Tetap Berjalan', 'Bernadya', 340, 225],
    ['Kita Usahakan Rumah Itu', 'Sal Priadi', 15, 279], ['Gala Bunga Matahari', 'Sal Priadi', 40, 224], ['Satu Bulan', 'Bernadya', 250, 200],
    ['Sorai', 'Nadin Amizah', 315, 247]
  ];
  function fresh() {
    return {
      tab: 'lagu', adult: false, left: false, tables: 9, pos: 81,
      now: { t: 'Sial', a: 'Mahalini', h: 350, d: 214, by: 7 },
      queue: [
        { t: 'Tak Segampang Itu', a: 'Anggi Marito', h: 210, d: 198, by: 7 },
        { t: 'Komang', a: 'Raim Laode', h: 28, d: 236, by: 5 },
        { t: 'Bertaut', a: 'Nadin Amizah', h: 300, d: 288, by: 9 }
      ],
      liked: [], passed: [], matches: [], gone: [],
      fb: null, mood: '', reply: false, replySeen: false
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(STORE_NAME);
      if (raw) { var s = JSON.parse(raw); if (s && s.now && s.queue && s.liked) return s; }
    } catch (e) {}
    return fresh();
  }
  function save(s) { try { localStorage.setItem(STORE_NAME, JSON.stringify(s)); } catch (e) {} }
  function capInfo(s) {
    var r = s.tables / 15;
    if (r < 0.4) return { dot: 'sepi', text: 'Banyak meja kosong, langsung datang!' };
    if (r < 0.75) return { dot: 'sedang', text: 'Lumayan rame, masih ada tempat' };
    return { dot: 'rame', text: 'Lagi rame' };
  }
  window.SJ = {
    SONGS: SONGS, fresh: fresh, load: load, save: save, capInfo: capInfo,
    ORDER: [3, 7, 9, 5, 11, 2, 8, 12, 1, 14, 6, 10, 4, 13, 15],
    LIKES_BACK: [7, 11],
    occupied: function (s) { return this.ORDER.slice(0, s.tables); },
    /* "Sanjara membalas" notice on every page: the device id (saved with the feedback) is how the site knows this phone */
    notice: function (hide) {
      if (!this.w) { this.w = 1; var me = this; window.addEventListener('storage', function () { me.notice(); }); }
      var s = this.load(), el = document.getElementById('sj-notice'), show = s.fb && s.reply && !s.replySeen && !hide;
      if (!show) { if (el) el.hidden = true; return; }
      if (!el) {
        el = document.createElement('a'); el.id = 'sj-notice'; el.className = 'sj-notice'; el.setAttribute('role', 'status');
        el.href = BASE + '?tab=masukan'; el.textContent = 'Sanjara membalas masukanmu. Ketuk untuk baca.';
        document.body.appendChild(el);
      }
      el.hidden = false;
    },
    HOURS: [2, 3, 5, 8, 6, 4, 5, 7, 9, 10, 8, 4],
    HOUR_LABELS: ['18', '', '19', '', '20', '', '21', '', '22', '', '23', ''],
    TOP10: ['Sial · Mahalini', 'Komang · Raim Laode', 'Tak Segampang Itu · Anggi Marito', 'Bertaut · Nadin Amizah', 'Hati-Hati di Jalan · Tulus', 'Nina · Feast', 'Ombak Laut · Nadin Amizah', 'Sampai Jadi Debu · Banda Neira', 'Rumah ke Rumah · Hindia', 'Lathi · Weird Genius'],
    esc: function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  };
})();
