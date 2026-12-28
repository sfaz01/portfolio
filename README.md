# sfaz01.github.io/portfolio

Two pages, no build step. Plain HTML, CSS and JavaScript, with WebGL and three.js for the 3D parts.

| Page | For | Address |
|---|---|---|
| `index.html` | Recruiters and anyone curious | https://sfaz01.github.io/portfolio/ |
| `work/index.html` | Business owners, from cold email, calls and WhatsApp | https://sfaz01.github.io/portfolio/work/ |

## Sending someone a personal sketch

The outreach page can open with a prospect's business already filled in:

```
https://sfaz01.github.io/portfolio/work/?for=Crumb+Bakery&kind=cafe&look=2
```

| Part | Values |
|---|---|
| `for` | the business name, up to 40 characters |
| `kind` | `cafe`, `restaurant`, `gym`, `salon`, `clinic`, `shop`, `other` |
| `look` | `1`, `2` or `3` (colours) |

You don't need to write these by hand. Open the page, type the name, pick a look and press **Copy link**.

## Settings

Everything personal is in `js/data.js`. These are empty today, and the site hides whatever depends on them:

| Setting | What it turns on |
|---|---|
| `freelance.formKey` | Briefs land in your inbox instead of going through the visitor's email ([Web3Forms](https://web3forms.com), free) |
| `analytics.goatcounter` | Page views, resume downloads, sketches made and briefs sent ([GoatCounter](https://www.goatcounter.com), free) |
| `contact.whatsapp` | WhatsApp buttons |
| `contact.booking` | "Book a call" buttons |
| `freelance.startingPrice` | A starting price in the questions and the terminal |
| `freelance.testimonial` | A client quote on both pages |

## Where things are

| File | What it does |
|---|---|
| `js/hero-flow.js` | The hero's GPU particle current and the shapes it forms |
| `js/flood.js` | DepthWizard's demo town with its flood analysis, in three.js |
| `js/sketch.js`, `css/sketch.css` | "Sketch your site": seven kinds of business, three looks each |
| `js/sections.js` | Projects and their demos, experience, skills |
| `js/hire.js` | Services, steps and the brief form (both pages) |
| `js/terminal.js` | The keyword terminal |
| `js/rooms.js`, `js/chessgame.js`, `js/underwater.js` | The off-the-clock section |
| `resume-src/resume.tex` | Resume source. Build with `pdflatex`, then copy to `assets/Mohd_Sarfaraz_Resume.pdf` |
| `assets/river-town.*` | DepthWizard's "River Town" demo scene (synthetic), exported from that repo |
| `vendor/` | three.js, Lenis and chess.js, with their licences |

## After changing CSS or JavaScript

Every stylesheet and script link ends in `?v=2`. Before you publish, find and replace `?v=2` with `?v=3` (then `?v=4`, and so on) in `index.html`, `work/index.html` and `js/sections.js`. Without this, returning visitors can get the new page with an old, saved stylesheet for about ten minutes.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from disk won't load the 3D town.
