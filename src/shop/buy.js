// Cart, checkout, order tracking and the team quote request. Browser only: nothing is charged or sent.
import { find, teamPrice, money, getCart, setCart, addToCart, getQuote, setQuote, getOrders, setOrders, getQuotes, setQuotes, getUser, newId, today, ORDER_STEPS, QUOTE_STEPS } from '../catalog.js';
import { $, $$, esc, params, app, sync, img, empty, steps, field, firstBad, toast } from './ui.js';

const sub = (c) => c.reduce((a, l) => a + find(l.code)[2] * l.qty, 0);
const SHIP = { standard: ['Standard delivery', 0], express: ['Express delivery', 149] };
const lineInfo = (l) => `<small>CODE-${l.code}</small><div style="font-weight:700;font-size:17px"><a href="product.html?code=${l.code}">${esc(find(l.code)[1])}</a></div>
  <div class="note">Size ${esc(l.size)}${l.name ? ` · ${esc(l.name)}` : ''}${l.number ? ` · No. ${esc(l.number)}` : ''}${l.collar ? ` · ${esc(l.collar)}` : ''}</div>`;
const mini = (code, a, b, right) => `<div class="row" style="align-items:center"><span style="display:flex;gap:10px;align-items:center"><img class="mini" src="${img('f', code)}" alt=""><span>${a}<br><span class="note">${b}</span></span></span><span style="text-align:right">${right}</span></div>`;

export function cart() {
  const draw = () => { const c = getCart(), s = sub(c);
    app.innerHTML = `<div class="wrap"><div class="title"><h1 class="disp">Your cart</h1><p>${c.length ? 'Check sizes and printing before you pay.' : ''}</p></div>
      ${!c.length ? empty('Nothing here yet', 'Pick a design, choose your size and add your name and number.', 'collection.html', 'Browse the collection') : `<div class="cols">
        <div class="main">${c.map((l, i) => `<div class="line"><img src="${img('f', l.code)}" alt=""><div class="info">${lineInfo(l)}</div>
          <div class="qty"><button data-i="${i}" data-d="-1" aria-label="One fewer">−</button><output>${l.qty}</output><button data-i="${i}" data-d="1" aria-label="One more">+</button></div>
          <div class="price" style="min-width:80px;text-align:right">${money(find(l.code)[2] * l.qty)}</div><button class="rm" data-rm="${i}">Remove</button></div>`).join('')}
          <button class="u linkbtn" id="clearcart" style="align-self:flex-start">Empty the cart</button></div>
        <aside class="side"><h2 class="disp h3">Summary</h2>
          <div class="row"><span>Subtotal</span><span>${money(s)}</span></div><div class="row"><span>Delivery</span><span>Chosen at checkout</span></div>
          <div class="row total"><span>Total</span><span>${money(s)}</span></div>
          <a class="btn gold wide" href="checkout.html">Go to checkout</a><a class="btn ghost wide" href="collection.html">Keep shopping</a>
          <p class="note" style="margin:0">Ordering 10 or more of one design? <a class="u" href="quote.html">Ask for team pricing.</a></p></aside></div>`}</div>`;
    sync(); };
  app.addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t) return; let c = getCart();
    if (t.dataset.rm) { c.splice(+t.dataset.rm, 1); toast('Removed from your cart'); } else if (t.dataset.i) { const l = c[+t.dataset.i]; l.qty = Math.max(1, l.qty + +t.dataset.d); } else if (t.id === 'clearcart') c = []; else return;
    setCart(c); draw(); });
  draw();
}

