/* Build the screen — hero mini game.
   Drag the nav, photo and button pieces into the phone. Keyboard and
   screen-reader users press Enter on a piece to place it. */
(function () {
  var game = document.querySelector('.bs');
  if (!game) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var status = game.querySelector('.bs-status');
  var enter = game.querySelector('.bs-enter');
  var again = game.querySelector('.bs-again');
  var hint = game.querySelector('.bs-hint');
  var conf = game.querySelector('.bs-confetti');
  var pieces = [].slice.call(game.querySelectorAll('.bs-piece'));
  var slots = [].slice.call(game.querySelectorAll('.bs-slot'));
  var NAMES = { nav: 'nav', img: 'photo', btn: 'button' };
  var placed = 0;

  function slotFor(p) { return game.querySelector('.bs-slot[data-slot="' + p.dataset.p + '"]'); }
  function over(slot, x, y) {
    var r = slot.getBoundingClientRect(), m = 24;
    return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m;
  }

  function fill(slot, p) {
    slot.classList.add('filled');
    if (slot.dataset.slot === 'img') {
      slot.textContent = '';
      slot.style.backgroundImage = p.style.backgroundImage;
      slot.setAttribute('role', 'img');
      slot.setAttribute('aria-label', 'Photo of Pratik');
    } else if (slot.dataset.slot === 'nav') {
      slot.innerHTML = '<span>Pratik</span><span aria-hidden="true">≡</span>';
    } else {
      slot.innerHTML = '<a href="#work">See my work</a>';
    }
  }

  function confetti() {
    if (reduce) return;
    var colors = ['#5cc8ff', '#ffd43b', '#ff5fa2', '#2fd08c', '#ffffff'];
    conf.innerHTML = '';
    for (var i = 0; i < 36; i++) {
      var c = document.createElement('i');
      var a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 240;
      c.style.background = colors[i % colors.length];
      c.style.setProperty('--dx', Math.cos(a) * d + 'px');
      c.style.setProperty('--dy', Math.sin(a) * d + 60 + 'px');
      c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      c.style.animationDelay = Math.random() * 0.12 + 's';
      conf.appendChild(c);
    }
  }

  function place(p) {
    if (p.classList.contains('placed')) return;
    var hadFocus = document.activeElement === p;
    p.style.transform = '';
    p.classList.add('placed');
    p.setAttribute('tabindex', '-1');
    p.setAttribute('aria-hidden', 'true');
    fill(slotFor(p), p);
    placed++;
    if (placed < 3) {
      status.textContent = placed + ' of 3 placed';
      var next = pieces.filter(function (x) { return !x.classList.contains('placed'); })[0];
      if (next && hadFocus) next.focus();
    } else {
      status.textContent = 'Screen built!';
      hint.textContent = "Nice. That's how I work: piece by piece, for people.";
      enter.hidden = false; again.hidden = false;
      game.classList.add('bs-win');
      confetti();
      if (hadFocus || document.activeElement === document.body) enter.focus();
    }
  }

  function reset() {
    placed = 0;
    game.classList.remove('bs-win');
    conf.innerHTML = '';
    slots.forEach(function (s) {
      s.classList.remove('filled', 'near');
      s.style.backgroundImage = '';
      s.removeAttribute('role'); s.removeAttribute('aria-label');
      s.textContent = { nav: 'Nav', img: 'Image', btn: 'Button' }[s.dataset.slot];
    });
    pieces.forEach(function (p) { p.classList.remove('placed'); p.removeAttribute('tabindex'); p.removeAttribute('aria-hidden'); p.style.transform = ''; });
    status.textContent = '0 of 3 placed';
    hint.textContent = 'Drag each piece into its slot in the phone.';
    enter.hidden = true; again.hidden = true;
    pieces[0].focus();
  }
  again.addEventListener('click', reset);

  pieces.forEach(function (p) {
    var sx = 0, sy = 0, base = '', dragging = false, moved = false;
    p.addEventListener('pointerdown', function (e) {
      if (p.classList.contains('placed') || e.button > 0) return;
      dragging = true; moved = false; sx = e.clientX; sy = e.clientY;
      base = getComputedStyle(p).transform; base = base === 'none' ? '' : base;
      p.setPointerCapture(e.pointerId);
      p.classList.add('drag');
    });
    p.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      p.style.transform = 'translate(' + dx + 'px,' + dy + 'px)' + (reduce ? '' : ' rotate(-3deg)');
      var s = slotFor(p);
      s.classList.toggle('near', over(s, e.clientX, e.clientY));
    });
    function end(e) {
      if (!dragging) return;
      dragging = false;
      p.classList.remove('drag');
      var s = slotFor(p);
      s.classList.remove('near');
      if (moved && over(s, e.clientX, e.clientY)) { place(p); return; }
      if (!moved) { place(p); return; }            // a tap places it too
      p.style.transition = 'transform 250ms ease-out';
      p.style.transform = '';
      setTimeout(function () { p.style.transition = ''; }, 260);
      status.textContent = 'Try the ' + NAMES[p.dataset.p] + ' slot';
    }
    p.addEventListener('pointerup', end);
    p.addEventListener('pointercancel', end);
    p.addEventListener('click', function (e) { if (e.detail === 0) place(p); }); // Enter / Space
  });
})();

/* Game pop-up: "Play a game" opens it; close button, Esc or a click outside closes it.
   Winning and pressing "Enter portfolio" closes it and jumps to the work. */
(function () {
  var dlg = document.querySelector('.game-dlg');
  var openers = document.querySelectorAll('[data-open-game]');
  if (!dlg || !dlg.showModal) { openers.forEach(function (b) { b.hidden = true; }); return; }
  var last = null;
  openers.forEach(function (b) {
    b.addEventListener('click', function () {
      last = b; dlg.showModal();
      var first = dlg.querySelector('.gm-tile[aria-selected="true"]') || dlg.querySelector('.bs-piece:not(.placed)');
      if (first) first.focus();
      document.dispatchEvent(new CustomEvent('games:open'));
    });
  });
  dlg.querySelector('.dlg-close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });   // backdrop
  dlg.addEventListener('close', function () { if (last) last.focus(); });
  dlg.querySelectorAll('.bs-enter, .gm-enter').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); last = null; dlg.close();
      var w = document.getElementById('work'); if (w) w.scrollIntoView();
      var h = w && w.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    });
  });
})();

/* Hero dots drift gently away from the cursor and brighten around it. */
(function () {
  var hero = document.querySelector('.hero'), dots = document.querySelector('.hero-dots');
  if (!hero || !dots || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(hover: hover)').matches) return;
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  function tick() {
    cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
    dots.style.setProperty('--dx', (cx * -14).toFixed(2) + 'px');
    dots.style.setProperty('--dy', (cy * -14).toFixed(2) + 'px');
    raf = (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002) ? requestAnimationFrame(tick) : 0;
  }
  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
    dots.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    dots.style.setProperty('--my', (e.clientY - r.top) + 'px');
    dots.classList.add('lit');
    if (!raf) raf = requestAnimationFrame(tick);
  });
  hero.addEventListener('pointerleave', function () { tx = ty = 0; dots.classList.remove('lit'); if (!raf) raf = requestAnimationFrame(tick); });
})();
