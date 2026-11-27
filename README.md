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

## Adding life photos (About section)

The "Life beyond screens" grid shows 6 x 6 tiles on desktop, 6 x 2 on tablet and 2 x 2 on mobile.

1. Save the photo as a JPG or WebP in `assets/img/life/` (square crops look best; about 800 x 800 px).
2. In `index.html`, find the `LIFE PHOTOS` comment and add one line per photo:

```html
<li><button type="button" data-caption="Goa beaches"><img src="assets/img/life/goa.jpg" alt="Sunset at a beach in Goa" width="800" height="800" loading="lazy"></button></li>
```

Up to 36 photos are shown. Empty tiles fill the rest of the grid automatically.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```