export function checkout() {
  const c = getCart(), u = getUser() || {}; let ship = 'standard';
  const summary = () => { const s = sub(c); return `<h2 class="disp h3">Your order</h2>
    ${c.map((l) => mini(l.code, esc(find(l.code)[1]), `Size ${esc(l.size)} × ${l.qty}`, money(find(l.code)[2] * l.qty))).join('')}
    <div class="row" style="border-top:1px solid var(--line);padding-top:14px"><span>Subtotal</span><span>${money(s)}</span></div><div class="row"><span>${SHIP[ship][0]}</span><span>${SHIP[ship][1] ? money(SHIP[ship][1]) : 'Free'}</span></div>
    <div class="row total"><span>Total</span><span>${money(s + SHIP[ship][1])}</span></div>
    <button class="btn gold wide" type="submit" form="co">Place order · ${money(s + SHIP[ship][1])}</button><div id="err" role="alert"></div>
    <p class="note" style="margin:0">Demo checkout. The live site hands off to a payment gateway here; no payment details are taken on this page.</p>`; };
  app.innerHTML = `<div class="wrap"><div class="crumb mono"><a href="cart.html">Cart</a> / Checkout</div><div class="title"><h1 class="disp">Checkout</h1><p>${u.email ? `Signed in as ${esc(u.email)}.` : '<a class="u" href="account.html">Sign in</a> to fill this in faster, or check out as a guest.'}</p></div>
    ${!c.length ? empty('Your cart is empty', 'Add a jersey before checking out.', 'collection.html', 'Browse the collection') : `<div class="cols">
      <form class="main" id="co" novalidate>
        <div class="box"><h2 class="disp">Contact</h2>${field('c-name', 'Full name', 'autocomplete="name" required', u.name)}${field('c-tel', 'Mobile number', 'type="tel" autocomplete="tel" required', u.tel)}
          <div class="full"><label for="c-email">Email for order updates</label><input id="c-email" name="email" type="email" autocomplete="email" required value="${esc(u.email || '')}"></div></div>
        <div class="box"><h2 class="disp">Delivery address</h2>
          <div class="full"><label for="c-addr">Address</label><input id="c-addr" name="addr" autocomplete="street-address" required value="${esc(u.addr || '')}"></div>
          ${field('c-city', 'City', 'autocomplete="address-level2" required', u.city)}${field('c-pin', 'PIN code', 'inputmode="numeric" autocomplete="postal-code" required', u.pin)}
          ${field('c-state', 'State', 'autocomplete="address-level1"', 'Rajasthan')}${field('c-country', 'Country', 'autocomplete="country-name"', 'India')}</div>
        <div class="box"><h2 class="disp">Delivery</h2>${Object.entries(SHIP).map(([k, v], i) => `<label class="opt full"><input type="radio" name="ship" value="${k}"${i ? '' : ' checked'}>${v[0]}<span style="margin-left:auto">${v[1] ? money(v[1]) : 'Free'}</span></label>`).join('')}</div>
        <div class="box"><h2 class="disp">Payment method</h2>${['UPI', 'Credit or debit card', 'Net banking', 'Cash on delivery'].map((m, i) => `<label class="opt"><input type="radio" name="pay" value="${m}"${i ? '' : ' checked'}>${m}</label>`).join('')}</div>
      </form><aside class="side" id="sum">${summary()}</aside></div>`}</div>`;
  const f = $('#co'); if (!f) return;
  f.addEventListener('change', (e) => { if (e.target.name === 'ship') { ship = e.target.value; $('#sum').innerHTML = summary(); } });
  f.addEventListener('submit', (e) => { e.preventDefault();
    const bad = firstBad(f, ['name', 'tel', 'email', 'addr', 'city', 'pin']);
    if (bad) { $('#err').innerHTML = `<div class="msg bad">Fill in ${{ name: 'your full name', tel: 'a mobile number', email: 'a valid email address', addr: 'the delivery address', city: 'the city', pin: 'the PIN code' }[bad]} to place the order.</div>`; f[bad].focus(); return; }
    const o = { id: newId('DN6'), date: today(), items: c, total: sub(c) + SHIP[ship][1], ship: SHIP[ship][0], pay: f.pay.value, name: f.name.value.trim(), email: f.email.value.trim(), tel: f.tel.value.trim(), addr: f.addr.value.trim(), city: f.city.value.trim(), pin: f.pin.value.trim(), step: 0 };
    setOrders([o, ...getOrders()]); setCart([]); location.href = 'order.html?id=' + o.id + '&new=1'; });
}

