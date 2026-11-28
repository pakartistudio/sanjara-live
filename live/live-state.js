/* Sanjara Live demo: shared example state (localStorage, client-side only; every table and number is made up) */
(function () {
  var BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, '') : 'live/';
  var STORE_NAME = 'sanjaraLiveDemo.v2';
  var CATS = [
    ['outfit', '👗', 'Outfit Paling Niat'],
    ['couple', '💑', 'Couple Goals'],
    ['berisik', '📢', 'Paling Seru'],
    ['sultan', '💸', 'Sultan Malam Ini']
  ];
  /* song catalog for the demo search; h = hue of the cover */
  var SONGS = [
    ['Sial', 'Mahalini', 350], ['Komang', 'Raim Laode', 28], ['Tak Segampang Itu', 'Anggi Marito', 210],
    ['Bertaut', 'Nadin Amizah', 160], ['Hati-Hati di Jalan', 'Tulus', 45], ['Nina', 'Feast', 270],
    ['Ombak Laut', 'Nadin Amizah', 190], ['Sampai Jadi Debu', 'Banda Neira', 120], ['Rumah ke Rumah', 'Hindia', 300],
    ['Lathi', 'Weird Genius', 0], ['Monokrom', 'Tulus', 230], ['Untungnya, Hidup Harus Tetap Berjalan', 'Bernadya', 330],
    ['Kita Usahakan Rumah Itu', 'Sal Priadi', 80], ['Gala Bunga Matahari', 'Sal Priadi', 55], ['Satu Bulan', 'Bernadya', 250],
    ['Sorai', 'Nadin Amizah', 140]
  ];
  function fresh() {
    return {
      tab: 'lagu', joined: false, left: false, adult: false, cat: 'outfit',
      voted: {}, round: 1, crowns: [], fb: null, mood: '', reply: false,
      crush: null, crushSent: false, matched: false, matchSeen: false,
      tables: 9, skip: 1, skipMe: false, pos: 0.38,
      now: { t: 'Sial', a: 'Mahalini', h: 350, by: 'Meja 7' },
      queue: [
        { t: 'Tak Segampang Itu', a: 'Anggi Marito', h: 210, by: 'Meja 7', v: 7, me: false, ded: '' },
        { t: 'Komang', a: 'Raim Laode', h: 28, by: 'Meja 5', v: 4, me: false, ded: 2 },
        { t: 'Bertaut', a: 'Nadin Amizah', h: 160, by: 'Meja 9', v: 2, me: false, ded: '' }
      ],
      cands: [5, 11, 2, 8, 7, 3],
      votes: { outfit: [9, 5, 3, 2, 4, 1], couple: [1, 0, 7, 2, 3, 5], berisik: [3, 1, 6, 0, 8, 2], sultan: [1, 4, 0, 2, 2, 6] }
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(STORE_NAME);
      if (raw) { var s = JSON.parse(raw); if (s && s.cands && s.votes && s.now) return s; }
    } catch (e) {}
    return fresh();
  }
  function save(s) { try { localStorage.setItem(STORE_NAME, JSON.stringify(s)); } catch (e) {} }
  /* ranking per category: tables with votes (+1 for my own vote), top 3 only; tables only, no names */
  function ranking(s, k) {
    var list = s.cands.map(function (m, i) { return { m: m, v: (s.votes[k][i] || 0) + (s.voted[k] === i ? 1 : 0) }; });
    return list.sort(function (a, b) { return b.v - a.v; }).slice(0, 3);
  }
  function capInfo(s) {
    var r = s.tables / 15;
    if (r < 0.4) return { dot: 'sepi', text: 'Masih sepi' };
    if (r < 0.75) return { dot: 'sedang', text: 'Lumayan rame' };
    return { dot: 'rame', text: 'Lagi rame 🔥' };
  }
  window.SJ = {
    CATS: CATS, SONGS: SONGS, fresh: fresh, load: load, save: save, ranking: ranking, capInfo: capInfo,
    ORDER: [3, 7, 9, 5, 11, 2, 8, 12, 1, 14, 6, 10, 4, 13, 15],
    occupied: function (s) { return this.ORDER.slice(0, s.tables); },
    /* "Sanjara membalas" notice on every page: the device id (saved with the feedback) is how the site knows this phone */
    notice: function (hide) {
      if (!this.w) { this.w = 1; var me = this; window.addEventListener('storage', function () { me.notice(); }); }
      var s = this.load(), el = document.getElementById('sj-notice'), show = s.fb && s.reply && !s.replySeen && !hide;
      if (!show) { if (el) el.hidden = true; return; }
      if (!el) {
        el = document.createElement('a'); el.id = 'sj-notice'; el.className = 'sj-notice'; el.setAttribute('role', 'status');
        el.href = BASE + '?tab=masukan'; el.textContent = '🔔 Sanjara membalas masukanmu. Ketuk untuk baca.';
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
