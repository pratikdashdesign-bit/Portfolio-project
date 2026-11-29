# Pratik Dash — Portfolio

Personal portfolio of Pratik Dash, UI/UX & Product Designer.

Plain HTML, CSS and JavaScript — no build step. Deployed on Vercel.

## Structure

```
index.html                     Home: hero, work, about, AI lab, contact
work/data-governance.html      Case study — Data Governance Maturity Model
work/bajaj-health-insurance.html  Case study — Bajaj Finserv Health Insurance
work/colrows.html              Case study — Colrows Website
assets/css/style.css           All styles (light + dark theme tokens at the top)
assets/js/main.js              Theme toggle, mobile menu, scroll effects
assets/img/                    Optimised WebP images
Pratik_Dash_Resume.pdf         Resume download
```

## Editing

- **Text:** edit the HTML files directly.
- **Colours & fonts:** change the variables in `:root` at the top of `assets/css/style.css`.
- **Images:** add WebP/JPG files to `assets/img/` and reference them from the HTML.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Accessibility and contrast check

`tools/check-a11y.js` tests every page in light and dark mode, at phone (375px) and desktop (1280px) width. It runs axe-core (WCAG 2.1 AA), its own contrast pass on every piece of text, a 44px tap-target check, a sideways-scroll check, heading order and visible keyboard focus.

```bash
cd tools && npm install
```

```bash
python3 -m http.server 8765
```

```bash
cd tools && npm run check
```

The report is written to `tools/report/a11y-report.md`. Run it after every design change.

## Retro pop layer

`assets/css/pop.css` holds the pop look (palette, outlines, hard shadows, halftone) and the hero game styles; `assets/js/build-game.js` runs the "Build the screen" game. Remove the `pop.css` link to return to the quiet design.
