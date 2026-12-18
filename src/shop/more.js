// Account, about, contact, help, the staff sales desk, and the glue for the 2D home pages.
import { CATALOG, CATS, find, money, load, save, getUser, getOrders, setOrders, getQuotes, setQuotes, getWish, cartCount, newId, today, ORDER_STEPS, QUOTE_STEPS } from '../catalog.js';
import { $, $$, esc, app, img, empty, field, firstBad, toast, sync } from './ui.js';
import { quoteLines } from './buy.js';

export function account() {
  let tab = 'in';
  const draw = () => { const u = getUser();
    if (!u) { app.innerHTML = `<div class="wrap"><div class="title"><h1 class="disp">${tab === 'in' ? 'Sign in' : 'Create account'}</h1><p>Track orders and quote requests, and check out faster.</p></div>
      <div class="cols"><form class="main" id="af" novalidate style="max-width:560px"><div class="mode" role="group" aria-label="Account"><button type="button" data-tab="in" aria-pressed="${tab === 'in'}">Sign in</button><button type="button" data-tab="up" aria-pressed="${tab === 'up'}">Create account</button></div>
        <div class="box" style="grid-template-columns:1fr">${tab === 'up' ? field('a-name', 'Full name', 'autocomplete="name" required') : ''}${field('a-email', 'Email', 'type="email" autocomplete="email" required')}
          ${field('a-pass', 'Password', `type="password" autocomplete="${tab === 'up' ? 'new-password' : 'current-password'}" minlength="6" required`)}${tab === 'up' ? field('a-tel', 'Mobile number (optional)', 'type="tel" autocomplete="tel"') : ''}
          <button class="btn navy wide">${tab === 'in' ? 'Sign in' : 'Create account'}</button><div id="amsg" role="alert"></div>
          <p class="note" style="margin:0">Demo account. It is kept in this browser only and the password is not stored.</p></div></form></div></div>`; return; }
    const os = getOrders(), qs = getQuotes();
    app.innerHTML = `<div class="wrap"><div class="title"><div><div class="mono" style="color:var(--cobalt)">Your account</div><h1 class="disp">Hello, ${esc(u.name.split(' ')[0])}.</h1></div><p>${esc(u.email)}</p></div>
      <div class="cols"><div class="main">
        <h2 class="disp h3">Orders</h2>${os.length ? os.map((x) => `<a class="line" href="order.html?id=${x.id}"><img src="${img('f', x.items[0].code)}" alt=""><div class="info"><small>${esc(x.id)} · ${esc(x.date)}</small><div style="font-weight:700;font-size:17px">${x.items.reduce((a, l) => a + l.qty, 0)} item(s) · ${money(x.total)}</div></div><span class="badge${x.cancelled ? ' off' : ''}">${x.cancelled ? 'Cancelled' : ORDER_STEPS[x.step][0]}</span></a>`).join('') : '<div class="card pad note">No orders yet. <a class="u" href="collection.html">Browse the collection.</a></div>'}
        <h2 class="disp h3" style="margin-top:18px">Quote requests</h2>${qs.length ? qs.map((q) => `<a class="line" href="quote.html?sent=${q.id}"><div class="info"><small>${esc(q.id)} · ${esc(q.date)}</small><div style="font-weight:700;font-size:17px">${esc(q.org)} · ${esc(q.qty)}</div></div><span class="badge">${QUOTE_STEPS[q.step][0]}</span></a>`).join('') : '<div class="card pad note">No quote requests yet. <a class="u" href="quote.html">Request a quote.</a></div>'}
      </div>
      <aside class="side"><h2 class="disp h3">Your details</h2><form id="df" novalidate style="display:flex;flex-direction:column;gap:12px">${field('d-name', 'Full name', 'required', u.name)}${field('d-tel', 'Mobile number', 'type="tel"', u.tel)}${field('d-addr', 'Address', '', u.addr)}${field('d-city', 'City', '', u.city)}${field('d-pin', 'PIN code', 'inputmode="numeric"', u.pin)}<button class="btn navy wide">Save details</button></form>
        <a class="btn ghost wide" href="wishlist.html">Wishlist (${getWish().length})</a><button class="btn ghost wide" id="out">Sign out</button></aside></div></div>`; };
  app.addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.tab) { tab = t.dataset.tab; draw(); } else if (t.id === 'out') { localStorage.removeItem('dn6user'); draw(); toast('Signed out'); } });
  app.addEventListener('submit', (e) => { e.preventDefault(); const f = e.target;
    if (f.id === 'af') { const bad = firstBad(f, tab === 'up' ? ['name', 'email', 'pass'] : ['email', 'pass']);
      if (bad) { $('#amsg').innerHTML = `<div class="msg bad">${{ name: 'Add your full name.', email: 'Enter a valid email address.', pass: 'Enter a password of at least 6 characters.' }[bad]}</div>`; f[bad].focus(); return; }
      const email = f.email.value.trim(); save('dn6user', { name: tab === 'up' ? f.name.value.trim() : email.split('@')[0], email, tel: tab === 'up' ? f.tel.value.trim() : '' }); draw(); toast('Signed in'); }
    if (f.id === 'df') { if (!f.name.value.trim()) { f.name.focus(); return; } save('dn6user', { ...getUser(), name: f.name.value.trim(), tel: f.tel.value.trim(), addr: f.addr.value.trim(), city: f.city.value.trim(), pin: f.pin.value.trim() }); draw(); toast('Details saved'); } });
  draw();
}

