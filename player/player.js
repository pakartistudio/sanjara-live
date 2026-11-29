/* Sanjara Live demo: the cashier player. Plays the shared queue (first come, first served).
   YouTube songs really play (IFrame API); catalog songs are silent demo songs that run on a timer.
   Demo only: the queue is shared through this browser's localStorage, not a server. */
(function () {
  var S = window.SJ, esc = S.esc, $ = function (id) { return document.getElementById(id); };
  var MAX = 600, MIN = 60, yt = null, ytReady = false, started = false, paused = false, loaded = null, checked = null, lastSig = '';

  function mmss(x) { x = Math.max(0, Math.round(x || 0)); return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); }
  function cover(it) { return '<span class="cover" style="--h:' + (it.h || 0) + (it.yt ? ';background-image:url(https://i.ytimg.com/vi/' + it.yt + '/mqdefault.jpg)' : '') + '" aria-hidden="true"></span>'; }
  function by(it) { return it.by ? 'Meja ' + it.by : 'Kasir'; }
  var IDLE = { t: 'Menunggu lagu', a: 'Paste link YouTube', h: 350, d: 0, by: 0, idle: true };
  function flash(t) { $('flash').textContent = t; clearTimeout(flash.k); flash.k = setTimeout(function () { $('flash').textContent = ''; }, 6000); }
  /* read-modify-write so guests' new songs are never overwritten */
  function update(fn) { var s = S.load(); fn(s); S.save(s); return s; }

  function advance(s, why) {
    if (why) flash(why);
    var n = s.queue.shift();
    while (n && !n.yt) n = s.queue.shift(); /* demo catalog songs have no sound: the player only plays YouTube links */
    s.now = n || IDLE; s.pos = 0;
  }

  function play(s) {
    var n = s.now, key = (n.yt || 'demo') + '|' + n.t + '|' + n.by;
    $('art').hidden = !!n.yt;
    $('artc').style.cssText = '--h:' + (n.h || 0);
    document.body.style.setProperty('--h', n.h || 350);
    if (loaded === key) return;
    loaded = key; checked = null;
    if (n.yt && ytReady) yt.loadVideoById({ videoId: n.yt, startSeconds: Math.floor(s.pos || 0) });
    else if (ytReady) yt.stopVideo();
  }

  function render(s) {
    var n = s.now;
    $('title').textContent = n.t;
    $('who').textContent = n.idle ? 'Paste link YouTube di halaman tamu atau di bawah, lagunya langsung diputar.' : n.a + ' · dari ' + by(n);
    $('tpos').textContent = mmss(s.pos); $('tdur').textContent = mmss(n.d);
    $('bar').style.width = Math.min(100, (s.pos / n.d || 0) * 100) + '%';
    var sig = JSON.stringify(s.queue.map(function (q) { return [q.t, q.by, q.yt]; }));
    if (sig === lastSig) return; lastSig = sig;
    $('qcount').textContent = s.queue.length ? s.queue.length + ' lagu' : '';
    $('queue').innerHTML = s.queue.length ? s.queue.map(function (q, i) {
      return '<li><span class="n">' + (i + 1) + '</span>' + cover(q) + '<span class="t"><b>' + esc(q.t) + '</b><span>' + esc(q.a) + '</span></span><span class="tag">' + by(q) + '</span>' +
        '<button type="button" class="rm" data-rm="' + i + '" aria-label="Hapus ' + esc(q.t) + ' dari antrian"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>';
    }).join('') : '<li class="empty">Antrian kosong.</li>';
  }

  function tick() {
    var s = update(function (s) {
      if (started) s.playerBeat = Date.now();
      var n = s.now;
      if (!started || paused) return;
      if (n.yt && ytReady && loaded && loaded.indexOf(n.yt) === 0) {
        var st = yt.getPlayerState(), d = yt.getDuration();
        if (d > 0) {
          n.d = Math.round(d); s.pos = Math.floor(yt.getCurrentTime());
          if (checked !== n.yt) { checked = n.yt; var vd = yt.getVideoData ? yt.getVideoData() : null;
            if (vd && vd.isLive) { advance(s, 'Dilewati: "' + n.t + '" siaran live.'); return; }
            if (d > MAX) { advance(s, 'Dilewati: "' + n.t + '" lebih dari 10 menit.'); return; }
            if (d < MIN) { advance(s, 'Dilewati: "' + n.t + '" terlalu pendek (Shorts).'); return; } }
        }
        if (st === 0) advance(s);
      } else if (!n.yt) {
        advance(s); /* idle or a silent demo song: play the next YouTube link as soon as there is one */
      }
    });
    if (started) play(s);
    render(s);
  }

  /* YouTube IFrame API */
  window.onYouTubeIframeAPIReady = function () {
    yt = new YT.Player('yt', {
      width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: function () { ytReady = true; loaded = null; if (started) tick(); },
        onError: function () { update(function (s) { advance(s, 'Dilewati: video ini tidak boleh diputar di luar YouTube.'); }); loaded = null; tick(); }
      }
    });
  };
  var tag = document.createElement('script'); tag.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(tag);

  $('go').addEventListener('click', function () {
    started = true; $('start').hidden = true; loaded = null;
    update(function (s) { s.queue = s.queue.filter(function (q) { return q.yt; }); if (!s.now.yt) { s.now = IDLE; s.pos = 0; } });
    if (ytReady) { yt.playVideo(); }
    tick(); $('pp').focus();
  });
  $('pp').addEventListener('click', function () {
    paused = !paused;
    document.body.classList.toggle('paused', paused);
    $('pp').setAttribute('aria-label', paused ? 'Putar' : 'Jeda');
    $('ppi').setAttribute('d', paused ? 'M7 4l13 8-13 8z' : 'M7 5h3v14H7zM14 5h3v14h-3z');
    if (ytReady && S.load().now.yt) { if (paused) yt.pauseVideo(); else yt.playVideo(); }
  });
  $('skip').addEventListener('click', function () { var s = update(function (s) { advance(s, 'Lagu dilewati oleh kasir.'); }); paused = false; play(s); render(s); });
  $('queue').addEventListener('click', function (e) {
    var b = e.target.closest('[data-rm]'); if (!b) return;
    var s = update(function (s) { var q = s.queue.splice(+b.dataset.rm, 1)[0]; if (q) flash('"' + q.t + '" dihapus dari antrian.'); });
    render(s);
  });

  /* the cashier can add a link too */
  function ytId(v) { var x = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/i.exec(v); return x ? x[1] : null; }
  $('addf').addEventListener('submit', function (e) {
    e.preventDefault();
    var id = ytId($('link').value); if (!id) { flash('Itu bukan link YouTube.'); return; }
    if (/\/(shorts|live)\//i.test($('link').value)) { flash('Shorts dan siaran live tidak bisa diputar.'); return; }
    $('link').value = ''; flash('Menambahkan…');
    fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id))
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { var s = update(function (s) { s.queue.push({ t: j.title || 'Video YouTube', a: j.author_name || 'YouTube', h: 0, d: 240, by: 0, yt: id }); }); flash('Masuk antrian: ' + (j.title || 'Video YouTube')); render(s); })
      .catch(function () { flash('Video tidak ditemukan. Cek lagi link-nya.'); });
  });
  render(S.load());
  setInterval(tick, 1000);
  window.addEventListener('storage', function () { render(S.load()); });
})();
