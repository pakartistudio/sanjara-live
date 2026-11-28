/* Sanjara Live demo: the guest page a table QR opens. Client-side simulation, example data only. */
(function () {
  var S = window.SJ, esc = S.esc;
  var $ = function (id) { return document.getElementById(id); };
  var qs = new URLSearchParams(location.search);
  var st = S.load();
  var m = parseInt(qs.get('meja'), 10);
  st.meja = m >= 1 && m <= 15 ? m : (st.meja || 4);
  var TABS = ['lagu', 'lomba', 'crush', 'masukan'];
  if (TABS.indexOf(qs.get('tab')) > -1) st.tab = qs.get('tab');
  var focusKey = null, dedTo = null;
  var ICON_UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l8 9h-5v7H9v-7H4z"/></svg>';

  function persist() { S.save(st); }
  function buzz(p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }
  function toast(t) {
    var e = $('toast'); e.hidden = true; void e.offsetWidth; e.textContent = t; e.hidden = false;
    clearTimeout(toast.k); toast.k = setTimeout(function () { e.hidden = true; }, 2800);
  }
  function note(type, text) { return '<p class="note ' + type + '" role="status">' + esc(text) + '</p>'; }
  function cover(h, s) { return '<span class="cover" style="--h:' + h + (s ? ';--s:' + s + 'px' : '') + '" aria-hidden="true">♪</span>'; }
  function others() { return S.occupied(st).filter(function (n) { return n !== st.meja; }).sort(function (a, b) { return a - b; }); }

  /* ---------- Lagu ---------- */
  function lagu() {
    var q = st.queue.slice().sort(function (a, b) { return b.v - a.v; });
    var sec = Math.round(st.pos * 214);
    return '<button type="button" class="search" data-k="open" data-open><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>Mau dengar lagu apa?</button>' +
      '<section class="np" style="--h:' + st.now.h + '" aria-label="Sedang diputar"><p class="label">Sedang diputar</p>' +
      '<div class="np-main">' + cover(st.now.h) + '<div><h3>' + esc(st.now.t) + '</h3><p class="a">' + esc(st.now.a) + '</p><p class="by">dari ' + esc(st.now.by) + '</p></div></div>' +
      '<div class="prog" aria-hidden="true"><i style="--p:' + st.pos + '"></i></div>' +
      '<div class="times" aria-hidden="true"><span>' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') + '</span><span>3:34</span></div>' +
      '<button type="button" class="skipbtn" data-k="skip" data-skip aria-pressed="' + st.skipMe + '">⏭ Skip · ' + st.skip + '/3 meja</button></section>' +
      '<p class="label">Berikutnya</p><ul class="list">' +
      q.map(function (s) {
        return '<li>' + cover(s.h) + '<div class="t"><b>' + esc(s.t) + '</b><span>' + esc(s.a) +
          (s.ded ? ' · <em>untuk Meja ' + esc(s.ded) + ' 💌</em>' : '') + '</span></div>' +
          '<button type="button" class="up" data-k="up' + esc(s.t) + '" data-up="' + esc(s.t) + '" aria-pressed="' + s.me + '" aria-label="Naikkan ' + esc(s.t) + ', ' + s.v + ' vote">' + ICON_UP + s.v + '</button></li>';
      }).join('') + '</ul><p class="muted small">Vote terbanyak main duluan.</p>';
  }

  /* ---------- Lomba ---------- */
  function lomba() {
    if (st.left) return '<div class="card hero"><p class="big" aria-hidden="true">👋</p><h2 class="t" style="margin-top:12px">Sampai jumpa!</h2><p class="sub">Kamu sudah di luar cafe, jadi keluar dari lomba. Datang lagi untuk ronde baru.</p></div>';
    if (!st.joined) {
      return '<div class="card hero"><p class="big" aria-hidden="true">👑</p><h2 class="t" style="margin-top:12px">Lomba malam ini</h2>' +
        '<p class="sub">Vote meja favoritmu tiap ronde. Mejamu juga bisa menang.</p>' +
        '<label class="ck" style="justify-content:center"><input type="checkbox" id="j-adult"' + (st.adult ? ' checked' : '') + '> Saya 18 tahun ke atas</label>' +
        '<button type="button" class="btn" data-k="join" data-join>Ikut lomba</button>' + (st.jmsg ? note('no', st.jmsg) : '') +
        '<p class="muted small">Lokasi dicek sekali untuk memastikan kamu di cafe.</p></div>';
    }
    var cat = S.CATS.filter(function (c) { return c[0] === st.cat; })[0] || S.CATS[0];
    var top = S.ranking(st, cat[0]);
    var out = st.crowns.map(function (c) { return '<p class="crown"><span aria-hidden="true">👑</span>' + esc(c) + '</p>'; }).join('');
    out += '<h2 class="t" style="margin-top:6px">Ronde ' + st.round + '</h2><p class="sub">Selesai 20:27 · ' + st.cands.length + ' meja ikut</p>' +
      '<div class="cats" role="group" aria-label="Kategori">' + S.CATS.map(function (c) {
        return '<button type="button" data-k="cat' + c[0] + '" data-cat="' + c[0] + '" aria-pressed="' + (c[0] === cat[0]) + '">' + c[1] + ' ' + esc(c[2]) + '</button>';
      }).join('') + '</div>' +
      '<div class="podium" aria-label="Tiga teratas ' + esc(cat[2]) + '">' + [1, 0, 2].map(function (i) {
        var x = top[i]; if (!x) return '<div></div>';
        return '<div class="p' + (i + 1) + (x.m === st.meja ? ' me' : '') + '"><span class="r" aria-hidden="true">' + ['🥇', '🥈', '🥉'][i] + '</span><b>Meja ' + x.m + '</b><small>' + x.v + ' vote</small></div>';
      }).join('') + '</div>' +
      '<p class="label">Vote ' + esc(cat[2]) + '</p><div class="grid">' +
      st.cands.map(function (n, i) {
        var on = st.voted[cat[0]] === i;
        return '<button type="button" data-k="v' + cat[0] + i + '" data-vote="' + cat[0] + ':' + i + '" aria-pressed="' + on + '">Meja ' + n + '<small>' + (on ? 'pilihanmu' : 'vote') + '</small></button>';
      }).join('') + '</div><p class="muted small">Hanya 3 teratas yang tampil. Tidak ada daftar "terburuk".</p>';
    return out;
  }

  /* ---------- Crush ---------- */
  function crush() {
    if (st.matched) {
      return '<div class="matched"><h3>It\'s a match!</h3><p style="margin-top:10px">Kamu dan <b>Meja ' + st.crush + '</b> saling naksir.</p>' +
        '<button type="button" class="btn light" data-k="msong" data-msong>🎵 Kirim lagu untuk Meja ' + st.crush + '</button></div>' +
        '<p class="muted small" style="text-align:center">Sisanya terserah kamu. Mungkin mampir bilang halo? 😉</p>';
    }
    if (st.crushSent) {
      return '<div class="card wait"><p class="big" aria-hidden="true">🤫</p><h2 class="t" style="margin-top:10px">Rahasiamu aman</h2>' +
        '<p class="sub">Kamu pilih <b>Meja ' + st.crush + '</b>. Kalau mereka juga pilih kamu, langsung ketahuan di sini.</p>' +
        '<button type="button" class="btn ghost" data-k="uncrush" data-uncrush>Batalkan</button></div>';
    }
    var list = others();
    return '<div class="crush-hero"><div class="heart" aria-hidden="true">💘</div><h2 class="t">Ada yang kamu taksir?</h2>' +
      '<p class="sub">Pilih mejanya. Mereka tidak akan tahu, kecuali mereka juga pilih kamu.</p></div>' +
      '<p class="label">Pilih meja</p><div class="grid">' + list.map(function (n) {
        return '<button type="button" data-k="c' + n + '" data-crush="' + n + '" aria-pressed="' + (st.crush === n) + '">Meja ' + n + '</button>';
      }).join('') + '</div>' +
      (st.adult ? '' : '<label class="ck"><input type="checkbox" id="c-adult"> Saya 18 tahun ke atas</label>') +
      '<button type="button" class="btn" data-k="send" data-send' + (st.crush ? '' : ' disabled') + '>' + (st.crush ? 'Kirim diam-diam ke Meja ' + st.crush : 'Pilih meja dulu') + '</button>' +
      (st.cmsg ? note('no', st.cmsg) : '');
  }

  /* ---------- Masukan ---------- */
  function masukan() {
    if (st.fb) {
      var out = '<h2 class="t">Masukanmu</h2><p class="sub">Langsung ke pemilik, tidak tampil publik.</p><div class="chat">' +
        '<p class="bub me">' + (st.mood ? st.mood + ' ' : '') + esc(st.fb) + '</p>' +
        (st.reply ? '<p class="bub them"><b>Sanjara</b>Makasih kak! Maaf sambalnya kurang pedas. Next visit kita kasih sambal extra, tunjukkan pesan ini ya 🙏</p>'
          : '<p class="bub them typing" aria-label="Menunggu balasan"><i></i><i></i><i></i></p>') + '</div>';
      if (st.reply) out += '<div class="card" style="margin-top:22px;text-align:center"><p>Sudah beres? Bantu kami dengan review ⭐</p><button type="button" class="btn" data-k="g" data-google>⭐ Review di Google</button></div>';
      else out += '<p class="muted small">Kamu dapat pemberitahuan di halaman mana pun begitu pemilik membalas.</p>';
      return out;
    }
    var moods = [['😋', 'Enak'], ['😐', 'Biasa'], ['😞', 'Kurang']];
    return '<h2 class="t">Gimana makanannya?</h2><p class="sub">Langsung ke pemilik, tidak tampil publik.</p>' +
      '<div class="moods" role="group" aria-label="Penilaian">' + moods.map(function (x) {
        return '<button type="button" data-k="m' + x[1] + '" data-mood="' + x[0] + '" aria-pressed="' + (st.mood === x[0]) + '"><span aria-hidden="true">' + x[0] + '</span>' + x[1] + '</button>';
      }).join('') + '</div>' +
      '<label class="sr" for="fb">Ceritain sedikit</label><textarea id="fb" placeholder="Ceritain sedikit (opsional)">' + esc(st.draft || '') + '</textarea>' +
      '<details class="wa"><summary>+ Mau dibalas lewat WhatsApp?</summary>' +
      '<label class="sr" for="fbwa">Nomor WhatsApp</label><input class="in" type="tel" id="fbwa" inputmode="tel" autocomplete="tel" placeholder="Nomor WhatsApp">' +
      '<label class="ck"><input type="checkbox" id="fbok"> Nomor ini hanya dipakai untuk membalas masukan ini</label></details>' +
      '<button type="button" class="btn" data-k="fb" data-fb>Kirim ke pemilik</button>' + (st.fmsg ? note('no', st.fmsg) : '');
  }

  function render() {
    var cap = S.capInfo(st);
    $('who').textContent = 'Meja ' + st.meja;
    $('info-m').textContent = st.meja;
    $('cap').textContent = cap.text + ' · ' + st.tables + '/15 meja';
    var p = $('panel');
    p.innerHTML = { lagu: lagu, lomba: lomba, crush: crush, masukan: masukan }[st.tab]();
    p.setAttribute('aria-labelledby', 't-' + st.tab);
    TABS.forEach(function (t) { var b = $('t-' + t), on = t === st.tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    if (focusKey) { var f = p.querySelector('[data-k="' + CSS.escape(focusKey) + '"]'); if (f) f.focus({ preventScroll: true }); focusKey = null; }
    if (st.tab === 'masukan' && st.fb && st.reply) st.replySeen = true;
    $('fbbadge').hidden = !(st.fb && st.reply && !st.replySeen);
    persist(); S.notice(st.replySeen);
  }

  function setTab(t, focus) {
    if (t !== st.tab) { st.tab = t; render(); var p = $('panel'); p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; window.scrollTo(0, 0); }
    if (focus) $('t-' + t).focus();
  }
  $('tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setTab(b.dataset.t); });
  $('tabs').addEventListener('keydown', function (e) {
    var i = TABS.indexOf(st.tab), n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? 3 : null;
    if (n === null) return;
    e.preventDefault(); setTab(TABS[(n + 4) % 4], true);
  });

  /* ---------- song search sheet ---------- */
  var BAD_SONG = /podcast|episode|ep\.? ?\d|10 ?jam|\d+ ?(hours?|jam)|full album|\bmix\b|nonstop|kentut|fart/i;
  var BAD_WORD = /anjing|bangsat|kontol|babi|tai\b/i;
  function tooLong(v) { var x = /(\d+)\s*(menit|min)\b/i.exec(v); return !!x && +x[1] > 7; }
  function results() {
    var v = $('q').value.trim(), lv = v.toLowerCase(), rows = [];
    if (/^https?:\/\//i.test(v)) rows = [['Lagu dari link YouTube', 'dicek otomatis', 200]];
    else {
      rows = S.SONGS.filter(function (s) { return !lv || (s[0] + ' ' + s[1]).toLowerCase().indexOf(lv) > -1; }).slice(0, lv ? 8 : 6);
      if (lv && !rows.length) rows = [[v, 'request bebas', 20]];
    }
    $('res-h').textContent = v ? 'Hasil' : 'Populer di Sanjara';
    $('results').innerHTML = rows.map(function (s, i) {
      var inQ = st.queue.some(function (x) { return x.t === s[0]; }) || st.now.t === s[0];
      return '<li>' + cover(s[2]) + '<div class="t"><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div>' +
        (inQ ? '<span class="muted" style="font-size:14px">di antrian</span>' :
          '<button type="button" class="add" data-add="' + i + '" aria-label="Tambah ' + esc(s[0]) + '">+</button>') + '</li>';
    }).join('');
    results.rows = rows;
  }
  function openSearch(ded) {
    dedTo = ded || null;
    $('search-ded').hidden = !dedTo; $('search-ded').textContent = dedTo ? '💌 Untuk Meja ' + dedTo : '';
    $('q').value = ''; results(); $('search').showModal();
  }
  $('q').addEventListener('input', results);
  $('results').addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (!b) return;
    var s = results.rows[+b.dataset.add], v = $('q').value;
    if (BAD_WORD.test(s[0])) { toast('❌ Ditolak: ada kata yang diblokir'); return; }
    if (BAD_SONG.test(s[0]) || tooLong(v)) { toast('❌ Ditolak: bukan lagu, atau lebih dari 7 menit'); return; }
    st.queue.push({ t: s[0], a: s[1], h: s[2], by: 'Meja ' + st.meja, v: 1, me: true, ded: dedTo || '' });
    buzz(15); $('search').close(); st.tab = 'lagu'; render();
    toast(dedTo ? '💌 Lagu untuk Meja ' + dedTo + ' masuk antrian' : '✅ Masuk antrian');
  });

  /* ---------- panel actions ---------- */
  $('panel').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    var d = b.dataset; focusKey = d.k || null;
    if ('open' in d) { openSearch(); return; }
    if ('msong' in d) { openSearch(st.crush); return; }
    if ('skip' in d) {
      st.skipMe = !st.skipMe; st.skip += st.skipMe ? 1 : -1; buzz(10);
      if (st.skip >= 3) { nextSong(); toast('⏭ 3 meja vote skip, lagu dilewati'); }
    } else if (d.up) {
      var s = st.queue.filter(function (x) { return x.t === d.up; })[0]; s.me = !s.me; s.v += s.me ? 1 : -1; buzz(10);
    } else if ('join' in d) {
      st.adult = $('j-adult').checked;
      st.jmsg = st.adult ? '' : 'Centang dulu kalau kamu 18 tahun ke atas.';
      if (!st.jmsg) { st.joined = true; buzz(20); toast('📍 Kamu di Sanjara. Selamat datang di lomba 👑'); focusKey = null; }
    } else if (d.cat) {
      st.cat = d.cat;
    } else if (d.vote) {
      var p = d.vote.split(':'); st.voted[p[0]] = st.voted[p[0]] === +p[1] ? undefined : +p[1]; buzz(10);
    } else if (d.crush) {
      st.crush = st.crush === +d.crush ? null : +d.crush; st.cmsg = ''; focusKey = 'c' + d.crush;
    } else if ('send' in d) {
      var ad = $('c-adult'); if (ad) st.adult = ad.checked;
      if (!st.adult) st.cmsg = 'Centang dulu kalau kamu 18 tahun ke atas.';
      else { st.crushSent = true; st.cmsg = ''; buzz(20); toast('🤫 Terkirim diam-diam'); focusKey = null; }
    } else if ('uncrush' in d) {
      st.crushSent = false; st.crush = null; focusKey = null;
    } else if (d.mood) {
      st.draft = $('fb').value; st.mood = st.mood === d.mood ? '' : d.mood;
    } else if ('fb' in d) {
      var t = $('fb').value.trim(), wa = $('fbwa').value.trim();
      st.draft = t;
      if (!t && !st.mood) st.fmsg = 'Pilih salah satu wajah atau tulis sedikit dulu.';
      else if (wa && !$('fbok').checked) st.fmsg = 'Centang persetujuan kalau mau dibalas lewat WhatsApp.';
      else { st.fb = t || 'Makanannya ' + { '😋': 'enak!', '😐': 'biasa.', '😞': 'kurang.' }[st.mood]; st.fmsg = ''; st.draft = ''; st.dev = st.dev || ('d' + Math.random().toString(36).slice(2, 10)); st.reply = false; st.replySeen = false; buzz(20); toast('💌 Terkirim ke pemilik'); focusKey = null; }
    } else if ('google' in d) {
      toast('Demo: versi asli membuka halaman review Google Sanjara.');
    }
    render();
  });

  function nextSong() {
    var q = st.queue.sort(function (a, b) { return b.v - a.v; }), n = q.shift();
    if (n) st.now = { t: n.t, a: n.a, h: n.h, by: n.by };
    st.skip = 0; st.skipMe = false; st.pos = 0;
  }

  /* ---------- It's a match ---------- */
  function showMatch() {
    $('m-me').textContent = st.meja; $('m-you').textContent = st.crush;
    $('match-p').textContent = 'Kamu dan Meja ' + st.crush + ' saling naksir 😳';
    $('m-song').textContent = '🎵 Kirim lagu untuk Meja ' + st.crush;
    var h = document.querySelector('.hearts'); h.innerHTML = '';
    for (var i = 0; i < 26; i++) {
      var x = document.createElement('i');
      x.textContent = ['♥', '💘', '♥', '✨'][i % 4];
      x.style.left = Math.random() * 100 + '%'; x.style.fontSize = 16 + Math.random() * 30 + 'px';
      x.style.animationDuration = 3 + Math.random() * 3 + 's'; x.style.animationDelay = Math.random() * 2 + 's';
      x.style.setProperty('--rot', (Math.random() * 80 - 40) + 'deg');
      h.appendChild(x);
    }
    $('match').showModal(); buzz([40, 60, 40, 60, 120]);
    st.matchSeen = true; persist();
  }
  $('m-song').addEventListener('click', function () { $('match').close(); st.tab = 'crush'; render(); openSearch(st.crush); });

  /* ---------- sheets ---------- */
  $('who').addEventListener('click', function () { $('info').showModal(); });
  document.querySelectorAll('dialog').forEach(function (dl) {
    dl.addEventListener('click', function (e) { if (e.target === dl && dl.classList.contains('sheet')) dl.close(); if (e.target.closest('[data-close]')) dl.close(); });
  });
  $('copy').addEventListener('click', function () {
    var done = function () { toast('📋 Sandi Wi-Fi disalin'); };
    if (navigator.clipboard) navigator.clipboard.writeText('ayamsanjara24').then(done, done); else done();
  });

  /* ---------- demo simulation ---------- */
  function leader(k) { var v = st.votes[k]; return st.cands[v.indexOf(Math.max.apply(null, v))]; }
  var SIM = {
    crush: function () {
      if (!st.crush) st.crush = others()[0];
      st.adult = true; st.crushSent = true; st.matched = true; st.tab = 'crush';
      $('info').close(); render(); showMatch(); return true;
    },
    reply: function () { if (!st.fb) { st.fb = 'Ayamnya enak, tapi sambalnya kurang pedas.'; st.mood = '😐'; } st.reply = true; st.replySeen = false; st.tab = 'lagu'; toast('🔔 Sanjara membalas masukanmu'); },
    round: function () {
      st.crowns = S.CATS.slice(0, 2).map(function (c) { return 'Meja ' + leader(c[0]) + ' juara ' + c[2] + ' ronde ' + st.round; });
      st.round++; st.voted = {}; st.joined = true; st.adult = true;
      Object.keys(st.votes).forEach(function (k) { st.votes[k] = st.votes[k].map(function () { return Math.floor(Math.random() * 9); }); });
      st.cands[1] = 12; st.tab = 'lomba'; toast('⏩ Ronde baru. Meja baru masuk, yang pulang keluar.');
    },
    busy: function () { st.tables = Math.min(15, st.tables + 3); toast('👥 3 meja baru scan QR'); },
    leave: function () { st.left = true; st.tables = Math.max(1, st.tables - 1); st.tab = 'lomba'; toast('📍 Kamu di luar cafe, keluar dari lomba'); },
    reset: function () { var mj = st.meja; st = S.fresh(); st.meja = mj; toast('Demo dimulai ulang'); }
  };
  $('sim').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    focusKey = null; if (SIM[b.dataset.sim]()) return; $('info').close(); render(); window.scrollTo(0, 0);
  });

  /* song progress ticks along so it feels alive */
  setInterval(function () {
    st.pos += 1 / 214;
    if (st.pos >= 1) { nextSong(); if (st.tab === 'lagu') render(); return; }
    var bar = document.querySelector('.prog i'); if (bar) bar.style.setProperty('--p', st.pos);
    var t = document.querySelector('.times span'); if (t) { var s = Math.round(st.pos * 214); t.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  }, 1000);

  window.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('sanjaraLiveDemo') === 0) { var m2 = st.meja, tb = st.tab; st = S.load(); st.meja = m2; st.tab = tb; render(); } });
  render();
  if (st.matched && !st.matchSeen) showMatch();
})();
