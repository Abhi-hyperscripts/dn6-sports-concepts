// Cart, checkout, order confirmation and the team quote desk. Front-end only: nothing is charged or sent.
import { find, teamPrice, money, getCart, setCart, getQuote, setQuote } from './catalog.js';
import { $, $$, esc, chrome, syncCart, img } from './shop.js';

const page = document.body.dataset.page; chrome(page);
const app = $('#app');
const sub = (c) => c.reduce((a, l) => a + find(l.code)[2] * l.qty, 0);
const SHIP = { standard: ['Standard delivery', 0], express: ['Express delivery', 149] };
const lineInfo = (l) => `<small>CODE-${l.code}</small><div style="font-weight:700;font-size:17px">${esc(find(l.code)[1])}</div>
  <div class="note">Size ${esc(l.size)}${l.name ? ` · ${esc(l.name)}` : ''}${l.number ? ` · No. ${esc(l.number)}` : ''}${l.collar ? ` · ${esc(l.collar)}` : ''}</div>`;
const empty = (h, p, href, cta) => `<div class="empty"><h2 class="disp">${h}</h2><p style="color:var(--mute);margin:0 0 22px">${p}</p><a class="btn navy" href="${href}">${cta}</a></div>`;

if (page === 'cart') {
  const draw = () => {
    const c = getCart(), s = sub(c);
    app.innerHTML = `<div class="wrap"><div class="title"><h1 class="disp">Your cart</h1><p>${c.length ? 'Check sizes and printing before you pay.' : ''}</p></div>
      ${!c.length ? empty('Nothing here yet', 'Pick a design, choose your size and add your name and number.', 'collection.html', 'Browse the collection') : `<div class="cols">
        <div class="main">${c.map((l, i) => `<div class="line"><img src="${img('f', l.code)}" alt=""><div class="info">${lineInfo(l)}</div>
          <div class="qty"><button data-i="${i}" data-d="-1" aria-label="One fewer">−</button><output>${l.qty}</output><button data-i="${i}" data-d="1" aria-label="One more">+</button></div>
          <div class="price" style="min-width:80px;text-align:right">${money(find(l.code)[2] * l.qty)}</div><button class="rm" data-rm="${i}">Remove</button></div>`).join('')}</div>
        <aside class="side"><h2 class="disp" style="font-size:34px">Summary</h2>
          <div class="row"><span>Subtotal</span><span>${money(s)}</span></div><div class="row"><span>Delivery</span><span>Chosen at checkout</span></div>
          <div class="row total"><span>Total</span><span>${money(s)}</span></div>
          <a class="btn gold wide" href="checkout.html">Go to checkout</a><a class="btn ghost wide" href="collection.html">Keep shopping</a>
          <p class="note" style="margin:0">Ordering 10 or more of one design? <a href="quote.html" style="text-decoration:underline">Ask for team pricing.</a></p></aside></div>`}</div>`;
    syncCart();
  };
  app.addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t) return; const c = getCart();
    if (t.dataset.rm) c.splice(+t.dataset.rm, 1); else if (t.dataset.i) { const l = c[+t.dataset.i]; l.qty = Math.max(1, l.qty + +t.dataset.d); } else return;
    setCart(c); draw(); });
  draw();
}

