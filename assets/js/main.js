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

  /* ---------- Life photo grid + lightbox ---------- */
  var grid = document.querySelector('.life-grid');
  if (grid) {
    var shots = Array.prototype.slice.call(grid.querySelectorAll('button'));
    // Fill the 6 x 6 board with soft tinted tiles until real photos are added.
    var filled = grid.children.length;
    for (var k = filled; k < 36; k++) {
      var li = document.createElement('li');
      li.className = 'empty';
      li.setAttribute('aria-hidden', 'true');
      li.style.setProperty('--t', String(((k * 37) % 9) * 3));
      grid.appendChild(li);
    }
    var count = document.querySelector('.life-count');
    if (count) count.textContent = shots.length + (shots.length === 1 ? ' photo' : ' photos');

    var more = document.querySelector('.life-more');
    if (more) {
      if (shots.length <= 4) more.hidden = true;
      more.addEventListener('click', function () {
        var open = grid.classList.toggle('all');
        more.textContent = open ? 'Show less' : 'See all photos';
        more.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    var lb = document.querySelector('.lightbox');
    if (lb && typeof lb.showModal === 'function') {
      var lbImg = lb.querySelector('img');
      var lbCap = lb.querySelector('figcaption');
      var at = 0;
      var show = function (i) {
        at = (i + shots.length) % shots.length;
        var img = shots[at].querySelector('img');
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = shots[at].getAttribute('data-caption') || '';
      };
      lb.classList.toggle('single', shots.length < 2);
      shots.forEach(function (btn, i) {
        btn.addEventListener('click', function () { show(i); lb.showModal(); });
      });
      lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
      lb.querySelector('.lb-prev').addEventListener('click', function () { show(at - 1); });
      lb.querySelector('.lb-next').addEventListener('click', function () { show(at + 1); });
      lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
      lb.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') show(at - 1);
        if (e.key === 'ArrowRight') show(at + 1);
      });
    }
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
