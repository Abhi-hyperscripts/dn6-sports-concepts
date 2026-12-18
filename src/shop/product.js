// Product page: gallery with magnifier and full-screen zoom, buying options, description sections, reviews.
import { CATALOG, SIZES, TIERS, COLLARS, SWATCH, find, teamPrice, money, addToCart, getQuote, setQuote, getWish, catsOf, coloursOf, cat, load, save, today } from '../catalog.js';
import { $, esc, params, app, sync, tile, img, toast, ICON } from './ui.js';

export function product() {
  const p = find(params.get('code')), code = p[0], sport = cat(catsOf(p)[1])[1].replace(' collection', ''), cols = coloursOf(p);
  // gallery views: two full shots, then close-ups cut from the same artwork [label, side, zoom %, focus x%, focus y%]
  const VIEWS = [['Front', 'f'], ['Back', 'b'], ['Collar', 'f', 190, 50, 0], ['Chest and crest', 'f', 190, 50, 34], ['Name and number', 'b', 170, 50, 26], ['Hem and side panel', 'f', 190, 50, 100]];
  const TABS = ['Description', 'Fabric and features', 'Customisation', 'Size and fit', 'Delivery and returns', 'Reviews'];
  const st = { mode: params.get('mode') === 'team' ? 'team' : 'retail', view: 0, size: 'M', qty: 1, added: false, tab: 0, q: { S: 6, M: 12, L: 10, XL: 6, XXL: 2 } };
  document.title = `${p[1]} · CODE-${code} · DN6 Sports`;
  const chest = (id) => SIZES.find((s) => s[0] === id);
  const reviews = () => load('dn6reviews', {})[code] || [];
  const hd = (side) => `../assets/img/hd/${side}${code}.webp`;
  const crop = (v) => `background-image:url(${hd(v[1])});background-size:${v[2]}%;background-position:${v[3]}% ${v[4]}%`;

  const tabBody = () => [
    () => `<p>The ${esc(p[1])} is a match jersey from DN6's 2026 collection, in ${esc(cols[0].toLowerCase())} and ${esc(cols[1].toLowerCase())}. It is cut for ${sport.toLowerCase()} and built for breathability, movement and durability, so it holds up through a full match and a full season.</p>
      <p>Every piece is made to order in Jaipur. Your name, number and team crest are printed to order.</p>
      <table class="spec"><tbody><tr><th>Design code</th><td>CODE-${code}</td></tr><tr><th>Collection</th><td>Jersey collection 2026</td></tr><tr><th>Sport</th><td>${sport}</td></tr><tr><th>Colours shown</th><td>${esc(cols.join(' and '))}</td></tr><tr><th>Collar shown</th><td>${/V-neck/.test(p[1]) ? 'V-neck' : 'Polo collar with buttons'}</td></tr><tr><th>Sizes</th><td>XXXXS to XXXL (chest 30 to 48 in)</td></tr><tr><th>Made in</th><td>Jaipur, Rajasthan</td></tr></tbody></table>`,
    () => `<ul class="ticks"><li><b>Breathable.</b> A performance fabric that lets heat out through long sessions.</li><li><b>Made to move.</b> Cut so the shoulders and sleeves do not pull when you bowl, throw or sprint.</li><li><b>Durable.</b> Built for a full season of matches and washes.</li><li><b>Custom design.</b> Printed in your colours with your name, number and crest.</li></ul>
      <p class="note">Fabric composition and weight are confirmed by DN6 on your order.</p>`,
    () => `<ul class="ticks"><li><b>Name and number.</b> Up to 12 letters and a two-digit number on the back.</li><li><b>Collar.</b> ${COLLARS.join(', ')}.</li><li><b>Colours.</b> This design is offered in 6 colour options, or matched to your team colours on a team order.</li><li><b>Crest and sponsors.</b> Add your team logo and sponsor logos on a team order.</li></ul>
      <a class="btn ghost sm" href="quote.html">Start a team order</a>`,
    () => `<p>Regular sports fit. Measure a jersey you already own flat: chest (A) from armpit to armpit, doubled, and length (B) from the top of the shoulder to the hem.</p>
      <div class="chart">${SIZES.map((s) => `<div class="${s[0] === st.size ? 'on' : ''}"><b>${s[0]}</b>A ${s[1]}<br>B ${s[2]}</div>`).join('')}</div>
      <p style="margin-top:14px"><a class="u" href="size-guide.html">Open the full size guide</a></p>`,
    () => `<ul class="ticks"><li><b>Made to order.</b> Printing starts once your order is placed.</li><li><b>Delivery.</b> Standard delivery is free. Express delivery is available at checkout.</li><li><b>Tracking.</b> Follow every stage from printing to your door on the order page.</li><li><b>Team and export orders.</b> Dispatched in India and overseas, scheduled with your quote.</li></ul>
      <p class="note">Sample wording. DN6 confirms delivery times and the returns policy before launch.</p>`,
    () => { const r = reviews(), avg = r.length ? (r.reduce((a, x) => a + x.stars, 0) / r.length).toFixed(1) : null;
      return `<div class="rev"><div>${avg ? `<div class="big">${avg}<span style="font-size:22px"> / 5</span></div><div class="note">${r.length} review${r.length > 1 ? 's' : ''}</div>` : '<div style="font-weight:700">No reviews yet</div><div class="note">Be the first to review this jersey.</div>'}
        ${r.map((x) => `<div class="rv1"><div class="stars" aria-label="${x.stars} out of 5">${'★'.repeat(x.stars)}<span>${'★'.repeat(5 - x.stars)}</span></div><b>${esc(x.name)}</b> <span class="note">${esc(x.date)}</span><p>${esc(x.text)}</p></div>`).join('')}</div>
        <form id="rf" novalidate><div class="lab">Write a review</div><div class="pills" role="group" aria-label="Rating">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="pill" data-star="${n}" aria-pressed="${n === (st.star || 5)}">${n} ★</button>`).join('')}</div>
          <div style="margin-top:12px"><label for="r-name">Your name</label><input id="r-name" required></div><div style="margin-top:12px"><label for="r-text">Your review</label><textarea id="r-text" rows="3" required></textarea></div>
          <button class="btn navy sm" style="margin-top:12px">Post review</button><div id="rmsg" role="alert" style="margin-top:10px"></div></form></div>`; },
  ][st.tab]();

  function draw() {
    const total = Object.values(st.q).reduce((a, b) => a + b, 0), unit = teamPrice(code, total), cur = chest(st.size), v = VIEWS[st.view];
    const keep = { nm: $('#nm')?.value || '', no: $('#no')?.value || '', cl: $('#cl')?.value };
    app.innerHTML = `<div class="wrap">
      <div class="crumb mono"><a href="collection.html">Shop</a> / <a href="collection.html?cat=${catsOf(p)[1]}">${sport}</a> / CODE-${code}</div>
      <div class="pdp" style="margin-top:22px">
        <div class="view"><div class="gal">
          <div class="thumbs" role="group" aria-label="Product images">${VIEWS.map((t, i) => `<button class="th" data-view="${i}" aria-pressed="${i === st.view}" aria-label="${t[0]}">${t[2] ? `<span style="${crop(t)}"></span>` : `<img src="${img(t[1], code)}" alt="">`}</button>`).join('')}</div>
          <div class="stagebox" id="stage"><div class="num" aria-hidden="true">${code}</div>
            ${v[2] ? `<div class="closeup" style="${crop(v)}" role="img" aria-label="${v[0]} close-up of jersey ${code}"></div>` : `<img id="main" src="${img(v[1], code)}" alt="Jersey code ${code}, ${esc(p[1])}, ${v[0].toLowerCase()}"><div id="lens" aria-hidden="true"></div>`}
            <span class="tag mono">${v[0]}</span><button class="zoombtn" id="full" aria-label="Open full-screen zoom">${ICON.zoom}<span>Zoom</span></button></div></div>
          <p class="note" style="margin:0">${v[2] ? 'Close-up view. ' : '<span class="hov">Move the pointer over the jersey to magnify. </span>'}<span class="hov">Click</span><span class="tch">Tap</span> the image for full screen.</p>
          <div class="facts"><div><small>FABRIC</small>Performance, breathable</div><div><small>PRINT</small>Custom design</div><div><small>SIZES</small>XXXXS to XXXL</div><div><small>COLOURS</small>6 options</div></div>
        </div>
        <div class="buy">
          <div><div class="mono" style="color:var(--cobalt)">CODE-${code} · ${sport} · Jersey collection 2026</div><h1 class="disp">${esc(p[1])} jersey</h1>
            <div class="dots">${cols.map((c) => `<span><i style="background:${SWATCH[c] || '#888'}"></i>${esc(c)}</span>`).join('')}</div>
            <p style="margin:14px 0 0;color:var(--mute);max-width:520px">Match jersey in a performance fabric built for breathability, movement and durability. Name, number and crest are printed to order.</p></div>
          <div class="mode" role="group" aria-label="How are you buying?" style="display:flex"><button style="flex:1" data-mode="retail" aria-pressed="${st.mode === 'retail'}">Buy for myself</button><button style="flex:1" data-mode="team" aria-pressed="${st.mode === 'team'}">Order for a team</button></div>
          ${st.mode === 'retail' ? `
          <div style="display:flex;align-items:baseline;gap:12px"><div class="big">${money(p[2])}</div><div class="note">per jersey, taxes included</div></div>
          <div><div class="lab">Size <span style="font-weight:500;color:#5a6079">· chest ${cur[1]} in, length ${cur[2]} in · <a class="u" href="size-guide.html">Size guide</a></span></div>
            <div class="pills">${SIZES.map((s) => `<button class="pill" data-size="${s[0]}" aria-pressed="${s[0] === st.size}">${s[0]}</button>`).join('')}</div></div>
          <div class="two"><div><label for="nm">Name on back</label><input id="nm" maxlength="12" placeholder="RAHUL" value="${esc(keep.nm)}"></div><div><label for="no">Number</label><input id="no" inputmode="numeric" maxlength="2" placeholder="39" value="${esc(keep.no)}"></div></div>
          <div class="two"><div><label for="cl">Collar</label><select id="cl">${COLLARS.map((c) => `<option${c === keep.cl ? ' selected' : ''}>${c}</option>`).join('')}</select></div>
            <div><div class="lab">Quantity</div><div class="qty"><button data-n="-1" aria-label="One fewer">−</button><output>${st.qty}</output><button data-n="1" aria-label="One more">+</button></div></div></div>
          <div class="two"><button class="btn gold" id="add" style="min-height:58px;font-size:17px">${st.added ? 'Added. Add another' : 'Add to cart'}</button><button class="btn navy" id="now" style="min-height:58px;font-size:17px">Buy now</button></div>
          <button class="btn ghost wishbtn" data-wish="${code}" aria-pressed="${getWish().includes(code)}">${ICON.heart}<span class="off">Save to wishlist</span><span class="on">Saved to wishlist</span></button>
          ${st.added ? '<a class="btn navy wide" href="cart.html">Go to cart</a>' : ''}
          <p class="note" style="margin:0">Need 10 or more? Switch to "Order for a team" for lower pricing.</p>` : `
          <div><div class="lab">Price per piece, by quantity</div><div class="tiers">${TIERS.map((t) => `<div class="${teamPrice(code, t[0]) === unit && total >= t[0] ? 'on' : ''}"><span class="mono" style="font-size:11px">${t[2]} pcs</span><b>${money(p[3] + t[1])}</b></div>`).join('')}</div></div>
          <div><div class="lab">Pieces per size</div><div style="display:flex;flex-direction:column;gap:8px">${Object.keys(st.q).map((id) => `<div class="run"><div style="font-weight:700">${id} <span class="note" style="margin-left:8px">chest ${chest(id)[1]} in</span></div>
            <div class="qty"><button data-q="${id}" data-d="-1" aria-label="One fewer ${id}">−</button><output>${st.q[id]}</output><button data-q="${id}" data-d="1" aria-label="One more ${id}">+</button></div></div>`).join('')}</div></div>
          <div class="est"><div><div class="mono" style="font-size:11px;color:var(--soft)">${total} pieces · ${money(unit)} each</div><div class="big" style="font-size:52px;margin-top:4px">${money(total * unit)}</div><div style="font-size:13px;color:var(--soft);margin-top:4px">Estimate. Your quote confirms the final price.</div></div>
            <button class="btn gold" id="toQuote" ${total ? '' : 'disabled'}>Add to quote request</button></div>
          <p class="note" style="margin:0">Add your crest, sponsor logos and the squad's names and numbers on the quote form.</p>`}
        </div>
      </div>
      <section class="sec" id="details"><div class="tabs" role="tablist">${TABS.map((t, i) => `<button role="tab" data-tab="${i}" aria-selected="${i === st.tab}">${t}${i === 5 && reviews().length ? ` (${reviews().length})` : ''}</button>`).join('')}</div>
        <div class="tabbody" role="tabpanel">${tabBody()}</div></section>
      <section class="sec"><h2 class="disp">More from the collection</h2><div class="grid">${CATALOG.filter((c) => c[0] !== code).slice(0, 4).map((c) => tile(c, st.mode)).join('')}</div></section></div>
      <dialog id="box" aria-label="Full-screen image"><button class="x" id="boxx" aria-label="Close">×</button><button class="nav" id="prev" aria-label="Previous image">‹</button><div id="pan"><img id="boximg" alt=""></div><button class="nav" id="next" aria-label="Next image">›</button><p class="mono" id="boxcap"></p></dialog>`;
  }
  const line = () => ({ code, size: st.size, name: $('#nm').value.trim().toUpperCase(), number: $('#no').value.replace(/\D/g, ''), collar: $('#cl').value, qty: st.qty });
  // full-screen viewer: front and back, click to switch between fit and 2.5x, move to pan
  let bi = 0, big = false;
  const showBox = () => { const im = $('#boximg'); im.src = hd(VIEWS[bi][1]); im.alt = `Jersey ${code}, ${VIEWS[bi][0].toLowerCase()}`; big = false; im.style.transform = ''; $('#pan').classList.remove('big'); $('#boxcap').textContent = `${VIEWS[bi][0]} · click the image to zoom, move to look around`; };

  app.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) { if (e.target.closest('#stage')) { bi = VIEWS[st.view][1] === 'b' ? 1 : 0; showBox(); $('#box').showModal(); } else if (e.target.id === 'boximg') { big = !big; $('#pan').classList.toggle('big', big); e.target.style.transform = big ? 'scale(2)' : ''; } else if (e.target.id === 'box') $('#box').close(); return; }
    if (t.dataset.wish) return;
    if (t.id === 'full') { bi = VIEWS[st.view][1] === 'b' ? 1 : 0; showBox(); $('#box').showModal(); return; }
    if (t.id === 'boxx') { $('#box').close(); return; }
    if (t.id === 'prev' || t.id === 'next') { bi = 1 - bi; showBox(); return; }
    if (t.dataset.view) st.view = +t.dataset.view; else if (t.dataset.mode) st.mode = t.dataset.mode; else if (t.dataset.size) st.size = t.dataset.size;
    else if (t.dataset.tab) st.tab = +t.dataset.tab; else if (t.dataset.star) st.star = +t.dataset.star;
    else if (t.dataset.n) st.qty = Math.min(20, Math.max(1, st.qty + +t.dataset.n));
    else if (t.dataset.q) st.q[t.dataset.q] = Math.max(0, st.q[t.dataset.q] + +t.dataset.d);
    else if (t.id === 'add') { addToCart(line()); st.added = true; st.view = 1; toast(`${st.qty} × ${p[1]} added to your cart`); }
    else if (t.id === 'now') { addToCart(line()); location.href = 'checkout.html'; return; }
    else if (t.id === 'toQuote') { const q = getQuote().filter((l) => l.code !== code); q.push({ code, sizes: { ...st.q } }); setQuote(q); location.href = 'quote.html'; return; }
    else return;
    if (t.dataset.star) { const k = { n: $('#r-name').value, t: $('#r-text').value }; draw(); $('#r-name').value = k.n; $('#r-text').value = k.t; } else draw();
    sync();
  });
  app.addEventListener('submit', (e) => { if (e.target.id !== 'rf') return; e.preventDefault();
    const name = $('#r-name').value.trim(), text = $('#r-text').value.trim();
    if (!name || !text) { $('#rmsg').innerHTML = `<div class="msg bad">Add ${!name ? 'your name' : 'a few words about the jersey'} to post the review.</div>`; $(!name ? '#r-name' : '#r-text').focus(); return; }
    const all = load('dn6reviews', {}); (all[code] = all[code] || []).unshift({ name, text, stars: st.star || 5, date: today() }); save('dn6reviews', all); draw(); toast('Review posted'); });
  // magnifier lens over the main image
  app.addEventListener('mousemove', (e) => {
    const im = $('#main'), lens = $('#lens');
    if (im && lens) { const r = im.getBoundingClientRect(), s = $('#stage').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (e.target.closest('.zoombtn') || x < 0 || y < 0 || x > r.width || y > r.height) lens.style.opacity = 0;
      else { const Z = 2.4, R = lens.offsetWidth / 2; lens.style.opacity = 1; lens.style.left = e.clientX - s.left - R + 'px'; lens.style.top = e.clientY - s.top - R + 'px';
        lens.style.backgroundImage = `url(${hd(VIEWS[st.view][1])})`; lens.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`; lens.style.backgroundPosition = `${R - x * Z}px ${R - y * Z}px`; } }
    if (big && e.target.id === 'boximg') { const r = $('#pan').getBoundingClientRect(); e.target.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; }
  });
  app.addEventListener('mouseleave', () => { const l = $('#lens'); if (l) l.style.opacity = 0; });
  document.addEventListener('keydown', (e) => { if (!$('#box')?.open) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { bi = 1 - bi; showBox(); } });
  draw();
}
