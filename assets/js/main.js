(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme ---------- */
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  function stored() { try { return localStorage.getItem('theme'); } catch (e) { return null; } }
  function applyTheme(t) {
    if (t) root.setAttribute('data-theme', t); else root.removeAttribute('data-theme');
    var active = t || (media.matches ? 'dark' : 'light');
    root.setAttribute('data-theme-active', active);
    var label = active === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    document.querySelectorAll('.theme-toggle').forEach(function (b) { b.setAttribute('aria-label', label); b.setAttribute('data-tip', label); });
  }
  applyTheme(stored());
  if (media.addEventListener) media.addEventListener('change', function () { applyTheme(stored()); });

  document.querySelectorAll('.theme-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme-active') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', next); } catch (e) {}
      var swap = function () { applyTheme(next); };
      if (document.startViewTransition && !reduce) document.startViewTransition(swap); else swap();
    });
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  function closeMenu() { if (!nav) return; nav.classList.remove('open'); if (menuBtn) { menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Open menu'); menuBtn.setAttribute('data-tip', 'Open menu'); } }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menuBtn.setAttribute('data-tip', open ? 'Close menu' : 'Open menu');
    });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menuBtn.focus(); }
    });
  }

  /* ---------- Scroll: header hide/show, progress bar, stacked cards ---------- */
  var header = document.querySelector('.site-header');
  var progress = document.querySelector('.progress');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.stack-card'));
  var lastY = window.scrollY;
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY;

    // Focus mode: the bar fades out while reading down the page and comes back
    // on scroll up, near the top, when the mouse nears the top edge, or on keyboard focus.
    if (header) {
      var menuOpen = nav && nav.classList.contains('open');
      var dy = y - lastY;
      if (y < 160 || menuOpen || header.contains(document.activeElement)) header.classList.remove('nav-away');
      else if (dy > 6) header.classList.add('nav-away');
      else if (dy < -6) header.classList.remove('nav-away');
    }
    if (Math.abs(y - lastY) > 6 || y < 160) lastY = y;

    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (h > 0 ? Math.min(y / h, 1) : 0) + ')';
    }

    if (cards.length && window.innerWidth > 860 && !reduce) {
      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        var next = cards[i + 1];
        var p = 0;
        if (next) {
          var top = parseFloat(getComputedStyle(card).top) || 0;
          var dist = next.getBoundingClientRect().top - top;
          p = Math.min(Math.max(1 - dist / card.offsetHeight, 0), 1);
        }
        card.style.transform = p ? 'scale(' + (1 - p * 0.06) + ')' : '';
      }
    } else {
      cards.forEach(function (c) { c.style.transform = ''; });
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
  if (header) {
    header.addEventListener('focusin', function () { header.classList.remove('nav-away'); });
    document.addEventListener('mousemove', function (e) { if (e.clientY < 96) header.classList.remove('nav-away'); }, { passive: true });
  }

  /* ---------- Hero badge merges into the top bar while scrolling ---------- */
  var badge = document.querySelector('.hero-badge');
  var morphHeader = document.querySelector('.site-header.morph');
  if (badge && morphHeader) {
    var brand = morphHeader.querySelector('.brand');
    var brandImg = brand.querySelector('img');
    var badgeImg = badge.querySelector('img');
    var fades = badge.querySelectorAll('.hb-fade');
    var hi = badge.querySelector('.hb-hi');
    var nameEl = badge.querySelector('strong');
    var rest = badge.querySelector('.hb-rest');
    var dist = 1, dx = 0, hiW = 0;
    root.classList.add('morph-ready');

    var measure = function () {
      var y = window.scrollY;
      badge.style.transform = ''; nameEl.style.transform = ''; rest.style.transform = '';
      hiW = hi.getBoundingClientRect().width;
      var b = badgeImg.getBoundingClientRect();
      var t = brandImg.getBoundingClientRect();
      // vertical travel comes from scrolling itself: the badge reaches the bar after `dist` px
      dist = Math.max(1, (b.top + y + b.height / 2) - (t.top + t.height / 2));
      dx = t.left - b.left;
      morph();
    };

    var morph = function () {
      var p = Math.min(Math.max(window.scrollY / dist, 0), 1);
      morphHeader.style.setProperty('--p', p.toFixed(3));
      if (reduce) {
        badge.style.opacity = p >= 1 ? '0' : '1';
        brand.classList.toggle('brand-on', p >= 1);
        return;
      }
      // glide sideways onto the bar's logo
      badge.style.transform = 'translate3d(' + (dx * p) + 'px,0,0)';
      // "Hi, I'm" shrinks away so "Pratik" lands where the bar's name sits; the job title fades
      var f = Math.max(0, 1 - p / 0.6);
      fades.forEach(function (el) { el.style.opacity = f.toFixed(3); });
      var shift = 'translate3d(' + (-hiW * (1 - f)).toFixed(2) + 'px,0,0)';
      nameEl.style.transform = shift; rest.style.transform = shift;
      var hand = Math.min(Math.max((p - 0.85) / 0.15, 0), 1);
      badge.style.opacity = (1 - hand).toFixed(3);
      badge.style.setProperty('--chip-bg', (1 - p).toFixed(3));
      brand.classList.toggle('brand-on', hand > 0.5);
      brand.style.opacity = hand.toFixed(3);
    };

    var mTick = false;
    window.addEventListener('scroll', function () {
      if (mTick) return; mTick = true;
      requestAnimationFrame(function () { mTick = false; morph(); });
    }, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Active section highlighting (nav + case-study TOC) ---------- */
  function spy(links) {
    var map = [];
    links.forEach(function (a) {
      var id = a.getAttribute('href').split('#')[1];
      var sec = id && document.getElementById(id);
      if (sec) map.push({ a: a, sec: sec });
    });
    if (!map.length || !('IntersectionObserver' in window)) return;
    var visible = new Map();
    var o = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible.set(en.target, en.isIntersecting); });
      var current = null;
      for (var i = 0; i < map.length; i++) { if (visible.get(map[i].sec)) { current = map[i]; break; } }
      map.forEach(function (m) { m.a.classList.toggle('active', m === current); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    map.forEach(function (m) { o.observe(m.sec); });
  }
  spy(document.querySelectorAll('.nav a[href^="#"]'));
  spy(document.querySelectorAll('.toc a'));

  /* ---------- Rotating about photo ---------- */
  var photos = document.querySelectorAll('.t-photo img');
  if (photos.length > 1 && !reduce) {
    var idx = 0;
    setInterval(function () {
      if (document.hidden) return;
      photos[idx].classList.remove('on');
      idx = (idx + 1) % photos.length;
      photos[idx].classList.add('on');
    }, 3000);
  }

  /* ---------- More work: sideways scroller ---------- */
  var track = document.querySelector('.mini-track');
  if (track) {
    var bar = document.querySelector('.more-progress i');
    var btns = document.querySelectorAll('.more-btn');
    var syncMore = function () {
      var max = track.scrollWidth - track.clientWidth;
      var ratio = track.clientWidth / track.scrollWidth;
      if (bar) {
        bar.style.width = (Math.min(ratio, 1) * 100) + '%';
        var pos = max > 0 ? track.scrollLeft / max : 0;
        bar.style.transform = 'translateX(' + (pos * (1 / Math.min(ratio, 1) - 1) * 100) + '%)';
      }
      btns.forEach(function (b) {
        var dir = Number(b.getAttribute('data-dir'));
        b.disabled = dir < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max - 2;
      });
    };
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var card = track.querySelector('.mini');
        var step = card ? card.getBoundingClientRect().width + 16 : 300;
        track.scrollBy({ left: Number(b.getAttribute('data-dir')) * step, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    track.addEventListener('scroll', syncMore, { passive: true });
    window.addEventListener('resize', syncMore);
    syncMore();

    // drag to scroll with a mouse
    var down = false, startX = 0, startLeft = 0, moved = false;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) { moved = true; track.classList.add('dragging'); }
      if (moved) track.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      setTimeout(function () { track.classList.remove('dragging'); }, 0);
    });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') track.scrollBy({ left: 300, behavior: 'smooth' });
      if (e.key === 'ArrowLeft') track.scrollBy({ left: -300, behavior: 'smooth' });
    });
  }

  /* ---------- Thumbnail videos: play only while visible ---------- */
  var vids = document.querySelectorAll('.project-media video');
  if (vids.length && 'IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting && !reduce) { v.preload = 'auto'; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); vio.observe(v); });
  }

  /* ---------- Custom cursor ---------- */
  var cursor = document.querySelector('.cursor');
  if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    var label = cursor.querySelector('span');
    var mx = 0, my = 0, cx = 0, cy = 0, running = false;
    function loop() {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      if (Math.abs(mx - cx) > 0.1 || Math.abs(my - cy) > 0.1) requestAnimationFrame(loop); else running = false;
    }
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      cursor.classList.add('on');
      if (!running) { running = true; requestAnimationFrame(loop); }
    });
    document.addEventListener('mouseleave', function () { cursor.classList.remove('on'); });
    document.querySelectorAll('[data-cursor]').forEach(function (el) {
      el.addEventListener('mouseenter', function () { label.textContent = el.getAttribute('data-cursor'); cursor.classList.add('big'); });
      el.addEventListener('mouseleave', function () { cursor.classList.remove('big'); });
    });
  }

  /* ---------- Year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