if (page === 'checkout') {
  const c = getCart(); let ship = 'standard';
  const summary = () => { const s = sub(c); return `<h2 class="disp" style="font-size:34px">Your order</h2>
    ${c.map((l) => `<div class="row" style="align-items:center"><span style="display:flex;gap:10px;align-items:center"><img src="${img('f', l.code)}" alt="" style="width:44px;height:54px;object-fit:contain;background:#eceef6;border-radius:4px"><span>${esc(find(l.code)[1])}<br><span class="note">Size ${esc(l.size)} × ${l.qty}</span></span></span><span>${money(find(l.code)[2] * l.qty)}</span></div>`).join('')}
    <div class="row" style="border-top:1px solid var(--line);padding-top:14px"><span>Subtotal</span><span>${money(s)}</span></div><div class="row"><span>${SHIP[ship][0]}</span><span>${SHIP[ship][1] ? money(SHIP[ship][1]) : 'Free'}</span></div>
    <div class="row total"><span>Total</span><span>${money(s + SHIP[ship][1])}</span></div>
    <button class="btn gold wide" type="submit" form="co">Place order · ${money(s + SHIP[ship][1])}</button><div id="err" role="alert"></div>
    <p class="note" style="margin:0">Demo checkout. The live site hands off to a payment gateway here; no payment details are taken on this page.</p>`; };
  app.innerHTML = `<div class="wrap"><div class="crumb mono"><a href="cart.html">Cart</a> / Checkout</div><div class="title"><h1 class="disp">Checkout</h1></div>
    ${!c.length ? empty('Your cart is empty', 'Add a jersey before checking out.', 'collection.html', 'Browse the collection') : `<div class="cols">
      <form class="main" id="co" novalidate>
        <div class="box"><h2 class="disp">Contact</h2>
          <div><label for="c-name">Full name</label><input id="c-name" name="name" autocomplete="name" required></div><div><label for="c-tel">Mobile number</label><input id="c-tel" name="tel" type="tel" autocomplete="tel" required></div>
          <div class="full"><label for="c-mail">Email for order updates</label><input id="c-mail" name="email" type="email" autocomplete="email" required></div></div>
        <div class="box"><h2 class="disp">Delivery address</h2>
          <div class="full"><label for="c-addr">Address</label><input id="c-addr" name="addr" autocomplete="street-address" required></div>
          <div><label for="c-city">City</label><input id="c-city" name="city" autocomplete="address-level2" required></div><div><label for="c-pin">PIN code</label><input id="c-pin" name="pin" inputmode="numeric" autocomplete="postal-code" required></div>
          <div><label for="c-state">State</label><input id="c-state" name="state" autocomplete="address-level1" value="Rajasthan"></div><div><label for="c-country">Country</label><input id="c-country" name="country" autocomplete="country-name" value="India"></div></div>
        <div class="box"><h2 class="disp">Delivery</h2>${Object.entries(SHIP).map(([k, v], i) => `<label class="opt full"><input type="radio" name="ship" value="${k}"${i ? '' : ' checked'}>${v[0]}<span style="margin-left:auto">${v[1] ? money(v[1]) : 'Free'}</span></label>`).join('')}</div>
        <div class="box"><h2 class="disp">Payment method</h2>${['UPI', 'Credit or debit card', 'Net banking', 'Cash on delivery'].map((m, i) => `<label class="opt${i === 3 ? ' full' : ''}"><input type="radio" name="pay" value="${m}"${i ? '' : ' checked'}>${m}</label>`).join('')}</div>
      </form><aside class="side" id="sum">${summary()}</aside></div>`}</div>`;
  const f = $('#co');
  if (f) {
    f.addEventListener('change', (e) => { if (e.target.name === 'ship') { ship = e.target.value; $('#sum').innerHTML = summary(); } });
    f.addEventListener('submit', (e) => { e.preventDefault();
      const bad = ['name', 'tel', 'email', 'addr', 'city', 'pin'].find((k) => !f[k].value.trim() || !f[k].checkValidity());
      if (bad) { $('#err').innerHTML = `<div class="msg bad">Fill in ${{ name: 'your full name', tel: 'a mobile number', email: 'a valid email address', addr: 'the delivery address', city: 'the city', pin: 'the PIN code' }[bad]} to place the order.</div>`; f[bad].focus(); return; }
      const order = { id: 'DN6-' + String(Date.now()).slice(-6), items: c, total: sub(c) + SHIP[ship][1], ship: SHIP[ship][0], pay: f.pay.value, name: f.name.value.trim(), city: f.city.value.trim() };
      try { localStorage.setItem('dn6order', JSON.stringify(order)); } catch (x) { /* shown from memory below if storage is blocked */ }
      setCart([]); location.href = 'order.html'; });
  }
}

