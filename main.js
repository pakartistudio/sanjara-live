(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s) => [...document.querySelectorAll(s)];

  // cinematic opening on every load: the plate slams in the middle, then launches into its hero spot; tap, scroll or a key skips it
  const intro = document.querySelector('.intro');
  if (root.classList.contains('intro-on')) {
    const timers = [];
    let over = false;
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));
    const play = () => root.classList.remove('opening');
    const end = () => { over = true; timers.forEach(clearTimeout); play(); root.classList.remove('intro-on'); };
    ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((n) => addEventListener(n, end, { once: true, passive: true }));
    const start = () => {
      if (over) return;
      const dish = intro.querySelector('.intro-dish');
      if (!dish.animate) return end();
      const vw = root.clientWidth, vh = innerHeight;
      const size = Math.min(vw * 0.82, vh * 0.52, 470);
      const left = (vw - size) / 2, top = Math.max(12, (vh - size * 1.4) / 2);
      Object.assign(dish.style, { left: left + 'px', top: top + 'px', width: size + 'px' });
      intro.style.setProperty('--cy', top + size / 2 + 'px');
      // embers explode from the rim when the plate slams down
      for (let i = 0; i < 36; i++) {
        const p = document.createElement('i'), a = (i / 36) * 6.283 + Math.random() * 0.2, d = size * (0.5 + Math.random() * 0.4);
        p.className = 'intro-bit';
        p.style.cssText = '--x:' + Math.cos(a) * d + 'px;--y:' + Math.sin(a) * d + 'px;--s:' + (3 + Math.random() * 7) + 'px';
        dish.append(p);
      }
      intro.classList.add('run');
      // wind up, then launch the same plate into the hero
      later(2250, () => {
        const spot = document.querySelector('.plate-main').getBoundingClientRect();
        if (!spot.width) return end();
        intro.classList.add('launch');
        dish.animate([
          { transform: 'translate(0px,0px) scale(1) rotate(0deg)' },
          { transform: 'translate(' + (spot.left + spot.width / 2 - left - size / 2) + 'px,' + (spot.top + spot.height / 2 - top - size / 2) + 'px) scale(' + spot.width / size + ') rotate(360deg)' }
        ], { duration: 600, easing: 'cubic-bezier(.6,-.25,.35,1)', fill: 'forwards' });
        // the second, smaller hit
        later(600, () => {
          dish.animate([0, -8, 7, -5, 3, 0].map((v) => ({ translate: v + 'px ' + -v * 0.7 + 'px' })), { duration: 320 });
          dish.querySelector('.intro-shock').animate([{ opacity: 1, scale: 0.85 }, { opacity: 0, scale: 1.45 }], { duration: 500, easing: 'ease-out' });
        });
        // the dark lifts and the page builds around the plate
        later(850, () => { intro.classList.add('leaving'); play(); });
        later(1650, end);
      });
    };
    // wait briefly for the fonts, so the measured spot is the final one
    Promise.race([document.fonts ? document.fonts.ready : null, new Promise((r) => setTimeout(r, 900))]).then(start);
  }

  if (!('IntersectionObserver' in window)) { root.classList.remove('js'); return; }

  const links = $$('nav a');
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section').forEach((s) => spy.observe(s));

  const show = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    show.unobserve(e.target);
  }), { threshold: 0.12 });
  $$('.reveal').forEach((el) => show.observe(el));
  if (still) return;

  // parallax, scroll-turned plate, progress bar
  const bar = document.querySelector('.progress');
  const plate = document.querySelector('.hero-plate');
  const photo = document.querySelector('.about-photo img');
  const movers = $$('[data-speed]');
  let queued = false;
  const frame = () => {
    queued = false;
    const y = scrollY, max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max ? y / max : 0})`;
    movers.forEach((m) => {
      const base = m.classList.contains('stray') ? m.offsetTop - innerHeight / 2 : 0;
      m.style.transform = `translate3d(0,${(y - base) * m.dataset.speed}px,0) rotate(${y * m.dataset.speed * 0.3}deg)`;
    });
    if (y < innerHeight * 1.3) plate.style.transform = `translateY(${y * 0.1}px) rotate(${y * 0.05}deg)`;
    const r = photo.parentElement.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) photo.style.transform = `scale(${1.02 + 0.14 * Math.max(0, 1 - r.bottom / (innerHeight + r.height))})`;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  // tilt cards and magnetic buttons (mouse only)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const follow = (el, target, fn) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        target.style.transform = fn((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
      });
      el.addEventListener('pointerleave', () => { target.style.transform = ''; });
    };
    $$('.card').forEach((c) => follow(c, c.querySelector('.tilt'), (x, y) => `rotateY(${x * 18}deg) rotateX(${-y * 18}deg) translateY(-8px)`));
    $$('.magnet').forEach((b) => follow(b, b, (x, y) => `translate(${x * 14}px,${y * 12}px)`));
  }

  // rising golden embers; the browser pauses them in a hidden tab
  const cv = document.querySelector('.sparks'), ctx = cv.getContext('2d');
  let w, h;
  const size = () => { w = cv.width = innerWidth; h = cv.height = innerHeight; };
  size();
  addEventListener('resize', size);
  const bits = Array.from({ length: innerWidth < 700 ? 18 : 46 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.4, v: 0.25 + Math.random() * 0.7, s: Math.random() * 6.28 }));
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#f2a936';
    bits.forEach((b) => {
      b.y -= b.v / h; b.s += 0.02;
      if (b.y < -0.02) { b.y = 1.02; b.x = Math.random(); }
      ctx.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(b.s));
      ctx.beginPath();
      ctx.arc(b.x * w + Math.sin(b.s) * 14, b.y * h, b.r, 0, 6.283);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  };
  draw();
})();
