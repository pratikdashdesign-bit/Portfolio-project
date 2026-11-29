/* Process reveal — hovering a work image replays how the screen was made:
   1. Brainstorm: sticky notes pop up and get linked
   2. Wireframe: the layout sketches itself in ink
   3. Final UI: the sketch lifts away and the real screen shows
   Each project has its own notes and wireframe (keyed by the card's link).
   Touch screens play it once when the card scrolls into view.
   Reduced motion: never plays; the final screen is always shown. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var NS = 'http://www.w3.org/2000/svg';
  var NOTE_COLORS = ['#ffd43b', '#ff5fa2', '#2fd08c'];

  // r = rect [x,y,w,h,rx] · l = line [x1,y1,x2,y2] · p = path [d] · c = circle [cx,cy,r] · e = ellipse [cx,cy,rx,ry] · b = filled block [x,y,w,h,rx]
  var PROJECTS = {
    'data-governance': {
      notes: ['19 slides?!', 'Exec view', 'KPIs at a glance'],
      wire: [['r',40,40,320,220,10],['l',40,64,360,64],['c',54,52,4],['c',66,52,4],['c',78,52,4],
        ['r',56,80,64,40,6],['r',128,80,64,40,6],['r',200,80,64,40,6],['r',272,80,72,40,6],
        ['r',56,132,220,76,6],['p','M66 196 L104 170 L142 180 L180 150 L220 160 L262 140'],
        ['r',284,132,60,76,6],['c',314,170,22],
        ['l',56,224,344,224],['l',56,238,344,238],['l',56,252,290,252],
        ['b',56,80,64,40,6],['b',200,80,64,40,6],['b',290,148,48,44,22]]
    },
    'bajaj-health-insurance': {
      notes: ['Compare plans', 'Fewer steps', 'Trust at pay'],
      wire: [['r',88,30,104,240,16],['l',98,58,182,58],['r',100,70,80,40,6],['r',100,118,80,40,6],['r',100,166,80,40,6],['r',110,232,60,20,10],
        ['r',208,46,104,240,16],['c',260,100,18],['p','M251 100 L258 107 L270 94'],['l',226,136,294,136],['l',226,150,294,150],['r',220,170,80,50,6],['r',230,248,60,20,10],
        ['b',100,70,80,40,6],['b',110,232,60,20,10],['b',230,248,60,20,10]]
    },
    'nyay-setu': {
      notes: ['WhatsApp first', 'Hindi + English', 'Plain language'],
      wire: [['r',48,50,152,200,10],['l',48,74,200,74],['r',60,88,92,22,10],['r',100,120,88,22,10],['r',60,152,104,22,10],['r',60,222,128,18,9],
        ['r',228,30,112,240,16],['l',228,58,340,58],['r',240,72,72,20,9],['r',266,100,62,20,9],['r',240,128,82,30,9],['r',266,168,62,20,9],
        ['b',100,120,88,22,10],['b',266,100,62,20,9],['b',266,168,62,20,9]]
    },
    'kyc-journey': {
      notes: ['Why drop-offs?', 'Face check', 'Clear errors'],
      wire: [['r',80,30,110,240,16],['e',135,118,34,44],['l',100,188,170,188],['l',110,202,160,202],['r',105,228,60,20,10],
        ['r',218,46,110,240,16],['c',273,118,26],['p','M261 118 L270 127 L287 108'],['l',238,166,308,166],['l',246,180,300,180],['r',243,244,60,20,10],
        ['b',105,228,60,20,10],['b',243,244,60,20,10]]
    },
    'colrows': {
      notes: ['Zero Trust?', 'One clear story', 'Enterprise buyers'],
      wire: [['r',40,40,320,220,10],['l',40,62,360,62],['l',70,100,230,100],['l',70,116,200,116],['l',70,140,210,140],['l',70,152,180,152],['r',70,172,72,24,12],
        ['r',250,88,90,112,8],['l',250,88,340,200],['l',340,88,250,200],['l',70,230,330,230],
        ['b',70,172,72,24,12]]
    }
  };
  var NOTE_POS = [[34, 44, -5], [246, 30, 4], [150, 196, -3]];
  var LINKS = ['M150 76 C190 60 210 56 246 58', 'M270 92 C262 140 236 178 214 200', 'M92 104 C96 150 118 186 150 214'];

  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function build(key) {
    var data = PROJECTS[key];
    var wrap = document.createElement('div');
    wrap.className = 'proc';
    wrap.setAttribute('aria-hidden', 'true');
    var svg = el('svg', { viewBox: '0 0 400 300', preserveAspectRatio: 'xMidYMid meet' });

    LINKS.forEach(function (d, i) { el('path', { d: d, class: 'ln', pathLength: 1, style: '--i:' + i }, svg); });
    data.notes.forEach(function (t, i) {
      var p = NOTE_POS[i];
      var g = el('g', { class: 'bn', style: '--i:' + i + ';transform-origin:' + (p[0] + 58) + 'px ' + (p[1] + 28) + 'px' }, svg);
      var inner = el('g', { transform: 'rotate(' + p[2] + ' ' + (p[0] + 58) + ' ' + (p[1] + 28) + ')' }, g);
      el('rect', { x: p[0], y: p[1], width: 116, height: 56, rx: 4, fill: NOTE_COLORS[i], stroke: '#141414', 'stroke-width': 2.5 }, inner);
      var tx = el('text', { x: p[0] + 58, y: p[1] + 33, 'text-anchor': 'middle' }, inner);
      tx.textContent = t;
    });

    var n = 0;
    data.wire.forEach(function (s) {
      var t = s[0], a, cls = t === 'b' ? 'blk' : 'wf', style = '--i:' + (t === 'b' ? 0 : n++);
      if (t === 'r' || t === 'b') a = el('rect', { x: s[1], y: s[2], width: s[3], height: s[4], rx: s[5] }, svg);
      else if (t === 'l') a = el('line', { x1: s[1], y1: s[2], x2: s[3], y2: s[4] }, svg);
      else if (t === 'p') a = el('path', { d: s[1] }, svg);
      else if (t === 'c') a = el('circle', { cx: s[1], cy: s[2], r: s[3] }, svg);
      else if (t === 'e') a = el('ellipse', { cx: s[1], cy: s[2], rx: s[3], ry: s[4] }, svg);
      a.setAttribute('class', cls);
      if (cls === 'wf') a.setAttribute('pathLength', 1);
      a.setAttribute('style', style);
    });
    svg.style.setProperty('--n', n);
    wrap.appendChild(svg);

    var steps = document.createElement('div');
    steps.className = 'proc-steps';
    steps.innerHTML = '<span>1 · Brainstorm</span><span>2 · Wireframe</span><span>3 · Final UI</span>';
    wrap.appendChild(steps);
    return wrap;
  }

  var cursorLabel = document.querySelector('.cursor span');
  var cards = document.querySelectorAll('a.project, .mini > a');
  var touch = window.matchMedia('(hover: none)').matches;

  Array.prototype.forEach.call(cards, function (card) {
    var href = card.getAttribute('href') || '';
    var key = Object.keys(PROJECTS).filter(function (k) { return href.indexOf(k) > -1; })[0];
    var media = card.querySelector('.mock');
    if (!key || !media) return;
    var proc = build(key);
    media.appendChild(proc);
    var timers = [];

    function play() {
      timers.forEach(clearTimeout); timers = [];
      proc.classList.remove('play');
      void proc.offsetWidth;                      // restart the CSS timeline
      proc.classList.add('play');
      if (cursorLabel) {
        cursorLabel.textContent = 'Brainstorm';
        timers.push(setTimeout(function () { cursorLabel.textContent = 'Wireframe'; }, 900));
        timers.push(setTimeout(function () { cursorLabel.textContent = 'Final UI'; }, 2100));
        timers.push(setTimeout(function () { cursorLabel.textContent = card.getAttribute('data-cursor') || 'Read'; }, 3000));
      }
    }
    function stop() { timers.forEach(clearTimeout); proc.classList.remove('play'); }

    if (touch) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { play(); io.disconnect(); } });
      }, { threshold: 0.6 });
      io.observe(media);
    } else {
      card.addEventListener('mouseenter', play);
      card.addEventListener('mouseleave', stop);
    }
  });
})();