if (page === 'order') {
  let o = null; try { o = JSON.parse(localStorage.getItem('dn6order')); } catch (e) { o = null; }
  const steps = [['Order placed', 'We have your order'], ['Printing', 'Name and number go on'], ['Quality check', 'Every piece inspected'], ['Dispatched', 'Tracking link sent'], ['Delivered', 'At your door']];
  app.innerHTML = `<div class="wrap">${!o ? `<div class="title"><h1 class="disp">Track an order</h1></div>${empty('No order on this device', 'Place an order and its progress shows here.', 'collection.html', 'Browse the collection')}` : `
    <div class="title"><div><div class="mono" style="color:var(--cobalt)">Order ${esc(o.id)}</div><h1 class="disp">Thank you, ${esc(o.name.split(' ')[0])}.</h1></div><p>Your order is confirmed. Updates go to your email and phone at each stage.</p></div>
    <div class="card" style="padding:26px"><ol class="track">${steps.map((s, i) => `<li class="${i === 0 ? 'done' : i === 1 ? 'now' : ''}">${s[0]}<small>${s[1]}</small></li>`).join('')}</ol></div>
    <div class="cols" style="margin-top:24px"><div class="main">${o.items.map((l) => `<div class="line"><img src="${img('b', l.code)}" alt=""><div class="info"><small>CODE-${l.code}</small><div style="font-weight:700;font-size:17px">${esc(find(l.code)[1])}</div><div class="note">Size ${esc(l.size)} × ${l.qty}${l.name ? ` · ${esc(l.name)}` : ''}${l.number ? ` · No. ${esc(l.number)}` : ''}</div></div></div>`).join('')}</div>
      <aside class="side"><h2 class="disp" style="font-size:34px">Details</h2><div class="row"><span>Total</span><span>${money(o.total)}</span></div><div class="row"><span>Payment</span><span>${esc(o.pay)}</span></div><div class="row"><span>Delivery</span><span>${esc(o.ship)}</span></div><div class="row"><span>Ship to</span><span>${esc(o.city)}</span></div>
        <a class="btn navy wide" href="collection.html">Keep shopping</a></aside></div>`}</div>`;
}

