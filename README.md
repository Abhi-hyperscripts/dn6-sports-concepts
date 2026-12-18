# DN6 Sports — website design concepts

Three home page directions for DN6 Sports (custom sportswear, Jaipur), plus the store pages they share.
This is a pitch mockup: static files, no backend. Cart, checkout and quote requests run in the browser only.

| Path | What it is |
|---|---|
| `index.html` | Front page that presents the three options |
| `cinematic/` | Option 1: scroll-driven real-time 3D film (three.js) over the store |
| `motion/` | Option 2: 2D design with CSS animation |
| `classic/` | Option 3: simple light storefront |
| `shop/` | Shared store pages (see below) |
| `src/catalog.js` | Catalogue, categories, size chart, price tiers and everything kept in the browser (cart, orders, quotes, wishlist, account) |
| `src/shop/` | Store page logic, bundled to `assets/shop.min.js` |
| `src/app.js`, `src/scene.js` | The 3D page, bundled to `cinematic/app.min.js` |
| `assets/shop.css` | Store styles |
| `assets/img/hd/` | 2x upscaled jersey artwork used by the magnifier and full-screen zoom |
| `tests/e2e.js` | Real-Chrome click-through of every page, button and form |

## Store pages

| Page | What works |
|---|---|
| `collection.html` | 16 categories, search, colour and price filters, sorting, retail/team prices, wishlist hearts |
| `product.html?code=003` | Gallery with close-ups, hover magnifier, full-screen zoom; size, name, number, collar, quantity; add to cart, buy now; team size run and price tiers; description, fabric, customisation, size, delivery tabs; reviews |
| `cart.html`, `checkout.html` | Quantities, removal, delivery choice, payment method, validation |
| `order.html` | Confirmation, tracking by order number, order again, cancel before printing |
| `quote.html` | Team quote request with chosen designs; confirmation page with status |
| `account.html`, `wishlist.html` | Demo sign-in, orders and quote requests, saved details that prefill checkout |
| `size-guide.html`, `about.html`, `contact.html`, `help.html` | Size finder, company page, contact form, FAQ |
| `desk.html` | Staff demo: the sales desk where DN6's team sees enquiries, orders and messages and changes their status |

## Run it

The 3D page needs a web server (it loads modules and textures). The store pages and the two 2D options also open straight from disk.

```
python3 -m http.server 8791
# then open http://localhost:8791/
```

## Change the code

```
npm install
npm run build     # 3D page -> cinematic/app.min.js, store -> assets/shop.min.js
npm test          # with the server above running; needs Google Chrome
```

`?q=0|1|2` on the cinematic page forces a quality tier (0 = full film, 2 = lightest).

## Things that are placeholders

- All prices and team price tiers (the catalogue has none).
- Order numbers, delivery options and the payment step. No payment details are collected.
- Product names: the catalogue only gives design codes, so names describe the colours.
- Product copy, help answers and delivery wording are sample text for DN6 to confirm.
- Only match jerseys have artwork. The other 13 categories are shown as made to order and lead to the quote form.
- Jersey artwork is at catalogue resolution (about 540 x 720), so zoom is soft. Real product photos replace it.
- Accounts, orders, quotes and reviews live in the browser (localStorage). The sales desk shows what was submitted on the same device.

Jersey artwork, size chart, categories, client logos, statistics and contact details come from DN6's 2026 catalogue.

## Deploy

Static hosting from the repository root (GitHub Pages, `main` branch). `.nojekyll` is present and every page is `noindex`.