export function order() {
  const draw = (id, missing) => { const all = getOrders(), o = id && all.find((x) => x.id.toLowerCase() === id.toLowerCase());
    if (o) { app.innerHTML = `<div class="wrap">
      <div class="title"><div><div class="mono" style="color:var(--cobalt)">Order ${esc(o.id)} · ${esc(o.date)}</div><h1 class="disp">${params.get('new') ? `Thank you, ${esc(o.name.split(' ')[0])}.` : 'Order status'}</h1></div><p>${o.cancelled ? 'This order was cancelled. Nothing will be dispatched.' : o.step >= 4 ? 'Delivered. Enjoy the kit.' : 'Your order is confirmed. Updates go to your email and phone at each stage.'}</p></div>
      ${o.cancelled ? '<div class="msg bad">Order cancelled</div>' : `<div class="card pad">${steps(ORDER_STEPS, o.step)}</div>`}
      <div class="cols" style="margin-top:24px"><div class="main">${o.items.map((l) => `<div class="line"><img src="${img('b', l.code)}" alt=""><div class="info">${lineInfo(l)}</div><div class="note">× ${l.qty}</div><div class="price">${money(find(l.code)[2] * l.qty)}</div></div>`).join('')}</div>
        <aside class="side"><h2 class="disp h3">Details</h2><div class="row"><span>Total</span><span>${money(o.total)}</span></div><div class="row"><span>Payment</span><span>${esc(o.pay)}</span></div><div class="row"><span>Delivery</span><span>${esc(o.ship)}</span></div><div class="row"><span>Ship to</span><span style="text-align:right">${esc(o.addr || '')}${o.addr ? ', ' : ''}${esc(o.city)} ${esc(o.pin || '')}</span></div>
          <button class="btn navy wide" id="again">Order these again</button>${!o.cancelled && o.step < 1 ? '<button class="btn ghost wide" id="cancel">Cancel this order</button>' : ''}<a class="u" href="order.html">All orders on this device</a></aside></div></div>`;
      $('#again').onclick = () => { o.items.forEach((l) => addToCart({ ...l })); location.href = 'cart.html'; };
      const cb = $('#cancel'); if (cb) cb.onclick = () => { if (cb.dataset.sure) { o.cancelled = true; setOrders(all); draw(o.id); toast('Order cancelled'); } else { cb.dataset.sure = 1; cb.textContent = 'Tap again to confirm cancelling'; } };
      return; }
    app.innerHTML = `<div class="wrap"><div class="title"><h1 class="disp">Track an order</h1><p>Enter the order number from your confirmation.</p></div>
      <div class="cols"><div class="main"><form class="card pad" id="tf" style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end"><div style="flex:1 1 240px"><label for="oid">Order number</label><input id="oid" placeholder="DN6-123456" value="${esc(id || '')}"></div><button class="btn navy">Track order</button>
        ${missing ? `<div class="msg bad" style="flex:1 1 100%">No order ${esc(id)} was placed on this device. Check the number and try again.</div>` : ''}</form>
        ${all.length ? `<h2 class="disp h3" style="margin-top:14px">Your orders</h2>${all.map((x) => `<a class="line" href="order.html?id=${x.id}"><img src="${img('f', x.items[0].code)}" alt=""><div class="info"><small>${esc(x.id)} · ${esc(x.date)}</small><div style="font-weight:700;font-size:17px">${x.items.reduce((a, l) => a + l.qty, 0)} item(s) · ${money(x.total)}</div></div><span class="badge${x.cancelled ? ' off' : ''}">${x.cancelled ? 'Cancelled' : ORDER_STEPS[x.step][0]}</span></a>`).join('')}` : empty('No orders yet', 'Orders you place on this device show up here.', 'collection.html', 'Browse the collection')}</div>
        <aside class="side"><h2 class="disp h3">Ordered for a team?</h2><p style="margin:0;color:var(--mute)">Quote requests have their own status page.</p><a class="btn ghost wide" href="account.html">See your quote requests</a></aside></div></div>`;
    $('#tf').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#oid').value.trim(); if (v) draw(v, !getOrders().some((x) => x.id.toLowerCase() === v.toLowerCase())); else $('#oid').focus(); }); };
  draw(params.get('id'), false);
}

export const PRODUCTS = ['Match kit', 'Training kit', 'Travel polo', 'Tracksuit / Hoodie', 'Jumper & jacket', 'Bottoms', 'Women teamwear', 'Kit bag', 'Backpack', 'Shoe bag', 'Caps and accessories', 'Socks'];
export const quoteLines = (designs) => designs.map((l) => { const n = Object.values(l.sizes).reduce((a, b) => a + b, 0); return { ...l, n, amount: n * teamPrice(l.code, n) }; });

export function quote() {
  const sent = params.get('sent') && getQuotes().find((q) => q.id === params.get('sent'));
  if (sent) { const ls = quoteLines(sent.designs);
    app.innerHTML = `<div class="wrap"><div class="title"><div><div class="mono" style="color:var(--cobalt)">Quote request ${esc(sent.id)} · ${esc(sent.date)}</div><h1 class="disp">Request sent.</h1></div><p>Thank you, ${esc(sent.name.split(' ')[0])}. The sales desk replies to ${esc(sent.email)} with a price and a design mockup.</p></div>
      <div class="card pad">${steps(QUOTE_STEPS, sent.step)}</div>
      <div class="cols" style="margin-top:24px"><div class="main"><div class="card pad"><h2 class="disp h3">What you asked for</h2><table class="spec"><tbody><tr><th>Team</th><td>${esc(sent.org)}</td></tr><tr><th>Sport</th><td>${esc(sent.sport)}</td></tr><tr><th>Products</th><td>${esc(sent.products.join(', ') || 'Not chosen')}</td></tr><tr><th>Quantity</th><td>${esc(sent.qty)}</td></tr><tr><th>Needed by</th><td>${esc(sent.need || 'No date given')}</td></tr><tr><th>Logo file</th><td>${esc(sent.file || 'None attached')}</td></tr><tr><th>Notes</th><td>${esc(sent.note || 'None')}</td></tr></tbody></table></div>
        ${ls.map((l) => `<div class="line"><img src="${img('f', l.code)}" alt=""><div class="info"><small>CODE-${l.code}</small><div style="font-weight:700;font-size:17px">${esc(find(l.code)[1])}</div><div class="note">${l.n} pcs · ${Object.entries(l.sizes).filter((s) => s[1]).map((s) => s[0] + ' ' + s[1]).join(', ')}</div></div><div class="price">${money(l.amount)}</div></div>`).join('')}</div>
        <aside class="side"><h2 class="disp h3">Next</h2><p style="margin:0;color:var(--mute)">You can follow this request from your account. DN6's team works it from the sales desk.</p><a class="btn navy wide" href="account.html">Your requests</a><a class="btn ghost wide" href="desk.html">See it in the sales desk (staff demo)</a><a class="u" href="collection.html">Keep browsing</a></aside></div></div>`;
    return; }
  const u = getUser() || {}, want = (params.get('product') || '').toLowerCase();
  const basket = () => { const q = getQuote(); if (!q.length) return '<p class="note" style="margin:0">No designs added yet. Open a jersey, choose "Order for a team" and add it here, or describe what you need in the form.</p><a class="btn ghost wide" href="collection.html?mode=team">Choose designs</a>';
    const ls = quoteLines(q); return ls.map((l, i) => mini(l.code, esc(find(l.code)[1]), `${l.n} pcs · ${Object.entries(l.sizes).filter((s) => s[1]).map((s) => s[0] + ' ' + s[1]).join(', ')}`, `${money(l.amount)}<br><button class="u linkbtn" data-rm="${i}">Remove</button>`)).join('')
      + `<div class="row total"><span>Estimate</span><span>${money(ls.reduce((a, l) => a + l.amount, 0))}</span></div><p class="note" style="margin:0">Your quote confirms the final price.</p><a class="u" href="collection.html?mode=team">Add another design</a>`; };
  app.innerHTML = `<div class="wrap"><div class="crumb mono">Team desk · bulk and export orders</div>
    <div class="title"><h1 class="disp">Request a quote</h1><p>One form. DN6's sales team picks it up, prices the order and sends a design mockup.</p></div>
    <div class="cols"><form class="main" id="qf" novalidate>
      <div class="box"><h2 class="disp">Who is ordering</h2>${field('q-org', 'Team or organisation', 'autocomplete="organization" required')}${field('q-name', 'Your name', 'autocomplete="name" required', u.name)}
        ${field('q-email', 'Email', 'type="email" autocomplete="email" required', u.email)}${field('q-tel', 'Phone or WhatsApp', 'type="tel" autocomplete="tel"', u.tel)}${field('q-country', 'Country', 'autocomplete="country-name"', 'India')}
        <div><label for="q-sport">Sport</label><select id="q-sport" name="sport"><option>Cricket</option><option>Football</option><option>Basketball</option><option>Other</option></select></div></div>
      <div class="box"><h2 class="disp">What you need</h2>
        <div class="full"><span class="lab" id="q-pl">Products</span><div class="pills" role="group" aria-labelledby="q-pl">${PRODUCTS.map((p) => `<button type="button" class="pill" aria-pressed="${!!want && (want.includes(p.toLowerCase()) || p.toLowerCase().includes(want))}">${p}</button>`).join('')}</div></div>
        <div><label for="q-qty">Total quantity</label><select id="q-qty" name="qty"><option>10–24 pieces</option><option>25–49 pieces</option><option>50–99 pieces</option><option>100–499 pieces</option><option>500+ pieces</option></select></div><div><label for="q-date">Needed by</label><input id="q-date" name="date" type="date"></div>
        <div class="full"><label for="q-logo">Team logo or design file</label><input id="q-logo" name="logo" type="file" accept="image/*,.pdf,.ai,.svg"></div>
        <div class="full"><label for="q-note">Anything else we should know</label><textarea id="q-note" name="note" rows="3" placeholder="Colours, sponsor logos, names and numbers">${want ? esc('Enquiry about: ' + params.get('product')) : ''}</textarea></div></div>
      <button class="btn navy wide" type="submit" style="min-height:58px;font-size:17px">Send quote request</button><div id="qmsg" role="alert"></div></form>
      <aside class="side"><h2 class="disp h3">Designs in this request</h2><div id="basket" style="display:flex;flex-direction:column;gap:14px">${basket()}</div>
        <h3 class="disp" style="font-size:24px;margin-top:10px">What happens next</h3><ol style="margin:0;padding-left:20px;color:var(--mute);display:flex;flex-direction:column;gap:6px"><li>The sales desk reviews your requirement.</li><li>You get a quote and a design mockup.</li><li>You approve and share names and sizes.</li><li>Production, then dispatch in India or overseas.</li></ol></aside></div></div>`;
  app.addEventListener('click', (e) => { const p = e.target.closest('.pill'); if (p) p.setAttribute('aria-pressed', String(p.getAttribute('aria-pressed') !== 'true'));
    const r = e.target.closest('[data-rm]'); if (r) { const q = getQuote(); q.splice(+r.dataset.rm, 1); setQuote(q); $('#basket').innerHTML = basket(); } });
  $('#qf').addEventListener('submit', (e) => { e.preventDefault(); const f = e.target, m = $('#qmsg');
    const bad = firstBad(f, ['org', 'name', 'email']);
    if (bad) { m.innerHTML = `<div class="msg bad">${bad === 'email' ? 'Enter a valid email address so the team can reply.' : 'Add your ' + (bad === 'org' ? 'team or organisation' : 'name') + ' so the team knows who to quote.'}</div>`; f[bad].focus(); return; }
    const q = { id: newId('Q'), date: today(), org: f.org.value.trim(), name: f.name.value.trim(), email: f.email.value.trim(), tel: f.tel.value.trim(), country: f.country.value.trim(), sport: f.sport.value, products: $$('.pill[aria-pressed="true"]', f).map((b) => b.textContent), qty: f.qty.value, need: f.date.value, file: f.logo.files[0]?.name || '', note: f.note.value.trim(), designs: getQuote(), step: 0 };
    setQuotes([q, ...getQuotes()]); setQuote([]); location.href = 'quote.html?sent=' + q.id; });
}