if (page === 'quote') {
  const PRODUCTS = ['Match kit', 'Training kit', 'Travel polo', 'Tracksuit / Hoodie', 'Jumper & jacket', 'Bottoms', 'Kit bag', 'Caps and accessories', 'Socks'];
  const basket = () => { const q = getQuote(); if (!q.length) return '<p class="note" style="margin:0">No designs added yet. Open a jersey, choose "Order for a team" and add it here, or describe what you need below.</p>';
    let all = 0; const rows = q.map((l, i) => { const n = Object.values(l.sizes).reduce((a, b) => a + b, 0), u = teamPrice(l.code, n); all += n * u;
      return `<div class="row" style="align-items:center"><span style="display:flex;gap:10px;align-items:center"><img src="${img('f', l.code)}" alt="" style="width:44px;height:54px;object-fit:contain;background:#eceef6;border-radius:4px"><span>${esc(find(l.code)[1])}<br><span class="note">${n} pcs · ${Object.entries(l.sizes).filter((s) => s[1]).map((s) => s[0] + ' ' + s[1]).join(', ')}</span></span></span><span style="text-align:right">${money(n * u)}<br><button class="rm" data-rm="${i}" style="border:0;background:none;text-decoration:underline;color:#5a6079;padding:8px 0">Remove</button></span></div>`; }).join('');
    return rows + `<div class="row total"><span>Estimate</span><span>${money(all)}</span></div><p class="note" style="margin:0">Your quote confirms the final price.</p>`; };
  app.innerHTML = `<div class="wrap"><div class="crumb mono">Team desk · bulk and export orders</div>
    <div class="title"><h1 class="disp">Request a quote</h1><p>One form. DN6's sales team picks it up, prices the order and sends a design mockup.</p></div>
    <div class="cols"><form class="main" id="qf" novalidate>
      <div class="box"><h2 class="disp">Who is ordering</h2>
        <div><label for="q-org">Team or organisation</label><input id="q-org" name="org" autocomplete="organization" required></div><div><label for="q-name">Your name</label><input id="q-name" name="name" autocomplete="name" required></div>
        <div><label for="q-mail">Email</label><input id="q-mail" name="email" type="email" autocomplete="email" required></div><div><label for="q-tel">Phone or WhatsApp</label><input id="q-tel" name="tel" type="tel" autocomplete="tel"></div>
        <div><label for="q-country">Country</label><input id="q-country" name="country" autocomplete="country-name" value="India"></div><div><label for="q-sport">Sport</label><select id="q-sport" name="sport"><option>Cricket</option><option>Football</option><option>Basketball</option><option>Other</option></select></div></div>
      <div class="box"><h2 class="disp">What you need</h2>
        <div class="full"><span class="lab" id="q-pl">Products</span><div class="pills" role="group" aria-labelledby="q-pl">${PRODUCTS.map((p) => `<button type="button" class="pill" aria-pressed="false">${p}</button>`).join('')}</div></div>
        <div><label for="q-qty">Total quantity</label><select id="q-qty" name="qty"><option>10–24 pieces</option><option>25–49 pieces</option><option>50–99 pieces</option><option>100–499 pieces</option><option>500+ pieces</option></select></div><div><label for="q-date">Needed by</label><input id="q-date" name="date" type="date"></div>
        <div class="full"><label for="q-logo">Team logo or design file</label><input id="q-logo" name="logo" type="file" accept="image/*,.pdf,.ai,.svg"></div>
        <div class="full"><label for="q-note">Anything else we should know</label><textarea id="q-note" name="note" rows="3" placeholder="Colours, sponsor logos, names and numbers"></textarea></div></div>
      <button class="btn navy wide" type="submit" style="min-height:58px;font-size:17px">Send quote request</button><div id="qmsg" role="status"></div></form>
      <aside class="side"><h2 class="disp" style="font-size:34px">Designs in this request</h2><div id="basket" style="display:flex;flex-direction:column;gap:14px">${basket()}</div>
        <h3 class="disp" style="font-size:24px;margin-top:10px">What happens next</h3><ol style="margin:0;padding-left:20px;color:var(--mute);display:flex;flex-direction:column;gap:6px"><li>The sales desk reviews your requirement.</li><li>You get a quote and a design mockup.</li><li>You approve and share names and sizes.</li><li>Production, then dispatch in India or overseas.</li></ol></aside></div></div>`;
  app.addEventListener('click', (e) => { const p = e.target.closest('.pill'); if (p) p.setAttribute('aria-pressed', String(p.getAttribute('aria-pressed') !== 'true'));
    const r = e.target.closest('[data-rm]'); if (r) { const q = getQuote(); q.splice(+r.dataset.rm, 1); setQuote(q); $('#basket').innerHTML = basket(); } });
  $('#qf').addEventListener('submit', (e) => { e.preventDefault(); const f = e.target, m = $('#qmsg');
    const bad = ['org', 'name', 'email'].find((k) => !f[k].value.trim() || !f[k].checkValidity());
    if (bad) { m.innerHTML = `<div class="msg bad">${bad === 'email' ? 'Enter a valid email address so the team can reply.' : 'Add your ' + (bad === 'org' ? 'team or organisation' : 'name') + ' so the team knows who to quote.'}</div>`; f[bad].focus(); return; }
    m.innerHTML = '<div class="msg ok">Quote request ready. On the live site this lands in the DN6 sales desk, where the team replies and tracks it to dispatch.</div>'; });
}