export function about() {
  app.innerHTML = `<div class="wrap"><div class="crumb mono">DN6 / About</div><div class="title"><h1 class="disp">Made in Jaipur.<br>Worn to win.</h1><p>DN6 Sports designs and manufactures custom sportswear for players, academies, clubs and leagues.</p></div>
    <div class="hero2"><img src="../assets/img/athletes.webp" alt="Athletes wearing DN6 kit"><div><div class="mono" style="color:var(--gold)">Rise above all</div><p>From a single jersey with your name on it to a full league's kit, DN6 handles the design and the manufacturing from Sitapura, Jaipur. The team supplies clubs, academies and leagues, and exports to buyers overseas.</p>
      <dl><div><dt>10K+</dt><dd>Orders delivered</dd></div><div><dt>3–4</dt><dd>Countries served</dd></div><div><dt>1L+</dt><dd>Happy clients</dd></div></dl></div></div>
    <section class="sec"><h2 class="disp">What DN6 makes</h2><div class="cats2">${CATS.map((c) => `<a href="collection.html?cat=${c[0]}">${esc(c[1])}<span aria-hidden="true">→</span></a>`).join('')}</div></section>
    <section class="sec"><h2 class="disp">The people</h2><div class="two"><div class="card pad"><div class="mono" style="color:var(--cobalt)">Founder and CEO</div><div class="disp h3" style="margin-top:6px">Dhanrraj Jadhwal</div></div><div class="card pad"><div class="mono" style="color:var(--cobalt)">Manager</div><div class="disp h3" style="margin-top:6px">Vaishanav Gurjar</div></div></div></section>
    <section class="sec"><h2 class="disp">Teams that wear DN6</h2><div class="two"><div class="card pad"><img loading="lazy" style="width:100%;height:auto" src="../assets/img/clients1.jpg" alt="Client logos including Alwar Bears, Jodhpur Workshop, Tonk Eagles, Bundi Panthers and Kota Premier League"></div><div class="card pad"><img loading="lazy" style="width:100%;height:auto" src="../assets/img/clients2.jpg" alt="Client logos including Jaipuria Cricket Academy, St. John's Palwal, Caffeine Strikers and Nexon Cricket Academy"></div></div></section>
    <section class="sec"><div class="est"><div><div class="disp" style="font-size:44px">Kit your team with DN6</div><div style="color:var(--soft);margin-top:6px">Send one form and the sales desk replies with a price and a design.</div></div><a class="btn gold" href="quote.html">Request a quote</a></div></section></div>`;
}

