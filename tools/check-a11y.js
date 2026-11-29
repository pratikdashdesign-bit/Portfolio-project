/*
  Accessibility + contrast checker
  --------------------------------
  Checks every page in light AND dark mode, at phone and desktop width:
    1. axe-core (WCAG 2.1 A/AA rules: contrast, alt text, labels, names, landmarks, ARIA)
    2. Our own contrast pass on every visible piece of text, including text on the
       pop colour blocks (needs 4.5:1, or 3:1 for large text)
    3. Tap targets of at least 44 x 44 px on links and buttons
    4. No sideways page scroll at 375 px
    5. Heading order (no skipped levels) and a single h1
    6. Visible keyboard focus on the first 25 Tab stops

  Run it:
    cd tools && npm install
    npx playwright install chromium   # only if you have no Chromium for Playwright
    (from the project root) python3 -m http.server 8765
    cd tools && npm run check                 # variant A
    cd tools && PALETTE=cobalt npm run check  # variant B
  A report is written to tools/report/a11y-report.md. Exit code 1 means something failed.
*/
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE_URL || 'http://localhost:8765';
const PALETTE = process.env.PALETTE || '';   // '' = variant A (Sunny ink), 'cobalt' = variant B
const PAGES = ['/', '/work/data-governance.html', '/work/bajaj-health-insurance.html', '/work/nyay-setu.html', '/work/kyc-journey.html', '/work/colrows.html'];
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

function lum(c) { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }
function ratio(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }

async function settle(page) {
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important} *,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important}' });
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); }
    scrollTo(0, 0);
    document.querySelectorAll('.reveal').forEach(e => e.classList.add('in'));
  });
  await page.waitForTimeout(400);
}

async function ownContrast(page) {
  return page.evaluate(() => {
    const parse = s => { const m = s.match(/[\d.]+/g); return m ? m.slice(0, 4).map(Number) : null; };
    const bgOf = el => {
      for (let e = el; e; e = e.parentElement) {
        const cs = getComputedStyle(e); const c = parse(cs.backgroundColor);
        if (c && (c[3] === undefined || c[3] > .85)) return c.slice(0, 3);
        if (cs.backgroundImage.includes('url(')) return null; // text over a photo: skip
      }
      return [255, 255, 255];
    };
    const out = []; const seen = new Set();
    document.querySelectorAll('body *').forEach(el => {
      if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1)) return;
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || el.closest('[hidden],[aria-hidden="true"]')) return;
      if (cs.color === 'rgba(0, 0, 0, 0)' || cs.webkitTextFillColor === 'rgba(0, 0, 0, 0)') return; // outline-only display text
      let op = 1; for (let o = el; o; o = o.parentElement) op *= +getComputedStyle(o).opacity; if (op < .5) return;
      const fg = parse(cs.color), bg = bgOf(el); if (!fg || !bg) return;
      const a = fg[3] === undefined ? 1 : fg[3];
      const mixed = fg.slice(0, 3).map((v, i) => v * a + bg[i] * (1 - a));
      const key = mixed.join() + bg.join() + cs.fontSize + cs.fontWeight; if (seen.has(key)) return; seen.add(key);
      out.push({ fg: mixed, bg, size: parseFloat(cs.fontSize), weight: +cs.fontWeight, text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40), sel: el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).join('.') : '') });
    });
    return out;
  });
}

(async () => {
  const browser = await chromium.launch();
  const lines = ['# Accessibility and contrast report', '', `Checked ${new Date().toISOString()} against ${BASE}, palette: ${PALETTE || 'A (Sunny ink)'}`, ''];
  let failures = 0;

  for (const p of PAGES) {
    for (const scheme of ['light', 'dark']) {
      for (const [w, h, label] of [[1280, 900, 'desktop'], [375, 812, 'phone']]) {
        const page = await browser.newPage({ viewport: { width: w, height: h }, colorScheme: scheme });
        if (PALETTE) await page.addInitScript(v => { try { localStorage.setItem('palette', v); } catch (e) {} }, PALETTE);
        await page.goto(BASE + p, { waitUntil: 'networkidle' });
        await settle(page);
        const issues = [];

        // 1. axe-core
        await page.addScriptTag({ content: AXE });
        const axe = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations
          .map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 3).map(n => n.target.join(' ')) })));
        axe.forEach(v => issues.push(`axe ${v.impact}: ${v.help} (${v.id}) → ${v.nodes.join(', ')}`));

        // 2. own contrast pass
        (await ownContrast(page)).forEach(s => {
          const r = ratio(s.fg, s.bg); const large = s.size >= 24 || (s.size >= 18.66 && s.weight >= 700); const need = large ? 3 : 4.5;
          if (r < need) issues.push(`contrast ${r.toFixed(2)}:1 (needs ${need}) "${s.text}" ${s.sel}`);
        });

        // 3–5. targets, overflow, headings
        const dom = await page.evaluate(() => {
          const small = [...document.querySelectorAll('a[href], button, [role="button"], [tabindex="0"]')].filter(e => {
            const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
            if (!r.width || cs.visibility === 'hidden' || e.closest('[hidden]')) return false;
            if (e.closest('p, li') && getComputedStyle(e).display === 'inline') return false; // links inside running text are exempt
            return r.width < 44 || r.height < 44;
          }).map(e => `${e.tagName.toLowerCase()} "${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30)}" ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`);
          const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => +h.tagName[1]);
          const skips = []; hs.forEach((l, i) => { if (i && l > hs[i - 1] + 1) skips.push(`h${hs[i - 1]} → h${l}`); });
          return { small, overflow: document.documentElement.scrollWidth - innerWidth, h1s: hs.filter(l => l === 1).length, skips };
        });
        dom.small.forEach(s => issues.push(`tap target under 44px: ${s}`));
        if (dom.overflow > 0) issues.push(`page scrolls sideways by ${dom.overflow}px`);
        if (dom.h1s !== 1) issues.push(`${dom.h1s} h1 headings (needs exactly 1)`);
        dom.skips.forEach(s => issues.push(`heading level skipped: ${s}`));

        // 6. keyboard focus (desktop only)
        if (label === 'desktop') {
          for (let i = 0; i < 25; i++) {
            await page.keyboard.press('Tab');
            const f = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e);
              return { ok: (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none', name: e.tagName.toLowerCase() + ' ' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30) }; });
            if (f && !f.ok) issues.push(`no visible focus on ${f.name}`);
          }
        }

        const uniq = [...new Set(issues)];
        failures += uniq.length;
        lines.push(`## ${p} · ${scheme} · ${label} — ${uniq.length ? uniq.length + ' issue(s)' : 'pass'}`);
        uniq.forEach(i => lines.push(`- ${i}`));
        lines.push('');
        console.log(`${uniq.length ? 'FAIL' : 'pass'}  ${p} ${scheme} ${label}${uniq.length ? ' (' + uniq.length + ')' : ''}`);
        await page.close();
      }
    }
  }
  await browser.close();
  lines.splice(3, 0, failures ? `**${failures} issue(s) found.**` : '**Everything passes.**', '');
  fs.mkdirSync(path.join(__dirname, 'report'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'report', 'a11y-report.md'), lines.join('\n'));
  console.log(failures ? `\n${failures} issue(s). See tools/report/a11y-report.md` : '\nEverything passes.');
  process.exit(failures ? 1 : 0);
})();
