/* Sanjara Live demo: shared example state (localStorage, client-side only; every name and number is made up) */
(function () {
  var BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, '') : 'live/';
  var STORE_NAME = 'sanjaraLiveDemo.v1';
  var CATS = [
    ['outfit', '👗', 'Outfit Paling Niat'],
    ['wangi', '🌸', 'Paling Wangi (katanya)'],
    ['couple', '💑', 'Couple Goals'],
    ['berisik', '📢', 'Paling Berisik'],
    ['sultan', '💸', 'Sultan'],
    ['misterius', '🕵️', 'Paling Misterius']
  ];
  function fresh() {
    return {
      tab: 'lagu', joined: false, left: false, adult: false, loc: false, nick: '', ig: '', jmsg: '',
      voted: {}, crush: null, matched: false, round: 1, crowns: [], fb: null, reply: false,
      tables: 9, people: 23, skip: 1, skipMe: false, reqMsg: null,
      queue: [
        { t: 'Tak Segampang Itu', a: 'Anggi Marito', by: 'Meja 7', v: 7, me: false, ded: '' },
        { t: 'Komang', a: 'Raim Laode', by: 'Geng Rapi', v: 4, me: false, ded: 'untuk meja 2 💑' },
        { t: 'Bertaut', a: 'Nadin Amizah', by: 'Meja 9', v: 2, me: false, ded: '' }
      ],
      cands: [
        { n: 'Geng Rapi', ig: '@rapi.squad', m: 5 },
        { n: 'Si Kemeja Putih', ig: '', m: 11 },
        { n: 'Meja Pojok', ig: '@pojok.crew', m: 2 },
        { n: 'Duo Wangi', ig: '@duowangi', m: 8 }
      ],
      votes: { outfit: [9, 5, 3, 2], wangi: [2, 3, 1, 8], couple: [1, 0, 7, 2], berisik: [3, 1, 6, 0], sultan: [1, 4, 0, 2], misterius: [2, 7, 1, 3] }
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(STORE_NAME);
      if (raw) { var s = JSON.parse(raw); if (s && s.cands && s.votes) return s; }
    } catch (e) {}
    return fresh();
  }
  function save(s) { try { localStorage.setItem(STORE_NAME, JSON.stringify(s)); } catch (e) {} }
  /* ranking per category: candidates with votes (+1 for my own vote), top 3 only */
  function ranking(s, k) {
    var me = s.joined && !s.left ? { n: s.nick, ig: s.ig, m: s.meja || 4, me: true } : null;
    var list = s.cands.map(function (c, i) { return { c: c, v: (s.votes[k][i] || 0) + (s.voted[k] === i ? 1 : 0) }; });
    if (me) list.push({ c: me, v: 0 });
    return list.sort(function (a, b) { return b.v - a.v; }).slice(0, 3);
  }
  function capInfo(s) {
    var r = s.tables / 15;
    if (r < 0.4) return { dot: 'sepi', text: 'Banyak meja kosong, langsung datang!' };
    if (r < 0.75) return { dot: 'sedang', text: 'Lumayan rame, masih ada tempat' };
    return { dot: 'rame', text: 'Lagi rame 🔥' };
  }
  window.SJ = {
    CATS: CATS, fresh: fresh, load: load, save: save, ranking: ranking, capInfo: capInfo,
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
