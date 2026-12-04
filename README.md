# Aurum Motors — Luxury Car Dealership

A twelve-page, dark-cinematic dealership website built with plain **HTML, CSS and vanilla JavaScript**.
No framework, no build step, no dependencies — open `index.html` and it runs.

> **Dealership name** is a placeholder. To rebrand, search for `Aurum Motors` / `Aurum`
> (and `aurummotors.com`, `aurum-seen`) across the HTML files and `js/data.js` and replace it.
> The logo mark is an inline SVG in the header/footer and `assets/img/favicon.svg`.

---

## Pages

| File | What's on it |
| --- | --- |
| `index.html` | Full-screen video hero, featured carousel, counters, brand marquee, why-us, parallax banner, testimonials, newsletter |
| `inventory.html` | Brand / price / year / body / fuel filters, sort, live search, grid ⇄ list toggle, mobile filter drawer |
| `car-details.html` | Gallery + lightbox, spec table, features, financing estimator, WhatsApp & test-drive CTAs, similar cars (`?id=<car-id>`) |
| `test-drive.html` | Appointment form with date picker, time slots and validation |
| `financing.html` | Loan calculator + trade-in valuation form |
| `about.html` | Story, animated timeline, values, team |
| `services.html` | Maintenance, detailing, insurance, warranty + service process |
| `gallery.html` | Film strip, masonry grid, lightbox |
| `blog.html` | Journal cards (`?cat=<category>` optional) |
| `blog-post.html` | Full article (`?id=<post-id>`) with related stories |
| `contact.html` | Enquiry form, contact cards, opening hours, Google Maps embed |
| `404.html` | Custom not-found page |

## Structure

```
├── index.html … 404.html      # one static page per route (SEO-friendly, works without JS)
├── css/
│   ├── style.css              # design tokens, layout, header/footer, home components
│   └── pages.css              # inner-page components (inventory, details, forms, about, …)
├── js/
│   ├── data.js                # all content: 17 cars, posts, testimonials, team, gallery + card template
│   ├── main.js                # shared: preloader, cursor, nav, reveals, counters, hero canvas,
│   │                          #         magnetic/tilt, parallax, sliders, forms, lightbox
│   ├── home.js                # featured carousel, brand marquee, testimonials
│   ├── inventory.js           # filter / sort / search / layout engine
│   ├── car-details.js         # gallery, specs, finance estimator, similar cars
│   ├── financing.js           # loan calculator
│   ├── gallery.js             # masonry + film card
│   └── blog.js                # article cards + single article
└── assets/
    ├── img/                   # 50 WebP images + SVG favicon (all local, no hotlinking)
    └── video/                 # hero + lifestyle MP4 (H.264, muted-friendly, poster fallbacks)
```

## Run it

Any static server works — there is no build step:

```bash
python3 -m http.server 3000
# then open http://localhost:3000
```

Opening `index.html` directly from disk works too, except the Google Fonts request and the
Google Maps embed, which need a network connection.

## Deploy

Preview: <https://site-086438413b924da797a2dd5342132d39.freebuff.page>

The deployed site is a prebuilt Workers bundle in `dist/` — still no build step, no framework:

```
dist/
├── public/           # the 12 pages + css/ + js/ + assets/ (6.1 MiB, 75 files)
├── worker.js         # serves the assets, adds clean URLs, the branded 404 and video byte ranges
└── manifest.json     # deploy manifest: entrypoint, compatibilityDate, assetsDirectory
```

Rebuild the bundle after editing the site, then deploy `dist/manifest.json`:

```bash
rm -rf dist/public && mkdir -p dist/public
cp *.html dist/public/ && cp -r css js assets dist/public/
```

Sites caps a bundle at 10 MiB, so media is already compressed for it: images are WebP q80
(≈4 MB total) and the two clips are H.264 CRF 28 at 720p (≈2 MB total). Swap in larger
equivalents and the deploy will be rejected — re-encode instead.