export function contact() {
  app.innerHTML = `<div class="wrap"><div class="crumb mono">DN6 / Contact</div><div class="title"><h1 class="disp">Talk to DN6</h1><p>Questions about an order, a design or an export enquiry. The team replies by email.</p></div>
    <div class="cols"><form class="main" id="cf" novalidate><div class="box"><h2 class="disp">Send a message</h2>${field('m-name', 'Your name', 'autocomplete="name" required')}${field('m-email', 'Email', 'type="email" autocomplete="email" required')}
      <div class="full"><label for="m-topic">Topic</label><select id="m-topic" name="topic"><option>A question before buying</option><option>An order I placed</option><option>A team or export order</option><option>Something else</option></select></div>
      <div class="full"><label for="m-text">Message</label><textarea id="m-text" name="text" rows="5" required></textarea></div>
      <div class="full"><button class="btn navy wide">Send message</button><div id="cmsg" role="alert" style="margin-top:12px"></div></div></div></form>
      <aside class="side"><h2 class="disp h3">Visit or write</h2><address style="font-style:normal;display:flex;flex-direction:column;gap:10px"><span>DN6 Sports<br>H-632, 3rd Floor, Rachna Industries,<br>Sitapura, Jaipur 302022</span><a class="u" href="mailto:dn6sports@gmail.com">dn6sports@gmail.com</a><span>Instagram @dn6sports</span></address>
        <a class="btn ghost wide" href="https://www.google.com/maps/search/?api=1&query=Rachna+Industries+Sitapura+Jaipur+302022" target="_blank" rel="noopener">Open in Google Maps</a><a class="btn gold wide" href="quote.html">Bulk order? Request a quote</a></aside></div></div>`;
  $('#cf').addEventListener('submit', (e) => { e.preventDefault(); const f = e.target, bad = firstBad(f, ['name', 'email', 'text']);
    if (bad) { $('#cmsg').innerHTML = `<div class="msg bad">${{ name: 'Add your name.', email: 'Enter a valid email address so the team can reply.', text: 'Write your message.' }[bad]}</div>`; f[bad].focus(); return; }
    save('dn6msgs', [{ id: newId('M'), date: today(), name: f.name.value.trim(), email: f.email.value.trim(), topic: f.topic.value, text: f.text.value.trim() }, ...load('dn6msgs')]);
    f.reset(); $('#cmsg').innerHTML = '<div class="msg ok">Message sent. On the live site this reaches the DN6 team inbox and the sales desk.</div>'; });
}

