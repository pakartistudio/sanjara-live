/* Sanjara Live demo: the guest page a table QR opens. Client-side simulation, example data only. */
(function () {
  var S = window.SJ, esc = S.esc;
  var $ = function (id) { return document.getElementById(id); };
  var qs = new URLSearchParams(location.search);
  var st = S.load();
  var m = parseInt(qs.get('meja'), 10);
  st.meja = m >= 1 && m <= 15 ? m : (st.meja || 4);
  var TABS = ['lagu', 'crush', 'masukan'];
  if (TABS.indexOf(qs.get('tab')) > -1) st.tab = qs.get('tab');
  if (TABS.indexOf(st.tab) < 0) st.tab = 'lagu';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sel = null, focusKey = null;
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-4.9-10-9.9C.6 7.4 3 4 6.7 4c2.2 0 3.9 1.3 5.3 3.2C13.4 5.3 15.1 4 17.3 4 21 4 23.4 7.4 22 11.1 20 16.1 12 21 12 21z"/></svg>';
  var CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';

  function persist() { S.save(st); }
  function buzz(p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }
  function toast(t) {
    var e = $('toast'); e.hidden = true; void e.offsetWidth; e.textContent = t; e.hidden = false;
    clearTimeout(toast.k); toast.k = setTimeout(function () { e.hidden = true; }, 2800);
  }
  function cover(h, s, yt) { return '<span class="cover' + (yt ? ' yt' : '') + '" style="--h:' + h + (s ? ';--s:' + s : '') + (yt ? ';background-image:url(https://i.ytimg.com/vi/' + yt + '/mqdefault.jpg)' : '') + '" aria-hidden="true"></span>'; }
  function ytId(v) { var x = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/i.exec(v); return x ? x[1] : null; }
  var BAD = /podcast|episode|\bful+ album\b|\bmix\b|nonstop|\d+\s*(jam|hours?)\b|kentut|fart|anjing|bangsat|kontol/i;
  var linkInfo = {};
  function playerOn() { return Date.now() - (st.playerBeat || 0) < 5000; }
  function mmss(x) { x = Math.max(0, Math.round(x)); return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); }
  function mySong() { for (var i = 0; i < st.queue.length; i++) if (st.queue[i].by === st.meja) return i; return -1; }

  /* ---------- Lagu ---------- */
  function lagu() {
    var n = st.now, i = mySong(), mine;
    if (n.by === st.meja) {
      mine = '<div class="mine">' + cover(n.h, 0, n.yt) + '<div class="t"><small>Lagu kamu</small><b>' + esc(n.t) + ' · ' + esc(n.a) + '</b><span><span class="eq" aria-hidden="true"><b></b><b></b><b></b></span>Sedang diputar sekarang</span></div></div>';
    } else if (i > -1) {
      var wait = n.d - st.pos; for (var k = 0; k < i; k++) wait += st.queue[k].d;
      mine = '<div class="mine">' + cover(st.queue[i].h, 0, st.queue[i].yt) + '<div class="t"><small>Lagu kamu</small><b>' + esc(st.queue[i].t) + ' · ' + esc(st.queue[i].a) + '</b><span>Urutan ke-' + (i + 1) + ' · sekitar ' + Math.max(1, Math.round(wait / 60)) + ' menit lagi</span></div></div>';
    } else {
      mine = '<button type="button" class="mine" data-k="open" data-open><span class="plus" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span><span class="t"><small>Lagu kamu</small><b>Pilih lagumu</b><span>Cari, atau paste link YouTube</span></span></button>';
    }
    return '<button type="button" class="searchbar" data-k="open" data-open><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>Cari lagu atau paste link YouTube</button>' + '<section class="np" aria-label="Sedang diputar"><div class="np-art" style="--h:' + n.h + '">' + cover(n.h, 0, n.yt) + '</div>' +
      '<div class="np-meta"><h2>' + esc(n.t) + '</h2><p>' + esc(n.a) + '</p><p class="by"><span class="eq" aria-hidden="true"><b></b><b></b><b></b></span>' + (n.idle ? 'Paste link YouTube untuk mulai' : n.by ? 'dari Meja ' + n.by : 'dari Kasir') + '</p></div>' +
      '<div class="prog" aria-hidden="true"><i style="--p:' + (st.pos / n.d) + '"></i></div>' +
      '<div class="times" aria-hidden="true"><span id="tnow">' + mmss(st.pos) + '</span><span id="tdur">' + mmss(n.d) + '</span></div></section>' +
      mine +
      '<h2 class="label">Antrian</h2>' +
      (st.queue.length ? '<ol class="list">' + st.queue.map(function (s, j) {
        var me = s.by === st.meja;
        return '<li class="row' + (me ? ' me' : '') + '"><span class="n">' + (j + 1) + '</span>' + cover(s.h, 0, s.yt) + '<span class="t"><b>' + esc(s.t) + '</b><span>' + esc(s.a) + '</span></span><span class="tag">' + (me ? 'Kamu' : s.by ? 'Meja ' + s.by : 'Kasir') + '</span></li>';
      }).join('') + '</ol>' : '<p class="muted">Antrian kosong. Lagumu bisa langsung diputar berikutnya.</p>');
  }

  /* ---------- song search ---------- */
  function results() {
    var raw = $('q').value.trim(), v = raw.toLowerCase(), playing = st.now.by === st.meja, mine = mySong();
    var busy = function (t) { return st.now.t === t || st.queue.some(function (x) { return x.t === t; }); };
    var id = ytId(raw), html;
    if (id) {
      var li = linkInfo[id];
      if (!li) {
        li = linkInfo[id] = { t: 'Memuat judul…', a: 'YouTube', loading: true };
        fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id))
          .then(function (r) { if (!r.ok) throw 0; return r.json(); })
          .then(function (j) { li.t = j.title || 'Video YouTube'; li.a = j.author_name || 'YouTube'; li.loading = false; li.bad = BAD.test(li.t); refreshFor(id); })
          .catch(function () { li.t = 'Video tidak ditemukan'; li.a = 'Cek lagi link-nya'; li.loading = false; li.dead = true; refreshFor(id); });
        probeId(id);
      }
      li.short = /\/shorts\//i.test(raw); if (/\/live\//i.test(raw)) li.live = true;
      var no = why(li), key = 'yt:' + id, off = li.loading || li.dead || !li.checked || !!no || busy(li.t);
      if (!off && sel === null && !li.picked) { sel = key; li.picked = true; }
      var on = sel === key && !off;
      if (sel === key && off) sel = null;
      $('res-h').textContent = 'Dari link YouTube';
      html = '<button type="button" class="row" role="radio" aria-checked="' + on + '" data-song="' + key + '"' + (off ? ' disabled' : '') + '>' + cover(0, 0, id) +
        '<span class="t"><b>' + esc(li.t) + '</b><span>' + esc(li.a) + (li.dur ? ' · ' + mmss(li.dur) : '') + '</span></span>' +
        (no ? '<span class="busy no">Ditolak</span>' : li.dead ? '' : (li.loading || !li.checked) ? '<span class="busy">Mengecek…</span>' : busy(li.t) ? '<span class="busy">Di antrian</span>' : '<span class="check">' + CHECK + '</span>') + '</button>' +
        (no ? '<p class="note no" role="status">' + esc(no) + '</p>' : '') +
        '<p class="muted small">Maks. 10 menit. Shorts dan siaran live tidak bisa.</p>';
    } else if (/^https?:\/\//i.test(raw)) {
      $('res-h').textContent = 'Hasil';
      html = '<p class="muted" style="padding:12px 0">Hanya link YouTube yang bisa dipakai.</p>';
    } else {
      var rows = S.SONGS.filter(function (s) { return !v || (s[0] + ' ' + s[1]).toLowerCase().indexOf(v) > -1; }).slice(0, v ? 10 : 8);
      $('res-h').textContent = v ? 'Hasil (contoh demo, tanpa suara)' : 'Contoh lagu (demo, tanpa suara)';
      html = rows.length ? rows.map(function (s) {
        var b = busy(s[0]), on = sel === s[0];
        return '<button type="button" class="row" role="radio" aria-checked="' + on + '" data-song="' + esc(s[0]) + '"' + (b ? ' disabled' : '') + '>' + cover(s[2]) +
          '<span class="t"><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></span>' + (b ? '<span class="busy">Di antrian</span>' : '<span class="check">' + CHECK + '</span>') + '</button>';
      }).join('') : '<p class="muted" style="padding:12px 0">Belum ada di katalog demo. Paste link YouTube lagunya di atas.</p>';
    }
    $('results').innerHTML = html;
    if (sel && !$('results').querySelector('[aria-checked="true"]')) sel = null; /* never keep a pick that is no longer on screen */
    var p = $('play');
    p.disabled = !sel || playing;
    p.lastChild.textContent = playing ? 'Lagumu sedang diputar, tunggu selesai' : !sel ? 'Pilih lagunya dulu' : mine > -1 ? 'Ganti lagumu dengan ini' : 'Putar lagu ini';
    $('swap').hidden = !(mine > -1 && !playing);
    if (mine > -1) $('swap').textContent = 'Lagumu sekarang: ' + st.queue[mine].t + ' (urutan ke-' + (mine + 1) + '). Pilih lagu lain untuk menggantinya, urutanmu tetap.';
  }
  /* ---------- link checks: a hidden YouTube player reads the real length, live status and embed rights ---------- */
  var MAXLEN = 600, MINLEN = 60, probe = null, probeReady = false, probeWait = [], probing = null;
  function why(li) {
    if (li.dead) return '';
    if (li.short) return 'Ditolak: Shorts tidak bisa diputar. Pakai link video lagunya yang biasa.';
    if (li.live) return 'Ditolak: siaran live tidak bisa diputar.';
    if (li.err) return 'Ditolak: pemilik video ini melarang diputar di luar YouTube. Coba versi lain dari lagunya.';
    if (li.bad) return 'Ditolak: sepertinya bukan lagu (podcast, mix, atau kata yang diblokir).';
    if (li.dur && li.dur < MINLEN) return 'Ditolak: video terlalu pendek (di bawah 1 menit), sepertinya Shorts atau potongan.';
    if (li.dur > MAXLEN) return 'Ditolak: lebih dari 10 menit (' + mmss(li.dur) + ').';
    return '';
  }
  function refreshFor(id) { if ($('search').open && ytId($('q').value) === id) results(); }
  function ensureProbe(cb) {
    if (probeReady) return cb();
    probeWait.push(cb);
    if (ensureProbe.started) return; ensureProbe.started = true;
    function make() {
      var box = document.createElement('div'); box.setAttribute('aria-hidden', 'true');
      box.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:180px;pointer-events:none';
      box.innerHTML = '<div id="probe"></div>'; document.body.appendChild(box);
      probe = new YT.Player('probe', { width: 320, height: 180, playerVars: { mute: 1, playsinline: 1 }, events: {
        onReady: function () { probeReady = true; probeWait.splice(0).forEach(function (f) { f(); }); },
        onError: function (e) { var li = linkInfo[probing]; if (li && !li.checked) { li.err = e.data; li.checked = true; refreshFor(probing); } }
      } });
    }
    if (window.YT && window.YT.Player) return make();
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prev) prev(); make(); };
    var t = document.createElement('script'); t.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(t);
  }
  function probeId(id) {
    ensureProbe(function () {
      probing = id; probe.mute(); probe.cueVideoById(id);
      var n = 0, played = false; clearInterval(probeId.k);
      probeId.k = setInterval(function () {
        var li = linkInfo[id]; n++;
        if (!li || probing !== id || li.checked) { clearInterval(probeId.k); return; }
        var d = probe.getDuration ? probe.getDuration() : 0, vd = probe.getVideoData ? probe.getVideoData() : null;
        if (vd && vd.isLive) { li.live = true; li.checked = true; }
        else if (d > 0) { li.dur = Math.round(d); li.checked = true; }
        else if (n === 6 && !played) { played = true; probe.playVideo(); } /* some videos only report their length once they start (muted, off-screen) */
        else if (n > 25) { li.checked = true; } /* could not read it: let it through, the player still checks */
        if (li.checked) { clearInterval(probeId.k); if (played) probe.stopVideo(); refreshFor(id); }
      }, 300);
    });
  }
  function openSearch() { sel = null; $('q').value = ''; results(); $('search').showModal(); }
  $('paste').addEventListener('click', function () {
    if (!navigator.clipboard || !navigator.clipboard.readText) { $('q').focus(); toast('Tekan lama di kolom pencarian, lalu Tempel'); return; }
    navigator.clipboard.readText().then(function (t) { $('q').value = (t || '').trim(); results(); if (!ytId(t || '')) toast('Yang disalin bukan link YouTube'); }, function () { $('q').focus(); toast('Tekan lama di kolom pencarian, lalu Tempel'); });
  });
  $('q').addEventListener('input', results);
  $('results').addEventListener('click', function (e) {
    var b = e.target.closest('[data-song]'); if (!b || b.disabled) return;
    sel = sel === b.dataset.song ? null : b.dataset.song; buzz(8); results();
  });
  $('play').addEventListener('click', function () {
    if (!sel) return;
    if (sel.indexOf('yt:') === 0) {
      var id = sel.slice(3), li = linkInfo[id];
      var item = { t: li.t, a: li.a, h: 0, d: li.dur || 240, by: st.meja, yt: id };
    } else {
      var s = S.SONGS.filter(function (x) { return x[0] === sel; })[0];
      var item = { t: s[0], a: s[1], h: s[2], d: s[3], by: st.meja };
    }
    var mj = st.meja; st = S.load(); st.meja = mj; st.tab = 'lagu';
    var mi = mySong(), msg;
    if (st.now.by === st.meja) { toast('Lagumu sedang diputar, tunggu selesai'); return; }
    if (mi > -1) { st.queue[mi] = item; msg = 'Lagumu diganti, tetap urutan ke-' + (mi + 1); }
    else { st.queue.push(item); msg = 'Masuk antrian, urutan ke-' + st.queue.length; }
    $('search').close(); buzz(20); render();
    toast(msg);
  });

  /* ---------- Crush ---------- */
  function tableInfo(n) {
    var ppl = 1 + (n * 7) % 3, min = 19 * 60 + 5 + (n * 13) % 70, req = null;
    if (st.now.by === n) req = st.now.t;
    st.queue.forEach(function (q) { if (q.by === n && !req) req = q.t; });
    return { n: n, ppl: ppl, since: Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0'), req: req, h: [8, 350, 20, 335, 14, 2, 28, 345][n % 8] };
  }
  function deckList() {
    return S.occupied(st).filter(function (n) {
      return n !== st.meja && st.gone.indexOf(n) < 0 && st.liked.indexOf(n) < 0 && st.passed.indexOf(n) < 0;
    }).sort(function (a, b) { return a - b; });
  }
  function crush() {
    var head = '<div class="crush-h"><h2 class="h1">Crush</h2><p class="sub">Geser kanan kalau naksir. Rahasia sampai kalian sama-sama suka.</p></div>';
    if (st.left) return head + '<div class="gate"><p>Kamu sudah di luar cafe, jadi kartumu disembunyikan. Datang lagi kapan-kapan.</p></div>';
    if (!st.adult || !st.myIg) {
      return head + '<div class="gate"><div class="big" aria-hidden="true">' + HEART + '</div>' +
        '<h3 class="h1" style="font-size:24px">Siap cari crush?</h3>' +
        '<label class="sr" for="c-ig">Instagram kamu</label><input class="in" id="c-ig" autocomplete="off" autocapitalize="none" placeholder="Instagram kamu, mis. @namakamu" value="' + esc(st.myIg || '') + '">' +
        '<p class="hint">Hanya ditunjukkan ke meja yang match denganmu.</p>' +
        '<label class="ck"><input type="checkbox" id="c-adult"' + (st.adult ? ' checked' : '') + '> Saya 18 tahun ke atas</label>' +
        '<button type="button" class="btn warm" data-k="start" data-start>Mulai geser</button>' + (st.cmsg ? '<p class="note no" role="status">' + esc(st.cmsg) + '</p>' : '') + '</div>';
    }
    var mt = st.matches.length ? '<div class="matches" aria-label="Match kamu">' + st.matches.map(function (x) {
      return '<button type="button" class="mt" data-mt="' + x.m + '"><i>' + x.m + '</i>Meja ' + x.m + '</button>';
    }).join('') + '</div>' : '';
    return head + mt + '<div class="deck" id="deck"></div>' +
      '<div class="acts"><button type="button" class="act no" id="nope" aria-label="Lewati meja ini">' + CROSS + '</button><button type="button" class="act yes" id="like" aria-label="Suka meja ini">' + HEART + '</button></div>' +
      (st.goneMsg ? '<p class="gone" role="status">' + esc(st.goneMsg) + '</p>' : '');
  }

  var depthT = ['none', 'translateY(-12px) scale(.95)', 'translateY(-24px) scale(.9)'];
  function renderDeck(promote) {
    var d = $('deck'); if (!d) return;
    var list = deckList();
    $('nope').disabled = $('like').disabled = !list.length;
    if (!list.length) {
      d.innerHTML = '<div class="empty"><p class="h1" style="font-size:22px">Semua meja sudah kamu lihat</p><p class="sub">Meja baru muncul di sini begitu mereka scan QR.</p>' +
        (st.passed.length ? '<button type="button" class="btn warm" id="again">Lihat lagi yang dilewati</button>' : '') + '</div>';
      var a = $('again'); if (a) a.onclick = function () { st.passed = []; persist(); renderDeck(true); };
      return;
    }
    var top3 = list.slice(0, 3);
    d.innerHTML = top3.slice().reverse().map(function (n) {
      var t = tableInfo(n), di = top3.indexOf(n);
      return '<article class="tcard" data-n="' + n + '" style="--h:' + t.h + ';transform:' + depthT[promote ? Math.min(di + 1, 2) : di] + (di ? ';filter:brightness(' + (1 - di * .12) + ')' : '') + '" aria-label="Meja ' + n + '"' + (di ? ' aria-hidden="true"' : '') + '>' +
        '<div class="bg"></div><span class="stamp like">SUKA</span><span class="stamp nope">LEWAT</span>' +
        '<div class="num"><small>Meja</small>' + n + '</div>' +
        '<div class="info"><p>' + t.ppl + ' orang · duduk sejak ' + t.since + '</p>' + (t.req ? '<span class="req">' + NOTE + 'Lagi request: ' + esc(t.req) + '</span>' : '') + '</div></article>';
    }).join('');
    if (promote) requestAnimationFrame(function () { requestAnimationFrame(function () {
      d.querySelectorAll('.tcard').forEach(function (c) { var di = top3.indexOf(+c.dataset.n); c.style.transform = depthT[di]; });
    }); });
    bindDrag(d.lastElementChild);
  }

  function bindDrag(card) {
    var sx = 0, sy = 0, dx = 0, dy = 0, t0 = 0, on = false;
    var like = card.querySelector('.stamp.like'), nope = card.querySelector('.stamp.nope');
    var next = card.previousElementSibling;
    function move(x, y) {
      card.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (x / 14) + 'deg)';
      like.style.opacity = Math.max(0, Math.min(1, x / 90)); nope.style.opacity = Math.max(0, Math.min(1, -x / 90));
      if (next) { var k = Math.min(1, Math.abs(x) / 140); next.style.transition = 'none'; next.style.transform = 'translateY(' + (-12 + 12 * k) + 'px) scale(' + (.95 + .05 * k) + ')'; next.style.filter = 'brightness(' + (.88 + .12 * k) + ')'; }
    }
    card.addEventListener('pointerdown', function (e) {
      on = true; sx = e.clientX; sy = e.clientY; dx = dy = 0; t0 = performance.now();
      card.classList.add('drag'); card.setPointerCapture(e.pointerId);
    });
    card.addEventListener('pointermove', function (e) { if (!on) return; dx = e.clientX - sx; dy = (e.clientY - sy) * .35; move(dx, dy); });
    function end() {
      if (!on) return; on = false; card.classList.remove('drag');
      var v = Math.abs(dx) / Math.max(1, performance.now() - t0);
      if (Math.abs(dx) > 110 || (v > .55 && Math.abs(dx) > 40)) { fly(card, dx > 0 ? 1 : -1, dy); return; }
      card.style.transform = 'none'; like.style.opacity = nope.style.opacity = 0;
      if (next) { next.style.transition = ''; next.style.transform = depthT[1]; next.style.filter = 'brightness(.88)'; }
    }
    card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
  }

  var flying = false;
  function fly(card, dir, dy) {
    if (flying || !card) return; flying = true;
    var n = +card.dataset.n;
    card.querySelector(dir > 0 ? '.stamp.like' : '.stamp.nope').style.opacity = 1;
    card.classList.add('fly');
    card.style.transform = 'translate(' + (dir * (innerWidth + 200)) + 'px,' + ((dy || 0) + 60) + 'px) rotate(' + (dir * 32) + 'deg)';
    $(dir > 0 ? 'like' : 'nope').classList.remove('pop'); void card.offsetWidth; $(dir > 0 ? 'like' : 'nope').classList.add('pop');
    buzz(dir > 0 ? 25 : 10);
    if (dir > 0) burst();
    setTimeout(function () {
      flying = false;
      (dir > 0 ? st.liked : st.passed).push(n); st.goneMsg = ''; persist();
      renderDeck(true);
      if (dir > 0 && S.LIKES_BACK.indexOf(n) > -1) setTimeout(function () { matchWith(n); }, 350);
    }, reduce ? 10 : 380);
  }
  function topCard() { var d = $('deck'); return d && d.querySelector('.tcard:last-child'); }

  function burst() {
    if (reduce) return;
    var b = $('burst'), cols = ['#ff4d6d', '#f2a936', '#ff8fa3', '#e4352b', '#ffd166'], h = '';
    h += '<svg class="bh" viewBox="0 0 24 24"><path d="M12 21s-8-4.9-10-9.9C.6 7.4 3 4 6.7 4c2.2 0 3.9 1.3 5.3 3.2C13.4 5.3 15.1 4 17.3 4 21 4 23.4 7.4 22 11.1 20 16.1 12 21 12 21z"/></svg>';
    for (var i = 0; i < 16; i++) {
      var a = i / 16 * Math.PI * 2, r = 130 + Math.random() * 110;
      h += '<svg class="p" viewBox="0 0 24 24" style="--c:' + cols[i % 5] + ';--x:' + Math.cos(a) * r + 'px;--y:' + Math.sin(a) * r + 'px;--r:' + (Math.random() * 90 - 45) + 'deg"><path d="M12 21s-8-4.9-10-9.9C.6 7.4 3 4 6.7 4c2.2 0 3.9 1.3 5.3 3.2C13.4 5.3 15.1 4 17.3 4 21 4 23.4 7.4 22 11.1 20 16.1 12 21 12 21z"/></svg>';
    }
    b.innerHTML = h; clearTimeout(burst.k); burst.k = setTimeout(function () { b.innerHTML = ''; }, 1000);
  }

  /* ---------- It's a Match ---------- */
  var matchNow = null;
  function matchWith(n) {
    if (!st.matches.some(function (x) { return x.m === n; })) st.matches.push({ m: n, ig: '@contoh.meja' + n });
    if (st.liked.indexOf(n) < 0) st.liked.push(n);
    persist(); matchNow = n;
    if (st.tab === 'crush') { var p = $('panel'), y = scrollY; p.innerHTML = crush(); bindActs(); renderDeck(); scrollTo(0, y); }
    $('crbadge').hidden = st.tab === 'crush';
    $('m-me').textContent = st.meja; $('m-you').textContent = n;
    $('m-handle').textContent = '@contoh.meja' + n;
    var dl = $('match'); dl.showModal(); buzz([40, 60, 40, 60, 160]);
    confetti();
  }
  $('m-ig').addEventListener('click', function () { toast('Demo: versi asli membuka @contoh.meja' + matchNow + ' di Instagram'); });

  function confetti() {
    if (reduce) return;
    var c = $('confetti'), x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, ps = [], t = 0;
    var cols = ['#ffffff', '#ffd166', '#ff8fa3', '#fff1d0', '#ffb057'];
    for (var i = 0; i < 170; i++) ps.push({ x: W / 2 + (Math.random() - .5) * 80, y: H * .35, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4, r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: cols[i % 5], hrt: i % 6 === 0 });
    (function f() {
      x.clearRect(0, 0, W, H); t++;
      ps.forEach(function (p) {
        p.vy += .35; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.a += p.va;
        x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - t / 220);
        if (p.hrt) { x.font = (p.r * 3) + 'px sans-serif'; x.fillText('♥', -p.r, p.r); } else x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        x.restore();
      });
      if (t < 220 && $('match').open) requestAnimationFrame(f); else x.clearRect(0, 0, W, H);
    })();
  }

  function showMatchSheet(n) {
    $('ig-body').innerHTML = '<div class="pair" style="margin:6px 0 10px"><span class="av" style="width:96px;height:96px"><small>Meja</small><b style="font-size:40px">' + n + '</b></span></div>' +
      '<p style="text-align:center" class="muted">Kalian saling suka</p><p class="handle-big">@contoh.meja' + n + '</p>' +
      '<button type="button" class="btn warm" id="ig-open">Buka Instagram</button><button type="button" class="btn clear" data-close>Tutup</button>';
    $('ig-open').onclick = function () { toast('Demo: versi asli membuka @contoh.meja' + n + ' di Instagram'); };
    $('ig').showModal();
  }

  /* ---------- Masukan ---------- */
  var FACES = {
    Enak: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M8 14.5c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4"/><path d="M9 9.5h.01M15 9.5h.01" stroke-width="3"/></svg>',
    Biasa: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M8.5 15.5h7"/><path d="M9 9.5h.01M15 9.5h.01" stroke-width="3"/></svg>',
    Kurang: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M8 16.5c1-1.4 2.4-2.1 4-2.1s3 .7 4 2.1"/><path d="M9 9.5h.01M15 9.5h.01" stroke-width="3"/></svg>'
  };
  function masukan() {
    if (st.fb) {
      var out = '<h2 class="h1">Masukanmu</h2><p class="sub">Langsung ke pemilik, tidak tampil publik.</p><div class="chat">' +
        '<p class="bub me">' + esc(st.fb) + '</p>' +
        (st.reply ? '<p class="bub them"><b>Sanjara</b>Makasih kak! Maaf sambalnya kurang pedas. Next visit kita kasih sambal extra, tunjukkan pesan ini ya.</p>'
          : '<p class="bub them typing" aria-label="Menunggu balasan"><i></i><i></i><i></i></p>') + '</div>';
      out += st.reply ? '<div class="review"><p>Sudah beres? Bantu kami dengan review di Google.</p><button type="button" class="btn" data-k="g" data-google>Review di Google</button></div>'
        : '<p class="muted small">Kamu dapat pemberitahuan di halaman mana pun begitu pemilik membalas.</p>';
      return out;
    }
    return '<h2 class="h1">Gimana makanannya?</h2><p class="sub">Langsung ke pemilik, tidak tampil publik.</p>' +
      '<div class="moods" role="group" aria-label="Penilaian">' + ['Enak', 'Biasa', 'Kurang'].map(function (x) {
        return '<button type="button" data-k="m' + x + '" data-mood="' + x + '" aria-pressed="' + (st.mood === x) + '">' + FACES[x] + x + '</button>';
      }).join('') + '</div>' +
      '<label class="sr" for="fb">Ceritain sedikit</label><textarea id="fb" placeholder="Ceritain sedikit (opsional)">' + esc(st.draft || '') + '</textarea>' +
      '<details class="wa"><summary>Mau dibalas lewat WhatsApp?</summary>' +
      '<label class="sr" for="fbwa">Nomor WhatsApp</label><input class="in" type="tel" id="fbwa" inputmode="tel" autocomplete="tel" placeholder="Nomor WhatsApp">' +
      '<label class="ck"><input type="checkbox" id="fbok"> Nomor ini hanya dipakai untuk membalas masukan ini</label></details>' +
      '<button type="button" class="btn" data-k="fb" data-fb>Kirim ke pemilik</button>' + (st.fmsg ? '<p class="note no" role="status">' + esc(st.fmsg) + '</p>' : '');
  }

  /* ---------- render ---------- */
  function bindActs() {
    var l = $('like'), n = $('nope');
    if (l) l.onclick = function () { fly(topCard(), 1, 0); };
    if (n) n.onclick = function () { fly(topCard(), -1, 0); };
  }
  function render(animate) {
    var cap = S.capInfo(st), p = $('panel');
    document.body.classList.toggle('warm', st.tab === 'crush');
    document.querySelector('meta[name=theme-color]').content = st.tab === 'crush' ? '#f6f2ea' : '#121211';
    $('who').textContent = 'Meja ' + st.meja; $('info-m').textContent = st.meja;
    $('cap').textContent = cap.text + ' · ' + st.tables + '/15 meja';
    p.innerHTML = { lagu: lagu, crush: crush, masukan: masukan }[st.tab]();
    p.setAttribute('aria-labelledby', 't-' + st.tab);
    if (animate) { p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); }
    if (st.tab === 'crush') { bindActs(); renderDeck(); $('crbadge').hidden = true; }
    TABS.forEach(function (t) { var b = $('t-' + t), on = t === st.tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    if (focusKey) { var f = p.querySelector('[data-k="' + focusKey + '"]'); if (f) f.focus({ preventScroll: true }); focusKey = null; }
    if (st.tab === 'masukan' && st.fb && st.reply) st.replySeen = true;
    $('fbbadge').hidden = !(st.fb && st.reply && !st.replySeen);
    persist(); S.notice(st.replySeen);
  }
  function setTab(t, focus) {
    if (t !== st.tab) { st.tab = t; render(true); scrollTo(0, 0); }
    if (focus) $('t-' + t).focus();
  }
  $('tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setTab(b.dataset.t); });
  $('tabs').addEventListener('keydown', function (e) {
    var i = TABS.indexOf(st.tab), n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : null;
    if (n === null) return;
    e.preventDefault(); setTab(TABS[(n + 3) % 3], true);
  });

  $('panel').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled || b.closest('.acts')) return;
    var d = b.dataset; focusKey = d.k || null;
    if ('open' in d) { openSearch(); return; }
    if (d.mt) { showMatchSheet(+d.mt); return; }
    if ('start' in d) {
      var ig = $('c-ig').value.trim().replace(/^@?/, '@'); st.adult = $('c-adult').checked;
      st.myIg = ig.length > 1 ? ig : '';
      st.cmsg = !st.myIg ? 'Isi Instagram kamu dulu, supaya match bisa menemukanmu.' : !st.adult ? 'Centang dulu kalau kamu 18 tahun ke atas.' : '';
      if (!st.cmsg) { buzz(20); focusKey = null; }
    } else if (d.mood) {
      st.draft = $('fb').value; st.mood = st.mood === d.mood ? '' : d.mood; buzz(8);
    } else if ('fb' in d) {
      var t = $('fb').value.trim(), wa = $('fbwa').value.trim();
      st.draft = t;
      if (!t && !st.mood) st.fmsg = 'Pilih salah satu wajah atau tulis sedikit dulu.';
      else if (wa && !$('fbok').checked) st.fmsg = 'Centang persetujuan kalau mau dibalas lewat WhatsApp.';
      else { st.fb = t || { Enak: 'Makanannya enak!', Biasa: 'Makanannya biasa saja.', Kurang: 'Makanannya kurang.' }[st.mood]; st.fmsg = ''; st.draft = ''; st.reply = false; st.replySeen = false; buzz(20); toast('Terkirim ke pemilik'); focusKey = null; }
    } else if ('google' in d) {
      toast('Demo: versi asli membuka halaman review Google Sanjara'); return;
    }
    render();
  });

  /* ---------- sheets ---------- */
  $('who').addEventListener('click', function () { $('info').showModal(); });
  document.querySelectorAll('dialog').forEach(function (dl) {
    dl.addEventListener('click', function (e) { if ((e.target === dl && dl.classList.contains('sheet')) || e.target.closest('[data-close]')) dl.close(); });
  });
  $('copy').addEventListener('click', function () {
    var done = function () { toast('Sandi Wi-Fi disalin'); };
    if (navigator.clipboard) navigator.clipboard.writeText('ayamsanjara24').then(done, done); else done();
  });

  /* ---------- songs play on (first come, first served) ---------- */
  function nextSong() {
    var n = st.queue.shift(); if (!n) { st.pos = 0; return; }
    st.now = n; st.pos = 0;
    if (n.by === st.meja) toast('Lagumu sedang diputar');
  }
  setInterval(function () {
    if (playerOn()) { tick(); return; }
    st.pos += 1;
    if (st.pos >= st.now.d) { nextSong(); persist(); if (st.tab === 'lagu') render(); return; }
    tick();
  }, 1000);
  function tick() {
    var bar = document.querySelector('.prog i'); if (bar) bar.style.setProperty('--p', Math.min(1, st.pos / st.now.d || 0));
    var tn = $('tnow'); if (tn) tn.textContent = mmss(st.pos);
    var td = $('tdur'); if (td) td.textContent = mmss(st.now.d);
  }

  /* ---------- demo simulation ---------- */
  var SIM = {
    next: function () { nextSong(); st.tab = 'lagu'; toast('Lagu berikutnya diputar'); },
    match: function () {
      st.adult = true; st.myIg = st.myIg || '@kamu.demo'; st.tab = 'crush';
      var n = st.liked.filter(function (x) { return !st.matches.some(function (y) { return y.m === x; }) && st.gone.indexOf(x) < 0; })[0] || deckList()[0];
      if (!n) { toast('Tidak ada meja lagi untuk di-match'); return; }
      $('info').close(); render(true); setTimeout(function () { matchWith(n); }, 250); return true;
    },
    leave: function () {
      var n = deckList()[0] || st.liked[0]; if (!n) { toast('Tidak ada meja yang bisa pulang'); return; }
      st.gone.push(n); st.tables = Math.max(1, st.tables - 1); st.liked = st.liked.filter(function (x) { return x !== n; });
      st.matches = st.matches.filter(function (x) { return x.m !== n; });
      st.queue = st.queue.filter(function (q) { return q.by !== n; });
      st.goneMsg = 'Meja ' + n + ' sudah pulang. Kartunya hilang dari tumpukan.'; st.tab = 'crush';
    },
    reply: function () { if (!st.fb) { st.fb = 'Ayamnya enak, tapi sambalnya kurang pedas.'; st.mood = 'Biasa'; } st.reply = true; st.replySeen = false; st.tab = 'lagu'; toast('Sanjara membalas masukanmu'); },
    busy: function () {
      st.tables = Math.min(15, st.tables + 3);
      st.gone = st.gone.filter(function (n) { return S.occupied(st).indexOf(n) < 0; });
      toast('3 meja baru scan QR');
    },
    reset: function () { var mj = st.meja; st = S.fresh(); st.meja = mj; toast('Demo dimulai ulang'); }
  };
  $('sim').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (SIM[b.dataset.sim]()) return;
    $('info').close(); render(true); scrollTo(0, 0);
  });

  function sig(x) { return x.now.t + '|' + x.now.by + '|' + x.queue.map(function (q) { return q.t + q.by; }).join(',') + '|' + x.reply + '|' + x.tables; }
  window.addEventListener('storage', function (e) {
    if (!e.key || e.key.indexOf('sanjaraLiveDemo') !== 0) return;
    var before = sig(st), wasMine = st.now.by === st.meja, m2 = st.meja, tb = st.tab, nt = st.now.t;
    st = S.load(); st.meja = m2; st.tab = tb;
    if (st.now.by === st.meja && (!wasMine || nt !== st.now.t)) toast('Lagumu sedang diputar');
    var dlg = $('search').open || $('match').open || $('info').open || $('ig').open;
    if (sig(st) !== before && !dlg && (st.tab === 'lagu' || st.tab === 'masukan')) render(); else tick();
  });
  render();
})();