The Worker is only there because a bare asset server 307s `*.html`, answers unknown paths with a
blank 404 and ignores `Range` on the hero video; it passes everything else through untouched.

## Editing content

**Cars** live in `js/data.js` (`AURUM.CARS`). Each object drives the inventory grid, car detail page,
featured carousel and similar-car suggestions:

```js
{
  id: "porsche-911-gt3",          // used by car-details.html?id=…
  brand: "Porsche", name: "911 GT3", year: 2024,
  price: 289500, body: "Coupe", fuel: "Petrol",
  engine: "4.0L flat-six", power: 502, zeroTo60: 3.2,
  images: ["assets/img/car-porsche-911-gt3.webp", …],
  features: ["…"], desc: "…", featured: true, tag: "New Arrival"
}
```

Add an object, drop its images in `assets/img/`, and it appears everywhere automatically —
filters, counts, marquee counts and links are all derived. Same for `POSTS`, `TEAM`, `TESTIMONIALS`
and `GALLERY`.

**Design tokens** (colours, fonts, spacing, easing) are CSS custom properties at the top of
`css/style.css`:

```css
--black: #0a0a0a;  --charcoal: #121212;  --gold: #c9a24b;  --gold-bright: #e2c078;
--font-head: "Playfair Display", serif;  --font-body: "Inter", sans-serif;
```

## Forms

All forms (test drive, contact, trade-in, newsletter) validate client-side and then **simulate** a
submission — there is no server in this build. Wire them up in `js/main.js` at the comment
`// Simulated API call — wire to Supabase / your endpoint here.` (find it inside the `forms()` IIFE).
The success panel lookup expects a `.form-success` inside `[data-form-scope]`, or a `.form-note` /
`.nl-note` next to the form.

## Optional: Supabase backend

The brief marked this optional; the front end is deliberately shaped for it:

1. Create a `cars` table mirroring the object shape in `js/data.js`, plus `test_drives`,
   `contact_messages` and `trade_ins` tables.
2. `npm i @supabase/supabase-js` (or add the CDN script) and create `js/supabase.js` with your
   project URL and **anon** key (never the service-role key in the browser).
3. Replace `const CARS = [...]` in `js/data.js` with a fetch that maps rows to the same shape.
   Every renderer consumes `AURUM.CARS`, so nothing else changes.
4. Replace the simulated submit with `supabase.from("test_drives").insert(payload)`.
5. Upload car photos to a public storage bucket and point `images[]` at the public URLs.
6. Add RLS policies: public `SELECT` on `cars`, `INSERT`-only on the form tables, and an
   authenticated `admin` role for `INSERT/UPDATE/DELETE` on `cars`.

## Accessibility & motion

- Semantic landmarks, skip link, visible focus states, `aria-*` on nav, filters, lightbox and forms.
- Custom cursor and magnetic/tilt effects only run on fine pointers.
- Every animation is disabled under `prefers-reduced-motion: reduce`, and `noscript` CSS keeps all
  reveal-hidden content visible with JavaScript off.
- Lightbox supports Escape / ← / → and Enter on gallery cards.

## Performance notes

- All imagery is local WebP (q80, ≈4 MB for 50 files); the car mains are 1200px wide and lazily
  loaded below the fold.
- Hero video is `preload="metadata"` with a poster image (1.4 MB, CRF 28 720p, served with byte-range
  support so it seeks on iOS), and the canvas particle layer pauses when the hero leaves the
  viewport or the tab is hidden.
- Fonts are loaded with `preconnect` + `display=swap`; only two families, four weights total.
- No JS libraries: ~88 KB of unminified JS and ~83 KB of CSS in total (≈20 KB / 14 KB gzipped).

## Credits

Photography from [Unsplash](https://unsplash.com) (Unsplash License); video clips from
[Mixkit](https://mixkit.co) (Mixkit Free License). All files are bundled locally for offline use.
Fonts: Playfair Display and Inter via Google Fonts (SIL Open Font License).
