/* Sanjara Live demo: the guest page a table QR opens. Client-side simulation, example data only. */
(function () {
  var S = window.SJ, esc = S.esc;
  var $ = function (id) { return document.getElementById(id); };
  var st = S.load();
  var m = parseInt(new URLSearchParams(location.search).get('meja'), 10);
  st.meja = m >= 1 && m <= 15 ? m : (st.meja || 4);
  var TABS = ['lagu', 'lomba', 'masukan'];
  if (new URLSearchParams(location.search).get('tab') === 'masukan') st.tab = 'masukan';
  var focusKey = null;

  function persist() { S.save(st); }
  function toast(t) {
    var e = $('toast'); e.textContent = t; e.hidden = false;
    clearTimeout(toast.k); toast.k = setTimeout(function () { e.hidden = true; }, 3400);
  }
  function msg(type, text) { return '<div class="msg ' + type + '" role="status">' + esc(text) + '</div>'; }
  function tableName(c) { return 'Meja ' + c.m; }

  /* ---------- Lagu ---------- */
  function lagu() {
    var q = st.queue.slice().sort(function (a, b) { return b.v - a.v; });
    return '<div class="np"><div class="art" aria-hidden="true">♪</div><div><small>Sedang diputar</small><b>Sial · Mahalini</b><small>request Geng Rapi 🔥</small></div></div>' +
      '<div class="row" style="margin-top:8px"><div class="t">Skip lagu ini?<small>' + st.skip + ' dari 3 meja vote skip</small></div>' +
      '<button type="button" class="vb' + (st.skipMe ? ' on' : '') + '" data-k="skip" data-skip aria-pressed="' + st.skipMe + '">Skip</button></div>' +
      '<h2 class="h">Berikutnya</h2>' +
      q.map(function (s, i) {
        return '<div class="row"><div class="t"><b>' + esc(s.t) + '</b> · ' + esc(s.a) + '<small>' + esc(s.by) + (s.ded ? ' · ' + esc(s.ded) : '') + '</small></div>' +
          '<button type="button" class="vb' + (s.me ? ' on' : '') + '" data-k="up' + i + '" data-up="' + esc(s.t) + '" aria-pressed="' + s.me + '" aria-label="Vote naik ' + esc(s.t) + ', sekarang ' + s.v + '">▲ ' + s.v + '</button></div>';
      }).join('') +
      '<h2 class="h">Request lagu</h2>' +
      '<label class="sr" for="rq">Judul lagu atau link YouTube</label><input type="text" id="rq" autocomplete="off" placeholder="Paste link YouTube atau judul lagu">' +
      '<label class="sr" for="rd">Dedikasi</label><input type="text" id="rd" autocomplete="off" placeholder="Dedikasi (opsional): untuk meja…">' +
      '<button type="button" class="btn" data-k="req" data-req>Kirim request</button>' +
      (st.reqMsg ? msg(st.reqMsg[0], st.reqMsg[1]) : '') +
      '<p class="muted" style="margin-top:10px">Hanya lagu, maksimal 7 menit. Podcast, mix panjang, dan kata kasar ditolak otomatis.</p>';
  }

  /* ---------- Lomba ---------- */
  function lomba() {
    if (st.left) return msg('no', 'Kamu sudah tidak di cafe, jadi keluar dari lomba. Datang lagi untuk ikut ronde baru 😉');
    if (!st.joined) {
      return '<h2 class="h">👑 Lomba malam ini</h2><p>Mau ikut vote? Kamu juga jadi kandidat. Adil kan.</p>' +
        '<label class="ck"><input type="checkbox" id="j-adult"' + (st.adult ? ' checked' : '') + '> Saya berusia 18 tahun ke atas</label>' +
        '<button type="button" class="btn alt" data-k="loc" data-loc>' + (st.loc ? '✅ Lokasi: kamu di Sanjara' : '📍 Izinkan lokasi') + '</button>' +
        '<p class="muted" style="margin-top:6px">Lokasi hanya dicek sekali, untuk memastikan kamu di cafe. (Simulasi)</p>' +
        '<label class="sr" for="j-nick">Nickname</label><input type="text" id="j-nick" autocomplete="off" placeholder="Nickname, mis. Geng Santuy" value="' + esc(st.nick) + '">' +
        '<label class="sr" for="j-ig">Instagram</label><input type="text" id="j-ig" autocomplete="off" placeholder="IG (opsional) @…" value="' + esc(st.ig) + '">' +
        '<button type="button" class="btn" data-k="join" data-join>Ikut lomba 👑</button>' + (st.jmsg ? msg('no', st.jmsg) : '');
    }
    var cands = st.cands.length + 1;
    var out = st.crowns.map(function (c) { return '<div class="crown">👑 ' + esc(c) + '</div>'; }).join('');
    out += '<h2 class="h">Ronde ' + st.round + ' <small>berakhir 20:27 · ' + cands + ' kandidat</small></h2>' +
      '<p class="muted" style="margin-bottom:10px">Yang tampil hanya 3 teratas. Tidak ada daftar "terburuk".</p>';
    S.CATS.forEach(function (c) {
      var k = c[0], top = S.ranking(st, k);
      out += '<section class="cat" aria-label="' + esc(c[2]) + '"><h3>' + c[1] + ' ' + esc(c[2]) + '</h3>' +
        top.map(function (x, r) {
          return '<div class="row"><div class="t"><b>' + (r + 1) + '. Meja ' + x.c.m + (x.c.me ? ' (kamu)' : '') + '</b><small>' + esc(x.c.n) + (x.c.ig ? ' · ' + esc(x.c.ig) : '') + '</small></div></div>';
        }).join('') +
        '<p class="muted">Vote untuk:</p><div class="picks">' +
        st.cands.map(function (cd, i) {
          return '<button type="button" class="vb' + (st.voted[k] === i ? ' on' : '') + '" data-k="v' + k + i + '" data-vote="' + k + ':' + i + '" aria-pressed="' + (st.voted[k] === i) + '" aria-label="Vote Meja ' + cd.m + ' untuk ' + esc(c[2]) + '">Meja ' + cd.m + '</button>';
        }).join('') + '</div></section>';
    });
    out += '<section class="cat" aria-label="Secret Crush"><h3>💘 Secret Crush</h3>';
    if (st.matched) {
      var cd = st.cands[st.crush];
      out += '<div class="crown">💘 Kamu dan Meja ' + cd.m + ' (' + esc(cd.n) + (cd.ig ? ' ' + esc(cd.ig) : '') + ') saling naksir. Lanjut di DM 😉</div>';
    } else {
      out += '<p class="muted" style="margin-bottom:8px">Pilih satu. Tidak ada yang tahu, kecuali dia juga pilih kamu.</p><div class="picks">' +
        st.cands.map(function (cd, i) {
          return '<button type="button" class="vb' + (st.crush === i ? ' on' : '') + '" data-k="c' + i + '" data-crush="' + i + '" aria-pressed="' + (st.crush === i) + '">Meja ' + cd.m + ' · ' + esc(cd.n) + '</button>';
        }).join('') + '</div>';
    }
    return out + '</section>';
  }

  /* ---------- Masukan ---------- */
  function masukan() {
    var g = '<p class="muted" style="margin-top:12px">Sudah beres? Bantu kami dengan review di Google ⭐</p><button type="button" class="btn alt" data-k="g" data-google>⭐ Review di Google</button>';
    if (st.fb) {
      return (st.reply ? '<div class="crown">🔔 Sanjara membalas pesanmu</div>' : '') +
        '<section class="cat"><h3>Masukanmu</h3><p>' + esc(st.fb) + '</p>' +
        (st.reply ? '<div class="msg ok"><b>Sanjara:</b> Makasih kak, maaf sambalnya kurang pedas. Next visit kita kasih sambal extra, tunjukkan pesan ini ya 🙏</div>'
          : '<p class="muted" style="margin-top:8px">Menunggu balasan… HP ini diingat, jadi kamu dapat pemberitahuan di halaman mana pun. Cadangan kalau data browser berubah: link kasus <b>sanjara/m/7Q2K</b> (contoh) atau balasan lewat WhatsApp kalau kamu isi nomornya.</p>') + '</section>' + (st.reply ? g : '');
    }
    return '<h2 class="h">💌 Kasih masukan</h2><p>Langsung ke pemilik, tidak tampil publik.</p>' +
      '<label class="sr" for="fb">Masukanmu</label><textarea id="fb" placeholder="Ceritain aja, enak atau kurang apa"></textarea>' +
      '<label class="sr" for="fbwa">WhatsApp</label><input type="text" id="fbwa" inputmode="tel" autocomplete="off" placeholder="WhatsApp (opsional, untuk balasan)">' +
      '<label class="ck"><input type="checkbox" id="fbok"> Saya setuju nomor ini dipakai untuk membalas masukan</label>' +
      '<button type="button" class="btn" data-k="fb" data-fb>Kirim</button>' + (st.fmsg ? msg('no', st.fmsg) : '') +
      '<p class="muted" style="margin-top:10px">Setelah pemilik membalas, kamu bisa review di Google (untuk semua masukan, tanpa dipilih-pilih).</p>';
  }

  function render() {
    var cap = S.capInfo(st);
    $('cap').textContent = '≈ ' + st.tables + ' dari 15 meja terisi · ' + cap.text;
    $('who').textContent = 'Meja ' + st.meja + (st.joined && !st.left ? ' · ' + st.nick : '');
    $('panel').innerHTML = { lagu: lagu, lomba: lomba, masukan: masukan }[st.tab]();
    $('panel').setAttribute('aria-labelledby', 't-' + st.tab);
    TABS.forEach(function (t) {
      var b = $('t-' + t), on = t === st.tab;
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    });
    if (focusKey) { var f = document.querySelector('[data-k="' + focusKey + '"]'); if (f) f.focus({ preventScroll: true }); focusKey = null; }
    if (st.tab === 'masukan' && st.fb && st.reply) st.replySeen = true;
    persist(); S.notice(st.replySeen);
  }

  function setTab(t, focus) { st.tab = t; render(); if (focus) $('t-' + t).focus(); }

  $('tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setTab(b.dataset.t); });
  $('tabs').addEventListener('keydown', function (e) {
    var i = TABS.indexOf(st.tab), n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : null;
    if (n === null) return;
    e.preventDefault(); setTab(TABS[(n + 3) % 3], true);
  });

  var BAD_SONG = /podcast|episode|ep\.? ?\d|10 ?jam|\d+ ?(hours?|jam)|full album|\bmix\b|nonstop|kentut|fart/i;
  var BAD_WORD = /anjing|bangsat|kontol|babi|tai\b/i;
  function tooLong(v) { var x = /(\d+)\s*(menit|min)\b/i.exec(v); return !!x && +x[1] > 7; }

  $('panel').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var d = b.dataset; focusKey = d.k || null;
    if ('skip' in d) {
      st.skipMe = !st.skipMe; st.skip += st.skipMe ? 1 : -1;
      if (st.skip >= 3) { toast('⏭️ 3 meja vote skip, lagu dilewati'); st.skip = 0; st.skipMe = false; }
    } else if (d.up) {
      var s = st.queue.filter(function (x) { return x.t === d.up; })[0]; s.me = !s.me; s.v += s.me ? 1 : -1;
    } else if ('req' in d) {
      var v = $('rq').value.trim(), dd = $('rd').value.trim();
      if (!v) st.reqMsg = ['no', 'Tulis judul atau paste link dulu.'];
      else if (BAD_WORD.test(v + ' ' + dd)) st.reqMsg = ['no', '❌ Ditolak: ada kata yang diblokir.'];
      else if (BAD_SONG.test(v) || tooLong(v)) st.reqMsg = ['no', '❌ Ditolak otomatis: bukan lagu, atau lebih dari 7 menit.'];
      else {
        st.queue.push({ t: /^https?:\/\//i.test(v) ? 'Lagu dari link YouTube' : v, a: 'dicek otomatis ✅', by: 'Meja ' + st.meja, v: 1, me: true, ded: dd });
        st.reqMsg = ['ok', '✅ Masuk antrian. Vote terbanyak main duluan.'];
      }
    } else if ('loc' in d) {
      st.adult = $('j-adult').checked; st.nick = $('j-nick').value; st.ig = $('j-ig').value; st.loc = true;
    } else if ('join' in d) {
      st.adult = $('j-adult').checked; st.nick = $('j-nick').value.trim(); st.ig = $('j-ig').value.trim();
      st.jmsg = !st.adult ? 'Harus 18+ untuk ikut.' : !st.loc ? 'Izinkan lokasi dulu, kamu harus di cafe.' : !st.nick ? 'Isi nickname dulu.' : '';
      if (!st.jmsg) { st.joined = true; st.people++; toast('👑 Kamu ikut lomba ronde ' + st.round); focusKey = null; }
    } else if (d.vote) {
      var p = d.vote.split(':'); st.voted[p[0]] = st.voted[p[0]] === +p[1] ? undefined : +p[1];
    } else if (d.crush !== undefined) {
      st.crush = st.crush === +d.crush ? null : +d.crush;
    } else if ('fb' in d) {
      var t = $('fb').value.trim(), wa = $('fbwa').value.trim();
      if (!t) { st.fmsg = 'Tulis masukanmu dulu.'; }
      else if (wa && !$('fbok').checked) { st.fmsg = 'Centang persetujuan kalau mau dibalas lewat WhatsApp.'; }
      else { st.fb = t; st.fmsg = ''; st.dev = st.dev || ('d' + Math.random().toString(36).slice(2, 10)); st.reply = false; st.replySeen = false; toast('Terkirim ke pemilik 💌'); focusKey = null; }
    } else if ('google' in d) {
      toast('Demo: di versi asli ini membuka halaman review Google Sanjara.');
    }
    render();
  });

  /* ---------- Simulasi demo ---------- */
  function leaders(k) { var v = st.votes[k], i = v.indexOf(Math.max.apply(null, v)); return st.cands[i]; }
  var SIM = {
    round: function () {
      st.crowns = S.CATS.slice(0, 2).map(function (c) { var w = leaders(c[0]); return 'Meja ' + w.m + ' (' + w.n + ') juara ' + c[2] + ' ronde ' + st.round; });
      st.round++; st.voted = {};
      Object.keys(st.votes).forEach(function (k) { st.votes[k] = st.votes[k].map(function () { return Math.floor(Math.random() * 8); }); });
      st.cands[1] = { n: 'Baru Datang', ig: '@barudatang', m: 12 };
      st.tab = 'lomba'; toast('⏩ Ronde baru. Kandidat baru masuk, yang pulang keluar.');
    },
    reply: function () { if (!st.fb) st.fb = 'Ayamnya enak, tapi sambalnya kurang pedas.'; st.reply = true; st.replySeen = false; st.tab = 'lagu'; toast('🔔 Sanjara membalas pesanmu'); },
    crush: function () {
      st.tab = 'lomba';
      if (!st.joined || st.left) { toast('Ikut lomba dulu, baru bisa saling naksir.'); return; }
      if (st.crush === null) st.crush = 0;
      st.matched = true; toast('💘 Saling naksir!');
    },
    leave: function () { st.left = true; st.tables = Math.max(1, st.tables - 1); st.people = Math.max(0, st.people - 2); st.tab = 'lomba'; toast('📍 Lokasi di luar cafe, kamu keluar dari lomba'); },
    busy: function () { st.tables = Math.min(15, st.tables + 3); st.people += 9; toast('👥 3 meja baru scan QR'); },
    reset: function () { var mj = st.meja; st = S.fresh(); st.meja = mj; toast('Demo dimulai ulang'); }
  };
  $('sim').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    focusKey = null; SIM[b.dataset.sim](); render();
  });

  window.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('sanjaraLiveDemo') === 0) { var m2 = st.meja; st = S.load(); st.meja = m2; render(); } });
  render();
})();