export function help() {
  const QA = [['How do I buy one jersey?', 'Pick a design in the collection, choose your size, add the name and number for the back, and check out. You can pay by UPI, card, net banking or cash on delivery.'],
    ['How do team orders work?', 'Open a design, switch to “Order for a team”, set the pieces per size and add it to a quote request. Send the form and the sales desk replies with a price and a design mockup. Production starts when you approve.'],
    ['What is the minimum for team pricing?', 'Team pricing starts at 10 pieces of a design and drops again at 25, 50 and 100.'],
    ['Can you make our own design?', 'Yes. Attach your logo or design file on the quote form. DN6 matches your colours and adds your crest and sponsors.'],
    ['Which sizes do you make?', 'Ten sizes from XXXXS (chest 30 in) to XXXL (chest 48 in). See the size guide for every measurement.'],
    ['How do I track my order?', 'Open “Track an order” and enter your order number, or sign in to see all your orders and quote requests.'],
    ['Do you ship outside India?', 'Yes. DN6 exports team orders. Choose your country on the quote form and the desk includes shipping in your quote.'],
    ['Can I cancel an order?', 'You can cancel from the order page until printing starts.']];
  app.innerHTML = `<div class="wrap"><div class="crumb mono">DN6 / Help</div><div class="title"><h1 class="disp">Help</h1><p>Quick answers. Still stuck? <a class="u" href="contact.html">Contact the team.</a></p></div>
    <div class="cols"><div class="main">${QA.map((q) => `<details class="card qa"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('')}<p class="note">Sample answers for the concept. DN6 confirms pricing tiers, delivery and returns before launch.</p></div>
      <aside class="side"><h2 class="disp h3">Useful pages</h2><a class="btn ghost wide" href="size-guide.html">Size guide</a><a class="btn ghost wide" href="order.html">Track an order</a><a class="btn gold wide" href="quote.html">Request a quote</a></aside></div></div>`;
}

// Staff view: what DN6's team sees. Works on whatever was submitted in this browser, plus optional sample rows.
export function desk() {
  let tab = 'quotes';
  const seed = () => {
    setQuotes([...getQuotes(), { id: 'Q-SAMPLE1', date: today(), org: 'Sample Cricket Academy', name: 'Sample Contact', email: 'coach@example.com', tel: '', country: 'India', sport: 'Cricket', products: ['Match kit', 'Training kit'], qty: '50–99 pieces', need: '', file: 'crest.png', note: 'Sample row', designs: [{ code: '019', sizes: { S: 10, M: 20, L: 20, XL: 10 } }], step: 1 },
      { id: 'Q-SAMPLE2', date: today(), org: 'Sample Football Club', name: 'Sample Contact', email: 'club@example.com', tel: '', country: 'United Arab Emirates', sport: 'Football', products: ['Match kit', 'Socks'], qty: '100–499 pieces', need: '', file: '', note: 'Sample row, export', designs: [{ code: '021', sizes: { M: 60, L: 60 } }], step: 0 }]);
    setOrders([...getOrders(), { id: 'DN6-SAMPLE', date: today(), items: [{ code: '003', size: 'L', name: 'SAMPLE', number: '7', qty: 2 }], total: 1798, ship: 'Standard delivery', pay: 'UPI', name: 'Sample Buyer', email: 'buyer@example.com', city: 'Jaipur', step: 1 }]); };
  const sel = (kind, x, list) => `<label class="sr" for="s-${x.id}">Status of ${x.id}</label><select id="s-${x.id}" data-kind="${kind}" data-id="${x.id}" style="width:auto;min-height:44px">${list.map((s, i) => `<option value="${i}"${i === x.step ? ' selected' : ''}>${s[0]}</option>`).join('')}</select>`;
  const draw = () => { const qs = getQuotes(), os = getOrders(), ms = load('dn6msgs');
    const qv = (q) => quoteLines(q.designs).reduce((a, l) => a + l.amount, 0), live = os.filter((o) => !o.cancelled);
    app.innerHTML = `<div class="wrap"><div class="crumb mono">Staff demo · not visible to customers</div><div class="title"><h1 class="disp">Sales desk</h1><p>Where DN6's team handles enquiries and orders. Change a status here and the customer's page updates.</p></div>
      <div class="kpi"><div><small>NEW ENQUIRIES</small><b>${qs.filter((q) => q.step === 0).length}</b></div><div><small>QUOTES IN PROGRESS</small><b>${qs.filter((q) => q.step > 0 && q.step < 4).length}</b></div><div><small>OPEN ORDERS</small><b>${live.filter((o) => o.step < 4).length}</b></div><div><small>ORDER VALUE</small><b>${money(live.reduce((a, o) => a + o.total, 0))}</b></div></div>
      <div class="tools" style="margin-top:24px"><div class="mode" role="group" aria-label="View">${[['quotes', `Quote requests (${qs.length})`], ['orders', `Orders (${os.length})`], ['msgs', `Messages (${ms.length})`]].map((t) => `<button data-tab="${t[0]}" aria-pressed="${tab === t[0]}">${t[1]}</button>`).join('')}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn ghost sm" id="seed">Add sample rows</button><button class="btn ghost sm" id="wipe">Clear the desk</button></div></div>
      <div class="main">${tab === 'quotes' ? (qs.length ? qs.map((q) => `<div class="line"><div class="info"><small>${esc(q.id)} · ${esc(q.date)} · ${esc(q.country)}</small><div style="font-weight:700;font-size:17px">${esc(q.org)} <span class="note">· ${esc(q.name)}, <a class="u" href="mailto:${esc(q.email)}">${esc(q.email)}</a></span></div>
          <div class="note">${esc(q.sport)} · ${esc(q.qty)} · ${esc(q.products.join(', ') || 'no products chosen')}${q.designs.length ? ' · designs ' + q.designs.map((d) => 'CODE-' + d.code).join(', ') : ''}${q.file ? ' · file ' + esc(q.file) : ''}${q.note ? '<br>“' + esc(q.note) + '”' : ''}</div></div>
          <div class="price">${q.designs.length ? money(qv(q)) + '<span> est.</span>' : ''}</div>${sel('q', q, QUOTE_STEPS)}<a class="btn ghost sm" href="quote.html?sent=${q.id}">Open</a></div>`).join('') : '<div class="card pad note">No quote requests yet. Send one from the <a class="u" href="quote.html">quote form</a>, or add sample rows.</div>')
        : tab === 'orders' ? (os.length ? os.map((o) => `<div class="line"><img src="${img('f', o.items[0].code)}" alt=""><div class="info"><small>${esc(o.id)} · ${esc(o.date)} · ${esc(o.pay)}</small><div style="font-weight:700;font-size:17px">${esc(o.name)} <span class="note">· ${esc(o.city)}</span></div>
          <div class="note">${o.items.map((l) => `${l.qty} × ${esc(find(l.code)[1])} ${esc(l.size)}${l.name ? ' “' + esc(l.name) + (l.number ? ' ' + esc(l.number) : '') + '”' : ''}`).join(' · ')}</div></div>
          <div class="price">${money(o.total)}</div>${o.cancelled ? '<span class="badge off">Cancelled</span>' : sel('o', o, ORDER_STEPS)}<a class="btn ghost sm" href="order.html?id=${o.id}">Open</a></div>`).join('') : '<div class="card pad note">No orders yet. Place one from the <a class="u" href="collection.html">store</a>, or add sample rows.</div>')
        : (ms.length ? ms.map((m) => `<div class="line"><div class="info"><small>${esc(m.id)} · ${esc(m.date)} · ${esc(m.topic)}</small><div style="font-weight:700;font-size:17px">${esc(m.name)} <span class="note">· <a class="u" href="mailto:${esc(m.email)}">${esc(m.email)}</a></span></div><div class="note">${esc(m.text)}</div></div></div>`).join('') : '<div class="card pad note">No messages yet. Send one from the <a class="u" href="contact.html">contact page</a>.</div>')}</div></div>`; };
  app.addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.tab) tab = t.dataset.tab; else if (t.id === 'seed') { if (getQuotes().some((q) => q.id === 'Q-SAMPLE1')) { toast('Sample rows are already there'); return; } seed(); toast('Sample rows added'); }
    else if (t.id === 'wipe') { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Tap again to clear everything'; return; } setQuotes([]); setOrders([]); save('dn6msgs', []); toast('Desk cleared'); } else return;
    draw(); });
  app.addEventListener('change', (e) => { const s = e.target; if (!s.dataset.kind) return; const isQ = s.dataset.kind === 'q', list = isQ ? getQuotes() : getOrders(), x = list.find((y) => y.id === s.dataset.id);
    x.step = +s.value; (isQ ? setQuotes : setOrders)(list); draw(); toast(`${x.id} moved to ${(isQ ? QUOTE_STEPS : ORDER_STEPS)[x.step][0]}`); });
  draw();
}

// 2D home pages (motion, classic): cart count, category links, bestseller grid, retail/team switch, scroll reveals.
export function homePage() {
  try { sessionStorage.setItem('dn6home', document.body.dataset.home); } catch (e) { /* ignore */ }
  const n = $('#cartN'); if (n) n.textContent = cartCount();
  const cats = $('#cats'); if (cats) cats.innerHTML = CATS.map((c) => `<a href="../shop/collection.html?cat=${c[0]}">${esc(c[1])}<span aria-hidden="true">→</span></a>`).join('');
  const grid = $('#grid'); if (grid) grid.innerHTML = CATALOG.slice(0, 8).map((c) => `<a class="tile" href="../shop/product.html?code=${c[0]}">
    <span class="pan"><span class="num" aria-hidden="true">${c[0]}</span><span class="flip"><img loading="lazy" src="../assets/img/f${c[0]}.webp" alt="Jersey code ${c[0]}, ${esc(c[1])}"><img class="bk" loading="lazy" src="../assets/img/b${c[0]}.webp" alt=""></span></span>
    <span class="meta"><span><small>CODE-${c[0]}</small><strong>${esc(c[1])}</strong></span><span class="price">₹${c[2]}</span></span></a>`).join('');
  if ($('button[data-mode]')) { const setMode = (m) => { document.body.classList.remove('retail', 'team'); document.body.classList.add(m); $$('button[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m))); };
    document.addEventListener('click', (e) => { const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); }); setMode('retail'); }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  $$('.hd .burger').forEach((b) => b.addEventListener('click', () => { const o = b.closest('.hd').classList.toggle('open'); b.setAttribute('aria-expanded', String(o)); }));
  sync();
}
