// Collection and product pages.
import { CATALOG, SIZES, TIERS, find, teamPrice, money, addToCart, getQuote, setQuote } from './catalog.js';
import { $, $$, esc, params, chrome, syncCart, tile, img } from './shop.js';

const page = document.body.dataset.page; chrome(page);
const app = $('#app');

if (page === 'collection') {
  let mode = params.get('mode') === 'team' ? 'team' : 'retail', sort = 'code';
  const draw = () => {
    const list = [...CATALOG].sort((a, b) => sort === 'low' ? a[2] - b[2] : sort === 'high' ? b[2] - a[2] : a[0].localeCompare(b[0]));
    $('#grid').innerHTML = list.map((c) => tile(c, mode)).join('');
    $$('.mode button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    $('#hint').textContent = mode === 'team' ? 'Price per piece at 25 or more. Lower at 50 and 100.' : 'Retail price per jersey, with your name and number.';
  };
  app.innerHTML = `<div class="wrap">
    <div class="crumb mono"><a href="collection.html">Shop</a> / Jersey collection 2026</div>
    <div class="title"><h1 class="disp">Jersey collection 2026</h1><p id="hint"></p></div>
    <div class="tools"><div class="mode" role="group" aria-label="Shopping mode"><button data-mode="retail">Buy one</button><button data-mode="team">Team pricing</button></div>
      <div style="display:flex;align-items:center;gap:10px"><label for="sort" style="margin:0">Sort</label><select id="sort" style="width:auto"><option value="code">Design code</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select></div></div>
    <div class="grid" id="grid"></div></div>`;
  app.addEventListener('click', (e) => { const b = e.target.closest('.mode button'); if (b) { mode = b.dataset.mode; draw(); } });
  $('#sort').addEventListener('change', (e) => { sort = e.target.value; draw(); });
  draw();
}

if (page === 'product') {
  const p = find(params.get('code')), code = p[0];
  const st = { mode: params.get('mode') === 'team' ? 'team' : 'retail', side: 'front', size: 'M', added: false, q: { S: 6, M: 12, L: 10, XL: 6, XXL: 2 } };
  document.title = `${p[1]} · CODE-${code} · DN6 Sports`;
  const chest = (id) => SIZES.find((s) => s[0] === id);
  function draw() {
    const total = Object.values(st.q).reduce((a, b) => a + b, 0), unit = teamPrice(code, total), cur = chest(st.size);
    const keep = { nm: $('#nm')?.value || '', no: $('#no')?.value || '', cl: $('#cl')?.value };
    app.innerHTML = `<div class="wrap">
      <div class="crumb mono"><a href="collection.html">Shop</a> / <a href="collection.html">Jersey collection 2026</a> / CODE-${code}</div>
      <div class="pdp" style="margin-top:22px">
        <div class="view">
          <div class="stagebox"><div class="num" aria-hidden="true">${code}</div>
            <div class="flip ${st.side === 'back' ? 'back' : ''}"><img src="${img('f', code)}" alt="Jersey code ${code}, ${esc(p[1])}, front"><img class="bk" src="${img('b', code)}" alt="Jersey code ${code}, back with name and number"></div>
            <div class="pills" role="group" aria-label="Jersey view"><button class="pill" data-side="front" aria-pressed="${st.side === 'front'}">Front</button><button class="pill" data-side="back" aria-pressed="${st.side === 'back'}">Back</button></div></div>
          <div class="facts"><div><small>FABRIC</small>Performance, breathable</div><div><small>PRINT</small>Custom design</div><div><small>SIZES</small>XXXXS to XXXL</div><div><small>COLOURS</small>6 options</div></div>
        </div>
        <div class="buy">
          <div><div class="mono" style="color:var(--cobalt)">CODE-${code} · Jersey collection 2026</div><h1 class="disp">${esc(p[1])} jersey</h1>
            <p style="margin:14px 0 0;color:var(--mute);max-width:520px">Match jersey in a performance fabric built for breathability, movement and durability. Name, number and crest are printed to order.</p></div>
          <div class="mode" role="group" aria-label="How are you buying?" style="display:flex"><button style="flex:1" data-mode="retail" aria-pressed="${st.mode === 'retail'}">Buy for myself</button><button style="flex:1" data-mode="team" aria-pressed="${st.mode === 'team'}">Order for a team</button></div>
          ${st.mode === 'retail' ? `
          <div style="display:flex;align-items:baseline;gap:12px"><div class="big">${money(p[2])}</div><div class="note">per jersey, taxes included</div></div>
          <div><div class="lab">Size <span style="font-weight:500;color:#5a6079">· chest ${cur[1]} in, length ${cur[2]} in</span></div>
            <div class="pills">${SIZES.map((s) => `<button class="pill" data-size="${s[0]}" aria-pressed="${s[0] === st.size}">${s[0]}</button>`).join('')}</div></div>
          <div class="two"><div><label for="nm">Name on back</label><input id="nm" maxlength="12" placeholder="RAHUL" value="${esc(keep.nm)}"></div><div><label for="no">Number</label><input id="no" inputmode="numeric" maxlength="2" placeholder="39" value="${esc(keep.no)}"></div></div>
          <div><label for="cl">Collar</label><select id="cl">${['Polo collar', 'Polo collar with buttons', 'Mandarin collar', 'Round neck', 'V-neck'].map((c) => `<option${c === keep.cl ? ' selected' : ''}>${c}</option>`).join('')}</select></div>
          <button class="btn gold wide" id="add" style="min-height:58px;font-size:17px">${st.added ? 'Added. Add another' : 'Add to cart'}</button>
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
      <section class="sec"><h2 class="disp">Size chart <span class="note" style="text-transform:none;font:500 13px 'JetBrains Mono',monospace">chest (A) and length (B), in inches</span></h2>
        <div class="chart">${SIZES.map((s) => `<div><b>${s[0]}</b>A ${s[1]}<br>B ${s[2]}</div>`).join('')}</div></section>
      <section class="sec"><h2 class="disp">More from the collection</h2><div class="grid">${CATALOG.filter((c) => c[0] !== code).slice(0, 4).map((c) => tile(c, st.mode)).join('')}</div></section></div>`;
  }
  app.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.side) st.side = t.dataset.side; else if (t.dataset.mode) st.mode = t.dataset.mode; else if (t.dataset.size) st.size = t.dataset.size;
    else if (t.dataset.q) st.q[t.dataset.q] = Math.max(0, st.q[t.dataset.q] + +t.dataset.d);
    else if (t.id === 'add') { addToCart({ code, size: st.size, name: $('#nm').value.trim().toUpperCase(), number: $('#no').value.replace(/\D/g, ''), collar: $('#cl').value, qty: 1 }); st.added = true; st.side = 'back'; }
    else if (t.id === 'toQuote') { const q = getQuote().filter((l) => l.code !== code); q.push({ code, sizes: { ...st.q } }); setQuote(q); location.href = 'quote.html'; return; }
    else return;
    draw(); syncCart();
  });
  draw();
}
