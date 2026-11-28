(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme ---------- */
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  function stored() { try { return localStorage.getItem('theme'); } catch (e) { return null; } }
  function applyTheme(t) {
    if (t) root.setAttribute('data-theme', t); else root.removeAttribute('data-theme');
    root.setAttribute('data-theme-active', t || (media.matches ? 'dark' : 'light'));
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
  function closeMenu() { if (!nav) return; nav.classList.remove('open'); if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false'); }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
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

    if (header) {
      var menuOpen = nav && nav.classList.contains('open');
      var down = y > lastY && y > 320;
      header.classList.toggle('hide', down && !menuOpen && !header.contains(document.activeElement));
    }
    lastY = y;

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
        card.style.filter = p ? 'brightness(' + (1 - p * 0.25) + ')' : '';
      }
    } else {
      cards.forEach(function (c) { c.style.transform = ''; c.style.filter = ''; });
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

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
