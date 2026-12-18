# DN6 Sports — website design concepts

Three home page directions for DN6 Sports (custom sportswear, Jaipur), plus the store pages they share.
This is a pitch mockup: static files, no backend. Cart, checkout and quote requests run in the browser only.

| Path | What it is |
|---|---|
| `index.html` | Front page that presents the three options |
| `cinematic/` | Option 1: scroll-driven real-time 3D film (three.js) over the store |
| `motion/` | Option 2: 2D design with CSS animation |
| `classic/` | Option 3: simple light storefront |
| `shop/` | Shared store pages: collection, product, cart, checkout, order tracking, team quote desk |
| `assets/catalog.js` | Catalogue data, size chart, team price tiers and the browser cart (one source for every page) |
| `assets/shop.css`, `shop.js`, `pages-*.js` | Shared styles and page logic for `shop/` |
| `src/` | Source for the 3D scene (`scene.js`) and its page glue (`app.js`) |

## Run it

Pages use ES modules, so serve over HTTP rather than opening files directly:

```
python3 -m http.server 8791
# then open http://localhost:8791/
```

## Change the 3D scene

```
npm install
npm run build     # bundles src/app.js into cinematic/app.min.js
```

`?q=0|1|2` on the cinematic page forces a quality tier (0 = full film, 2 = lightest).

## Things that are placeholders

- All prices and team price tiers (the catalogue has none).
- Order numbers, delivery options and the payment step. No payment details are collected.
- Product names: the catalogue only gives design codes, so names describe the colours.

Jersey artwork, size chart, categories, client logos, statistics and contact details come from DN6's 2026 catalogue.

## Deploy

Static hosting from the repository root (GitHub Pages, `main` branch). `.nojekyll` is present and every page is `noindex`.
