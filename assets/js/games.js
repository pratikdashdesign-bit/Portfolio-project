/* Game gallery inside the "Play a game" pop-up.
   - Tiles at the bottom switch the big stage (tabs; arrow keys move between them).
   - One line: drag through 7 dots in one stroke to draw a P.
   - Mix the colour: add cyan / magenta / yellow drops until the swatch matches. */
(function () {
  var dlg = document.querySelector('.game-dlg');
  if (!dlg) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INK = '#141414';

  function confetti(card) {
    var box = card.querySelector('.bs-confetti');
    if (reduce || !box) return;
    var colors = ['#5cc8ff', '#ffd43b', '#ff5fa2', '#2fd08c', '#ffffff'];
    box.innerHTML = '';
    for (var i = 0; i < 36; i++) {
      var c = document.createElement('i');
      var a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 240;
      c.style.background = colors[i % colors.length];
      c.style.setProperty('--dx', Math.cos(a) * d + 'px');
      c.style.setProperty('--dy', Math.sin(a) * d + 60 + 'px');
      c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      c.style.animationDelay = Math.random() * 0.12 + 's';
      box.appendChild(c);
    }
  }
  function win(card) {
    var enter = card.querySelector('.gm-enter');
    if (enter) { enter.hidden = false; enter.focus(); }
    confetti(card);
  }

  /* ---------- Tabs ---------- */
  var tiles = [].slice.call(dlg.querySelectorAll('.gm-tile'));
  var onShow = {};
  function select(tile, focus) {
    tiles.forEach(function (t) {
      var on = t === tile;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tile.focus();
    var fn = onShow[tile.getAttribute('aria-controls')];
    if (fn) fn();
  }
  tiles.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t, false); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowRight' || k === 'ArrowDown') n = tiles[(i + 1) % tiles.length];
      if (k === 'ArrowLeft' || k === 'ArrowUp') n = tiles[(i - 1 + tiles.length) % tiles.length];
      if (k === 'Home') n = tiles[0];
      if (k === 'End') n = tiles[tiles.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });

  /* ---------- One line ---------- */
  (function () {
    var card = dlg.querySelector('.gm-line');
    if (!card) return;
    var cv = card.querySelector('.ol-cv'), ctx = cv.getContext('2d');
    var st = card.querySelector('.ol-status'), auto = card.querySelector('.ol-auto');
    var P = [[.36, .86], [.36, .14], [.6, .14], [.7, .24], [.7, .42], [.6, .52], [.36, .52]];
    var W = 0, H = 0, R = 20, hit = 0, drawing = false, ptr = null, done = false;
    function pt(i) { return [P[i][0] * W, P[i][1] * H]; }
    function resize() {
      var r = cv.getBoundingClientRect();
      if (!r.width) return;
      var d = window.devicePixelRatio || 1;
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      R = Math.max(16, Math.min(W, H) * 0.055);
      draw();
    }
    function path(n) { ctx.beginPath(); for (var i = 0; i < n; i++) { var p = pt(i); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); } }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (done) { path(P.length); ctx.lineWidth = Math.max(24, W * 0.06); ctx.strokeStyle = '#5cc8ff'; ctx.stroke(); }
      if (hit > 0) {
        path(hit);
        if (drawing && ptr && !done) ctx.lineTo(ptr[0], ptr[1]);
        ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
      }
      for (var i = 0; i < P.length; i++) {
        var p = pt(i);
        ctx.beginPath(); ctx.arc(p[0], p[1], R, 0, Math.PI * 2);
        ctx.fillStyle = i < hit ? INK : (i === hit ? '#ffffff' : '#ffffff');
        ctx.fill(); ctx.lineWidth = i === hit && !done ? 5 : 3; ctx.strokeStyle = INK; ctx.stroke();
        ctx.fillStyle = i < hit ? '#ffffff' : INK;
        ctx.font = '800 ' + Math.round(R * 0.95) + 'px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(i + 1), p[0], p[1] + 1);
      }
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function near(p, i) { var q = pt(i); return Math.hypot(p[0] - q[0], p[1] - q[1]) < R * 1.3; }
    function finish() { done = true; hit = P.length; drawing = false; draw(); st.textContent = 'Nice line!'; auto.hidden = true; win(card); }
    cv.addEventListener('pointerdown', function (e) {
      if (done) return;
      var p = pos(e);
      if (near(p, 0)) { drawing = true; hit = 1; ptr = p; cv.setPointerCapture(e.pointerId); st.textContent = '1 of 7'; draw(); }
      else st.textContent = 'Start on dot 1';
    });
    cv.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      ptr = pos(e);
      if (near(ptr, hit)) { hit++; if (hit === P.length) { finish(); return; } st.textContent = hit + ' of 7'; }
      draw();
    });
    function up() { if (!drawing) return; drawing = false; hit = 0; ptr = null; st.textContent = 'Lifted early. Start again on 1'; draw(); }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    auto.addEventListener('click', function () {
      if (done) return;
      if (reduce) { finish(); return; }
      var i = 0, t = setInterval(function () { hit = ++i; draw(); if (i >= P.length) { clearInterval(t); finish(); } }, 150);
    });
    onShow['gp-line'] = resize;
    document.addEventListener('games:open', function () { requestAnimationFrame(resize); });
    window.addEventListener('resize', resize);
    if (document.fonts) document.fonts.ready.then(resize);
  })();

  /* ---------- Mix the colour (CMY drops, normalised to the strongest) ---------- */
  (function () {
    var card = dlg.querySelector('.gm-mix');
    if (!card) return;
    var n = { c: 0, m: 0, y: 0 }, K = { c: 0.88, m: 0.9706, y: 0.8784 };
    function rgb(c, m, y) { var mx = Math.max(c, m, y); if (!mx) return null; return [255 * (1 - c / mx * K.c), 255 * (1 - m / mx * K.m), 255 * (1 - y / mx * K.y)].map(Math.round); }
    var GOAL = rgb(2, 0, 1);                       // 2 cyan + 1 yellow
    var mine = card.querySelector('.mx-mine'), goal = card.querySelector('.mx-goal');
    var st = card.querySelector('.mx-status'), meter = card.querySelector('.mx-meter'), fill = meter.querySelector('i');
    goal.style.background = 'rgb(' + GOAL + ')';
    var won = false;
    function update() {
      card.querySelectorAll('.mx-drop').forEach(function (b) { b.querySelector('em').textContent = n[b.dataset.c]; });
      var c = rgb(n.c, n.m, n.y);
      if (!c) { mine.style.background = '#ffffff'; fill.style.width = '0'; meter.setAttribute('aria-valuenow', '0'); st.textContent = 'Your cup is empty'; return; }
      mine.style.background = 'rgb(' + c + ')';
      var d = Math.hypot(c[0] - GOAL[0], c[1] - GOAL[1], c[2] - GOAL[2]);
      var score = Math.max(0, Math.round(100 - d / 2.2));
      fill.style.width = score + '%'; meter.setAttribute('aria-valuenow', String(score));
      if (score >= 97 && !won) { won = true; st.textContent = score + '% match. Great eye!'; win(card); }
      else if (!won) st.textContent = score + '% match';
    }
    card.querySelectorAll('.mx-drop').forEach(function (b) {
      b.addEventListener('click', function () {
        if (n.c + n.m + n.y >= 15) { st.textContent = 'Cup is full. Empty it and retry'; return; }
        n[b.dataset.c]++; update();
      });
    });
    card.querySelector('.mx-reset').addEventListener('click', function () { n.c = n.m = n.y = 0; update(); });
  })();
})();
