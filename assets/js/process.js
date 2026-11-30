/* Process reveal — hovering a work image plays a short story of how that
   project was made. Every project has its own style:
     Data Governance  a 19-slide framework fans out, then merge into one live dashboard
     Bajaj            a purchase journey is mapped, extra steps are cut, a user glides through
     Nyay Setu        the chatbot script types itself, in Hindi and English
     KYC              a camera viewfinder frames a face, scans it, and verifies it
     Colrows          a 12-column grid drops in and the headline typesets itself
   Touch screens play it once when the card scrolls into view.
   Reduced motion: never plays; the final screen is always shown. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function dgSlides() {
    var tiles = [[40, 70, 70, 44], [118, 70, 70, 44], [196, 70, 70, 44], [274, 70, 86, 44], [40, 124, 220, 110], [268, 124, 92, 110]];
    return tiles.map(function (t, i) {
      var k = i - 2.5;
      var s = '--i:' + i + ';--fx:' + (155 + k * 16) + 'px;--fy:' + (100 + Math.abs(k) * 5) + 'px;--fr:' + (k * 7) + 'deg;' +
        '--tx:' + t[0] + 'px;--ty:' + t[1] + 'px;--sx:' + (t[2] / 90).toFixed(3) + ';--sy:' + (t[3] / 60).toFixed(3);
      return '<g class="dg-sl" style="' + s + '"><rect width="90" height="60" rx="4"/><line x1="10" y1="14" x2="58" y2="14"/><line x1="10" y1="27" x2="78" y2="27"/><line x1="10" y1="38" x2="70" y2="38"/></g>';
    }).join('');
  }
  function dgBars() {
    var h = [40, 62, 50, 78, 66, 90, 72];
    return h.map(function (v, i) { return '<rect class="dg-bar" style="--i:' + i + '" x="' + (58 + i * 28) + '" y="' + (224 - v) + '" width="16" height="' + v + '" rx="3"/>'; }).join('');
  }

  var BJ_NODES = [[50, 150], [100, 108], [150, 160], [200, 104], [250, 156], [300, 112], [350, 150]];
  function bj() {
    var all = 'M' + BJ_NODES.map(function (p) { return p.join(' '); }).join(' L');
    var nodes = BJ_NODES.map(function (p, i) {
      var cut = i % 2 === 1;
      return '<circle class="bj-node' + (cut ? ' bj-cut' : ' bj-keep') + '" style="--i:' + i + ';--k:' + (i / 2) + '" cx="' + p[0] + '" cy="' + p[1] + '" r="11"/>';
    }).join('');
    var labels = [['Plans', 50], ['Compare', 150], ['Pay', 250], ['Covered', 350]].map(function (l, i) {
      return '<text class="bj-lab" style="--k:' + i + '" x="' + l[1] + '" y="192" text-anchor="middle">' + l[0] + '</text>';
    }).join('');
    return '<text class="bj-t1 pt" x="200" y="46" text-anchor="middle">Map the purchase journey</text>' +
      '<text class="bj-t2 pt" x="200" y="46" text-anchor="middle">Fewer steps to cover</text>' +
      '<path class="bj-all" pathLength="1" d="' + all + '"/>' +
      '<path class="bj-new" pathLength="1" d="M50 150 L150 160 L250 156 L350 150"/>' +
      nodes + labels + '<circle class="bj-dot" r="8"/>';
  }

  function ns() {
    var b = function (cls, x, y, w, text, who) {
      return '<g class="ns-b ' + cls + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="32" rx="10" class="' + who + '"/><text x="' + (x + 12) + '" y="' + (y + 21) + '">' + text + '</text></g>';
    };
    var typing = function (cls, y) {
      return '<g class="ns-typing ' + cls + '"><rect x="40" y="' + y + '" width="56" height="28" rx="10" class="bot"/>' +
        [58, 68, 78].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (y + 14) + '" r="3.5" style="--j:' + i + '"/>'; }).join('') + '</g>';
    };
    return b('ns1', 186, 34, 174, 'मुझे कानूनी मदद चाहिए', 'me') +
      typing('ty1', 80) +
      b('ns2', 40, 80, 196, 'Namaste! Pick a topic:', 'bot') +
      '<g class="ns-chips">' + [['Property', 40, 78], ['Family', 126, 66], ['Work', 200, 54]].map(function (c, i) {
        return '<g class="ns-chip" style="--i:' + i + '"><rect x="' + c[1] + '" y="124" width="' + c[2] + '" height="26" rx="13"/><text x="' + (c[1] + c[2] / 2) + '" y="141" text-anchor="middle">' + c[0] + '</text></g>';
      }).join('') + '</g>' +
      b('ns3', 260, 166, 100, 'Property', 'me') +
      typing('ty2', 212) +
      b('ns4', 40, 212, 236, 'Free legal aid near you →', 'bot');
  }

  function kyc() {
    return '<text class="ky-t ky-t1" x="200" y="30" text-anchor="middle">Align your face</text>' +
      '<text class="ky-t ky-t2" x="200" y="30" text-anchor="middle">Hold still…</text>' +
      '<text class="ky-t ky-t3" x="200" y="30" text-anchor="middle">Verified</text>' +
      '<path class="ky-br" pathLength="1" d="M120 76 V52 H144 M256 52 H280 V76 M280 222 V246 H256 M144 246 H120 V222"/>' +
      '<ellipse class="ky-oval" cx="200" cy="140" rx="54" ry="70"/>' +
      '<path class="ky-face" d="M178 128 h0 M222 128 h0 M182 165 Q200 178 218 165"/>' +
      '<circle class="ky-ring" pathLength="1" cx="200" cy="140" r="88"/>' +
      '<rect class="ky-scan" x="146" y="0" width="108" height="4" rx="2"/>' +
      '<g class="ky-ok"><circle cx="200" cy="140" r="30"/><path pathLength="1" d="M186 140 L196 151 L216 128"/></g>';
  }

  function cr() {
    var cols = '';
    for (var i = 0; i < 12; i++) cols += '<rect class="cr-col" style="--i:' + i + '" x="' + (22 + i * 30) + '" y="20" width="22" height="260"/>';
    var words = [['Zero', 40, 112], ['Trust,', 128, 112], ['made', 40, 154], ['clear.', 132, 154]].map(function (w, i) {
      return '<text class="cr-w" style="--i:' + i + '" x="' + w[1] + '" y="' + w[2] + '">' + w[0] + '</text>';
    }).join('');
    return cols + words +
      '<line class="cr-l" pathLength="1" x1="40" y1="186" x2="214" y2="186"/><line class="cr-l" style="--d:.1s" pathLength="1" x1="40" y1="202" x2="180" y2="202"/>' +
      '<g class="cr-cta"><rect x="40" y="222" width="104" height="30" rx="15"/><text x="92" y="242" text-anchor="middle">Book a demo</text></g>' +
      '<rect class="cr-img" x="248" y="70" width="112" height="150" rx="10"/>';
  }

  var PROJECTS = {
    'data-governance': { cls: 'p-dg', steps: ['19 slides', 'Merge', '1 dashboard'],
      svg: function () { return '<text class="dg-t1 pt" x="200" y="40" text-anchor="middle">A 19-slide framework…</text><text class="dg-t2 pt" x="200" y="40" text-anchor="middle">…one live dashboard</text>' + dgSlides() + dgBars() + '<circle class="dg-ring" pathLength="1" cx="314" cy="179" r="28"/>'; } },
    'bajaj-health-insurance': { cls: 'p-bj', steps: ['Map the journey', 'Cut steps', 'Final UI'], svg: bj },
    'nyay-setu': { cls: 'p-ns', steps: ['Script the chat', 'Hindi + English', 'Final UI'], svg: ns },
    'kyc-journey': { cls: 'p-ky', steps: ['Frame', 'Scan', 'Verified'], svg: kyc },
    'colrows': { cls: 'p-cr', steps: ['Grid', 'Typeset', 'Final UI'], svg: cr }
  };

  function build(p) {
    var wrap = document.createElement('div');
    wrap.className = 'proc ' + p.cls;
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet">' + p.svg() + '</svg>' +
      '<div class="proc-steps">' + p.steps.map(function (s, i) { return '<span>' + (i + 1) + ' · ' + s + '</span>'; }).join('') + '</div>';
    return wrap;
  }

  var cursorLabel = document.querySelector('.cursor span');
  var touch = window.matchMedia('(hover: none)').matches;

  Array.prototype.forEach.call(document.querySelectorAll('a.project, .mini > a'), function (card) {
    var href = card.getAttribute('href') || '';
    var key = Object.keys(PROJECTS).filter(function (k) { return href.indexOf(k) > -1; })[0];
    var media = card.querySelector('.mock');
    if (!key || !media) return;
    var p = PROJECTS[key];
    var proc = build(p);
    media.appendChild(proc);
    var timers = [];

    function play() {
      timers.forEach(clearTimeout); timers = [];
      proc.classList.remove('play');
      void proc.offsetWidth;                       // restart the CSS timeline
      proc.classList.add('play');
      if (cursorLabel) {
        cursorLabel.textContent = p.steps[0];
        timers.push(setTimeout(function () { cursorLabel.textContent = p.steps[1]; }, 900));
        timers.push(setTimeout(function () { cursorLabel.textContent = p.steps[2]; }, 2100));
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
